using System;
using System.Drawing;
using System.Linq;
using System.Threading;
using Snowbreak.Live;
using Snowbreak.Screen;

internal static class HudTests {
 static int count;
 static void Check(bool pass,string label){
  if(!pass)throw new Exception(label);
  Console.WriteLine("PASS "+label);count++;
 }
 static GameHud.Facts Read(string data){
  return GameHud.Read(data.Split('|'),new string[0],false);
 }
 public static void Main(){
  Console.OutputEncoding=new System.Text.UTF8Encoding(false);
  Check(GameHud.Supports("sp26-cod") && GameHud.Supports("MP26-COD") && GameHud.Supports("cod"),"game process aliases");
  Check(!GameHud.Supports("code")&&!GameHud.Supports("codex")&&!GameHud.Supports("sp26-cod-test")&&!GameHud.Supports("WINWORD"),"other windows unaffected");
  using(var image=new Bitmap(1600,900)){
   using(var g=Graphics.FromImage(image))g.Clear(Color.White);
   GameHud.Mask(image);
   Check(image.GetPixel(100,885).R==0 && image.GetPixel(35,8).R==0 && image.GetPixel(1560,9).R==0 && image.GetPixel(970,398).R==255,"mask only the corner ID and performance strips");
  }
  Check(Mind.Private("验证码")&&Mind.Private("123456789")&&Mind.Private("password")&&Mind.Private("支付确认"),"existing privacy rules");
  var r=new PopupReader();
  Check(r.Update(Read("100 XP"),1000)==null&&r.Update(Read("100 XP"),1450)==null,"no points-only kill");
  Check(r.Update(Read("助攻"),1700)==null&&r.Update(Read("助攻"),2160).Kind=="助攻","assist never counted as elimination");
  Check(r.Update(Read("击杀"),2600)==null,"assist grace");
  r.Reset();
  Check(r.Update(Read("125 XP|击杀"),1000)==null,"one frame is insufficient");
  Check(r.Update(Read("击杀"),1400).Kind=="击杀提示","split proof");
  Check(r.Update(Read("125 XP|击杀"),1900)==null,"held banner deduplication");
  r.Reset();
  Check(r.Update(Read("100XP"),100)==null && r.Update(Read("击杀"),1610)==null,"expired proof");
  r.Reset();
  Check(r.Update(Read("KILLCAM|击杀|125 XP"),1000)==null&&r.Update(Read("击杀"),1400)==null,"killcam");
  Check(r.Update(Read("观战|双杀"),2400)==null&&r.Update(Read("双杀"),2700)==null,"spectator");
  r.Reset();
  r.Update(Read("150 XP"),200);r.ResetHistory();
  Check(r.Update(Read("爆头击杀"),500)==null,"clear on stop, privacy block or target change");
  r.Reset();
  Check(r.Update(Read("双杀"),150)==null&&r.Update(Read("双杀"),500).Kind=="连杀提示"&&r.Update(Read("双杀"),890)==null,"one double per notice");
  r.Reset();
  Check(!Read("WZ55").Twin && !GameHud.Read(new[]{"50"},new string[0],true).Twin,"two independent equipment signals");
  var dual=GameHud.Read(new[]{"WZ55"},new string[0],true);
  Check(r.Update(dual,1000)==null&&r.Update(dual,1370).Kind=="双持装备"&&r.Update(dual,2500)==null,"dual equipment");
  r.Reset();
  Check(r.Update(Read("135 XP"),400)==null&&r.Update(Read("爆头击杀"),820).Kind=="爆头提示","confirmed headshot");
  r.Reset();
  Check(r.Update(Read("零距离"),700)==null&&r.Update(Read("击杀"),1150).Kind=="近距离击杀","confirmed close range");
  Check(GameHud.GearClaim("从双持变成单持")&&GameHud.GearClaim("切换武器")&&!GameHud.GearClaim("冲出掩体"),"no guessed equipment changes");
  // A single session may rotate through all of the bundled personas.
  var people="里芙 芬妮 辰星 凯茜娅 茉莉安 安卡希雅 米娅 肴 苔丝 瑟瑞斯 伊切尔 恩雅 芙提雅 琴诺 猫汐尔 卜卜 奈莉德 陶 晴 克罗瑞娜 薇蒂雅 妮塔 埃达 胧嫣".Split(' ')
    .Select(name=>new Seat{Role=name,Scheme=name}).ToArray();
  var voice=new CastVoice(187);
  Func<Seat,string,string,int,string> render=(seat,kind,desc,rank)=>{
   var cue=new MatchReader.Cue{Kind=kind,Line=desc,Event=desc,Priority=rank};
   voice.Prepare(seat,cue);string value=cue.Line;
   voice.Prepare(seat,cue);
   if(cue.Line!=value || value.Contains("%") || value.Length>40)throw new Exception("retry/format");
   voice.Acknowledge(seat,cue);return value;
  };
  Check(people.Select(s=>render(s,"助攻","助攻",5)).Distinct().Count()==24,"assist across 24 roles");
  Check(people.Select(s=>render(s,"新增柱状图","柱状图",2)).Distinct().Count()==24,"charts across 24 roles");
  Check(people.Select(s=>render(s,"游戏点评","玩家完成漂移",1)).Distinct().Count()==24,"game model variation");
  Check(people.Select(s=>render(s,"办公点评","标题文字加粗并增大字号",1)).Distinct().Count()==24,"document model variation");
  Check(people.All(s=>Enumerable.Range(0,10).Select(i=>render(s,"击杀提示","击杀",6)).Distinct().Count()==10),"rotate frequent events");
  Check(people.All(s=>render(s,"换枪","步枪换成冲锋枪，换好了。",6).Contains("步枪换成冲锋枪")),"preserve both weapon types");
  Check(people.All(s=>render(s,"连杀提示","四连杀！",10).Contains("四连杀")),"explicit streak");
  Check(people.All(s=>!render(s,"连续击杀提示","刚才五次击杀提示",9).Contains("五连杀")),"do not infer streaks");
  Check(people.All(s=>render(s,"游戏点评","还没有起跳",1)=="还没有起跳"),"no expansion of negated observations");
  var overridden=people[2].Connected(1,2,"小雪");
  Check(!CastVoice.Direction(overridden).Contains("小雪")&&
    Enumerable.Range(0,10).All(i=>!render(overridden,"击杀","击杀",5).Contains("郎君")),"apply private address locally");
  Check(CastVoice.TakesCredit("本小姐的驾驶视角真漂亮！") && CastVoice.TakesCredit("我刚把标题加粗了。") &&
        !CastVoice.TakesCredit("你把标题加粗了。姐姐看见了。"),"keep action attribution");
  var viewer=new Seat{Role="芬妮",Self="本小姐"};
  Check(render(viewer,"游戏点评","本小姐看你拐进巷子，心都提起来了。",1).StartsWith("本小姐") &&
        render(viewer,"游戏点评","本小姐看你走出巷子，松了口气。",1).StartsWith("你走出"),"vary repeated self introductions");
  Check(CastVoice.TakesCredit("本小姐刚转过身，这角度真妙。") && CastVoice.TakesCredit("我刚刚俯冲下来") &&
        !CastVoice.TakesCredit("看你转过身，我才放心。"),"observer perspective on motion");
  Check(CastVoice.RepeatsClause("气势不小，本小姐都替你捏把汗了","这波转场真丝滑，本小姐都替你捏把汗。") &&
        !CastVoice.RepeatsClause("这记瞄准，真有趣。","这记瞄准，压得住场吗？"),"vary long reply clauses");
  Check(CastVoice.TakesCredit("本小姐刚转进掩体") && CastVoice.TakesCredit("本小姐的战术平板亮了") &&
        !CastVoice.TakesCredit("本小姐看你走出掩体，才松了口气。") && !CastVoice.TakesCredit("琴诺也想看看。"),"first-person speech limited to observer reactions");
  Console.WriteLine("TOTAL "+count);
 }
}
