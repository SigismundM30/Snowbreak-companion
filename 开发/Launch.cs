using System;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Text;
using System.Threading;

[assembly: AssemblyTitle("尘白桌宠 · Coopanion 启动器")]
[assembly: AssemblyVersion("0.6.1.0")]

internal static class Launch {
  internal static string Language(){
    try{return File.ReadAllText(Path.Combine(AppDomain.CurrentDomain.BaseDirectory,@"Coopanion\data\snow-language.txt")).Trim();}
    catch{return "";}
  }
  static bool Silent(string[] args){
    return args.Contains("--quiet") || args.Contains("--background");
  }
  static bool ShowWelcome(bool running,string[] args){
    return Language()!="" && !running && !Silent(args) && !args.Contains("--settings");
  }

  static string LaunchKey(string root){
    // The same portable directory may be addressed with different casing.
    string path=Path.GetFullPath(root).TrimEnd('\\','/').ToUpperInvariant();
    using(var hash=SHA256.Create()){
      return @"Local\Snowbreak.Coopanion.Start."+BitConverter.ToString(hash.ComputeHash(Encoding.UTF8.GetBytes(path)));
    }
  }

  static ProcessStartInfo Prepare(string root,bool running,params string[] args){
    bool quiet=Silent(args);
    if(quiet && running)return null;
    string app=Path.Combine(root,"Coopanion"),data=Path.Combine(app,"data");
    string flags=quiet?"--background":(running || args.Contains("--settings"))?"--snow-settings":"";
    var start=new ProcessStartInfo(Path.Combine(app,"Coopanion.exe"),flags){
      WorkingDirectory=app,UseShellExecute=false
    };
    start.EnvironmentVariables["TEMP"]=start.EnvironmentVariables["TMP"]=Path.Combine(data,"tmp");
    start.EnvironmentVariables["CORTICO_COMPANION_DATA"]=data;
    start.EnvironmentVariables["COOPANION_PACK_ROOTS"]=Path.Combine(root,"形象包");
    start.EnvironmentVariables.Remove("ELECTRON_RUN_AS_NODE");
    return start;
  }

  static bool Running(string exe){
    var instances=Process.GetProcessesByName("Coopanion");
    try {
      foreach(var p in instances){
        try{
          var module=p.MainModule;
          if(module!=null && String.Equals(module.FileName,exe,StringComparison.OrdinalIgnoreCase))return true;
        }
        catch(InvalidOperationException){}
        catch(System.ComponentModel.Win32Exception){}
      }
      return false;
    }finally{foreach(var p in instances)p.Dispose();}
  }
  [DllImport("user32.dll",CharSet=CharSet.Unicode)]
  static extern int MessageBox(IntPtr owner,string message,string title,uint flags);

  static bool Enter(Mutex gate,int timeout){
    try{return gate.WaitOne(timeout);}
    catch(AbandonedMutexException){return true;} // WaitOne transferred ownership.
  }
  static bool Start(string root,string[] args){
    string key=LaunchKey(root),exe=Path.Combine(root,@"Coopanion\Coopanion.exe");
    // The event lives only while launch requests overlap. It distinguishes
    // a foreground cold start from background login or a settings request.
    using(var cold=new EventWaitHandle(false,EventResetMode.ManualReset,key+".Cold"))
    using(var gate=new Mutex(false,key)){
      bool owned=false;
      try{
        owned=Enter(gate,0);
        bool joined=!owned;
        if(joined)owned=Enter(gate,650);
        // A stuck launcher cannot keep this portable copy locked indefinitely.
        // On timeout, fall back to the original process and path checks.
        bool running=Running(exe);
        if(joined && owned){
          if(!running){Thread.Sleep(20);running=Running(exe);}
          if(running && !args.Contains("--settings") && cold.WaitOne(0))return false;
        }
        var start=Prepare(root,running,args);
        if(start==null)return false;
        if(!File.Exists(start.FileName) || !File.Exists(Path.Combine(root,@"形象包\snowbreak\figure.json")))
          throw new FileNotFoundException("Keep the launcher next to Coopanion and the character pack.\n请把启动程序与 Coopanion、形象包文件夹放在一起。");
        Directory.CreateDirectory(start.EnvironmentVariables["TEMP"]);
        using(Process.Start(start)){}
        bool show=ShowWelcome(running,args);
        if(show && owned)cold.Set();
        return show;
      }finally{if(owned)gate.ReleaseMutex();}
    }
  }
  [STAThread]
  static int Main(string[] args){
    try{
      string root=AppDomain.CurrentDomain.BaseDirectory;
      // The application starts immediately. A decorative window must never
      // delay startup or report an error after a successful launch.
      if(Start(root,args)){
        try{Welcome.ShowOnce();}catch(Exception){}
      }
      return 0;
    }catch(Exception ex){
      if(!Silent(args))MessageBox(IntPtr.Zero,ex.Message,"SnowPet · Launch failed / 启动失败",0x30);
      return 1;
    }
  }
}
