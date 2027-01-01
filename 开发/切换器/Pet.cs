using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Net;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Web.Script.Serialization;
using JsonObject=System.Collections.Generic.Dictionary<string,object>;

namespace Snowbreak {
  internal static class Paths {
    public static readonly string Home = AppDomain.CurrentDomain.BaseDirectory;
    public static readonly string ProgramFile = Path.Combine(Home, @"Coopanion\Coopanion.exe");
    public static readonly string Launcher = Path.Combine(Home, "启动桌宠.exe");
    public static readonly string Deployment = Path.Combine(Home, @"Coopanion\data\home\companion");
    public static readonly string Pack = Path.Combine(Home, @"形象包\snowbreak");
    public static readonly string Roster = Path.Combine(Pack,"roster.json");
  }

  internal static class Json {
    internal static object Parse(string s) { return new JavaScriptSerializer().DeserializeObject(s); }
    internal static string Write(object value) { return new JavaScriptSerializer().Serialize(value); }
    internal static JsonObject FileObject(string file) { return Parse(File.ReadAllText(file, Encoding.UTF8)) as JsonObject; }
    internal static object Field(this object o, string key) {
      var dic = o as JsonObject;
      object v;
      return dic!=null && dic.TryGetValue(key, out v) ? v : null;
    }
    internal static string Str(this object o, string key) { return o.Field(key) as string ?? ""; }
    internal static object[] Items(this object o, string key) { return o.Field(key) as object[] ?? new object[0]; }
  }

  internal sealed class PetState {
    public bool Connected;
    public bool PackAvailable;
    public string Active;
    public string Figure;
  }

  internal sealed class LocalPet {
    // Limit traffic to the portable Core that owns this deployment and its loopback listener.
    [DllImport("iphlpapi.dll")]
    static extern uint GetExtendedTcpTable(IntPtr p,ref int len, bool sorted,int af, int kind, uint reserved);

    static int Owner() {
      try {
        var file = Path.Combine(Paths.Deployment,@"data\instance.lock");
        if (!File.Exists(file)) return 0;
        int pid = Convert.ToInt32(Json.FileObject(file).Field("pid"));
        using (var process = Process.GetProcessById(pid)) {
          return SameProgram(process) ? pid : 0;
        }
      } catch { return 0; }
    }
    static bool SameProgram(Process process) {
      try {return String.Equals(process.MainModule.FileName,Paths.ProgramFile,StringComparison.OrdinalIgnoreCase);}
      catch {return false;}
    }
    static bool Started() {
      var instances = Process.GetProcessesByName("Coopanion");
      try {return instances.Any(SameProgram);}
      finally {foreach (var p in instances) p.Dispose();}
    }
    static List<int> OwnPorts(int pid) {
      var ports = new List<int>();
      if (pid <= 0) return ports;
      int size = 0;
      const int AF_INET=2, TCP_TABLE_OWNER_PID_LISTENER=3;
      GetExtendedTcpTable(IntPtr.Zero, ref size, false, AF_INET,TCP_TABLE_OWNER_PID_LISTENER,0);
      if (size <= 0) return ports;
      size+=512;
      IntPtr p=Marshal.AllocHGlobal(size);
      try {
        if (GetExtendedTcpTable(p,ref size,false,AF_INET,TCP_TABLE_OWNER_PID_LISTENER,0)!=0) return ports;
        // MIB_TCPROW_OWNER_PID has six DWORD fields. Local port uses network byte order.
        for (int n=Marshal.ReadInt32(p), i=0; i<n; i++) {
          int off=4+i*24;
          if (Marshal.ReadInt32(p,off+20)!=pid || Marshal.ReadInt32(p,off+4)!=0x0100007f) continue;
          ports.Add(Marshal.ReadByte(p,off+8)*256+Marshal.ReadByte(p,off+9));
        }
        return ports;
      } finally {Marshal.FreeHGlobal(p);}
    }
    static int PreferredPort() {
      try {
        int value;
        object port=Json.FileObject(Path.Combine(Paths.Deployment,"config.json")).Field("worlds").Field("desktop-pet").Field("port");
        if (port!=null && Int32.TryParse(port.ToString(),out value) && value>=0 && value<=65535) return value;
      } catch { }
      return 7797;
    }
    static object Request(int port, string route, object payload=null) {
      var req=(HttpWebRequest)WebRequest.Create("http://127.0.0.1:"+port+route);
      req.AllowAutoRedirect=false;
      req.Proxy=null;
      req.Timeout=2200;
      req.ReadWriteTimeout=2200;
      req.KeepAlive=false;
      req.Accept="application/json";
      if (payload!=null) {
        req.Method="POST"; req.ContentType="application/json";
        var bytes=Encoding.UTF8.GetBytes(Json.Write(payload));
        req.ContentLength=bytes.Length;
        using(var stream=req.GetRequestStream()) stream.Write(bytes,0,bytes.Length);
      }
      using (var response=(HttpWebResponse)req.GetResponse()) {
        if (response.StatusCode!=HttpStatusCode.OK || !response.ContentType.StartsWith("application/json",StringComparison.OrdinalIgnoreCase))
          throw new IOException(Local.Text("桌宠没有返回有效数据","Invalid response from the app"));
        using(var stream=new StreamReader(response.GetResponseStream(), Encoding.UTF8)) return Json.Parse(stream.ReadToEnd());
      }
    }
    static PetState State(object skin,bool pack) {
      string figure=skin.Str("figure");
      return new PetState {Connected=true,PackAvailable=pack,Figure=figure,Active=figure=="snowbreak"?skin.Str("scheme"):""};
    }
    static object Pack(int port) {
      var manifests=Request(port,"/api/figures") as object[];
      if (manifests==null) throw new IOException(Local.Text("未获取到形象列表","Could not load the character list"));
      return manifests.FirstOrDefault(x=>x.Str("id")=="snowbreak" && x.Str("base")=="/packs/snowbreak/");
    }

    int knownPort, knownPid;
    bool packReady;
    public PetState Check() {
      var pid=Owner();
      if (pid==0) return new PetState();
      var ports=OwnPorts(pid);
      int first=PreferredPort();
      foreach(int port in ports.Where(p=>first==0 || (p>=first && p<first+10)).OrderBy(p=>p==knownPort ? 0:1)) {
        try {
          var skin=Request(port,"/api/state").Field("skin") as JsonObject;
          if (skin==null) continue;
          if (knownPid!=pid || knownPort!=port || !packReady) packReady=Pack(port)!=null;
          knownPort=port; knownPid=pid;
          return State(skin,packReady);
        } catch (WebException) {} catch (IOException) {} catch (InvalidOperationException) {}
      }
      return new PetState();
    }

    public PetState EnsureReady(CancellationToken cancel) {
      var state=Check();
      if (!state.Connected && !Started()) {
        if (!File.Exists(Paths.Launcher)) throw new IOException(Local.Text("找不到同目录下的「启动桌宠.exe」","Launcher missing. Extract all the update files."));
        cancel.ThrowIfCancellationRequested();
        using(var child=Process.Start(new ProcessStartInfo(Paths.Launcher,"--quiet"){WorkingDirectory=Paths.Home,UseShellExecute=false})) {}
      }
      Stopwatch wait=Stopwatch.StartNew();
      while (!state.Connected && wait.Elapsed.TotalSeconds<32) {
        if (cancel.WaitHandle.WaitOne(400)) cancel.ThrowIfCancellationRequested();
        state=Check();
      }
      if(!state.Connected) throw new IOException(Local.Text("连接超时，请检查桌宠是否正在运行","Connection timed out. Is the app running?"));
      return state;
    }

    public PetState Select(string id,CancellationToken cancel) {
      var state=EnsureReady(cancel);
      int port=knownPort, pid=knownPid;
      var pack=Pack(port);
      packReady=pack!=null;
      if (!packReady) throw new IOException(Local.Text("未加载尘白形象包，请通过「启动桌宠」重新启动","Restart with Start SnowPet.exe to load the character pack."));
      bool supported=pack.Items("axes").SelectMany(axis=>axis.Items("options")).Any(x=>x.Str("id")==id)
                     ||pack.Items("presets").Any(x=>x.Str("id")==id);
      if(!supported) throw new IOException(Local.Text("此角色尚未加载，请重启桌宠","Restart the app to load this character."));
      var skin=Request(port,"/api/state").Field("skin") as JsonObject;
      if (skin==null || Owner()!=pid || !OwnPorts(pid).Contains(port)) throw new IOException(Local.Text("桌宠正在重启，请稍后重试","Restarting. Try again shortly."));
      cancel.ThrowIfCancellationRequested();
      if(skin.Str("figure")!="snowbreak" || skin.Str("scheme")!=id) {
        skin["figure"]="snowbreak"; skin["scheme"]=id;
        if (!Object.Equals(Request(port,"/api/skin", new { skin=skin }).Field("ok"),true)) throw new IOException(Local.Text("角色切换失败","Could not switch characters."));
      }
      for(int i=0;i<7;i++) {
        state=State(Request(port,"/api/state").Field("skin"),true);
        if (state.Active==id) return state;
        if(cancel.WaitHandle.WaitOne(140)) cancel.ThrowIfCancellationRequested();
      }
      throw new IOException(Local.Text("尚未确认新角色，请稍后重试","Character change pending. Try again later."));
    }
  }
}