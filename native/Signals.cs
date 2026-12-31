using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.RegularExpressions;
using Snowbreak.Screen;

namespace Snowbreak.Live {
  // Only keep a compact summary of status lines. A menu item, a sentence
  // containing a keyword, or a status already present on entry is not an event.
  internal sealed class Signals {
    internal sealed class Snapshot {
      public readonly HashSet<string> Flags=new HashSet<string>();
      public int Words=-1,Pages=-1;
    }
    static readonly Regex count=new Regex(@"^(?:字数[:：]?|共)([0-9]{1,6})字?$|^([0-9]{1,6})(?:个?字|words)$",RegexOptions.IgnoreCase);
    static readonly Regex pages=new Regex(@"^(?:幻灯片|第|页码|slide|page)(?:第)?[0-9]{1,4}(?:页)?(?:[,，]?共|/|of)([0-9]{1,4})页?$",RegexOptions.IgnoreCase);
    static readonly Dictionary<string,string> exact=Build();
    static Dictionary<string,string> Build(){
      var table=new Dictionary<string,string>(StringComparer.OrdinalIgnoreCase);
      Action<string,string> add=(key,list)=>{foreach(var s in list.Split('|'))table[s]=key;};
      add("win","胜利|战斗胜利|任务成功|对局胜利|挑战成功|victory|youwin|missionaccomplished");
      add("loss","战败|战斗失败|挑战失败|任务失败|对局失败|defeat|youlose|missionfailed");
      add("clear","通关成功|关卡完成|关卡通过|关卡通关|挑战完成|stageclear|levelclear");
      add("end","对局结束|比赛结束|游戏结束|gameover|matchcomplete|matchended");
      add("low","生命值过低|生命值危急|生命值不足|血量过低|lowhealth|healthcritical");
      add("empty","弹药耗尽|弹药不足|弹药已耗尽|outofammo|noammo");
      add("pause","游戏暂停|游戏已暂停|gamepaused");
      add("up","等级提升|升级成功|levelup");
      add("lost","连接中断|与服务器断开连接|服务器连接中断|正在重新连接|connectionlost|reconnecting");
      add("saved","已保存|保存成功|文件已保存|文档已保存|所有更改已保存|更改已保存|已保存到此电脑|saved|filesaved|allchangessaved");
      add("export","导出成功|导出完成|已成功导出|文件导出成功|exportcomplete|exportsuccessful");
      add("error","保存失败|无法保存文件|文档保存失败|未能保存|savefailed|couldn’tsave");
      add("conflict","同步失败|同步冲突|上传失败|syncfailed|syncconflict|uploadfailed");
      add("cell","公式错误|#DIV/0!|#REF!|#VALUE!|#NAME?|#NUM!|#SPILL!");
      return table;
    }
    public static Snapshot Read(string[] lines,bool game,bool doc){
      var r=new Snapshot();
      if((!game && !doc) || lines==null)return r;
      foreach(string line in lines){
        if(String.IsNullOrWhiteSpace(line) || line.Length>70)continue;
        var s=Regex.Replace(line,@"\s+","").Trim('。','·');
        string flag;
        if(exact.TryGetValue(s,out flag) || exact.TryGetValue(s.TrimEnd('!','！','.'),out flag))
          r.Flags.Add(flag);
        if(!doc)continue;
        var m=count.Match(s);
        if(m.Success)r.Words=Int32.Parse(m.Groups[1].Success?m.Groups[1].Value:m.Groups[2].Value);
        m=pages.Match(s);
        if(m.Success)r.Pages=Int32.Parse(m.Groups[1].Value);
      }
      return r;
    }
    // Keep the verified observation separate from the companion's comment.
    // Entries follow the nine moods below. @ is the current profile's address.
    enum Tone { Win, Loss, Alert, Wait, Flash, Saved, Problem, Progress, Chart }
    static readonly Dictionary<string,string[]> voices=new Dictionary<string,string[]>{
      {"里芙",new[]{
        "漂亮，@。","我在。想再试就继续。","别勉强。","歇一会儿，@。","我也看到了。",
        "可以放心了。","先别关。我陪你看。","我在，慢慢来。","高低一眼就看清了。"}},
      {"芬妮",new[]{
        "本小姐看中的人，当然厉害！","本小姐陪你把场子找回来！","小心点，本小姐看着呢！","给本小姐留点时间嘛！","差点抢了本小姐的风头！",
        "好啦，本小姐验收！","先别急着关，有我陪你呢！","这进度，本小姐很满意！","最高那根真抢眼！"}},
      {"辰星",new[]{
        "郎君，这一刻我会记得。","郎君，我们慢慢来。","郎君，留意一下。","容我陪你片刻。","来得很突然，郎君。",
        "郎君，这下可以安心了。","先看清提示再继续。","又往前了一步，我记着呢。","郎君，高低一眼便知。"}},
      {"凯茜娅",new[]{
        "这么漂亮，是特意给我看的？","想让我多陪你一局？好啊。","可别让我担心，@。","正好，分我一点时间？","连我也被晃到了。",
        "这回能放心看我一眼了？","玩笑先欠着，看看提示。","悄悄赶了不少进度嘛。","最显眼的那根，你也看到了？"}},
      {"茉莉安",new[]{
        "请允许我为您喝彩。","稍作休息，再继续好吗？","请多留心，@。","要喝杯茶吗？","让我也眯了眯眼。",
        "辛苦了，@。","请稍等，我们再核对一下。","这样读下去，很有条理呢。","各处的差别一目了然。"}},
      {"安卡希雅",new[]{
        "这段值得回放。","再来一把？我接着观战。","提醒弹出来了，别漏看。","现在是休息回合。","亮度有点超标。",
        "存档点到了。","先别退出，看看提示。","进度条又走了一截。","高低差，连我都不用细看。"}},
      {"米娅",new[]{
        "我就知道你做得到！","我们还能再试一次呀！","小心，我陪着你！","我也在这儿歇会儿！","亮得我都眨眼了！",
        "好耶，可以放心啦！","我们一起把问题找出来吧！","每一步都算数，@！","一下就能看出谁更高了！"}},
      {"肴",new[]{
        "可以提前收工了吗？","歇口气，咱们不加班。","当心，安全第一。","正好，陪我偷个懒。","把我的瞌睡都赶跑了。",
        "离下班又近了一步。","先别关，返工可要加班。","照这速度，能准点收工吧？","省得挨个数，真好。"}},
      {"苔丝",new[]{
        "快看快看，掌声给你！","刚才算暖场，下一幕我陪你。","看这里，别错过提醒！","中场休息，观众还在呢。","连魔术师也吓了一跳！",
        "锵锵，收尾很漂亮！","稍等一下，先看清提示。","快看，你又往前走了一段！","最显眼的那根，出场啦！"}},
      {"瑟瑞斯",new[]{
        "这次我得好好记住。","嗯……下次也一起，好吗？","我怕忘了，先提醒你。","这回换我等你啦。","我还记得亮起来的样子。",
        "太好了，这样就不怕忘啦。","趁我还记得，咱们核对一下。","这段进展，值得记下来。","这么排着，容易记多了。"}},
      {"伊切尔",new[]{
        "太好了！我也想跟着跳！","我还在你身边呢！","当心呀，@！","我就坐在这儿等！","好亮！你也眨眼了吗？",
        "我可以放心啦！","别急，我陪你找找看！","我一直跟着你呢！","高高低低的，真好认！"}},
      {"恩雅",new[]{
        "姐姐也替你高兴。","来，姐姐陪你缓一缓。","小心些，姐姐会担心的。","要不要靠着姐姐歇会儿？","有点晃眼，别累着眼睛。",
        "姐姐这下也放心了。","先不急，姐姐陪你看。","慢慢写，姐姐在呢。","这下比较起来轻松多了。"}},
      {"芙提雅",new[]{
        "芙提雅老师给你加分！","换个办法再试一次？","先注意这个提醒！","老师宣布，课间休息！","亮度变化真明显！",
        "好啦，这一步通过！","先看提示，咱们一步步排查。","进度不错，老师看见啦！","看，差距一下就直观了！"}},
      {"琴诺",new[]{
        "琴诺……也好开心。","琴诺可以陪你再来一次吗？","请小心，琴诺会担心。","琴诺在这里等你。","琴诺有点吓到了……",
        "这样……琴诺就安心了。","那个，我们再看看提示好吗？","琴诺想陪你慢慢写。","琴诺也能一眼看出差别了。"}},
      {"猫汐尔",new[]{
        "唔，我也有点高兴，喵。","还想再试吗？我在听。","喵，留意这里。","我可以在旁边趴一会儿吗？","我眨眼了。你呢？",
        "唔，放心了，喵。","这里不对，一起看看？","我看见了，喵。","高低不一样，很好分辨。"}},
      {"卜卜",new[]{
        "嘿嘿，本天师也沾点喜气！","咱们重整旗鼓，我给你打气！","当心呀，本天师可没开玩笑！","本天师陪你养养精神！","比我的符还亮！",
        "好兆头！这下可以放心啦！","先看提示，本天师陪你查。","步步有进展，天开景运！","高低错落，看着真清楚！"}},
      {"奈莉德",new[]{
        "这个结果值得肯定。","先别急着下结论。","当心，别冒险。","暂缓一下，我等你。","我看清的只有这一瞬。",
        "这一步确认了。","原因待查，先核对提示。","进展很明确。","先看高低，原因另查。"}},
      {"陶",new[]{
        "值得庆贺，@。","先缓一缓，再决定是否继续。","留意风险，@。","现在可以休息片刻。","比预想的要亮。",
        "这一步，可以放心了。","先确认提示，再决定下一步。","进度看得见，别忘了休息。","差距清楚了，判断交给你。"}},
      {"晴",new[]{
        "做得好，保持这个状态！","休整一下，再来！","注意，先稳住！","起来活动下肩膀吧。","让我也愣了一下。",
        "好，可以稍作休整了。","先核对提示，我和你一起。","节奏很好，别忘了休整。","差别很清楚，做得不错。"}},
      {"克罗瑞娜",new[]{
        "真精彩，下一回我也想试试。","如果愿意，我们就再试一次。","请当心，我有点担心。","我可以陪你坐一会儿吗？","让我也有些吃惊。",
        "嗯，这样我就放心了。","请稍等，我们一起核对好吗？","我也想试着接下去写。","这样对比很清楚，我学会了。"}},
      {"薇蒂雅",new[]{
        "真想把这一幕留在片尾。","还没到片尾呢，我陪你。","当心，先看提示。","这一幕先停在这里吧。","像电影中突然切来的亮场。",
        "这一段可以安心收尾了。","稍等，先看清这里的提示。","看着你写，下一幕都浮现了。","这下视觉重点很清楚呢。"}},
      {"妮塔",new[]{
        "好兄弟，这把漂亮！","有我呢，好兄弟，再来！","好兄弟，留点神！","正好喘口气，咱不赶时间！","晃得我眼睛都睁大了！",
        "好啦，这份功夫没白费！","先别关，省得白忙一趟。","好兄弟，干劲十足啊！","省事多了，一眼能比出高低！"}},
      {"埃达",new[]{
        "这个结果符合你的期待吗？","下一次，你会做何选择？","需要注意这条提示。","继续与否，由你决定。","变化只持续了片刻。",
        "结果已经确认。","先读提示，再判断原因。","进展已可见。","差异可见，成因仍待确认。"}},
      {"胧嫣",new[]{
        "这份喜气，我也想分一点。","不急，这一回我陪你缓缓。","小心些，可别教我挂心。","分我片刻闲暇，可好？","真叫人移不开眼。",
        "如此，我也安心了。","先瞧仔细了，别白费心力。","又有新进展，这笔时间花得值。","高下分明，省了好些功夫。"}}
    };
    static Reaction Say(string code,string mood,Seat seat,string fact,Tone tone){
      string[] lines;
      string extra=voices.TryGetValue(seat.Role,out lines)?lines[(int)tone]:"";
      return new Reaction{Event=code,Line=seat.Addressed(fact+extra.Replace("@",seat.Address)),Mood=mood};
    }
    // An end screen can last longer than the burst. Only describe a game banner
    // when two independent, central OCR reads agree on the exact same notice.
    public static Reaction Banner(Snapshot first, Snapshot last, Seat seat){
      if(first==null || last==null || first.Flags.Count!=1 || !first.Flags.SetEquals(last.Flags))return null;
      switch(first.Flags.First()){
        case "win":return Say("胜利提示","proud",seat,"看到胜利提示了！",Tone.Win);
        case "loss":return Say("失败提示","sad",seat,"画面上是战败提示。",Tone.Loss);
        case "clear":return Say("通关提示","praise",seat,"看到通关提示了！",Tone.Win);
        case "pause":return Say("游戏暂停","warm",seat,"游戏暂停了。",Tone.Wait);
        case "lost":return Say("连接异常","worry",seat,"有掉线提示。",Tone.Alert);
        case "low":return Say("低生命提示","worry",seat,"有生命值过低的提示。",Tone.Alert);
        case "empty":return Say("弹药警告","worry",seat,"提示弹药不足了。",Tone.Alert);
        case "end":return Say("对局结束","relief",seat,"画面提示对局结束了。",Tone.Wait);
        default:return null;
      }
    }
    public static Reaction Detect(Snapshot before,Snapshot now,Frame[] frames,bool game,bool doc,string role,bool minimal){
      return Detect(before,now,frames,game,doc,new Seat{Role=role},minimal);
    }
    public static Reaction Detect(Snapshot before,Snapshot now,Frame[] frames,bool game,bool doc,Seat seat,bool minimal){
      if(before==null || now==null || frames.Length<2)return null;
      Func<string,bool> added=k=>now.Flags.Contains(k)&&!before.Flags.Contains(k);
      if(game){
        if(added("lost"))return Say("连接异常","worry",seat,"连接不稳。",Tone.Alert);
        if(now.Flags.Contains("win")&&now.Flags.Contains("loss"))return null;
        if(added("win"))return Say("胜利提示","proud",seat,"赢了！",Tone.Win);
        if(added("loss"))return Say("失败提示","sad",seat,"这次没拿下。",Tone.Loss);
        if(added("clear"))return Say("通关提示","praise",seat,"过关了！",Tone.Win);
        if(added("end"))return Say("对局结束","relief",seat,"这局结束了。",Tone.Wait);
        if(added("low"))return Say("低生命提示","worry",seat,"血量告急！",Tone.Alert);
        if(added("empty"))return Say("弹药警告","worry",seat,"弹药不足！",Tone.Alert);
        if(added("up"))return Say("升级提示","praise",seat,"升级了！",Tone.Win);
        if(added("pause"))return Say("游戏暂停","warm",seat,"暂停了。",Tone.Wait);
        if(Flash(frames))return Say("局部亮光迸发","awe",seat,"刚才那道闪光，",Tone.Flash);
      }else if(doc){
        if(now.Flags.Contains("saved") && now.Flags.Contains("error"))return null;
        if(added("error"))return Say("保存失败提示","worry",seat,"保存没成功！",Tone.Problem);
        if(added("conflict"))return Say("同步异常","worry",seat,"同步或上传有异常。",Tone.Problem);
        if(added("cell"))return Say("公式错误提示","focus",seat,"有公式报错了。",Tone.Problem);
        if(added("export"))return Say("导出成功提示","relief",seat,"导出完成。",Tone.Saved);
        if(added("saved")&&!now.Flags.Contains("error"))return Say("保存成功提示","relief",seat,"已保存。",Tone.Saved);
        if(before.Pages>0 && now.Pages==before.Pages+1)return Say("页数增加","focus",seat,"又多了一页。",Tone.Progress);
        if(before.Words>=0 && now.Words-before.Words>=35)return Say("字数增加","praise",seat,"字数多了不少。",Tone.Progress);
        if(Bars(frames.Last())&&!Bars(frames[0]))return new Reaction{Event="新增柱状图",Mood="praise",Line=seat.Role=="芬妮"?"柱状图一加，哪根更高本小姐一眼就看出来了！":"换成柱状图之后，高低差一眼就能看清了。"};
        if(minimal && NewRows(frames[0],frames.Last()))return Say("新增多行文字","warm",seat,"添了好几行。",Tone.Progress);
      }
      return null;
    }

    // Look for a localized burst with a bright core, not a camera cut or a
    // uniform fade. Never infer a hit, its cause or a casualty from this.
    static bool Flash(Frame[] frames){
      var a=frames[0].Stamp;
      foreach(var frame in frames.Skip(1)){
        if(frame.Difference(frames[0])>5600)continue;
        var b=frame.Stamp;int gain=0,core=0;
        for(int y=10;y<80;y++)for(int x=16;x<144;x++){
          int i=3*(y*160+x);
          if(b[i+2]<234 || b[i+1]<146 || b[i+1]+b[i+2]-a[i+1]-a[i+2]<128)continue;
          gain++;
          if(b[i+1]>215 && b[i]>95)core++;
        }
        if(gain>=370 && core>=85 && core*2>=gain/3)return true;
      }
      return false;
    }

    // Vertically uniform coloured bars sharing a baseline, separated by
    // regular gaps, with different heights. Ignore the ribbon and status bar.
    static bool Bars(Frame frame){
      var a=frame.Stamp;
      for(int y=79;y>=32;y--){
        int n=0,last=-1,spacing=0,lo=100,hi=0;
        for(int x=18;x<154;x++){
          int p=(y*160+x)*3;
          if(Math.Max(a[p],Math.Max(a[p+1],a[p+2]))-Math.Min(a[p],Math.Min(a[p+1],a[p+2]))<58 ||
             Distance(a,p,p+480)<100)continue;
          int end=x;
          while(end<155 && Distance(a,p,p+3*(end+1-x))<50)end++;
          int width=end-x+1;x=end;
          if(width<3||width>24)continue;
          p+=3*(width/2);
          int h=1;
          while(y-h>14 && Distance(a,p,p-h*480)<54)h++;
          if(h<7)continue;
          int step=end-last;
          if(n>1 && Math.Abs(step-spacing)>3){n=0;lo=100;hi=0;}
          n++;lo=Math.Min(lo,h);hi=Math.Max(hi,h);last=end;spacing=step;
          if(n>=4 && hi-lo>=6)return true;
        }
      }
      return false;
    }
    static int Distance(byte[] a,int i,int j){
      return Math.Abs(a[i]-a[j])+Math.Abs(a[i+1]-a[j+1])+Math.Abs(a[i+2]-a[j+2]);
    }
    // Require text-like separated dark strokes in a previously blank
    // editing area and many unchanged strokes elsewhere (no page switch).
    static bool NewRows(Frame start,Frame end){
      int change=end.Difference(start);
      if(change<20 || change>1650)return false;
      var a=start.Stamp;var b=end.Stamp;
      int oldInk=0,lost=0,added=0,outside=0,scroll=0;
      int last=-5,aligned=0,left=-1;
      for(int y=0;y<90;y++){
        int ink=0,edges=0,first=160,right=0;
        for(int x=0;x<160;x++){
          int i=(y*160+x)*3+1;
          if(x<29 || x>=146 || y<20 || y>=82){
            if(Math.Abs(a[i]-b[i])>23){
              outside++;
              if(x>=155 && y>=20 && y<82)scroll++;
            }
            continue;
          }
          if(a[i]<210){oldInk++;if(Math.Abs(a[i]-b[i])>32)lost++;}
          // At 160x90, antialiased text is mostly grey. Restrict the
          // evidence to new strokes on light paper and reject solid shapes.
          if(a[i]<230 || b[i]>211 || a[i]-b[i]<40)continue;
          ink++;added++;
          if(Math.Abs(b[i]-b[i-3])>=14)edges++;
          if(first==160)first=x;
          right=x;
        }
        int width=right-first+1;
        if(ink<7 || width<12 || edges<4 || ink*10>width*9)continue;
        // Adjacent scan lines belong to one text row. Count separate
        // rows with a common left margin, allowing bullet indentation.
        if(y-last>=3){
          if(left<0 || Math.Abs(first-left)>7){left=first;aligned=1;}
          else aligned++;
        }
        last=y;
      }
      if(scroll>5 || outside>85 || added<30 || lost*3>added)return false;
      // A blank sheet has no old strokes to match. Require an extra
      // line and unchanged window chrome instead of inventing an anchor.
      if(oldInk<20)return lost<=5 && outside<=20 && aligned>=3;
      return lost*4<=oldInk && aligned>=2;
    }

    // Scheduled fallback only. Never called from Detect: a quiet frame must
    // not turn into an event during ordinary sampling or the built-in demo.
    public static Reaction Comment(Frame[] frames,bool game,bool doc,Seat seat,IEnumerable<Reaction> history,int turn){
      if(seat==null || frames==null || frames.Length==0 ||
         frames.Any(f=>f==null || f.Dark || Frame.IsBlank(f.Stamp)))return null;
      var view=new LocalView(frames,game,doc);
      return view.Choose(seat,history,turn);
    }

    // All measurements use the existing 160 x 90 BGR stamps. No extra capture,
    // OCR, screen text, application name or frame data is kept between calls.
    sealed class LocalView {
      const int W=160,H=90,N=W*H;
      static readonly string[] place={"左上角","上方","右上角","左侧","中间","右侧","左下角","下方","右下角"};
      static readonly string[] colors={"","红","橙","黄","绿","青","蓝","紫","粉"};
      static int Zone(int x,int y){return Math.Min(2,x*3/W)+3*Math.Min(2,y*3/H);}
      static int Hue(int r,int g,int b){
        int max=Math.Max(r,Math.Max(g,b)),span=max-Math.Min(r,Math.Min(g,b));
        if(max<64 || span<38 || span*4<max)return 0;
        int angle=max==r?60*(g-b)/span:max==g?120+60*(b-r)/span:240+60*(r-g)/span;
        if(angle<0)angle+=360;
        if(angle<15 || angle>=346)return 1;
        if(angle<44)return 2;
        if(angle<70)return 3;
        if(angle<165)return 4;
        if(angle<194)return 5;
        if(angle<256)return 6;
        return angle<300?7:8;
      }
      sealed class Spot {
        public int Size,SumX,SumY,MinX=W,MinY=H,MaxX,MaxY;
        public int X {get{return SumX/Size;}}
        public int Y {get{return SumY/Size;}}
        public int Region {get{return Zone(X,Y);}}
        public bool Compact {get{return Size>=56 && Size<N/6 && (MaxX-MinX+1)*(MaxY-MinY+1)<=Size*4;}}
        public void Add(int x,int y){
          Size++;SumX+=x;SumY+=y;
          if(x<MinX)MinX=x;if(x>MaxX)MaxX=x;
          if(y<MinY)MinY=y;if(y>MaxY)MaxY=y;
        }
      }
      sealed class Tile {
        public int Weight,Light,Dark,Bright,Edges,Delta,Gain,Loss;
        public int Mean {get{return Light/Weight;}}
        public readonly int[] Hues=new int[9];
      }
      sealed class Sample {
        public readonly byte[] Light=new byte[N],HueMap=new byte[N];
        public readonly Spot[] Spots=Enumerable.Range(0,9).Select(i=>new Spot()).ToArray();
        public readonly Tile[] Tiles=Enumerable.Range(0,9).Select(i=>new Tile()).ToArray();
        public int Mean,EdgeCount,Colored,Changes;
        public Sample(Frame source,Sample prior){
          var p=source.Stamp;
          for(int y=0;y<H;y++)for(int x=0;x<W;x++){
            int i=y*W+x,j=i*3,r=p[j+2],g=p[j+1],b=p[j];
            int v=(77*r+150*g+29*b)>>8,c=Hue(r,g,b);
            Light[i]=(byte)v;HueMap[i]=(byte)c;
            var tile=Tiles[Zone(x,y)];
            tile.Weight++;tile.Light+=v;Mean+=v;
            if(v>210)tile.Bright++;
            if(v<58)tile.Dark++;
            if(c>0){
              Spots[c].Add(x,y);Colored++;
              if(Math.Max(r,Math.Max(g,b))-Math.Min(r,Math.Min(g,b))>=78)tile.Hues[c]++;
            }
            if((x>0 && Math.Abs(v-Light[i-1])>=36)||(y>0 && Math.Abs(v-Light[i-W])>=36)){
              tile.Edges++;EdgeCount++;
            }
            if(prior==null)continue;
            int delta=v-prior.Light[i];
            if(delta>48)tile.Gain++;
            if(delta< -48)tile.Loss++;
            if(Math.Abs(delta)>28 || c!=prior.HueMap[i]){
              tile.Delta++;Changes++;
            }
          }
          Mean/=N;
        }
      }
      sealed class Detail {
        public string Topic,First,Second,Mood;
        public int Priority;
      }
      readonly List<Detail> options=new List<Detail>();
      readonly bool game,doc;
      readonly Sample old,now;
      void Add(int priority,string topic,string first,string second,string mood="focus"){
        options.Add(new Detail{Priority=priority,Topic=topic,First=first,Second=second,Mood=mood});
      }
      public LocalView(Frame[] series,bool gaming,bool document){
        game=gaming;doc=document;
        var end=series[series.Length-1];
        // Only compare nearby samples. A gap between minute checks does not
        // establish continuous motion, even if both frames are from one app.
        if(series.Length>1 && end.At>series[0].At && end.At-series[0].At<=8000)old=new Sample(series[0],null);
        now=new Sample(end,old);
        var tiles=now.Tiles;
        if(now.EdgeCount<14 && tiles.Max(t=>t.Mean)-tiles.Min(t=>t.Mean)<10 &&
           now.Colored<80 && (old==null || now.Changes<90))return;
        if(old!=null && now.Changes>=36){
          Changes();
          if(game && series.Length>=3 && end.At-series[0].At<3000 &&
             series.Skip(1).Zip(series,(later,earlier)=>later.Difference(earlier)).Count(n=>n>N/2)>=2)
            Add(118,"景物连续变化","刚才眼前的景物变换得真快","刚才变得好快，我都快跟不上了","awe");
        }
        if(game)Gauges();
        if(doc){
          if(Bars(end))Chart();
          else Page();
        }
        Palette();
        Lighting();
        Structure();
      }

      void Changes(){
        if(now.Changes>800)Pan();
        for(int c=1;c<colors.Length;c++){
          var a=old.Spots[c];var b=now.Spots[c];
          string color=colors[c]+"色";
          if(a.Compact && b.Compact && a.Size*3>=b.Size*2 && b.Size*3>=a.Size*2 &&
             Math.Abs((a.MaxX-a.MinX)-(b.MaxX-b.MinX))<10 && Math.Abs((a.MaxY-a.MinY)-(b.MaxY-b.MinY))<9){
            int dx=b.X-a.X,dy=b.Y-a.Y;
            if(Math.Abs(dx)>=17 || Math.Abs(dy)>=12){
              string direction=Math.Abs(dx)>=Math.Abs(dy)?(dx>0?"右":"左"):(dy>0?"下":"上");
              Add(124,color+"位置向"+direction,"那一抹"+color+"往"+direction+"挪了","刚才那块"+color+"，现在更靠"+direction+"了","fun");
            }
          }else if(b.Compact && b.Size>=100 && a.Size<12 && now.Changes<N/4){
            string at=place[b.Region];
            Add(120,at+"出现"+color,at+"多了一抹"+color,"刚才"+at+"冒出了一小块"+color,"awe");
          }
        }
        int shift=now.Mean-old.Mean;
        if(Math.Abs(shift)>19){
          bool up=shift>0;
          Add(119,up?"整体变亮":"整体变暗",up?"这会儿一下亮了不少":"刚才还亮着，现在暗了不少",
              up?"画面比刚才明亮多了":"画面比刚才暗了许多",up?"awe":"focus");
        }
        int idx=0;
        for(int i=1;i<9;i++)if(now.Tiles[i].Delta>now.Tiles[idx].Delta)idx=i;
        var area=now.Tiles[idx];string region=place[idx];
        if(area.Delta>80 && area.Delta*2>=now.Changes){
          if(area.Gain>=64 && area.Gain>area.Loss*3)
            Add(117,region+"局部变亮",region+"那一块亮起来了",region+"突然亮了一块，我差点眨眼","awe");
          else if(area.Loss>=64 && area.Loss>area.Gain*3)
            Add(117,region+"局部变暗",region+"那片暗下来了","和刚才比，"+region+"暗了些");
          if(now.Changes>=150)
            Add(81,region+"局部变化","刚才变化最明显的地方在"+region,region+"那一小片动静最明显");
        }
      }

      // Look for a shared translation of the image, never an inferred movement
      // of the player. Require improvement over no motion in multiple regions.
      void Pan(){
        int initial=0,best=Int32.MaxValue,bx=0,by=0;
        for(int k=0;k<=40;k++){
          int offset=k<=20?k: k-20;
          int d=(offset+1)/2*(offset%2==0?-1:1);
          int dx=k<=20?d:0,dy=k>20?d:0;
          int loss=0,better=0,fields=0;
          for(int y=13;y<77;y+=3)for(int x=15;x<145;x+=4){
            int p=y*W+x;
            int err=Math.Abs(old.Light[p]-now.Light[p+dx+dy*W]);
            loss+=Math.Min(80,err);
            if(k!=0 && err+12<Math.Abs(old.Light[p]-now.Light[p])){
              better++;fields|=1<<Zone(x,y);
            }
          }
          if(k==0){initial=loss;continue;}
          if(better>105 && (fields & (fields-1))!=0 && loss<best){best=loss;bx=dx;by=dy;}
        }
        if(initial<7800 || best>initial*.6)return;
        string direction=bx!=0?(bx>0?"右":"左"):(by>0?"下":"上");
        string subject=doc?"页面内容":"画面里的景物";
        Add(122,"画面整体向"+direction,subject+"往"+direction+"移了一截","刚才"+subject+"一起往"+direction+"挪了","focus");
      }
      // Horizontal runs of similarly spaced, equally coloured marks. Even
      // when a run looks like a gauge we describe only the observable geometry.
      void Gauges(){
        int count=0,zone=0,tint=0,bar=0,barZone=0,barTint=0,change=0,atChange=0,changeHue=0;
        for(int y=2;y<H-2;y++){
          if(y>20 && y<68)continue;
          int color=0,last=-1,unit=0,step=0,n=0;
          for(int x=1;x<W-1;x++){
            int at=W*y+x,c=now.HueMap[at];
            if(c==0)continue;
            int left=x;
            while(x<W-2 && now.HueMap[y*W+x+1]==c)x++;
            int length=x-left+1;
            if(length>=9 && length<70){
              int strong=0;
              for(int j=at;j<at+length;j++)if(now.HueMap[j-W*2]!=c && now.HueMap[j+W*2]!=c)strong++;
              if(strong*4>=length*3){
                if(length>bar){bar=length;barZone=Zone(left+length/2,y);barTint=c;}
                // Require a fixed left edge and two matching rows. Never infer
                // what the bar represents (health, energy, progress, etc.).
                if(old!=null && old.HueMap[at-1]!=c && old.HueMap[at]==c){
                  int before=1;
                  while(left+before<W && old.HueMap[at+before]==c)before++;
                  int delta=length-before;
                  if(before>=9 && before<70 && Math.Abs(delta)>=5 && Math.Abs(delta)>Math.Abs(change)){
                    int matching=0;
                    for(int j=0;j<Math.Max(before,length);j++)
                      if((old.HueMap[at+W+j]==c)==(j<before) && (now.HueMap[at+W+j]==c)==(j<length))matching++;
                    if(matching*10>=Math.Max(before,length)*9){
                      change=delta;atChange=Zone(left+length/2,y);changeHue=c;
                    }
                  }
                }
              }
            }
            if(length<2 || length>8){n=0;continue;}
            int gap=left-last-1;
            if(n==0 || color!=c || gap<1 || gap>4 || Math.Abs(unit-length)>1 ||
               (n>1 && Math.Abs(step-gap)>1))n=0;
            if(n==0)unit=length;
            color=c;step=gap;last=x;n++;
            if(n>=4 && n>count){count=n;zone=Zone(x-n*unit/2,y);tint=c;}
          }
        }
        if(change!=0){
          string label=place[atChange]+"的"+colors[changeHue]+"色横条";
          string effect=change>0?"长":"短";
          Add(128,label+"变"+effect,label+"变"+effect+"了一截",label+"比刚才"+effect+"了","focus");
        }
        if(count>=4){
          string at=place[zone],c=colors[tint]+"色";
          Add(96,at+c+"小标记",at+"那排"+c+"的小标记真整齐",at+"有一排"+c+"的小标记","fun");
        }
        if(bar>=13){
          string at=place[barZone],c=colors[barTint]+"色";
          Add(78,at+c+"横条",at+"有条细细的"+c+"横线",at+"那道"+c+"横条很醒目");
        }
      }

      // Only inspect columns after the shared-baseline test has established
      // bar geometry. Don't extract or infer values or category names.
      void Chart(){
        Add(91,"柱状图高低","这几根柱子的高低，差得挺明显","把柱子排在一起，差别一眼就能看出来","warm");
        int peak=0,runner=0,from=0,to=0,tint=0,runs=0;
        int[] palette=new int[9];
        for(int x=26;x<151;x++){
          int best=0,color=0,length=0,c=0;
          for(int y=19;y<81;y++){
            int h=now.HueMap[y*W+x];
            length=h==0?0:h==c?length+1:1;
            c=h;
            if(length>best){best=length;color=h;}
          }
          if(best<7)continue;
          if(x>to+1 || tint!=color){
            if(to-from>=2)runs++;
            from=x;
          }
          to=x;tint=color;
          if(x-from!=2)continue;
          palette[color]++;
          if(best>peak){runner=peak;peak=best;}else if(best>runner)runner=best;
        }
        if(runs<3)return;
        int common=Array.IndexOf(palette,palette.Max());
        if(palette[common]>=3)
          Add(85,"图表"+colors[common]+"色柱","几根"+colors[common]+"色柱子排得很齐","这张图里，好几根柱子都用了"+colors[common]+"色");
        if(peak>runner+3)
          Add(77,"最高柱明显突出","图里有根柱子比旁边高出一截","最高的那根柱子一下就能认出来","warm");
      }

      void Page(){
        int paper=0,left=0,right=0,aligned=0,rows=0,start=-1,last=-5;
        for(int y=19;y<82;y++){
          int ink=0,first=W,edges=0;
          for(int x=29;x<146;x++){
            int p=y*W+x;
            if(now.Light[p]>226)paper++;
            if(now.Light[p]>=212)continue;
            if(x<87)left++;else right++;
            if(first==W)first=x;
            if(Math.Abs(now.Light[p]-now.Light[p-1])>=16)edges++;
            ink++;
          }
          if(ink<7 || ink>82 || edges<4)continue;
          if(y-last>=3){
            rows++;
            if(start<0)start=first;
            if(Math.Abs(start-first)<=7)aligned++;
          }
          last=y;
        }
        if(rows<3 || paper<4650)return;
        Add(79,"页面浅底行文","底色浅，字就显得清楚了","浅色底上，这几行字挺醒目","warm");
        if(aligned>=3 && aligned*4>=rows*3)
          Add(90,"多行左侧对齐","这几行的开头对得很齐","几行字沿着左边排下来，很整齐","warm");
        if(left>right*3 && left>110)
          Add(74,"右边留白","内容集中在左边，右边留白挺多","右边那片空白，把左边的内容衬得很清楚");
        if(paper>6200)
          Add(61,"行文疏朗","这一页的字排得不挤","行间留着空，读起来挺舒服","warm");
      }

      void Palette(){
        var dominant=Enumerable.Range(1,8).Where(i=>now.Spots[i].Size>=105)
          .OrderByDescending(i=>now.Spots[i].Size).Take(4).ToArray();
        if(dominant.Length==0)return;
        int first=dominant[0];
        if(now.Spots[first].Size>N/4){
          string c=colors[first]+"色";
          Add(68,c+"主色调","这里最抢眼的是大片"+c,"画面里铺了好大一片"+c,"warm");
        }
        foreach(int hue in dominant){
          string c=colors[hue]+"色";
          int z=0;
          for(int i=1;i<9;i++)if(now.Tiles[i].Hues[hue]>now.Tiles[z].Hues[hue])z=i;
          int mass=now.Tiles[z].Hues[hue];
          if(mass>=85 && mass*2>=now.Tiles.Sum(t=>t.Hues[hue])){
            string spot=place[z];
            Add(80,spot+c+"集中",spot+"那抹"+c+"很显眼","我一眼就看见"+spot+"的"+c,"fun");
          }
          if(hue==first)continue;
          int distance=Math.Abs(first-hue);
          if(distance<2 || distance>6 || now.Spots[hue].Size<330)continue;
          string main=colors[first]+"色";
          Add(74,main+"搭"+c,main+"配上"+c+"，还挺抢眼",c+"跟"+main+"搭在一起还挺好看","warm");
          break;
        }
      }

      void Lighting(){
        var all=now.Tiles;
        int top=0,bottom=0,left=0,right=0,lo=0,hi=0,points=0;
        for(int i=0;i<9;i++){
          if(all[lo].Mean>all[i].Mean)lo=i;
          if(all[hi].Mean<all[i].Mean)hi=i;
          if(i<3)top+=all[i].Mean;
          if(i>=6)bottom+=all[i].Mean;
          if(i%3==0)left+=all[i].Mean;
          if(i%3==2)right+=all[i].Mean;
          if(all[i].Bright>all[points].Bright)points=i;
        }
        if(Math.Abs(top-bottom)>80)
          Add(64,"上下明暗对比",top>bottom?"上方亮，下面要暗一些":"下方比上方亮了许多",
              top>bottom?"下边明显比上边暗":"上边的颜色比下边暗些","warm");
        if(Math.Abs(right-left)>80)
          Add(64,"左右光线反差",right>left?"右半边比左边亮不少":"光都偏在左边，右边要暗一些",
              right>left?"左边的光比右边弱得多":"右半边的光不如左边亮","focus");
        if(all[hi].Mean-now.Mean>=26)
          Add(62,place[hi]+"亮区",place[hi]+"那一片格外亮","最亮的地方在"+place[hi],"warm");
        if(now.Mean-all[lo].Mean>=34)
          Add(58,place[lo]+"暗区",place[lo]+"那片颜色最深","光线最暗的地方在"+place[lo]);
        if(all[points].Bright>=38 && all[points].Dark>560)
          Add(82,place[points]+"暗处亮点",place[points]+"的暗底上有亮点","暗底衬得"+place[points]+"那点光特别亮","awe");
        int dark=all.Sum(t=>t.Dark),bright=all.Sum(t=>t.Bright);
        if(dark>N/2 && bright>64)
          Add(70,"深色背景衬亮处","暗色背景把亮处衬得真清楚","底色一深，那些亮点更醒目了","warm");
        if(bright>N/2 && dark>90)
          Add(56,"浅底深色细节","浅底上深色的地方格外清楚","深色的部分在浅底上很显眼");
        if(bright>750 && dark>900)
          Add(50,"明暗层次","亮和暗分得很清楚","这画面里的明暗反差真大","focus");
      }

      void Structure(){
        int best=0,where=0;
        for(int i=0;i<9;i++)if(now.Tiles[i].Edges>best){best=now.Tiles[i].Edges;where=i;}
        if(best>60 && best*4>now.EdgeCount)
          Add(67,place[where]+"线条密集",place[where]+"的线条特别密","细节都集中在"+place[where]);
        int h=0,v=0,hy=0,vx=0;
        for(int y=6;y<H-6;y++){
          int edges=0;
          for(int x=2;x<W-2;x++)if(Math.Abs(now.Light[y*W+x]-now.Light[(y-1)*W+x])>32)edges++;
          if(edges>h){h=edges;hy=y;}
        }
        for(int x=7;x<W-7;x++){
          int edges=0;
          for(int y=2;y<H-2;y++)if(Math.Abs(now.Light[y*W+x]-now.Light[y*W+x-1])>32)edges++;
          if(edges>v){v=edges;vx=x;}
        }
        if(h>99){
          string side=place[Zone(W/2,hy)];
          Add(71,side+"横向分界",side+"横着一道分界线",side+"那条横线把上下分得很清楚");
        }
        if(v>56){
          string side=place[Zone(vx,H/2)];
          Add(72,side+"竖向分界",side+"有一道竖着的分界线",side+"那道竖线把左右分开了");
        }
        if(now.Colored<N/40 && now.EdgeCount>180)
          Add(66,"低彩度轮廓","这里几乎都是黑白灰","画面里的彩色很少，轮廓倒是分明","warm");
        if(old!=null && now.Changes<=8 && now.EdgeCount>100)
          Add(40,"画面稳定","这几眼看下来，构图几乎没变","这两眼看下来，画面挺稳","warm");
      }

      // Character delivery applied to the same literal observation. No role
      // has to claim an action, a result or a resource count to fill time.
      static readonly Dictionary<string,string[]> phrases=new Dictionary<string,string[]>{
        {"里芙",new[]{"@，#。","#。我看见了。"}},
        {"芬妮",new[]{"本小姐可注意到了，#！","#。没逃过本小姐的眼睛吧？"}},
        {"辰星",new[]{"郎君，#。","仔细一瞧，#。"}},
        {"凯茜娅",new[]{"留意到了吗？#。","#，你也在看那儿？"}},
        {"茉莉安",new[]{"@，您看，#。","#。您也留意到了吗？"}},
        {"安卡希雅",new[]{"嗯？#。","#。这细节我喜欢。"}},
        {"米娅",new[]{"@，你看，#！","#！我也发现了！"}},
        {"肴",new[]{"唔……#。","#。我可没打瞌睡啊。"}},
        {"苔丝",new[]{"快看快看，#！","#！这一幕够显眼吧？"}},
        {"瑟瑞斯",new[]{"嗯，#。趁现在记一下。","#。这下我记住了。"}},
        {"伊切尔",new[]{"@，你也看见了吗？#！","#！我看得很清楚！"}},
        {"恩雅",new[]{"姐姐也注意到了，#。","#，姐姐看得清呢。"}},
        {"芙提雅",new[]{"老师发现，#！","#。你也发现了吧？"}},
        {"琴诺",new[]{"那个……#。","#。琴诺也注意到了。"}},
        {"猫汐尔",new[]{"唔，#，喵。","#。你也看见了吗？"}},
        {"卜卜",new[]{"嘿嘿，你瞧，#！","#。本天师眼力不错吧？"}},
        {"奈莉德",new[]{"@，留意这处。#。","就眼下看，#。"}},
        {"陶",new[]{"@，不妨细看。#。","#。这处值得留意。"}},
        {"晴",new[]{"@，注意看，#。","#。这一点很明显。"}},
        {"克罗瑞娜",new[]{"我发现，#。","#。我没看漏吧？"}},
        {"薇蒂雅",new[]{"这幅画面里，#。","#，这一幕我记住了。"}},
        {"妮塔",new[]{"好兄弟，你瞧，#！","#！咱俩都瞧见了吧？"}},
        {"埃达",new[]{"从画面看，#。","#。你也注意到这点了吗？"}},
        {"胧嫣",new[]{"让我瞧瞧……#。","#，倒是教人留意。"}}
      };
      public Reaction Choose(Seat seat,IEnumerable<Reaction> history,int turn){
        if(options.Count==0)return null;
        var recent=history==null?new Reaction[0]:history.Where(x=>x!=null).ToArray();
        string[] voice;phrases.TryGetValue(seat.Role,out voice);
        int phase=turn&Int32.MaxValue;
        // If a sparse but legible window has fewer topics than the history
        // holds, do not get stuck forever. Revisit an older visual detail only
        // after two other subjects and never repeat a recently spoken line.
        var ranked=options.Select((d,n)=>new {Detail=d,Last=Array.FindLastIndex(recent,r=>Mind.Similar(r.Event,d.Topic)),
          // Keep genuine motion ahead of static composition. Revisit different
          // parts of a long-running scene on successive turns.
          Score=d.Priority+(phase>0 && d.Priority<97?(phase%5+n)%5*5:0)})
          .Where(x=>x.Last<0 || x.Last<recent.Length-2).OrderBy(x=>x.Last).ThenByDescending(x=>x.Score);
        foreach(var candidate in ranked){
          var item=candidate.Detail;
          for(int i=0;i<3;i++){
            string fact=((phase/2+phase/7+i)%2==0)?item.First:item.Second;
            int index=(phase%3+phase/8+i)%3;
            string pattern=voice==null || index==2?"#。":voice[index];
            string words=seat.Addressed(pattern.Replace("@",seat.Address).Replace("#",fact));
            if(words.Length>40 || recent.Any(r=>Mind.Similar(r.Line,words)))continue;
            return new Reaction{Event=item.Topic,Line=words,Mood=item.Mood};
          }
        }
        return null;
      }
    }
  }
}
