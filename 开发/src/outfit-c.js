// Outfit stories for Chenxing and Katya on office duty and Marian in white.
import {PI,sin,cos,min,max,abs,floor,T,mix,smooth,gate,ink,cream,gold,paint,path,oval,box,line,local,shade,shine,steam} from './prop-art.js';
const navy='#233047',red='#bf3649',jade='#3aafa7',rose='#ee94ab',ivory='#fff5e8',azure='#70d8fc';
const rotate=(c,x,y,r,s)=>{local(c,x,y,r);c.scale(s,s)};
const map=(x,y,r)=>(u,v)=>[x+u*cos(r)-v*sin(r),y+u*sin(r)+v*cos(r)];
const seal={name:'盖印封存密卷',duration:9.1,pose(t){
  const lift=gate(t,.8,7.7,.75),press=gate(t,2.62,3.81,.39)+gate(t,5.38,6.5,.35),done=gate(t,6.82,8.79,.68);
  const x=21-19*lift+9*smooth((t-4.27)/.65),y=18-15*lift+10*press;
  return {hands:[[-25,24-5*done],[x,y]],nod:.61+.29*press,look:x/58,sway:.02*sin(t*2.5),drop:2*press,smile:done>.8,
    back(c){
      local(c,-6,24-5*done);
      box(c,-22,-14,46,32,3,'#95704c','#624129',1.55);
      box(c,-21,-17,46,32,2,ivory,'#966448',1.28);
      path(c,'M-17 -10H13 M-17 -6H17 M-17 -2H-2 M-17 2H-4 M-17 7H-7',null,'#63516d',1.12);
      for(const [j,h] of [2.96,5.72].entries())if(t>h){
        box(c,4.7+j*9,1,6.8,7,.5,null,red,1.2);line(c,8+9*j,2,8+9*j,7,red);
        line(c,5.4+9*j,4.5,10.9+9*j,4.5,red,1.12);
      }
      c.restore();
      local(c,x,y);
      box(c,-4,-8,8,18,3,jade,ink);box(c,-7,8,14,5,1,'#faaf54',ink);
      box(c,-6.3,12.5,12.6,2.9,.7,red,ink,.8);c.restore();
    },
    front(c){shine(c,18,12,5*done,gold)}
  }}};
const abacus={name:'拨珠验算',duration:8.8,pose(t){
  const u=min(5.999,max(0,(t-.9)/1.12)),i=floor(u),f=u-i;
  const col=[3,2,4,1,3,4,4],X=col[i]*9-18;
  const y=21,step=smooth((f-.19)/.34),reset=smooth((f-.62)/.38);
  const rx=mix(X,col[i+1]*9-18,reset)+3,ry=y+10-8*step+8*reset-5*sin(reset*PI);
  return {hands:[[-24,y+4],[rx,ry]],look:rx/32,nod:.81-.32*smooth((t-7.4)/.47),sway:.02*cos(t*2.1),
    back(c){
      box(c,-27,5,54,33,3,'#8b492f','#412c38',1.6);
      box(c,-23,8,46,27,1,'#ffe6be','#6d4242',1.18);
      for(let a=0;a<5;a++){
        const x=a*9-18;line(c,x,9,x,34,'#765032',1.5);
        oval(c,x,12,3.55,2.62,'#e7aa54',ink,1);line(c,-24,16,24,16,'#704133',2);
        const earlier=col.slice(0,i).filter(n=>n===a).length;
        for(let j=0;j<3;j++){
          const move=j<earlier?1:j===earlier&&a===col[i]?step:0;
          oval(c,x,24+j*4.38-5*move,3.64,2.08,j===0?'#b63b37':'#c88744',ink,.89);
        }
      }
    },
    front(c){if(t>7.32)shine(c,28,4,gate(t,7.36,8.7,.38)*5,gold)}
  }}};
const rubbing={name:'拓下琼玉纹',duration:9.4,pose(t){
  const turn=gate(t,1.02,6.45,.77),end=gate(t,6.6,8.91,.78),q=(t-1)*2.75;
  const x=mix(25,1+12*sin(q),turn),y=mix(19,20+7*cos(q),turn)-11*end;
  return {hands:[[-23,22-6*end],[x+4,y+3]],nod:.69-.43*end,look:.52*sin(q)*turn,sway:.015*sin(t*3),
    back(c){
      local(c,-2,21-6*end);
      oval(c,0,0,20,20,jade,ink);box(c,-19,-18,38,37,2,'#fff2d6','#946c4e',1.4);
      c.save();c.beginPath();c.rect(-18,-17,36,34*smooth((t-1.25)/4.8));c.clip();
      oval(c,0,0,13,13,'#438d82','#325a60',1.35);
      for(let j=0;j<6;j++){c.rotate(PI/3);path(c,'M0 0 Q-9 -9 0 -11 Q9 -9 0 0',null,'#d0f4d1',1.4)}
      oval(c,0,0,4,4,cream,navy,1.24);c.restore();c.restore();
      local(c,x,y);oval(c,0,-4,7.4,7.1,'#3c4756',navy);box(c,-4,-2,8,12,2,'#cc6745',ink);c.restore();
    },
    front(c){if(end>.1)shine(c,-16,-1,4.5*end,gold)}
  }}};
const arrows={name:'理顺琼弦箭羽',duration:8.7,pose(t){
  const r=-.19+.12*sin(t*1.42),y=21,point=map(0,y,r);
  const smoothFeather=.5-.5*cos(3.69*t),n=gate(t,1.01,6.55,.86);
  return {hands:[point(-18,1),point(16+11*smoothFeather*n,1-2*n)],look:.54*n,nod:.73-.41*gate(t,6.53,8,.6),
    back(c){
      local(c,0,y,r);line(c,-43,0,38,0,ink,4.9);line(c,-43,0,38,0,'#f5c66c',2.55);
      path(c,'M-51 0L-38 -7L-41 0L-38 7Z','#85e3d1','#3c6769',1.4);
      for(const side of [-1,1]){
        c.save();c.scale(1,side);
        path(c,'M11 1L20 -8L36 -8L29 0Z',shade(c,-8,8,'#9ef3e0','#369f9b'),ink,1.28);
        for(let j=0;j<4;j++)line(c,15+j*4,-.4,21+j*4,-7+sin(t*3+j)*n,'#ddffef',.92);
        c.restore();
      }
      c.restore();
    },front(c){const p=point(-42,0);shine(c,...p,gate(t,6.62,8.3,.6)*5,gold)}
  }}};
const pen={name:'指间转钢笔',duration:8.8,pose(t){
  const pocket=gate(t,1.15,7.54,.71),loop=smooth((t-1.62)/2.23)+smooth((t-4.25)/1.87);
  const h=[21+4*sin(t*3),21-8*pocket+2*cos(t*5.6)];
  const a=-.49+T*loop+.12*cos(t*3);
  return {hands:[[-17,23],h],sway:.041*sin(t*2.1),look:.5*pocket,nod:.28+.26*cos(t*3),smile:t>6.55&&t<7.05,
    back(c){
      box(c,-29,19,22,9,2,'#4e6885',navy);
      local(c,...h,a);box(c,-17,-2.71,33,5.4,2,shade(c,-3,6,azure,'#1863af',navy),navy,1.37);
      path(c,'M16 -2.8L24 0L16 2.8Z',gold,navy,1.21);
      line(c,-9,-2.5,-9,2.6,gold,1.36);line(c,-15,-3,-6,-3,ivory,.92);c.restore();
    },front(c){if(pocket>.3){
      local(c,...h,a);c.globalAlpha*=.65*abs(sin(loop*PI));path(c,'M-19 -6Q-14 -20 -2 -21 M22 3Q18 17 8 20',null,'#53bded',1.43);c.restore()
    }}
  }}};
const shades={name:'开合墨镜试光',duration:9.6,pose(t){
  const up=gate(t,1.05,8.35,1.42),tease=gate(t,4.37,7.14,.91);
  const x=-2,y=23-13*up+3*tease,gap=gate(t,2.1,7.4,1.12);
  const r=.118*sin(t*2.83)*up;
  const grip=map(x,y,r);
  return {hands:[grip(-30,2),grip(30,2)],sway:.036*sin(t*1.8)+.049*tease,
    look:.67*tease,nod:-.35*gap,wink:tease>.82,
    back(c){
      local(c,x,y,r);
      for(const s of [-1,1]){line(c,s*30,-6,s*(4+34*gap),-6-11*gap,navy,3.4);line(c,s*30,-6,s*(4+34*gap),-6-11*gap,azure,1.25)}
      line(c,-10,0,10,0,'#343149',3);
      for(let s of [-1,1]){
        c.save();c.scale(s,1);
        path(c,'M3 -10Q20 -14 35 -8L32 6Q22 17 9 9Q4 5 3 -10Z',shade(c,-13,24,'#0f1846','#233560','#6788a9'),'#1a2140',1.82);
        path(c,'M9 -7L20 -9M23 1L30 -6',null,'#9bdaff',1.5);c.restore();
      }
      c.restore();
    },
    front(c){shine(c,28,y-8,5*gate(t,2.3,3.92,.66),azure)}
  }}};
const armCell={name:'更换义肢电芯',duration:9.3,pose(t){
  const open=gate(t,1.4,7.73,.72),install=gate(t,3.2,6.85,.82),locked=gate(t,4.14,8.08,.88);
  const x=18-16*install,y=22-12*install;
  return {hands:[[-17,21],[x+4,y]],sway:.026*sin(t*2.32),nod:.71-.36*locked,look:.18-.67*install,
    back(c){
      box(c,-26,10,36,23,4,shade(c,10,24,'#7bbef2','#495c8b','#263650'),navy,1.7);
      box(c,-13,13,20,15,3,'#122442',navy);box(c,-10,14,13,12,2,'#3c6194','#7e96cb',1);
      for(let i=0;i<4;i++)box(c,-11+4*i,29,2.2,2,1,locked>.24?azure:rose,null);
      box(c,-14-11*open,12,17-10*open,16,1.2,'#a2e4ff',navy);
      rotate(c,x-4,y+7,.16*(1-install),1);
      box(c,-5,-7,10,14,2,'#8ba5c5',navy);box(c,-3,-4,6,9,1,azure,navy,.7);
      path(c,'M2 -4L-2 0H1L-1 4',null,cream,1.25);c.restore();
    },
    front(c){for(let i=0;i<3;i++)shine(c,-18+8*i,4-4*sin(t*5+i),gate(t,4.88,6.48,.61)*3.5,azure)}
  }}};
const release={name:'剪断人偶牵线',duration:9.8,pose(t){
  const snip=gate(t,3.12,4.3,.33),freed=smooth((t-3.58)/1.08),hold=gate(t,1.19,5.12,.84);
  const x=29-20*hold,y=20-11*hold,j=-11-7*freed;
  return {hands:[[-24,7+5*freed],[x+4,y+3]],look:-.41,nod:.55-.54*freed,sway:.028*sin(t*2.65),smile:t>6.22&&t<7.04,
    back(c){
      line(c,-27,1,-1,1,navy,3.6);
      if(!freed)line(c,-7,1,-8,23,navy,1.2);
      else{line(c,-7,1,-5-5*freed,10,navy,1.13);line(c,-8,25,-10,16+9*freed,navy,1.15)}
      local(c,j,26+5*freed,.2*freed*sin(5*t));
      oval(c,0,-2,6.5,7,ivory,ink,1.1);path(c,'M-7 -4Q-4 -13 6 -8L7 -3L2 -6L-3 -4Z','#327dd3',navy,1);
      box(c,-5,5,10,10,2,'#6081d4',navy,1);
      for(const s of [-1,1]){
        line(c,s*4,8,s*11,12-11*freed+4*s*freed*sin(6*t),navy,2.83);
        line(c,s*3,15,s*4,22+2*freed*sin(6*t)*s,navy,3.1);
      }c.restore();
      local(c,x,y);
      for(let s of [-1,1]){
        local(c,0,0,s*(.35-.33*snip));box(c,-19,-1.4,21,2.8,1.4,'#9fd8f9',navy,.93);
        oval(c,6,s*2,5.3,3.6,null,'#274477',2.45);c.restore()
      }
      oval(c,0,0,1.9,1.9,gold,ink,.76);c.restore();
    },
    front(c){shine(c,-5,9,gate(t,3.17,3.96,.32)*6,ivory);if(freed>.5)shine(c,1,27,3+2*cos(4*t),azure)}
  }}};
const vow={name:'打开恒约戒盒',duration:9.3,pose(t){
  const open=gate(t,1.56,8.42,1.31),present=gate(t,4,7.36,.71);
  const y=25-5*present;
  return {hands:[[-19,y+3],[19,y-17*open]],sway:.018*sin(t*1.5),look:.11*cos(t*1.91),nod:.74-.62*present,smile:present>.94,
    back(c){
      local(c,0,y);box(c,-20,-5,40,17,4,shade(c,-5,17,'#fff7fa','#aa5970','#7c3b56'),ink);
      oval(c,0,-4,19,6.26,'#682947','#ffd695',1.3);
      box(c,-20,-9-14*open,40,8+10*open,3,'#dca1b7','#8f4d69',1.5);
      if(open>.01){
        rotate(c,0,-7-open*2.9,0,open);oval(c,0,0,6.7,7.3,null,'#ad742d',3.7);oval(c,0,0,6.7,7.3,null,'#ffde75',1.87);
        path(c,'M-5 -9L-3 -12H3L5 -9L0 -5Z',azure,navy,1.12);c.restore();
      }
      box(c,-3,3,6,5,1.3,gold,'#a76a2f',1);
      c.restore();
    },
    front(c){shine(c,2,y-20,gate(t,3.17,4.55,.58)*5,ivory);shine(c,-4,y-20,gate(t,5.58,6.93,.59)*6,gold)}
  }}};
function feather(c,x,y,z,s){
  rotate(c,x,y,z,s);
  path(c,'M-1 10Q-13 -1 -4 -14L0 -18L5 -11L6 -6L2 -4L7 -4Q9 7 -1 10Z',shade(c,-14,27,ivory,'#cdddf8','#9fbbeb'),'#61558b',1.1);
  line(c,-1,15,0,-13,'#786194',1.21);c.restore();
}
const plume={name:'接住一片白羽',duration:8.9,pose(t){
  const q=smooth((t-.45)/4.07),lift=gate(t,4.44,8.46,1.25);
  const x=25+4*sin(t*2),y=24-22*lift;
  return {hands:[[-19,23-8*lift],[x,y]],outer:[false,false],look:.58+.34*cos(6*q),nod:1.14*q-.66-.48*lift,
    shift:3*q,sway:-.028*sin(t*2.1),smile:t>6.38&&t<7.35,
    back(c){
      const bx=x+mix(34,0,q)+15*sin(3*PI*q),by=y-14-120*(1-q);
      feather(c,bx,by,.62*sin(t*3.7)*(1-.66*q)+.18,1);
    },
    front(c){if(lift>.1)shine(c,x+9,y-22,lift*4.25,gold)}
  }}};
const lace={name:'系紧蕾丝腕带',duration:9.5,pose(t){
  const knot=gate(t,2.74,8.68,.92),tight=gate(t,4.41,6.4,.83),inspect=gate(t,6.74,8.89,.61);
  const x=-16+5*knot,y=22-13*inspect;
  const h=[20-11*knot+17*tight,22+sin(t*5)*4*knot-8*inspect];
  return {hands:[[x,y],h],look:-.46+.24*tight,nod:.67-.39*inspect,sway:-.024*sin(t*1.6),smile:inspect>.88,
    back(c){c.globalAlpha*=1-inspect;path(c,'M'+x+' '+y+' Q-3 '+(39-20*tight)+' '+h.join(' '),null,rose,3.71)},
    front(c){
      local(c,x-4,y-5);
      for(let i=0;i<5;i++)oval(c,-6+3*i,3,2.79,3.05,ivory,'#876591',.73);
      box(c,-8,-2,16,5,1.5,rose,'#884466',.91);
      for(let s of [-1,1]){
        oval(c,s*4.5,-3,5.4*knot,3.9*knot,rose,'#7e4a72',1.05);
        line(c,0,0,s*7,6*knot,'#ae5785',2.25);
      }
      oval(c,0,-2,2.8,2.8,gold,ink,.92);c.restore()
    }};
}};
const petals={name:'撒落玫瑰花瓣',duration:9,pose(t){
  const phase=(t+.15)%3.74,raise=gate(phase,1.16,3.29,.79);
  const x=mix(3,34,raise),y=mix(24,-2,raise);
  return {hands:[[-26,27],[x,y]],look:-.19+.86*raise,nod:.57-.75*raise,outer:[false,true],sway:.056*raise,smile:raise>.87,
    back(c){
      path(c,'M-32 22Q-32 37 -23 38H-4Q4 36 5 22Z','#d69b60','#854f45');
      path(c,'M-30 23 Q-16 -9 4 23',null,'#7b4c3f',3.6);
      oval(c,-13.5,22,18.8,5.36,'#7d3351',ink,1.3);
      for(let i=0;i<8;i++)oval(c,-27+4*i,20+sin(i*4)*2,4.4,3.1,i%2?rose:'#ce4263','#9a4765',.86);
    },
    front(c){
      for(let j=0;j<8;j++){
        const u=(phase-1.93-.044*j)/1.46;
        if(u<=0||u>=1)continue;
        rotate(c,33+(14+j*4)*u+7*sin(6*u+j),-6-47*sin(PI*u)+u*u*47+2*j,(7+j)*u,1-smooth((u-.72)/.28));
        path(c,'M0 4Q-9 -1 -3 -6L0 -4L4 -5Q8 0 0 4Z',j%2?rose:'#cf4463','#99425d',.84);c.restore();
      }
    }};
}};
export const leadOutfits={cchen:[seal,abacus,rubbing,arrows],ckatya:[pen,shades,armCell,release],cmarian:[vow,plume,lace,petals]};
