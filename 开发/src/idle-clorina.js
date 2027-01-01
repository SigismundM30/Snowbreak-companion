// The prop origin is at the collar. Grips and contact points are expressed
// in the same local coordinates, including during the lift and release.
import {sin,cos,PI,T,smooth,gate,ink,cream,gold,path,oval,box,line,local,shade,shine,steam} from './prop-art.js';
const red='#bd244b',rose='#fc7295',blue='#84ccf2',navy='#353157',ice='#e3f9ff',plum='#67254a',mint='#65cdb5';
const clip=(name,duration,act)=>({name,duration,pose(t){
  const p=t/duration;
  const k=gate(p,.07,.93,.16),end=gate(p,.71,.94,.09);
  return {nod:.55*k-.32*end,sway:.016*sin(t*2),smile:end>.76,...act(t,k,end,p)};
}});
function wheel(c,x,y,r,a){
  local(c,x,y,a);oval(c,0,0,r,r,navy,ink);oval(c,0,0,r*.63,r*.63,cream);line(c,-r*.45,0,r*.45,0,red);c.restore();
}
function heart(c,x,y,s,color=red){
  local(c,x,y);c.scale(s,s);path(c,'M0 5 C-14 -3 -4 -9 0 -5 C4 -9 14 -3 0 5Z',color,ink,1);c.restore();
}
function wing(c,x,y,scale,tilt,bright=false){
  local(c,x,y,tilt);c.scale(scale,Math.abs(scale));
  path(c,bright?'M0 0Q11 -12 22 -9Q21 -4 15 -3Q22 1 12 2Q15 8 0 4Z':'M0 0 Q8 -17 22 -6 Q16 -5 17 2 Q10 -1 9 6 Q5 2 0 6Z',bright?ice:plum,ink,1.2);
  path(c,'M1 1Q8 -6 17 -7',null,bright?blue:rose,1);c.restore();
}
function moon(c,x,y,s,color=gold){
  local(c,x,y);c.scale(s,s);path(c,'M4 -11 A12 12 0 1 0 12 6 A11 11 0 0 1 4 -11Z',color,ink,1);c.restore();
}
function gem(c,x,y,s){
  local(c,x,y);c.scale(s,s);path(c,'M0 -8 L6 0 0 8 -6 0Z',shade(c,-8,16,rose,red,plum),ink,1);line(c,-3,0,0,-5,cream,1);c.restore();
}
const van=clip('房车模型试跑',8.6,(t,k,e)=>{
  const x=13*sin(1.88*t)*k,y=31-10*e+1.3*sin(t*5)*k;
  return {hands:[[x-17,y+2],[x+17,y+2]],look:x/14,shift:x*.21,back(c){
    local(c,x,y);box(c,-22,-15,44,22,4,cream);box(c,-21,-16,31,4,1,red);
    box(c,-17,-10,14,8,2,blue);box(c,9,-11,10,9,1,blue);box(c,0,-10,7,16,1,ice);
    line(c,-21,2,21,2,red,3);for(const u of [-12,12])wheel(c,u,7,5,x/5);
    heart(c,-10,-6,.43);oval(c,20,1,2,2,gold,ink,1);c.restore();
  },front(c){shine(c,x+20,y-9,6*e)}};
});
const keys=clip('复习指法练习',9.4,(t,k,e)=>{
  const a=4.1*t,b=a*1.42, x=-14+5*cos(t*2),X=11+6*sin(t*2.15);
  const l=k*(1+sin(a))/2,r=k*(1+cos(b))/2;
  return {hands:[[x,18+9*l],[X,18+9*r]],look:.43*sin(2*t),drop:1.6*l,back(c){
    box(c,-32,15,64,23,3,navy);line(c,-29,19,29,19,gold);
    for(let i=-4;i<=4;i++){const u=i*6;box(c,u-3,21,6,14,1,(Math.abs(x-u)<3&&l>.8||Math.abs(X-u)<3&&r>.8)?blue:cream,ink,.8)}
    for(const i of [-4,-3,-1,0,1,3])box(c,2+i*6,21,3,8,.7,ink);
  },front(c){for(const s of [-1,1])shine(c,s*25,10,5*(s<0?l:r),gold)}};
});
const pan=clip('抢救焦糊煎蛋',8.5,(t,k,e,p)=>{
  const toss=gate(p,.28,.55,.13),y=29-6*k+6*toss;
  return {hands:[[-26,y],[23,28-22*e]],nod:.5-toss,look:-.28,drop:2*toss,smile:false,back(c){
    box(c,-34,y-3,28,6,3,plum);oval(c,1,y+2,21,10,navy,ink);oval(c,1,y,21,8,'#76647b',ink);
    local(c,1,y-2-21*toss,T*smooth((p-.28)/.27));
    path(c,'M-16 1 Q-11 -8 0 -5 Q14 -8 16 1 Q9 6 0 5 Q-15 7 -16 1Z',cream,'#7a3f25',2);
    oval(c,-1,-1,6,4,gold,'#be702a',1);oval(c,9,1,3,1.7,'#734133');c.restore();
    steam(c,0,y-8-21*toss,t);local(c,23,28-22*e,.4*sin(t*7)*e);box(c,-2,-14,4,20,2,gold);box(c,-6,-24,12,12,2,navy);for(const i of [-3,0,3])line(c,i,-21,i,-15,ice,.9);c.restore();
  }};
});
const tickets=clip('分给你一张乐园票',7.9,(t,k,e,p)=>{
  const sep=smooth((p-.37)/.14),x=14+13*sep,y=26-9*k;
  return {hands:[[-x,y],[x,y-8*e]],look:.6*sep,nod:.55-.65*e,back(c){
    for(const s of [-1,1]){
      local(c,s*x,y-(s>0?8*e:0),s*.29*sep);box(c,-14,-9,28,18,2,s<0?ice:cream);
      line(c,6,-8,6,8,red,.85);heart(c,-5,-2,.69,red);for(let i=0;i<4;i++)line(c,8,-5+i*3,12,-5+i*3,navy,.7);
      line(c,-11,6,2,6,ink,.9);c.restore();
    }
  },front(c){shine(c,0,y-7,6*sin(PI*sep));shine(c,x+12,y-16,e*5,gold)}};
});
const bat=clip('哄小蝙蝠起飞',8.7,(t,k,e,p)=>{
  const fly=gate(p,.19,.8,.21),x=28*sin(t*2)*fly,y=25-22*fly+2*sin(7*t);
  return {hands:[[-10+Math.min(x,0)*.55,30-11*fly],[10+Math.max(0,x)*.55,30-13*fly]],look:x/28,nod:.7-.95*fly,back(c){
    local(c,x,y);for(const s of [-1,1])wing(c,s*5,0,s*(.66+.22*fly),s*sin(t*10)*.47);
    path(c,'M-8 -1L-8 -10L-3 -6H3L8 -10V0 Q7 11 0 8 Q-8 8 -8 -1Z',navy);
    for(const s of [-1,1])oval(c,s*3,-1,1.3,2,rose);heart(c,0,5,.4);c.restore();
  }};
});
const plant=clip('辨认庄园异植',9.3,(t,k,e)=>{
  const x=20-17*k+7*sin(t*2)*k,y=28-8*k-4*cos(t*2)*k;
  return {hands:[[-17,31],[x+10,y+12]],look:x/36-.24,back(c){
    box(c,-24,29,21,12,3,plum);line(c,-25,30,-2,30,gold,3);line(c,-14,29,-13,7,mint,3);
    for(const s of [-1,1]){local(c,-13,27,.6*s);oval(c,0,-6,3,8,mint,ink,1);c.restore()}
    local(c,-13,11,t*.4);for(let i=0;i<6;i++){c.rotate(T/6);oval(c,0,-6,3.5,6,rose,plum,1)}oval(c,0,0,4,4,gold,ink);c.restore();
    line(c,x+5,y+5,x+13,y+16,ink,5);oval(c,x,y,12,12,'#a5eeff66',navy,2.4);line(c,x-8,y-3,x-4,y-8,ice,2);
  },front(c){shine(c,x+8,y-9,5*e)}};
});
const scratch=clip('为第一道划痕贴星',8.2,(t,k,e,p)=>{
  const pass=gate(p,.15,.69,.19),x=24-24*pass+6*sin(5*t)*pass,y=29-10*pass;
  return {hands:[[-21,26],[x,y]],look:x/50,back(c){
    box(c,-26,3,47,36,4,cream);box(c,-22,6,39,10,2,blue);line(c,-25,31,20,31,red,3);line(c,11,20,17,20,navy,2);
    path(c,'M-11 26L-4 21L-6 25L7 18',null,'#916552',1.5);
    const a=smooth((p-.4)/.08);local(c,x*(1-a),y*(1-a)+22*a);
    path(c,'M0 -9L3 -3L10 -2L5 3L6 9L0 6L-6 9L-5 3L-10 -2L-3 -3Z',gold,ink,1);c.restore();
  },front(c){shine(c,-5,17,5*e)}};
});
const umbrella=clip('撑开蝠翼小伞',8,(t,k,e)=>{
  const x=19+8*sin(t*2)*k,y=33-14*k,r=.18+.82*k;
  return {hands:[[-17,27-5*e],[x,y]],sway:-.034*sin(2*t),look:.45*k,back(c){
    line(c,x,y-25,x,y+7,ink,3);local(c,x,y-16);c.scale(r,1);
    path(c,'M-28 3Q-22 -10 0 -12Q22 -10 28 3Q20 -1 14 6Q7 1 0 7Q-7 1 -14 6Q-20 -1 -28 3Z',shade(c,-12,19,red,plum));
    path(c,'M-14 6Q-13 -6 0 -12V7M0 -12Q13 -6 14 6',null,rose,1);gem(c,0,-12,.55);c.restore();
  }};
});
const diary=clip('羽笔写下心愿',9.1,(t,k,e,p)=>{
  const a=smooth((p-.17)/.53),x=14-24*k+21*a,y=26-8*k+2*sin(t*11);
  return {hands:[[-22,27],[x,y]],look:.6*a-.32,nod:.81-.58*e,back(c){
    box(c,-28,6,48,35,3,navy);box(c,-25,5,43,33,2,cream);
    for(let j=0;j<4;j++)line(c,-20,13+j*6,14,13+j*6,'#d8b293',.8);
    for(let j=0;j<20*a;j++)line(c,-14+j,19+2*sin(j),-13+j,19+2*sin(j+1),navy,1);
    local(c,x,y,.5);line(c,0,7,0,-21,ink,2);path(c,'M0 -4Q-10 -13 1 -28Q9 -14 0 -4Z',ice,navy,1);line(c,0,-3,1,-22,blue);c.restore();
  },front(c){shine(c,14,8,6*e,gold)}};
});
const arch=clip('合拢月环羽翼',8.6,(t,k,e,p)=>{
  const r=22-8*k,y=29-12*k,fold=gate(p,.36,.87,.18);
  return {hands:[[-r,y],[r,y]],nod:.2+.6*fold,back(c){
    oval(c,0,y,r,15,null,ink,4);oval(c,0,y,r,15,null,gold,2.3);
    for(const s of [-1,1])wing(c,s*r,y-3,s*.83,s*(.12-.8*fold));
    moon(c,0,y,.78);shine(c,5,y-5,3+2*sin(t*3),blue);
  },front(c){for(let j=0;j<5;j++)shine(c,21*cos(j*T/5+t),y+17*sin(j*T/5+t),3*fold)}};
});
const ferris=clip('转动掌心摩天轮',9.8,(t,k,e,p)=>{
  const a=T*smooth((p-.1)/.81),x=18*cos(a),y=18+18*sin(a);
  return {hands:[[-17,37],[x,y]],look:.68*cos(a),nod:.36+.54*sin(a),back(c){
    path(c,'M-15 39L0 15L15 39Z',ice,navy);box(c,-22,37,44,5,2,navy);
    oval(c,0,18,18,18,null,red,2.6);
    for(let i=0;i<8;i++){
      const u=a+i*T/8,X=18*cos(u),Y=18+18*sin(u);
      line(c,0,18,X,Y,navy,1);box(c,X-4,Y,8,7,2,[red,blue,gold,mint][i%4]);box(c,X-2.5,Y+1,5,3,1,ice,null);
    }oval(c,0,18,5,5,gold,ink);shine(c,0,18,4);
  }};
});
const bottle=clip('收集星砂许愿',8.5,(t,k,e,p)=>{
  const pour=gate(p,.23,.7,.13),x=25-13*k,y=21-11*k,h=15*smooth((p-.27)/.39);
  return {hands:[[-16,30],[x,y]],look:.35-.73*pour,back(c){
    local(c,-8,28);path(c,'M-5 -15H5V-9Q24 12 0 14Q-24 12 -5 -9Z','#b5ddf5',navy);
    oval(c,0,10-h*.5,8,h*.5+.3,gold);box(c,-7,-17,14,4,1,cream);shine(c,-7,1,4);c.restore();
    local(c,x,y,-1.58*pour);box(c,-5,-15,10,20,3,gold);line(c,-5,-11,5,-11,cream,2);c.restore();
    for(let i=0;i<6;i++){const f=(t*1.5+i/6)%1;shine(c,-4-4*f,8+20*f,3*pour,cream)}
  },front(c){shine(c,-1,25,6*e)}};
});
const flame=clip('点亮赫卡忒三烛',8.9,(t,k,e,p)=>{
  const a=smooth((p-.15)/.51),x=-13+30*a,y=11+4*cos(a*T);
  return {hands:[[-9,34],[x+6,y+5]],look:x/29,back(c){
    path(c,'M-15 16V21Q-15 27 0 27Q15 27 15 21V16M0 13V37',null,ink,5);
    box(c,-12,36,24,5,2,gold);
    for(let i=0;i<3;i++){
      const X=i*15-15,Y=i===1?5:11,f=smooth((a-i*.45)/.09);
      box(c,X-4,Y,8,12,1,red);line(c,X-4,Y+10,X+4,Y+10,gold,2);
      local(c,X,Y,-.17*sin(t*5+i));c.scale(f,f);path(c,'M0 1 Q-8 -1 1 -12Q8 -1 0 1Z',gold,red,1);shine(c,0,-3,4);c.restore();
    }
    line(c,x-2,y-3,x+9,y+8,navy,3);shine(c,x-2,y-3,5*(1-e),gold);
  }};
});
const eclipse=clip('演示红月掩食',9.7,(t,k,e,p)=>{
  const x=27-54*smooth((p-.18)/.62),y=28-10*k;
  return {hands:[[-13,y+10],[x+6,y+9]],look:x/36,nod:.28,back(c){
    oval(c,0,y,17,17,shade(c,y-17,34,rose,red,plum),ink);
    for(let i=0;i<12;i++){const a=i*PI/6;shine(c,21*cos(a),y+21*sin(a),4*Math.exp(-x*x/60),gold)}
    oval(c,x,y-1,15,15,navy,ink);moon(c,x,y-1,.48,rose);
  }};
});
const fan=clip('展开夜宴折扇',8.1,(t,k,e)=>{
  const x=12-10*k,y=34-11*k,a=.12+1.19*k;
  return {hands:[[-23,30-6*k],[x,y]],look:.46*sin(3*t),sway:.035*sin(t*3),back(c){
    local(c,x,y,.25*sin(t*4));for(let i=0;i<10;i++){
      local(c,0,0,-a+2*a*i/10);const u=a*.2;
      c.beginPath();c.arc(0,0,28,-PI/2,-PI/2+u);c.arc(0,0,11,-PI/2+u,-PI/2,true);c.closePath();c.fillStyle=i%2?plum:red;c.fill();
      line(c,0,0,0,-28,navy,1.35);oval(c,2,-24,1.15,1.15,gold);c.restore();
    }c.restore();
  },front(c){gem(c,x,y,.61)}};
});
const rosebud=clip('唤醒夜色蔷薇',8.8,(t,k,e,p)=>{
  const bloom=smooth((p-.28)/.36),x=24*cos(t*2)*k,y=22-9*k+6*sin(t*2);
  return {hands:[[-9,32],[x,y]],look:x/40,nod:.42-.65*e,back(c){
    line(c,-9,38,0,12,navy,3);path(c,'M-6 29Q-20 28 -20 16Q-9 16 -6 29M-3 25Q7 13 14 19Q8 27 -3 25Z',mint,ink,1);
    local(c,0,12,bloom);for(let i=0;i<9;i++){c.rotate(T/5);oval(c,0,-(i<5?7:3)*bloom,4+2*bloom,7,i<5?red:rose,plum,1)}
    gem(c,0,0,.7);c.restore();
  },front(c){
    shine(c,x,y-6,5*k,gold);
    for(let i=0;i<6;i++){const a=t+i*T/6;shine(c,19*cos(a),12+14*sin(a),bloom*3,rose)}
  }};
});
export const clorinaOutfits={
  rclorina:[van,keys,pan,tickets],
  cclorina2:[bat,plant,scratch,umbrella],
  cclorina3:[diary,arch,ferris,bottle],
  cclorina4:[flame,eclipse,fan,rosebud]
};
