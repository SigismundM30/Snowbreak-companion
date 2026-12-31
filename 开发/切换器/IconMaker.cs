using System;
using System.IO;
using System.Windows;
using System.Windows.Media;
using System.Windows.Media.Imaging;

static class IconMaker {
  static byte[] Draw(int n) {
    var v=new DrawingVisual();
    using(var c=v.RenderOpen()){
      c.PushTransform(new ScaleTransform(n/128.0,n/128.0));
      c.DrawRoundedRectangle(new LinearGradientBrush(Color.FromRgb(63,184,250),Color.FromRgb(37,90,224),61),null,new Rect(4,4,120,120),31,31);
      Pen pen=new Pen(Brushes.White,n<=24?9:7);
      pen.StartLineCap=pen.EndLineCap=PenLineCap.Round;
      pen.LineJoin=PenLineJoin.Round;
      for(int i=0;i<6;i++){
        c.PushTransform(new RotateTransform(i*60,64,64));
        c.DrawLine(pen,new Point(64,64),new Point(64,19));
        c.DrawLine(pen,new Point(52,29),new Point(64,41));
        c.DrawLine(pen,new Point(76,29),new Point(64,41));
        c.Pop();
      }
      c.DrawEllipse(Brushes.White,null,new Point(64,64),13,13);
      c.DrawEllipse(new SolidColorBrush(Color.FromRgb(47,124,241)),null,new Point(64,64),6,6);
      c.Pop();
    }
    var img=new RenderTargetBitmap(n,n,96,96,PixelFormats.Pbgra32);
    img.Render(v);
    var png=new PngBitmapEncoder();
    png.Frames.Add(BitmapFrame.Create(img));
    using(var b=new MemoryStream()){png.Save(b);return b.ToArray();}
  }
  [STAThread] public static void Main() {
    int[] dims={16,24,32,48,64,96,128,256};
    var data=Array.ConvertAll(dims,Draw);
    using(var w=new BinaryWriter(File.Create("Picker.ico"))){
      w.Write((short)0); w.Write((short)1); w.Write((short)dims.Length);
      int pos=6+16*dims.Length;
      for(int i=0;i<dims.Length;i++) {
        w.Write((byte)dims[i]);w.Write((byte)dims[i]);w.Write((short)0);
        w.Write((short)1);w.Write((short)32);w.Write(data[i].Length);w.Write(pos);pos+=data[i].Length;
      }
      foreach(var bytes in data)w.Write(bytes);
    }
  }
}