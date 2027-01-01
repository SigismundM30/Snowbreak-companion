// 共享道具，个人操作。手掌、握柄、按钮和落点全部用相同肩线坐标。
// 每行都指明接听的节奏、巡逻的五个停靠点、要查的物资、抛光手法、
// 侦察航线、信标故障、简报次序。手势的先后与物件的状态直接关联。
import {sat,ease,ramp,hold,mix,ink,paper,gold,ruby,at,finish,oval,rect,stroke,
  shape,rampColor,gilt,china,glint,scatter,frame} from './hobby-a.js';

const {sin,cos,PI,max,min,abs,hypot,floor}=Math,tau=2*PI;
const sea='#64e3e3',night='#333458',white='#ffffff',trim='#6387b2';
const blue=(c,y,h)=>rampColor(c,y,y+h,'#abdcf8','#6996ca','#43476f');
const metal=(c,y,h)=>rampColor(c,y,y+h,'#ecedff','#a0b5ce','#54617c');
const visor=(c,y,h)=>rampColor(c,y,y+h,'#5eb5ce','#376888','#29365d');
const order=(call,path,part,polish,flight,fix,report,end)=>
  ({call,path,part,polish,flight,fix,report,end});
const habits={
  晴:order('10110','20112','optic','across','sector','tuner','021','review'),
  妮塔:order('11001','12021','cell','loop','quick','joint','210','proud'),
  薇蒂雅:order('01111','10221','chip','arc','circle','relay','201','play'),
  克罗瑞纳:order('10001','21012','heat','spiral','hover','tuner','012','offer'),
  胧嫣:order('01010','01211','cable','arc','eight','joint','102','tease'),
  // 里芙习惯短答、直线扫描，芬妮爱把好结果亮出来；辰星会复核。
  里芙:    order('10100','11200','cell',   'across','pass',   'joint','012','signal'),
  芬妮:    order('11011','10210','optic',  'arc',   'reveal', 'tuner','210','proud'),
  辰星:    order('10010','20011','sample', 'spiral','sector', 'joint','021','review'),
  凯茜娅:  order('00111','02010','cable',  'arc',   'feint',  'relay','201','tease'),
  茉莉安:  order('10001','01100','optic',  'spiral','hover',  'tuner','102','offer'),
  安卡希雅:order('11100','22120','chip',   'across','zigzag', 'relay','120','play'),
  米娅:    order('11010','20120','cell',   'loop',  'ascent', 'relay','012','offer'),
  肴:      order('01000','11111','cell',   'across','quick',  'joint','201','rest'),
  苔丝:    order('10111','01201','cable',  'loop',  'circle', 'tuner','210','play'),
  瑟瑞斯:  order('01011','21022','sample', 'arc',   'return', 'relay','102','review'),
  伊切尔:  order('11101','12101','optic',  'loop',  'follow', 'joint','120','curious'),
  恩雅:    order('10011','12011','heat',   'across','escort', 'relay','021','offer'),
  芙提雅:  order('11110','00120','chip',   'spiral','square', 'joint','102','curious'),
  琴诺:    order('00101','11021','heat',   'arc',   'wait',   'tuner','012','shy'),
  猫汐尔:  order('01101','01022','chip',   'arc',   'track',  'relay','201','curious'),
  卜卜:    order('01110','02200','cable',  'loop',  'eight',  'tuner','120','proud'),
  奈莉德:  order('10101','12222','sample', 'spiral','coast',  'joint','021','signal')
};
const styleFor=role=>habits[role]||habits.里芙;

// 收尾时，近看、展示、藏到胸前和直接放下对应不同轨迹，避免靠统一调速区分性格。
function response(t,end,u){
  const beat=sin(t*4.5);
  switch(end){
    case 'signal':return [0,-3.4*u,0];
    case 'proud':return [3.3*u,-5.6*u,.11*u];
    case 'review':return [-1.7*u,-3*u,.13*beat*u];
    case 'tease':return [-3.5*beat*u,-2.8*u,-.13*u];
    case 'offer':return [1.8*u,-4.3*u,.025*u];
    case 'play':return [2.6*beat*u,-4*u+1.21*beat*u,.1*beat*u];
    case 'rest':return [-2*u,2*u,.09*u];
    case 'curious':return [1.3*u,-5.3*u,.14*beat*u];
    case 'shy':return [-3.1*u,-2.3*u,-.12*u];
  }
  return [0,0,0];
}
const blink=(t,start,d=.65)=>hold(t,start,start+d,min(.16,.32*d));
function ring(c,x,y,a,b,color,width=1.4){
  c.beginPath();c.arc(x,y,a,b[0],b[1]);finish(c,null,width,color);
}
function cable(c,x,y,m,n,u,v){
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(m,n,u,v);
  finish(c,null,2.78,night);finish(c,null,.97,'#9fb4cc');
}
function joy(c,x,y,r,lit){
  oval(c,x,y,r,r,night,.84);
  oval(c,x,y,.67*r,.67*r,lit?sea:'#6a7aa4',.53);
  if(lit)oval(c,x-.23*r,y-.32*r,.19*r,.19*r,paper,0);
}
function antenna(c,x,y,a,h){
  at(c,x,y,a);
  rect(c,-1.3,-h,2.6,h,1,'#697695',1);
  rect(c,-2,-6,4,7,.93,'#424966',.89);
  oval(c,0,-h,2,2,ruby,.9);c.restore();
}

// 右手把耳麦贴近耳侧，左手按发话键。下行和回话是两段独立的电平，
// 比如琴诺先听、犹豫一下才短答两次，肴按一下就收工。
const comms={
  key:'comms',name:'检查战术耳麦',duration:9.3,
  pose(t,k,role){
    const {call,end}=styleFor(role);
    const up=hold(t,.66,end==='rest'?6.81:8.61,1.29);
    const listen=hold(t,1.88,3.46,.4),send=hold(t,3.06,6.76,.62);
    const done=hold(t,6.19,8.42,.69);
    const [dx,dy,turn]=response(t,end,done);
    let pulse=0;
    for(let i=0;i<call.length;i++)if(call[i]==='1')pulse+=blink(t,3.35+.58*i,.49);
    const lx=-27+5.2*send+dx,ly=26-4*send-1.32*pulse+dy;
    const a=-.17+.15*send+turn;
    const rx=30+10.5*up+1.3*listen-(end==='tease'?2*done:0);
    const ry=24-29.1*up+1.83*pulse+2.43*done;
    const ear=.24+.12*up-.16*listen+.06*pulse;
    const ok=end!=='review'&&end!=='signal';
    return frame(k,[[lx,ly],[rx,ry]],{outer:[false,true],look:.58*listen-.59*send,
      sway:.021*up-.027*send+.032*turn,shift:.83*listen,drop:1.21*pulse,
      nod:.42*send+.31*pulse,smile:ok&&done>.8&&t<7.73},c=>{
        cable(c,lx+6,ly+3,7,60+6*up,rx,ry+5);
        at(c,lx+3,ly-7,a);
        antenna(c,-4,-12,-.12,14);
        rect(c,-9,-17,23,28,4,blue(c,-17,27),1.37);
        rect(c,-7,-15,18,11,1.8,night,.95);
        rect(c,12,-5,3-1.16*pulse,10,1.3,pulse?gold:ruby,.93);
        for(let i=0;i<5;i++){
          const h=1.1+(1.1+5.3*abs(sin(t*9+i)))*(listen+pulse*.9);
          rect(c,-5.3+3.07*i,-6-h,1.97,h,.63,pulse>.4?gold:sea,0);
        }
        for(let i=0;i<3;i++)stroke(c,night,1,5,1+i*2.8,10,1+i*2.8);
        c.restore();
        at(c,rx,ry,ear);
        rect(c,-2,-22,5,29,2.08,metal(c,-22,29),1.11);
        oval(c,0,-22,9.6,12,night,1.38);
        oval(c,2,-22,8.51,10.44,metal(c,-33,22),1.06);
        oval(c,3,-22,6.45,7.75,'#5e77a4',1);
        joy(c,4,-22,4.15,up>.8);
        shape(c,'M-3 -18Q-7 -4 -21 -7',null,2.42,night);
        shape(c,'M-3 -18Q-7 -4 -21 -7',null,.77,'#a4bbdf');
        rect(c,-25,-9.3,8,4.8,2.4,'#373550',1.08);
        if(pulse>.14)oval(c,-23,-7,1.42,1.27,gold,0);
        c.restore();
      },c=>{
        at(c,rx,ry,ear);
        for(let i=0;i<3;i++){
          const w=listen*sat(1.24-.25*i)+pulse*(1-.2*i);
          if(w>.01){
            c.save();c.globalAlpha*=w;
            ring(c,0,-22,14+4*i,[-.54,.54],pulse>0?gold:sea,1.92);c.restore();
          }
        }
        c.restore();
        glint(c,lx+12,ly-19,done*3.9);
      });
  }
};

// 巡逻图的五列分别是驻地、林缘、渡口、山口、信号台。规划针的针尖和
// 当前折线端点共用坐标。复核型角色会沿原线回查最后一段再确认。
const routePlan={
  key:'routePlan',name:'规划巡逻路线',duration:9.6,
  pose(t,k,role){
    const {path,end}=styleFor(role),ready=hold(t,.37,9.12,1.17);
    const point=hold(t,.68,7.98,1.22),result=hold(t,7.04,9.01,.75);
    const revisit=end==='review'||end==='curious'||end==='tease';
    const [dx,dy,turn]=response(t,end,result);
    const nodes=[...path].map((n,i)=>[-14+7.43*i,12+5.1*Number(n)]);
    let travel=0;
    for(let i=0;i<4;i++)travel+=ramp(t,2.02+i*1.04,2.9+i*1.04);
    if(revisit)travel-=.72*hold(t,6.07,7.02,.45);
    const j=min(3,floor(travel)),a=travel-j,[u,v]=nodes[j],[r,s]=nodes[j+1];
    const tx=mix(u,r,a),ty=mix(v,s,a);
    const x=-4+.57*dx,y=22-1.33*ready+.36*dy;
    const rx=mix(27,x+tx+17.4,point),ry=mix(25,y+ty-15,point)+1.45*sin(PI*point);
    const bx=rx-17.4,by=ry-5;
    return frame(k,[[x-23,y+6],[rx,ry]],{sway:.014*(travel-2)*point+turn*.12,
      nod:.62*point+.17*sin(PI*a),look:.68*point*(travel*.5-1),shift:point*(travel*.59-1),
      smile:result>.73&&(end==='proud'||end==='offer'||end==='play')},c=>{
        at(c,x,y-20);
        rect(c,-24,2,48,34,2.7,metal(c,2,34),1.51);
        rect(c,-22,4,44,30,1.37,'#dfefd1',1);
        shape(c,'M-21 8Q-13 1 -3 9L-8 20L-21 17Z','#9dc29d',.77,'#688e74');
        shape(c,'M-4 5Q3 13 -2 19T1 33',null,4.15,'#78bdcf');
        shape(c,'M-4 5Q3 13 -2 19T1 33',null,1.22,'#dceffe');
        shape(c,'M5 13L9 6L13 13L16 8L21 14','#c89c7c',.82);
        shape(c,'M8 24Q15 32 22 25V33H5Z','#85cbd6',0);
        for(let i=-2;i<=2;i++){
          stroke(c,'#49856c55',.72,i*7,5,i*7,32);
          stroke(c,'#497f6855',.72,-21,19+i*5,21,19+i*5);
        }
        for(const d of [-1,1])rect(c,21*d-1.28,12,2.56,11,.83,'#5a728f',.96);
        rect(c,-13,27,23,4.3,1.3,night,.84);
        for(let i=0;i<5;i++)rect(c,-11+4.18*i,28,3.12,2.26,.65,i<=travel?sea:'#666786',0);
        c.beginPath();c.moveTo(...nodes[0]);
        for(let z=1;z<=j;z++)c.lineTo(...nodes[z]);
        c.lineTo(tx,ty);finish(c,null,2.72,'#fff3dc');finish(c,null,1.48,'#af4058');
        for(let i=0;i<5;i++)oval(c,...nodes[i],1.85,1.85,i<=travel?ruby:paper,.88);
        if(result>0){
          const [fx,fy]=nodes[4];
          at(c,fx,fy,0,result);
          stroke(c,ink,1.5,0,0,0,-10);
          shape(c,'M0 -10L8 -8L0 -5Z',ruby,.95);c.restore();
        }
        c.restore();
        stroke(c,ink,4.7,bx,by,rx+6,ry+1.72);
        stroke(c,'#7087af',2.78,bx,by,rx+6,ry+1.72);
      },c=>{
        stroke(c,ink,4.7,bx,by,rx-6,ry-1.72);
        stroke(c,'#92aed3',2.6,bx,by,rx-6,ry-1.72);
        oval(c,bx,by,2.31,2.31,gold,1);
        if(point>.8)ring(c,bx,by,3.47+sin(t*5)*.75,[0,tau],ruby,.85);
        glint(c,x+18,y-14,3.17*result,paper);
      });
  }
};

// 领用补给时，电芯看电量、样本看沉淀、镜片对焦、线盘试放线、
// 芯片读写、暖贴试温。取出的物件在开盖前与归位后都在原来的格子里。
function component(c,part,t,test){
  const pulse=.5-.5*cos(6*t);
  switch(part){
    case 'cell':
      rect(c,-4,-20,8,4,1.08,metal(c,-20,4),1.09);
      rect(c,-7,-17,14,23,3.11,blue(c,-17,23),1.33);
      rect(c,-5,-15,10,12,1.34,night,.88);
      for(let i=0;i<3;i++)rect(c,-3.5,-7-i*3.2,7,2.32,.48,i===0||test*3>=i?sea:'#536c86',0);
      if(test>.89)glint(c,4,-19,3.08*test);
      break;
    case 'optic':
      rect(c,-7,-9,14,16,2.9,metal(c,-9,16),1.21);
      at(c,0,-11,test*(.54+pulse));
      oval(c,0,0,9.3,9.3,night,1.18);
      oval(c,0,0,7.4,7.4,visor(c,-8,16),1.02,white);
      ring(c,0,0,5.2,[3.18,4.51],paper,1.62);
      oval(c,0,0,2.32+test*1.8,2.32+test*1.8,'#22204c',.67);
      oval(c,-1,-1,.96,1,sea,0);
      glint(c,6,-5,test*3.15,paper);c.restore();
      break;
    case 'sample':
      rect(c,-5,-18,10,24,4.31,china(c,-18,24),1.32);
      rect(c,-6.2,-19,12.4,5,1.42,ruby,1);
      rect(c,-3.51,-10,7.02,14,2.65,visor(c,-10,14),0);
      for(let i=0;i<3;i++)oval(c,-2+i*2,-5-7.29*test*((.34*i+t*.7)%1),1,1,sea,0);
      stroke(c,white,.91,3,-12,3,-4);
      break;
    case 'cable':
      at(c,0,-8);
      if(test>.01){
        const ex=-7-8*test,ey=1+(14+3*sin(t*6))*test;
        cable(c,-5,0,-18,7,ex,ey);
        rect(c,ex-2.3,ey,4.6,5.15,1,gold,.92);
      }
      oval(c,0,0,10.1,10.1,metal(c,-10,20),1.21);
      for(const r of [8,6.1,4.2])oval(c,0,0,r,r,null,1.66,'#475480');
      at(c,0,0,test*1.83*tau);
      rect(c,-2.4,-2.4,4.8,4.8,.82,'#ffe2a2',1);
      stroke(c,ruby,1.57,0,-9,0,-5);c.restore();c.restore();
      break;
    case 'chip':
      rect(c,-8,-17,16,21,1.8,'#3b8c82',1.22);
      for(let i=0;i<5;i++)rect(c,-6.71+2.82*i,-18,1.8,5.27,.21,gold,.48);
      rect(c,-5,-12,10,8,1.04,night,.84);
      for(let i=0;i<3;i++)oval(c,-3+i*3,-8,1.03,1.03,test>.14&&pulse+i*.26>.59?sea:'#566383',0);
      stroke(c,'#a8ecc9',.77,-5,-3,-6,1,1,1);
      break;
    case 'heat':
      rect(c,-8,-16,16,21,3.38,rampColor(c,-16,5,'#ffbb8b','#e64567','#96355c'),1.3);
      stroke(c,'#ffefba',1.12,-6,-14,6,-14);
      for(let i=-1;i<=1;i++){
        at(c,i*4,-5-2*pulse*test);
        shape(c,'M0 0Q-2 -2 0 -3T0 -7',null,1.35,paper);c.restore();
      }
      if(test>0){
        at(c,0,-19-6*pulse);c.globalAlpha*=test;
        shape(c,'M-3 0Q-6 -3 -3 -6T-3 -12M3 0Q0 -3 3 -6T3 -12',null,1.53,'#ffcb9e');
        c.restore();
      }
  }
}
const supply={
  key:'supply',name:'清点补给箱',duration:9.8,
  pose(t,k,role){
    const {part,end}=styleFor(role);
    const lid=hold(t,.87,9.07,1.02),grip=hold(t,1.82,8.06,.78);
    const lift=hold(t,2.57,7.4,1.38),check=hold(t,3.85,6.16,.65);
    const [dx,dy,turn]=response(t,end,check);
    const x=-5-4*lift,y=25+1.34*lift;
    // 镜筒横扫，暖贴靠近胸前，线盘向外放线。瑟瑞斯会再晃一次样本，
    // 猫汐尔把芯片侧过来确认边缘，芙提雅则抬高芯片观察指示灯。
    let testX=0,testY=0;
    switch(part){
      case 'optic':testX=4.42*sin(t*3.52);break;
      case 'heat':testX=-9.23;testY=-1.3;break;
      case 'cable':testX=4.13;testY=1.61*cos(t*5);break;
      case 'chip':
        testX=role==='猫汐尔'?-6.76:2.21;
        testY=role==='芙提雅'?-1.57:1.74*sin(4*t);break;
      case 'sample':testX=role==='瑟瑞斯'?5.21*cos(7*t):-3.31*sin(3*t);break;
      case 'cell':testY=2*blink(t,4.36);break;
    }
    const px=mix(x+11,28+dx+check*testX,lift);
    const py=mix(y+3,21.2+.36*dy+check*testY,lift)-5*sin(lift*PI);
    const wobble=part==='sample'?.53*sin(t*4):part==='cable'?-.16:part==='optic'?.21*cos(t*3):.094*sin(t*4);
    const alpha=turn+check*wobble;
    const rx=mix(x+23,px+4,grip),ry=mix(y+2-6.87*sin(PI*lid),py,grip);
    const panel=cos(PI*lid);
    function inspect(c){
      at(c,px-3.31*lift,py-3.68*lift,alpha,1+.16*lift);
      component(c,part,t,check);c.restore();
    }
    return frame(k,[[x-21,y+1],[rx,ry]],{nod:.33*lid+.24*check,look:.83*lift-.16*lid,
      sway:.027*lift+.018*check*wobble,shift:1.23*lift,drop:1.18*(lid-lift),
      smile:check>.78&&['proud','play','curious','offer'].includes(end)&&t>4.7},c=>{
        at(c,x,y);
        if(panel<0){
          at(c,0,-9,0,1,-panel);
          rect(c,-23,-18,46,19,3.17,metal(c,-18,19),1.31);
          rect(c,-20,-16,40,14,1.86,night,1);
          for(let i=0;i<3;i++){
            rect(c,-16+i*12,-13,8.7,8,1.27,'#6a81a9',.82);
            joy(c,-11.7+i*12,-9.1,2.53,t>1.96+i*1.19);
          }
          c.restore();
        }
        rect(c,-24,-10,48,22,3.55,blue(c,-10,22),1.52);
        rect(c,-21,-8,42,14,1.36,night,.82);
        for(let i=0;i<3;i++){
          rect(c,-18+6*i,-7,5,13,1.69,i===1?'#ec9e5e':'#9aaeca',.84);
          rect(c,-17+6*i,-5,3,2.43,.69,paper,0);
        }
        rect(c,1,-8,3,14,.95,'#738fb9',1);
        c.restore();
        c.save();
        if(lift<.65){
          c.beginPath();c.rect(-46,y-8-31*lift,88,37+31*lift);c.clip();
        }
        inspect(c);c.restore();
        at(c,x,y);
        rect(c,-24,5,48,11,2.82,metal(c,5,11),1.17);
        for(const s of [-1,1])rect(c,s*16-3,5,6,10,1.26,'#435376',.86);
        rect(c,-7,7,14,3.68,1.72,'#404568',.88);
        if(panel>=0){
          at(c,0,-9,0,1,panel);
          rect(c,-24,0,48,18,3.11,blue(c,0,18),1.23);
          for(const s of [-1,1])rect(c,14*s-2,1,4,15,1.14,'#546481',.92);
          shape(c,'M-6 8H-1L2 4L6 8L2 12H-6Z',gold,.94);c.restore();
        }
        c.restore();
      },c=>{
        if(lift>.11){
          // Keep the part's upper section in front of the sleeve. The
          // bottom edge is still tucked behind the supporting fingers.
          c.save();c.globalAlpha*=ease((lift-.11)/.6);
          c.beginPath();c.rect(px-36,py-39,65,32.72);c.clip();
          inspect(c);c.restore();
        }
        glint(c,x+16,y+7,3.84*blink(t,8.63));
      });
  }
};

// 勋章的珐琅纹样是抛光后露出的细节，每人的纹样和抛光轨迹分别选择。
function emblem(c,role){
  if(role==='晴')return shape(c,'M0 -8L2 2H5V4H1V7H-1V4H-5V2H-2Z',paper,.9);
  if(role==='克罗瑞纳')return shape(c,'M3 -7A7 7 0 1 0 6 4Q-4 4 3 -7Z',gold,.9);
  if(role==='妮塔')return shape(c,'M0 -7L6 0L0 7L-6 0Z',sea,.9);
  if(role==='胧嫣')return shape(c,'M-7 -6L0 -3L7 -6L5 2L0 7L-5 2Z',paper,.9);
  if(role==='薇蒂雅')return shape(c,'M0 7Q-12 -4 0 -7Q12 -4 0 7Z',sea,.9);
  const light='#fff2a0';
  switch(role){
    case '里芙':
      shape(c,'M-8 0Q0 -9 8 0Q0 9 -8 0Z',paper,1);oval(c,0,0,3,3,sea,1);break;
    case '芬妮':
      shape(c,'M-7 -4L-3 0L0 -6L3 0L7 -4L5 5H-5Z',gold,1);oval(c,0,2,1.35,1.35,ruby,.65);break;
    case '辰星':
      ring(c,0,0,6.23,[.57,5.1],light,1.54);glint(c,2,-1,5,paper);break;
    case '凯茜娅':
      shape(c,'M-5 -6L2 -2L7 -7L4 0L7 6L1 3L-6 6L-2 0Z',sea,.94);break;
    case '茉莉安':
      shape(c,'M-3 2Q-3 -4 1 -6Q5 -4 3 1',null,1.37,light);
      oval(c,-3,2,3.32,3.32,ruby,.88);oval(c,3,2,3.22,3.22,ruby,.88);break;
    case '安卡希雅':
      shape(c,'M-6 -5H-2V-2H2V-5H6V5H-6Z',sea,.93);
      for(const x of [-3,3])rect(c,x-1,-.7,2,3,.27,ink,0);break;
    case '米娅':
      shape(c,'M0 -7L2 -2L7 -1L3 2L4 6L0 4L-4 6L-3 2L-7 -1L-2 -2Z',light,.88);break;
    case '肴':
      shape(c,'M4 -6Q-7 -2 5 5Q-6 9 -7 -1Q-6 -7 4 -6Z',light,.94);glint(c,4,0,2.57,paper);break;
    case '苔丝':
      shape(c,'M0 6C-14 -2 -4 -9 0 -3C4 -9 14 -2 0 6Z',ruby,.86);break;
    case '瑟瑞斯':
      shape(c,'M-7 0Q0 -8 4 -1L7 -4V4L4 1Q0 8 -7 0Z',gold,.82);oval(c,-3,-1,1,1,ink,0);break;
    case '伊切尔':
      oval(c,0,2,4.73,3.84,paper,.77);
      for(let s=-1;s<=1;s++)oval(c,4.43*s,-4+abs(s),1.94,2.24,paper,.77);break;
    case '恩雅':
      for(let i=0;i<5;i++){c.rotate(tau/5);oval(c,0,-3.9,2.7,3.23,'#ffc4e6',.74)}
      oval(c,0,0,2.83,2.83,gold,.81);break;
    case '芙提雅':
      for(let i=0;i<3;i++){c.rotate(PI/3);oval(c,0,0,7,2.39,null,1.13,sea)}
      oval(c,0,0,1.84,1.84,gold,0);break;
    case '琴诺':
      shape(c,'M0 -1Q-11 -11 -5 0Q-8 8 0 3Q8 8 5 0Q11 -11 0 -1Z','#f0caff',.95);break;
    case '猫汐尔':
      shape(c,'M-6 0L-5 -6L-2 -3H2L5 -6L6 0Q6 8 0 6Q-6 8 -6 0Z',paper,.83);
      for(const x of [-2,2])oval(c,x,.5,.75,1.17,ink,0);break;
    case '卜卜':
      shape(c,'M-5 4Q-11 -2 -4 -2Q-3 -7 2 -5Q4 -5 4 -1Q10 -2 6 4Z',light,.91);
      stroke(c,ink,.91,-2,1,2,1);break;
    case '奈莉德':
      shape(c,'M-7 0Q-5 -10 3 -6Q7 -4 7 0Z',sea,.85);
      for(const x of [-4,0,4])stroke(c,sea,1.32,x,1,x+1,4,x,6);break;
  }
}
const medal={
  key:'medal',name:'擦亮勋章',duration:9.4,
  pose(t,k,role){
    const {polish,end}=styleFor(role);
    const touch=hold(t,.89,6.59,1.09),show=hold(t,6.33,8.91,.87);
    const [dx,dy,a]=response(t,end,show);
    const x=-6+dx+3*show,y=25+.71*dy-1.24*show;
    const p=t*4.22,q=polish==='spiral'?1-.7*ramp(t,2.05,5.56):1;
    const u=6.83*q*sin(p);
    const v=polish==='across'?1.95*sin(p*.5):polish==='loop'?3.27*sin(p*2):polish==='arc'?3.16*cos(p*2):4.27*q*cos(p);
    const rx=mix(28,x+11.28+u,touch),ry=mix(24,y+.83*v,touch);
    const clean=ramp(t,2.06,5.45);
    return frame(k,[[x-15,y-1],[rx,ry]],{sway:.024*show+.01*touch*sin(p),
      look:-.24*show+.29*touch*sin(p),nod:.55*touch-.06*show,shift:dx*.45,
      smile:show>.86&&end!=='signal'&&end!=='review'},c=>{
        at(c,x,y,a);
        shape(c,'M-11 -9L-15 -26H14L10 -9L0 -3Z',rampColor(c,-26,-4,'#fdc1d3','#df577b','#8e456f'),1.43);
        for(const s of [-1,1])stroke(c,'#ffe6a0',2.13,s*9,-24,s*5,-12);
        rect(c,-16,-28,31,5,1.49,gilt(c,-28,5),1.17);
        oval(c,0,0,15.71,15.71,gilt(c,-16,32),1.49);
        oval(c,0,0,12.86,12.86,visor(c,-12,24),1.24);
        for(let i=0;i<12;i++)oval(c,11*cos(i*PI/6),11*sin(i*PI/6),.72,.72,paper,0);
        c.save();emblem(c,role);c.restore();
        c.save();c.globalAlpha*=.85*(1-clean);
        oval(c,0,0,14.55,14.55,'#967566',0);c.restore();
        c.restore();
        at(c,rx-8.11,ry-2,.18+.11*sin(p)*touch);
        shape(c,'M-9 -9L9 -7L8 8L-8 11L-6 3Z',rampColor(c,-9,11,'#ffefd9','#ef8bb2','#9a506f'),1.12);
        shape(c,'M-8 -6L5 -4M-6 7L-3 2',null,1.23,'#ffe7ee');c.restore();
      },c=>{
        if(show>0){
          glint(c,x-10,y-11,show*(4.5+1.43*cos(t*6)));
          glint(c,x+11,y+9,show*(3.5-1.1*cos(t*6)),paper);
        }
      });
  }
};

// 侦察机的支脚在掌心上方。先加速，再升空；手离开停机点之前不转向。
// 航线始终放在头部外侧，探照区域锚在机腹，回程先收探头再降落。
function rotor(c,x,y,t,spin){
  at(c,x,y,0,1,.37);
  c.save();c.globalAlpha*=spin*.57;
  oval(c,0,0,11.7,11.7,'#e2f9ff',1.34,'#91b7da');c.restore();
  // Integral of smoothstep: deceleration must not reverse angular speed.
  const integral=x=>x<0?0:x>.65?x-.325:.65*(x/.65)**3*(1-.5*x/.65);
  const age=abs(t);
  at(c,0,0,Math.sign(t)*17*(integral(age-.69)-integral(age-8.37)));
  c.globalAlpha*=1-.61*spin;
  for(let i=0;i<2;i++){
    shape(c,'M0 -1Q6 -4 11 -2L11 1L1 2Z','#92d2da',1.12);c.rotate(PI);
  }
  c.restore();c.restore();
  oval(c,x,y,2.3,1.65,gold,.86);
}
function flightPath(mode,p){
  const u=sin(PI*p),a=cos(tau*p),b=sin(tau*p);
  switch(mode){
    case 'pass':return [17*b,-7*u];
    case 'reveal':return [10*b,9*a-6*u];
    case 'sector':return [14*sin(PI*3*p),-8*sin(PI*3*p)**2];
    case 'feint':return [-19*hold(p,.11,.59,.2)+9*b,9*hold(p,.11,.59,.2)-6*u];
    case 'zigzag':return [9*sin(3*PI*p),8*sin(6*PI*p)];
    case 'quick':return [11*b,-5*u+8*hold(p,.54,1,.21)];
    case 'return':return [12*b-17*hold(p,.3,.69,.19),16*hold(p,.3,.69,.19)-2*u];
    case 'coast':return [18*b,6+4*a];
    case 'hover':return [-12*hold(p,.23,.91,.22),-5*u];
    case 'ascent':return [9*u,12*b];
    case 'circle':return [13*a,13*b];
    case 'follow':return [15*sin(tau*p*1.5),13*u];
    case 'escort':return [-9*b,5*u];
    case 'square':return [12*(2*hold(p,.17,.77,.12)-1),8*(2*hold(p,.42,1,.12)-1)];
    case 'wait':return [12*hold(p,.47,.94,.17)-9*hold(p,.1,.49,.19),7*u];
    case 'track':return [7*a,10*sin(tau*p*1.5)];
    case 'eight':return [16*b,9*sin(2*tau*p)];
    default:return [0,0];
  }
}
function airframe(c,x,y,a,t,spin,scan){
  at(c,x,y,a);
  if(scan>.01){
    at(c,0,7,.18+.26*sin(t*2.06));
    c.globalAlpha*=scan;
    shape(c,'M-2 0L-16 24Q0 29 16 24L2 0Z',rampColor(c,0,27,'#c0ffffdd','#76effd50','#76dbff07'),0);
    oval(c,0,24,15,2.65,null,1.12,'#72f7fe');c.restore();
  }
  for(const s of [-1,1]){
    stroke(c,night,2.47,s*5,2,s*7,9,s*11,9);
    stroke(c,ink,4.63,s*7,-2,s*15,-5,s*15,-10);
    stroke(c,'#789ec3',2.57,s*7,-2,s*15,-5,s*15,-10);
    rect(c,s*15-3,-10,6,6.53,1.24,metal(c,-10,6),1.1);
    rotor(c,s*15,-11,t*s,spin);
  }
  rect(c,-12,-7,24,12,6,china(c,-7,12),1.46);
  shape(c,'M-9 -4Q0 -8 9 -4L6 -1H-6Z','#4473b3',.91);
  for(const s of [-1,1])oval(c,8.53*s,.83,1.65,1.44,spin>.2?sea:ruby,.88);
  oval(c,0,3,5.12,4.95,'#334064',1.1);
  oval(c,0,3,3.46,3.4,visor(c,-1,7),.81);
  oval(c,-1.05,1.54,1.04,1.01,paper,0);
  c.restore();
}
const drone={
  key:'drone',name:'放飞侦察机',duration:9.7,
  pose(t,k,role){
    const {flight,end}=styleFor(role);
    const spin=hold(t,.69,9.02,.65),fly=hold(t,1.56,8.34,1.33);
    const pilot=hold(t,2.71,7.19,.91),scan=hold(t,3.16,6.97,.61);
    const p=sat((t-2.82)/4.29),[fx,fy]=flightPath(flight,p);
    const dx=fx*pilot,dy=fy*pilot,steer=dx/24;
    const ready=hold(t,.56,9.21,.9);
    const tx=29+3.5*ready,ty=26-3*ready-1.54*sin(PI*fly);
    // 遇到回航会伸手接应。伊切尔跟着机身试探，瑟瑞斯会多伸一次手。
    const wave=flight==='follow'?hold(t,4.23,5.87,.75):flight==='return'?hold(t,3.84,5.51,.73):0;
    const rx=mix(tx,2+steer*4+28*wave,pilot),ry=mix(ty,21.68+1.41*sin(t*4)+.14*dy,pilot);
    const lx=-25+4*pilot,ly=25+1.97*steer;
    const x=mix(tx,56,fly*fly)+.74*dx,y=mix(ty-11,-6,fly)+dy-6*sin(PI*fly);
    const pitch=.09*steer+.094*sin(PI*fly)*cos(PI*fly);
    const catchIt=blink(t,8.21,.79);
    return frame(k,[[lx,ly],[rx,ry]],{sway:.019*fly+.014*steer,look:.9*fly-.26*pilot,
      shift:1.29*fly,drop:catchIt*1.39,nod:.38*(1-fly)+.2*pilot,
      smile:(end==='proud'||end==='offer'||end==='play'||end==='curious')&&catchIt>.35},c=>{
        at(c,lx,ly,-.08+.11*steer);
        antenna(c,-4,-8,-.25,11);
        rect(c,-8,-10,37,20,3.12,metal(c,-10,20),1.29);
        rect(c,0,-8,17,12.6,1.82,night,.94);
        for(const r of [2.46,4.64])oval(c,8,-1.93,r,r,null,.74,'#579698');
        oval(c,7.8+4*steer,-1.91-1.12*fly+.1*dy,1.49,1.48,sea,0);
        joy(c,22,-2,4.8,fly>.1);
        stroke(c,ink,3.19,22,-2,22+3*steer,-5);oval(c,22+3*steer,-5,2.74,1.82,gold,1);
        c.restore();
      },c=>{
        airframe(c,x,y,pitch,t,spin,scan);
        glint(c,lx+12,ly-8,catchIt*3.7);
      });
  }
};

// 信标的不同故障对应三套动作。开口扳手锁紧偏心螺帽，旋钮沿导轨调频，
// 也可拉出继电器、检查触点后推回。信号只在复位后恢复。
function beaconBody(c,x,y,t,fix,progress,move,active){
  at(c,x,y);
  for(const s of [-1,1]){
    const open=.19+.45*active;
    antenna(c,s*6,-9,s*open,17+6*active);
  }
  rect(c,-10,-25,20,19,8,visor(c,-25,19),1.32);
  rect(c,-6,-22,12,14,5,active>.52?'#affaf1':'#648395',.89);
  stroke(c,paper,1.44,-3,-18,-2,-20,0,-20);
  oval(c,0,-11,13,3.85,metal(c,-15,7),1.22);
  rect(c,-14,-10,28,22,3.38,blue(c,-10,22),1.42);
  rect(c,-16,9,32,6,2,metal(c,9,6),1.24);
  for(let i=0;i<3;i++)joy(c,-7,-5+i*5.24,1.87,progress*3>i+.61);
  at(c,5,0);
  if(fix==='joint'){
    oval(c,0,0,8.05,8.05,night,.91);
    at(c,0,0,progress*PI*.88);
    shape(c,'M-6 -3L0 -6L6 -3V3L0 6L-6 3Z',gilt(c,-6,12),1.03);
    stroke(c,ink,1.63,-3.5,0,3.5,0);c.restore();
  }else if(fix==='tuner'){
    oval(c,0,0,8.41,8.41,night,1);
    for(let i=-2;i<=2;i++){
      at(c,0,0,i*.82);stroke(c,white,.96,0,-6.5,0,-7.62);c.restore();
    }
    at(c,0,0,-1.65+3.27*progress+.55*move);
    oval(c,0,0,5.85,5.85,metal(c,-6,12),.83);
    stroke(c,'#8b355e',1.76,0,-1,0,-5.6);c.restore();
  }else{
    rect(c,-6,-7,12,14,1.43,night,.94);
    for(let i=-1;i<=1;i++)rect(c,i*3-1,-4,2,8,.66,gold,.54);
    if(move<.06)rect(c,-5.61,-6,11,12,1.21,metal(c,-6,12),1.13);
  }
  c.restore();
  if(active>0){
    for(let i=0;i<3;i++){
      const u=((t-5.31)*.77+2+i/3)%1;
      c.save();c.globalAlpha*=active*sin(PI*u);
      ring(c,0,-18,15+12*u,[-2.45,-.7],sea,2.1);
      ring(c,0,-18,15+12*u,[-2.43,-.74],paper,.86);c.restore();
    }
  }
  c.restore();
}
const beacon={
  key:'beacon',name:'检修战术信标',duration:9.5,
  pose(t,k,role){
    const {fix,end}=styleFor(role);
    const approach=hold(t,.74,7.11,1.32),work=hold(t,2.12,5.73,.81);
    const on=ramp(t,5.83,6.71),show=hold(t,6.75,9.11,.83);
    const [dx,dy,turn]=response(t,end,show);
    const relay=fix==='relay',joint=fix==='joint';
    const sweep=role==='奈莉德'?show*3.88*sin(3.13*t):0;
    const x=-7+.57*dx+sweep,y=25+.46*dy;
    const twist=work*sin(t*4.02);
    const shift=relay?work:twist;
    const progress=ramp(t,2.19,5.78);
    const q=.13+(joint?.26:.16)*twist;
    const dist=joint?20:relay?8+21*work:10.1;
    // 修好后，卜卜比划一圈，米娅挥手报平安，伊切尔试着碰一下天线。
    const rx=mix(30,x+5+dist*cos(q),approach)+show*(
      role==='卜卜'?5*sin(t*4):role==='米娅'?6*sin(t*5):role==='伊切尔'?-14:0);
    const ry=mix(24,y+dist*sin(q)-5.43*(relay?work:0),approach)-show*(
      role==='卜卜'?2+4*cos(t*4):role==='米娅'?4:role==='伊切尔'?6:0);
    return frame(k,[ [x-13,y+3],[rx,ry] ],{sway:-.017*approach+.02*twist+turn*.21,
      shift:1.03*twist,look:relay?.63*work:-.27*work,nod:.35*approach+.21*work,drop:.81*work,
      smile:show>.68&&end!=='signal'&&end!=='review'&&end!=='rest'},c=>{
        beaconBody(c,x,y,t,fix,progress,shift,on);
      },c=>{
        if(joint){
          at(c,rx,ry,q);
          rect(c,-17,-2.62,12.9,5.24,1.93,metal(c,-3,6),1.21);
          shape(c,'M-15 -2Q-16 -9 -25 -6L-19 -2V2L-25 6Q-16 9 -15 2Z',metal(c,-7,14),1.12);
          oval(c,5,0,1.5,1.5,night,.77);c.restore();
        }else if(relay&&work>0){
          at(c,rx-8*cos(q),ry-8*sin(q),.37*twist);
          for(const b of [-1,1])rect(c,-8.27,b*3-1.26,5.7,2.52,.54,gold,.82);
          rect(c,-5.61,-6,10.61,12,1.21,metal(c,-6,12),1.13);
          rect(c,-4,-4,4,8,.79,ruby,.79);c.restore();
        }
        glint(c,x+8,y-19,on*3.4);
        if(fix==='tuner')glint(c,x+2,y-5,3.03*work*(.6+.4*cos(t*5)),gold);
      });
  }
};

// 行动简报是按格录入的电子表单。按下的行完成后才显示回执，复核型
// 角色会退回第一行查看一次，其他人可选择直接发送或把完成单展示出来。
const report={
  key:'report',name:'填写行动简报',duration:9.8,
  pose(t,k,role){
    const {report:sequence,end}=styleFor(role);
    const review=end==='review'||end==='curious'||end==='shy';
    const check=hold(t,5.27,6.64,.59)*(review?1:0);
    const typing=hold(t,.63,7.23,1.02),approve=ramp(t,6.51,7.45);
    const show=hold(t,7.31,9.38,.78),[dx,dy,turn]=response(t,end,show);
    const x=-4+dx*.58,y=23+dy*.73;
    const order=[...sequence].map(Number);
    let line=order[0];
    for(let i=1;i<=2;i++)line=mix(line,order[i],ramp(t,1.94+1.34*(i-1),2.93+1.34*(i-1)));
    line=mix(line,order[0],check);
    line=mix(line,2,ramp(t,5.84,6.38));
    const ok=blink(t,6.15,.64);
    let press=ok;
    for(let i=0;i<3;i++)press+=blink(t,1.57+1.34*i,.57);
    const rx=mix(25,x+10+9*ok-2.83*press,typing);
    const ry=mix(26,y-5.32+5.55*line+.72*press,typing);
    return frame(k,[[x-21,y+5],[rx,ry]],{look:.4*typing+.26*show*turn,nod:.41*typing+.16*press,
      sway:.017*typing-.019*show,shift:dx*.3,drop:1.31*press,smile:show>.79&&end!=='signal'},c=>{
        at(c,x,y);
        rect(c,-23,-18,46,37,4,metal(c,-18,37),1.53);
        rect(c,-20,-15,40,31,2,night,1.04);
        rect(c,-17,-13,34,26,1.14,'#deeff6',.82);
        rect(c,-16,-12,32,3.57,.72,'#5177a8',0);
        for(let j=0;j<3;j++)rect(c,-13+j*4,-11.31,2.11,2.12,.56,j===1?gold:sea,0);
        if(approve<1){
          c.save();c.globalAlpha*=1-approve;
          for(let i=0;i<3;i++){
            const v=-5.32+6.17*i,index=order.indexOf(i);
            const filled=ramp(t,1.81+1.34*index,2.48+1.34*index);
            const focus=typing*sat(1-abs(line-i));
            rect(c,-15,v-2.34,30,4.91,1.03,focus>.56?'#a7cfeb':'#fff7e7',0);
            rect(c,-14,v-1.69,3.46,3.44,.7,filled>.87?'#409e9c':'#d8dadc',.58);
            rect(c,-9,v-.88,13*filled,.99,.36,'#495f86',0);
            rect(c,-9,v+.67,(7.41+index*1.72)*filled,.83,.35,'#688db5',0);
            oval(c,8,v,1.73,1.75,focus>.6?gold:'#829fc2',.65);
          }
          c.restore();
        }
        rect(c,12,5,5.51,6.23,1.45,ok>.1?gold:'#70bcb7',.75);
        if(approve>0){
          at(c,0,2,0,approve);
          oval(c,-3,0,8,8,null,1.64,'#529c91');
          stroke(c,'#529c91',2.12,-7,0,-4,3,1,-4);
          for(let i=0;i<3;i++)stroke(c,'#6e93ae',1.13,7,-3+3*i,12,-3+3*i);
          c.restore();
        }
        c.restore();
      },c=>glint(c,x+14,y-12,show*4.21));
  }
};

export const sharedA=[comms,routePlan,supply,medal,drone,beacon,report];
