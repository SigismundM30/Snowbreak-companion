using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Threading;
using System.Threading.Tasks;
using System.Windows;
using System.Windows.Automation;
using System.Windows.Controls;
using System.Windows.Input;
using System.Windows.Interop;
using System.Windows.Markup;
using System.Windows.Media;
using System.Windows.Media.Imaging;
using System.Windows.Threading;

[assembly: AssemblyTitle("尘白桌宠 · 切换角色")]
[assembly: AssemblyProduct("Snowbreak Coopanion")]
[assembly: AssemblyDescription("尘白桌宠角色选择面板")]
[assembly: AssemblyVersion("1.0.0.0")]

namespace Snowbreak {
  internal static class Local {
    internal static readonly bool En=Read();
    static bool Read(){
      try{return File.ReadAllText(Path.Combine(Paths.Home,@"Coopanion\data\snow-language.txt")).Trim()=="en";}
      catch{return false;}
    }
    internal static string Text(string zh,string en){return En?en:zh;}
    static object names;
    internal static string Display(string raw){
      if(!En)return raw;
      try{
        if(names==null)names=Json.FileObject(Path.Combine(Paths.Home,@"Coopanion\resources\app\app\snow-names.json"));
        string translated=names.Str(raw);return translated.Length>0?translated:raw;
      }catch{return raw;}
    }
    internal static Window Load(Stream stream){
      if(!En)return (Window)XamlReader.Load(stream);
      string xml=new StreamReader(stream).ReadToEnd();
      xml=xml.Replace("目前仅支持人设对话，还没有角色原画","Chat only. These characters use a comms terminal.");
      xml=xml.Replace("在筛选结果中随机选择角色","Pick a random match");
      xml=xml.Replace("未找到匹配的角色","No matching characters");
      xml=xml.Replace("搜索角色","Search characters");
      xml=xml.Replace("当前角色","Current character");
      xml=xml.Replace("切换角色","Switch character");
      xml=xml.Replace("正在连接桌宠","Connecting…");
      xml=xml.Replace("清空搜索","Clear search");
      xml=xml.Replace("尘白桌宠","Snowbreak");
      xml=xml.Replace("连接中","Connecting");
      xml=xml.Replace("原装手办","Figures");
      xml=xml.Replace("最小化","Minimize");
      xml=xml.Replace("随机切换","Shuffle");
      xml=xml.Replace("Q 版","Chibis");
      xml=xml.Replace("关闭面板","Close");
      xml=xml.Replace("通讯","Comms");
      xml=xml.Replace("清空","Clear");
      return (Window)XamlReader.Parse(xml);
    }
  }

  internal sealed class Role : INotifyPropertyChanged {
    public string Id {get;private set;}
    public string Group {get;private set;}
    public string GroupName {get{return Group=="Radio"?Local.Text("通讯","Comms"):Group=="Vrm"?Local.Text("原装手办","Figures"):Local.Text("Q 版","Chibis");}}
    public string Persona {get;private set;}
    public string OneLine {get;private set;}
    public string Caption {get;private set;}
    public string Name {get;private set;}
    public string Initial {get;private set;}
    public string Title {get;private set;}
    public string Detail {get;private set;}
    public ImageSource Photo {get;private set;}
    public Rect Crop {get;private set;}
    public Brush Tint {get;private set;}
    public Visibility Missing {get{return Photo==null?Visibility.Visible:Visibility.Collapsed;}}
    public string SearchText {get;private set;}
    bool selected;
    public bool Selected {
      get {return selected;}
      set {if(value==selected) return; selected=value; if(PropertyChanged!=null) PropertyChanged(this,new PropertyChangedEventArgs("Selected"));}
    }
    public event PropertyChangedEventHandler PropertyChanged;
    static ImageSource Load(object row, Dictionary<string,BitmapSource> sheets) {
      try {
        string path=row.Str("thumb");
        var file=Path.GetFullPath(Path.Combine(Paths.Pack,path));
        if(!file.StartsWith(Paths.Pack+Path.DirectorySeparatorChar,StringComparison.OrdinalIgnoreCase)||!File.Exists(file))return null;
        var box=row.Items("thumbBox");
        double x=0,y=0,w=1,h=1;
        if(box.Length==4) {
          double[] values;
          try {values=box.Select(v=>Convert.ToDouble(v,System.Globalization.CultureInfo.InvariantCulture)).ToArray();}
          catch {values=new double[]{0,0,1,1};}
          if(values.All(v=>v>=0 && v<=1) && values[2]>0 && values[3]>0 && values[0]<1 && values[1]<1) {
            x=values[0];y=values[1];w=Math.Min(values[2],1-x);h=Math.Min(values[3],1-y);
          }
        }
        bool cropped=x>0 || y>0 || w<1 || h<1;
        string key=(cropped?"sheet.":"icon.")+file;
        BitmapSource source;
        if(!sheets.TryGetValue(key,out source)) {
          using(var stream=File.Open(file,FileMode.Open,FileAccess.Read,FileShare.ReadWrite|FileShare.Delete)) {
            var im=new BitmapImage();
            im.BeginInit();
            im.CacheOption=BitmapCacheOption.OnLoad;
            im.StreamSource=stream;
            if(!cropped)im.DecodePixelWidth=224;
            im.EndInit(); im.Freeze();
            source=im; sheets[key]=source;
          }
        }
        if(!cropped)return source;
        int iw=source.PixelWidth,ih=source.PixelHeight;
        int left=Math.Min(iw-1,(int)Math.Round(iw*x)),top=Math.Min(ih-1,(int)Math.Round(ih*y));
        int right=Math.Max(left+1,(int)Math.Round(iw*(x+w))),bottom=Math.Max(top+1,(int)Math.Round(ih*(y+h)));
        var result=new CroppedBitmap(source,new Int32Rect(left,top,Math.Min(iw,right)-left,Math.Min(ih,bottom)-top));
        result.Freeze();return result;
      } catch { return null; }
    }

    static string Sentence(string full) {
      int end=full.IndexOfAny(new[]{'。','！','？','\n'});
      if(end<0)return full;
      end++;
      while(end<full.Length&&"”’」』".Contains(full[end]))end++;
      return full.Substring(0,end).Trim();
    }

    public Role(object row,object catalog,Dictionary<string,BitmapSource> sheets) {
      Id=row.Str("id");Name=Local.Display(row.Str("name").Trim());
      string type=row.Str("type");
      Group=type=="radio"?"Radio":type=="vrm" || type=="" && row.Str("file").EndsWith(".vrm",StringComparison.OrdinalIgnoreCase)?"Vrm":"Spr";
      var split=Name.Split(new[]{'·','・'},2);
      Title=split[0].Trim(); Detail=split.Length>1?split[1].Trim():"";
      string role=row.Str("role").Trim();
      if(role=="")role=Title;
      if(Group=="Radio") {Title=role=="克罗瑞纳"?"克罗瑞娜":role;Detail="";}
      Persona=catalog.Field(role).Str("style").Trim();
      if(Persona=="" && (role=="克罗瑞娜"||role=="克罗瑞纳")) {
        Persona=catalog.Field(role=="克罗瑞纳"?"克罗瑞娜":"克罗瑞纳").Str("style").Trim();
      }
      if(Local.En){
        if(Group=="Radio")Title=Local.Display(role);
        Persona=Group=="Radio"?"Comms terminal":Name;
      }
      Caption=OneLine=Sentence(Persona);
      if(Caption.Length>12 && Caption.Length<=23) {
        int breakAt=Caption.IndexOf('，')+1;
        if(breakAt>=4 && breakAt<=12 && Caption.Length-breakAt<=12)Caption=Caption.Insert(breakAt,"\n");
      }
      Initial=Title.Length>0?Title.Substring(0,1):"";
      Photo=Load(row,sheets);
      Crop=type=="sprite" && row.Items("thumbBox").Length!=4?new Rect(.13,.035,.74,.74):type=="chibi" && row.Items("thumbBox").Length!=4?new Rect(.08,.028,.84,.84):new Rect(0,0,1,1);
      var colors=row.Items("colors");
      Color tint=Color.FromRgb(81,148,212);
      if(colors.Length>1)try {tint=(Color)ColorConverter.ConvertFromString(Convert.ToString(colors[1]));} catch {}
      var wash=new LinearGradientBrush(Color.FromArgb(28,tint.R,tint.G,tint.B),Color.FromArgb(74,tint.R,tint.G,tint.B),55);
      wash.Freeze(); Tint=wash;
      SearchText=Clean(Title+Detail+" "+Id+" "+role+" "+Path.GetFileNameWithoutExtension(row.Str("file")));
    }
    public static string Clean(string text) {return text.ToLowerInvariant().Replace(" ","").Replace("·","").Replace("・","");}
  }

  internal class Picker {
    readonly Window win;
    readonly TextBox search;
    readonly WrapPanel cards;
    readonly ScrollViewer scroll;
    readonly DispatcherTimer refresh = new DispatcherTimer {Interval=TimeSpan.FromSeconds(2.8)};
    readonly DispatcherTimer toast=new DispatcherTimer {Interval=TimeSpan.FromSeconds(2.8)};
    readonly CancellationTokenSource life=new CancellationTokenSource();
    readonly LocalPet pet=new LocalPet();
    readonly List<Role> roles=new List<Role>();
    readonly List<Button> buttons=new List<Button>();
    readonly List<Role> visible = new List<Role>();
    readonly Random random = new Random();
    Role pending;
    bool changing, busy, closed, selectedPage;
    readonly string[] groups={"Spr","Vrm","Radio"};
    string Page {get{return Ui<RadioButton>("Radio").IsChecked==true?"Radio":Ui<RadioButton>("Vrm").IsChecked==true?"Vrm":"Spr";}}
    PetState current = new PetState();

    T Ui<T>(string name) where T:class {return (T)win.FindName(name);}
    TextBlock Label(string name) {return Ui<TextBlock>(name);}

    [DllImport("dwmapi.dll")]
    static extern int DwmSetWindowAttribute(IntPtr h, int attribute,ref int value,int size);

    public Picker() {
      using(var stream=Assembly.GetExecutingAssembly().GetManifestResourceStream("Picker.xaml"))
        win=Local.Load(stream);
      search=Ui<TextBox>("Search"); cards=Ui<WrapPanel>("Cards"); scroll=Ui<ScrollViewer>("Scroll");
      win.Width=Math.Min(win.Width,SystemParameters.WorkArea.Width-32);
      win.Height=Math.Min(win.Height,SystemParameters.WorkArea.Height-36);
      win.SourceInitialized+=delegate{
        int preference=2;DwmSetWindowAttribute(new WindowInteropHelper(win).Handle,33,ref preference,sizeof(int));
      };
      win.StateChanged+=delegate{
        Ui<Border>("Shell").Margin=new Thickness(win.WindowState==WindowState.Maximized?7:0);
      };
      Ui<Button>("Minimize").Click+=delegate{win.WindowState=WindowState.Minimized;};
      Ui<Button>("Exit").Click+=delegate{win.Close();};
      Ui<Button>("Shuffle").Click+=delegate{
        var options=visible.Where(r=>r.Id!=current.Active).ToList();
        if(options.Count==0){Notify(Local.Text("没有其他匹配的角色","No other matches"));return;}
        Role choice=options[random.Next(options.Count)];
        buttons[roles.IndexOf(choice)].BringIntoView();
        Change(choice);
      };
      Ui<Button>("Clear").Click+=delegate{search.Clear();search.Focus();};
      foreach(var page in groups) Ui<RadioButton>(page).Checked+=delegate{selectedPage=true;Filter();};
      search.TextChanged+=delegate{Filter();};
      win.PreviewKeyDown+=delegate(object sender,KeyEventArgs e) {
        if(e.Key==Key.Escape) {
          if(search.Text.Length>0)search.Clear();else win.Close();e.Handled=true;
        } else if(e.Key==Key.F && Keyboard.Modifiers==ModifierKeys.Control) {
          search.Focus();search.SelectAll();e.Handled=true;
        } else if(e.Key==Key.Enter && search.IsFocused && visible.Count>0) {
          Change(visible[0]);e.Handled=true;
        } else if(e.Key==Key.F5) {
          ReadRoster(); Poll();e.Handled=true;
        }
      };
      cards.SizeChanged+=delegate {Resize();};
      win.SizeChanged+=delegate {
        bool compact=win.ActualWidth<594;
        Label("HeroName").FontSize=compact?16:22;
        Ui<Border>("SearchBox").Width=compact?Math.Min(178,Math.Max(124,win.ActualWidth-340)):224;
        Ui<Grid>("Art").Opacity=compact ? 0.26 : 1;
      };
      toast.Tick+=delegate{toast.Stop();Ui<Border>("Toast").Visibility=Visibility.Collapsed;};
      refresh.Tick+=delegate{if (win.WindowState!=WindowState.Minimized) Poll();};
      win.Closed+=delegate{closed=true;life.Cancel();refresh.Stop();toast.Stop();};
      win.Loaded+=delegate{
        ReadRoster();
        Poll();
        refresh.Start();
      };
    }

    void Resize() {
      double available=cards.ActualWidth;
      if (available<1)return;
      int cols=Math.Max(1,(int)(available/(Page=="Radio"?170:113)));
      cards.ItemWidth=Math.Floor(available/cols);
    }

    void ReadRoster(object[] testRows=null) {
      roles.Clear();buttons.Clear();cards.Children.Clear();
      try {
        var rows=testRows??Json.FileObject(Paths.Roster).Items("characters");
        var cache=new Dictionary<string,BitmapSource>(StringComparer.OrdinalIgnoreCase);
        object catalog=null;
        try{catalog=Json.FileObject(Path.Combine(Paths.Home,@"人设库\角色索引.json"));}catch{}
        var ids=new HashSet<string>();
        foreach(var row in rows) {
          if(String.IsNullOrWhiteSpace(row.Str("id")) || String.IsNullOrWhiteSpace(row.Str("name")) || !ids.Add(row.Str("id")))continue;
          var role=new Role(row,catalog,cache);
          roles.Add(role);
          Button button=new Button {Style=(Style)win.FindResource("RoleCard"),DataContext=role,ToolTip=role.Name};
          if(role.Group=="Vrm" || role.Detail!="")button.Height=153;
          if(role.Group=="Radio")button.Height=177;
          if(role.Persona.Length>0) {
            button.ToolTip=StyleTip(role.Name+"\n"+role.Persona);
            ToolTipService.SetShowDuration(button,28000);
          }
          AutomationProperties.SetName(button,role.Name);
          button.Click+=delegate{Change(role);};
          buttons.Add(button);

        }
      } catch (Exception) { Notify(Local.Text("无法读取角色列表，请检查形象包","Could not read the character pack.")); }
      foreach(var group in groups) {
        var tab=Ui<RadioButton>(group);
        tab.IsEnabled=roles.Any(r=>r.Group==group);
        tab.Visibility=tab.IsEnabled || group=="Spr"?Visibility.Visible:Visibility.Collapsed;
      }
      if(!roles.Any(r=>r.Group==Page)) {
        string first=groups.FirstOrDefault(g=>roles.Any(r=>r.Group==g))??"Spr";
        Ui<RadioButton>(first).IsChecked=true;
      }
      Filter();
      if(current.Connected)Update(current);
    }

    static TextBlock StyleTip(string text) {
      return new TextBlock{Text=text,TextWrapping=TextWrapping.Wrap,MaxWidth=325,FontSize=13,LineHeight=22, Margin=new Thickness(5)};
    }

    void Filter() {
      string query=Role.Clean(search.Text);
      string group=Page;
      visible.Clear(); cards.Children.Clear();
      var counts=groups.ToDictionary(g=>g,g=>0);
      for(int i=0;i<roles.Count;i++) {
        if(!roles[i].SearchText.Contains(query))continue;
        counts[roles[i].Group]++;
        if(roles[i].Group==group) {visible.Add(roles[i]);cards.Children.Add(buttons[i]);}
      }
      foreach(var pair in counts)Label(pair.Key+"Count").Text=pair.Value.ToString();
      Ui<Border>("RadioNotice").Visibility=group=="Radio"?Visibility.Visible:Visibility.Collapsed;
      Label("Placeholder").Text=group=="Vrm"?Local.Text("搜索角色或服装","Search characters or outfits"):Local.Text("搜索角色","Search characters");
      Resize();
      Label("Placeholder").Visibility=search.Text.Length==0?Visibility.Visible:Visibility.Collapsed;
      Ui<Button>("Clear").Visibility=search.Text.Length==0?Visibility.Collapsed:Visibility.Visible;
      Ui<Button>("Shuffle").IsEnabled=visible.Count>0;
      Ui<StackPanel>("Empty").Visibility=visible.Count==0?Visibility.Visible:Visibility.Collapsed;
      Label("EmptyText").Text=roles.Count==0?Local.Text("没有可用的角色，按 F5 重新加载","No characters available. Press F5 to retry."):Local.Text("未找到匹配的角色","No matching characters");
      scroll.ScrollToTop();
    }

    void Status(string text,Color dot) {
      Label("Status").Text=text;
      Ui<System.Windows.Shapes.Ellipse>("Dot").Fill=new SolidColorBrush(dot);
    }
    void Hero(string label,string name,Role role) {
      Label("HeroLabel").Text=label;
      Label("HeroName").Text=name;
      Label("HeroName").ToolTip=name;
      string sentence=role==null?"":role.OneLine;
      var note=Label("HeroStyle");
      note.Visibility=sentence.Length==0?Visibility.Collapsed:Visibility.Visible;
      if(note.Text!=sentence || note.Tag!=role) {
        note.Text=sentence;note.Tag=role;
        note.ToolTip=sentence.Length>0?StyleTip(role.Persona):null;
      }
      Ui<ImageBrush>("HeroPhoto").ImageSource=role==null?null:role.Photo;
      Ui<ImageBrush>("HeroPhoto").Viewbox=role==null?new Rect(0,0,1,1):role.Crop;
      Ui<System.Windows.Shapes.Path>("NoPhoto").Visibility=role!=null && role.Photo!=null?Visibility.Collapsed:Visibility.Visible;
    }
    void Update(PetState state) {
      current=state;
      Role role=roles.FirstOrDefault(r=>r.Id==state.Active);
      if(!state.Connected&&!selectedPage) {
        try {
          var saved=Json.FileObject(Path.Combine(Paths.Deployment,"config.json")).Field("worlds").Field("desktop-pet").Field("skin");
          if(saved.Str("figure")=="snowbreak")role=roles.FirstOrDefault(r=>r.Id==saved.Str("scheme"));
        }catch{}
      }
      if(!selectedPage && role!=null) {
        selectedPage=true;
        Ui<RadioButton>(role.Group).IsChecked=true;
        if(visible.Contains(role)) {
          int i=roles.IndexOf(role);
          win.Dispatcher.BeginInvoke(new Action(()=>{if(i<buttons.Count && visible.Contains(role))buttons[i].BringIntoView();}),DispatcherPriority.Loaded);
        }
      }
      foreach(var item in roles)item.Selected=state.Connected&&item==role;
      if(!state.Connected) {
        Status(Local.Text("未启动","Offline"),Color.FromRgb(157,172,192));
        Hero(Local.Text("选择角色后自动启动","Pick a character to start"),Local.Text("今天想和谁一起？","Who will join you today?"),null);
      } else if(!state.PackAvailable) {
        Status(Local.Text("未加载","Not loaded"),Color.FromRgb(237,161,33));
        Hero(Local.Text("未找到尘白形象包","Character pack missing"),Local.Text("请重启桌宠","Restart the app"),null);
      } else {
        Status(Local.Text("已连接","Connected"),Color.FromRgb(22,187,145));
        if(role!=null) Hero(Local.Text("当前角色 · ","Current · ")+role.GroupName,role.Group=="Radio"?role.Title:role.Name,role);
        else Hero(Local.Text("选择下方角色切换","Choose a character below"),Local.Text("当前使用其他形象","Other appearance active"),null);
      }
    }
    void Notify(string text,int milliseconds=2600) {
      Label("Message").Text=text;
      Ui<Border>("Toast").Visibility=Visibility.Visible;
      toast.Stop();toast.Interval=TimeSpan.FromMilliseconds(milliseconds);toast.Start();
    }

    async void Poll() {
      if(busy || changing || closed)return;
      busy=true;
      try {
        PetState state=await Task.Run(()=>pet.Check(),life.Token);
        if(!changing && !closed)Update(state);
      } catch (Exception) {if(!changing&&!closed)Update(new PetState());}
      finally {busy=false;}
    }

    async void Change(Role role) {
      if(closed)return;
      selectedPage=true;
      pending=role;
      Status(current.Connected?Local.Text("切换中","Switching"):Local.Text("启动中","Starting"),Color.FromRgb(38,125,236));
      Hero(current.Connected?Local.Text("正在切换","Switching"):Local.Text("正在启动桌宠","Starting the app"),role.Name,role);
      if(changing)return;
      changing=true;
      try {
        while(busy&&!closed)await Task.Delay(40);
        while(pending!=null&&!closed) {
          Role next=pending;pending=null;
          try {
            PetState state=await Task.Run(()=>pet.Select(next.Id,life.Token),life.Token);
            if(closed)return;
            if(pending==null)Update(state);
          } catch (OperationCanceledException) {return;}
          catch(Exception ex) {
            if(pending==null&&!closed) {
              Update(current);
              Notify(ex is IOException?ex.Message:Local.Text("无法切换角色，请确认桌宠已运行","Could not switch. Check that the app is running."),4500);
            }
          }
        }
      } finally {changing=false;}
    }
    public Window Window {get {return win;}}

  }

  static class Entry {
    [STAThread]
    public static int Main() {
      try {
        var app=new Application();
        var picker=new Picker();
        return app.Run(picker.Window);
      } catch(Exception err) {
        MessageBox.Show(Local.Text("角色面板无法启动。\n","Could not open the character picker.\n")+err.GetBaseException().Message,Local.Text("尘白桌宠","Snowbreak"),MessageBoxButton.OK,MessageBoxImage.Warning);
        return 2;
      }
    }
  }
}