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
    const string TimerMessage = "定时独立于实时陪伴。最小化后继续，点「停止定时」或关闭本窗口即可停止。";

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
        if(session!=null) End("定时已停止。已发出的请求请在桌宠气泡里处理。");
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
        if(session==timer && !closed) End("会话已中断，定时已停止。");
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
      Label("Title").Text=send?"准备发出请求":"正在检测桌宠";
      Label("Detail").Text="正在确认本机连接与看屏权限。";
      try {
        var result=await Task.Run(()=>client.Run(choice,token),token);
        if(closed) return;
        token.ThrowIfCancellationRequested();
        Report(result);
        if(result.Ok) {
          if(start) {
            Begin();
            // A session switch can race the handoff from request to session.
            if(token.IsCancellationRequested)End("会话已中断，定时已停止。");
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
          } else End("当前连接或权限不可用，定时已停止。");
        }
      } catch(OperationCanceledException) {
        if(!closed) Report(new Check(start?"定时未开启":"操作已取消","如需再次发起请求，请重新检测连接。"));
      } catch {
        if(!closed) {
          Report(new Check("检查失败","请确认桌宠已启动，再点「重新检测」。"));
          if(session!=null) End("连接有变化，定时已停止。");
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
      Btn("Toggle").Content="停止定时";
      Btn("Toggle").Foreground=Brushes.White;
      Btn("Toggle").Background=Paint("#C53C59");
      Label("TimerState").Foreground=Paint("#135E9F");
      Countdown();
      Controls();
      tick.Start();
    }

    void Countdown() {
      var now=clock.Elapsed;
      Label("TimerState").Text="已开启  ·  "+DateTime.Now.Add(end-now).ToString("HH:mm")+" 结束";
      Label("TimeHint").Text=next<end ? "下次请求 "+DateTime.Now.Add(next-now).ToString("HH:mm:ss")+"。"+TimerMessage :
        "本次会话没有后续请求。关闭窗口即可结束。";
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
      Btn("Toggle").Content="开启 30 分钟";
      Btn("Toggle").Foreground=Paint("#1E65B2");
      Btn("Toggle").Background=Paint("#DFEEFF");
      Label("TimerState").Text="已关闭";
      Label("TimerState").Foreground=Paint("#4D6680");
      Label("TimeHint").Text=reason;
      Controls();
    }
    async void Step(object o,EventArgs e) {
      if(session==null || closed) return;
      var now=clock.Elapsed;
      if(now>=end){ End("本次 30 分钟会话已结束。"); return; }
      if((now-lastTick).TotalSeconds>20){ End("会话已中断，定时已停止。"); return; }
      lastTick=now;
      if(now>=next && !checking) {
        next=now+interval;
        await Run(true,true,false);
      }
    }

    internal static Window Create() {
      using(var source = Assembly.GetExecutingAssembly().GetManifestResourceStream("Panel.xaml"))
        return (Window)XamlReader.Load(source);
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
          MessageBox.Show("无法打开面板，请检查本机是否支持 .NET Framework 4.8。","尘白桌宠 · 看屏反馈");
          return 1;
        }
      }
    }
  }
}
