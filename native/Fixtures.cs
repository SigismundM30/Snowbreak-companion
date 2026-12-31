using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Drawing.Text;

namespace Snowbreak.Live
{
    // Entirely synthetic sequences for the local preview and regression tests.
    // Drawing is deterministic. The caller owns and disposes each returned frame.
    internal static class Fixtures
    {
        public static Bitmap Make(int scene, int index)
        {
            index = Math.Max(0, Math.Min(3, index));
            if(scene==3)return MatchReader.Sample(index);
            var image = new Bitmap(960, 540, PixelFormat.Format32bppPArgb);
            try
            {
                using (var g = Graphics.FromImage(image))
                {
                    g.SmoothingMode = SmoothingMode.AntiAlias;
                    g.TextRenderingHint = TextRenderingHint.AntiAliasGridFit;
                    g.PixelOffsetMode = PixelOffsetMode.HighQuality;
                    if (scene == 2) Yard(g, index);
                    else Editor(g, scene == 1, index);
                }
                return image;
            }
            catch { image.Dispose(); throw; }
        }

        private static Color C(int rgb, int alpha = 255)
        {
            return Color.FromArgb(alpha, (rgb >> 16) & 255, (rgb >> 8) & 255, rgb & 255);
        }
        private static GraphicsPath RoundPath(float x, float y, float w, float h, float r)
        {
            var path = new GraphicsPath();
            float d = Math.Min(Math.Min(w, h), r * 2);
            path.AddArc(x, y, d, d, 180, 90);
            path.AddArc(x + w - d, y, d, d, 270, 90);
            path.AddArc(x + w - d, y + h - d, d, d, 0, 90);
            path.AddArc(x, y + h - d, d, d, 90, 90);
            path.CloseFigure();
            return path;
        }
        private static void Box(Graphics g, int color, float x, float y, float w, float h, float radius = 0, int alpha = 255)
        {
            using (var brush = new SolidBrush(C(color, alpha)))
            {
                if (radius <= 0) g.FillRectangle(brush, x, y, w, h);
                else using (var path = RoundPath(x, y, w, h, radius)) g.FillPath(brush, path);
            }
        }
        private static void Gradient(Graphics g, int start, int end, float x, float y, float w, float h, bool across = false)
        {
            var rect = new RectangleF(x, y, w, h);
            using (var b = new LinearGradientBrush(rect, C(start), C(end), across ? 0f : 90f))
                g.FillRectangle(b, rect);
        }
        private static void Oval(Graphics g, int color, float cx, float cy, float rx, float ry, int alpha = 255)
        {
            using (var b = new SolidBrush(C(color, alpha))) g.FillEllipse(b, cx-rx, cy-ry, rx*2, ry*2);
        }
        private static void Line(Graphics g, int color, float width, float x, float y, float X, float Y, int alpha = 255)
        {
            using (var p = new Pen(C(color, alpha), width))
            {
                p.StartCap = p.EndCap = LineCap.Round;
                g.DrawLine(p, x, y, X, Y);
            }
        }
        private static void Poly(Graphics g, int color, params float[] xy)
        {
            var points = new PointF[xy.Length/2];
            for (int i=0; i<points.Length; ++i) points[i]=new PointF(xy[i*2], xy[i*2+1]);
            using (var b = new SolidBrush(C(color))) g.FillPolygon(b, points);
        }
        private static void Text(Graphics g, string value, float x, float y, float size, int color, bool bold = false, bool centered = false)
        {
            using (var f = new Font("Microsoft YaHei UI", size, bold ? FontStyle.Bold : FontStyle.Regular, GraphicsUnit.Pixel))
            using (var b = new SolidBrush(C(color)))
            using (var style = new StringFormat(StringFormat.GenericTypographic))
            {
                style.FormatFlags |= StringFormatFlags.NoWrap;
                if (centered) style.Alignment = StringAlignment.Center;
                g.DrawString(value, f, b, new PointF(x,y), style);
            }
        }
        private static void Editor(Graphics g, bool document, int n)
        {
            const int ink=0x253349, faint=0x768294, line=0xd9dfe9;
            int color = document ? 0x316bd2 : 0xc9542d;
            g.Clear(C(0xeff2f6));
            Box(g,0xffffff,0,0,960,90);
            Box(g,color,18,11,25,25,6);
            if (document)
            {
                for(int i=0;i<3;i++) Line(g,0xffffff,2,24,18+5*i,36-i*1.5f,18+5*i);
            }
            else
            {
                Box(g,0xffffff,23,17,15,10,2);
                Line(g,0xffffff,1.5f,30,27,30,30);
                Line(g,0xffffff,1.5f,27,30,34,30);
            }
            Text(g,document?"海岸随笔.docx":"绿道月报.pptx",54,13,14,ink,true);
            Line(g,line,1,191,13,191,33);
            Text(g,"开始",215,13,14,color,true);
            Box(g,color,215,38,28,3,1);
            var names = document ? new[]{"插入","布局","引用","审阅","视图"} : new[]{"插入","设计","切换","动画","放映","视图"};
            for(int i=0;i<names.Length;i++)Text(g,names[i],273+i*57,13,14,ink);
            Box(g,color,764,10,66,27,7);
            Text(g,"分享",797,14,13,0xffffff,true,true);
            Line(g,ink,1.3f,859,23,870,23);
            using(var p=new Pen(C(ink)))g.DrawRectangle(p,895,18,10,10);
            Line(g,ink,1.3f,931,18,941,28);Line(g,ink,1.3f,931,28,941,18);
            Box(g,0xf8f9fc,0,45,960,44);
            // A compact editing toolbar shared by the slide and writing views.
            for(int i=0;i<2;i++)
            {
                float x=25+32*i;
                using(var p=new Pen(C(faint),1.65f))g.DrawArc(p,x-5,62,13,13,195,210);
                Poly(g,faint,x-9,60,x-9,68,x-2,66);
            }
            Box(g,line,81,56,1,22);
            Box(g,line,96,53,139,28,5);Box(g,0xffffff,97,54,137,26,4);
            Text(g,"微软雅黑",106,58,13,ink);
            Poly(g,faint,216,65,224,65,220,69);
            Box(g,line,241,53,48,28,5);Box(g,0xffffff,242,54,46,26,4);
            Text(g,document?"12":"24",251,58,13,ink);Poly(g,faint,275,65,282,65,278,69);
            Text(g,"B",310,56,15,ink,true);Text(g,"I",343,56,15,ink);
            Text(g,"U",371,56,15,ink);Line(g,ink,1,371,76,382,76);
            Text(g,"A",403,56,15,ink);Box(g,0xc94042,403,75,12,3);
            Box(g,line,442,56,1,22);
            for(int i=0;i<3;i++)for(int j=0;j<4;j++)
            {
                int inset=j%2*5;
                float x=463+35*i+i*inset/2f,y=60+j*4;
                Line(g,faint,1.5f,x,y,x+17-inset,y);
            }
            Box(g,line,565,56,1,22);
            for(int i=0;i<3;i++){Oval(g,faint,586,61+6*i,1.6f,1.6f);Line(g,faint,1.5f,592,61+i*6,603,61+i*6);}
            Text(g,document?"段落样式":"版式",630,57,13,ink);
            Text(g,"查找",889,57,13,ink);
            using(var p=new Pen(C(faint),1.6f))g.DrawEllipse(p,862,60,11,11);
            Line(g,faint,1.7f,872,70,877,75);
            Box(g,line,0,89,960,1);
            if(document) Document(g,n);
            else
            {
                Box(g,0xf9fafc,0,90,160,428);
                Box(g,line,159,90,1,428);
                Text(g,"幻灯片",16,102,13,ink,true);
                Text(g,"1",10,161,12,color,true);
                Box(g,color,24,135,123,71,4);
                var st=g.Save();g.TranslateTransform(26,137);g.ScaleTransform(119f/720,67f/405);
                Slide(g,n,true);g.Restore(st);
                Box(g,0xdde2ea,179,106,725,410,2);
                st=g.Save();g.TranslateTransform(181,107);Slide(g,n,false);g.Restore(st);
            }
            Box(g,0xffffff,0,519,960,21);
            Box(g,line,0,518,960,1);
            Text(g,document?"第 1 页，共 1 页":"幻灯片  1 / 1",16,522,11,faint);
            Text(g,"简体中文",153,522,11,faint);
            Text(g,"100%",888,522,11,faint);
            Line(g,line,3,742,529,860,529);
            Line(g,color,3,742,529,819,529);Oval(g,color,819,529,5,5);
        }
        private static void Slide(Graphics g,int n,bool small)
        {
            Box(g,0xffffff,0,0,720,405);
            if(n<1)return;
            Box(g,0x237b70,42,34,6,34,3);
            if(!small) Text(g,"滨河绿道骑行客流",64,28,29,0x1a3742,true);
            else Box(g,0x1a3742,65,42,241,16);
            if(n<2)return;
            var values=new[]{86,114,157,225,183,149};
            if(!small)Text(g,"日均人次",65,88,13,0x647a86);
            for(int i=0;i<=4;i++)
            {
                int y=344-i*48;
                Line(g,0xe0e8ea,1,89,y,675,y);
                if(!small)Text(g,(i*50).ToString(),62,y-9,12,0x738492,false,true);
            }
            for(int i=0;i<values.Length;i++)
            {
                bool selected=n==3&&i==3;
                int x=133+98*i;float h=values[i]*.96f;
                int col=selected?0xf07a37:0x2d9286;
                Box(g,col,x-26,344-h,52,h,5);
                Box(g,col,x-26,334,52,10);
                if(!small)
                {
                    Text(g,values[i].ToString(),x,317-h,selected?18:15,selected?0xcb5017:0x28434c,true,true);
                    Text(g,(i+1)+" 月",x,354,14,0x4e6270,false,true);
                }
            }
        }
        private static void Document(Graphics g,int n)
        {
            Box(g,0xf9fafb,0,90,157,428);Box(g,0xdce1e8,156,90,1,428);
            Text(g,"文档导航",17,108,14,0x334155,true);
            Box(g,0xe6eefc,10,146,136,30,4);
            Text(g,"第 1 页",26,152,13,0x316bd2);
            Box(g,0xdce1e8,220,110,655,408,3);
            Box(g,0xffffff,222,109,650,409);
            for(int i=0;i<4;i++)
            {
                int x=261+182*i;
                Box(g,0xdde2e9,x,96,1,6);
            }
            Box(g,0xe5eaf1,946,93,8,416,4);Box(g,0xbfc8d6,946,95,8,161,4);
            if(n==0){Box(g,0x354158,281,150,2,27);return;}
            Text(g,"潮池观察手记",279,142,n>1?29:20,0x233146,n>1);
            const int ink=0x364356;
            Text(g,"清晨退潮后，海边的礁石之间留下了大大小小的水洼。",281,200,17,ink);
            Text(g,"几只小螃蟹躲在石缝中，海藻随着细小的波纹摆动。",281,230,17,ink);
            Text(g,"沿着木栈道继续向北，浅滩上出现了成群的水鸟。",281,278,17,ink);
            Text(g,"我们在岸边停下脚步，记录它们停留的位置。",281,308,17,ink);
            if(n>2)
            {
                var items=new[]{"潮池水温与盐度","礁石附近的贝类","浅滩水鸟的种类"};
                for(int i=0;i<items.Length;i++)
                {
                    Oval(g,0x2d65a9,293,375+36*i,4,4);
                    Text(g,items[i],311,361+36*i,17,ink);
                }
            }
        }
        private static void Yard(Graphics g,int n)
        {
            Gradient(g,0x5d7cb5,0xffba8a,0,0,960,390);
            Oval(g,0xffcf93,351,154,112,112,34);
            Oval(g,0xffd397,351,154,89,89,83);
            Oval(g,0xffe0a7,351,154,68,68);
            Box(g,0xffdeb9,76,110,206,5,2,137);
            Box(g,0xffdeb9,127,124,177,3,1,120);
            Box(g,0xffdeb9,323,158,203,3,1,190);
            Box(g,0xffdeb9,542,83,176,4,2,135);
            Poly(g,0xb37b85,0,228,104,150,163,192,249,169,319,225,442,131,462,138,515,192,623,133,689,186,759,158,887,209,960,155,960,372,0,372);
            Poly(g,0x83617b,0,186,96,225,185,202,314,267,450,208,508,242,560,223,702,287,807,182,960,242,960,382,0,382);
            // Distant gantries and the long cable over the cargo bay.
            for(int i=0;i<5;i++)
            {
                int x=35+i*224;
                int y=143+(i%3)*39;
                Box(g,0x655674,x,y,9,204);
                Box(g,0x655674,x+38,y,9,204);
                Box(g,0x655674,x-13,y,72,9);
                for(int j=0;j<5;j++)
                {
                    Line(g,0x655674,4,x+5,y+4+j*40,x+39,y+40+j*40);
                    Line(g,0x655674,4,x+39,y+4+j*40,x+5,y+40+j*40);
                }
                Box(g,0xff9b56,x-6,y-7,6,6,2);
            }
            using(var cable=new Pen(C(0x655674),3))
            {
                g.DrawBezier(cable,0,85,256,218,641,127,960,45);
                g.DrawBezier(cable,0,94,280,254,740,97,960,65);
            }
            for(int i=0;i<20;i++)
            {
                int x=i*51-6,y=290-(i*37)%58;
                Box(g,0x4c496a,x,y,58,112);
                for(int j=0;j<3;j++)Box(g,0xd29072,x+11+j*12,y+9,7,5,1,120);
            }
            // Weathered suspension pylons on either side.
            for(int i=0;i<2;i++)
            {
                int x=i==0? -30:898;
                Box(g,0x262d4e,x,0,88,418);
                Box(g,0x374365,x+18,0,43,418);
                for(int j=0;j<4;j++)
                {
                    Box(g,0x202945,x-14,38+j*96,110,19,4);
                    Box(g,0x57d7e2,x+27,44+j*96,25,5,2);
                }
            }
            Box(g,0x323953,0,352,960,88);
            for(int i=0;i<14;i++)
            {
                int x=i*77-15;
                Box(g,0x252e4a,x,335,6,58);
                Box(g,0x394766,x+2,365,72,28,4);
                Box(g,0x212c49,x+16,376,43,9,4);
                Box(g,0xe6b263,x+24,378,28,3,1);
            }
            Box(g,0x232d4c,0,336,960,6);
            Box(g,0xffc294,0,336,960,2);
            Gradient(g,0x788597,0x3c4b67,0,399,960,76);
            for(int i=-3;i<13;i++)
            {
                float x=90*i;
                Line(g,0x3f506a,2,x,399,x+(x-480)*.31f,477);
            }
            Line(g,0xa9acb2,2,0,407,960,407);
            Line(g,0x303e60,2,0,450,960,450);
            Box(g,0x19253f,0,472,960,68);
            for(int i=0;i<8;i++)
            {
                int x=i*128-10;
                Box(g,0x2b3853,x,484,122,46,6);
                Box(g,0x192540,x+8,494,107,25,4);
                if(i%2==0)for(int j=0;j<4;j++)
                    Poly(g,0xf6ad55,x+12+j*23,516,x+22+j*23,497,x+38+j*23,497,x+28+j*23,516);
                else Box(g,0x39b9cf,x+24,504,76,5,2);
            }
            // Abstract HUD, no labels describing the events.
            Box(g,0x15253f,20,19,188,45,14,221);
            Poly(g,0x5ce6d9,35,42,45,30,55,42,45,54);
            for(int i=0;i<5;i++)Box(g,0x65e0d5,66+i*25,33,21,14,4);
            Oval(g,0x15253f,923,38,20,20,224);
            Box(g,0xfaf7ea,917,30,4,16,2);Box(g,0xfaf7ea,925,30,4,16,2);
            if(n<3) Oval(g,0x182640,735,438,125,15,n==2?62:103);
            if(n==0)
            {
                Robot(g,737,309,0,false);
                Barrel(g,143,239,-29);
            }
            else if(n==1)
            {
                Robot(g,742,307,5,false);
                Barrel(g,584,291,36);
                Spark(g,651,284,43,13,0xffbd48);
                Spark(g,651,284,28,10,0xfffbe1);
            }
            else if(n==2)
            {
                Robot(g,792,275,31,false);
                Blast(g,602,312);
            }
            else
            {
                Oval(g,0x1c253b,715,433,205,21,145);
                Robot(g,758,349,90,true);
                for(int i=0;i<8;i++)
                {
                    float x=563-6*i+14*(float)Math.Sin(i*1.5);
                    Oval(g,0x333853,x,383-26*i,24+i*4,24+i*3,175-i*20);
                }
                Poly(g,0x552939,476,436,472,407,496,395,521,406,548,385,561,419,593,416,596,436);
                Poly(g,0xb63535,480,433,476,411,497,402,523,415,546,394,551,425,579,422,589,433);
                Line(g,0xe36845,5,483,425,515,430);
                Poly(g,0xff8c30,515,420,516,397,531,379,528,399,544,382,541,416);
                Poly(g,0xffed9b,519,419,527,396,530,410,535,403,536,418);
                for(int i=0;i<8;i++)Oval(g,0xffbc6d,512+(i*23)%59,385-(i*17)%85,2,3);
                for(int i=0;i<7;i++)Poly(g,0x632d3a,392+i*41,441,397+i*41,431-i%3*4,405+i*41,438);
            }
        }

        private static void Barrel(Graphics g,float x,float y,float angle)
        {
            Oval(g,0x15223b,x,437,74,11,62);
            for(int i=0;i<6;i++)
            {
                float yy=y-50+i*16;
                Line(g,i%2==0?0xffe6b5:0xff6538,7-i*.6f,x-239+i*17,yy-16,x-28,yy+7,202-i*13);
            }
            var state=g.Save();
            g.TranslateTransform(x,y);g.RotateTransform(angle);
            Box(g,0x59223a,-53,-67,106,136,11);
            Gradient(g,0x9d1529,0xf54a34,-48,-63,96,124,true);
            Box(g,0xdd2c2d,-34,-60,62,120);
            Box(g,0xff8050,33,-59,10,119,4);
            Box(g,0xffdfad,-48,-31,96,63);
            Box(g,0xffedce,-30,-31,70,63);
            for(int i=0;i<4;i++)
            {
                int yy=new[]{-67,-38,30,60}[i];
                Box(g,0x68203a,-55,yy,110,10,4);
                Box(g,0xfc5540,-53,yy,106,6,3);
                Box(g,0xff9c63,18,yy,29,4,2);
            }
            // Raised steel lid, filler cap and a flammable goods diamond.
            Oval(g,0x262a38,0,-64,55,13);
            Oval(g,0x9ca8ad,0,-65,50,10);
            Oval(g,0x454757,24,-67,11,5);
            Oval(g,0xc4c9bd,24,-69,8,3);
            Poly(g,0x242b3d,0,-28,28,0,0,28,-28,0);
            Poly(g,0xf9ac38,0,-24,24,0,0,24,-24,0);
            Poly(g,0x36253b,0,-18,10,-3,13,-7,12,7,7,12,-5,13,-11,6,-9,-5,-5,-1);
            Poly(g,0xfdd05e,0,-4,6,8,1,12,-6,9);
            Box(g,0x373749,-54,-39,108,8,3);
            Box(g,0x373749,-54,31,108,8,3);
            Box(g,0x34364a,-54,63,108,8,4);
            Line(g,0xc6c9ba,2,-52,-37,48,-37);
            g.Restore(state);
        }
        private static void Robot(Graphics g,float x,float y,float angle,bool down)
        {
            var s=g.Save();g.TranslateTransform(x,y);g.RotateTransform(angle);
            const int edge=0x182a46, shadow=0x527695, shell=0xe3f1f0, light=0x48ecda;
            Line(g,edge,7,24,-76,38,-127);Oval(g,edge,39,-129,10,10);
            Oval(g,down?0x8c4853:0xffc145,39,-129,6,6);
            for(int k=-1;k<=1;k+=2)
            {
                float ax=54*k;
                Line(g,edge,28,ax,-15,ax*1.37f,35);
                Line(g,shadow,13,ax,-15,ax*1.37f,35);
                Oval(g,edge,ax,-15,26,25);Oval(g,0x7494ae,ax,-15,20,19);
                Oval(g,0xedb14d,ax,-15,11,12);
                Box(g,edge,ax*1.34f-18,14,36,52,12);
                Box(g,0x8ba8bc,ax*1.34f-13,19,26,32,8);
                Line(g,shell,3,ax*1.34f-9,26,ax*1.34f+8,26);
                float leg=k*28;
                Box(g,edge,leg-15,40,31,70,10);
                Oval(g,shadow,leg,69,20,19);Oval(g,edge,leg,69,10,10);
                Box(g,edge,leg-19,82,39,43,9);Box(g,shell,leg-14,87,29,26,5);
                Box(g,edge,leg-26,105,50,24,6);Box(g,shadow,leg-20,110,38,9,3);
            }
            Box(g,edge,-51,-45,102,107,19);
            Box(g,shadow,-45,-36,90,86,13);
            Box(g,shell,-44,-34,88,70,13);
            Poly(g,0x9bbbc7,-45,7,-27,28,28,28,44,7,44,37,-45,37);
            Oval(g,edge,0,-1,24,24);
            Oval(g,down?0x475a75:light,0,-1,16,16);
            Oval(g,edge,0,-1,8,8);
            Box(g,edge,-57,-110,114,75,23);
            Box(g,shell,-51,-104,102,63,19);
            Box(g,0x9cb6c9,-44,-87,88,45,14);
            Box(g,edge,-48,-93,89,43,15);
            Box(g,0x2b465d,-41,-87,76,10,4);
            for(int i=0;i<2;i++)
            {
                float cx=-25+i*37;
                if(down){Line(g,0xf48556,4,cx-6,-79,cx+6,-66);Line(g,0xf48556,4,cx+6,-79,cx-6,-66);}
                else{Box(g,light,cx-5,-81,10,20,5);Oval(g,0xeefffe,cx-1,-77,2,2);}
            }
            Box(g,edge,47,-90,15,36,6);Box(g,0xfbb554,51,-84,6,23,3);
            g.Restore(s);
        }
        private static void Spark(Graphics g,float x,float y,float r,int count,int col)
        {
            var points=new PointF[count*2];
            for(int i=0;i<points.Length;i++)
            {
                double a=i*Math.PI/count;
                double dist=i%2==0?r*(.77+.21*Math.Sin(i*4.7)):r*.33;
                points[i]=new PointF(x+(float)(Math.Cos(a)*dist),y+(float)(Math.Sin(a)*dist));
            }
            using(var b=new SolidBrush(C(col)))g.FillPolygon(b,points);
        }
        private static void Blast(Graphics g,int x,int y)
        {
            Oval(g,0xff8e31,x,y,257,226,58);
            Oval(g,0xffbb3f,x,y,206,201,68);
            for(int i=0;i<13;i++)
            {
                double a=2*Math.PI*i/13;
                float dx=(float)(Math.Cos(a)*(129+14*Math.Sin(3*i)));
                float dy=(float)(Math.Sin(a)*116);
                float r=46+i%4*7;
                Oval(g,0x5e4055,x+dx,y+dy-16,r,r);
                Oval(g,0x9f4d43,x+dx*.93f,y+dy-12,r-3,r-2);
                Line(g,0xffbc53,5,x+dx,y+dy,x+dx*1.8f,y+dy*1.7f);
                Oval(g,0xffdb7d,x+dx*1.93f,y+dy*1.8f,4,4);
            }
            Spark(g,x,y,257,19,0xf44b1d);
            Oval(g,0xff691c,x,y,132,109);
            for(int i=0;i<9;i++)
            {
                double a=2*Math.PI*i/9;
                Oval(g,0xff9c1c,x+(float)Math.Cos(a)*94,y+(float)Math.Sin(a)*73,45,47);
            }
            Spark(g,x,y,202,15,0xffc832);
            Oval(g,0xffde40,x,y,82,83);
            Spark(g,x,y,139,12,0xfff1a2);
            Oval(g,0xffffdc,x,y,55,54);
            for(int i=0;i<13;i++)
            {
                float xx=x-260+(i*89)%503,yy=y-215+(i*47)%313;
                if(Math.Abs(xx-x)<110&&Math.Abs(yy-y)<135)continue;
                Poly(g,0x542840,xx,yy,xx+15,yy-9,xx+20,yy+8,xx+3,yy+6);
                Line(g,0xe45b3a,4,xx+3,yy+2,xx+15,yy);
            }
        }
    }
}

