// 各套衣装独立的四个分镜。局部原点是肩线中点，掌心与支点共用同一套坐标。
// 道具随躯干转动，脱手瞬间的位置取自动作的出手点，不另设漂浮的手部图层。
import {sat,ramp,hold,mix,ink,paper,gold,ruby,at,finish,oval,rect,stroke,
  shape,rampColor,gilt,china,glint,scatter,frame} from './hobby-a.js';

const {PI,cos,sin,abs,floor,max}=Math,tau=PI*2;
const night='#322d54',sky='#83eeff',snow='#fff',coral='#ed6a79';
const pink=(c,y,h)=>rampColor(c,y,y+h,'#ffe4da','#ed7d98','#b54577');
const steel=(c,y,h)=>rampColor(c,y,y+h,'#f0f5fb','#a4b6cf','#626e90');
const deep=(c,y,h)=>rampColor(c,y,y+h,'#a5d7ff','#526fb4','#2d315b');
const glass=(c,y,h)=>rampColor(c,y,y+h,'#d6ffff','#6cc6e8','#5352a2');
const light=(c,y,h)=>rampColor(c,y,y+h,'#e8d9ff','#947aca','#63477e');
const flash=(t,a,width=.7)=>hold(t,a,a+width,.31*width);
function arc(c,x,y,r,a,b,color,w=1.21){
  c.beginPath();c.arc(x,y,r,a,b);finish(c,null,w,color);
}
function lineTo(c,x,y,m,n,tone,edge=ink,w=2.2){
  stroke(c,edge,w+1.52,x,y,m,n);stroke(c,tone,w,x,y,m,n);
}
function cable(c,x,y,m,n,u,v,color,w=1.37){
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(m,n,u,v);
  finish(c,null,w+1.76,ink);finish(c,null,w,color);
}
function dot(c,x,y,color){
  oval(c,x,y,2.08,2.08,color,.9);
  oval(c,x-.63,y-.7,.62,.62,paper,0);
}

// 时之重奏。新旧时光通过邮局、四驱车、冬眠舱和两枚月坠间的红线相连。
// 信件横向滑入邮筒，只有没进入槽口的部分可见；信递出后才抬起小旗。
function envelope(c,x,y,a){
  at(c,x,y,a);
  rect(c,-13,-8,26,16,1.26,'#ffe7c3',1.11);
  shape(c,'M-12 7L0 -1L12 7','#fff9df',.93);
  shape(c,'M-13 -7L0 2L13 -7','#fffdf2',.93);
  rect(c,7,-6,4.53,5.41,.63,'#7aafda',.58);
  oval(c,0,1,2.26,2.26,ruby,.77);
  stroke(c,'#d9786a',.83,-10,-5,-8,-3);c.restore();
}
const mail={
  name:'时光邮局投信',duration:9.5,
  pose(t,k){
    const take=ramp(t,.83,2.38),post=ramp(t,2.66,4.53),release=ramp(t,4.29,5.42);
    const raised=ramp(t,4.72,5.54),look=hold(t,5.29,8.84,.91);
    const x=-12+5*look,y=25-2.27*look;
    const px=mix(27,16,take)-28*post,py=22-4*take-2*sin(PI*take);
    const lower=ramp(t,7.93,8.91);
    const rx=mix(max(6,px+8.84),mix(x+20,25,lower),release),ry=mix(py+3,y+4,release);
    const flag=raised*.98+.09*sin((t-5.38)*10)*flash(t,5.28,1.07);
    return frame(k,[[x-16,y+3],[rx,ry]],{sway:.022*(1-post)-.021*look,look:.65*(1-post)-.33*raised,
      nod:.39*take+.17*post-.44*look,drop:1.13*post*(1-release),smile:t>6.7&&t<7.86},c=>{
        at(c,x,y);
        at(c,-13,-16,-.48+1.74*flag);
        rect(c,-16,-1.51,18,3.02,1,gold,1.06);
        shape(c,'M-21 -9L-10 -7V1H-21Z',pink(c,-10,11),1.18);
        glint(c,-16,-4,2.6);c.restore();
        shape(c,'M-16 10V-14Q-16 -25 -3 -25H4Q16 -25 16 -13V10Z',
          rampColor(c,-25,11,'#ffb5a4','#e95e6b','#9c3859'),1.58);
        rect(c,-18,7,36,7,2.04,'#8a3452',1.29);
        rect(c,-19,10,38,4,1.23,gilt(c,10,4));
        stroke(c,'#fff0d2',1.44,-11,-17,-9,-20,-4,-21);
        rect(c,-10,-15,16,5.03,1.36,night,.93);
        rect(c,-10,-5,16,9.32,1.08,'#ffebc3',.88);
        shape(c,'M-9 -4L-2 1L5 -4',null,1.13,'#a75160');
        rect(c,10,-17,6.34,20.26,2.56,'#4e2448',1.08);
        dot(c,-13,-16,gold);c.restore();
        if(post<1){
          c.save();c.beginPath();c.rect(x+13,-20,57,62);c.clip();
          envelope(c,px,py,.25*(1-take));c.restore();
        }
      },c=>{
        glint(c,x-8,y-22,3.91*flash(t,5.35,.92),snow);
        if(look>0)scatter(c,x-7,y-11,(t-6.31)/1.43,'#f8aaaa');
      });
  }
};

// 在带挡块的短试车台上拉回四驱车，放手后车轮根据实际行程转动。
function racer(c,x,y,travel,pitch){
  at(c,x,y,pitch);
  shape(c,'M7 -8L14 -9L16 -14H10Z',gold,1.13);
  shape(c,'M-17 -2L-10 -7L-4 -12L5 -12L12 -6L16 -4V1H-17Z',
    deep(c,-12,14),1.35);
  shape(c,'M-9 -6L-3 -11H4L8 -6Z',glass(c,-12,6),1.07);
  stroke(c,paper,1.29,-14,-2,-6,-3,3,-5,13,-4);
  rect(c,-17,-3.27,4.13,2.53,.78,gold,.84);
  for(const s of [-1,1]){
    at(c,s*9.47,0,travel/4.5);
    oval(c,0,0,4.53,4.53,night,1);
    oval(c,0,0,2.75,2.75,steel(c,-3,6),.74);
    stroke(c,ink,1.13,-1.82,0,1.82,0);c.restore();
  }
  c.restore();
}
const fourWheel={
  name:'试跑四驱车',duration:9.6,
  pose(t,k){
    const ready=hold(t,.6,4.58,1.04),pull=ramp(t,1.73,3.64),go=ramp(t,3.91,5.39);
    const settle=hold(t,5.48,8.73,1.02),returnHand=hold(t,5.67,8.88,.8);
    const stop=flash(t,5.18,.42);
    const x=-3+22*pull-38*go+1.14*stop;
    const y=24-2.09*settle;
    const rx=mix(26,mix(-3,19,pull)+9.93,ready)+3*returnHand;
    const ry=mix(26,20-.56*pull,ready)-3.31*returnHand;
    return frame(k,[[-30,y+6],[rx,ry]],{look:x/25,sway:.025*pull-.047*go+.014*settle,
      shift:1.53*x/25,drop:stop,nod:.44*ready+.31*go-.23*settle,smile:t>5.97&&t<7.13},c=>{
        at(c,0,y);
        rect(c,-38,1,76,9.32,2.68,steel(c,1,10),1.47);
        rect(c,-38,0,76,4.2,1.43,night,1.15);
        for(let i=-4;i<=4;i++)rect(c,i*8-2,1,4,2.08,.2,paper,0);
        for(const s of [-1,1])rect(c,35*s-2,-5,4,11,1.32,ruby,1.03);
        rect(c,-13,6,26,2.19,.87,'#51597f',.66);
        for(let i=0;i<4;i++)if(4*(pull-go)>i+.27)rect(c,-11+i*6,6.1,4.2,2,.4,sky,0);
        c.restore();
        racer(c,x,y-4.65,x+3,-.082*stop);
      },c=>{
        const fast=sin(PI*go);
        for(let j=0;j<3;j++)if(fast>.05){
          const u=(t*3+j*.37)%1;
          c.save();c.globalAlpha*=fast*sin(u*PI);stroke(c,j%2?paper:sky,1.33,
            x+14+u*6,y-8-j*3,x+20+u*9,y-8-j*3);c.restore();
        }
        glint(c,-34,y-9,3.71*stop);
      });
  }
};

// 微缩冬眠舱。按右下的解锁键，灯逐格点亮，舱门向侧面滑开，冷雾消散。
const pod={
  name:'唤醒冬眠舱',duration:9.9,
  pose(t,k){
    const enter=hold(t,.56,8.98,1.13),press=flash(t,1.64,.93)+flash(t,7.18,.72);
    const warm=hold(t,2,8.66,1.41),open=hold(t,3.53,8.48,1.09),reach=hold(t,3.5,8.55,1);
    const x=-1.2-6*open,y=24-1.45*enter;
    const rx=mix(26,x+17,enter)+21*reach-2.04*press,ry=mix(23,y+3,enter)-4.13*reach;
    return frame(k,[[x-17,y+5],[rx,ry]],{sway:.018*open-.027*press,look:.22*open-.31*warm,
      nod:.46*enter+.17*press-.34*open,drop:press,smile:t>5.55&&t<6.28},c=>{
        at(c,x,y);
        rect(c,-18,-27,36,44,11.55,steel(c,-27,44),1.51);
        rect(c,-14,-23,28,35,9.83,night,1.18);
        rect(c,-11,-19,22,27,7.48,deep(c,-19,27),1);
        rect(c,-8,-17,16,9,2.93,china(c,-17,9),1);
        shape(c,'M-10 4L-9 -5Q0 -1 9 -5L10 4Q0 10 -10 4Z',china(c,-4,11),1.09);
        for(let i=-1;i<=1;i++)dot(c,6*i,13,(i+1)*.33<warm?sky:'#5e6778');
        rect(c,-21,3,5,10,1.36,steel(c,3,10),1.13);
        lineTo(c,12,-12,12+21*open,-12,'#aab6cd',ink,2.57);
        lineTo(c,12,6,12+21*open,6,'#aab6cd',ink,2.57);
        at(c,21*open,0,0,1-.29*open,1);
        rect(c,-15,-25,30,36,10,steel(c,-25,36),1.11);
        rect(c,-12,-22,24,29,8,glass(c,-22,29),1.22);
        stroke(c,'#e2ffffc9',2.9,-8,-7,3,-20);
        stroke(c,'#fff',1.19,-8,-2,6,-18);
        at(c,0,-6,-.22);
        oval(c,0,0,7.26,7.26,'#35456fa3',1.05);
        at(c,0,0,warm*1.45*tau);
        stroke(c,'#fff3a4',1.32,0,-5,0,0,3,1);c.restore();c.restore();
        rect(c,10,-3,8,10,2.03,steel(c,-3,10),1.08);
        dot(c,14,2,press>.46?gold:sky);c.restore();
        c.restore();
      },c=>{
        for(let i=0;i<7;i++){
          const v=(t-3.62-.124*i)/1.62;
          if(v<=0||v>=1)continue;
          c.save();c.globalAlpha*=sin(PI*v)*.68;
          oval(c,x-2+19*v*(i%2?-1:1),y-1-17*v+2*sin(t*6+i),4+6*v,3.4+3*v,'#e6faff',0);
          c.restore();
        }
        glint(c,x-10,y-15,3.47*flash(t,5.18,1.06));
      });
  }
};

// 两段红线牵动旧月和新月两枚挂坠，合并成一轮满月。
function lunarCharm(c,x,y,side,locked){
  at(c,x,y,0,1.19*side,1.19);
  shape(c,'M0 -10A10 10 0 0 0 0 10Z','#4d467c',1.2);
  oval(c,0,-9.77,2.47,2.48,null,2,ink);oval(c,0,-9.77,2.47,2.48,null,1,gold);
  shape(c,'M0 -9A9 9 0 0 0 0 9Q-4 0 0 -9Z',gilt(c,-9,18),1.07);
  shape(c,'M0 -9Q-4 0 0 9L3 0Z',side<0?'#9ed8fa':'#ffd9d3',.87);
  glint(c,-5,-1,2.25+locked,whiteMoon);c.restore();
}
const whiteMoon='#fff7db';
const redThread={
  name:'牵起命运红线',duration:9.6,
  pose(t,k){
    const stretch=hold(t,.77,8.91,1.34),meet=hold(t,2.66,8.56,1.47),rise=hold(t,4.35,7.86,.91);
    const w=24+11*stretch-12*meet,y=24-5.7*stretch+1.89*meet-2*rise;
    const swing=sin(t*3.3)*stretch*(1-meet);
    const d=w*.61*(1-meet),cy=37-7*stretch-14*rise;
    const pull=s=>[s*w,y+2.08*s*swing];
    const l=pull(-1),r=pull(1);
    return frame(k,[l,r],{look:swing*.58,nod:.39*stretch-.31*rise,
      sway:.023*swing,drop:.84*meet-1.34*rise,smile:t>5.9&&t<6.88},null,c=>{
        for(const s of [-1,1]){
          const [x,hy]=s<0?l:r;
          const j=s*d;
          cable(c,x,hy,j+4*s,hy+10-18*rise,j,cy-13.15,'#ff375c',2.25);
          lunarCharm(c,j,cy,-s,rise);
        }
        if(rise>0){
          at(c,0,cy,0,1.19*rise);
          oval(c,0,0,9.29,9.29,gilt(c,-10,20),1.15);
          oval(c,0,0,6.67,6.67,whiteMoon,.85,'#dc9a54');
          shape(c,'M3 -5Q-6 1 4 5Q-5 8 -6 0Q-5 -6 3 -5Z','#ffcc75',.74,'#d09966');
          glint(c,3,-1,2.6,snow);c.restore();
        }
        for(const [x,h] of [l,r]){
          at(c,x,h);
          shape(c,'M-5 -1Q-1 3 5 1',null,2.71,'#ae304d');
          shape(c,'M-5 -1Q-1 3 5 1',null,1.11,'#ff8390');c.restore();
        }
        scatter(c,0,cy,(t-4.82)/1.23,'#ffafa8');
        glint(c,9,cy-7,rise*(2.73+1.25*sin(4*t)));
      });
  }
};

// 成长后。她是游戏制作人，也是古董动画与街机的收藏者。
// 两只手在各自的按键区交替输入，小行星、发射台与火箭分阶段出现在预览窗。
const developer={
  name:'键盘制作游戏',duration:9.9,
  pose(t,k){
    const open=hold(t,.59,9.5,1.04),type=hold(t,1.7,6.42,.56),launch=ramp(t,6.72,8.01);
    const press=hold(t,6.26,7.23,.39),p=t*7.83,y=27-2.8*open;
    const hand=s=>[s*(24-9*type-6.12*type*sin(3.73*t+s)-(s===1?10*press:0)),
      y-1+type*(2.4*s*sin(p)+1.37*cos(2.58*t))+2.28*press];
    const l=hand(-1),r=hand(1);
    return frame(k,[l,r],{sway:.013*type*sin(3.73*t)-.021*launch,look:.42*type*sin(2.6*t),
      nod:.34*open+.17*type+.17*press-.28*launch,drop:1.38*press,smile:t>7.53&&t<8.67},c=>{
        at(c,0,y);
        at(c,0,-7,0,1,.14+.86*open);
        rect(c,-27,-26,54,28,3.2,deep(c,-26,28),1.34);
        rect(c,-24.3,-23.5,48.6,21.92,1.12,night,.94);
        for(let i=0;i<7;i++){
          const w=ramp(t,1.78+i*.56,2.14+i*.56);
          if(w<.01)continue;
          rect(c,-22+(i%3)*1.16,-21+2.78*i,2.18,1.35,.23,i%2?gold:ruby,0);
          rect(c,-19+(i%3)*1.16,-21+2.78*i,w*(4+(7*i)%7+2*(i%2)),1.36,.24,i%3?sky:paper,0);
        }
        rect(c,-4,-22,26,18.64,1.14,'#494b83',.69);
        c.save();c.beginPath();c.rect(-4,-22,26,18.64);c.clip();
        if(t>2.13)for(let i=0;i<6;i++)rect(c,1+(i*7)%19,-20+(i*5)%11,1.01,1.12,.08,whiteMoon,0);
        if(t>2.96)oval(c,18,-18,2.72,2.81,'#a4ebfd',.58);
        if(t>3.72)shape(c,'M-5 -3V-7L0 -10L6 -7H12L16 -9L22 -6V-3Z','#72d1b5',.83);
        if(t>4.81)rect(c,3,-8,12,2,.31,'#d7dff6',.66);
        if(t>5.24){
          at(c,9,-8-16*launch,0,ramp(t,5.23,6.12));
          if(launch>.002)shape(c,'M-2 0L0 5L2 0Z',gold,.65);
          shape(c,'M-3 0L-2 -5L0 -9L2 -5L3 0Z',paper,.74);
          oval(c,0,-4,1.12,1.13,ruby,.41);c.restore();
        }
        c.restore();c.restore();
        shape(c,'M-26 -8H26L31 8H-31Z',steel(c,-8,16),1.32);
        rect(c,-31,7,62,4,1.41,deep(c,7,4),1.27);
        for(let i=-4;i<=4;i++)for(let j=0;j<3;j++){
          const x=5.74*i-2.43+(j%2)*1.13,h=-6.39+j*4.26;
          const hit=type>.18&&[l,r].some(([a,b])=>abs(a-x-2.5)<3&&abs(b-y-h-1.95)<2.51);
          rect(c,x,h,4.91,3.68,.73,hit?sky:i===4&&j===2?gold:'#555e8a',.65);
        }
        rect(c,-6,8.13,12,1.52,.51,sky,.6);c.restore();
      },c=>scatter(c,10,y-23,(t-7.46)/1.13,'#b6f8ff'));
  }
};

function reel(c,x,y,a){
  at(c,x,y,a);
  oval(c,0,0,8.2,8.2,steel(c,-8,16),1.22);
  for(let i=0;i<5;i++){
    c.rotate(tau/5);
    oval(c,0,-4.75,1.84,1.96,night,.79);
  }
  dot(c,0,0,gold);c.restore();
}
// 两盘胶片联动。摇柄带动卷片轮；停手后放映光束和帧动画一并停下。
const projector={
  name:'放映旧动画',duration:9.8,
  pose(t,k){
    const raise=hold(t,.55,9.37,.87),grip=hold(t,.94,9.06,1.18);
    const turn=ramp(t,1.98,8.1),p=tau*5*turn,beam=hold(t,2.14,8.56,.53);
    const x=-13,y=25;
    const hx=4+5.46*cos(p),hy=24+5.46*sin(p);
    const rx=mix(27,hx,grip),ry=mix(27,hy,grip);
    return frame(k,[[-26,28],[rx,ry]],{sway:.012*grip*sin(p),drop:.96*grip*cos(p),
      look:-.46+.96*beam,nod:.33*grip-.17*beam,smile:t>6.32&&t<7.34},c=>{
        at(c,x,y);
        rect(c,-15,-7,31,22,3.27,deep(c,-7,22),1.47);
        rect(c,-12,-4,25,12,2.37,steel(c,-4,12),1.01);
        for(let i=0;i<3;i++)stroke(c,night,1.09,-6+i*3,-2,-6+i*3,4);
        lineTo(c,4,9,55,9,'#808eae',night,2.48);
        lineTo(c,55,9,55,-4,'#808eae',night,2.48);
        rect(c,13,-11,8,8,1.23,'#696983',1.18);
        oval(c,20,-7,2.69,5.16,beam>.16?gold:'#535879',1.1);
        reel(c,-8,-14,-p*.72);reel(c,9,-14,-p*1.19);
        c.restore();
        at(c,42,19,0,1,.21+.79*raise);
        rect(c,-17,-27,34,29,1.47,night,1.23);
        rect(c,-15,-25,30,24,1.04,'#c7c2d8',.83);
        if(beam>.001){
          c.save();c.globalAlpha*=beam;
          rect(c,-15,-25,30,24,1.12,rampColor(c,-25,-1,'#8ccbef','#f7e2c0','#9ac990'),0);
          oval(c,9,-19,3.19,3.19,'#fff1b6',.72);
          shape(c,'M-15 -5L-6 -11L-2 -7L9 -13L15 -7V-1H-15Z','#78b0a5',.75);
          // 一只原创小狐狸在画框内追萤火虫，重复播放采用首尾相接的步态。
          const beat=floor(66*turn)/66*tau,dx=8.17*sin(beat*2);
          at(c,dx,-10-2.48*abs(sin(beat*6)),0,cos(beat*2)<0?-1:1,1);
          shape(c,'M-4 1Q-8 1 -7 -4Q-3 -2 -3 0L-3 -4L0 -2L3 -4L4 1Q0 5 -4 1Z','#f58350',.94);
          oval(c,1.52,0,.66,.74,ink,0);
          stroke(c,ink,.97,-2,2,-2+1.53*sin(beat*6),4);
          glint(c,5,-6,1.72,whiteMoon);c.restore();c.restore();
        }
        c.restore();
        c.save();c.globalAlpha*=beam;
        shape(c,'M8 15L26 -5L26 17L8 21Z','#fff1bdad',0);c.restore();
        dot(c,4,24,gold);
        lineTo(c,4,24,hx,hy,'#c3d7ff',ink,1.97);
        oval(c,hx,hy,3.06,2.97,gold,1.04);
      },c=>glint(c,7,16,2.42*beam));
  }
};

// 相变核心。外圈的卡口先相扣，再旋转三层结构，内芯在两种体态间重排。
const phaseCore={
  name:'校准相变核心',duration:9.4,
  pose(t,k){
    const lock=hold(t,.67,8.99,1.19),turn=hold(t,2,8.04,1.16);
    const phase=ramp(t,2.85,5.77),lift=hold(t,4.16,7.63,.96);
    const p=phase*tau,y=25-2.82*lock-2.78*lift,x=2*sin(p)*turn;
    const arm=s=>[x+s*(34-12*lock+3*sin(p)),y+3.56+s*3.43*sin(p)];
    return frame(k,[arm(-1),arm(1)],{look:.4*sin(p),nod:.46*lock-.31*lift,sway:-.025*sin(p),
      drop:1.16*flash(t,1.84),shift:.39*x,smile:t>6.54&&t<7.31},c=>{
        at(c,x,y);
        for(const s of [-1,1]){
          at(c,s*(12-12*lock+3*sin(p)),0,0,s,1);
          shape(c,'M1 -21L14 -17L23 -7V8L13 17L1 20V13L15 5L16 -6L7 -13H1Z',
            deep(c,-21,42),1.41);
          shape(c,'M3 -17L10 -15L18 -7',null,2.11,gold);
          rect(c,18,-1,8,13,2.12,steel(c,-1,13),1.16);
          dot(c,19,-5,lock>.87?sky:'#524772');c.restore();
        }
        at(c,0,0,p*.64,.51+.49*lock);
        oval(c,0,0,15.97,15.97,'#202953',1.19);
        for(let i=0;i<6;i++){
          c.rotate(PI/3);
          arc(c,0,0,14.53,0,.79,i%2?sky:gold,1.83);
          stroke(c,paper,.97,0,-12.7,0,-10.86);
        }
        c.restore();
        at(c,0,0,-1.51*p,.8+.2*lock);
        for(let s=0;s<3;s++){
          c.rotate(tau/3);
          oval(c,0,0,12.6,4.89,null,1.18,s===1?paper:'#918aff');
          oval(c,11.66,0,1.83,1.84,s===1?gold:sky,0);
        }
        c.restore();
        at(c,0,0,.12*sin(t*5)*lift,1+.68*lift);
        shape(c,'M0 -8L6 0L0 8L-6 0Z',glass(c,-8,16),1.07);
        shape(c,'M0 -8V8L-6 0Z',phase>.49?'#f393bd':'#9793ff',.79,paper);
        glint(c,-1,-2,1.9+1.59*lift,snow);c.restore();c.restore();
      },c=>{
        for(let i=0;i<4;i++){
          const r=22+6.13*sin(p+i*PI/2),v=p+i*PI/2;
          glint(c,x+r*cos(v),y+r*sin(v),3.24*turn,sky,v);
        }
        glint(c,x-16,y-13,3.71*lock*flash(t,1.71));
        scatter(c,x,y,(t-5.37)/1.46,'#9df6ff');
      });
  }
};
function chick(c,x,y){
  at(c,x,y);
  oval(c,0,0,5.2,5.13,gilt(c,-5,10),.99);
  shape(c,'M-1 -5L1 -7L3 -5Z',gold,.72);
  for(const s of [-1,1])oval(c,s*2.03,-.63,.63,.88,ink,0);
  oval(c,0,1,1.31,.83,'#f37e48',.44);c.restore();
}
// 夹爪按滑轨移动、下降、合拢、收线、移到出口再松爪。玩偶离开夹爪后只沿落道下滑。
const claw={
  name:'街机夹娃娃',duration:10,
  pose(t,k){
    const aim=ramp(t,.61,2.16),down=hold(t,2.32,5.32,1.07);
    const snap=hold(t,3.37,7.34,.52),returning=ramp(t,5.47,6.69);
    const push=flash(t,2.17,.73),joy=hold(t,7.52,9.6,.81);
    const x=-4+3*joy,y=23-2.46*joy;
    const cx=mix(-11,8,aim)-19*returning,cy=-14+15*down;
    const toyX=mix(8,cx,ramp(t,3.66,4.13)),toyY=cy+5+24*ramp(t,7.15,7.91);
    const lever=11+3.23*sin(PI*aim)-4*sin(PI*returning);
    const rx=x+21+lever-11,ry=y+5+2*push;
    return frame(k,[[x-23,y+4],[rx,ry]],{look:cx/23,sway:.031*cx/13,
      nod:.39+.33*down-.38*joy,shift:cx*.1,drop:1.57*push-joy,smile:t>7.73&&t<8.71},c=>{
        at(c,x,y);
        rect(c,-22,-25,45,46,4.15,pink(c,-25,46),1.47);
        rect(c,-19,-20,38,33,1.7,deep(c,-20,33),1.13);
        rect(c,-19,-23,38,3.72,1.36,night,.94);
        for(let i=-2;i<=2;i++)oval(c,7*i,-21.17,1.23,1.21,i===floor(t*4)%5-2?gold:paper,0);
        rect(c,-16,12,13,8,1.52,night,.9);
        for(let i=0;i<3;i++)oval(c,-1+i*8,8,4.33,3.93,[sky,'#efa5dc','#edd688'][i],.84);
        rect(c,cx-4,-19,8,4.16,1.12,steel(c,-19,4),1.04);
        stroke(c,ink,1.3,cx,-16,cx,cy);
        if(t<3.92)chick(c,8,6);
        else chick(c,toyX,toyY);
        at(c,cx,cy);
        for(const s of [-1,1]){
          at(c,0,0,0,s,1);
          lineTo(c,1,0,7-2*snap,3,'#eee8f8',ink,1.37);
          lineTo(c,7-2*snap,3,7-3*snap,7,'#eee8f8',ink,1.37);c.restore();
        }
        dot(c,0,0,gold);c.restore();
        stroke(c,'#fff8',1.32,-17,-10,-11,-16);
        rect(c,13,7,12,6,1.31,steel(c,7,6),1.06);
        lineTo(c,20,9,21+lever-11,4+push*2,steel(c,4,5),ink,2.37);
        oval(c,21+lever-11,4+push*2,3.77,3.66,ruby,1.05);c.restore();
      },c=>scatter(c,x-11,y+15,(t-7.79)/1.09,'#ffa3c8'));
  }
};

// 叶荫闲趣。西瓜和充满电的游戏机取自时装简介。夏日冰棒与套圈是度假场景延伸。
// 挖球勺沿瓜瓤走小半圈，勺上的果球和瓜瓤留下的凹痕同步显现。
const melon={
  name:'西瓜挖果球',duration:9.7,
  pose(t,k){
    const reach=hold(t,.76,8.74,1.28),carve=ramp(t,2.09,3.83);
    const display=ramp(t,4.21,5.89),present=hold(t,5.86,8.83,.84);
    const x=-9-3.85*display,y=24+.91*display;
    const deepness=sin(PI*carve);
    const rx=mix(30,14+6.12*carve,reach)+6*present,ry=mix(24,20,reach)+4.27*deepness+.97*present;
    const a=.04+.46*display+.1*present*sin(t*2.7)-.19*deepness;
    const tipx=rx-25*cos(a),tipy=ry-25*sin(a);
    const ball=ramp(t,2.58,3.96);
    return frame(k,[[x-16,y+3],[rx,ry]],{look:-.41*reach+.74*display,nod:.53*reach-.31*display,
      sway:-.021*deepness+.018*present,drop:1.1*deepness,smile:t>6.31&&t<7.21},c=>{
        at(c,x,y,-.07);
        shape(c,'M-21 -6Q-18 16 0 15Q18 16 21 -6Z',
          rampColor(c,-6,16,'#bee167','#71bd64','#32856e'),1.46);
        for(const s of [-1,1])atRind(c,s);
        shape(c,'M-20 -6Q-15 11 0 11Q15 11 20 -6Z','#fff6c2',.95);
        shape(c,'M-18 -6Q-14 8 0 8Q14 8 18 -6Z',coral,.67,'#b54068');
        oval(c,0,-6,21,6.64,'#fff1b5',1.11);
        oval(c,0,-6,18.65,4.98,rampColor(c,-11,-2,'#f05b70','#ff8a7e','#d73564'),.74);
        for(const [px,py] of [[-12,-6],[-6,-8],[9,-4],[14,-7],[-8,-1],[1,3],[7,0]])
          oval(c,px,py,.87,1.21,night,0);
        if(ball>.03)oval(c,4,-5,4.92*ball,2.98*ball,'#ae3453',.88,'#ffd4af');c.restore();
        at(c,rx,ry,a);
        rect(c,-24,-1.94,32,3.88,1.71,steel(c,-2,4),1.03);
        rect(c,-6.56,-2.61,14,5.22,2.4,'#75b6b9',1.06);
        c.restore();
      },c=>{
        at(c,tipx,tipy,a);
        oval(c,0,-.35,7.64,4.18,steel(c,-5,9),1.2);
        if(ball>.03){
          at(c,0,-3.86,0,ball);
          oval(c,0,0,6.12,5.91,rampColor(c,-6,5,'#ffb193',coral,'#cc375e'),1.06);
          oval(c,-1.76,-2,.86,1.07,night,0);
          oval(c,2.43,-2.56,1.46,.88,'#fff5db',0);c.restore();
        }
        shape(c,'M-7 0Q0 4 7 0Q2 8 -7 0Z',china(c,0,5),.91);
        c.restore();
        glint(c,tipx+5,tipy-7,3.13*present,paper);
      });
  }
};
function atRind(c,s){
  at(c,0,0,0,s,1);
  shape(c,'M11 6L13 10L10 12L7 8M4 11L5 14',null,1.64,'#407447');
  c.restore();
}

const icePop={
  name:'剥开冰棒纸',duration:9.3,
  pose(t,k){
    const pinch=hold(t,.69,8.43,.95),tear=ramp(t,1.71,4.34),show=hold(t,4.44,8.66,.91);
    const ripple=sin(t*9.5)*sin(PI*tear),pack=13*(1-ramp(t,.54,1.43));
    const x=8+pack+9*tear+3*show*sin(t*2.43),y=26+1.37*ripple-6.36*show;
    const wx=8+pack-31.33*tear,wy=11+11.06*tear+1.23*ripple;
    const lx=mix(-28,wx-15+7*tear,pinch),ly=mix(26,wy+6,pinch);
    const a=.11*show*sin(t*2.37+.6);
    return frame(k,[[lx,ly],[x,y]],{look:-.37*(1-tear)+.46*show,
      nod:.5*pinch-.38*show,drop:1.05*ripple,sway:.026*show+.008*ripple,shift:.7*tear,
      smile:t>5.81&&t<6.93},c=>{
        at(c,x,y,a);
        rect(c,-2.85,-21,5.7,31,2.82,'#e8b774',1.19);
        rect(c,-9,-36,18,29,7.13,rampColor(c,-36,-7,'#d5fcff','#6fe2e3','#467caf'),1.36);
        shape(c,'M-8 -19Q-6 -24 -3 -21T3 -21Q6 -19 8 -22V-15Q5 -9 0 -9Q-5 -9 -8 -14Z','#fff5ce',.93);
        stroke(c,paper,1.72,-5,-30,-5,-24);
        stroke(c,'#53b4c5',1.21,3,-29,3,-24);c.restore();
        at(c,wx,wy,.08*ripple-.23*tear,1-.22*tear,1-.29*tear);
        shape(c,'M-13 -24L-8 -22L-5 -24L-2 -22L2 -24L6 -22L10 -24L13 -22L11 -6L13 10L10 14L6 12L3 14L-1 12L-5 14L-8 12L-13 14Z',
          rampColor(c,-23,14,'#fff8be','#fda975','#e36174'),1.34);
        stroke(c,ink,1.13,-11,-19,10,-19);stroke(c,'#fff5d2',1.23,-11,8,10,8);
        at(c,0,-6,-.31,1-.13*tear);
        oval(c,0,0,7.24,7.02,'#fff7cb',1);
        for(let i=0;i<6;i++){
          c.rotate(PI/3);
          shape(c,'M0 -1L-2 -5L2 -5Z','#ed8644',.63,'#da7354');
        }
        c.restore();c.restore();
      },c=>{
        for(let i=0;i<3;i++){
          const u=(t-4.65-i*.89)/1.38;
          if(u<=0||u>=1)continue;
          c.save();c.globalAlpha*=sin(u*PI);
          oval(c,x+(i%2?9:-9),y-14+19*u*u,1.47,2.34,'#b3ecff',.8,'#4985a7');c.restore();
        }
        glint(c,x+5,y-31,3.7*show*(.76+.24*sin(t*4)),snow);
      });
  }
};

function cartridge(c,x,y,a){
  at(c,x,y,a);
  rect(c,-8.77,-10,17.54,21,1.97,deep(c,-10,21),1.19);
  rect(c,-6.53,-8,13.06,11.63,.89,'#f5de96',.92);
  shape(c,'M-5 2L-2 -4L0 -1L3 -6L6 2Z','#63adc9',.81);
  oval(c,-3,-5,1.53,1.53,'#fc8668',.44);
  for(let i=-2;i<=2;i++)rect(c,i*2.52-1,7,1.87,3.03,.27,gold,.37);
  c.restore();
}
function hoop(c,x,y,slope,front){
  const a=front?0:PI;
  c.beginPath();c.ellipse(x,y,14,4.27+7.1*slope,0,a,a+PI);
  finish(c,null,4.33,ink);finish(c,null,2.73,'#ff9d69');finish(c,null,.86,'#fff9be');
}
// 套圈先越过奖品顶部，再落到卡带架上。取出卡带时，圈仍留在底座。
const ringToss={
  name:'套圈赢卡带',duration:9.9,
  pose(t,k){
    const wind=hold(t,.67,3.34,1.1),throwIt=ramp(t,2.23,3.96),land=flash(t,3.91,.51);
    const fetch=hold(t,4.32,8.7,1.16),prize=ramp(t,5.87,7.43);
    const lift=hold(t,7.19,9.21,.78);
    const x=-9-4*prize,y=27;
    const hx=mix(20+5*wind,x,throwIt),hy=mix(23-9*wind,25,throwIt)-27*sin(PI*throwIt)-2.48*land;
    const cx=mix(-9,21,prize),cy=16+5*prize-4*sin(PI*prize)-1.9*lift;
    const rx=mix(31+7*wind,cx+9,fetch),ry=mix(25-10*wind,cy+4,fetch);
    const slope=.83*(1-throwIt);
    return frame(k,[[x-18,29],[rx,ry]],{look:.47*(1-throwIt)-.36*throwIt+.82*prize,nod:.3+.27*fetch-.29*lift,
      drop:1.17*land-1.31*wind,sway:-.024*wind+.017*prize,smile:t>7.37&&t<8.43},c=>{
        at(c,x,y);
        rect(c,-19,-3,38,12,3.84,deep(c,-3,12),1.36);
        rect(c,-13,-6,26,6,2.34,'#aa7fc9',1.03);
        for(let i=-2;i<=2;i++)dot(c,i*6.19,5,throwIt>.95?gold:'#76638a');
        c.restore();
        hoop(c,hx,hy,slope,false);
        cartridge(c,cx,cy,.13*lift*sin(t*3.36));
        hoop(c,hx,hy,slope,true);
      },c=>scatter(c,x,16,(t-3.9)/1.04,'#a5efff'));
  }
};

// 竖屏掌机只显示电量。插头进槽后四格电量才依次亮起，满电后再拔线。
const charge={
  name:'给掌机充电',duration:9.6,
  pose(t,k){
    const present=hold(t,.56,9.12,.84),plug=hold(t,1.31,8.31,1.21);
    const rising=ramp(t,2.53,6.75),full=hold(t,6.62,9.12,.54);
    const x=-9+4*full,y=25-2.34*present-2.72*full;
    const rx=mix(32,x+23,plug),ry=mix(25,y+2,plug)-1.81*sin(PI*plug);
    const tx=rx-11,ty=ry;
    return frame(k,[[x-12,y+3],[rx,ry]],{sway:.016*present-.026*full,shift:full,
      nod:.51*plug-.33*full,drop:flash(t,2.32),look:-.32*plug+.25*(1-full),smile:t>7.02&&t<7.91},c=>{
        cable(c,rx+3,ry,22,52,x+8,y+20,'#f2c482');
        at(c,x,y);
        rect(c,-13,12,26,12.65,3.17,steel(c,12,13),1.21);
        rect(c,-9,16.32,17,6,1.37,night,.97);
        for(let j=0;j<4;j++)rect(c,-7.6+j*3.8,17.61,2.34,3.46,.58,plug>.98?sky:'#687d97',0);
        rect(c,-14,-22,28,37,4.38,light(c,-22,37),1.43);
        rect(c,-11,-19,22,18,1.84,night,.98);
        rect(c,-8,-15,15,9,1.18,null,1.05,paper);
        rect(c,7,-13,2.1,4.32,.76,paper,0);
        for(let i=0;i<4;i++){
          const ready=rising*4>i+.92;
          const active=rising*4>i&&rising*4<i+1;
          rect(c,-6.7+i*3.32,-13.65,2.6,6.29,.54,ready?'#84f5ca':
            active&&sin(11*t)>0?gold:'#504470',0);
        }
        shape(c,'M-8 2H-5V5H-2V8H-5V11H-8V8H-11V5H-8Z',night,.83);
        dot(c,6,8,ruby);dot(c,10,4,gold);
        rect(c,11,-.99,3.46,6.11,.68,night,.84);c.restore();
        at(c,tx,ty);
        rect(c,0,-2,8.51,4,.72,steel(c,-2,4),.86);
        rect(c,4,-3.33,12.31,6.68,1.21,china(c,-4,8),1.08);
        c.restore();
      },c=>glint(c,x+8,y-15,full*(2.95+1.47*sin(t*5)),snow));
  }
};

// 绒尾迷梦。用皮肤上的黑兔耳、粉领结、胡萝卜挂件和白绒尾安排轻巧的近景。
// 兔耳盅扣住托盘后才亮出骰子，抬盅时手跟住盅侧的耳把。
function die(c,x,y,side,tilt){
  at(c,x,y,tilt);
  shape(c,'M-6 -4L-2 -7H8L5 -4Z',paper,.94);
  shape(c,'M5 -4L8 -7V3L5 6Z','#b1bbdf',.9);
  rect(c,-6,-4,11,10,1.87,china(c,-4,10),1.01);
  const pips=side===1?[[0,1]]:[[-3,-1.47],[2,-1.47],[-3,3.54],[2,3.54],[0,1]];
  for(const [u,v] of pips)oval(c,u,v,side===1?2.43:1.02,side===1?2.33:1.01,side===1?ruby:night,0);
  c.restore();
}
function bunnyCup(c,x,y,a,shake){
  at(c,x,y,a);
  for(const s of [-1,1]){
    at(c,s*5,-9,s*(.3+.12*shake));
    oval(c,0,-6,3.47,8.73,night,1.13);
    oval(c,0,-6,1.71,6.13,'#ffa4b9',.84);c.restore();
  }
  shape(c,'M-15 9L-10 -9Q0 -15 10 -9L15 9Z',rampColor(c,-11,10,'#977eac','#513664','#271f3c'),1.42);
  rect(c,-16,7,32,4.32,1.75,gilt(c,7,4),1);
  shape(c,'M0 1Q-10 -9 -7 5L0 2Q9 8 7 -5Z',pink(c,-5,10),.96);
  dot(c,0,1,gold);stroke(c,paper,1.16,-8,-7,-10,-1);
  c.restore();
}
const dice={
  name:'兔耳摇骰盅',duration:9.5,
  pose(t,k){
    const shake=hold(t,.74,3.45,.69),cover=hold(t,3.21,6.59,1.13),show=hold(t,6.51,9.14,.81);
    const click=flash(t,4.17,.53),s=shake*sin(t*7.25);
    const x=-6+4*show,y=29-4*show;
    const cx=mix(17+4.84*s+10*show,x,cover),cy=19+3.02*shake*cos(7.25*t)-2.12*cover-3*sin(PI*cover)+click;
    const angle=.24*s+.11*(1-cover);
    const gx=cx+11*cos(angle)-5*sin(angle),gy=cy+11*sin(angle)+5*cos(angle);
    return frame(k,[[x-21,y+1],[gx,gy]],{sway:.024*s-.017*show,look:.5*(1-cover)-.42*show,
      nod:.28*cover+.37*click+.18*show,drop:1.64*click,shift:-show,smile:t>7.41&&t<8.31},c=>{
        at(c,x,y);
        shape(c,'M-23 -3Q0 -10 23 -3L20 6Q0 12 -20 6Z',light(c,-5,13),1.28);
        oval(c,0,-2,23,5.41,gilt(c,-7,11),1.13);
        oval(c,0,-2,20,3.77,'#773a68',.99);
        if(t>4.23){
          die(c,-7,-8.61,5,-.18);die(c,6.23,-8.03,1,.17);
        }
        c.restore();
        bunnyCup(c,cx,cy,angle,s);
      },c=>{
        if(shake>.06){
          c.save();c.globalAlpha*=shake*.87;
          for(const q of [-1,1])atShake(c,cx+q*18,cy-4,q);
          c.restore();
        }
        scatter(c,x,y-9,(t-5.86)/1.36,'#ffaacd');
        glint(c,x+5,y-11,show*3.34);
      });
  }
};
function atShake(c,x,y,s){
  at(c,x,y,0,s,1);shape(c,'M0 -4Q4 0 0 5M4 -5Q9 0 4 6',null,1.27,'#fda976');c.restore();
}

// 缎带的折褶跟随两只手。先抚平左边，再放开右边，最后将中扣别到衣领处。
function bowWing(c,x,y,s,fold,flutter,wide){
  at(c,x,y,flutter,s*wide,1);
  at(c,0,1,-.16+.24*fold+.13*sin(flutter));
  shape(c,'M2 0L11 -1L19 19L12 16L8 22Z',pink(c,-1,23),1.14);
  stroke(c,'#fff7dc',1.04,8,1,14,14);c.restore();
  at(c,0,0,0,1,.54+.46*fold);
  shape(c,'M0 -3C8 -5 20 -20 24 -9Q29 0 24 9Q21 14 15 10L0 3Z',
    pink(c,-14,25),1.29);
  shape(c,'M5 0L19 -4Q16 0 21 3Z','#bb4165',.89,'#8c385c');
  shape(c,'M8 -4Q22 -15 22 -8',null,1.67,paper);
  shape(c,'M8 5Q19 13 22 8',null,.97,'#ffe8c2');c.restore();c.restore();
}
const satin={
  name:'整理粉领结',duration:9.3,
  pose(t,k){
    const lift=hold(t,.67,8.86,.96),left=ramp(t,1.59,3.02),right=ramp(t,3.05,4.41);
    const align=hold(t,4.67,8.86,1.07),fit=hold(t,5.53,7.62,.82);
    const clip=flash(t,5.86,.66);
    const x=1.66*(left-right),y=24-4*lift-5.43*align-2.37*fit;
    const wing=s=>{
      const q=s<0?left:right;
      const broad=.82+.21*q+.12*sin(PI*q);
      const bend=s*(.14-.21*q+.28*fit+.12*sin(PI*q));
      const gx=x+s*22*broad*cos(bend)-5*sin(bend),gy=y+5*cos(bend)+s*22*broad*sin(bend);
      return {q,broad,bend,hand:[gx,gy]};
    };
    const l=wing(-1),r=wing(1);
    return frame(k,[l.hand,r.hand],{look:-.62*lift*(1-left)+.61*(left-right),nod:.5*lift-.33*fit,
      drop:clip,sway:-.018*(left-right)+.016*fit,smile:t>6.25&&t<7.33},c=>{
        at(c,x,y);
        oval(c,0,-2,24+2.02*align,5.9,null,4.02,night);
        oval(c,0,-2,24+2.02*align,5.9,null,1.09,gold);c.restore();
        bowWing(c,x,y,-1,l.q,l.bend,l.broad);bowWing(c,x,y,1,r.q,r.bend,r.broad);
        at(c,x,y,0,1-.12*clip,1);
        rect(c,-5.41,-6.25,10.82,12.5,3.33,gilt(c,-6,12),1.24);
        shape(c,'M0 -5L4 0L0 5L-4 0Z','#d64571',.94);
        glint(c,-1,-1.35,1.81,snow);c.restore();
      },c=>glint(c,x+2,y-4,4.64*clip));
  }
};

function carrot(c,x,y,angle){
  at(c,x,y,angle);
  for(const i of [-1,0,1]){
    at(c,0,-6,i*.69);
    oval(c,0,-4.5,2.4,5.37,i?'#6bc77e':'#46a76e',1);
    stroke(c,'#d9f788',.87,0,-6,0,-2);c.restore();
  }
  shape(c,'M-7 -3Q-6 -10 0 -8Q8 -9 7 -1L2 10Q0 15 -3 9Z',
    rampColor(c,-8,13,'#ffce66','#ff924a','#da5345'),1.34);
  stroke(c,'#cd6344',1.18,2,-3,6,-4);
  stroke(c,'#cd6344',1.18,-5,1,-2,2);
  stroke(c,'#fff3aa',1.36,-4,-5,-5,-3);
  oval(c,0,-7,3.3,1.71,ruby,.87);c.restore();
}
// 依次换手三回。起点和落点由同一只手的出手、承接时刻求得，空中不跟随手腕。
const toss={
  name:'胡萝卜抛接',duration:9.6,
  pose(t,k){
    const times=[1.59,3.78,6.04],air=1.34;
    function palm(s,age){
      let impulse=0,load=0;
      for(let i=0;i<times.length;i++){
        const leave=times[i],from=i%2?1:-1;
        if(s===from){
          load+=flash(age,leave-.93,.57);impulse+=flash(age,leave-.38,.78);
        }else load+=flash(age,leave+air-.12,.64);
      }
      return [s*(29+3.07*impulse-2.76*load),24-4.03*impulse+3.65*load];
    }
    const l=palm(-1,t),r=palm(1,t),last=times.filter(start=>start<=t).length-1;
    const s=last%2===0?-1:1;
    let [cx,cy]=last<0?l:s<0?r:l,angle=.39*(last<0?-1:-s);
    if(last>=0&&t<times[last]+air){
      const q=(t-times[last])/air,A=palm(s,times[last]),B=palm(-s,times[last]+air);
      cx=mix(A[0],B[0],q);cy=mix(A[1],B[1],q)-4*24*q*(1-q);
      angle=mix(.39*s,-.39*s,q)-s*tau*q;
    }
    const finish=flash(t,7.51,1.31);
    return frame(k,[l,r],{sway:.027*cx/32,look:.85*cx/33,shift:1.06*cx/34,
      nod:.22+.29*cy/32,drop:.75*(cy-20)/18,smile:t>7.86&&t<8.87},null,c=>{
        carrot(c,cx,cy-10,angle);
        glint(c,cx+7,cy-13,3.17*finish);
      });
  }
};

// 白绒尾是可取下的服装配件。梳齿压过的地方缩进，离开后绒毛逐渐回弹。
function tuft(c,x,y,fluff,squeeze){
  at(c,x,y,0,1+.12*fluff,1+.086*fluff-.1*squeeze);
  for(let pass=0;pass<2;pass++)for(let i=0;i<12;i++){
    const p=i*tau/12,r=11.17+.82*sin(i*7+fluff*4);
    const tx=r*cos(p),ty=r*sin(p);
    oval(c,tx,ty,6.58,6.67,pass?(i<6?'#dfdff1':'#fffdf8'):ink,pass?0:2.62);
  }
  oval(c,0,0,14.2,14.3,china(c,-14,29),0);
  for(let i=0;i<5;i++){
    at(c,-9+4.61*i,3.45+sin(i*4)*2);
    shape(c,'M-2 1Q0 4 2 1',null,1.09,'#c5b8d8');c.restore();
  }
  stroke(c,paper,1.82,-11,-5,-9,-8,-6,-9);c.restore();
}
const brushTail={
  name:'梳理白绒尾',duration:9.6,
  pose(t,k){
    const groom=hold(t,1.07,7.51,1.03),shine=hold(t,7.03,9.01,.66);
    const u=sin((t-1.73)*4.16),v=cos((t-1.73)*4.16),fluff=ramp(t,2.01,7.18);
    const x=-8+3.31*shine,y=23-2.51*shine;
    const rx=mix(31,13+4.98*u,groom),ry=mix(24,23+4.19*v,groom);
    const a=.14+.18*v*groom;
    const bx=rx-19*cos(a),by=ry-19*sin(a);
    const pressure=groom*sat(v+.13);
    return frame(k,[[x-16,y+4],[rx,ry]],{look:-.34*groom,nod:.48*groom+.19*pressure,
      sway:-.012*groom*u+.021*shine,drop:.83*pressure,smile:t>7.25&&t<8.21},c=>{
        at(c,x-17,y+3,.06*sin(2*t));
        oval(c,0,0,6.3,6.16,null,4.18,ink);
        oval(c,0,0,6.3,6.16,null,2.09,gold);c.restore();
        tuft(c,x,y,fluff,pressure);
        at(c,rx,ry,a);
        rect(c,-19,-2.36,28,4.72,1.84,gilt(c,-2,5),1.18);c.restore();
      },c=>{
        at(c,bx,by,a);
        for(let i=-2;i<=2;i++)stroke(c,ink,1.24,2.71*i,1,2.71*i,5.51);
        rect(c,-8,-5,16,7.5,3.49,pink(c,-5,7),1.13);
        stroke(c,paper,1.27,-4,-3,4,-3);c.restore();
        glint(c,x-10,y-13,3.71*shine);glint(c,x+13,y+5,3.29*shine,paper);
      });
  }
};

export const outfitsA={
  cacacia:[mail,fourWheel,pod,redThread],
  cacacia2:[developer,projector,phaseCore,claw],
  cacacia3:[melon,icePop,ringToss,charge],
  cmarian2:[dice,satin,toss,brushTail]
};

