using System;
using System.IO;
using System.Net;
using System.Net.WebSockets;
using System.Linq;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;
using System.Web.Script.Serialization;

namespace Snowbreak.Screen {
  internal sealed class Seat {
    public string Scheme="", Role="", Style="", Background="", Self="", Avatar="", Reason="";
    string preferred="", custom="";
    string[] aliases=new string[0];
    // Each visual request carries the identity that was active at capture.
    // Old indexes can still be used while updating a portable installation.
    string DefaultAddress { get{return Role=="辰星"?"郎君":preferred.Length>0?preferred:"分析员";} }
    public string Address { get{return custom.Length>0?custom:DefaultAddress;} }
    const string titles=@"坏心眼的分析员|亲爱的分析员|我家分析员|分析员儿|分析员|郎君|"+
      @"(?<![^，。！？、…\s,.!?:：~～])(?:最佳助手先生|专属观众|亲爱的|好兄弟|哥哥大人|达令|测试员|老师)(?![^，。！？、…\s,.!?:：~～])";
    public string Addressed(string text){
      if(String.IsNullOrEmpty(text))return "";
      var pattern=titles;
      if(custom.Length>0){
        // The profile can explicitly suggest a nickname in quotation marks.
        if(text==Style)foreach(var alias in aliases)text=text.Replace("“"+alias+"”","“"+custom+"”");
        // Some templates have already substituted the name. Keep e.g. "小郎君" intact.
        var part=Regex.Match(custom,titles);
        if(part.Success && part.Length<custom.Length)pattern=Regex.Escape(custom)+"|"+titles;
      }
      return Regex.Replace(text,pattern,m=>Allowed(m.Value)?m.Value:Address);
    }
    bool Allowed(string title){
      return title==Address || (custom.Length==0 && Role!="辰星" && aliases.Contains(title));
    }
    internal void ReadProfile(object profile){
      preferred=profile.Str("address").Trim();
      if(!Regex.IsMatch(preferred,@"^[\u3400-\u9fff]{1,8}$") || preferred=="郎君")preferred="";
      aliases=(profile.Field("aliases") as object[]??new object[0]).OfType<string>().ToArray();
      Self=profile.Str("self").Trim();
      Style=profile.Str("style").Trim();
      Background=profile.Str("profile").Trim();
      if(Style.Length==0)throw new InvalidDataException();
      if(Role=="辰星")Style=Addressed(Style);
    }
    public int Port,Pid;
    public bool Available {get{return Port>0 && Reason=="";}}
    public bool Same(Seat other) { return other!=null && other.Available && Available && Pid==other.Pid && Scheme==other.Scheme && Port==other.Port && Role==other.Role && Address==other.Address; }
    public Seat Connected(int pid,int port,string address=""){
      var copy=(Seat)MemberwiseClone();
      copy.Pid=pid;copy.Port=port;
      // snowAddress is the resolved chat title, including defaults. Keep aliases
      // for a normal card and never store a per-user override in the cached card.
      var name=(address??"").Trim();
      copy.custom=name.Length>0 && name.Length<=20 && name!=DefaultAddress && name!="分析员" && name!="伙伴" &&
        !Regex.IsMatch(name,@"[\p{Cc}\p{Cf}\p{Zl}\p{Zp}<>{}\[\]「」#]|(?:https?|file):",RegexOptions.IgnoreCase)?name:"";
      return copy;
    }
    public static Seat RoleFor(string scheme) {
      var root=Snowbreak.Live.Embedded.Root;
      var dir=Path.Combine(root,@"形象包\snowbreak");
      var list=(object[])Json.FileData(Path.Combine(dir,"roster.json")).Field("characters");
      var entry=list.First(c=>c.Str("id")==scheme);
      var key=entry.Str("role");
      var profile=Json.FileData(Path.Combine(root,@"人设库\角色索引.json")).Field(key);
      var name=profile.Str("display").Trim();
      if(name=="")name=key=="克罗瑞纳"?"克罗瑞娜":key;
      var seat=new Seat{Scheme=scheme,Role=name,Avatar=Path.Combine(dir,entry.Str("thumb"))};
      seat.ReadProfile(profile);
      return seat;
    }
  }
  internal sealed partial class Desktop {
    int lastPort;
    Seat cached;
    public Seat Current() {
      try {
        int pid=Owner();
        if(pid==0) return new Seat{Reason="请先启动尘白桌宠"};
        int first;
        if(!Int32.TryParse(Convert.ToString(Settings().Field("port")),out first))first=7797;
        foreach(var port in LocalPorts(pid).Where(n=>first==0 || (n>=first && n<first+10)).OrderBy(n=>n==lastPort?0:1))try{
          var state=Request(port,"/api/state");
          var bot=state.Field("bot");
          var skin=state.Field("skin");
          if(bot==null || skin==null) continue;
          lastPort=port;
          if(skin.Str("figure")!="snowbreak") return new Seat{Pid=pid,Reason="请在托盘里切换到尘白角色"};
          string id=skin.Str("scheme");
          if(cached==null || cached.Scheme!=id) cached=Seat.RoleFor(id);
          var seat=cached.Connected(pid,port,bot.Str("snowAddress"));
          if(bot.Field("snowLive")==null) seat.Reason="请退出并重新启动桌宠以完成更新";
          else if(bot.Str("snowRole")!="" && bot.Str("snowRole")!=seat.Role) seat.Reason="正在同步角色";
          else if(!state.On("onDesktop"))seat.Reason="请在托盘中显示桌宠";
          else if(bot.On("paused") && !bot.On("snowOffline"))seat.Reason="桌宠已暂停";
          else if(state.Field("status")!=null)seat.Reason="正在交谈，等她说完";
          return seat;
        }catch{}
      }catch{}
      return new Seat{Reason="正在等待桌宠连接"};
    }
    public async Task<bool> Speak(Seat seat,string mood,string line,CancellationToken stop,string stage="") {
      using(var timeout=CancellationTokenSource.CreateLinkedTokenSource(stop))
      using(var ws=new ClientWebSocket()){
        timeout.CancelAfter(2400);
        try {
          if(!seat.Available || seat.Pid!=Owner() || !LocalPorts(seat.Pid).Contains(seat.Port))return false;
          ws.Options.Proxy=new WebProxy();
          await ws.ConnectAsync(new Uri("ws://127.0.0.1:"+seat.Port+"/socket?role=snow"),timeout.Token).ConfigureAwait(false);
          var bytes=Encoding.UTF8.GetBytes(new JavaScriptSerializer().Serialize(new {t="snow-live",scheme=seat.Scheme,emotion=mood,text=line,stage=stage}));
          await ws.SendAsync(new ArraySegment<byte>(bytes),WebSocketMessageType.Text,true,timeout.Token).ConfigureAwait(false);
          var receipt=await ReadFrame(ws,timeout.Token).ConfigureAwait(false);
          try {await ws.CloseOutputAsync(WebSocketCloseStatus.NormalClosure,"",timeout.Token).ConfigureAwait(false);}catch{}
          return receipt.Str("t")=="snow-receipt" && receipt.On("ok");
        }catch{stop.ThrowIfCancellationRequested();return false;}
      }
    }
  }
}

