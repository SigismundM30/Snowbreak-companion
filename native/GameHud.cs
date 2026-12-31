using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Drawing.Drawing2D;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;
using System.Linq;
using Snowbreak.Screen;

namespace Snowbreak.Live {
 // Optional screen-only reader. A missed classification must never turn
 // an arbitrary foreground window into a game with its corners redacted.
 internal static class GameHud {
  static readonly Regex client=new Regex(@"^(?:cod|codhq|codmp|codsp|codmw|codmwr|codwarzone|callofduty|modernwarfare(?:ii|iii)?|cod[0-9]{1,3}(?:-(?:mp|sp|cod))?|(?:sp|mp|wz|zm)[0-9]{1,3}-cod)$",RegexOptions.IgnoreCase|RegexOptions.CultureInvariant);
  internal static bool Supports(string process){return client.IsMatch(process??"");}

  // Cropping or swinging one arm out of view does not establish a switch.
  // Equipment statements use the HUD path, never a guess from two images.
  internal static bool GearClaim(string text){
   return Regex.IsMatch(text??"", @"枪换得|枪换了|换了.{0,3}枪|把枪换|单持|双持|单枪|双枪|两把枪|一把枪|换枪|切枪|换了把枪|换上.+枪|换成.+枪|改用.+枪|切换武器|换武器|换了武器|换掉.+枪|比子弹还快");
  }
  // Remove identifiers and performance overlays BEFORE any OCR, thumbnail,
  // frame history or model processing. The full privacy gate still runs.
  internal static void Mask(Bitmap b){
   using(var g=Graphics.FromImage(b)){
    int w=b.Width,h=b.Height;
    g.FillRectangle(Brushes.Black,0,h*92/100,(w*18+99)/100,h-h*92/100);
    g.FillRectangle(Brushes.Black,0,0,w*32/100,(h*31+999)/1000);
    g.FillRectangle(Brushes.Black,w*72/100,0,w-w*72/100,(h*31+999)/1000);
   }
  }
  static void Copy(Graphics g,Bitmap f,double x,double y,double w,double h,int dx,int dy,int dw,int dh,ImageAttributes effect){
   g.DrawImage(f,new Rectangle(dx,dy,dw,dh),(float)(f.Width*x),(float)(f.Height*y),(float)(f.Width*w),(float)(f.Height*h),GraphicsUnit.Pixel,effect);
  }
  // For stacked magazine indicators, require two distinct bands of narrow
  // bright strokes, dark gaps between and below, plus a weapon label.
  static bool Stacked(Bitmap b){
   if(b.Width<800 || b.Height<450)return false;
   int[] bright=new int[62];int upper=0,lower=0,gap=0;
   for(int y=0;y<bright.Length;y++){
    for(int x=0;x<36;x++){
     var c=b.GetPixel((1198+x)*b.Width/1600,(735+y)*b.Height/900);
     if(c.R>202 && c.G>209 && c.B>184 && Math.Abs(c.R-c.G)<32)bright[y]++;
    }
    if(bright[y]>=3 && bright[y]<29){
     if(y>=4 && y<=26)upper++;
     if(y>=32 && y<=54)lower++;
    }
    if(y>=27 && y<=31 && bright[y]<3)gap++;
   }
   return upper>=15 && lower>=15 && gap>=2 && bright.Skip(57).Count(k=>k<3)>=3;
  }
  internal sealed class Facts {
   public bool Score,Frag,Head,Assist,Pair,Triple,Close,Twin,Blocked;
  }
  internal static Facts Read(string[] region,string[] full,bool stack){
   var r=new Facts();
   var rows=region.Select(s=>Regex.Replace(s??"",@"[\s·|。!！]","").ToUpperInvariant()).ToArray();
   string wider=String.Join(" ",full);
   r.Blocked=Regex.IsMatch(wider+" "+String.Join(" ",rows),@"观战|回放|击杀镜头|死亡镜头|被击杀|你已阵亡|你被击|击毙你|SPECTAT|REPLAY|KILL[ -]?CAM|KILLED BY|YOU WERE|选择作战配置|输出伤害",RegexOptions.IgnoreCase);
   if(r.Blocked)return r;
   r.Score=rows.Any(w=>Regex.IsMatch(w,@"^[+＋]?\d{2,4}XP$"));
   r.Assist=rows.Any(w=>w.EndsWith("助攻") || w=="ASSIST");
   r.Head=rows.Any(w=>Regex.IsMatch(w,@"^.{0,1}爆头(击杀|杀|十杀|士杀|击毙)?$|^HEADSHOT$"));
   r.Close=rows.Any(w=>Regex.IsMatch(w,@"^.{0,1}零距离$|^POINTBLANK$"));
   r.Frag=rows.Any(w=>Regex.IsMatch(w,@"^(击杀|消灭|击毙|ELIMINATION|KILL|爆头击杀)$"));
   r.Pair=rows.Any(w=>Regex.IsMatch(w,@"^(双杀|双重击杀|二连杀|DOUBLEKILL)$"));
   r.Triple=rows.Any(w=>Regex.IsMatch(w,@"^(三杀|三连杀|TRIPLEKILL)$"));
   r.Twin=stack && rows.Any(w=>Regex.IsMatch(w,@"WZ[-.]?55|斯崔加|双持|AKIMBO|DUALWIELD"));
   return r;
  }
  internal static async Task<Facts> Inspect(Sight scan,Bitmap b,Observation full,CancellationToken stop){
   stop.ThrowIfCancellationRequested();
   using(var part=new Bitmap(940,650,PixelFormat.Format24bppRgb))
   using(var bright=new ImageAttributes()){
    var contrast=new ColorMatrix();contrast.Matrix00=contrast.Matrix11=contrast.Matrix22=4f;
    contrast.Matrix40=contrast.Matrix41=contrast.Matrix42=-2.65f;bright.SetColorMatrix(contrast);
    using(var g=Graphics.FromImage(part)){
     g.Clear(Color.Black);g.InterpolationMode=InterpolationMode.HighQualityBicubic;
     // Two variants of the same popup count as ONE sample. Keep HUD data
     // separate from the feed, team score, objectives and chat at the edges.
     Copy(g,b,.514,.41,.072,.068,20,5,335,180,bright);
     Copy(g,b,.609,.409,.119,.128,369,5,559,322,bright);
     Copy(g,b,.506,.402,.195,.115,20,333,780,242,null);
     Copy(g,b,.714,.877,.117,.038,20,580,350,64,null);
    }
    var extra=await scan.InspectAsync(part,false,stop).ConfigureAwait(false);
    if(!extra.TextAvailable || extra.Dark)return new Facts();
    if(extra.PrivacyLines.Any(Mind.Private))return new Facts{Blocked=true};
    return Read(extra.PrivacyLines,full.Hud,Stacked(b));
   }
  }
 }
 // Only flags and times survive across frames. Do not add up XP or the kill feed.
 internal sealed class PopupReader {
  long xp,kill,head,near,assist,dbl,triple,twin,lastHeld,lastFrag,lastCombo,lastAssist,lastTwin,blockUntil;
  bool twinOn=false;
  public PopupReader(){Reset();}
  void Clear(){xp=kill=head=near=assist=dbl=triple=twin=-60000;}
  public void ResetHistory(){Clear();blockUntil=-60000;}
  public void Reset(){
   Clear();lastHeld=lastFrag=lastCombo=lastAssist=lastTwin=blockUntil=-60000;twinOn=false;
  }
  static MatchReader.Cue Make(long now,string kind,string line,int priority,string mood){
   return new MatchReader.Cue{Kind=kind,Event=kind,Line=line,Priority=priority,At=now,Mood=mood};
  }
  static bool Twice(bool flag,ref long at,long now){
   if(!flag)return false;
   bool ok=now-at>=100&&now-at<=1450;at=now;return ok;
  }
  public MatchReader.Cue Update(GameHud.Facts f,long now){
   if(f==null)return null;
   if(f.Blocked){Clear();blockUntil=now+850;return null;}
   if(now<blockUntil)return null;
   bool two=Twice(f.Pair,ref dbl,now),three=Twice(f.Triple,ref triple,now);
   if(f.Twin){if(now-lastHeld>30000)twinOn=false;lastHeld=now;}
   bool dual=Twice(f.Twin,ref twin,now);
   bool support=Twice(f.Assist,ref assist,now);
   // Evidence must come from different frames inside one popup.
   bool credit=(f.Score && now-Math.Max(head,kill)<=1450) || ((f.Frag||f.Head) && now-xp<=1450);
   bool close=(f.Close && now-kill<=1100) || (f.Frag && now-near<=1100);
   if(f.Score)xp=now;
   if(f.Frag)kill=now;
   if(f.Head)head=now;
   if(f.Close)near=now;
   if((two||three)&&!f.Assist&&now-lastCombo>6000){
    lastCombo=lastFrag=now;Clear();
    return Make(now,"连杀提示",three?"三杀提示亮了！刚才这一波接得真紧。":"双杀！刚才这两下衔接得真利落。",10,"proud");
   }
   if(f.Assist||now-assist<1450){
    xp=kill=near=head=-60000;
    if(support&&now-lastAssist>16000){
     lastAssist=now;return Make(now,"助攻","助攻提示亮了，这波配合得漂亮！",5,"praise");
    }
    return null;
   }
   if((credit||close) && now-lastFrag>=5100){
    bool precise=credit && now-head<=1450;
    lastFrag=now;xp=kill=head=near=-60000;
    if(precise)return Make(now,"爆头提示","爆头提示都亮了，这一下瞄得真准！",7,"proud");
    if(close)return Make(now,"近距离击杀","贴得这么近还拿下了，刚才真替你捏把汗！",7,"awe");
    return Make(now,"击杀提示","击杀提示跳出来了，这一下真干脆！",6,"praise");
   }
   if(dual&&!twinOn&&now-lastTwin>=35000){
    twinOn=true;lastTwin=now;
    return Make(now,"双持装备","两把枪一起上场啦，这架势真帅！",6,"fun");
   }
   return null;
  }
 }
}

