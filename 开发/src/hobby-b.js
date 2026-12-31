// 按双肩中点定位。道具和掌心共享同一组轨迹，转场由绘制角色的父层处理。
const {PI,sin,cos,min,max,abs}=Math, tau=2*PI;
const ink='#473558',plum='#643259',metal='#293856',teal='#255165';
const mix=(a,b,p)=>a+(b-a)*p;
function ease(a,b,t){
  const p=max(0,min(1,(t-a)/(b-a)));
  return p*p*(3-2*p);
}
const hold=(t,a,b,c,d)=>ease(a,b,t)*(1-ease(c,d,t));
const pulse=(t,center,width)=>1-ease(0,width,abs(t-center));
function at(c,x,y,r,paint,sx=1,sy=1){
  c.save();c.translate(x,y);c.rotate(r);c.scale(sx,sy);
  c.lineJoin='round';c.lineCap='round';paint();c.restore();
}
function tint(c,y,h,a,b){
  const g=c.createLinearGradient(0,y,0,y+h);
  g.addColorStop(0,a);g.addColorStop(1,b);return g;
}
function finish(c,fill,line,w){
  if(fill){c.fillStyle=fill;c.fill()}
  if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke()}
}
function oval(c,x,y,rx,ry,fill,line=null,w=1.45,r=0){
  c.beginPath();c.ellipse(x,y,rx,ry,r,0,tau);finish(c,fill,line,w);
}
function box(c,x,y,w,h,r,fill,edge=ink,line=1.45){
  c.beginPath();c.roundRect(x,y,w,h,r);finish(c,fill,edge,line);
}
// 复用固定轮廓。逐帧改变形状的线条直接在画布上画，不缓存坐标序列。
const outlines=new Map();
function outline(d){
  let p=outlines.get(d);
  if(!p){
    p=new Path2D(d);
    // 三组待机共用轮廓。缓存满时淘汰最早一条，避免后来的角色每帧重建。
    if(outlines.size>=160)outlines.delete(outlines.keys().next().value);
    outlines.set(d,p);
  }
  return p;
}
function path(c,d,fill,line=ink,w=1.45){
  const p=outline(d);
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke(p)}
}
function stroke(c,color,w,...v){
  c.beginPath();c.moveTo(v[0],v[1]);
  for(let i=2;i<v.length;i+=2)c.lineTo(v[i],v[i+1]);
  finish(c,null,color,w);
}
function gleam(c,x,y,s,col='#fff9cc'){
  if(s<.1)return;
  at(c,x,y,0,()=>path(c,'M0 -5Q.6 -.7 4 0Q.5 .6 0 5Q-.6 .6 -4 0Q-.5 -.7 0 -5',col,null),s,s);
}
function bead(c,x,y,r,fill,edge=ink){
  oval(c,x,y,r,r,fill,edge,1.15);
  oval(c,x-r*.28,y-r*.35,r*.33,r*.21,'#ffffffdf',null,1,-.5);
}
function pose(k,hands,back,front,sway,shift,drop,nod,smile=false,look=0,extras){
  return {hands,back,front,sway:k*sway,shift:k*shift,drop:k*drop,nod:k*nod,smile:k>.6&&smile,look:k*look,...extras};
}
const speak=t=>(.35+.21*sin(16.1*t))*(.78+.22*cos(t*4.9));

// 瑟瑞斯先按下录音键，凑近说话，再停下来听回放。
function record(t,k){
  const up=hold(t,1.5,2.4,5.2,6.2),listen=hold(t,6.8,7.6,8.8,9.6);
  const press=pulse(t,1.25,.57)+pulse(t,6.45,.57);
  const active=t>1.24&&t<6.46;
  const x=-1-10*listen,y=20-8*up-9*listen+.6*sin(t*3),r=-.12+.14*up-.4*listen;
  const point=(a,b)=>[x+a*cos(r)-b*sin(r),y+a*sin(r)+b*cos(r)];
  // 指尖按下靠右的录音键，掌根始终留在机身右侧。
  const key=point(7.5,4);
  return pose(k,[point(-10,6),[mix(26,key[0],press),mix(24+sin(t*3),key[1],press)]],
    c=>at(c,x,y,r,()=>{
      path(c,'M3 16C9 26 -3 27 -4 21C-4 18 0 17 3 16',null,metal,1.6);
      box(c,-7,-22,14,10,4,tint(c,-22,9,'#fff','#87adcf'),metal);
      for(let i=-4;i<=4;i+=2)stroke(c,metal,1,i,-19,i,-16);
      box(c,-10,-16,20,35,4,tint(c,-16,34,'#f4fcff','#65b4c7'),metal,1.8);
      box(c,-7.3,-13,14.6,11,2,'#162d49',metal,1);
      for(let i=-2;i<=2;i++){
        const h=active||listen>.5?1.5+5*abs(sin(i*2+t*9)):1;
        stroke(c,'#77fff2',1.5,i*2.4,-7-h*.5,i*2.4,-7+h*.5);
      }
      bead(c,3,4.3,4.1-.8*press,active?'#fe4657':'#ff9576',metal);
      for(let n=0;n<2;n++)stroke(c,'#396386',1.4,-4,12+3*n,4,12+3*n);
      stroke(c,'#ffffffcf',1.5,-8,-10,-8,1);
    }),
    c=>at(c,x,y,r,()=>{
      if(active||listen>.1){
        const p=t*1.7%1;
        c.globalAlpha*=sin(PI*p)*max(+active,listen);
        c.beginPath();c.arc(6,-13,6+8*p,-1,.6);finish(c,null,'#76e6ef',2.1);
      }
    }),-.032*listen+.009*sin(t*2),-up-listen,up*.6,.55*up+.28*listen,t>7.9&&t<8.55,-.45*listen,
    {chew:up*speak(t)});
}

function bowl(t,k){
  const u=(t+.3)%4.6,tip=hold(u,.75,1.4,1.8,2.5);
  const feed=hold(u,1.3,2.5,2.9,4.15),s=sin(t*1.7);
  const x=39-3*tip,y=17-11*tip;
  function fish(c){
    const wave=sin(t*9),mouth=sin(t*14);
    at(c,mix(-8+4*s,8,feed),mix(29+2*cos(t*2),21,feed),-.4*feed+.11*s,()=>{
      at(c,-6,0,wave*.36,()=>{
        path(c,'M1 0Q-6 -6 -10 -5Q-6 -1 -10 5Q-5 6 1 0Z','#fc7742','#8e3740',1.15);
        stroke(c,'#ffe990',1,-2,0,-7,-2);
      });
      path(c,'M-6 -2Q-5 -8 1 -6L4 -2','#feab42','#8e3740',1);
      oval(c,0,0,8,5.8,tint(c,-5,10,'#ff7836','#ffe17f'),'#913542',1.35);
      oval(c,-1,2,3,1.6,'#fff2ce',null,1,.3+wave*.25);
      bead(c,4,-1.1,1.55,ink,ink);
      oval(c,7.5,1,.9,1.2+.35*mouth,'#913542');
    });
  }
  return pose(k,[[-29,26.5+.8*s],[x,y]],
    c=>at(c,-2,0,0,()=>{
      const glass=outline('M-19 11Q-39 31 -19 48Q0 55 19 48Q39 31 19 11Z');
      c.fillStyle='#e7fcfff4';c.fill(glass);c.save();c.clip(glass);
      c.fillStyle=tint(c,15,35,'#9df6f3','#3d98da');c.fillRect(-30,17,60,36);
      oval(c,0,17,26,3,'#bffeff');
      for(let i=0;i<4;i++)oval(c,-15+i*3,38,2,6+i%2*4,'#23958b',teal,1,.3*i-.4+.13*s);
      for(let i=0;i<8;i++)oval(c,-24+i*7,47+1.6*cos(i),4.8,3.6,i%2?'#baa7bf':'#ffd3a7',teal,.9);
      for(let i=0;i<3;i++){
        const q=(t*.48+i/3)%1;
        oval(c,18+sin(i+t*4),41-21*q,1.5,1.5,'#d6fdff6e','#fff',.85);
      }
      fish(c);c.restore();
      c.lineWidth=1.8;c.strokeStyle=teal;c.stroke(glass);
      oval(c,0,11,21,3.2,'#afe5fb',teal);
      oval(c,0,10.4,17,1.4,'#558cae');
      path(c,'M-20 19Q-26 28 -22 37',null,'#ffffffbc',2.7);
      oval(c,20,37,1.6,3,'#ffffffba',null,1,.4);
      at(c,x+1,y,-.3-1.39*tip,()=>{
        box(c,-5,-10,10,19,2,'#ffc358','#8b4237');
        box(c,-5,-12,10,4,1.5,'#ef6b4b','#8b4237');
        stroke(c,'#fff3bd',2,-3,-5,-3,4);
      });
    }),
    c=>{
      for(let i=0;i<3;i++){
        const p=(u-1.3-.17*i)/1.16;
        if(p>=0&&p<1)bead(c,mix(23,13+i*.9,p),8+11*p*p,1.4,'#fbad37','#8c4a1d');
      }
    },.025*tip,1.3*tip,.7*feed,.38+.46*feed,u>2.65&&u<3.3,.61*tip+.28*feed-.32*(1-tip)*(1-feed));
}

// 恩雅把绒兔揽进怀里，随摇晃的节奏轻拍背部。
function cuddle(t,k){
  const hug=hold(t,1,2,6.8,8),wave=sin(t*2.7),rock=wave*hug;
  const x=4*rock,y=22-4*hug+cos(t*5.4)*.7,r=rock*.16;
  const pat=hug*max(0,sin(t*5.4))**2;
  const local=(a,b)=>[x+a*cos(r)-b*sin(r),y+a*sin(r)+b*cos(r)];
  return pose(k,[local(-16,6),local(16+3*pat,7.4-5*pat)],
    c=>at(c,x,y,r,()=>{
      for(const s of [-1,1]){
        at(c,s*8,-13,s*(.26+.06*sin(t*2.7-.6)),()=>{
          oval(c,0,-8,5.8,12,'#ffe0c0','#754662',1.7);
          oval(c,0,-9,2.6,7.6,'#f3a8ac');
          oval(c,-2,-15,1.25,2,'#fff6d5');
        });
        oval(c,13*s,8,6,9,'#efbfac','#754662',1.45,-s*.55);
      }
      oval(c,0,11,14,15,tint(c,-5,30,'#ffecce','#ecb295'),'#754662',1.7);
      oval(c,0,14,8,9,'#fff4df');
      for(const s of [-1,1]){
        oval(c,10*s,21,7,6,'#ffe0bc','#754662',1.5,s*.45);
        oval(c,10*s,21,3,2.5,'#f4b19c');
      }
      oval(c,0,-5,17,13.5,tint(c,-17,23,'#fff7dc','#ffd3ad'),'#754662',1.8);
      for(const s of [-1,1]){
        const ex=s*6.6;
        if(hug>.84)path(c,'M'+(ex-2.4)+' -5q2.4 2.4 4.8 0',null,plum,1.6);
        else bead(c,ex,-5,1.65,'#60384b',plum);
        oval(c,s*10,-2.6,3,1.7,'#f3a8a1');
      }
      oval(c,0,-.7,5,3.6,'#fff6de');
      oval(c,0,-2,1.8,1.15,plum);
      path(c,'M-2 0q.6 1.5 2 .3Q1.4 1.5 2 0',null,plum,.8);
      for(let i=0;i<3;i++)stroke(c,'#b37e75',.8,9+i*1.8,-13+i*1.5,8+i*1.8,-11+i*1.5);
    }),
    c=>at(c,x,y,r,()=>{
      for(const s of [-1,1])oval(c,s*4,9.3,4.4,3.4,'#e792bf',plum,1.1,.3*s);
      bead(c,0,9.3,2.4,'#ffcb83',plum);
    }),.037*rock,1.4*rock,hug*.9,.3+.55*hug,t>3.6&&t<4.55||t>6.2&&t<6.7,.25*rock);
}

function wisteria(t,k){
  const tying=hold(t,1.1,3.25,5.2,6.9),present=hold(t,6.45,7.35,8.2,9);
  const x=-1+present,y=21-4*present+sin(t*2)*.8;
  const bx=mix(37,x+11,tying),by=mix(19,y+5,tying);
  function cluster(c,x,y,i){
    at(c,x,y,sin(t*2.5+i)*.14,()=>{
      stroke(c,'#437568',1.1,0,-2,0,17);
      for(let j=0;j<5;j++){
        const s=j%2?-1:1;
        oval(c,s*(3-.35*j),2+j*3,3.5-j*.32,4-j*.32,
          j%2?'#b98be7':'#d9bafb','#593f86',1,-s*.52);
        oval(c,s*(3-.35*j)-.8,1+j*3,.9,1.25,'#fff8ff');
      }
      oval(c,0,17,1.7,2.3,'#9667cb','#60468a',1);
    });
  }
  return pose(k,[[x-21,y+4],t<4.7?[bx,by]:[mix(x+21,x+11,tying),mix(y+4,y+5,tying)]],
    c=>at(c,x,y,0,()=>{
      oval(c,0,0,22,15,null,'#355862',4);
      oval(c,0,0,22,15,null,'#7ec589',1.75);
      for(let j=0;j<14;j++){
        const a=j*tau/14,xx=22*cos(a),yy=15*sin(a);
        oval(c,xx,yy,6.5,3.5,j%2?'#90d598':'#56aa96','#346565',1.25,a+.72);
        stroke(c,'#d4ffc5',.8,xx,yy,xx+3*cos(a+.72),yy+3*sin(a+.72));
      }
      cluster(c,-16,9,0);cluster(c,-6,14,1);cluster(c,16,9,3);
      if(t>=3.25)cluster(c,6,14,2);
      else {
        stroke(c,'#437568',1.8,bx-x,by-y,bx-x-5*tying,by-y+9);
        cluster(c,bx-x-5*tying,by-y+9,2);
      }
    }),
    c=>at(c,x+5,y+11,0,()=>{
      const a=ease(3.15,4.5,t);
      if(!a)return;
      c.globalAlpha*=a;
      path(c,'M-1 1L-6 11L-2 9L0 11L1 2L5 11L9 9L4 0Z','#f5c0e8','#744273',1.2);
      for(const s of [-1,1])oval(c,s*4,0,4.8,3.3,'#ffc7df','#744273',1.2,s*.46);
      bead(c,0,0,2.55,'#ffe58e');
    }),.026*(1-tying),1.5*(1-tying),tying,.23+.65*tying,t>7.2&&t<7.85,.5-tying*.55);
}

// 芙提雅扶住拉柄，两次踮脚，指针跟着限位板移动。
function measure(t,k){
  const rise=hold(t,1.3,2.0,2.8,3.6)+hold(t,4,4.9,6.5,7.5);
  const pull=hold(t,.5,1.1,7.8,8.5),check=hold(t,5,5.45,7.1,7.7);
  const tilt=.016*check,shift=.7+rise,drop=-1.97*rise;
  // 两套衣装在肩上约 132 格处触及发带，鞋底落在肩下约 92 格。
  const h=-145+11.3*pull+drop+tilt*26;
  const y=10+10*pull-3*rise;
  return pose(k,[[-11-4*rise,22-3*rise],[41,y]],
    c=>{
      // 标尺不随躯干前倾。把拉绳的末端转换到标尺坐标，握柄仍跟手。
      const a=tilt*k*k,s=k*k*shift,d=k*k*drop;
      c.save();c.translate(0,44);c.rotate(-a);c.translate(-s,-44-d);
      oval(c,70,91,18,3,'#322e6140');
      box(c,56,84,29,8,3,'#517daf',metal);
      box(c,65,-149,11,234,2,tint(c,-149,234,'#fff29d','#ffad47'),metal,1.8);
      stroke(c,'#fffcde',1.4,67,-146,67,80);
      for(let i=0;i<46;i++){
        const yy=79-5*i;
        stroke(c,'#904c34',i%4?.95:1.7,i%4?72:69,yy,75,yy);
      }
      box(c,63,h-4,15,10,2,'#4d99d1',metal);
      box(c,23,h-1.5,48,4,1.7,'#ffd882',metal);
      path(c,'M46 0L58 -2L67 -20L72 -20L67 4L45 6Z','#719fc4',metal);
      box(c,55,-10,27,19,4,'#fff1cc',metal);
      oval(c,68,1,9,6,'#def2fe',metal);
      stroke(c,'#f55530',1.8,68,4,64+9*rise,-3);
      stroke(c,metal,2.8,52,5,s+43*cos(a)-(y-45)*sin(a),44+d+43*sin(a)+(y-45)*cos(a));
      gleam(c,60,h-4,1.1*pulse(t,5.15,.55));
      c.restore();
      box(c,36,y-3,15,6,3,'#ff9450',metal);
    },
    c=>at(c,41,y,0,()=>oval(c,-3,0,2.2,3.1,'#f89645',metal,1.2)),
    tilt,shift,drop,.12+.6*check,t>5.7&&t<6.45,.9*pull,{ground:true,upright:true});
}

// 芙提雅喜欢的 AD 钙奶。吸管顶端抬到两套衣装共用的唇点 (-2,-25.6)。
function milk(t,k){
  const lift=hold(t,.86,2.12,3.76,4.42)+hold(t,4.52,5.28,6.92,8.19);
  const sip=hold(t,2.1,2.3,3.54,3.76)+hold(t,5.27,5.49,6.71,6.92);
  const swallow=pulse(t,4.34,.42)+pulse(t,7.69,.39);
  const slurp=sin(12*t)*sip,x=2-2*lift,y=22-10*lift;
  const w=1-.047*slurp;
  return pose(k,[[x-10*w,y+5],[x+10*w,y+3]],
    c=>at(c,x,y,0,()=>{
      const tube=[4,-18,4,-32,-2,-37.6];
      stroke(c,teal,4.1,...tube);stroke(c,'#efffd1',2.2,...tube);
      for(let j=0;j<3;j++)stroke(c,'#62b48d',1,3,-30+2*j,5,-31+2*j);
      at(c,0,0,0,()=>{
        path(c,'M-7 -17H7V-13C7 -8 13 -10 11 -1Q9 5 11 13Q12 19 7 19H-7Q-12 19 -11 13Q-9 5 -11 -1C-13 -10 -7 -8 -7 -13Z',
          tint(c,-12,32,'#ffffff','#c1e5e6'),teal,1.65);
        box(c,-9,-20,18,5,2,'#76ca69',teal,1.45);
        stroke(c,'#e9ffbb',1.4,-6,-18,5,-18);
        path(c,'M-11 -5Q-4 -8 11 -5L10 10Q0 8 -10 12Z','#61c680',teal,1.13);
        path(c,'M-10 5Q-2 12 10 5L10 10L-10 12Z','#c8f477',null);
        stroke(c,'#fffceb',1.8,-7,4,-4,-3,-1,4);
        stroke(c,'#fffceb',1.55,-6,2,-2,2);
        path(c,'M2 4V-3Q10 -3 6 3L2 4Z',null,'#fffceb',1.8);
        oval(c,-5,15,2.6,1.3,'#fff');
      },w,1);
    }),
    c=>{
      if(swallow>.05)gleam(c,19,-13,swallow*1.6,'#fff2a0');
    },-.021*lift+.013*swallow,-.78*lift,-1.2*lift+.92*swallow+.28*slurp,
    .49*(1-lift)+.3*swallow,sip>.72||swallow>.46,.16*(1-lift),{chew:.26*sip+.075*slurp});
}

function berry(c,x,y,r=0,size=1){
  at(c,x,y,r,()=>{
    path(c,'M0 -4C-6 -7 -8 1 -1 6Q0 7 1 6C8 1 6 -7 0 -4Z',
      tint(c,-5,11,'#ff878a','#e53158'),'#9b3150',1.15);
    path(c,'M0 -4L-4 -7L-3 -4L-5 -2L-1 -3L1 -1L2 -3L5 -4L2 -5L2 -7Z',
      '#add76d','#397558',.9);
    for(const [a,b] of [[-3,0],[1,0],[0,3]])oval(c,a,b,.7,.95,'#fff3ae');
  },size,size);
}
// 琴诺想坐在同一侧吃甜食。左边一份留给自己，递出草莓更多的一份。
function cake(t,k){
  const offer=hold(t,2.73,4.12,6.6,8.17),shy=pulse(t,4.82,.9);
  const glance=hold(t,.78,1.55,2.48,3.29);
  const x=22+12*offer,y=23-5*offer+.54*sin(3*t);
  const lx=-22+3*offer,ly=24+2*shy-5*glance;
  return pose(k,[[lx-2,ly+3],[x+2,y+3]],
    c=>{
      function slice(px,py,extra){
        at(c,px,py,0,()=>{
          oval(c,0,0,17,4.6,'#cfddfe','#635070',1.4);
          oval(c,0,-1,15.5,3,'#fff5ee',null);
          box(c,-12,-15,24,14,2,'#ffc887','#914358',1.3);
          box(c,-12,-11,24,5,.5,'#fff3ce',null);
          for(let i=-1;i<=1;i++)oval(c,i*8,-8.5,2.6,2.1,'#ff7381');
          path(c,'M-13 -14Q-14 -20 -7 -18Q-4 -22 0 -18Q5 -21 7 -17Q14 -18 13 -14Q9 -12 6 -14H-13Z',
            '#fffce8','#8c4864',1.2);
          berry(c,extra?-4:0,-21,-.18,.91);
          if(extra)berry(c,5,-20,.52,.75);
          else stroke(c,'#914358',1.5,-9,-14,10,-14);
        },extra?1+.1*offer:1,extra?1+.09*offer:1);
      }
      slice(lx,ly,false);slice(x,y,true);
    },c=>gleam(c,x+11,y-23,1.65*pulse(t,4.18,.68)),
    .033*offer-.055*shy,1.44*offer-1.88*shy,1.65*shy,.57*glance+.85*shy,
    t>5.18&&t<5.89,.7*offer-.8*glance-.97*shy,{chew:speak(t)*pulse(t,4.05,.67)});
}

function call(t,k){
  const ring=hold(t,3.11,3.42,3.87,4.38),up=hold(t,1.9,3.1,7.4,8.85);
  const listen=hold(t,3.25,4.6,6.6,7.5),wiggle=ring*sin(45*t);
  const r=up*(1.28+.08*sin(t*3.4))+.065*wiggle;
  const dial=pulse(t,1.2,.49);
  const hx=8+34*up+3*dial,hy=18-29*up**4+3*sin(up*PI)+9*dial+.57*sin(4*t);
  const x=34*up+8-7.5*cos(r)-2*sin(r),y=hy-7.5*sin(r)+2*cos(r)-9*dial;
  return pose(k,[[-26,27],[hx,hy]],
    c=>at(c,0,0,0,()=>{
      const p=new Path2D();p.moveTo(-18,23);
      for(let j=0;j<=78;j++){
        const s=j/78;
        p.lineTo(mix(-18,x+15*cos(r),s)+sin(55*s)*1.8,
          mix(23,y+15*sin(r),s)+(17+20*up)*sin(PI*s)+cos(55*s)*1.8);
      }
      c.strokeStyle='#50305b';c.lineWidth=1.65;c.stroke(p);
      at(c,0,29,0,()=>{
        path(c,'M-17 -10Q-17 -14 -14 -14L-11 -10H11L14 -14Q17 -14 17 -10L23 7Q24 12 18 12H-18Q-24 12 -23 7Z',tint(c,-13,25,'#fff3de','#e6aa98'),plum,1.8);
        box(c,-21,8,42,5,2.4,'#9f506f',plum,1.25);
        oval(c,0,0,10,9,'#774675',plum);
        for(let j=0;j<9;j++)oval(c,7*cos(j*.67),6*sin(j*.67),1.5,1.35,'#ffeac1');
        bead(c,0,0,3,'#ffb25b',plum);
        bead(c,12,0,2.6,dial>.5?'#aff9aa':'#fe7385',plum);
      });
      if(ring>.05)for(const s of [-1,1])at(c,-3+s*20,9,.02,()=>{
        c.globalAlpha*=ring;
        for(let j=0;j<2;j++){
          const x=s*(3+j*4);
          c.beginPath();c.moveTo(x,-6);c.quadraticCurveTo(x+s*(4+wiggle),-1,x,4);
          finish(c,null,'#fa9c40',1.9);
        }
      });
      at(c,x,y,r,()=>{
        path(c,'M-17 0Q-11 -12 15 -3L15 3Q0 -2 -15 5Z','#754b79',plum,1.65);
        stroke(c,'#f6c4eb',1.3,-10,-3,-3,-4,6,-3);
        for(const s of [-1,1]){
          box(c,s*15-5,-2,10,10,3,'#70436b',plum);
          box(c,s*15-6,4,12,4,2,'#f2bb73',plum,1);
        }
      });
    }),
    c=>gleam(c,4,21,1.05*pulse(t,5.9,.5)),
    .041*listen,1.8*listen,.7*listen*(1+sin(4*t)),listen*(.55+.37*sin(t*4)),t>5.55&&t<6.15,.53*up,
    {chew:up*(1-listen)*speak(t),outer:[false,true]});
}

function kebe(t,k){
  const fly=hold(t,1.2,3.4,5.3,7.65);
  const up=sin(fly*PI),bob=sin(t*4);
  const x=53*fly-26,y=11-18*up+1.1*bob,r=.21*sin(fly*2*PI)+.04*bob;
  const blink=pulse(t,4.64,.24);
  return pose(k,[[-26,26+1.1*bob-4*up],[27,26-4*up+1.1*bob]],
    c=>at(c,x,25-2*up,0,()=>{
      if(up<.42)oval(c,0,.2,9-3*up,2.2,'#2b38584a');
    }),
    c=>at(c,x,y,r,()=>{
      for(const s of [-1,1]){
        at(c,12*s,0,-s*(.36+.42*up),()=>{
          path(c,'M-2 4L-4 -3L0 -16L5 -4L4 2Z','#484567',metal);
          path(c,'M0 -11L2 -3L-1 -4Z','#7ce9ff',null);
          box(c,-4,1,8,7,3,'#e7ba72',metal,1.4);
          c.beginPath();c.moveTo(-2,8);c.quadraticCurveTo(-3,12,0,12+7*up+bob);
          c.quadraticCurveTo(3,12,2,8);c.closePath();finish(c,'#87fafa',teal,.65);
        });
      }
      oval(c,0,1,13.5,11,tint(c,-11,19,'#fdfffd','#adaed5'),metal,1.8);
      box(c,-11,-5,22,12.5,5.5,'#1b2148',metal,1.35);
      for(const s of [-1,1])oval(c,4.6*s,1,1.68,3.2-2.7*blink,'#80fff4');
      path(c,'M-4 -8L0 -13L4 -8L0 -5Z','#fec05c',metal,1.1);
      stroke(c,'#ffecac',1.1,-1,-9,0,-10);
      bead(c,0,10,2.45,'#6ccdfd',metal);
      if(up>.12)for(let i=0;i<4;i++){
        const p=(i*.25+t*1.33)%1;
        gleam(c,(t<4.3?-1:1)*(15+16*p),11+6*sin(p*4),.9*up*(1-p),'#91f9ff');
      }
    }),.034*(2*fly-1),1.8*(2*fly-1),-.75*up,.48*(1-up),t>4.45&&t<4.9,2*fly-1);
}

function lotus(t,k){
  const open=ease(.5,3.7,t),inspect=hold(t,2.5,4.2,6.25,8.3);
  const lx=20-23*inspect+2.1*sin(t*2),ly=5+6*inspect+1.2*cos(2.6*t);
  const x=-9,y=22+1.2*sin(t*1.8);
  function bloom(c){
    at(c,x,y,0,()=>{
      oval(c,0,4,21,6,'#4fa884','#28525e',1.6);
      stroke(c,'#9bebaa',1,-17,3,-1,5,12,2);
      for(let j=-2;j<=2;j++)at(c,0,1,j*(.2+.37*open),()=>{
        path(c,'M0 0Q-11 -6 0 -22Q12 -7 0 0Z',
          tint(c,-22,21,'#f874a1','#fff3df'),'#9c436a',1.1);
        stroke(c,'#ffe1e6',1,0,-4,0,-13);
      });
      oval(c,0,-5.6,5.5,3.7,'#ffd855','#b56b42',1);
      for(const s of [-1,1])at(c,0,2,s*(.34+.9*open),()=>{
        path(c,'M0 0Q-9 -5 0 -17Q9 -9 0 0Z',tint(c,-17,16,'#f67892','#ffefea'),'#99406d',1.2);
        oval(c,-2,-9,1.1,3,'#fff2fc',null,1,.3);
      });
      bead(c,13,4,2.1,'#83e8ed',teal);
    });
  }
  return pose(k,[[-20,y+5],[lx+17,ly+14]],
    c=>{
      bloom(c);
      stroke(c,metal,7,lx+8,ly+7,lx+24,ly+20);
      stroke(c,'#e8a64e',4.3,lx+8,ly+7,lx+24,ly+20);
    },
    c=>at(c,0,0,0,()=>{
      // 放大镜内重新绘制放大的花瓣，光斑随镜片偏转。
      const radius=12.3;
      c.save();
      c.beginPath();c.arc(lx,ly,radius,0,tau);c.clip();
      c.fillStyle='#c6e8ef';c.fill();
      c.translate(lx,ly);c.scale(1.55,1.55);c.translate(-lx,-ly);bloom(c);
      c.restore();
      oval(c,lx,ly,radius,radius,'#9deaf04a',metal,3.7);
      oval(c,lx,ly,radius,radius,null,'#ffda88',1.5);
      c.beginPath();c.moveTo(lx-9,ly);c.quadraticCurveTo(lx-8,ly-7,lx-2,ly-8);
      finish(c,null,'#fff',1.85);
      gleam(c,lx+8,ly-10,pulse(t,5,.6));
    }),-.034*inspect,-1.65*inspect,1.5*inspect,.4+.58*inspect,t>7.75&&t<8.4,mix(-.1,-.65,inspect));
}

// 每段朱砂笔迹依次记录控制点、落点和笔压。把当前曲线在笔尖处截开。
const vermilion=[
  [-11,3,-11,3,0],[-6,.6,4,2,2.28],[1,6,-9,8,1.67],
  [-14,6,-9,5,1.51],[-3,3,-4,15,2.7],[-7,20,-11,13,2.25],
  [-7,10,2,10,1.64],[7,13,-3,20,2.37],[-13,17,-9,23,1.66],
  [-5,26,3,21,2.38],[7,24,-5,28,1.86],[-13,31,-9,34,2.29],
  [-5,36,-2,29,1.45],[-1,33,3,35,2.25]
];
function charm(t,k){
  const q=(vermilion.length-1)*ease(.85,5.6,t),j=min(vermilion.length-2,Math.floor(q));
  const p=q-j,from=vermilion[j],to=vermilion[j+1];
  const cx=mix(from[2],to[0],p),cy=mix(from[3],to[1],p);
  const x=mix(cx,mix(to[0],to[2],p),p),y=mix(cy,mix(to[1],to[3],p),p);
  const lift=ease(5.97,6.84,t),stamp=ease(5.62,6.01,t);
  const show=hold(t,6.47,7.14,7.71,8.35),tilt=.056*show;
  const bx=mix(x,20-1.7*show,lift),by=mix(y,15+4*show,lift);
  const hx=bx+21,hy=max(18.5,by-7.5);
  return pose(k,[[-4-17*cos(tilt)-24*sin(tilt),-3*show-17*sin(tilt)+24*cos(tilt)],[hx,hy]],
    c=>{
      at(c,-4,-3*show,tilt,()=>{
        box(c,-15,-7,30,52,2,tint(c,-7,52,'#ffe094','#ffbd53'),'#8b453b',1.5);
        box(c,-12,-4,24,45,1,null,'#da673c',.9);
        for(const n of [-6,44]){
          box(c,-18,n-2,36,5,2.3,'#9d3937','#70403f',1.2);
          for(const s of [-1,1])box(c,s*17-1.7,n-2.5,3.4,6,1,'#ffe076','#754348',1);
        }
        for(let m=0;m<=j;m++){
          const a=vermilion[m],b=vermilion[m+1];
          c.beginPath();c.moveTo(a[2]+4,a[3]);
          if(m===j)c.quadraticCurveTo(cx+4,cy,x+4,y);
          else c.quadraticCurveTo(b[0]+4,b[1],b[2]+4,b[3]);
          finish(c,null,'#be2c29',b[4]);
        }
        if(stamp>0)at(c,7,35,.15,()=>{
          box(c,-3,-3,6,6,.6,null,'#b92624',1.3);
          stroke(c,'#b92624',1.2,-1,-1,1,-1,1,1,-1,1);
        },stamp,stamp);
        if(show>0){
          gleam(c,-12,4,1.35*pulse(t,7.21,.53));
          gleam(c,8,34,1.18*pulse(t,7.6,.48));
        }
      });
      at(c,bx,by,Math.atan2(hy-by,hx-bx),()=>{
        stroke(c,plum,5,8,0,33,0);stroke(c,'#993c39',3.1,8,0,33,0);
        path(c,'M0 0Q5 -5 11 -2V2Q5 4 0 0Z','#333053',ink,1.05);
        stroke(c,'#e03131',2,0,0,3,-.5);
        for(const p of [10,14,30])box(c,p,-2.4,2.1,4.8,.65,'#ffcf66','#82402f',.85);
        gleam(c,12,0,1.1*pulse(t,6.8,.45));
      });
    },null,.025*sin(t*2),1.2*cos(t*2),.8*(1-lift),.28+.63*(1-lift),t>6.85&&t<7.65,.18*sin(q));
}

function shards(t,k){
  const gather=hold(t,.8,3.4,6.3,8.3),flash=hold(t,3.05,3.6,6.45,7.05);
  const y=16+1.6*sin(t*2.6),r=t*.22;
  const arm=40-14*gather;
  return pose(k,[[-arm,17+7*gather+2*cos(t*3)],[arm,17+7*gather-2*cos(t*3)]],
    c=>at(c,0,y,0,()=>{
      if(flash>0){
        c.save();c.globalAlpha*=flash;
        oval(c,0,0,18,18,tint(c,-18,36,'#e1ffed','#4aa9b2'),teal,1.5);
        c.clip();
        at(c,2.3*sin(t*3),1.8*cos(t*3),-.16,()=>{
          path(c,'M-22 8Q-9 -8 1 -5Q12 0 23 -8L23 4Q7 14 -20 15Z','#d4fff94d',null);
          path(c,'M-16 0Q-14 -12 -2 -15M10 10Q7 13 0 14',null,'#f5fffabf',1.41);
        });
        const x=-28+(t-3.4)*23;
        stroke(c,'#eafff9cd',6,x-13,20,x+13,-20);
        stroke(c,'#eafff9b8',2,x-21,20,x+5,-20);
        c.restore();
      }
      // 十八枚镜爻各自沿弧线归位，合成一面浮空镜。
      for(let i=0;i<18;i++){
        const a=i*tau/18+r+sin(i*4.8)*(1-gather)*.09;
        const dist=21+(1-gather)*(14+9*cos(t*2.5+i*2.3));
        at(c,cos(a)*dist,sin(a)*(dist-(1-gather)*8),a+(1-gather)*sin(t*4+i)*.9,()=>{
          path(c,'M-4 -2.8L1 -4L4 0L1 4L-4 2.8Z',i%3?'#e8983c':'#e6433b','#763438',1.28);
          path(c,'M-2 -2L2 0L-2 2Z','#fff59b',null);
        });
      }
      if(flash>0)oval(c,0,0,17,17,null,'#fff9bc',1.45*flash);
    }),
    c=>{for(let i=0;i<3;i++)gleam(c,17*cos(i*2+r),y+17*sin(i*2+r),1.35*flash*pulse(t,4.1+i*.7,.46))},
    .025*sin(t*2),sin(t*2),-1.6*gather,.3+.3*gather,t>5.45&&t<5.96,.25*cos(t*2));
}

// 冥河水母布偶的四片膜随举起、挤压和松手的动作摆动。
function jelly(t,k){
  const up=hold(t,.6,2.1,6.6,8.7);
  const squeeze=pulse(t,3.35,.79)+pulse(t,5.3,.95);
  const x=1.7*sin(1.8*t),y=20-9*up+2*squeeze;
  const width=1-.14*squeeze;
  return pose(k,[[x-20*width,y+9],[x+20*width,y+9]],
    c=>at(c,x,y,.04*sin(t*1.6),()=>{
      for(let i=0;i<4;i++){
        const a=t*3.1+i*.92;
        const ox=(i-1.5)*8;
        const length=29+7*cos(i*5.1)+6*up;
        const ribbon=new Path2D();
        for(const s of [-1,1])for(let j=0;j<=12;j++){
          const p=s===-1?j/12:1-j/12;
          const w=(3.9-2*p)*(.88+.19*sin(10*p+a));
          const px=ox+5*p*sin(7*p-a)+s*w,py=9+p*length;
          if(j===0&&s<0)ribbon.moveTo(px,py);else ribbon.lineTo(px,py);
        }
        ribbon.closePath();
        c.fillStyle=tint(c,10,length,i%2?'#433052':'#69233f','#e34a62');
        c.strokeStyle='#321e42';c.lineWidth=1.4;c.fill(ribbon);c.stroke(ribbon);
      }
      oval(c,0,2,22,18,tint(c,-17,35,'#763357','#261c39'),'#341c39',1.9);
      for(let i=-2;i<=2;i++)oval(c,8*i,11-abs(i)*.75,5.8,4.8,'#b83657','#381734',1.2);
      path(c,'M-22 4C-22 -22 22 -22 22 4Q15 10 0 8Q-15 10 -22 4Z',tint(c,-16,23,'#ee6685','#892749'),'#381734',1.5);
      path(c,'M-9 -12Q-17 -9 -17 0M3 -14Q14 -11 14 5',null,'#ff9da9b8',1.55);
      oval(c,-6,-8,5,2.2,'#ffc3cfb9',null,1,-.3);
      for(const s of [-1,1]){
        if(squeeze>.6)path(c,'M'+(6*s-2)+' 2q2 -2.4 4 0',null,'#321a37',1.5);
        else bead(c,6*s,1,1.8,'#301a34','#301a34');
        oval(c,10*s,4,2.3,1.25,'#ff8ea4');
      }
      for(let i=-3;i<=3;i++)stroke(c,'#f38c9a',.7,i*3-1,12,i*3+1,13);
    },width,1+.07*squeeze),
    c=>{for(const s of [-1,1])gleam(c,x+s*24,y-5,1.1*squeeze,'#ffe9ad')},
    -.025*sin(t*1.8),x,.75*squeeze,.22+.46*up,t>4.89&&t<5.65,-.16*up);
}

function mosasaur(t,k){
  const swim=hold(t,.6,2,7.6,9);
  const x=4.5*sin(t*1.9)*swim,y=14+1.4*cos(t*2);
  const r=.22*sin(t*2.4-.4)*swim;
  const jaw=pulse(t,3.4,.58)+pulse(t,6.66,.73);
  const point=(a,b)=>[x+cos(r)*a-sin(r)*b,y+sin(r)*a+cos(r)*b];
  function flipper(c,tail,far){
    at(c,tail?-14:9,4,(far?.25:-.35)+.38*cos(t*4.8+(tail?1.6:0)+(far?PI:0)),()=>{
      path(c,'M-3 -1Q-8 7 -7 15Q0 15 4 1Z',far?'#397ca2':'#679ec7',metal,1.3);
      stroke(c,'#a6e0eb',1,-2,4,-5,11);
    },tail?.74:1,tail?.8:1);
  }
  return pose(k,[point(-17,8),point(19,8)],
    c=>at(c,x,y,r,()=>{
      flipper(c,false,true);flipper(c,true,true);
      at(c,-22,0,.43*sin(t*5-.8)*swim,()=>{
        path(c,'M4 -5Q-7 -3 -14 -1Q-22 -8 -26 -9L-23 1Q-26 7 -27 12Q-21 10 -14 4Q-4 6 4 5Z','#4786ac',metal,1.5);
        stroke(c,'#b7e9e9',1,-18,3,-23,8);
      });
      at(c,16,0,jaw*.44,()=>{
        path(c,'M-2 0L20 0Q23 5 9 7L-3 7Z','#b0e5de',metal,1.45);
        if(jaw>.08)path(c,'M5 1L7 -2L9 1L12 -2L14 1L16 -2L18 1Z','#fffbd1',metal,.8);
      });
      path(c,'M-24 -5Q-10 -13 4 -9L14 -10Q20 -9 23 -7L36 -5Q41 -4 38 0L19 1Q16 9 -1 9Q-14 8 -24 5Z',tint(c,-10,19,'#27547c','#6dc7c1'),metal,1.6);
      path(c,'M-22 3Q-4 9 18 1Q13 10 -3 8Q-17 7 -22 5Z','#d2f2e3',null);
      bead(c,18,-5,2.6,'#ffd654',metal);
      oval(c,18.6,-5,.74,1.5,metal);oval(c,34,-3,.84,.64,metal);
      for(let i=0;i<6;i++)stroke(c,'#194970',1.85,-16+5*i,-6-2*sin(i*.6),-13+5*i,-2-1.2*cos(i));
      stroke(c,'#85cfe7',1.15,5,-7,13,-8,16,-8);
      flipper(c,true,false);flipper(c,false,false);
    }),
    c=>at(c,x,y,r,()=>{
      for(let j=0;j<3;j++){
        const p=(j/3+t*.68)%1;
        if(swim<.2)continue;
        c.save();c.globalAlpha*=sin(p*PI)*swim;
        oval(c,39+7*p+sin(j+t*4),-3-16*p,1.4+p,1.4+p,'#e1fdff9e','#4c97c5',.95);c.restore();
      }
    }),.038*sin(t*2.4)*swim,x*.34,.8*cos(t*2),.55+.28*cos(t*2),t>7.5&&t<8.1,.64*swim);
}

// 瑟瑞斯的纸签标出优先级。接入移动硬盘、备份、确认后再拔掉。
function memory(t,k){
  const plug=hold(t,.85,2.4,7.2,8.35),progress=ease(2.45,6.4,t);
  const press=hold(t,2.48,3.1,6.25,7),lift=hold(t,7.8,8.6,9,9.55);
  const x=30-16*plug,y=20-6*lift+.7*sin(2*t)*(1-plug);
  const move=progress*PI*8,light=plug*progress;
  return pose(k,[[-25,27],[x+9+5*press,y+1+5*press]],
    c=>{
      // 储存器的检视窗下能看见盘片和摆动的读写臂。
      box(c,-26,1,39,37,5,tint(c,1,34,'#daf8fe','#5686ab'),metal,1.8);
      box(c,-23,4,33,21,4,'#1b3450',metal,1.3);
      at(c,-11,14.5,move,()=>{
        oval(c,0,0,9,9,tint(c,-9,18,'#c1ffe7','#59a2d0'),metal,1.25);
        for(const s of [-1,1])path(c,'M0 0 L'+s*3+' '+s*8+'q'+s*4+' '+(-s)+' '+s*5+' '+(-s*5)+'Z','#eefbffdb',null);
        oval(c,0,0,6.4,6.4,null,'#447798',.7);
        bead(c,0,0,2.45,'#ffdc81',metal);
      });
      at(c,-2,8,.09+.65*press*sin(t*6),()=>{
        stroke(c,metal,4,0,0,-4,9);
        stroke(c,'#edfaff',2.2,0,0,-4,9);
        bead(c,0,0,1.8,'#7299ca',metal);
      });
      at(c,-19,4,-.16,()=>{
        path(c,'M-4 -6H9V2L6 5H-4Z','#ffdc76','#824b39',1);
        path(c,'M6 5V2H9','#fff0ae','#824b39',.8);
        stroke(c,'#d7834b',1,-1,-1,4,-1);
        stroke(c,'#d7834b',1,-1,1,2,1);
        box(c,0,-8,5,4,.7,'#ff8793','#874257',.9);
      });
      box(c,-18,28,27,6,2,'#152f4b',metal,1.2);
      for(let i=0;i<6;i++)box(c,-16.6+i*4.1,29.2,3.1,3.6,.65,progress>(i+.2)/6?'#67ffe8':'#4b7089',null);
      box(c,7,12,7,16,2,'#354063',metal);
      bead(c,6,7,2.15,progress===1?'#8ff4a1':plug>.9?'#ffbd61':'#d3deeb',metal);
      at(c,x,y,-.18*lift,()=>{
        box(c,-9,-3.8,7,7.6,.5,'#b5cede',metal,1);
        for(const d of [-1,1])stroke(c,'#815022',1.2,-8,1.5*d,-5,1.5*d);
        box(c,-3,-6.5,15,13,2.5,tint(c,-6.5,13,'#fff9de','#ffbd53'),metal,1.35);
        stroke(c,'#fffce8',1.2,0,-4,9,-4);
        oval(c,4.5,0,4,2.6,'#ef7043','#974654',.85);
        path(c,'M7 0L10 -2.4V2.4Z','#e87746','#974654',.85);
        oval(c,2.8,-.35,.7,.7,metal);
      });
    },
    c=>{
      gleam(c,7,6,pulse(t,6.7,.58)*1.6*light);
    },.027*(1-plug)+.01*sin(t*2),1.1*(1-plug),.65*plug,.42+.54*plug,t>6.52&&t<7.1,.72-.87*plug);
}

// 翼板的前缘贴着鞋尖。波峰沿板滑行，左右手反向压低维持平衡。
function surf(t,k){
  const ride=hold(t,.6,1.65,7.95,9.44);
  const roll=sin(2.27*t-.4)*ride,bump=ride*pulse(t,5.46,.67);
  const sway=.043*roll,shift=1.92*roll,drop=1.55*ride*cos(t*4.54)-.4*bump;
  const wing=hold(t,.45,1.65,8.5,9.55);
  // Feet and board share a single arc. Bring the board's waterline to
  // floor level before the first wave, then settle back onto both shoes.
  const deckLift=ease(.10,.95,k)*(8.9+ride*.42*sin(4.54*t-.5)+1.1*bump);
  const reach=30+5*ride;
  return pose(k,[[-reach,20+5.8*roll-3.5*bump],[reach,20-5.8*roll-3.5*bump]],
    c=>at(c,0,85.2-.75*drop,-.8*sway,()=>{
      oval(c,0,5,56,5.5,'#80daf387');
      // 外翻翼和尾端蓝色推进器。
      for(const s of [-1,1])at(c,s*25,0,s*(.54-.55*wing),()=>{
        path(c,'M0 2Q16 0 24 -7L19 -11L-2 -4Z','#62c9e5',teal,1.55);
        stroke(c,'#fbfff1',1.6,5,-3,18,-8);
      },s,1);
      if(ride>.02)at(c,-35,0,0,()=>{
        c.globalAlpha*=ride;
        path(c,'M0 0L-22 -5L-18 -1L-34 -1L-15 3L-21 6L0 5Z','#8df6ff','#3eb4e3',1);
        stroke(c,'#f1ffff',2,-19,1.3,-2,2);
      },.9+.1*sin(t*27),1);
      path(c,'M-39 -2Q-6 1 30 -2Q44 -3 52 -11Q49 1 36 4Q12 9 -39 5Z',tint(c,-4,9,'#f5f7f6','#77c5e6'),metal,1.8);
      path(c,'M-34 1L-3 2L-8 5H-30Z','#287bc4',null);
      path(c,'M9 2L35 -1L27 4L7 5Z','#ff915c',metal,1);
      box(c,-39,-2,8,8,2,'#4e6ca2',metal);
      stroke(c,'#afffff',2.2,-37,0,-37,4);
    }),
    c=>at(c,0,87-.75*drop,-sway,()=>{
      c.globalAlpha*=ride;
      for(let j=0;j<3;j++){
        const p=(t*1.24+j/3)%1;
        at(c,40-83*p,6+.9*sin(j+t*4),.03,()=>{
          c.globalAlpha*=sin(PI*p);
          path(c,'M-18 1Q-9 -8 -4 -6Q-8 -5 -6 -3Q-1 -8 9 -4L16 -2Q6 4 -18 1Z','#cbfcff','#489eca',1.1);
          stroke(c,'#fff',1.5,-9,-4,-7,-5);
        });
      }
      for(let i=0;i<12;i++){
        const p=(t*(.8+i%3*.3)+i*.41)%1,s=i%3===1?1:-1;
        const x=s*(30+28*p),y=3-(10+5*(i%4)+12*bump)*4*p*(1-p);
        oval(c,x,y,.2+1.65*sin(PI*p),.3+2.4*sin(PI*p),'#d5fcff','#55b0da',.78,s*(.6+1.7*p));
      }
    }),sway,shift,drop,.18+.62*bump,t>2.4&&t<3.25||t>6.22&&t<7.01,.68*ride,{ground:true,deckLift});
}

// 恩雅给小朋友翻开立体书，纸树林、太阳和一只扑翅的小鸟随书页立起来。
function story(t,k){
  const open=hold(t,.45,2.13,7.42,8.87),pop=hold(t,1.25,2.86,6.93,7.97);
  const fly=hold(t,2.88,4.65,5.83,7.07),flap=sin(t*15);
  const x=22+5*open,y=26.5+.8*sin(t*2.2)-3*pop;
  return pose(k,[[-x,y+1.3],[x,y+1.3]],
    c=>at(c,0,y,0,()=>{
      for(const s of [-1,1])at(c,0,0,0,()=>{
        path(c,'M0 9Q10 3 30 6V-7Q11 -10 0 -4Z','#957ae3',ink,1.75);
        path(c,'M0 6Q11 1 29 3L27 -8Q11 -12 0 -8Z','#f4c795','#805065',1.2);
        path(c,'M0 3Q10 -2 28 0L25 -11Q8 -15 0 -9Z','#fff6d6','#885973',1.2);
        for(let i=0;i<2;i++)stroke(c,'#c5977b',.95,6,-5-i*2,17,-7-i*2);
      },s*(.78+.22*open),1);
      if(pop>.01)at(c,0,-3,0,()=>{
        const sun=sin(t*.9);
        at(c,9,-18-6*pop+sun,t*.36,()=>{
          for(let i=0;i<8;i++)at(c,0,0,i*PI/4,()=>stroke(c,'#f7813b',1.9,0,9,0,11));
          bead(c,0,0,7,tint(c,-7,14,'#fffab9','#ffc746'),'#b35e35');
        });
        path(c,'M-24 0Q-24 -13 -16 -11Q-12 -23 -2 -11Q4 -13 8 -9Q17 -19 23 -4L23 1Z','#71caba','#325879',1.5);
        path(c,'M-24 0Q-13 -9 0 -3Q17 -9 23 -2V1H-24Z','#b0e28d','#426356',1);
        for(const s of [-1,1])at(c,s*19,-1,0,()=>{
          stroke(c,'#834845',3,0,0,0,-10);
          path(c,'M0 -25L-7 -13H-4L-8 -6H8L4 -13H7Z','#49b998','#315868',1.3);
          stroke(c,'#a1ffba',1.4,-3,-14,0,-20);
        },1,s===1?.67:1);
      },.78+.22*pop,pop);
    }),
    c=>at(c,0,y,0,()=>{
      if(pop>.02)at(c,-10+24*fly,-10-10*pop-10*sin(fly*PI)+.85*flap,-.16*cos(PI*fly),()=>{
        path(c,'M-1 1L-12 -4L-9 2L-12 5L0 5','#579aea',metal,1.25);
        oval(c,0,0,7.7,6.8,'#8cdfff',metal,1.35);
        oval(c,2,3,4.5,2.9,'#fff5dd');
        path(c,'M7 -1L12 1L7 3Z','#ffb341','#a04c41',1);
        at(c,-1,1,.45+.95*flap,()=>oval(c,-4,0,5.5,3.6,'#6099eb',metal,1.08));
        bead(c,3,-1.35,1.3,metal);
      },pop,pop);
      // 合上时书脊抬起，立体纸片先折回书中。
      if(open<1)at(c,0,2,0,()=>{
        path(c,'M-23 0V-17Q-8 -22 0 -16Q12 -22 23 -17V0Q8 -3 0 2Q-11 -3 -23 0Z',tint(c,-19,21,'#e6c6ff','#9a74cb'),ink,1.6);
        stroke(c,ink,1.5,0,-16,0,1);
        for(const s of [-1,1])gleam(c,11*s,-9,1.31);
      },1,1-open);
      path(c,'M-2 4L-3 14L0 12L3 14L2 4Z','#ed6385',plum,1.05);
    }),.029*(2*fly-1),1.25*(2*fly-1),.92*(1-fly),.65-.5*fly,t>5.1&&t<5.75,.72*(2*fly-1),
    {chew:open*speak(t)});
}

// 恩雅在猫咖。小猫凑过来，两次屏息后举起手帕，喷嚏过后又忍不住偷看。
function catCafe(t,k){
  const near=hold(t,.55,2.65,6.42,8.95),breath=hold(t,1.8,3.22,5.55,6.6);
  const sneeze=pulse(t,3.58,.35)+pulse(t,5.2,.4),peek=pulse(t,7.52,1.07);
  const x=-62+11*near,y=53-1.2*near+.47*sin(3*t);
  const hx=14-3.5*breath,hy=24-10*breath-1.8*sneeze;
  return pose(k,[[-hx,hy],[hx,hy]],
    c=>{
      at(c,-56,76,0,()=>{
        oval(c,0,5.5,23,3,'#50365144');
        box(c,-24,-1,48,6,3,'#bc795b','#7c4853',1.35);
        oval(c,0,-1,23,3,'#f7cc8d','#955557',1.2);
        for(const s of [-1,1])oval(c,17*s,-1,2,1.6,'#f499ad');
      });
      at(c,x,y,-.09*near+.17*sneeze,()=>{
        at(c,-6,16,-.3+.45*sin(3*t),()=>{
          const tail='M-4 0 Q-23 3 -22 -13 Q-21 -21 -16 -20';
          path(c,tail,null,plum,7.8);path(c,tail,null,'#efa05a',5);
        });
        oval(c,0,12,12,13,'#ffc476',plum);
        oval(c,0,14,8,9,'#fff4db',null);
        path(c,'M-13 -4L-13 -16L-4 -10Q0 -11 4 -10L14 -16L13 -3C22 15 -22 15 -13 -4Z',
          tint(c,-12,22,'#ffb970','#fff6de'),plum,1.5);
        for(const s of [-1,1]){
          stroke(c,'#c77242',2.3,3*s,-9,2*s,-6);
          if(sneeze>.12)stroke(c,plum,1.4,7*s,-3,4*s,-1,7*s,0);
          else bead(c,6*s,-1,1.55,plum,plum);
          stroke(c,plum,.9,9*s,2,16*s,1);
          stroke(c,plum,.9,9*s,4,16*s,5);
          oval(c,8*s,21,5,3,'#fff2dc',plum,1.2);
        }
        path(c,'M-3 3q2 2 3 -1q1 3 3 1',null,plum,1.1);
        oval(c,0,1,1.8,1.1,'#b45858');
        stroke(c,'#c74752',3,-7,10,7,10);
        bead(c,0,12,3,'#ffd66a','#854748');
      });
      at(c,0,hy,.06*sin(t*3),()=>{
        path(c,'M-16 -5 Q-18 -14 -15 -19 Q-12 -22 -8 -21 Q-3 -25 3 -22 Q9 -24 15 -20 Q18 -11 16 -5 L12 9 L7 8 L2 13 L-7 8 L-13 11 Z',
          tint(c,-22,35,'#ffffff','#e0e1ff'),'#76527a');
        path(c,'M-11 -16Q-5 -18 2 -17L11 -17 M-9 4L-5 -6 M5 -11L8 6',null,'#b4b7e2',1.5);
        path(c,'M-12 7L-7 4L2 9L7 5L11 6',null,'#ec82bb',1.65);
      },1,1+.95*breath);
    },
    c=>{
      if(sneeze>0)for(const s of [-1,1])for(let j=0;j<3;j++)
        stroke(c,'#ffe9ac',2*sneeze,s*23,-3+j*4,s*(23+10*sneeze),-5+j*6);
    },-.033*peek+.023*breath,1.7*breath-1.8*peek,3.2*sneeze-1.15*breath,
    .4*near+.6*sneeze,sneeze>.15||t>7.4&&t<7.88,-.86*near-.5*peek,{ground:true});
}

// 芙提雅“驰掣”的截神反应堆。解锁散热片、升功率、维持、降功率后再合拢。
function reactor(t,k){
  const open=hold(t,.74,2.36,7.49,8.86),power=hold(t,2.06,3.96,6.02,7.68);
  const flare=pulse(t,4.18,.39)+pulse(t,5.84,.32);
  const radius=16+3.7*open,angle=t*.42+ease(1.8,7.76,t)*tau*1.6;
  const y=19-6*power+.7*sin(t*3),x=18+5.5*open;
  return pose(k,[[-x,y+9],[x,y+9]],
    c=>at(c,0,y,0,()=>{
      for(const side of [-1,1])at(c,side*(15+5*open),4,-side*open*.34,()=>{
        path(c,'M-5 -7L5 -13L9 -8V7L4 16H-5Z','#536582',metal,1.75);
        box(c,1,-5,5,16,2,tint(c,-5,16,'#ffef9e','#fb8044'),metal,1.13);
      },side,1);
      oval(c,0,0,19,19,'#7c859b',metal,1.9);
      oval(c,0,0,14.6,14.6,'#4e2948',metal,1.5);
      for(let i=0;i<8;i++)at(c,0,0,PI*(i+.5)/4,()=>{
        c.translate(0,-radius);
        path(c,'M-6 -3L-4 -6H5L7 -1L5 3H-3Z',tint(c,-4,7,i%2?'#fffbea':'#ffdb74',i%2?'#adb5d0':'#f77537'),metal,1.13);
        stroke(c,'#50475b',1.23,-2,-3,2,-3);
        if(i%2===0)stroke(c,power>.2?'#fff978':'#ad523b',1.35,-2,1,4,1);
      });
    }),
    c=>at(c,0,y,0,()=>{
      const glow=c.createRadialGradient(0,0,1,0,0,17+13*power);
      glow.addColorStop(0,'#ffffe0');glow.addColorStop(.41,'#ffa02eaf');glow.addColorStop(1,'#ff653400');
      oval(c,0,0,30,30,glow);
      const r=5.2+4.6*power+1.4*flare+.55*sin(t*12)*power;
      bead(c,0,0,r,tint(c,-r,r*2,power>.5?'#ffffcd':'#ffc64a','#f75b34'),'#aa4033');
      at(c,0,0,.2*sin(t*6),()=>{
        path(c,'M0 6C-8 3 -3 -1 -1 -8Q3 -6 2 -1L4 -3Q8 4 0 6Z','#fff8a8','#fff9db',.7);
      },.6+.45*power,.6+.65*power);
      for(let j=0;j<2;j++)at(c,0,0,angle+PI*j*.5,()=>{
        c.beginPath();c.arc(0,0,12.5,.49,2.63);
        finish(c,null,'#fff6a1',1.8);
        bead(c,11,5.85,1.6,'#ffee99','#ef652b');
      });
      if(power>0)for(let i=0;i<11;i++){
        const p=(t*1.32+i/11)%1;
        const a=i*2.41+.8*p,dist=20+(9+9*cos(i*2.6))*p;
        const dx=cos(a)*dist,dy=.95*sin(a)*dist;
        c.save();c.globalAlpha*=power*sin(PI*p);
        stroke(c,'#fa8341',1.95,dx,dy,dx+4*cos(a+.32),dy+4*sin(a+.32));
        stroke(c,'#fff896',1.05,dx,dy,dx+3*cos(a+.32),dy+3*sin(a+.32));c.restore();
      }
      if(flare>.015)at(c,0,0,-.15,()=>{
        c.globalAlpha*=flare*.84;
        path(c,'M-39 0L-5 -1.8H5L39 0L5 1.8H-5Z','#fffcb5',null);
      },flare,1);
    }),.016*power*sin(t*4),.44*power*sin(t*4),1.45*flare-.95*power,.67-.42*power,t>4.24&&t<4.68,.13*cos(angle));
}

// 自己的扭扭车。脚踏和车座遮住双腿，方向盘与前万向轮同向，停车时先回正。
function wiggleCar(t,k){
  const ride=hold(t,.65,1.55,7.74,9.15);
  const turn=ride*sin(3.45*t-.4),r=.29*turn;
  const shift=2*turn,sway=.033*turn,drop=2.4+.72*cos(6.9*t)*ride;
  const wheelY=22,dx=23*cos(r),dy=23*sin(r);
  const stand=c=>{
    oval(c,0,96,51,3,'#32324e4d');
    for(const s of [-1,1]){
      at(c,s*32,87,0,()=>{
        box(c,-6,-8,12,16,5,'#46557b',metal);
        stroke(c,'#9ca7bd',2,-3,-4,-3,2);
      });
    }
    path(c,'M-22 43C-41 43 -48 66 -41 78Q-31 93 0 92Q31 93 41 78C48 66 41 43 22 43Z',
      tint(c,43,49,'#ffbd57','#ec5935'),'#86383f',1.8);
    path(c,'M-27 46Q-4 40 27 46L32 68Q0 76 -32 68Z','#9e383a','#862e45',1.6);
    for(const s of [-1,1])at(c,s*33,69,0,()=>{
      oval(c,0,0,7,12,'#ffda66','#b54831',1.5);
      for(let j=-1;j<=1;j++)stroke(c,'#f38b36',1.7,-4,j*4,4,j*4);
    });
    at(c,turn*6,86,0,()=>{
      box(c,-8,-7,16,17,5,'#415679',metal);
      for(let j=-1;j<=1;j++)stroke(c,'#223653',1.4,j*4+turn*3,4,j*4-turn*2,9);
    },1-.2*abs(turn),1);
    at(c,turn*4,64,r*.29,()=>{
      path(c,'M-25 3Q-20 -14 0 -13Q20 -14 25 3L30 18Q0 27 -30 18Z',
        tint(c,-12,35,'#fff579','#ffab39'),'#8b3c43',1.6);
      for(const s of [-1,1]){
        oval(c,s*15,5,6.6,5.5,'#fbfdff','#923f43',1.35);
        bead(c,s*14,5,2.3,metal,metal);
      }
      path(c,'M-9 8Q0 3 9 8Q0 17 -9 8Z','#ff8351','#8b3c43',1.45);
      stroke(c,'#fffbd6',2.3,-12,-6,-5,-8,4,-8);
    });
    if(ride>.02)for(let i=0;i<3;i++){
      const p=(1.78*t+i/3)%1;
      c.save();c.globalAlpha*=ride*sin(p*PI);
      stroke(c,'#70bde6',1.8,-41-14*p,70+i*6,-53-14*p,70+i*6);c.restore();
    }
  };
  return pose(k,[[-dx,wheelY-dy],[dx,wheelY+dy]],
    c=>{
      stroke(c,metal,10,0,wheelY,0,53);
      stroke(c,'#84c7e4',6,0,wheelY,0,53);
      at(c,0,wheelY,r,()=>{
        oval(c,0,0,23,10,null,metal,7.8);
        oval(c,0,0,23,10,null,'#55dbe7',4.8);
        stroke(c,metal,5,-20,0,20,0);
        stroke(c,'#a6f5ff',2.2,-20,0,20,0);
        bead(c,0,0,7,'#ff8256','#80344a');
        stroke(c,'#ffe78e',1.9,-3,2,0,-2,3,2);
      });
    },null,sway,shift,drop,.18+.23*abs(turn),t>3.2&&t<3.82||t>7.28&&t<7.85,.61*turn,
    {ground:true,stand,deckLift:ease(.12,1,k)*3.4});
}

// 先翻勺再盛起一颗草莓和一颗鱼丸，小心地看向分析员。
function fishBalls(t,k){
  const toss=pulse(t,2.46,.73)+pulse(t,4.17,.79);
  const turn=pulse(t,2.04,.53)+pulse(t,3.71,.55);
  const scoop=hold(t,5.16,6.6,7.46,8.55),ask=pulse(t,7.27,1.07);
  const x=-4,y=27-3*turn-.9*sin(3*t),r=-.13*turn+.05*toss;
  const sx=2+9*scoop+6*sin(4*t)*(1-scoop),sy=y-5-19*scoop;
  const hx=31+4*scoop,hy=18+3*cos(4*t)*(1-scoop)-4*scoop;
  function ball(c,a,b){
    bead(c,a,b,5.2,tint(c,b-5,10,'#fffbe0','#f0b673'),'#8a4a51');
    oval(c,a+1,b+1.5,1.5,.95,'#db884a');
  }
  return pose(k,[[-31,y-3-27*sin(r)],[hx,hy]],
    c=>{
      at(c,x,y,r,()=>{
        stroke(c,metal,7,-12,0,-34,-5);
        stroke(c,'#b96048',4,-12,0,-34,-5);
        oval(c,0,0,23,8,'#2f3c56',metal,1.8);
        oval(c,0,0,21,6.7,'#9a344e','#637899',1.1);
        for(let j=0;j<4;j++){
          const u=toss*(.84+(j%2)*.16);
          const px=-16+j*10+sin(t*2+j)*2+5*u;
          const py=-4-(13+4*(j%3))*u+cos(t*4+j)*1.5;
          if(j%2)berry(c,px,py,.23*j+u*3,.87);
          else ball(c,px,py);
        }
        path(c,'M-23 0Q-15 9 0 7Q15 9 23 0Q20 16 10 16H-10Q-20 16 -23 0Z',
          tint(c,4,12,'#6a8cab','#354062'),metal,1.7);
        path(c,'M-18 6Q-1 12 18 6',null,'#b2e4fc',1.45);
        for(let i=0;i<3;i++){
          const p=(t*.69+i/3)%1;
          at(c,-18+12*i,-7-19*p,.18*sin(t*3+i),()=>{
            c.globalAlpha*=.83*sin(p*PI);
            path(c,'M0 1Q-4 -2 0 -6Q3 -9 1 -12',null,'#faefd5',1.65);
          });
        }
      });
      stroke(c,metal,5,sx,sy,hx+4,hy);
      stroke(c,'#ffe5ad',2.3,sx,sy,hx+4,hy);
      oval(c,sx,sy,10.5,3.7,'#759ac2',metal,1.2);
      ball(c,sx-4,sy-3.6);
      berry(c,sx+4,sy-4.6,.32,.88);
      pathLadle(c,sx,sy);
    },c=>gleam(c,sx-11,sy-7,1.35*ask),
    -.026*turn+.04*ask,1.8*ask-1.3*turn,.8*toss-.95*turn,.69-.58*scoop,
    t>6.72&&t<7.16,.34*scoop,{chew:ask*speak(t)});
}

function pathLadle(c,x,y){
  at(c,x,y,0,()=>{
    path(c,'M-10 0Q0 4 10 0Q8 6 0 6Q-8 6 -10 0Z','#7db7d2',metal,1.3);
    stroke(c,'#d8ffff',1.3,-6,2,-2,3);
  });
}

// 平时会躲在暗处。先试探着掀开帘缝，被发现后缩回去，最后主动招呼。
function peek(t,k){
  const first=hold(t,.72,2.1,2.84,3.46),second=hold(t,3.69,5.53,7.38,8.82);
  const gap=12+18*first+25*second,lean=first-.95*second;
  const wave=hold(t,5.43,5.96,6.88,7.31);
  const a=sin(12*t)*wave;
  const sway=.042*lean,shift=2.1*lean,drop=1.78*(1-first-second);
  // 帘子固定在窗框，反算两手抓点，不让窗框跟着人摇。
  function grip(x,y){
    const u=x-k*k*shift,v=y-42.2-k*k*drop,r=k*k*sway;
    return [u*cos(r)+v*sin(r),42.2-u*sin(r)+v*cos(r)];
  }
  const curtain=(c,edgeOnly=false)=>{
      c.translate(0,42.2);c.rotate(-k*k*sway);c.translate(-k*k*shift,-42.2-k*k*drop);
      // 双臂躲在帘后，只露出握住内沿的手和挥手的前臂。
      if(edgeOnly){
        c.beginPath();
        c.rect(-65,-9,59-gap,47);
        c.rect(gap+6+11*wave,-9,59-gap-11*wave,47);
        c.clip();
      }
      stroke(c,plum,5.6,-87,-131,87,-131);
      stroke(c,'#ffdcaf',2.7,-87,-131,87,-131);
      for(const s of [-1,1])at(c,0,0,0,()=>{
        bead(c,89,-131,4,'#ffc871',plum);
        for(let j=0;j<5;j++)box(c,11+16*j,-133,5.5,8,2,'#f6b87b',plum,1.2);
        const edge=gap+2,w=82-edge;
        c.beginPath();c.moveTo(10,-127);c.lineTo(83,-127);c.lineTo(83,68);
        c.quadraticCurveTo(66,79,edge-7,71);
        c.quadraticCurveTo(edge-5,43,edge,20);
        c.bezierCurveTo(edge+3,-12,10+1.06*(gap-12),-38,10,-127);
        finish(c,tint(c,-86,162,'#584665','#9a6597'),plum,1.8);
        for(let j=0;j<3;j++){
          const u=.18+.32*j;
          c.beginPath();c.moveTo(9+74*u,-127);
          c.bezierCurveTo(edge+w*u,-52,edge+w*u,26,edge-3+w*u,66);
          finish(c,null,j%2?'#714469':'#c289ae',2.2);
        }
        stroke(c,'#ffdb9d',2,edge-4,64,54,67,82,63);
        at(c,edge,21,.12,()=>{
          stroke(c,'#efb379',2.7,0,-3,13,-6);
          stroke(c,'#905575',1.5,1,0,5,11);
          bead(c,5,12,3.5,'#ffd879',plum);
        });
      },s,1);
  };
  return pose(k,[grip(-gap,19+3*lean),grip(gap+4*wave+3*a,21-24*wave+3*a)],
    curtain,c=>curtain(c,true),sway,shift,drop,.73*(1-first-second),wave>.64,.79*lean,
    {ground:true,chew:speak(t)*wave,outer:[false,true]});
}

// 磁感膜是可拆换的薄片。对准耳状外设的卡槽，压紧后测试侦测范围。
function membrane(t,k){
  const align=ease(1.18,3.65,t),release=ease(4.1,5.42,t),scan=hold(t,4.84,5.53,7.71,8.73);
  const press=pulse(t,3.97,.4),tilt=scan*.21*sin(t*3);
  const x=-1,y=19-2.3*scan+.65*cos(t*2.15);
  const fx=mix(27,x,align),fy=mix(15,y,align)+.7*press;
  const angle=tilt+.35*(1-align);
  const hand=[mix(fx+10*cos(angle)-5*sin(angle),27,release),
    mix(fy+10*sin(angle)+5*cos(angle),24+3*sin(t*2.3),release)];
  return pose(k,[[x-14*cos(tilt)-8*sin(tilt),y+8*cos(tilt)-14*sin(tilt)],hand],
    c=>at(c,x,y,tilt,()=>{
      path(c,'M-17 11L-5 -21Q-1 -28 4 -22L18 8L12 17L-12 17Z',
        tint(c,-22,38,'#c1d8e4','#52607e'),metal,1.89);
      path(c,'M-11 7L0 -17L12 7Z','#1c2851',metal,1.26);
      box(c,-16,9,32,9,3,'#484a6b',metal,1.35);
      for(let i=0;i<3;i++)box(c,-8+6*i,12,4,3.3,1,scan>(i+.2)/3?'#67fdea':'#1a2547',null);
      for(const s of [-1,1])bead(c,s*12,13,1.75,'#ffca82',metal);
      stroke(c,'#e2fbff',1.15,-12,3,-4,-17);
      at(c,(fx-x)*cos(tilt)+(fy-y)*sin(tilt),(fy-y)*cos(tilt)-(fx-x)*sin(tilt),angle-tilt,()=>{
        path(c,'M-10.6 6.3L0 -15.9L10.6 6.3Z',tint(c,-14,20,'#ffdb79','#e0924f'),metal,1.23);
        path(c,'M-7.5 4L0 -11L7.5 4Z',scan>.1?'#70fbff':'#56a5d2',teal,.92);
        stroke(c,teal,1.27,0,-7,0,-2.8,-3,0,-3,3.4);
        stroke(c,teal,1,0,-2.8,3,0,3,3.4);
        bead(c,0,-2.5,2.4,scan>.15?'#e8fff3':'#ffda84',metal);
        gleam(c,5,-5,1.55*pulse(t,4.2,.46));
      });
    }),
    c=>{
      if(scan>0)for(let j=0;j<3;j++){
        const p=(t*1.1+j/3)%1;
        c.save();c.globalAlpha*=scan*sin(PI*p);
        for(const s of [-1,1]){
          const dir=s>0?-.41:PI+.41;
          c.beginPath();c.arc(x,y-5,16+22*p,dir-.48+tilt,dir+.48+tilt);
          finish(c,null,'#205677',2.56);finish(c,null,'#83fffc',1.43);
        }
        c.restore();
      }
    },.023*scan*sin(t*3),.87*tilt,.88*press,.56+.4*align*(1-release),t>7.28&&t<7.76,.5*scan*sin(t*3));
}

// 热门作者喵帕。翻开猫耳样书，在校样上逐行勾改，再合上检查封面。
function proof(t,k){
  const read=hold(t,1.03,2.31,6.61,7.95),show=hold(t,7.41,7.97,8.55,9.18);
  const x=-8+5*show,y=18-1*show;
  const line=ease(2.57,3.58,t),change=ease(3.78,4.21,t),check=ease(4.44,5.94,t);
  const px=mix(21,x+4+line*12-9*change+check*9,read);
  const py=mix(11,y-3+6*change+4*min(check*2,1)-9*max(0,2*check-1),read);
  const tilt=.32+.35*read-.073*max(0,py-17),dx=17*cos(tilt),dy=17*sin(tilt);
  return pose(k,[[x-21,y+4],[px+dx,py+dy]],
    c=>{
      at(c,x,y,0,()=>{
        box(c,-22,-17,44,35,3,'#3c5275',metal,1.65);
        path(c,'M-20 -14L-14 -23L-7 -16L-2 -17L-2 15L-19 13Z','#ffdc96',metal,1);
        for(const s of [-1,1])at(c,0,0,0,()=>{
          path(c,'M0 -12Q6 -17 20 -14L20 15Q7 13 0 16Z',tint(c,-12,28,'#fffdf0','#f1d2a3'),'#91604e',1.2);
          for(let i=0;i<5;i++){
            if(i===1&&s>0||s<0&&i<3)continue;
            stroke(c,'#b2877c',1,4,-9+4.8*i,15+i%2,-10+4.8*i);
          }
        },s,1);
        path(c,'M-10 -8 C-21 1 -14 3 -10 2 C-6 4 0 0 -10 -8Z','#7fb4bb',teal,.97);
        for(let i=0;i<3;i++)oval(c,-15+5*i,-7-2*sin(i*1.57),1.7,2.2,'#4c8a9c',null);
        if(line>0)stroke(c,'#d14b5b',1.63,4,-3,4+12*line,-3);
        if(check>0){
          const h=min(1,2*check);
          stroke(c,'#d14b5b',1.93,7,3,7+4.5*h,3+4*h);
          if(check>.5)stroke(c,'#d14b5b',1.93,11.5,7,7+9*check,7-9*(2*check-1));
        }
        if(read<.999)at(c,0,15,0,()=>{
          path(c,'M-21 0V-29L-14 -39L-7 -32H7L14 -39L21 -29V0Q0 -4 -21 0Z',
            tint(c,-33,30,'#70b4c6','#434774'),metal,1.6);
          for(const s of [-1,1]){
            oval(c,s*8,-19,2.5,4.6,'#acfff6');
            for(const j of [-1,1])stroke(c,'#ffe4a3',1.2,s*12,-14,s*17,-14+j*2);
          }
          path(c,'M-3 -15L0 -12L3 -15Z','#ffe58a','#df9b46',.92);
          stroke(c,'#eab45c',1.5,-17,-5,0,-7,17,-5);
        },1,1-read);
        path(c,'M-2 16V25L1 22L4 25V16Z','#d65664',plum,1.02);
      });
      at(c,px,py,tilt,()=>{
        path(c,'M0 0L7 -3H27V3H7Z','#fff2d5',metal,1.16);
        box(c,7,-3,17,6,.86,'#d64e68',plum,1.15);
        stroke(c,'#ffcfb1',1.04,9,-1.2,21,-1.2);
        stroke(c,'#cc3147',1.84,0,0,3,0);
      });
    },
    c=>gleam(c,x+14,y-21,1.44*pulse(t,8.16,.52)),.02*read,-1.23*show,
    .92*change*read,.2+.74*read,t>8.04&&t<8.61,.4*read-.3*show);
}

// 许愿树的一枝。系好红绳后先松手，木签和流苏依次摆动。
function wish(t,k){
  const reach=ease(.95,3.1,t),knot=ease(3.41,4.59,t);
  const loose=ease(4.82,6.12,t),wind=hold(t,5.02,5.74,7.74,8.86);
  const x=mix(25,5,reach),y=mix(10,5,reach)+1.1*sin(t*6)*reach*(1-knot);
  const sway=.29*(1-reach)+.52*sin((t-5)*3.9)*wind*Math.exp(-max(0,t-5)*.39);
  const hx=mix(x+8-5.5*sin(sway)-3*pulse(t,4.24,.53),29,loose),hy=mix(y+16,25,loose);
  return pose(k,[[-24,26],[hx,hy]],
    c=>{
      path(c,'M-38 51L-27 24L-35 3L-29 9L-24 17L-17 4L-20 -4L-12 2L5 2L24 -6L32 -13L30 -6L44 -5L31 -2L9 7L-10 8L-20 24L-29 51Z',
        tint(c,-9,62,'#c18a67','#744251'),'#613743',1.75);
      stroke(c,'#f7be83',1.3,-32,43,-25,26,-23,20,-14,7,-7,5);
      stroke(c,'#724652',1.38,-22,28,-17,19,-7,18);
      for(const [i,px,py] of [[0,-34,5],[1,-20,-4],[2,27,-8],[3,39,-4],[4,-9,17]]){
        at(c,px,py,i*1.3+.59+.13*sin(t*2+i)+.1*wind*sin(7*t),()=>{
          for(const s of [-1,1])at(c,0,0,s*.72,()=>{
            path(c,'M0 0C-5 -2 -5 -9 0 -12Q8 -4 0 0Z',s>0?'#90d477':'#47ac8d','#31535c',1.04);
            stroke(c,'#e5f89e',.84,0,-2,0,-8);
          });
          if(i!==3){
            for(let j=0;j<5;j++)at(c,0,0,tau*j/5,()=>oval(c,0,-3.2,2.75,3.6,'#ffacb8','#ad4f69',.91));
            bead(c,0,0,2.15,'#fff29b','#ac5352');
          }
        });
      }
      at(c,x,y,sway,()=>{
        stroke(c,plum,3.05,-3,1,0,13,3,1);
        stroke(c,'#eb4246',1.42,-3,1,0,13,3,1);
        at(c,0,35,.2*sin(t*4)+.38*sin(t*4-1)*wind,()=>{
          stroke(c,'#943749',2.14,0,-2,0,7);
          path(c,'M-2 5L-4 15L3 15L2 5Z','#e64645','#873349',1.13);
          stroke(c,'#ffb469',1.2,0,7,0,14);
          bead(c,0,5,2.69,'#ffdc7e','#944644');
        });
        path(c,'M0 9L9 14V36H-9V14Z',tint(c,10,26,'#ffebad','#d89248'),'#823f37',1.45);
        path(c,'M0 12L6.5 16V33H-6.5V16Z',null,'#b84c39',1.02);
        oval(c,0,14.5,1.4,1.4,'#854747');
        // 木签中央压一朵小花，不写人名。
        for(let i=0;i<5;i++)at(c,0,23.5,PI*i*.4,()=>oval(c,0,-2.6,1.74,2.65,'#d9474c'));
        bead(c,0,23.5,1.5,'#ffed9b','#a84b40');
      });
    },
    c=>{
      if(knot>0)at(c,5,4,0,()=>{
        for(const s of [-1,1])oval(c,s*4,-2,5,2.75,'#ff6955','#8e3146',1.24,-s*.53);
        bead(c,0,0,2.9,'#ffd571','#a33739');
      },knot,knot);
      if(wind>.02)for(let i=0;i<4;i++){
        const p=(i*.26+.38*t)%1;
        const px=mix(40-i*4,-25-i*9,p)+5*sin(t*4+i);
        c.save();c.globalAlpha*=wind*sin(PI*p);
        oval(c,px,1+52*p,2.12,4.2,'#ffbec6','#b35f71',.83,i+6*p);c.restore();
      }
    },.031*reach-.018*loose,1.41*reach,.79*reach-.65*loose,.42+.5*reach-.48*loose,t>6.3&&t<7.29,.68*(1-reach)+.12*reach);
}

// 三枚方孔钱分别抛起、落入木盘、弹跳，最后端起看卦。
function divination(t,k){
  const starts=[1.28,3.03,4.78],reveal=hold(t,6.37,7.19,8.39,9.01);
  let raise=0,land=0;
  for(const u of starts){
    raise+=pulse(t,u-.04,.59);
    land+=pulse(t,u+1.05,.22);
  }
  const hx=36+1.7*raise-14*reveal,hy=22-21*raise+3*reveal;
  const x=-4,y=25.8+1.53*land-2.8*reveal;
  function coin(c,px,py,a,tilt,side){
    const r=.16+.84*abs(tilt);
    at(c,px,py,a,()=>{
      // 方孔镂空，后缘保留厚度，翻转到背面时纹饰也随之改变。
      c.beginPath();c.arc(0,0,6.48,0,tau);c.rect(-1.85,-1.85,3.7,3.7);
      c.fillStyle=tint(c,-6,12,side?'#fff099':'#ffbd64',side?'#ef9b41':'#d07632');
      c.fill('evenodd');c.strokeStyle='#773938';c.lineWidth=1.18;c.stroke();
      oval(c,0,0,4.96,4.96,null,'#b5612f',.76);
      for(let i=0;i<4;i++)at(c,0,0,i*PI*.5,()=>{
        if(side)stroke(c,'#ac5027',1.08,-.9,-3.2,1,-3.2);
        else oval(c,0,-3.3,.71,.71,'#ffe588');
      });
      stroke(c,'#ffef98',1.12,-4,-3,-2,-4.7);
    },1,r);
  }
  return pose(k,[[-27,y+1],[hx,hy]],
    c=>at(c,x,y,0,()=>{
      oval(c,0,3,26,9.5,'#8e453c','#6a3243',1.55);
      oval(c,0,0,26,9.5,tint(c,-10,20,'#ffe398','#d37d3c'),'#6a3243',1.6);
      oval(c,0,0,23,7.3,'#a54540','#6a3243',1.03);
      stroke(c,'#ffcf7d',1.12,-15,8,0,10,15,8);
    }),
    c=>{
      for(let i=0;i<3;i++){
        const dt=t-starts[i],q=min(1,max(0,dt/1.05));
        const bounce=dt>1.05&&dt<1.45?abs(sin((dt-1.05)*15.7))*5*(1-(dt-1.05)*2.5):0;
        const px=dt<=0?hx-4+1.8*i:mix(33.7+1.8*i,x-14+14*i,q);
        const py=dt<=0?hy-5+2*i:mix(-4+2*i,y-2,q)-4*q*(1-q)*(25+i*2.1)-bounce;
        const spin=q*PI*(4+i)+bounce*.26;
        coin(c,px,py,.84*sin(spin)-.18*i,cos(spin)*(.88+.12*sin(q*PI)),cos(spin)>0);
        gleam(c,px+5,py-3,1.42*pulse(t,7+.32*i,.31));
      }
      if(reveal>.02)at(c,1,y+11,0,()=>{
        c.globalAlpha*=reveal;
        for(let j=-1;j<=1;j++)stroke(c,'#fdd263',1.55,5*j,2,7*j,7);
      });
    },.031*raise-.022*reveal,1.54*raise,.86*land-1.56*raise,.53-.42*raise+.43*reveal,t>7.55&&t<8.31,.66*raise-.16*reveal);
}

// 奈莉德展开便携勘测台。卡戎平台的截面由海面逐层显现，光束锁定吊臂。
function survey(t,k){
  const unfold=hold(t,.48,1.56,8.13,9.22),rise=hold(t,1.18,3.23,7.47,8.39);
  const sweep=ease(3.06,5.55,t),lock=hold(t,4.81,5.48,6.93,7.64);
  const track=15-32*(1-sweep),y=24.5-1.8*unfold+.59*sin(t*2.1);
  const span=18+7*unfold;
  return pose(k,[[-span,y+3],[span,y+3]],
    c=>at(c,0,y,0,()=>{
      if(rise>0)at(c,0,-4,0,()=>{
        c.globalAlpha*=min(1,3*rise);
        path(c,'M-21 1L-29 -31H29L21 1Z',tint(c,-27,28,'#83fafa06','#49fff686'),null);
        oval(c,0,-2,25,5.8,'#247489d9','#73ebf5',1.1);
        c.save();
        // 投影随扫描平面自下而上展开，桁架始终保持原比例。
        c.beginPath();c.rect(-33,-40*rise,66,40*rise+3);c.clip();
        for(const s of [-1,1]){
          stroke(c,metal,4.4,13*s,-1,13*s,-13);
          stroke(c,'#84f2ff',2,13*s,-1,13*s,-13);
          stroke(c,'#66c7e1',1.6,13*s,-3,-13*s,-13);
          oval(c,13*s,-2,4,1,'#e1ffff');
        }
        box(c,-21,-15,42,4,1,'#89f0ff',metal,1.35);
        box(c,-16,-24,15,9,1,'#d3f5fa',metal,1.26);
        for(let i=0;i<3;i++)box(c,-14+4*i,-21,2,3,.49,'#337696',null);
        stroke(c,metal,3.1,-12,-24,-12,-31);
        stroke(c,'#95fcfd',1.47,-12,-24,-12,-31);
        bead(c,-12,-31,1.86,sin(t*7)>0?'#ff785e':'#ffa34a','#763644');
        // 平台顶的桁架吊机和随风摆动的吊钩。
        path(c,'M3 -15V-22L15 -32L22 -32L5 -16Z','#fbb767',metal,1.18);
        stroke(c,'#774957',.92,7,-23,10,-22,10,-27,14,-26,14,-30);
        box(c,1,-19,9,5,1.25,'#ffa54f',metal,1.18);
        at(c,21,-31,.13*sin(t*3),()=>{
          stroke(c,metal,1.84,0,0,0,11);
          stroke(c,'#ffd769',.93,0,0,0,11);
          path(c,'M0 10Q5 14 0 15Q-2 15 -2 13',null,metal,1.4);
        });
        if(t>3&&t<6.12){
          const x=track;
          stroke(c,'#a0fff4b5',4,x,-36,x,-2);
          stroke(c,'#f2ffff',1.06,x,-36,x,-2);
        }
        c.restore();
        c.globalAlpha*=1-ease(.88,1,rise);
        stroke(c,'#a7fffd',1.48,-21-2*rise,-40*rise,21+2*rise,-40*rise);
      });
      at(c,0,0,0,()=>{
        path(c,'M-26 -5H26L30 2L26 8H-26L-30 2Z',tint(c,-5,13,'#8a9cb3','#3c4364'),metal,1.7);
        stroke(c,'#79ffff',1.77,-18,-3,18,-3);
        box(c,-12,0,24,5,2,'#17304f',metal,1);
        for(let i=0;i<6;i++)box(c,-10+3.5*i,1,2.4,2.7,.4,rise*6>i+.45?'#71efe8':'#556781',null);
      },.68+.32*unfold,1);
    }),
    c=>at(c,16,y-34,0,()=>{
      if(!lock)return;
      c.globalAlpha*=lock;
      const p=t*1.22%1;
      for(let i=0;i<4;i++)at(c,0,0,i*PI/2,()=>{
        stroke(c,plum,2.9,5,9,9,9,9,5);
        stroke(c,'#ffcd65',1.48,5,9,9,9,9,5);
      },1.67-.67*lock,1.67-.67*lock);
      c.globalAlpha*=sin(p*PI);
      oval(c,0,0,6+11*p,6+11*p,null,'#fff4ac',1.38);
    }),.024*(2*sweep-1),1.11*(2*sweep-1),.79*rise,.75-.36*lock,false,.48*(2*sweep-1));
}

// 是喜欢做科普的深海收藏家。教鞭先点钟形体，再数出冥河水母四片长膜。
function fieldGuide(t,k){
  const show=hold(t,.79,1.89,7.33,8.74),trace=ease(2.63,3.81,t);
  const count=ease(3.82,6.69,t)*3;
  const x=-7,y=16-3*show;
  const hx=31-8*show+2*count,hy=21-3*show+5*trace*show;
  const tap=sin(count*PI)**2;
  const tx=mix(10,x+7-15*trace+5.6*count,show);
  const ty=mix(7,y-10+22*trace+1.8*tap,show);
  const talk=show*speak(t);
  return pose(k,[[x-18,y+10],[hx,hy]],
    c=>{
      at(c,x,y,0,()=>{
        box(c,-19,-24,38,49,3.2,tint(c,-24,49,'#e2af73','#aa5d54'),metal,1.65);
        box(c,-16,-21,32,43,2,tint(c,-21,43,'#20627c','#1e2a4a'),metal,1.25);
        for(let i=0;i<5;i++)box(c,-21,-18+i*9,5,3,1,'#fff3b9',metal,.84);
        for(let j=0;j<9;j++){
          const a=t*.29+j*1.437,p=a%1;
          oval(c,13*cos(4.8*j),18-37*p,.8,.8,'#b2f2ffa8');
        }
        for(let j=0;j<4;j++){
          const a=(j-1.5)*5.6;
          const active=trace>.97&&abs(count-j)<.44&&show>.7;
          const sway=sin(4*t+j)*1.6;
          c.beginPath();c.moveTo(a,-5);
          c.bezierCurveTo(a-5,-1,a+4,5,a+sway,16);
          finish(c,null,active?'#ffe699':'#361936',4.2);
          finish(c,null,active?'#fdc461':'#f35472',2.1);
          if(active)gleam(c,a+sway,15,1.04,'#fff4ae');
        }
        path(c,'M-12 -5C-10 -23 11 -23 12 -5Q0 -1 -12 -5Z',
          tint(c,-17,12,'#ef5268','#601937'),'#271932',1.3);
        path(c,'M-8 -10Q-6 -14 -2 -14M4 -14L7 -11',null,'#ffb0ad',1.4);
        stroke(c,'#ffdc91',1.3,-12,19,12,19);
        box(c,16,-17,6,8,1,'#e98766',metal,1.22);
        box(c,16,-6,5,8,1,'#72d2d2',metal,1.22);
      });
      const dx=hx-tx,dy=hy-ty;
      stroke(c,metal,4,tx,ty,hx+.18*dx,hy+.18*dy);
      stroke(c,'#ffe8ad',1.9,tx,ty,hx+.18*dx,hy+.18*dy);
      stroke(c,metal,5,mix(tx,hx,.69),mix(ty,hy,.69),hx+.18*dx,hy+.18*dy);
      stroke(c,'#9f6076',2.5,mix(tx,hx,.69),mix(ty,hy,.69),hx+.18*dx,hy+.18*dy);
      bead(c,tx,ty,2.6,'#ffcb57',plum);
    },null,.024*(1-2*show),-.8*show,.6*tap,.19+.45*show+.14*tap,
    t>7.05&&t<7.74,-.45*show+.25*count*show,{chew:talk});
}

// 与通用、时装待机共享绘制工具，不持有角色状态。
export {ink,plum,metal,teal,mix,ease,hold,pulse,at,tint,finish,oval,box,outline,path,stroke,gleam,bead,pose,speak,berry};

export const groupB={
  '瑟瑞斯':[
    {name:'录音笔存档',duration:9.9,pose:record},
    {name:'小缸喂金鱼',duration:9.3,pose:bowl},
    {name:'备份记忆盘',duration:9.6,pose:memory},
    {name:'翼板乘浪',duration:9.8,pose:surf}
  ],
  '恩雅':[
    {name:'轻哄毛绒兔',duration:8.7,pose:cuddle},
    {name:'编紫藤花环',duration:9.5,pose:wisteria},
    {name:'讲立体绘本',duration:9.1,pose:story},
    {name:'猫咖打喷嚏',duration:9.5,pose:catCafe}
  ],
  '芙提雅':[
    {name:'踮脚量身高',duration:9.2,pose:measure},
    {name:'喝AD钙奶',duration:8.9,pose:milk},
    {name:'启动截神反应堆',duration:9.2,pose:reactor},
    {name:'试驾扭扭车',duration:9.9,pose:wiggleCar}
  ],
  '琴诺':[
    {name:'同侧分蛋糕',duration:9.1,pose:cake},
    {name:'拨给莫尔索',duration:9.4,pose:call},
    {name:'草莓炒鱼丸',duration:9.4,pose:fishBalls},
    {name:'掀帘偷看',duration:9.3,pose:peek}
  ],
  '猫汐尔':[
    {name:'召回小凯贝',duration:9,pose:kebe},
    {name:'细看雅卢莲花',duration:9.2,pose:lotus},
    {name:'换磁感膜',duration:9.2,pose:membrane},
    {name:'校对喵帕新书',duration:9.2,pose:proof}
  ],
  '卜卜':[
    {name:'提笔画符',duration:8.4,pose:charm},
    {name:'拼合镜爻',duration:8.9,pose:shards},
    {name:'枝头系愿签',duration:9.2,pose:wish},
    {name:'掷铜钱起卦',duration:9.4,pose:divination}
  ],
  '奈莉德':[
    {name:'抱冥河水母',duration:9.1,pose:jelly},
    {name:'演示沧龙游泳',duration:9.6,pose:mosasaur},
    {name:'勘测卡戎平台',duration:9.7,pose:survey},
    {name:'讲解水母图鉴',duration:9.4,pose:fieldGuide}
  ]
};
