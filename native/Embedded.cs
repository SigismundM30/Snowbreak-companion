using System;
using System.IO;
using System.Threading;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
namespace Snowbreak.Live {
  // Only the main process can call this assembly. Never pass desktop pixels,
  // OCR output, window identities or a model request to the settings renderer.
  public static class Embedded {
    internal static string Root;
    static readonly object gate=new object();
    static CancellationTokenSource token;
    static Options opt;
    static string state="未开启",detail="等待手动开启",role="",speech="",source="",summary="",profile="";
    static bool shown;
    static int seq;
    static string Status(){
      return new JavaScriptSerializer().Serialize(new {
        running=token!=null, stopping=token!=null && token.IsCancellationRequested,
        sample=opt==null?-1:opt.Sample,mode=opt==null?0:opt.Mode,power=opt==null?2:opt.Power,
        pin=opt!=null && opt.Pin,stage=opt==null || opt.Stage,
        state=LiveEnglish.Text(state),detail=LiveEnglish.Text(detail),role=LiveEnglish.Name(role),
        speech=LiveEnglish.Text(speech),source=LiveEnglish.Text(source),summary=LiveEnglish.Text(summary),profile=LiveEnglish.Text(profile),shown,seq
      });
    }
    public static string Read(){lock(gate)return Status();}
    public static string Stop(){
      lock(gate){
        if(token!=null && !token.IsCancellationRequested){
          state="正在停止";detail="正在释放本地模型";token.Cancel();
        }
        return Status();
      }
    }
    public static void Interval(int seconds){lock(gate)if(opt!=null && seconds>=15 && seconds<=300)opt.Seconds=seconds;}
    public static string Begin(string folder,int mode,int seconds,int power,bool pin,bool stage,int sample){
      lock(gate){
        if(token!=null)return Status();
        if(mode<0 || mode>2 || power<0 || power>2 || seconds<15 || seconds>300 ||
            sample< -1 || sample>6 || !File.Exists(Path.Combine(folder,@"Coopanion\Coopanion.exe")))throw new ArgumentException();
        Root=Path.GetFullPath(folder);
        state="准备中";detail=sample<0?"正在连接当前角色":"仅用内置测试图，不读取桌面";
        shown=false;speech=source=summary=profile=role="";seq++;
        var cfg=new Options{Mode=mode,Sample=sample,Power=power,Pin=pin,Stage=stage,Seconds=seconds};
        var own=new CancellationTokenSource();token=own;opt=cfg;
        Task.Run(async delegate {
          try{
            var job=new Live(cfg,n=>{
              lock(gate){
                if(own!=token || own.IsCancellationRequested)return;
                state=n.State;detail=n.Detail;
                if(n.Seat!=null && role!=n.Seat.Role){role=n.Seat.Role;speech=source="";shown=false;seq++;}
                if(n.Summary!=null)summary=n.Summary;
                if(n.Engine!=null)profile=n.Engine;
                if(n.Speech!=null && !(cfg.Sample==3 && n.State=="预演结束")){
                  speech=n.Speech;
                  source=cfg.Sample>=0?"模拟体验":n.Source;
                  shown=n.State=="已反馈" || n.Detail.Contains("已在桌宠气泡显示") || n.Detail=="已确认气泡";seq++;
                }
              }
            });
            await job.Run(own.Token).ConfigureAwait(false);
          }catch(OperationCanceledException){}
          catch(Exception e){
            lock(gate){state="未开启";detail=e is LiveError?e.Message:"本地组件忙碌，请稍后重试";}
          }finally{
            lock(gate){
              if(token==own){
                if(own.IsCancellationRequested){state="已停止";detail="已停止观察，本地模型已释放";speech=source=role=profile="";shown=false;}
                seq++;
                token=null;opt=null;
              }
              own.Dispose();
            }
          }
        });
        return Status();
      }
    }
  }
}
