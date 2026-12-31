using System;
using System.Diagnostics;
using System.IO;
using System.Net;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Net.Sockets;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using Snowbreak.Screen;

namespace Snowbreak.Live {
  internal sealed class LiveError:Exception {
    public LiveError(string message):base(message){}
  }
  internal sealed class Engine:IDisposable {
    static readonly string root=Path.Combine(Snowbreak.Live.Embedded.Root,"本地视觉");
    static readonly string server=Path.Combine(root,@"引擎\llama-server.exe");
    static string Model(bool large){return Path.Combine(root,"模型",large?"Qwen3-VL-8B-Instruct-Q4_K_M.gguf":"Qwen3VL-2B-Instruct-Q4_K_M.gguf");}
    static string Lens(bool large){return Path.Combine(root,"模型",large?"mmproj-F16.gguf":"mmproj-Qwen3VL-2B-Instruct-Q8_0.gguf");}
    public static bool Has(bool large){return File.Exists(server)&&File.Exists(Model(large))&&File.Exists(Lens(large));}
    public static bool Installed {get{return Has(false)||Has(true);}}
    public readonly bool Large;
    public Engine(bool large=false){Large=large;}
    Process worker;
    internal bool Exited {get{return worker==null||worker.HasExited;}}
    HttpClient http;
    IntPtr job;
    [DllImport("kernel32.dll")]static extern IntPtr CreateJobObject(IntPtr attr,string name);
    [DllImport("kernel32.dll")]static extern bool AssignProcessToJobObject(IntPtr job,IntPtr process);
    [DllImport("kernel32.dll")]static extern bool SetInformationJobObject(IntPtr job,int type,byte[] info,int len);
    [DllImport("kernel32.dll")]static extern bool CloseHandle(IntPtr handle);
    // A 64-bit JOBOBJECT_EXTENDED_LIMIT_INFORMATION with KILL_ON_JOB_CLOSE.
    void Guard(){
      var limits=new byte[144];BitConverter.GetBytes(0x2000u).CopyTo(limits,16);
      job=CreateJobObject(IntPtr.Zero,null);
      if(job==IntPtr.Zero || !SetInformationJobObject(job,9,limits,limits.Length) || !AssignProcessToJobObject(job,worker.Handle))
        throw new LiveError("无法管理视觉进程，请重新打开实时陪伴");
    }
    public async Task Start(CancellationToken stop){
      var model=Model(Large);var lens=Lens(Large);
      if(!Has(Large))throw new LiveError("找不到完整的本地视觉模型");
      stop.ThrowIfCancellationRequested();
      var socket=new TcpListener(IPAddress.Loopback,0);
      socket.Start();int port=((IPEndPoint)socket.LocalEndpoint).Port;socket.Stop();
      string key=Guid.NewGuid().ToString("N")+Guid.NewGuid().ToString("N");
      var args="--host 127.0.0.1 --port "+port+" -m \""+model+"\" --mmproj \""+lens+
        "\" -ngl all -np 1 -c "+(Large?6144:4096)+" -t 3 --poll 0 --prio -1 -b 512 -ub 256 -fa on --offline --no-ui --no-agent --no-ui-mcp-proxy --log-disable --no-slots --no-cache-prompt --cache-ram 0 --no-cache-idle-slots --ctx-checkpoints 0 --image-max-tokens "+(Large?512:352)+" --cors-origins localhost --no-cors-credentials";
      var info=new ProcessStartInfo(server,args){
        WorkingDirectory=Path.GetDirectoryName(server),UseShellExecute=false,CreateNoWindow=true,
        RedirectStandardError=true,RedirectStandardOutput=true};
      info.EnvironmentVariables["LLAMA_API_KEY"]=key;
      info.EnvironmentVariables["LLAMA_CACHE"]=Path.Combine(root,"缓存");
      var tmp=Path.Combine(Snowbreak.Live.Embedded.Root,@"Coopanion\data\tmp\vision");
      Directory.CreateDirectory(tmp);
      info.EnvironmentVariables["TEMP"]=tmp;info.EnvironmentVariables["TMP"]=tmp;
      worker=Process.Start(info);
      Guard();
      try{worker.PriorityClass=ProcessPriorityClass.BelowNormal;}catch{}
      worker.BeginErrorReadLine();worker.BeginOutputReadLine();
      http=new HttpClient(new HttpClientHandler{AllowAutoRedirect=false,UseProxy=false,UseCookies=false}){
        BaseAddress=new Uri("http://127.0.0.1:"+port+"/"),Timeout=TimeSpan.FromSeconds(12)};
      http.DefaultRequestHeaders.Authorization=new AuthenticationHeaderValue("Bearer",key);
      http.DefaultRequestHeaders.ExpectContinue=false;
      var timer=Stopwatch.StartNew();
      while(timer.Elapsed.TotalSeconds<45) {
        stop.ThrowIfCancellationRequested();
        if(worker.HasExited)throw new LiveError("视觉引擎未能启动，请检查可用显存");
        try{
          using(var ok=await http.GetAsync("health",stop).ConfigureAwait(false))
            if(ok.IsSuccessStatusCode && !worker.HasExited)return;
        }catch(HttpRequestException){}
        await Task.Delay(350,stop).ConfigureAwait(false);
      }
      throw new LiveError("模型加载超时，稍后再试");
    }
    public async Task<string> Generate(object request,CancellationToken stop){
      if(worker==null || worker.HasExited)throw new LiveError("本地视觉引擎已停止，请重新开启");
      var payload=new JavaScriptSerializer{MaxJsonLength=16*1024*1024}.Serialize(request);
      using(var body=new StringContent(payload,Encoding.UTF8,"application/json"))
      using(var r=await http.PostAsync("v1/chat/completions",body,stop).ConfigureAwait(false)){
        if(!r.IsSuccessStatusCode)throw new LiveError("本地识别失败（"+(int)r.StatusCode+"）");
        var res=Json.Read(await r.Content.ReadAsStringAsync().ConfigureAwait(false));
        var choices=(object[])res.Field("choices");
        return choices[0].Field("message").Str("content");
      }
    }
    public void Dispose(){
      if(http!=null)http.Dispose();
      if(job!=IntPtr.Zero) {CloseHandle(job);job=IntPtr.Zero;}
      if(worker!=null){
        try{if(!worker.HasExited && !worker.WaitForExit(500))worker.Kill();worker.WaitForExit(1500);}catch{}
        worker.Dispose(); worker=null;
      }
    }
  }
}
