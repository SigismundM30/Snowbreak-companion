using System;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Threading;
using System.Threading.Tasks;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Controls.Primitives;
using System.Windows.Markup;
using System.Windows.Media;
using System.Windows.Media.Imaging;
using System.Windows.Threading;
using Microsoft.Win32;

[assembly: AssemblyTitle("尘白桌宠 · 看屏反馈")]
[assembly: AssemblyProduct("Snowbreak Coopanion")]
[assembly: AssemblyVersion("1.0.0.0")]

namespace Snowbreak.Screen {
  internal static class PanelLanguage {
    internal static readonly bool English=Read();
    internal static string Pick(string zh,string en){return English?en:zh;}
    static bool Read(){
      string lang=Environment.GetEnvironmentVariable("SNOWPET_LANG");
      if(String.IsNullOrEmpty(lang))try{lang=File.ReadAllText(Path.Combine(AppDomain.CurrentDomain.BaseDirectory,@"Coopanion\data\snow-language.txt")).Trim();}catch(IOException){}catch(UnauthorizedAccessException){}
      return String.Equals(lang,"en",StringComparison.OrdinalIgnoreCase);
    }
  }

  internal sealed class Panel {
    readonly Window window;
    readonly Desktop client = new Desktop();
    readonly DispatcherTimer tick = new DispatcherTimer {Interval=TimeSpan.FromSeconds(1)};
    readonly Stopwatch clock = Stopwatch.StartNew();
    readonly CancellationTokenSource life = new CancellationTokenSource();
    volatile CancellationTokenSource session, request;
    TimeSpan next, end, interval, lastTick;
    bool closed, checking, ready;
    string avatar;
    static readonly string TimerMessage = PanelLanguage.Pick("定时独立于实时陪伴。最小化后继续，点「停止定时」或关闭本窗口即可停止。","This timer runs separately from Live Companion, even when minimized. Click Stop timer or close this window to stop it.");

    T Ui<T>(string name) where T:class { return (T)window.FindName(name); }
    TextBlock Label(string name) { return Ui<TextBlock>(name); }
    Button Btn(string name) { return Ui<Button>(name); }
    bool Picked(string name) { return Ui<RadioButton>(name).IsChecked==true; }
    static SolidColorBrush Paint(string hex) {return new SolidColorBrush((Color)ColorConverter.ConvertFromString(hex));}

    internal Panel(Window w) {
      window=w;
      Btn("Close").Click+=(o,e)=>window.Close();
      Btn("Min").Click+=(o,e)=>window.WindowState=WindowState.Minimized;
      Btn("Refresh").Click+=async(o,e)=>await Run(false,false,false);
      Btn("Once").Click+=async(o,e)=>await Run(true,false,false);
      Btn("Toggle").Click+=async(o,e)=>{
        if(session!=null) End(PanelLanguage.Pick("定时已停止。已发出的请求请在桌宠气泡里处理。","Timer stopped. Answer pending requests in the pet’s bubble."));
        else await Run(false,false,true);
      };
      tick.Tick+=Step;
      window.Closed+=(o,e)=>{
        closed=true;
        life.Cancel();
        End("");
        SystemEvents.PowerModeChanged-=Power;
        SystemEvents.SessionSwitch-=Switch;
      };
      window.Loaded+=async(o,e)=>{
        SystemEvents.PowerModeChanged+=Power;
        SystemEvents.SessionSwitch+=Switch;
        await Run(false,false,false);
      };
      window.Activated+=async(o,e)=>{
        if(!closed && !ready && !checking && window.IsLoaded) await Run(false,false,false);
      };
      Controls();
    }

    void Power(object o,PowerModeChangedEventArgs e) {
      if(e.Mode==PowerModes.Suspend) StopForLock();
    }
    void Switch(object o,SessionSwitchEventArgs e) {
      if(e.Reason==SessionSwitchReason.SessionLock || e.Reason==SessionSwitchReason.SessionLogoff ||
         e.Reason==SessionSwitchReason.ConsoleDisconnect || e.Reason==SessionSwitchReason.RemoteDisconnect) StopForLock();
    }
    static void Invalidate(CancellationTokenSource source) {
      try { if(source!=null) source.Cancel(); } catch(ObjectDisposedException) {}
    }
    void StopForLock() {
      // A pending start has no timer yet. Invalidate its result immediately,
      // even if a successful connection check is already queued on the UI.
      Invalidate(request);
      var timer=session;
      if(timer==null)return;
      Invalidate(timer);
      window.Dispatcher.BeginInvoke(DispatcherPriority.Send, new Action(()=>{
        if(session==timer && !closed) End(PanelLanguage.Pick("会话已中断，定时已停止。","Session interrupted. Timer stopped."));
      }));
    }

    void ShowAvatar(string id) {
      if(id==avatar) return;
      avatar=id;
      var brush=Ui<ImageBrush>("Avatar");
      brush.ImageSource=null;
      Ui<Grid>("ScreenIcon").Visibility=Visibility.Visible;
      if(String.IsNullOrEmpty(id)) return;
      foreach(char letter in id) if(!Char.IsLetterOrDigit(letter) && letter!='-' && letter!='_') return;
      var path=Path.Combine(AppDomain.CurrentDomain.BaseDirectory,@"形象包\snowbreak\thumbs",id+".png");
      try {
        using(var file=File.Open(path,FileMode.Open,FileAccess.Read,FileShare.ReadWrite|FileShare.Delete)){
          var picture=new BitmapImage();
          picture.BeginInit();
          picture.CacheOption=BitmapCacheOption.OnLoad;
          picture.DecodePixelWidth=144;
          picture.StreamSource=file;
          picture.EndInit();
          picture.Freeze();
          brush.ImageSource=picture;
          Ui<Grid>("ScreenIcon").Visibility=Visibility.Hidden;
        }
      } catch {}
    }

    internal void Report(Check check) {
      ready=check.Ok;
      ShowAvatar(check.Avatar);
      Label("Title").Text=check.Title;
      Label("Detail").Text=check.Detail;
      Ui<System.Windows.Shapes.Ellipse>("Dot").Fill=Paint(ready?"#22BE9F":"#E8A451");
      Controls();
    }
    void Controls() {
      Btn("Refresh").IsEnabled=!checking;
      Btn("Once").IsEnabled=ready && !checking;
      Btn("Toggle").IsEnabled=session!=null || (ready && !checking);
      Ui<UniformGrid>("Intervals").IsEnabled=session==null && !checking;
      Ui<UniformGrid>("Styles").IsEnabled=!checking;
    }
    async Task Run(bool send,bool timed,bool start) {
      if(closed || checking) return;
      checking=true;
      var active=CancellationTokenSource.CreateLinkedTokenSource(timed ? session.Token : life.Token);
      request=active;
      var token=active.Token;
      var choice=!send ? -1 : Picked("Notice") ? 1 : Picked("Kind") ? 2 : 0;
      Controls();
      Label("Title").Text=send?PanelLanguage.Pick("准备发出请求","Preparing request"):PanelLanguage.Pick("正在检测桌宠","Checking connection");
      Label("Detail").Text=PanelLanguage.Pick("正在确认本机连接与看屏权限。","Checking the connection and screen permissions.");
      try {
        var result=await Task.Run(()=>client.Run(choice,token),token);
        if(closed) return;
        token.ThrowIfCancellationRequested();
        Report(result);
        if(result.Ok) {
          if(start) {
            Begin();
            // A session switch can race the handoff from request to session.
            if(token.IsCancellationRequested)End(PanelLanguage.Pick("会话已中断，定时已停止。","Session interrupted. Timer stopped."));
          }
          if(send && session!=null) {
            next=clock.Elapsed+interval;
            Countdown();
          }
          if(send && !timed && window.IsActive) window.WindowState=WindowState.Minimized;
        } else if(session!=null) {
          if(result.Busy) {
            if(timed) next=clock.Elapsed+interval;
            Countdown();
          } else End(PanelLanguage.Pick("当前连接或权限不可用，定时已停止。","Connection or permission unavailable. Timer stopped."));
        }
      } catch(OperationCanceledException) {
        if(!closed) Report(new Check(start?PanelLanguage.Pick("定时未开启","Timer off"):PanelLanguage.Pick("操作已取消","Canceled"),PanelLanguage.Pick("如需再次发起请求，请重新检测连接。","Check the connection again before retrying.")));
      } catch {
        if(!closed) {
          Report(new Check(PanelLanguage.Pick("检查失败","Check failed"),PanelLanguage.Pick("请确认桌宠已启动，再点「重新检测」。","Start the pet, then click Retry.")));
          if(session!=null) End(PanelLanguage.Pick("连接有变化，定时已停止。","Connection changed. Timer stopped."));
        }
      } finally {
        request=null;
        active.Dispose();
        checking=false;
        if(!closed) Controls();
      }
    }

    internal void Begin() {
      session=CancellationTokenSource.CreateLinkedTokenSource(life.Token);
      interval=TimeSpan.FromMinutes(Picked("Fast") ? 3 : Picked("Slow") ? 10 : 5);
      lastTick=clock.Elapsed;
      end=lastTick+TimeSpan.FromMinutes(30);
      next=lastTick+interval;
      Btn("Toggle").Content=PanelLanguage.Pick("停止定时","Stop timer");
      Btn("Toggle").Foreground=Brushes.White;
      Btn("Toggle").Background=Paint("#C53C59");
      Label("TimerState").Foreground=Paint("#135E9F");
      Countdown();
      Controls();
      tick.Start();
    }

    void Countdown() {
      var now=clock.Elapsed;
      Label("TimerState").Text=PanelLanguage.Pick("已开启  ·  ","On  ·  Until ")+DateTime.Now.Add(end-now).ToString("HH:mm")+PanelLanguage.Pick(" 结束","");
      Label("TimeHint").Text=next<end ? PanelLanguage.Pick("下次请求 ","Next request ")+DateTime.Now.Add(next-now).ToString("HH:mm:ss")+PanelLanguage.Pick("。",". ")+TimerMessage :
        PanelLanguage.Pick("本次会话没有后续请求。关闭窗口即可结束。","No more requests this session. Close the window to finish.");
    }

    internal void End(string reason) {
      tick.Stop();
      if(session!=null) {
        var old=session;
        session=null;
        old.Cancel();
        old.Dispose();
      }
      if(closed) return;
      Btn("Toggle").Content=PanelLanguage.Pick("开启 30 分钟","Start 30 min");
      Btn("Toggle").Foreground=Paint("#1E65B2");
      Btn("Toggle").Background=Paint("#DFEEFF");
      Label("TimerState").Text=PanelLanguage.Pick("已关闭","Off");
      Label("TimerState").Foreground=Paint("#4D6680");
      Label("TimeHint").Text=reason;
      Controls();
    }
    async void Step(object o,EventArgs e) {
      if(session==null || closed) return;
      var now=clock.Elapsed;
      if(now>=end){ End(PanelLanguage.Pick("本次 30 分钟会话已结束。","The 30-minute session has ended.")); return; }
      if((now-lastTick).TotalSeconds>20){ End(PanelLanguage.Pick("会话已中断，定时已停止。","Session interrupted. Timer stopped.")); return; }
      lastTick=now;
      if(now>=next && !checking) {
        next=now+interval;
        await Run(true,true,false);
      }
    }

    internal static Window Create() {
      using(var source = Assembly.GetExecutingAssembly().GetManifestResourceStream("Panel.xaml"))
        {
          if (!PanelLanguage.English) return (Window)XamlReader.Load(source);
          string xaml=new StreamReader(source).ReadToEnd();
          xaml=xaml.Replace("\"右键桌宠 → 设置 → 开始，选择能看图、能调用工具的模型。外部接口请到「高级模式 → 模型供应商」设置。\"","\"Right-click the pet and open Settings → Start. Select a model that supports images and tools. For external APIs, open Advanced → Model providers.\"");
          xaml=xaml.Replace("\"在「习惯 → 电脑操作」阅读风险说明后开启，关闭「允许操作鼠标和键盘」，选择「每轮询问」。\"","\"Under Habits → Computer use, review the risks before enabling access. Disable mouse and keyboard control and choose Ask every time.\"");
          xaml=xaml.Replace("\"同意后，截图会发给已连接的模型服务，可能产生费用。请先收起含有隐私的窗口。\"","\"If you agree, a screenshot goes to your model provider. Charges may apply. Hide any private windows first.\"");
          xaml=xaml.Replace("\"此定时独立于实时陪伴。最小化后继续，关闭本窗口即停止。\"","\"This timer is separate from Live Companion. Minimizing keeps it running. Closing this window stops it.\"");
          xaml=xaml.Replace("\"关闭并停止本窗口的定时看屏\"","\"Close and stop this timer\"");
          xaml=xaml.Replace("\"尘白桌宠 · 看屏反馈\"","\"Snowbreak Companion · Screen Feedback\"");
          xaml=xaml.Replace("\"每轮由桌宠先询问。\"","\"The pet asks each time. \"");
          xaml=xaml.Replace("\"仅检查本机连接。\"","\"Local connection check only.\"");
          xaml=xaml.Replace("\"开启 30 分钟\"","\"Start 30 min\"");
          xaml=xaml.Replace("\"正在检测桌宠\"","\"Checking connection\"");
          xaml=xaml.Replace("\"连接模型  \"","\"Model  \"");
          xaml=xaml.Replace("\"看屏权限  \"","\"Permission  \"");
          xaml=xaml.Replace("\"请她看一眼\"","\"Ask about my screen\"");
          xaml=xaml.Replace("\"10 分钟\"","\"10 min\"");
          xaml=xaml.Replace("\"尘白桌宠\"","\"Snowbreak Companion\"");
          xaml=xaml.Replace("\"看屏反馈\"","\"Screen Feedback\"");
          xaml=xaml.Replace("\"重新检测\"","\"Retry\"");
          xaml=xaml.Replace("\"随口点评\"","\"Playful\"");
          xaml=xaml.Replace("\"提醒重点\"","\"Highlights\"");
          xaml=xaml.Replace("\"鼓励一下\"","\"Encouragement\"");
          xaml=xaml.Replace("\"定时看屏\"","\"Scheduled requests\"");
          xaml=xaml.Replace("\"3 分钟\"","\"3 min\"");
          xaml=xaml.Replace("\"5 分钟\"","\"5 min\"");
          xaml=xaml.Replace("\"首次使用\"","\"Getting started\"");
          xaml=xaml.Replace("\"最小化\"","\"Minimize\"");
          xaml=xaml.Replace("\"已关闭\"","\"Off\"");
          xaml=xaml.Replace("\"关闭\"","\"Close\"");
          xaml=xaml.Replace("Width=\"468\"","Width=\"576\"").Replace("Height=\"645\"","Height=\"704\"").Replace("Width=\"126\"","Width=\"150\"");
          return (Window)XamlReader.Parse(xaml);
        }
    }

    [DllImport("user32.dll")] static extern bool ShowWindow(IntPtr hwnd, int mode);
    [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr hwnd);

    static void Restore() {
      using (var me=Process.GetCurrentProcess()) {
        foreach(var p in Process.GetProcessesByName(me.ProcessName)) using(p) {
          try {
            if(p.Id==me.Id || p.MainWindowHandle==IntPtr.Zero ||
                !String.Equals(p.MainModule.FileName,me.MainModule.FileName,StringComparison.OrdinalIgnoreCase)) continue;
            ShowWindow(p.MainWindowHandle,9);
            SetForegroundWindow(p.MainWindowHandle);
            return;
          } catch {}
        }
      }
    }

    static string InstanceKey(string root) {
      var path=Path.GetFullPath(root).TrimEnd('\\','/').ToUpperInvariant();
      using(var hash=System.Security.Cryptography.SHA256.Create())
        return @"Local\Snowbreak.Peek."+BitConverter.ToString(hash.ComputeHash(System.Text.Encoding.UTF8.GetBytes(path)));
    }
    [STAThread] static int Main() {
      bool first;
      using(var mutex=new Mutex(false,InstanceKey(AppDomain.CurrentDomain.BaseDirectory),out first)) {
        if(!first) { Restore(); return 0; }
        try {
          var app=new Application();
          var w=Create();
          var area=SystemParameters.WorkArea;
          w.Width=Math.Min(w.Width, area.Width-20);
          w.Height=Math.Min(w.Height, area.Height-20);
          new Panel(w);
          return app.Run(w);
        } catch {
          MessageBox.Show(PanelLanguage.Pick("无法打开面板，请检查本机是否支持 .NET Framework 4.8。","The panel could not open. Check that .NET Framework 4.8 is installed."),PanelLanguage.Pick("尘白桌宠 · 看屏反馈","Snowbreak Companion · Screen Feedback"));
          return 1;
        }
      }
    }
  }
}
