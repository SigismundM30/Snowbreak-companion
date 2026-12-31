using System;
using System.Drawing;
using System.Drawing.Drawing2D;
namespace Snowbreak.Live {
  // Procedural test frames only. No game installation or desktop required.
  internal static class PlayScenes {
    static void Box(Graphics g,string c,int x,int y,int w,int h){
      using(var b=new SolidBrush(ColorTranslator.FromHtml("#"+c)))g.FillRectangle(b,x,y,w,h);
    }
    static void Oval(Graphics g,string c,int x,int y,int w,int h){
      using(var b=new SolidBrush(ColorTranslator.FromHtml("#"+c)))g.FillEllipse(b,x,y,w,h);
    }
    static void Car(Graphics g,int x,int y,string c){
      Box(g,"263244",x-55,y-68,110,143);
      foreach(int off in new[]{-62,45}){
        Box(g,"152235",x+off,y-65,17,39);Box(g,"152235",x+off,y+27,17,41);
      }
      Box(g,c,x-51,y-83,102,158);
      Box(g,"152235",x-43,y-46,86,29);Box(g,"8CBACE",x-39,y-44,78,22);
      Box(g,"203149",x-42,y+26,84,23);
      Box(g,"D8F5F9",x-45,y-81,24,11);Box(g,"D8F5F9",x+21,y-81,24,11);
      Box(g,"F55F38",x-46,y+62,20,10);Box(g,"F55F38",x+26,y+62,20,10);
      Box(g,"F3F1E9",x-7,y-83,14,35);Box(g,"F3F1E9",x-7,y-16,14,41);
    }
    static void Road(Graphics g,int i){
      g.Clear(Color.FromArgb(103,173,97));
      Box(g,"344252",235,0,490,540);
      for(int t=-1;t<=8;t++){
        int y=t*90+(i*34)%90;
        Box(g,"F9F5DC",475,y,10,53);
        foreach(int x in new[]{214,725}){
          Box(g,"FAF4D8",x,y,21,45);Box(g,"DC4938",x,y+45,21,45);
        }
        foreach(int x in new[]{57,802}){
          Oval(g,"287348",x,y,72,74);Oval(g,"44A155",x+5,y+2,55,52);
        }
      }
      Car(g,603,144+i*128,"376DE0");Car(g,355,402-i*129,"FCB818");
    }
    static void Sky(Graphics g){
      using(var grad=new LinearGradientBrush(new Rectangle(0,0,960,540),Color.FromArgb(79,165,245),Color.FromArgb(203,238,252),90f))
        g.FillRectangle(grad,0,0,960,540);
      Oval(g,"FFE2A2",790,33,104,104);
      foreach(int x in new[]{40,610}){
        Oval(g,"ECF8FF",x,85,167,48);Oval(g,"ECF8FF",x+35,55,70,70);
      }
      for(int t=0;t<6;t++)Oval(g,"79BDB6",t*190-80,287+t%2*26,240,245);
    }
    static void Platform(Graphics g,int i){
      Sky(g);
      Box(g,"359EC9",0,480,960,65);
      for(int x=10;x<960;x+=82)Box(g,"91DAF7",x,493,45,6);
      foreach(int x in new[]{0,642}){
        Box(g,"854D38",x,349,318,200);Box(g,"BD7951",x,335,318,103);
        Box(g,"30804A",x,331,318,23);Box(g,"86D347",x,315,318,24);
        for(int k=0;k<5;k++)Box(g,"6F432F",x+12+k*65,368+(k%2)*44,28,12);
      }
      int u=new[]{245,480,713}[i],v=i==1?157:314;
      Box(g,"263349",u-29,v-15,26,15);Box(g,"263349",u+14,v-15,24,15);
      Box(g,"263349",u-21,v-50,42,40);
      Box(g,"F49E20",u-27,v-69,54,45);Box(g,"FFDE82",u-15,v-59,30,14);
      Box(g,"263349",u-3,v-143,6,35);Oval(g,"FF8427",u-10,v-153,20,20);
      Box(g,"126574",u-43,v-125,86,61);Box(g,"55DFD1",u-40,v-123,80,54);
      Box(g,"193047",u-27,v-113,61,34);
      Oval(g,"8EF2FB",u-12,v-106,10,20);Oval(g,"8EF2FB",u+15,v-106,10,20);
      Box(g,"126574",u-48,v-(i==1?89:60),18,34);Box(g,"126574",u+32,v-(i==1?89:60),18,34);
    }
    static void Farm(Graphics g,int i){
      Sky(g);
      Box(g,"79B44B",0,267,960,285);
      for(int x=0;x<960;x+=72)Box(g,"F3D494",x,204,19,113);
      Box(g,"DFA96D",0,239,960,19);Box(g,"DFA96D",0,277,960,19);
      Box(g,"805037",66,323,828,183);Box(g,"AE7148",79,333,800,159);
      for(int j=0;j<6;j++){
        int x=123+j*139;
        Oval(g,"674630",x-34,429,80,28);
        if(j>=i*3){
          Box(g,"256134",x,203,10,235);
          for(int h=222;h<414;h+=69){
            Oval(g,"208547",x-49,h-14,54,24);Oval(g,"237247",x+4,h-14,52,23);
            Oval(g,"EE4528",x-34,h,52,52);Oval(g,"FB9672",x-23,h+6,14,9);
          }
        }
      }
    }
    public static Bitmap Sample(int story,int phase,bool captions=false){
      int i=Math.Min(2,Math.Max(0,phase));
      var bmp=new Bitmap(960,540);
      using(var g=Graphics.FromImage(bmp)){
        g.SmoothingMode=SmoothingMode.AntiAlias;
        if(story==0)Road(g,i);else if(story==1)Platform(g,i);else Farm(g,i);
        if(captions&&i>0){
          var words=new[]{new[]{"最后一圈","刷新纪录"},new[]{"存档点已激活","关卡完成"},new[]{"收获成功","制作完成"}};
          using(var f=new Font("Microsoft YaHei UI",34,FontStyle.Bold,GraphicsUnit.Pixel))
          using(var fmt=new StringFormat{Alignment=StringAlignment.Center,LineAlignment=StringAlignment.Center}){
            Box(g,"132946",283,64,394,72);
            g.DrawString(words[story][i-1],f,Brushes.White,new RectangleF(283,64,394,72),fmt);
          }
        }
      }
      return bmp;
    }
  }
}
