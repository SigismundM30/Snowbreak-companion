using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Linq;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;
using Snowbreak.Screen;
namespace Snowbreak.Live {
  // Only fixed event classes survive a scan. No OCR lines, names or images are retained.
  internal sealed class CodEvents {
    internal enum Tag { None, Elimination, Kill, Double, Triple }
    const RegexOptions Opt=RegexOptions.IgnoreCase|RegexOptions.CultureInvariant;
    static readonly Regex reject=new Regex(@"(?:助攻|队友|队伍|友方|敌方|被击|被杀|击杀了你|淘汰了你|你被|阵亡|复仇者任务|挑战|目标|任务|进度|剩余|击杀确认|回放|观战|ASSIST|TEAMMATE|KILLEDBY|DEATH|SPECTAT|KILLCAM|REPLAY|YOUWERE|CHALLENGE|OBJECTIVE|FRIENDLY)",Opt);
    static readonly Regex kill=new Regex(@"^(?:(?:你已|你|已)(?:成功)?(?:击杀|击毙|消灭|淘汰)(?:了)?(?:敌人|对手|敌军|一名敌人|[:：].{1,36})?|击杀成功|(?:击杀|击毙|消灭|淘汰)[:：].{1,36}|第[0-9]{1,3}(?:次|个)?击杀|YOUKILLED(?:[:：]?.{1,32})?|KILLED[:：].{1,36}|[0-9]{1,3}(?:ST|ND|RD|TH)KILL)$",Opt);
    static readonly Regex score=new Regex(@"^(?:(?:[+＋]?\d{2,4}(?:XP|分)?)(?:消灭|歼灭|击杀|淘汰|击毙|ELIMINATION|ELIMINATED|KILL)|(?:消灭|歼灭|击杀|淘汰|击毙|ELIMINATION|ELIMINATED|KILL)(?:[+＋]?\d{2,4}(?:XP|分)?))$",Opt);
    static readonly Regex multi=new Regex(@"^(?:[+＋]?\d{2,4}(?:XP|分)?)?(?:双杀|双重击杀|二连杀|DOUBLEKILL|三杀|三连杀|TRIPLEKILL)$",Opt);
    static string Tight(string s){return Regex.Replace(s??"",@"[\s·|!！。]+","").ToUpperInvariant();}
    internal static Tag Read(Observation o) {
      if(o==null || o.Dark || !o.TextAvailable || o.UncertainId ||
        Mind.Private(String.Join(" ",o.PrivacyLines)) || Mind.Private(String.Join(" ",o.Lines)))return Tag.None;
      Tag best=Tag.None;
      foreach(var row in o.Hud){
        string w=Tight(row);
        if(w.Length<2 || w.Length>54)continue;
        if(reject.IsMatch(w))return Tag.None;
        if(multi.IsMatch(w)){
          if(w.Contains("三")||w.Contains("TRIPLE"))best=Tag.Triple;
          else if(best<Tag.Triple)best=Tag.Double;
        }else if(kill.IsMatch(w) && best<Tag.Kill)best=Tag.Kill;
        else if(score.IsMatch(w) && best==Tag.None)best=Regex.IsMatch(w,"击杀|击毙|KILL")?Tag.Kill:Tag.Elimination;
      }
      return best;
    }
    Tag candidate,active;
    long seen=-1,first=-1,last=-10000;
    public int Matches;
    public void Reset(){candidate=active=Tag.None;seen=first=-1;}
    public Tag Tick(Tag t,long ms){
      if(t==Tag.None){
        candidate=Tag.None;
        if(seen>=0 && ms-seen>=650)active=Tag.None;
        return Tag.None;
      }
      seen=ms;
      if(t==active)return Tag.None;
      if(candidate!=t || ms-first>1500){candidate=t;first=ms;return Tag.None;}
      if(ms-first<95)return Tag.None;
      candidate=Tag.None;
      if(active!=Tag.None && t<=active)return Tag.None;
      active=t;
      if(ms-last<2400 && t<Tag.Double)return Tag.None;
      Matches++;last=ms;return t;
    }
    public static string Label(Tag t){
      return t==Tag.Double?"双杀":t==Tag.Triple?"三杀":t==Tag.Elimination?"消灭得分":"击杀";
    }
    public static string Reply(Tag t,Seat seat,int i){
      bool f=seat.Role=="芬妮";
      if(t==Tag.Triple)return f?"三杀！本小姐都想给你颁奖了！":"三杀！这波打得真漂亮！";
      if(t==Tag.Double)return f?"双杀！这回本小姐可看清了！":"双杀！这两下接得真漂亮！";
      if(t==Tag.Elimination)return f?"拿到消灭分啦，本小姐看到了！":"消灭得分，漂亮！";
      var lines=f?new[]{"拿下一个！本小姐看得清清楚楚！","漂亮！这个击杀我给满分！","又拿下一个！手感不错嘛。"}:
        new[]{"漂亮！拿下一个！","这次击杀很干净，继续稳住。","又拿下一个，我看到了！"};
      return lines[i%lines.Length];
    }
    // The prepared demo and the live path use the same crop, OCR and event gate.
    public static async Task<Observation> Inspect(Sight sight,Bitmap b,CancellationToken ct){
      int w=b.Width,h=b.Height;
      var roi=new Rectangle(w*24/100,h*9/100,Math.Max(1,w*55/100),Math.Max(1,h*86/100));
      using(var part=b.Clone(roi,PixelFormat.Format32bppArgb)){
        return await sight.InspectAsync(part,true,ct);
      }
    }
    internal static Bitmap Card(string label,bool side=false){
      var b=Fixtures.Make(2,0);
      using(var g=Graphics.FromImage(b)){
        int x=side?5:290;
        int width=side?193:380;
        g.FillRectangle(Brushes.Black,x,345,width,67);
        using(var font=new Font("Microsoft YaHei UI",side?15:30,FontStyle.Bold,GraphicsUnit.Pixel))
        using(var style=new StringFormat{Alignment=StringAlignment.Center,LineAlignment=StringAlignment.Center})
          g.DrawString(label,font,Brushes.White,new RectangleF(x,345,width,67),style);
      }
      return b;
    }
  }
}
