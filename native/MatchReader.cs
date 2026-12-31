using System;
using System.Drawing;
using System.Linq;
using System.Collections.Generic;
using System.Text.RegularExpressions;
using Snowbreak.Screen;
namespace Snowbreak.Live {
  // In-memory observations only. Retain fixed categories and times, never OCR text.
  internal sealed class MatchReader {
    public sealed class Cue {
      public string Kind,Line,Mood,Event;
      internal string Chosen;
      public int Priority;
      public long At;
    }
    static string Clean(string s){return Regex.Replace((s??"").ToUpperInvariant(),@"[\s!！·。|]+","");}
    static bool Has(string t,string re){return Regex.IsMatch(t,re,RegexOptions.CultureInvariant);}
    static string ClassFor(string row){
      string a=Clean(row);
      if(a.Length>30||Has(a,@"拾取|按住|切换至|推荐|PICKUP|HOLD|解锁|挑战|换成|替换|SWAPTO"))return "";
      string w=Regex.Replace(a,@"^([0-9]{1,3}[/\\|]?[0-9]{0,3})|([0-9]{1,3}[/\\|][0-9]{1,3})$","");
      if(Has(w,@"^(突击步枪|突擊步槍|步枪|步槍|ASSAULTRIFLE|AR|XM4|M4A1|M4|AK-?47|AK-?74|M16|KASTOV762|STG44|MCW)$"))return "步枪";
      if(Has(w,@"^(冲锋枪|衝鋒槍|SUBMACHINEGUN|SMG|MP5|MP7|KSV|C9|PP-?919|P90|LACHMANNSUB|WSP-?9|STRIKER9)$"))return "冲锋枪";
      if(Has(w,@"^(狙击步枪|狙击枪|狙擊步槍|SNIPERRIFLE|SNIPER|LR7\.62)$"))return "狙击枪";
      if(Has(w,@"^(霰弹枪|散弹枪|霰彈槍|SHOTGUN)$"))return "霰弹枪";
      if(Has(w,@"^(手枪|手槍|PISTOL|HANDGUN)$"))return "手枪";
      if(Has(w,@"^(轻机枪|輕機槍|LMG|LIGHTMACHINEGUN)$"))return "轻机枪";
      return "";
    }
    string gear="",nextGear="",tag="",active="";
    long lastGear=-1,firstGear=-1,firstTag=-1,lastTag=-1,lastFrag=-10000,lastNotice=-10000,lastSwitch=-10000;
    readonly Queue<long> kills=new Queue<long>();
    public int Switches,Kills,Streaks,Other;
    public string Gear {get{return gear;}}
    int cycle;
    string earlierGear="";
    long changedAt=-30000;
    string Combo(string starter,long now,string ordinary){
      if(now-changedAt<14000 && earlierGear!="" && gear!="" && now-lastGear<=4500){
        string link="刚从"+earlierGear+"换到"+gear+"就"+starter+"，这节奏真漂亮！";
        earlierGear="";return link;
      }
      return ordinary;
    }
    public void Reset(){
      earlierGear="";changedAt=-30000;gear=nextGear=tag=active="";firstGear=firstTag=lastGear=lastTag=-1;
      kills.Clear();lastFrag=lastNotice=lastSwitch=-10000;
    }
    static Cue Make(long now,int rank,string kind,string line,string mood="praise"){
      return new Cue{Kind=kind,Line=line,Mood=mood,Priority=rank,At=now};
    }
    Cue Weapon(Observation o,Seat person,long now){
      var types=o.Gear.Select(ClassFor).Where(s=>s!="").Distinct().ToArray();
      if(types.Length!=1){nextGear="";return null;}
      var w=types[0];
      if(gear==w){lastGear=now;nextGear="";return null;}
      if(nextGear!=w || now-firstGear>1650){nextGear=w;firstGear=now;return null;}
      if(now-firstGear<90)return null;
      string old=gear;
      bool known=lastGear>=0 && now-lastGear<15000 && old!="";
      lastGear=now;gear=w;nextGear="";
      earlierGear=known?old:"";changedAt=now;
      if(!known || now-lastSwitch<4300)return null;
      Switches++;lastSwitch=now;
      string detail=w=="冲锋枪"?"这下节奏可要快起来了！":w=="步枪"?"这回准备稳着打啦？":
          w=="狙击枪"?"连我都跟着屏住呼吸了。":w=="手枪"?"这一换挺利落的。":
          w=="霰弹枪"?"这声势可不小！":"这架势够有气势的。";
      if(person.Role=="芬妮"&&w=="冲锋枪")detail="这节奏本小姐喜欢！";
      return Make(now,6,"换枪",old+"换成"+w+"，"+detail,"fun");
    }
    static string Notice(Observation o){
      var all=o.Hud.Select(Clean).Where(x=>x.Length>1&&x.Length<58).ToArray();
      if(all.Any(x=>Has(x,@"^(你已阵亡|你被击杀|你已死亡|你被消灭|已阵亡|阵亡|KILLEDBY.*|YOUWEREKILLED.*|YOUHAVEDIED|YOUAREDEAD|RESPAWNING)$")))return "death";
      if(all.Any(x=>Has(x,@"观战|回放|队友|助攻|协助|任务|挑战|敌方|击杀确认|KILLCAM|ASSIST|SPECTAT|REPLAY|TEAMMATE|OBJECTIVE(?!CAPTURED$)|CHALLENGE")))return "";
      bool won=all.Any(s=>Has(s,@"^(胜利|战斗胜利|VICTORY|YOUWIN)$"));
      bool lost=all.Any(s=>Has(s,@"^(战败|战斗失败|DEFEAT|YOULOSE)$"));
      if(won || lost)return won&&lost?"mixed":won?"win":"loss";
      foreach(var s in all){
        if(Has(s,@"^(五连杀|五殺|五杀|5连杀|5連殺|5KILLSTREAK|5PLAYERKILLSTREAK|PENTAKILL)$"))return "five";
        if(Has(s,@"^(四连杀|四殺|四杀|4连杀|4連殺|4KILLSTREAK|4PLAYERKILLSTREAK|QUADKILL)$"))return "four";
        if(Has(s,@"^(三连杀|三杀|三殺|TRIPLEKILL)$"))return "triple";
        if(Has(s,@"^(双杀|雙殺|两连杀|DOUBLEKILL)$"))return "double";
      }
      var code=CodEvents.Read(o);
      if(code==CodEvents.Tag.Kill)return "kill";
      if(code==CodEvents.Tag.Elimination)return "points";
      if(code==CodEvents.Tag.Double)return "double";
      if(code==CodEvents.Tag.Triple)return "triple";
      foreach(var s in all){
        if(Has(s,@"^(正在换弹|换弹中|正在装填|正在重新装填|RELOADING)$"))return "reload";
        if(Has(s,@"^(弹药耗尽|弹药不足|LOWAMMO|NOAMMO|OUTOFAMMO)$"))return "low";
        if(Has(s,@"^(占领成功|已占领据点|据点已占领|OBJECTIVECAPTURED|POINTCAPTURED)$"))return "capture";
      }
      return "";
    }
    public Cue Update(Observation o,Seat who,long now){
      if(o==null||o.Dark||!o.TextAvailable||o.UncertainId||Mind.Private(String.Join(" ",o.PrivacyLines))||Mind.Private(String.Join(" ",o.Lines))){Reset();return null;}
      if(o.Hud.Any(s=>Has(Clean(s),@"观战|回放|KILLCAM|SPECTAT|REPLAY"))){Reset();return null;}
      string n=Notice(o);
      if(n=="mixed"){Reset();return null;}
      bool end=n=="death" || n=="win" || n=="loss";
      if(end){earlierGear=gear=nextGear="";lastGear=-1;}
      Cue switched=end?null:Weapon(o,who,now);
      if(n==""){
        tag="";
        if(now-lastTag>=640)active="";
        return switched;
      }
      lastTag=now;
      if(n==active){tag="";return switched;}
      if(n!=tag || now-firstTag>1550){tag=n;firstTag=now;return switched;}
      if(now-firstTag<90)return switched;
      active=n;tag="";
      if(n=="death" || n=="win" || n=="loss"){
        kills.Clear();earlierGear="";gear=nextGear="";lastGear=-1;lastFrag=-10000;Other++;
        if(n=="death")return Make(now,7,"阵亡","这回先缓一口气，下一轮我还陪你。","warm");
        if(n=="win")return Make(now,9,"胜利","赢啦！这一局打得真漂亮！","proud");
        return Make(now,8,"对局结束","这把可惜了，下一局再来。","warm");
      }
      if(n=="double"||n=="triple"||n=="four"||n=="five"){
        int k=n=="five"?5:n=="four"?4:n=="triple"?3:2;
        string text=new[]{"","","双杀！这两下衔接得真顺。","三杀！这波节奏接得漂亮！","四连杀！这波本小姐可看得过瘾！","五连杀！这回轮到我给你鼓掌啦！"}[k];
        if(who.Role!="芬妮")text=text.Replace("本小姐","我");
        text=Combo(new[]{"","","双杀","三杀","四连杀","五连杀"}[k],now,text);
        Streaks++;lastFrag=now;kills.Clear();return Make(now,10,"连杀提示",text,"proud");
      }
      if(n=="kill"){
        if(now-lastFrag<1400)return switched;
        lastFrag=now;Kills++;kills.Enqueue(now);
        while(kills.Count>0 && now-kills.Peek()>26000)kills.Dequeue();
        if(kills.Count>=4){
          bool five=kills.Count>=5;if(five)kills.Clear();Streaks++;
          return Make(now,9,"连续击杀提示",five?"短短一会儿就看到五次击杀提示了，太快了！":"这么快就刷了四次击杀提示！这波够漂亮的！","proud");
        }
        if(kills.Count>1)return switched;
        return Make(now,4,"击杀",Combo("拿下一个",now,CodEvents.Reply(CodEvents.Tag.Kill,who,cycle++)));
      }
      if(now-lastNotice<8500 || switched!=null)return switched;
      lastNotice=now;Other++;
      if(n=="points")return Make(now,3,"得分",CodEvents.Reply(CodEvents.Tag.Elimination,who,0));
      if(n=="reload")return Make(now,3,"换弹","换弹的工夫，我都跟着紧张起来了。","focus");
      if(n=="capture")return Make(now,6,"占点","据点拿下来了，这一波没白忙！","proud");
      if(n=="low")return Make(now,3,"弹药提示","弹药提示亮了，我也替你捏把汗。","worry");
      return switched;
    }
    public static Bitmap Sample(int phase){
      var b=Fixtures.Make(2,0);
      using(var g=Graphics.FromImage(b))
      using(var font=new Font("Microsoft YaHei UI",23,FontStyle.Bold,GraphicsUnit.Pixel))
      using(var big=new Font("Microsoft YaHei UI",32,FontStyle.Bold,GraphicsUnit.Pixel))
      using(var fmt=new StringFormat{Alignment=StringAlignment.Center,LineAlignment=StringAlignment.Center}){
        g.FillRectangle(Brushes.Black,612,429,336,98);
        g.FillRectangle(Brushes.SlateGray,718,446,phase<2?145:83,12);
        g.FillRectangle(Brushes.Gainsboro,686,440,78,24);
        g.FillRectangle(Brushes.SlateGray,705,456,14,17);
        g.DrawString(phase<2?"ASSAULT RIFLE":"SMG",font,Brushes.White,new RectangleF(613,474,332,48),fmt);
        if(phase>=4){
          g.FillRectangle(Brushes.Black,282,320,398,72);
          g.DrawString("四连杀",big,Brushes.White,new RectangleF(282,320,398,72),fmt);
        }
      }
      return b;
    }
  }
}
