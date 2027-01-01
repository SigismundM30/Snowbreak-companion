using System;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Drawing.Text;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Windows.Forms;

// Official 《尘白禁区》 wallpaper "里芙" from 光影记录 → 壁纸.
// https://www.cbjq.com/index/index.html
// https://www.cbjq.com/uploadfile/2023/0609/20230609024128915.jpg
// The original JPEG is embedded at build time. No network access at startup.
internal sealed class Welcome : Form {
  const int ArtWidth=684, ArtHeight=304;
  const int FadeIn=120, FadeOut=185, Duration=2120;
  const int NoActivate=0x08000000, ToolWindow=0x80;
  readonly Stopwatch clock=new Stopwatch();
  readonly Timer timer=new Timer();
  readonly Bitmap artwork;

  [DllImport("user32.dll")]
  static extern uint GetDpiForSystem();

  static double DisplayScale(Rectangle screen){
    double scale=1;
    try{scale=Math.Max(1,GetDpiForSystem()/96.0);}catch(EntryPointNotFoundException){}
    return Math.Min(Math.Min(scale,2),Math.Min(screen.Width*.72/ArtWidth,screen.Height*.55/ArtHeight));
  }

  static GraphicsPath Shape(int w,int h){
    int cut=(int)Math.Round(w*16.0/ArtWidth);
    var path=new GraphicsPath();
    path.AddPolygon(new[]{new Point(cut,0),new Point(w,0),new Point(w,h-cut),
      new Point(w-cut,h),new Point(0,h),new Point(0,cut)});
    return path;
  }

  // Render once, including all lettering at native DPI. The fade reuses this
  // bitmap and never decodes, resizes or repaints the wallpaper per tick.
  static Bitmap Render(int width,int height){
    var result=new Bitmap(width,height,PixelFormat.Format32bppPArgb);
    try{
      using(var g=Graphics.FromImage(result))
      using(var clip=Shape(width,height)){
        g.SetClip(clip);
        g.InterpolationMode=InterpolationMode.HighQualityBicubic;
        g.PixelOffsetMode=PixelOffsetMode.HighQuality;
        using(var stream=Assembly.GetExecutingAssembly().GetManifestResourceStream("Snowbreak.Lyfe.jpg"))
        using(var photo=Image.FromStream(stream)){
          float crop=photo.Width*(height/(float)width);
          g.DrawImage(photo,new Rectangle(0,0,width,height),0,(photo.Height-crop)*.30f,
            photo.Width,crop,GraphicsUnit.Pixel);
        }
        g.ScaleTransform(width/(float)ArtWidth,height/(float)ArtHeight);
        g.SmoothingMode=SmoothingMode.AntiAlias;
        g.TextRenderingHint=TextRenderingHint.AntiAliasGridFit;
        Color ice=Color.FromArgb(242,249,255);
        using(var veil=new LinearGradientBrush(new Rectangle(0,0,ArtWidth,ArtHeight),
              ice,Color.Transparent,LinearGradientMode.Horizontal)){
          veil.InterpolationColors=new ColorBlend{
            Colors=new[]{Color.FromArgb(253,ice),Color.FromArgb(234,ice),Color.FromArgb(159,ice),
              Color.FromArgb(0,ice),Color.FromArgb(0,ice)},
            Positions=new[]{0f,.24f,.42f,.64f,1f}
          };
          g.FillRectangle(veil,0,0,ArtWidth,ArtHeight);
        }
        using(var pane=new SolidBrush(Color.FromArgb(54,Color.White))){
          g.FillPolygon(pane,new[]{new Point(0,0),new Point(355,0),new Point(207,304),new Point(0,304)});
        }
        using(var edge=new Pen(Color.FromArgb(120,Color.White),1)){
          g.DrawLine(edge,368,0,220,ArtHeight);
        }
        using(var blue=new SolidBrush(Color.FromArgb(33,114,180)))
        using(var bright=new SolidBrush(Color.FromArgb(64,181,231)))
        using(var dark=new SolidBrush(Color.FromArgb(24,49,76)))
        using(var muted=new SolidBrush(Color.FromArgb(66,94,124)))
        using(var heading=new Font("Microsoft YaHei UI",49,FontStyle.Bold,GraphicsUnit.Pixel))
        using(var latin=new Font("Segoe UI",13,FontStyle.Bold,GraphicsUnit.Pixel))
        using(var tip=new Font("Microsoft YaHei UI",13,FontStyle.Regular,GraphicsUnit.Pixel))
        using(var format=StringFormat.GenericTypographic){
          g.FillPolygon(blue,new[]{new Point(49,87),new Point(55,75),new Point(61,75),new Point(55,87)});
          g.FillPolygon(bright,new[]{new Point(58,87),new Point(64,75),new Point(70,75),new Point(64,87)});
          float x=79;
          foreach(char letter in "SNOWBREAK"){
            string glyph=letter.ToString();
            g.DrawString(glyph,latin,blue,x,72,format);
            x+=g.MeasureString(glyph,latin,100,format).Width+2.6f;
          }
          if(Launch.Language()=="en"){
            using(var title=new Font("Segoe UI",38,FontStyle.Bold,GraphicsUnit.Pixel))g.DrawString("SnowPet",title,dark,46,103,format);
          }else for(int i=0;i<4;i++)g.DrawString("尘白桌宠"[i].ToString(),heading,dark,46+i*53,99,format);
          g.FillRectangle(blue,50,177,43,2);
          g.FillRectangle(bright,94,177,8,2);
          using(var line=new Pen(Color.FromArgb(83,blue.Color),1))g.DrawLine(line,105,178,252,178);
          using(var pen=new Pen(muted.Color,1.3f)){
            g.DrawArc(pen,51,247,10,10,180,180);
            g.DrawLine(pen,51,252,51,258);
            g.DrawLine(pen,61,252,61,258);
            g.DrawArc(pen,51,253,10,10,0,180);
            g.DrawLine(pen,56,250,56,254);
          }
          g.DrawString(Launch.Language()=="en"?"Click to skip":"点击跳过",tip,muted,69,246,format);
        }
      }
      return result;
    }catch{result.Dispose();throw;}
  }

  Welcome(){
    AutoScaleMode=AutoScaleMode.None;
    FormBorderStyle=FormBorderStyle.None;
    ShowInTaskbar=false;
    StartPosition=FormStartPosition.Manual;
    Cursor=Cursors.Hand;
    Text="尘白桌宠";
    var screen=Screen.PrimaryScreen.WorkingArea;
    double scale=DisplayScale(screen);
    int w=(int)Math.Round(ArtWidth*scale),h=(int)Math.Round(ArtHeight*scale);
    Bounds=new Rectangle(screen.Left+(screen.Width-w)/2,screen.Top+(screen.Height-h)/2,w,h);
    using(var path=Shape(w,h))Region=new Region(path);
    artwork=Render(w,h);
    Opacity=.02;
    timer.Interval=16;
    timer.Tick+=Advance;
  }

  protected override bool ShowWithoutActivation {get{return true;}}
  protected override CreateParams CreateParams {
    get{var p=base.CreateParams;p.ExStyle|=NoActivate|ToolWindow;return p;}
  }
  protected override void WndProc(ref Message m){
    if(m.Msg==0x21){m.Result=(IntPtr)3;return;} // WM_MOUSEACTIVATE → MA_NOACTIVATE
    base.WndProc(ref m);
  }
  protected override void OnPaintBackground(PaintEventArgs e){
    if(artwork!=null)e.Graphics.DrawImageUnscaled(artwork,0,0);
  }
  protected override void OnMouseDown(MouseEventArgs e){Close();}
  protected override void OnShown(EventArgs e){
    base.OnShown(e);
    clock.Start();
    timer.Start();
  }
  static double Alpha(int ms){
    return Math.Max(0,Math.Min(1,Math.Min(ms/(double)FadeIn,(Duration-ms)/(double)FadeOut)));
  }
  void Advance(object sender,EventArgs e){
    int ms=(int)clock.ElapsedMilliseconds;
    if(ms>=Duration){timer.Stop();Close();return;}
    Opacity=Alpha(ms);
    // No animation or continuous polling during the still part of the card.
    timer.Interval=ms>=FadeIn && ms<Duration-FadeOut?Math.Max(16,Duration-FadeOut-ms):16;
  }
  protected override void Dispose(bool disposing){
    if(disposing && !IsDisposed){
      timer.Dispose();
      if(artwork!=null)artwork.Dispose();
    }
    base.Dispose(disposing);
  }
  internal static void ShowOnce(){
    using(var form=new Welcome())Application.Run(form);
  }
}
