using System;
using System.Linq;
using System.Collections.Generic;
using System.Text.RegularExpressions;
using Snowbreak.Screen;
namespace Snowbreak.Live {
  // Supplement free-form vision with high confidence, language-local notices.
  // State has fixed keys only. A phrase must be isolated and seen twice.
  internal sealed class Story {
    static readonly Dictionary<string,string> tags=Build();
    static Dictionary<string,string> Build(){
      var all=new Dictionary<string,string>(StringComparer.OrdinalIgnoreCase);
      Action<string,string> add=(kind,text)=>{foreach(var key in text.Split('|'))all[key]=kind;};
      add("末圈","最后一圈|最终圈|finallap|lastlap");
      add("新纪录","刷新纪录|刷新记录|个人最佳|新纪录|新记录|newrecord|personalbest|newbesttime");
      add("收获","收获成功|采集完成|采集成功|harvestcomplete|harvested");
      add("制作","制作完成|合成成功|制作成功|craftingcomplete|craftcomplete");
      add("建造","建造完成|建筑完成|constructioncomplete|buildingcomplete");
      add("检查点","到达检查点|已到达检查点|存档点已激活|checkpointreached|checkpointsaved");
      add("解谜","谜题解开|解谜成功|puzzlesolved");
      add("强化","强化成功|武器强化成功|装备强化成功|upgradesuccessful");
      add("完成任务","任务完成|任务已完成|questcomplete|questcompleted");
      add("成就","成就解锁|达成成就|achievementunlocked");
      add("过关","通关成功|关卡完成|关卡通过|关卡通关|挑战完成|stageclear|levelclear");
      add("升级","等级提升|升级成功|levelup");
      add("低血量","生命值过低|生命值危急|血量过低|lowhealth|healthcritical");
      add("连接中断","连接中断|与服务器断开连接|connectionlost|reconnecting");
      return all;
    }
    string candidate="",active="",prior="";
    long began=-1,seen=-1,priorAt=-1;
    public void Reset(){candidate=active=prior="";began=seen=priorAt=-1;}
    public MatchReader.Cue Scan(Observation o,Seat actor,long now){
      if(o==null || !o.TextAvailable || o.UncertainId || o.Dark ||
          Mind.Private(String.Join(" ",o.PrivacyLines)) || Mind.Private(String.Join(" ",o.Lines))){Reset();return null;}
      string found="";
      foreach(string row in o.Hud.Concat(o.Notices)){
        if(row==null || row.Length>50)continue;
        string key=Regex.Replace(row,@"[\s!！·。]+","");
        if(Regex.IsMatch(key,"观战|回放|队友|敌方|spectat|replay|teammate",RegexOptions.IgnoreCase)){Reset();return null;}
        string hit;
        if(!tags.TryGetValue(key,out hit))continue;
        if(found!="" && found!=hit){candidate="";return null;}
        found=hit;
      }
      if(found==""){candidate="";if(now-seen>=720)active="";return null;}
      seen=now;
      if(active==found){candidate="";return null;}
      if(candidate!=found || now-began>1950){candidate=found;began=now;return null;}
      if(now-began<95)return null;
      active=found;candidate="";
      var first=now-priorAt<22000?prior:"";
      prior=found;priorAt=now;
      string line="",mood="praise";int priority=5;
      switch(found){
        case "末圈":line="最后一圈了，我都跟着紧张起来了。";mood="focus";break;
        case "新纪录":line=first=="末圈"?"最后一圈还刷了纪录，这个收尾漂亮！":"刚刚刷新纪录了，这一趟值了！";mood="proud";priority=8;break;
        case "收获":line="收成到手啦，攒起来还是马上用？";mood="fun";break;
        case "制作":line=first=="收获"?"刚收完就开始做东西，手还挺快嘛！":"东西做好啦，给我也瞧瞧成品？";mood="fun";break;
        case "建造":line=first=="收获"?"刚忙完采集，建筑也完工啦！":"终于建好了！让我也看看新添的地方。";break;
        case "检查点":line="到检查点啦，这段总算可以松口气了。";mood="relief";break;
        case "解谜":line="谜题解开啦，刚才哪一步是关键呀？";mood="focus";break;
        case "强化":line="强化成功了，我都想看它上场了。";break;
        case "完成任务":line=first=="解谜"?"谜题刚解开，任务也完成了！":"任务完成啦，这趟没白跑。";break;
        case "成就":line=first=="完成任务"?"任务一交，还顺带解锁了成就！":"新成就解锁了，值得纪念一下！";break;
        case "过关":line=first=="检查点"?"刚到检查点就过关了，后半段真快！":first=="低血量"?"刚才血量都报警了，还真让你过了！":"这关过啦！漂亮的收尾。";priority=8;prior="";break;
        case "升级":line=first=="完成任务"?"刚做完任务就升级，这趟收获不错嘛！":"升级啦！接下来有什么新花样？";break;
        case "低血量":line="生命值的提醒亮了，替你捏把汗。";mood="worry";break;
        case "连接中断":line="连接不太稳，等它恢复吧。";mood="worry";prior="";break;
        default:return null;
      }
      return new MatchReader.Cue{Kind=found,Line=actor.Addressed(line),Mood=mood,At=now,Priority=priority};
    }
  }
}
