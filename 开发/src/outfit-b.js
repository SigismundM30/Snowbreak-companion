// 时装待机以每套衣装自身的双肩中点作原点。操纵杆、提绳、手柄和掌心共用同一条轨迹。
import {plum,metal,teal,mix,ease,hold,pulse,at,tint,finish,oval,box,path,stroke,gleam,bead,pose,speak,berry} from './hobby-b.js';
const {sin,cos,abs,PI,max,min}=Math,tau=PI*2;
const pearl='#fff7dd',cocoa='#824452',gold='#ffce65',aqua='#64d6e8';
function line(c,a,b,w,...p){
  stroke(c,a,w,...p);stroke(c,b,w*.53,...p);
}
function curve(c,edge,col,w,p,q,a,b,x,y){
  c.beginPath();c.moveTo(p,q);c.quadraticCurveTo(a,b,x,y);
  finish(c,null,edge,w);finish(c,null,col,w*.47);
}
function drop(c,x,y,size,r=0){
  at(c,x,y,r,()=>{
    path(c,'M0 -5C-1 -2 -5 2 -2 4Q0 6 2 4C5 2 1 -2 0 -5Z','#83eaff','#356d96',1.05);
    oval(c,-1,1,1,.7,'#f4ffff');
  },size,size);
}
function spray(c,x,y,p,count=7){
  if(p<=0||p>=1)return;
  for(let j=0;j<count;j++){
    const d=j/(count-1)-.5;
    drop(c,x+d*(24+34*p),y-(9+8*sin(j*.73)**2)*4*p*(1-p),
      .24+.57*sin(p*PI),d*1.74);
  }
}
// 机器固定在地面，抵消躯干姿势后再定位双手。pivot 为 205 减去该衣装的肩高。
function fixed(k,pivot,sway,shift,dropY){
  const r=sway*k*k,u=shift*k*k,v=dropY*k*k;
  return {
    grip(x,y){return [(x-u)*cos(r)+(y-v-pivot)*sin(r),pivot-(x-u)*sin(r)+(y-v-pivot)*cos(r)]},
    local(fn){return c=>{c.translate(0,pivot);c.rotate(-r);c.translate(-u,-pivot-v);fn(c)}}
  };
}

// 恩雅 · 情迷炎日。撑开伞后先用掌心试试光线，随后把荫凉留给身旁的人。
function parasol(t,k){
  const open=hold(t,.94,2.31,7.41,8.78),shade=hold(t,2.43,3.91,6.35,7.54);
  const breeze=sin(2.7*t)*open,offer=pulse(t,5.55,1.62);
  const hx=34+1.5*open-.75*shade,hy=22-5*open-2*shade;
  const r=.28-.267*open+.011*shade+.011*breeze;
  const span=9+46*open,top=-106-54*open;
  const left=[-23-13*shade,24-14*shade+1.64*breeze];
  return pose(k,[left,[hx,hy]],
    c=>at(c,hx,hy,r,()=>{
      path(c,'M0 -21V9Q0 18 8 17Q14 16 12 10',null,plum,6);
      path(c,'M0 -21V9Q0 18 8 17Q14 16 12 10',null,gold,3.2);
      line(c,plum,'#fff4cc',4.5,0,-2,0,top-3);
      box(c,-3.3,-10,6.6,17,2,'#d9839f',plum,1.24);
      const collar=top+59-28*open;
      for(let j=-1;j<=1;j+=2)line(c,plum,'#ffd7ac',2.85,0,collar,j*span*.69,top+15);
      box(c,-3.7,collar-2,7.4,5,1.4,'#ece0e2',plum,1.21);
      const edge=top+70-46*open;
      for(let i=0;i<6;i++){
        const p=i/3-1,q=(i+1)/3-1;
        const a=p*span,b=q*span,u=edge+7*p*p*open,v=edge+7*q*q*open;
        c.beginPath();c.moveTo(0,top);
        c.quadraticCurveTo(a*.83,top+2,a,u);
        c.quadraticCurveTo((a+b)*.5,(u+v)*.5+5.6,b,v);
        c.quadraticCurveTo(b*.83,top+2,0,top);
        finish(c,tint(c,top,edge-top,i%2?'#fffdee':'#ffdfe7',i%2?'#f9dabd':'#df79a5'),plum,1.31);
        if(open>.3)oval(c,(a+b)*.45,edge-4+2*p*p,1.5*open,1.8*open,i%2?'#d37a99':pearl);
      }
      bead(c,0,top-1,3.46,gold,plum);
      // 伞缘的紫藤流苏随海风摆动。
      at(c,span,edge+7*open,.32*breeze,()=>{
        stroke(c,plum,1.26,0,0,0,16);
        for(let i=0;i<4;i++)oval(c,i%2?1:-1,4+3*i,3.4-i*.42,3.36,
          i%2?'#cda3ff':'#9875db',plum,1.1,i%2?.65:-.65);
        bead(c,0,16,1.83,gold);
      });
    }),
    c=>{
      for(let j=0;j<3;j++)gleam(c,left[0]+8*(j-1),left[1]-11-4*sin(j*2+t),
        .94*shade*max(0,sin(t*3.46+j)),gold);
    },.013*shade+.008*breeze,1.2*shade,.84*offer-.8*open,.38*shade-.16*offer,
    offer>.56,-.73*shade+.43*open,{chew:offer*speak(t),outer:[true,false]});
}

// 软瘪的兔耳泳圈要分三次打足气，球囊被挤扁时，气沿导管向气嘴移动。
function rabbitRing(t,k){
  let pump=0,fill=0;
  for(const a of [1.69,3.18,4.64]){
    pump+=pulse(t,a,.66);
    fill+=ease(a-.42,a+.67,t)/3;
  }
  const test=pulse(t,6.26,.54),show=hold(t,6.27,7.06,7.89,8.72);
  const x=-6,y=25-5*show+1.18*pump;
  const w=15+7*fill-test*1.8,h=4+8*fill;
  const bx=28-3*pump-3*show,by=16+2*pump-2*show;
  const valve=x+w-1;
  return pose(k,[[x-w+1,y],[bx+4,by+7]],
    c=>{
      curve(c,teal,'#b6f8ed',3.8,bx+1,by+8,bx-5,by+27,valve,y+6);
      at(c,bx,by,0,()=>{
        oval(c,0,0,9.1,12.4,tint(c,-10,20,'#fbb282','#f16889'),plum,1.47);
        box(c,-2.8,8,5.6,5,1.2,gold,plum,1.09);
        stroke(c,pearl,1.42,-3,-6,-5,-2);
      },1-.32*pump,1+.08*pump);
      at(c,x,y,0,()=>{
        const tube=4.8+7.22*fill;
        oval(c,0,2,w,h,null,plum,tube+2.95);
        oval(c,0,2,w,h,null,tint(c,-h,2*h,'#ffd9ef','#f47e97'),tube);
        for(let i=0;i<6;i++){
          const a=i*tau/6+.23;
          c.beginPath();c.ellipse(0,2,w,h,0,a,a+.36);
          finish(c,null,i%2?'#ffe693':'#fff5f0',tube-.84);
        }
        path(c,'M-11 10Q-8 14 3 14',null,fill>.92?'#fffce8':'#ffffff00',1.36);
        box(c,w-4,3,6,5.1,1,'#a2efe9',teal,1.14);
        if(pump>.03)bead(c,w-1,6,2*pump,pearl,teal);
        at(c,-6,-h-2,.12*sin(t*4.4)*fill,()=>{
          for(const s of [-1,1])at(c,4*s,-5,s*(.65-.36*fill),()=>{
            oval(c,0,-5,3.5,8.63,pearl,plum,1.32);
            oval(c,0,-6,1.65,5.22,'#ed8da8');
          });
          oval(c,0,0,10,8.3,tint(c,-7,15,'#fffdf7','#ffe2bd'),plum,1.46);
          for(const s of [-1,1]){
            oval(c,4.4*s,-.5,1.11,1.66,plum);
            oval(c,6.1*s,2,1.94,1.1,'#f8889f');
          }
          path(c,'M-2 2Q-1 4 0 2Q1 4 2 2',null,plum,1);
        },.62+.38*fill,.4+.6*fill);
      });
    },
    c=>gleam(c,x+w,y-11,1.53*pulse(t,5.46,.69)),.021*pump-.032*show,
    .54*pump-1.21*show,1.23*pump-.78*show,.41+.36*pump+.16*test,show>.46,-.4+.65*pump);
}

function scallop(c,x,y,r,s,col){
  at(c,x,y,r,()=>{
    path(c,'M-2 1L-8 -6Q-11 -11 -6 -12Q-4 -17 0 -14Q4 -17 6 -12Q11 -11 8 -6L2 1Z',
      tint(c,-15,16,pearl,col),plum,1.27);
    for(let i=-1;i<=1;i++)stroke(c,'#b26a76',.92,0,-1,5*i,-11);
    box(c,-3,0,6,3,1,'#ffcb86',cocoa,1.18);
    oval(c,-5,-10,1.26,.91,'#ffffff');
  },s,s);
}
// 补齐中间一串，再提起两端。三个坠子错开摆动，在碰撞处闪光。
function windChime(t,k){
  const string=ease(1.07,3.32,t),release=ease(3.69,4.68,t);
  const lift=hold(t,4.49,5.48,7.63,8.72),ring=lift*sin(t*4.33);
  const x=-3+2*ring,y=20-4.6*lift;
  const tx=mix(29,x+3,string),ty=mix(20,y,string);
  const left=[x-21,y+1.4],right=[mix(tx+6,x+21,release),mix(ty+1.6,y+1.4,release)];
  return pose(k,[left,right],
    c=>{
      curve(c,cocoa,'#d9956a',5.78,x-24,y+1,x,y-4,x+24,y+1);
      for(const s of [-1,1])bead(c,x+23*s,y+1,3.72,gold,plum);
      for(let j=0;j<3;j++){
        const middle=j===1,px=middle?tx:x+(j-1)*15,py=middle?ty:y;
        const a=(middle?.236:.32)*lift*sin(4.33*t-.67*j)+.045*sin(t*3+j);
        at(c,px,py,a,()=>{
          const len=middle?39:29;
          stroke(c,plum,1.6,0,-1,0,len+8);
          for(let i=0;i<3;i++)bead(c,0,5+i*(middle?6.8:4.2),i===1?2.44:1.88,i===1?gold:'#81e3df',teal);
          scallop(c,0,len,0,middle?1:.82,j===0?'#fb92b5':middle?'#ffbd6e':'#9adec7');
          drop(c,0,len+7,.78);
        });
      }
      if(string>.9)at(c,x+3,y-.81,0,()=>{
        for(const s of [-1,1])oval(c,s*4,-1,4.35,2.78,'#fc9dbc',plum,1.05,-.49*s);
        bead(c,0,0,2.35,gold,plum);
      },release,release);
    },c=>{
      for(let i=0;i<2;i++)gleam(c,x-3+11*i,y+26,1.26*lift*max(0,(i?1:-1)*ring));
    },.031*ring,1.76*ring,.83*string-1.55*lift,.65-.44*lift,lift>.72,.67*(1-string)-.33*ring);
}

// 遮阳棚下的手摇刨冰机。固定车架上的轴承与掌心共用曲柄圆心，雪花从出料口落到碗中。
function shaveIce(t,k){
  const work=hold(t,.84,1.49,5.02,5.62),ready=ease(1.15,5.23,t);
  const lift=hold(t,5.83,6.86,7.93,8.91);
  const turn=tau*4*ease(.72,5.82,t),sway=.012*sin(turn)*work-.026*lift;
  const shift=-1.3*lift,dropY=.79*sin(turn)*work;
  const arm=fixed(k,47,sway,shift,dropY),x=-9-15*lift,y=31-9*lift;
  const hx=26+6*cos(turn),hy=17+6*sin(turn);
  const stand=c=>{
    oval(c,0,96,40,3.8,'#47264e3b');
    for(const s of [-1,1]){
      bead(c,s*28,88,8.7,'#69728b',metal);
      bead(c,s*28,88,4.34,gold,cocoa);
    }
    box(c,-36,49,72,34,5,tint(c,49,34,'#ffecbf','#ff9f85'),plum,1.67);
    for(let j=-2;j<=2;j++)box(c,13*j-3,51,6,29,1,'#fff2e0',null);
    box(c,-40,44,80,7,2.85,'#8c5267',plum);
    box(c,-39,44,78,3,1,'#ffc68f',null);
    oval(c,0,67,16.1,12.7,'#fffce9',plum,1.29);berry(c,0,68,.12,1.43);
    box(c,10,4,20,38,4,'#b75c7d',plum,1.63);
    box(c,6,39,29,5,1.45,'#f8c881',plum);
    box(c,2,-7,23,15,3,'#acf3fe',teal,1.39);
    box(c,0,-10,27,5,2,'#fc97a8',plum,1.48);
    for(const s of [6,14])stroke(c,'#fff',1.53,s,2,s+3,-2);
    path(c,'M-3 4H29V16H5L0 21H-10L-6 14Z',tint(c,3,18,'#fff2bf','#ef8196'),plum,1.45);
    bead(c,26,17,6.6,'#d0e5f8',metal);
    line(c,metal,gold,4.8,26,17,hx,hy);
    bead(c,hx,hy,3.9,'#f99e64',cocoa);
    if(work>.05)for(let i=0;i<8;i++){
      const p=(t*2.47+i*.39)%1;
      oval(c,-5-4*p+3*cos(i*2),20+10*p,1.58,1.11,'#fff9eb','#90bed1',.6);
    }
    at(c,x,y,0,()=>{
      if(ready>.02)at(c,0,1,0,()=>{
        path(c,'M-13 0Q-14 -9 -9 -10Q-7 -16 0 -15Q5 -17 9 -10Q14 -10 14 0Z',
          tint(c,-15,16,'#fff','#fec6d0'),'#aa7691',1.28);
        path(c,'M-11 -5Q-9 -11 -6 -8Q-1 -4 3 -8Q6 -11 9 -6',null,'#eb6685',2.64);
        berry(c,-2,-15,-.28,.88);
      },1,ready);
      path(c,'M-16 0Q-12 13 -4 13H4Q12 13 16 0Z',tint(c,0,13,'#d0ffff','#63b9cb'),teal,1.43);
      stroke(c,'#fff',1.54,-9,5,-4,8);
    });
  };
  return pose(k,[arm.grip(x-12,y-3),arm.grip(hx,hy)],null,c=>gleam(c,x+11,y-17,1.28*lift),
    sway,shift,dropY,.72-.43*lift,lift>.6,.51*work-.41*lift,{ground:true,stand,chew:lift*speak(t)});
}

// 芙提雅 · 泳池护卫。试纸先入水，变色后沿管壁的色阶逐一比对。
function waterTest(t,k){
  const align=hold(t,.56,1.49,3.84,4.8),immerse=hold(t,1.49,2.35,3.24,3.84),read=hold(t,4.74,5.55,7.25,8.3);
  const result=ease(2.42,3.54,t),match=hold(t,5.92,6.44,7.34,7.96);
  const x=-10,y=26.5-4*read;
  const u=mix(11,x-2,align)+.65*sin(t*7)*immerse;
  const v=mix(4.7,y+1.3,immerse)+.75*sin(t*6)*immerse+read*(17-2.7*match);
  const hx=31-18*align-7*immerse-4*read,hy=21-5*align-8.6*immerse-2*read;
  const r=Math.atan2(hy-v,hx-u),len=Math.hypot(hx-u,hy-v)+5;
  return pose(k,[[x-10,y],[hx,hy]],
    c=>{
      at(c,x,y,0,()=>{
        box(c,-11,-11,22,29,4,tint(c,-11,29,'#edfefe','#c7d8ec'),metal,1.63);
        oval(c,0,-11,11.7,3.55,'#6cacc6',teal,1.29);
        box(c,-9,-6,18,22,2,'#5bcbe7',null);
        oval(c,0,-6,9,2.45,'#c1ffff',null);
        for(let j=0;j<5;j++)stroke(c,teal,.94,-9,-7+j*4,j%2?-6:-4,-7+j*4);
        box(c,7,-13,9,20,1.5,pearl,plum,1.05);
        for(const [i,col] of ['#ffbb59','#55dab3','#8794ee'].entries())box(c,8.5,-11+5.66*i,6,4.4,.9,col,null);
      });
      at(c,u,v,r,()=>{
        box(c,-1,-2.66,len,5.32,.9,pearl,metal,1.01);
        box(c,0,-2,5.5,4,.79,result>.7?'#55dab3':result>.32?'#a2f2b8':'#e9d3ac',null);
        stroke(c,'#ea7357',1.3,8,-1,8,1);
      });
      if(v>y-11&&align>.98)at(c,x,y,0,()=>{
        path(c,'M-11 -11Q0 -5 11 -11',null,teal,1.36);
        box(c,-9,-6,18,19,1,'#83e7ff73',null);
        stroke(c,'#d8ffff',1.12,-7,-5,3,-5);
        for(let j=0;j<3;j++){
          const s=(t*.93+j/3)%1;
          oval(c,2*j-2,9-10*s,1.14,1.23,null,'#e5ffff',1);
        }
      });
    },
    c=>{
      if(match>.01)at(c,x+11.5,y-3,0,()=>{
        c.globalAlpha*=match;
        box(c,-4.9,-3.1,10,6,1,null,teal,1.53);
        gleam(c,6,-5,1.36,pearl);
      });
    },-.026*immerse+.03*read,-1.17*immerse,1.47*immerse-.84*match,.43+.45*(immerse+read),
    match>.72,.64*read-.33*immerse,{chew:read*match*speak(t)});
}

// 训练用橙色救生浮筒。放绳、送出、落水、收绳和接住共用同一个连续轨迹。
function lifeLine(t,k){
  const draw=hold(t,.77,1.56,1.64,2.42),launch=ease(2.14,3.32,t);
  const reel=ease(4.16,6.4,t),water=hold(t,3.08,3.38,6.72,7.6);
  const pickup=ease(5.87,7.46,t),span=launch*(1-pickup);
  const pull=hold(t,4.12,4.42,6.72,7.19),beat=pull*sin(8.4*t);
  const raise=hold(t,1.62,2.29,2.52,3.58),grab=hold(t,6.74,7.35,8.26,9.23);
  const hx=26+13*raise+6*pull+3.1*beat-5*draw;
  const hy=21-25*raise+3*draw-5*pull+2*beat-4*grab;
  const landing=69.5,surfaceX=mix(landing,43,reel);
  const px=mix(hx,surfaceX,span),py=mix(hy,72+1.69*sin(4*t),span)-32*sin(launch*PI);
  const angle=.59+.35*draw-1.67*span+.15*water*sin(4.1*t);
  const ax=px+15*sin(angle),ay=py-15*cos(angle);
  const lx=-25+5*beat,ly=22-2.4*beat;
  return pose(k,[[lx,ly],[hx,hy]],
    c=>{
      if(water>.01)at(c,surfaceX,75,0,()=>{
        c.globalAlpha*=water;
        oval(c,0,2,28,5,'#57c8f6a4','#3898bf',1.27);
        oval(c,0,2,18,2.68,null,'#e4ffff',1.3);
        for(let j=0;j<3;j++){
          const p=(.7*t+j/3)%1;
          stroke(c,'#79dbf5',1.58,19+4*p,5*j-1,24+7*p,5*j-1);
        }
      });
      at(c,lx+5,ly-3,.28*beat,()=>{
        for(let i=0;i<4;i++){
          const r=.68*span;
          oval(c,0,i*2,8-r,10-r,null,cocoa,2.98);
          oval(c,0,i*2,8-r,10-r,null,'#ffcf74',1.45);
        }
      });
      curve(c,cocoa,'#ffe291',3,lx+9,ly,(lx+ax)*.5+4*beat,42+20*span,ax,ay);
      at(c,px,py,angle,()=>{
        curve(c,metal,pearl,3.7,-3,-13,-15,-3,-5,11);
        box(c,-7,-18,14,36,6.94,tint(c,-18,36,'#ffb047','#fa603a'),cocoa,1.68);
        for(const s of [-1,1])box(c,-6.76,s*10-2.18,13.52,4.36,1,pearl,cocoa,.93);
        box(c,-4.1,-5.5,8.2,11,2,'#dc4a36',cocoa,1.14);
        stroke(c,pearl,1.66,0,-3.4,0,3.4);
        stroke(c,pearl,1.66,-2.6,0,2.6,0);
      });
    },
    c=>{
      spray(c,landing,73,(t-3.21)/.86);
      if(water>.02)at(c,surfaceX,78,0,()=>{
        c.globalAlpha*=water*(1-pickup);
        path(c,'M-20 0Q-15 -4 -9 0T2 0T14 0Q18 -3 21 0',null,'#95ecff',2.6);
      });
      for(let j=0;j<3;j++){
        const p=(t-6.42-.19*j)/.63;
        if(p>0&&p<1)drop(c,px+4*(j-1),py+10+39*p*p,.61*sin(p*PI));
      }
      gleam(c,px+9,py-14,1.51*pulse(t,7.68,.51),pearl);
    },.046*raise-.029*draw+.027*beat,1.95*raise-1.5*draw+.88*beat,
    .84*draw-1.57*raise+.8*beat,.24+.64*water,grab>.7,.83*launch-.72*reel,
    {ground:true,outer:[false,true]});
}

// 泳池边的两段短哨、一段长哨。哨嘴从右侧沿弧线上扬，最终停在该套装的口型锚点。
function whistle(t,k){
  const up=hold(t,.94,2.06,3.55,4.4)+hold(t,4.76,5.68,6.92,7.76);
  const sound=pulse(t,2.44,.29)+pulse(t,3.16,.33)+hold(t,5.87,6.06,6.58,6.79);
  const guide=hold(t,.45,1.24,7.01,8.07);
  const wind=guide*sin(5.1*t),salute=pulse(t,7.68,.62);
  const x=mix(2,-2.4,up),y=mix(15,-25.86,up);
  const angle=.1+.39*up,len=34+9*up;
  const hx=x+len*cos(angle)-4.5*sin(angle),hy=y+len*sin(angle)+4.5*cos(angle);
  const lx=-27-10*guide-2.15*wind,ly=22-14*guide-7*sound+2.14*wind;
  return pose(k,[[lx,ly],[hx,hy]],
    c=>{
      at(c,lx,ly,-.39-.34*guide+.21*wind,()=>{
        line(c,metal,gold,4,0,7,0,-40);
        bead(c,0,-40,3,gold,cocoa);
        const w=26+3.2*wind;
        c.beginPath();c.moveTo(-1,-38);c.quadraticCurveTo(-13,-43+3*wind,-w,-37);
        c.lineTo(-w+6,-28);c.lineTo(-w,-18);c.quadraticCurveTo(-12,-23+3*wind,-1,-18);c.closePath();
        finish(c,'#fc6357',cocoa,1.46);
        stroke(c,pearl,3.24,-4,-34,-17,-23);
      });
      // 胸前挂套接住原画上的哨绳，取出哨子时仍留在颈带上。
      box(c,-6.7,5,13.4,16,2.5,'#293957',metal,1.23);
      box(c,-4.8,7.2,9.6,3.4,1,gold,cocoa,.96);
      stroke(c,'#95d9ff',1.24,-3.5,14,3.5,14);
      stroke(c,'#95d9ff',1.24,-3.5,17,.5,17);
      curve(c,teal,'#87e9f2',2.7,0,7,5,45-8*up,hx,hy);
      at(c,x,y,angle,()=>{
        path(c,'M0 -3H13L17 -7L21 -7V7L12 4L0 3Z','#ffe080',cocoa,1.35);
        box(c,6,-4,5,2.6,.78,metal,null);
        curve(c,metal,gold,5.36,22,0,len-1,-4,len+1,6);
        bead(c,18,0,8.63,tint(c,-8,16,'#fff3a3','#f78f41'),cocoa);
        bead(c,19,0,4,'#fdcc58',cocoa);
        box(c,len-5,0,6.5,10,2.6,'#f88853',cocoa,1);
      });
    },
    c=>{
      if(sound>.01){
        c.save();c.globalAlpha*=sound;
        for(let j=0;j<3;j++){
          c.beginPath();c.arc(20,-19,10+5*j+2*sound,-1.18,-.18);finish(c,null,'#fdd055',2);
        }
        c.restore();
      }
    },-.033*guide+.027*salute,-1.28*guide,1.54*sound-.58*guide,
    .46*(1-up)+.22*salute,salute>.45,-.61*guide,{chew:.37*sound,outer:[true,true]});
}

// 小老师演示浮力。左手改变进水量，右手缓缓退回，潜艇先下潜再上浮。
function submarine(t,k){
  const dive=hold(t,1.18,3.41,5.08,7.76),move=ease(1.05,7.89,t);
  const pressure=hold(t,.75,1.72,2.48,4.29),vent=hold(t,4.75,5.72,6.69,7.64);
  const sx=-23+46*move,sy=35+22*dive+.85*cos(t*4),r=.29*pressure-.29*vent;
  const sway=.02*(2*move-1),shift=1.39*(2*move-1),dropY=1.05*dive;
  const grip=fixed(k,44.4,sway,shift,dropY);
  const lx=-29+7*pressure,ly=16+5*pressure,hx=26+3*vent,hy=17+6*vent;
  const stand=c=>{
    oval(c,0,94,46,3,'#45263f33');
    for(const s of [-1,1]){
      box(c,33*s-4,70,8,22,1.5,'#728caf',metal,1.61);
      box(c,33*s-8,89,16,5,1.68,'#57738b',metal,1.56);
    }
    box(c,-44,24,88,48,6,tint(c,24,48,'#d4fcfc','#499bcd'),teal,1.67);
    box(c,-42,32,84,37,4,tint(c,32,36,'#9df8f4','#3787cc'),null);
    for(let i=0;i<5;i++)stroke(c,teal,1.26,-41,37+6*i,i%2?-38:-35,37+6*i);
    for(let i=0;i<12;i++){
      const q=(t*.46+i*.36)%1;
      oval(c,33*sin(i*2.4)+cos(t*4),65-31*q,1.27,1.27,null,'#d5ffff',1.02);
    }
    at(c,sx,sy,r,()=>{
      stroke(c,metal,4,-13,0,-18,0);
      oval(c,-18,0,1.97,1+4.11*abs(sin(t*9)),gold,cocoa,1.31);
      line(c,metal,pearl,3.5,-1,-5,-1,-12,4,-12);
      box(c,-6,-9,11,6,1.45,'#ff9951',cocoa);
      box(c,-14,-6.5,29,13,6.47,tint(c,-6,12,'#fff6a0','#f89b39'),cocoa,1.45);
      for(let j=-1;j<=1;j++)bead(c,j*7,0,2.61,'#64cce7',metal);
    });
    for(let j=0;j<3;j++){
      const p=(t*1.27+j/3)%1;
      if(vent>.1)oval(c,sx-7+5*j+2*cos(p*6),mix(sy-9,29,p),1+1.31*p,1+1.31*p,
        '#b1ffffab','#e5ffff',1.04);
    }
    box(c,-46,68,92,8,2.6,'#6f8dac',metal,1.59);
    box(c,-46,23,92,5.74,2.4,'#b7dde3',teal);
    stroke(c,'#e7ffff',1.34,-41,31,-18,32,0,31,18,32,41,31);
    for(const s of [-1,1])bead(c,s*40,72,1.55,pearl,metal);
    for(let j=0;j<6;j++)box(c,-15+j*5.1,70,3.61,4,.76,dive>(j+.32)/6?'#a6fff4':'#2c5279',null);
    stroke(c,'#ffffffac',2.63,37,33,37,49);
  };
  const controls=grip.local(c=>{
    for(const s of [-1,1]){
      const x=s<0?lx:hx,y=s<0?ly:hy;
      const dx=x-21*s,dy=y-27,d=Math.hypot(dx,dy);
      const topX=x+9.7*dx/d,topY=y+9.7*dy/d;
      line(c,metal,aqua,5,21*s,27,topX,topY);
      bead(c,topX,topY,5.84,s===1?'#45c9ba':'#fc8654',metal);
      bead(c,21*s,27,3.25,pearl,metal);
    }
  });
  return pose(k,[grip.grip(lx,ly),grip.grip(hx,hy)],controls,
    c=>gleam(c,26,23,pulse(t,7.96,.49)*1.29),sway,shift,dropY,.43+.48*dive,
    t>7.76&&t<8.66,.7*(2*move-1),{ground:true,stand,chew:(pressure+vent)*speak(t)});
}

// 肴 · 女仆。把柜台上的猫头鹰摆件掸干净，顺便和它一起眯眼。
function dust(t,k){
  const brush=hold(t,.82,1.87,5.28,6.34),sleep=pulse(t,4.89,.88);
  const clean=hold(t,6.03,6.87,7.86,8.71),beat=brush*sin(5.27*t);
  const x=-9+2*clean,y=21-3*clean+.78*sleep;
  const u=mix(12,x+1+9.7*beat,brush),v=1.5+2.5*abs(beat)-2*clean+sleep*3;
  const hx=31-8*brush+6*beat,hy=20+4*beat-2.6*clean;
  const angle=Math.atan2(hy-v,hx-u),len=Math.hypot(hx-u,hy-v);
  return pose(k,[[x-13,y+5],[hx,hy]],
    c=>{
      at(c,x,y,0,()=>{
        box(c,-14,4,28,6,2.4,'#bc7955',cocoa,1.35);
        path(c,'M-10 5Q-17 -1 -12 -13L-13 -20L-6 -16Q0 -18 6 -16L13 -20L12 -12Q16 -1 10 5Z',
          tint(c,-17,22,'#ffe2ac','#b97b54'),cocoa,1.57);
        for(const s of [-1,1]){
          oval(c,s*5.3,-7,6.5,6,pearl,cocoa,1);
          if(sleep>.23)at(c,5.3*s,-7,0,()=>path(c,'M-3 0Q0 3 3 0',null,metal,1.37));
          else bead(c,5.3*s,-7,2.13,metal,metal);
          oval(c,s*10.2,1,2.45,4.73,'#b9734f',cocoa,1.21,.41*s);
          oval(c,s*4.1,5,3.1,1.7,gold,cocoa,1.13);
        }
        path(c,'M-3 -4L0 0L3 -4L0 -6Z',gold,cocoa,1.18);
        if(clean<1){
          c.save();c.globalAlpha*=1-ease(1,5.6,t);
          for(let i=0;i<6;i++)oval(c,-8+3.1*i,-14+1.7*cos(i*2),2.2,1.6,'#a59da3');c.restore();
        }
      });
      at(c,u,v,angle,()=>{
        line(c,cocoa,'#dd945f',5.43,3,0,len+6,0);
        for(let j=-2;j<=2;j++)at(c,7,0,j*.27-.14*beat,()=>{
          path(c,'M0 -2Q-8 -8 -18 0Q-8 8 0 2Z',
            j%2?'#d1b7db':'#fcf2ef','#775476',1.14);
          stroke(c,'#a286b7',.91,-3,0,-14,0);
        },1-.11*abs(j),1);
        box(c,5,-4.56,5.42,9.12,1.36,gold,cocoa,1.12);
      });
    },
    c=>{
      if(brush>.03)for(let j=0;j<6;j++){
        const p=(t*1.54+j*.36)%1;
        c.save();c.globalAlpha*=brush*sin(p*PI);
        oval(c,x-8-14*p,y-16-11*p+3*sin(j),1.51,1.38,'#e5cea8','#997a78',.8);c.restore();
      }
      gleam(c,x-11,y-15,1.56*pulse(t,6.78,.62));
      gleam(c,x+8,y+3,1.31*pulse(t,7.44,.61));
    },.041*sleep+.014*beat,-1.21*clean+.64*beat,1.65*sleep-.85*clean,
    .51+.36*sleep,sleep>.49||clean>.67,-.56*brush-.32*clean);
}

// 忙完也要吃顿热饭。瓶嘴先点两只眼睛，再沿二次曲线挤出一个笑脸。
function omelette(t,k){
  const approach=hold(t,.75,1.68,5.98,7.14);
  const left=ease(1.71,2.06,t),across=ease(2.13,2.79,t),right=ease(2.84,3.17,t);
  const lower=ease(3.28,4.05,t),draw=ease(4.08,5.92,t);
  const serve=hold(t,6.81,7.54,8.48,9.31);
  const x=-4+3*serve,y=21-3.31*serve;
  const localX=mix(-5+10*across,-8+16*draw,lower);
  const localY=mix(-7,-2+16*draw*(1-draw),lower);
  const tx=mix(11,x+localX,approach),ty=mix(4,y+localY,approach);
  const squeeze=pulse(t,1.87,.27)+pulse(t,2.99,.27)+hold(t,4,4.18,5.76,6.02);
  const hy=19+4.12*lower*approach+1.31*squeeze;
  const hx=tx+Math.sqrt(27.6*27.6-(hy-ty)**2);
  const sauce='#ce3536';
  return pose(k,[[x-20,y+4],[hx,hy]],
    c=>{
      at(c,x,y,0,()=>{
        oval(c,0,3,23,15,pearl,plum,1.7);
        oval(c,0,.5,22,13,'#ffe9d9',cocoa,1.16);
        oval(c,-1,0,19,11.5,'#ab5540',cocoa,1.1);
        for(let j=0;j<4;j++)oval(c,-16+10*j,7+2*cos(j),3.3,1.46,pearl);
        path(c,'M-18 0C-17 -21 16 -21 17 -1Q11 10 -3 7Q-14 7 -18 0Z',
          tint(c,-15,23,'#fff78f','#ffb73d'),'#a65c33',1.27);
        path(c,'M-12 -7Q-10 -11 -5 -11',null,'#fffde6',1.7);
        for(let i=0;i<4;i++)oval(c,11+2*i,7-2*i,2.27,2.07,i===2?'#fa6c41':'#9fd65b','#934636',.91);
        if(left>0)oval(c,-5,-7,1.92*left,2.4*left,sauce);
        if(right>0)oval(c,5,-7,1.92*right,2.4*right,sauce);
        if(draw>.001){
          c.beginPath();c.moveTo(-8,-2);
          c.quadraticCurveTo(-8+8*draw,-2+8*draw,-8+16*draw,-2+16*draw*(1-draw));
          finish(c,null,sauce,2.64);
        }
      });
      at(c,tx,ty,Math.atan2(hy-ty,hx-tx),()=>{
        path(c,'M0 0L9 -3V3Z',sauce,cocoa,1.13);
        box(c,7,-4,4.24,8,1,pearl,cocoa,1.09);
        path(c,'M11 -3Q13 -9 18 -8H31Q37 -8 37 -2V2Q37 8 31 8H18Q13 9 11 3Z',
          tint(c,-7,14,'#ff9379','#d94145'),cocoa,1.43);
        box(c,14,-7.5,8,15,1,pearl,cocoa,1);
        bead(c,18,0,2.81,'#ef5946',cocoa);
        stroke(c,'#ffb598',1.2,25,-4,30,-4);
      },1,1-.12*squeeze);
    },
    c=>{
      if(serve>.1)for(const s of [-1,1])at(c,x+s*8,y-20,0,()=>{
        c.globalAlpha*=serve*.83;
        path(c,'M0 0Q-3 -2 0 -6Q3 -9 0 -12',null,'#fff1c9',1.61);
      });
    },.021*across-.046*serve,1.44*serve,1.32*squeeze-1.3*serve,
    .37+.38*approach,serve>.53,-.32+.52*across-.31*serve,{chew:serve*speak(t)});
}

// 小费存钱罐。往投币口推入两枚，最后捧起罐子摇一摇，听听响动。
function tips(t,k){
  const cycle=t<3.05?t-.67:t-3.05;
  const move=hold(cycle,.34,1.17,1.56,2.14),insert=ease(1.13,1.72,cycle);
  const hug=hold(t,5.27,6.06,7.89,8.81),test=hold(t,6.07,6.43,7.2,7.83);
  const shake=test*sin(t*13.5),x=-5+2*shake-1.6*hug,y=22-6*hug+1.5*shake;
  const r=-.08*hug+.12*shake;
  const cx=mix(23,x+5,move),cy=mix(10,y-17,move)+11*insert;
  const right=[mix(cx+6,x+18,hug),mix(18-4*move,y+4,hug)];
  return pose(k,[[x-15,y+4],right],
    c=>{
      if(cycle>0&&insert<1){
        c.save();c.globalAlpha*=ease(.02,.3,cycle);
        at(c,cx,cy,.29*(1-move),()=>{
          bead(c,0,0,6.1,gold,cocoa);
          oval(c,0,0,4,4,null,'#c77c34',1);
          stroke(c,'#b56438',1.3,-1,-1,1,-3,1,3);
        },1-.36*move,1);
        c.restore();
      }
      at(c,x,y,r,()=>{
        path(c,'M14 1Q23 0 21 -6C20 -9 16 -5 19 -4Q23 -2 25 -6',null,cocoa,1.9);
        for(const s of [-1,1])box(c,s*9-3.6,8,7,7,2.6,'#d97180',cocoa,1.17);
        oval(c,0,0,18,13.48,tint(c,-13,26,'#ffc3b5','#ef8998'),cocoa,1.58);
        for(const s of [-1,1])at(c,0,0,0,()=>{
          path(c,'M8 -11Q16 -18 15 -13L14 -7Z','#ed8994',cocoa,1.19);
          if(hug>.5)path(c,'M5 -2Q7 -5 9 -2',null,metal,1.42);
          else bead(c,7,-2,1.64,metal);
          oval(c,8.5,1.5,1.98,1.31,'#f0617a');
        },s,1);
        stroke(c,plum,2.65,-1,-11,9,-11);
        oval(c,0,3.3,5.31,3.88,'#fdb3a9',cocoa,1.26);
        for(const s of [-1,1])oval(c,2*s,3.3,.75,1.5,cocoa);
        for(let i=0;i<2;i++){
          const flash=pulse(t,2.24+2.38*i,.41);
          gleam(c,4+i*4,-15,1.23*flash);
        }
      });
    },c=>{
      if(test>.05)for(const s of [-1,1])at(c,x+s*24,y,0,()=>{
        c.globalAlpha*=test;
        path(c,'M1 -6Q6 -1 1 5M5 -8Q11 -1 5 6',null,'#f8b55a',1.58);
      },s,1);
    },-.038*hug+.013*shake,-1.31*hug+.79*shake,-.61*hug+.45*shake,
    .62-.5*hug,t>7.22&&t<8.01,.31-.79*hug);
}

// 门牌在横轴上转动，背面文字独立绘制，正反两面都不会镜像。
function closed(t,k){
  const loose=hold(t,.84,1.69,2.36,3.16),flip=ease(2.82,4.27,t);
  const secure=hold(t,4.24,4.95,5.44,6.14),reach=loose+secure;
  const lower=hold(t,6.05,6.82,7.93,8.91),swing=lower*sin(t*3.6);
  const y=19+4*lower,x=1.44*swing,r=.054*swing;
  const cosA=cos(PI*flip),night=flip>=.5;
  const point=(a,b)=>[x+a*cos(r)-b*sin(r),y+a*sin(r)+b*cos(r)];
  const knob=16+6*ease(1.57,2.27,t)-6*ease(4.89,5.31,t);
  return pose(k,[point(-25,1),point(mix(25,knob,reach),mix(1,5,reach))],
    c=>at(c,x,y,r,()=>{
      path(c,'M-19 -11L0 -27L19 -11',null,cocoa,2.68);
      path(c,'M-19 -11L0 -27L19 -11',null,gold,1.15);
      bead(c,0,-27,2.71,gold,cocoa);
      for(const s of [-1,1])box(c,s*25-2.78,-14,5.56,28,2.62,'#ad6952',cocoa,1.42);
      box(c,-26,-17,52,6,2.48,'#c07854',cocoa,1.33);
      box(c,-25,-2,50,4,1,gold,cocoa,1.13);
      at(c,0,0,0,()=>{
        box(c,-22,-11,44,22,2.54,night?'#494466':'#fff3c7',cocoa,1.52);
        box(c,-20,-9,40,18,1,null,night?'#ffd582':'#d8925c',.94);
        if(night){
          path(c,'M-14 -6C-23 -1 -14 10 -8 2Q-14 3 -14 -6Z',gold,null);
          gleam(c,-10,-4,.56,pearl);
        }else{
          path(c,'M-18 2Q-17 -7 -9 -4L-7 2Z',gold,cocoa,.94);
          stroke(c,cocoa,1.39,-18,3,-7,3);
          bead(c,-13,-5,1.16,gold,cocoa);
        }
        c.fillStyle=night?pearl:cocoa;c.textAlign='center';c.textBaseline='middle';
        c.font='bold 8px "Microsoft YaHei", sans-serif';
        c.fillText(night?'休息中':'营业中',5,.6,22);
      },1,max(.031,abs(cosA)));
      box(c,knob-3,3,7,4.6,1.51,gold,cocoa,1.11);
    }),c=>gleam(c,-15,y-5,1.37*pulse(t,5.58,.66)),.036*lower,
    1.44*swing,1.86*lower,.42*reach+.52*lower,lower>.62,.49*reach,
    {chew:speak(t)*pulse(t,6.66,.86)});
}

// 肴 · 暖雾凝眸。一小桶热水。水舀从水面提起，水柱只在舀口朝下时接通。
function footBath(t,k){
  const dip=hold(t,.58,1.53,2,3.21),pour=hold(t,3.12,4.02,5.28,6.34);
  const flow=hold(t,3.82,4.22,5,5.78),rest=hold(t,6.49,7.05,8.26,9.06);
  const sway=-.023*dip+.041*rest,shift=.77*dip+1.58*rest,dropY=.9*dip+1.8*rest;
  const arm=fixed(k,43.4,sway,shift,dropY);
  const hx=31-6*dip-2*pour,hy=17+9*dip+1.3*rest;
  const a=2.29-.46*dip+.16*pour;
  const x=hx+33*cos(a),y=hy+33*sin(a),r=-1.03*pour;
  const lipX=x-10*cos(r)+4*sin(r),lipY=y-10*sin(r)-4*cos(r);
  const stand=c=>{
    oval(c,0,92,35,3,'#48294444');
    path(c,'M-31 63L-25 89Q0 97 25 89L31 63Z',tint(c,63,30,'#f6bf79','#bf6c52'),cocoa,1.63);
    for(let j=-3;j<=3;j++){
      stroke(c,'#97563e',1.01,j*8,67,j*6.8,91-abs(j));
      stroke(c,'#ffd397',1.08,j*8+2,69,j*6.8+1.7,87-abs(j)*.7);
    }
    for(const v of [0,11])at(c,0,74+v,0,()=>{
      const w=29-.22*v;
      curve(c,metal,'#c5d6df',4.37,-w,0,0,6,w,0);
    });
    oval(c,0,63,31,8.6,'#ffd483',cocoa,1.51);
    oval(c,0,63,28,6.4,tint(c,57,13,'#8adbd5','#5ea9b2'),teal,1.18);
    const q=t*1.8%1;
    if(flow>.01)oval(c,lipX,63,3+9*q,1+2*q,null,'#e2ffff',1.24*flow);
    for(const s of [-1,1])at(c,18*s,62+.72*cos(t*3+s),.29*s+.21*sin(t*2),()=>{
      oval(c,0,0,4.77,4.36,'#ffc757',cocoa,1.21);
      oval(c,2,-4,3.61,1.66,'#9dd382',teal,.87,-.53);
      stroke(c,pearl,1.35,-3,-.2,-2,-2);
    });
    if(flow>.01)curve(c,'#4c96af','#b2eff8',4*flow+.81,
      lipX,lipY,lipX-2,lipY+5,lipX,63);
    line(c,cocoa,'#f2b66e',5.47,x,y,hx-6*cos(a),hy-6*sin(a));
    at(c,x,y,r,()=>{
      path(c,'M-11 -4L-9 6Q0 10 9 6L11 -4Z',tint(c,-4,11,'#f6da96','#c07955'),cocoa,1.42);
      oval(c,0,-4,11,3.65,'#bb744c',cocoa,1.32);
      const full=hold(t,1.2,1.91,4.38,5.59);
      if(full>.04)oval(c,0,-4,9.3*full,2.28*full,'#9be2e2',teal,.87);
      curve(c,cocoa,pearl,2.4,-9,2,0,5,9,2);
    });
    for(let j=0;j<4;j++){
      const p=(t*.46+j*.32)%1;
      at(c,-20+j*13+1.4*cos(t+j),58-17*p,0,()=>{
        c.globalAlpha*=.83*sin(p*PI);
        path(c,'M1 0Q-3 -4 0 -8Q4 -11 0 -14',null,'#fff6dd',2.29);
      });
    }
  };
  return pose(k,[[-24,25+1.29*rest],arm.grip(hx,hy)],null,null,
    sway,shift,dropY,.56+.24*dip+.18*rest,rest>.58,.4*dip-.37*rest,{ground:true,stand});
}

// 手指先沿雾面画圆，再逐根划开八道光芒。留下的透明笔痕露出背后的暖色晨曦。
function mistSun(t,k){
  const enter=hold(t,.69,1.43,6.84,7.85);
  const trace=ease(1.44,3.32,t),spokes=8*ease(3.37,6.78,t);
  const j=Math.floor(spokes),part=spokes-j,rest=hold(t,7.22,7.86,8.39,9.14);
  const a=-PI/2+tau*trace+(j+ease(.51,1,part))*PI/4;
  const radius=5.24+4.26*pulse(part,.268,.265);
  const cx=10,cy=17.5;
  const tx=cx+radius*cos(a),ty=cy+radius*sin(a);
  const hx=mix(28,tx+6.1,enter),hy=mix(21,max(15.1,ty+1.78),enter);
  const sway=.024*enter*cos(a)-.034*rest,shift=1.32*enter+.74*rest,dropY=.88*enter*sin(a);
  const arm=fixed(k,43.4,sway,shift,dropY);
  const windowPane=arm.local(c=>{
    box(c,-30,-2,60,43,4,tint(c,-2,43,'#e7b393','#ab6654'),cocoa,1.58);
    box(c,-26,2,52,35,1.3,tint(c,2,35,'#9dc4d7','#f3ebda'),teal,1.13);
    c.save();c.beginPath();c.rect(-25,3,50,33);c.clip();
    path(c,'M-29 28L-14 12L-6 25L3 17L16 33L22 25L30 26V43H-28Z','#86afc0',null);
    path(c,'M-25 27Q-9 19 5 31Q17 21 29 26V41H-25Z','#748fa4',null);
    for(let i=-2;i<=2;i++)stroke(c,'#f9ffff4c',4.37,14*i,4,14*i-18,35);
    c.fillStyle='#edf8ef77';c.fillRect(-25,3,50,33);
    for(let i=0;i<9;i++){
      const p=(t*.136+i*.47)%1;
      const x=-22+3.2*i+2*cos(i*3);
      stroke(c,'#f5ffffb8',1.05,x,33*p-6,x,33*p);
      drop(c,x,33*p+1,.38);
    }
    c.restore();
    box(c,-19,2,3,35,.72,'#c68364',cocoa,.78);
    for(const s of [-1,1])bead(c,s*27,19,1.69,gold,cocoa);
    if(trace>.001){
      c.beginPath();c.arc(cx,cy,5.24,-PI/2,tau*trace-PI/2);
      finish(c,null,'#d27c43',3.41);finish(c,null,'#ffe385',1.94);
    }
    for(let i=0;i<8;i++){
      const p=ease(0,.268,spokes-i);
      if(p<.01)continue;
      at(c,cx,cy,i*PI/4,()=>{
        line(c,'#d27c43','#ffe385',2.67,0,-7,0,-7-p*2.5);
      });
    }
    if(rest>.01)oval(c,cx,cy,3.9*rest,3.9*rest,'#ffe68b');
  });
  return pose(k,[arm.grip(-26,20),arm.grip(hx,hy)],windowPane,
    arm.local(c=>gleam(c,cx+8,cy-8,rest*1.5,pearl)),sway,shift,dropY,.43+.18*enter,
    rest>.48,.53*enter,{ground:true});
}

// 湿毛巾两端反向绞动。折纹、毛边、拧出的水珠都取自同一条中心线。
function wring(t,k){
  const work=hold(t,.91,1.78,4.72,5.82);
  const twist=work*sin(4.71*(t-1.16)),pull=abs(twist);
  const warm=hold(t,5.61,6.78,7.74,8.89);
  const y=21-5*warm,half=23-6*pull-5*warm;
  const point=u=>[half*u,y+5.6*twist*u-13*warm*(1-u*u)];
  // 水滴落进立架上的浅瓷盆，架脚贴地。热敷前先拧干手巾。
  const stand=c=>{
    for(const s of [-1,1]){
      line(c,teal,'#c8eeeb',4.63,s*22,53,s*26,90);
      box(c,s*26-4,89,8,4,1.8,'#8fc7ce',teal,1.17);
    }
    path(c,'M-27 44Q-25 60 -13 60H13Q25 60 27 44Z',
      tint(c,44,16,'#efffff','#95c1cd'),teal,1.36);
    oval(c,0,44,27,5.91,pearl,teal,1.36);
    oval(c,0,44,23,3.96,'#91dfed',teal,1);
    if(work>.04){
      const p=t*1.64%1;
      oval(c,0,44,3+7*p,1+p,null,'#f5ffff',work*1.2);
    }
    curve(c,teal,gold,2.52,-22,52,0,59,22,52);
  };
  const towel=c=>{
    const side=(u,s)=>{
      const [x,v]=point(u);
      const hem=8+7*warm-5.3*pull*(1-u*u)+.61*cos(u*6.28+twist);
      return [x,v+s*hem];
    };
    c.beginPath();
    for(const s of [-1,1])for(let i=0;i<=22;i++){
      const u=s*(1-i/11),p=side(u,s);
      if(s<0&&i===0)c.moveTo(...p);else c.lineTo(...p);
    }
    c.closePath();finish(c,tint(c,y-10,22,'#fffce9','#c6e2de'),teal,1.44);
    c.save();c.clip();
    for(let i=-3;i<=3;i++){
      const u=i*.29;
      const p=side(u-.09-.18*twist,-1),q=side(u+.09+.18*twist,1);
      stroke(c,abs(i)===3?'#55889b':'#95bbbc',abs(i)===3?2.1:1.13,...p,...q);
      stroke(c,'#fffcf6',1.16,p[0]+1.6,p[1],q[0]+1.6,q[1]);
    }
    c.restore();
    for(const s of [-1,1]){
      const [ex,ey]=point(s);
      for(let i=-2;i<=2;i++)stroke(c,teal,1.1,ex,ey+2*i,ex+s*3.12,ey+2*i+.7*twist);
    }
    if(work>.02)for(let i=0;i<3;i++){
      const p=(1.64*t+i*.36)%1;
      drop(c,6*(i-1)+sin(i+t),y+6+17*p*p,.77*work*sin(PI*p));
    }
    if(warm>.01)for(const s of [-1,1])at(c,7*s,y-18,0,()=>{
      c.globalAlpha*=warm*(.6+.36*sin(t*5+s));
      path(c,'M0 0Q-4 -3 0 -7Q4 -10 0 -15',null,'#fff3d5',1.73);
    });
  };
  return pose(k,[point(-1),point(1)],towel,null,.028*twist-.024*warm,
    1.36*twist,1.28*pull-.83*warm,.5+.21*pull+.18*warm,
    warm>.75,.29*twist,{ground:true,stand});
}

// 暖雾散去，木柄按摩滚轮沿两侧肩头交替滚压，最后放下双手。
function relax(t,k){
  const up=hold(t,.72,1.85,6.79,8.17);
  const roll=hold(t,1.87,2.49,5.96,6.85),rhythm=roll*sin(4.1*t);
  const pause=hold(t,6.04,6.43,7.01,7.77);
  function tool(s){
    const press=.48*up+.46*s*rhythm+.38*pause;
    const hx=s*(29+7*up-5*press),hy=24-8*up+6*press;
    const x=s*(46-16*up-9.5*press),y=11-13*up+2.42*press;
    return {hx,hy,x,y,press};
  }
  const left=tool(-1),right=tool(1);
  return pose(k,[[left.hx,left.hy],[right.hx,right.hy]],
    c=>{
      for(const {hx,hy,x,y} of [left,right]){
        const len=Math.hypot(hx-x,hy-y);
        at(c,x,y,Math.atan2(hy-y,hx-x),()=>{
          line(c,cocoa,'#f5cc8f',5.37,6,0,len+6.83,0);
          box(c,len+4,-3.72,3.62,7.44,1.41,gold,cocoa,1);
        });
      }
    },
    c=>{
      for(const {hx,hy,x,y,press} of [left,right]){
        const len=Math.hypot(hx-x,hy-y);
        at(c,x,y,Math.atan2(hy-y,hx-x),()=>{
          line(c,cocoa,'#f5cc8f',5.37,6,0,len-6.2,0);
          path(c,'M10 0L6 -8H0M10 0L6 8H0',null,cocoa,2.56);
          path(c,'M10 0L6 -8H0M10 0L6 8H0',null,gold,1.17);
          box(c,-5,-8,10,16,4.99,tint(c,-8,16,'#c2f3dd','#4cb5ab'),teal,1.39);
          stroke(c,'#efffe6',1.34,-2,-4,-2,1);
          for(const s of [-1,1])bead(c,0,7*s,1.81,gold,cocoa);
          oval(c,2.74*cos(press*PI*1.63),-1,1.14,1.85,'#d5ffed');

        });
        if(press<.62)continue;
        at(c,x,y,0,()=>{
          c.globalAlpha*=ease(.62,.92,press);
          for(const s of [-1,1])stroke(c,gold,1.76,s*7,-7,s*10,-11);
        });
      }
    },-.042*rhythm+.024*pause,-1.6*rhythm,1.29*up+1.02*pause,.41+.31*up,
    pause>.4||t>3.09&&t<4.03,-.38*rhythm);
}

export const outfitsB={
  cenya:[
    {name:'撑开遮阳伞',duration:9.4,pose:parasol},
    {name:'兔泳圈打气',duration:9.2,pose:rabbitRing},
    {name:'串贝壳风铃',duration:9.2,pose:windChime},
    {name:'刨草莓冰',duration:9.5,pose:shaveIce}
  ],
  cfritia2:[
    {name:'测泳池水质',duration:9.2,pose:waterTest},
    {name:'抛救生浮绳',duration:9.8,pose:lifeLine},
    {name:'吹哨指挥',duration:8.8,pose:whistle},
    {name:'测试潜水艇',duration:9.7,pose:submarine}
  ],
  cyao:[
    {name:'掸去浮尘',duration:9.1,pose:dust},
    {name:'蛋包饭画笑脸',duration:9.6,pose:omelette},
    {name:'小费存钱罐',duration:9.2,pose:tips},
    {name:'下班翻门牌',duration:9.3,pose:closed}
  ],
  cyao2:[
    {name:'木桶泡脚',duration:9.6,pose:footBath},
    {name:'雾窗画太阳',duration:9.3,pose:mistSun},
    {name:'拧热毛巾',duration:9.2,pose:wring},
    {name:'按摩松肩',duration:8.9,pose:relax}
  ]
};
