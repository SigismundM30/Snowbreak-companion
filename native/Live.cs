using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Snowbreak.Screen;

namespace Snowbreak.Live {
  internal sealed class Options {
    public int Mode=0, Sample=-1, Power=0;
    public bool Pin;
    public volatile int Seconds=FeedbackSetting.Default;
    public volatile bool Stage=true;
  }
  internal sealed class News {
    public Seat Seat;
    public string State,Detail,Speech,Engine,Source,Summary;
    public bool Active;public int Preview=-1;
  }
  internal sealed class Live {
    readonly Desktop pet=new Desktop();
    readonly Options cfg;
    readonly Action<News> display;
    readonly Stopwatch clock=Stopwatch.StartNew();
    readonly List<Reaction> history=new List<Reaction>();
    Seat seat;
    Target target,pinned;
    long refreshAt,nextGpu,focusAt,pauseUntil;
    int recoveries,consecutiveFailures;
    string lastState,lastDetail,profile="",lastSource="",speaker="";
    Engine engine;
    bool busy;
    public Live(Options config,Action<News> update){cfg=config;display=update;}
    // Session counts only. Never store frames, OCR text, model output or window titles here.
    int attempts,usable,rounds,delivered,discarded,badImage,protectedSkips,ocrFail,
        retries,detected,modelTries,modelUsed,modelDown,filtered,unclear,heuristic;
    string outcome="等待首轮采样",lastIssue="暂无",screen="等待切入",lastTime="";
    void Note(string reason){lastIssue=DateTime.Now.ToString("HH:mm:ss")+" "+reason;}
    void Missing(string reason){discarded++;Note(reason);}
    string Snapshot(){
      return "目标 "+screen+"    取帧 "+attempts+"    可用 "+usable+"    分析 "+rounds+" 轮    气泡 "+delivered+
        "\n不可见 "+badImage+"    隐私跳过 "+protectedSkips+"    文字检查失败 "+ocrFail+"    切换中断 "+discarded+
        "\n模型采用 "+modelUsed+"/"+modelTries+"    未采用 "+filtered+"    失败 "+modelDown+"    无新内容 "+unclear+
        "\n事件 "+detected+"    本机判断 "+heuristic+"    气泡未确认 "+retries+"    "+lastTime+
        "\n最近进度   "+outcome+"\n最近提示   "+lastIssue;
    }
    void Say(string state,string details,string speech=null,bool active=false){
      if(lastState==state && lastDetail==details && speech==null && state!="暂时停看" && state!="等待切回窗口" && state!="等待游戏")return;
      display(new News{State=state,Detail=details,Speech=speech,Seat=seat,Active=active,Engine=profile,Source=lastSource,Summary=cfg.Sample<0?Snapshot():null});
      lastState=state;lastDetail=details;
    }
    void Reset(){
      ResetMatch();target=null;pauseUntil=0;lastState=lastDetail=null;
    }
    void Light(string why){
      if(engine!=null){engine.Dispose();engine=null;}
      profile="轻量识别"+(why==""?"":" · "+why);lastState=null;
    }
    async Task Load(Budget gpu,CancellationToken stop){
      Tier tier=Budget.Choose(cfg.Power,gpu.Free,Engine.Has(false),Engine.Has(true));
      while(tier!=Tier.Signals){
        bool large=tier==Tier.Large;
        profile=large?"Qwen3-VL 8B":cfg.Power==2?"Qwen3-VL 2B · 节省显存":"Qwen3-VL 2B";
        Say("正在加载视觉模型","暂未采集画面");
        engine=new Engine(large);
        try{
          await engine.Start(stop);gpu.Refresh();
          if(gpu.Free<0 || gpu.Free>=880)return;
        }catch(Exception){stop.ThrowIfCancellationRequested();}
        Light("模型不可用");gpu.Refresh();
        tier=large?Budget.Choose(0,gpu.Free,Engine.Has(false),false):Tier.Signals;
      }
      if(profile=="")Light(cfg.Power==1?"不加载模型":Engine.Has(false)?"为前台留显存":"未找到小模型");
    }
    internal static bool SameWindow(Target a,Target b){return a!=null && b!=null && a.Handle==b.Handle && a.Pid==b.Pid;}
    int Limit(bool game){return engine==null?0:busy?480:engine.Large?(game?768:864):(game?608:768);}
    long Now {get{return clock.ElapsedMilliseconds;}}
    bool UpdateSeat(){
      var fresh=pet.Current();refreshAt=Now+1550;
      if(!seat.Available && !fresh.Available && seat.Reason==fresh.Reason && seat.Pid==fresh.Pid)return false;
      if(!seat.Same(fresh)){
        if(fresh.Available && fresh.Role!=speaker){
          speaker=fresh.Role;
          history.Clear();lastSource="";
        }
        Reset();seat=fresh;
        if(!seat.Available){
          Say("暂时停看",seat.Reason);
          if(seat.Pid==0 && seat.Reason=="请先启动尘白桌宠")throw new LiveError("桌宠已退出，本地观察已结束");
        }
      }
      return seat.Available;
    }
    bool SceneStillCurrent(){
      var f=Target.Current();
      return target!=null && SameWindow(f,target) && f.SameView(target) && f.Active();
    }
    void Pause(string reason,int ms){
      if(reason.Contains("敏感"))protectedSkips++;
      else if(reason.Contains("文字"))ocrFail++;
      else badImage++;
      Note(reason);outcome="本轮未送出";pauseUntil=Now+ms;
      ResetMatch();
      Say("暂时停看",reason);
    }
    public async Task Run(CancellationToken stop){
      stop.ThrowIfCancellationRequested();
      seat=pet.Current();
      while(!seat.Available && Now<8500 && (seat.Reason=="正在等待桌宠连接" || seat.Reason=="正在同步角色" || seat.Reason=="正在交谈，等她说完")){
        Say("连接中",seat.Reason);
        await Task.Delay(480,stop);seat=pet.Current();
      }
      speaker=seat.Role;
      if(!seat.Available)throw new LiveError(seat.Reason);
      using(var gpu=new Budget())
      using(var ocr=new Sight()){
        try{
          if(cfg.Sample==3){await DemoMatch(ocr,stop);return;}
          await Load(gpu,stop);
          if(cfg.Sample>=0){await Demo(ocr,stop);return;}
          while(true){
            stop.ThrowIfCancellationRequested();
            int wait=await Tick(gpu,ocr,stop);
            await Task.Delay(Math.Max(45,wait),stop);
          }
        }finally{
          Reset();
          if(sceneToken!=null){sceneToken.Cancel();sceneToken.Dispose();sceneToken=null;}
          if(engine!=null)engine.Dispose();
        }
      }
    }
    // A single foreground-only loop. All window types get the same temporal
    // comparison and cancellation guarantees. Hints only adjust timing and tone.
    async Task<int> Tick(Budget gpu,Sight ocr,CancellationToken stop){
      if(Now>=nextGpu){
        gpu.Refresh();nextGpu=Now+1700;busy=gpu.Pressured;
        if(engine!=null && gpu.Release()){ResetMatch();Light("已让出显存");}
      }
      if(engine!=null && (engine.Exited || consecutiveFailures>=3)){
        Reset();Light("视觉模型中断");consecutiveFailures=0;
        if(recoveries++==0){
          Note("视觉模型中断，尝试重新连接");
          profile="";gpu.Refresh();await Load(gpu,stop);
        }else{
          Note("视觉模型不可用，已切换到轻量，可停止后重试");
        }
        return 190;
      }
      if(Now>=refreshAt)UpdateSeat();
      if(!seat.Available)return 480;
      var front=Target.Current();
      if(front==null || (pinned!=null && !SameWindow(front,pinned))){
        if(target!=null){if(memory.Count>0)discarded++;Reset();}
        screen=pinned==null?"等待切入":"已暂停";
        outcome=pinned==null?(Target.LastGate??"等待可用的前台窗口"):"切回锁定窗口后继续";
        Say("等待切回窗口",outcome);
        return 330;
      }
      if(!SameWindow(front,target) || !front.SameView(target)){
        Reset();target=front;focusAt=Now;
      }
      if(Now<pauseUntil)return (int)Math.Min(320,pauseUntil-Now);
      if(Now<focusAt+1400){
        Say("等待窗口停稳",cfg.Pin && pinned==null?"保持这个窗口在前台即可锁定":"切换时清空上个窗口的画面");
        return 190;
      }
      if(cfg.Pin && pinned==null)pinned=front;
      bool game=cfg.Mode==1 || (cfg.Mode==0 && front.Game);
      bool doc=cfg.Mode==2 || (cfg.Mode==0 && front.Document);
      string kind=game?"游戏":doc?"办公":"通用";
      screen=(cfg.Pin?"已锁定":"跟随前台")+" · "+kind;
      return await Observe(front,ocr,stop,game,doc,kind);
    }
    bool Unique(Reaction r){
      return r!=null && r.Valid && Mind.Moods.ContainsKey(r.Mood) &&
        !history.Any(h=>Mind.Similar(h.Line,r.Line) || CastVoice.RepeatsClause(h.Line,r.Line) || (h.Event.Length>=4 && Mind.Similar(h.Event,r.Event)));
    }
    readonly CastVoice voice=new CastVoice();
    readonly MatchReader match=new MatchReader();
    readonly Story story=new Story();
    readonly PopupReader popups=new PopupReader();
    readonly List<Frame> memory=new List<Frame>();
    MatchReader.Cue queuedCue;
    long nextSend,lastSend=-600000,lastLook=-600000,lastPhoto,lastProgress,lastSpeechHere=-600000;
    int latestEpoch,sceneEpoch;
    Task<Reaction> analysis;
    Reaction backup;
    CancellationTokenSource sceneToken;
    readonly List<Signals.Snapshot> notices=new List<Signals.Snapshot>();
    Signals.Snapshot firstStatus{get{return notices.Count==0?null:notices[0];}}
    void RestartFrames(){
      memory.Clear();notices.Clear();lastPhoto=0;
    }
    void ResetMatch(){
      RestartFrames();queuedCue=null;match.Reset();story.Reset();popups.ResetHistory();history.Clear();
      sceneEpoch++;lastLook=-600000;lastSpeechHere=-600000;lastProgress=0;backup=null;
      if(sceneToken!=null)sceneToken.Cancel();
    }
    void Offer(MatchReader.Cue cue){
      if(cue==null)return;
      if(queuedCue!=null && cue.Priority<queuedCue.Priority && Now-queuedCue.At<4300)return;
      queuedCue=cue;nextSend=Now;outcome="已识别"+cue.Kind+"，等待气泡";
    }
    void OfferAction(Reaction action,string kind,int priority){
      if(!Unique(action))return;
      Offer(new MatchReader.Cue{Kind=kind,Line=action.Line,Mood=action.Mood,Event=action.Event,At=Now,Priority=priority});
    }
    internal static async Task<Reaction> Analyze(Engine model,Frame[] frames,Seat actor,string last,bool game,bool doc,CancellationToken token){
      try{
        for(int variant=1;variant<=2;variant++){
          var packet=Mind.Request(actor,frames,doc?"word":game?"game":"general",game,"",last,variant,true);
          string raw=await model.Generate(packet,token);
          if(token.IsCancellationRequested)return null;
          if(raw.Contains("uncertain"))return new Reaction();
          var r=Mind.Decode(raw,game,"",actor);
          if(!r.Valid || CastVoice.TakesCredit(r.Line) || System.Text.RegularExpressions.Regex.IsMatch(r.Line+r.Event,
             @"视角切换|切换视角|镜头切换|专注感拉满|感觉很专注|专注得让人屏息|真干脆|得分|占领|阵亡|受伤|命中|爆头|击杀|连杀|淘汰|胜利|战败|分界线|色块|点击|按键|账号|弹窗|进度条加载|"+(LiveEnglish.Enabled?"[0-9]":"[A-Za-z0-9]")))continue;
          if(game && System.Text.RegularExpressions.Regex.IsMatch(r.Line+r.Event,@"显卡|帧率|帧数|温度|占用率|处理器|延迟|内存|显存|任务栏|桌宠|右下角的小人|新添的字|这行字|这段文字|读屏|计时器|时间变了|性能监控|状态栏|数字变|时间在走"))continue;
          if(!doc && System.Text.RegularExpressions.Regex.IsMatch(r.Line+r.Event,@"击倒|击中|打死|炸死|炸毁|掉血|手雷击|战绩|拿下人头|打败敌|赢了|输了"))continue;
          // Small models often echo the addressee at the start of every reply.
          string prefix=actor.Address+"，";
          if(r.Line.StartsWith(prefix,StringComparison.Ordinal) && r.Line.Length>=prefix.Length+5)
            r.Line=r.Line.Substring(prefix.Length);
          return r;
        }
        return new Reaction();
      }catch{return null;}
    }
    async Task<int> Observe(Target front,Sight ocr,CancellationToken stop,bool game,bool doc,string kind){
      stop.ThrowIfCancellationRequested();
      long start=Now;attempts++;
      Observation read;bool added=false;
      bool useHud=game && GameHud.Supports(front.Name);
      GameHud.Facts facts=null;
      using(var bmp=front.Grab(busy?1152:game?1600:1376)){
        stop.ThrowIfCancellationRequested();
        if(bmp==null || !front.Active()){Pause("前台画面不可见或受保护",1400);return 900;}
        if(useHud)GameHud.Mask(bmp);
        try{read=await ocr.InspectAsync(bmp,game,stop);}
        catch(OperationCanceledException){throw;}
        catch{Pause("文字检查失败",1300);return 850;}
        stop.ThrowIfCancellationRequested();
        if(!SceneStillCurrent()){Missing("窗口变化，已丢弃旧画面");Reset();return 230;}
        if(Now-start>1700){Pause("文字检查超时",1300);return 650;}
        if(read.Dark){Pause("画面过暗或不可见",1400);return 850;}
        if(!read.TextAvailable){Pause("文字检查不可用",1500);return 900;}
        if(read.UncertainId || Mind.Private(String.Join(" ",read.PrivacyLines)) || Mind.Private(String.Join(" ",read.Lines))){
          Pause("有敏感提示，旧画面已清空",1900);return 1200;
        }
        if(useHud){
          try{facts=await GameHud.Inspect(ocr,bmp,read,stop);}
          catch(OperationCanceledException){throw;}
          catch{Note("局部文字暂不可读，继续用主画面");}
          stop.ThrowIfCancellationRequested();
          if(!SceneStillCurrent()){Missing("窗口变化，已丢弃旧画面");Reset();return 230;}
          if(Now-start>1700){Pause("文字检查超时",1300);return 650;}
        }
        usable++;
        if(Now-lastPhoto>=(game?510:620) || memory.Count==0){
          var photo=Frame.From(bmp,Now,Limit(game),memory.LastOrDefault());
          if(photo.Dark){Pause("画面不可见",1400);return 760;}
          while(memory.Count>0 && (Now-memory[0].At>16500 || memory.Count>=24)){
            memory.RemoveAt(0);notices.RemoveAt(0);
          }
          memory.Add(photo);lastPhoto=Now;added=true;
        }
      }
      var info=Signals.Read(read.Notices,game,doc);
      if(added)notices.Add(info);
      MatchReader.Cue observed=null;
      if(game){
        var special=match.Update(read,seat,Now);
        var popup=popups.Update(facts,Now);
        if(facts!=null && facts.Blocked && special!=null && special.Kind!="阵亡")special=null;
        if(popup!=null && (special==null||popup.Priority>=special.Priority))special=popup;
        var common=story.Scan(read,seat,Now);
        if(special!=null && (special.Kind=="阵亡"||special.Kind=="胜利"||special.Kind=="对局结束"))story.Reset();
        if(common!=null && common.Kind=="过关")match.Reset();
        observed=special!=null && (common==null||special.Priority>=common.Priority)?special:common;
      }else if(doc){
        var notice=Signals.Detect(firstStatus,info,memory.ToArray(),false,true,seat,false);
        if(Unique(notice) && (notice.Event.Contains("失败") || notice.Event.Contains("错误") || notice.Event.Contains("异常") ||
           notice.Event.Contains("保存成功") || notice.Event.Contains("导出成功"))){
          observed=new MatchReader.Cue{Kind=notice.Event,Line=notice.Line,Mood=notice.Mood,At=Now,Priority=6};
        }
      }
      if(observed!=null){
        if(observed.Priority>=7)queuedCue=null;
        Offer(observed);sceneEpoch++;RestartFrames();backup=null;
        if(sceneToken!=null)sceneToken.Cancel();
      }
      if(analysis!=null && analysis.IsCompleted){
        var result=await analysis;
        analysis=null;sceneToken.Dispose();sceneToken=null;
        if(latestEpoch==sceneEpoch){
          if(result==null){consecutiveFailures++;modelDown++;Note("本地模型未及时返回");}
          else consecutiveFailures=0;
          bool fresh=Now-lastLook<6500;
          string words=String.Join(" ",read.Lines);
          // A weapon swing during a sprint is not proof of a loadout change.
          // The focused game reader has independent equipment evidence.
          bool unsupportedGear=useHud && result!=null && GameHud.GearClaim(result.Line+result.Event);
          if(fresh && !unsupportedGear && Unique(result) && !(doc && backup!=null && backup.Event=="新增柱状图") && !Mind.QuotesScreen(result.Line,words) && !Mind.QuotesScreen(result.Event,words)){
            OfferAction(result,kind+"点评",1);
          }else{
            if(result!=null)filtered++;
            if(fresh && Unique(backup))OfferAction(backup,backup.Event,2);
            else{unclear++;outcome="还没有可靠的新变化";}
          }
        }
        backup=null;
      }
      if(queuedCue!=null && Now-queuedCue.At>(queuedCue.Priority>=3?6400:5200)){
        queuedCue=null;Note("提示已过期，丢弃旧反应");
      }
      if(queuedCue!=null && Now>=nextSend && Now-lastSend>=(queuedCue.Priority>=7?3200:queuedCue.Priority>=5?4800:5500)){
        var c=queuedCue;var previousSeat=seat;
        if(!UpdateSeat()||!previousSeat.Same(seat)||!SceneStillCurrent()||queuedCue!=c){ResetMatch();return 240;}
        stop.ThrowIfCancellationRequested();
        voice.Prepare(seat,c);
        bool sent=await pet.Speak(seat,c.Mood,c.Line,stop,cfg.Stage?(game?"game":doc?"write":"watch"):"");
        if(sent){
          voice.Acknowledge(seat,c);
          delivered++;lastSend=Now;lastSpeechHere=Now;lastTime=DateTime.Now.ToString("HH:mm:ss");
          if(c.Priority==1)modelUsed++;else if(c.Priority==2)heuristic++;else detected++;
          lastSource=c.Kind;outcome="已显示 · "+c.Kind;
          history.Add(new Reaction{Line=c.Line,Event=c.Event??c.Kind,Mood=c.Mood});
          if(history.Count>4)history.RemoveAt(0);
          queuedCue=null;Say("已反馈",c.Kind+" · "+lastTime,c.Line,true);
        }else{
          retries++;Note("桌宠暂忙，短暂重试");nextSend=Now+600;
          Say("等待气泡","已识别"+c.Kind+"，准备重试");
        }
      }
      long interval=cfg.Seconds==60 && busy?72000:cfg.Seconds*1000L;
      if(added && analysis==null && queuedCue==null && memory.Count>=3 &&
         Now-lastSpeechHere>=interval && Now-lastSend>=4900 && Now-lastLook>=(busy?7000:4250) &&
         memory.Last().At-memory[0].At>=1150){
        int threshold=game?150:doc?35:60;
        // Ignore cursor blink and incidental chrome. Include changes that came
        // and went between comments, without saving a file or retaining a full video.
        bool changed=memory.Skip(1).Any(f=>f.Difference(memory[0])>threshold);
        bool recent=memory.Any(f=>Now-f.At<=6000 && f!=memory.Last() && f.Difference(memory.Last())>threshold);
        if(changed && (recent || memory.Last().Difference(memory[0])>threshold)){
          var input=Frame.Select(memory,null,busy?2:3);
          var fallback=Signals.Detect(firstStatus,info,input,game,doc,seat,true);
          if(fallback==null && game)fallback=Signals.Banner(firstStatus,info,seat);
          if(fallback!=null && fallback.Event=="局部亮光迸发" && history.Any(v=>v.Event==fallback.Event))fallback=null;
          rounds++;lastLook=Now;
          if(engine!=null && input.All(f=>f.Jpeg!=null)){
            modelTries++;latestEpoch=sceneEpoch;
            sceneToken=CancellationTokenSource.CreateLinkedTokenSource(stop);sceneToken.CancelAfter(6000);
            backup=fallback;
            analysis=Analyze(engine,input,seat,String.Join("，",history.Select(x=>x.Event)),game,doc,sceneToken.Token);
          }else if(Unique(fallback))OfferAction(fallback,fallback.Event,2);
          else unclear++;
          var anchor=memory.Last();RestartFrames();memory.Add(anchor);lastPhoto=anchor.At;notices.Add(info);
        }
      }
      if(Now-lastProgress>=1350){
        lastProgress=Now;
        if(queuedCue==null)outcome=analysis==null?"等待新的操作或编辑":"正在对比前后画面";
        Say("正在陪你",screen+" · "+usable+" 帧 · "+outcome,null,true);
      }
      return (int)Math.Max(110,(game?(busy?480:330):doc?(busy?1300:850):(busy?1050:720))-(Now-start));
    }

    async Task DemoMatch(Sight ocr,CancellationToken stop){
      int count=0;
      var scan=new MatchReader();
      for(int phase=0;phase<6;phase++){
        stop.ThrowIfCancellationRequested();
        if(phase==4)await Task.Delay(4100,stop);
        display(new News{Seat=seat,Preview=phase,State="模拟对局",Detail="内置画面 · 不采集桌面",
          Summary="模拟 "+(phase+1)+" / 6    已显示气泡 "+count+" 条"});
        using(var bmp=MatchReader.Sample(phase)){
          await Task.Delay(450,stop);
          var obs=await ocr.InspectAsync(bmp,true,stop);
          var c=scan.Update(obs,seat,Now);
          if(c==null)continue;
          voice.Prepare(seat,c);
          bool sent=false;
          for(int attempt=0;attempt<6&&!sent;attempt++){
            if(!seat.Same(pet.Current()))throw new LiveError("角色已变化，请重新预演");
            sent=await pet.Speak(seat,c.Mood,c.Line,stop,cfg.Stage?"game":"");
            if(!sent)await Task.Delay(580,stop);
          }
          if(sent){voice.Acknowledge(seat,c);count++;}
          lastSource=c.Kind;
          display(new News{Seat=seat,State="模拟对局",Detail=sent?"已确认气泡":"桌宠正忙，未确认气泡",
             Speech=c.Line,Source=c.Kind,Summary="模拟 "+(phase+1)+" / 6    已显示气泡 "+count+" 条"});
        }
      }
      await Task.Delay(950,stop);
      Say("预演结束","本地模拟完成 · 已确认 "+count+" / 2 条气泡 · 未开启读屏",count==2?"换枪和四连杀都已收到桌宠回应。":"部分提示未得到回应，可以重试。");
    }

    internal static Bitmap Sample(int scene,int i){
      if(scene==3)return MatchReader.Sample(i);
      if(scene>=4)return PlayScenes.Sample(scene-4,i);
      return Fixtures.Make(scene,i);
    }
    async Task Demo(Sight ocr,CancellationToken stop){
      int scene=cfg.Sample;bool game=scene>=2;
      var list=new List<Frame>();Signals.Snapshot before=null,after=null;
      string app=new[]{"PPT","Word","游戏","切换装备","赛车","平台跳跃","农场"}[scene];
      Say("预演中",app+" · 只用内置样例，不读取桌面");
      int n=scene>=4?3:4;
      for(int i=0;i<n;i++){
        stop.ThrowIfCancellationRequested();
        using(var bmp=Sample(scene,i)){
          var reading=await ocr.InspectAsync(bmp,game,stop);
          list.Add(Frame.From(bmp,i*800,Limit(game)));
          if(i==0)before=Signals.Read(reading.Notices,game,!game);
          if(i==n-1)after=Signals.Read(reading.Notices,game,!game);
        }
      }
      var input=Frame.Select(list,null,3);
      Reaction act=null;
      if(engine!=null && Mind.Changed(input))
        act=await Analyze(engine,input,seat,"",game,!game,stop);
      var fact=Signals.Detect(before,after,input,game,!game,seat,true);
      if(act==null || !act.Valid || (fact!=null && fact.Event=="新增柱状图"))act=fact;
      stop.ThrowIfCancellationRequested();
      if(act==null || !act.Valid){Say("预演结束",engine==null?"轻量模式未识别到明确提示，试试「切换装备」或「PPT 图表」":"没有足够明确的新细节，这次选择安静");return;}
      if(!seat.Same(pet.Current()))throw new LiveError("当前角色已变化，请再次预演");
      {
        var cue=new MatchReader.Cue{Kind=act==fact?act.Event:game?"游戏点评":"办公点评",Event=act.Event,
          Line=act.Line,Mood=act.Mood,Priority=act==fact?2:1};
        voice.Prepare(seat,cue);
        act.Line=cue.Line;act.Mood=cue.Mood;
      }
      bool sent=await pet.Speak(seat,act.Mood,act.Line,stop,cfg.Stage?(game?"game":"write"):"");
      Say("预演结束",sent?"已在桌宠气泡显示，未采集桌面":"桌宠正在忙，本次只在这里预览",(LiveEnglish.Enabled?act.Mood:Mind.Moods[act.Mood])+"   "+act.Line);
    }
  }
}
