// All positions are relative to the collar. Props and wrist targets share the
// same local axes so a hand follows a rotating handle at every frame.
import {PI,T,sin,cos,smooth,gate,ink,gold,cream,local,shade,oval,box,path,line,shine} from './prop-art.js';
const jade='#207674', sky='#8de7ea', pink='#ff91ac', wine='#932b57', midnight='#29273f', scarlet='#ca3934', pearl='#fffbf7';
const axis=(x,y,r)=>(u,v)=>[x+u*cos(r)-v*sin(r),y+u*sin(r)+v*cos(r)];
function blossom(c,x,y,k){
  if(k<=0)return;
  local(c,x,y); c.scale(k,k);
  for(let i=0;i<5;i++){
    c.rotate(T/5);
    path(c,'M0 0Q-6 -8 -1 -8L0 -6.6 1 -8Q6 -8 0 0',pink,wine,.78);
    line(c,0,-1,0,-4,cream,.7);
  }
  oval(c,0,0,1.8,1.8,gold,wine,.7);c.restore();
}
function sun(c,x,y,r,angle){
  local(c,x,y,angle);
  for(let j=0;j<10;j++){line(c,0,-r-2,0,-r-4,gold,1.9);c.rotate(T/10)}
  oval(c,0,0,r,r,shade(c,-r,2*r,cream,gold,'#ef6c24'),'#ac4319',1.1);
  oval(c,-.28*r,-.38*r,.34*r,.22*r,pearl);c.restore();
}
const blade={name:'出鞘照剑锋',duration:8.8,pose(t){
  const draw=gate(t,1.1,7.6,1.15),inspect=gate(t,2.55,6.2,.92);
  const r=-.14-.35*inspect+.07*sin(3*t)*inspect,y=23-4*draw;
  const at=axis(0,y,r),h=3+25*draw,glint=smooth((t-3.1)/2.4);
  return {hands:[at(-13-6*draw,0),at(h,0)],sway:.033*inspect,look:.75*inspect*(1-2*glint),nod:.54-.44*inspect,
    back(c){
      local(c,0,y,r);
      path(c,'M-7 -3H-40L-44 0L-40 3H-7Z',jade);
      for(const a of [-40,-34,-12])box(c,a,-3.4,3,6.8,.8,gold,ink,.9);
      local(c,h,0);
      path(c,'M-9 -2.8H-34L-41 0L-34 2.8H-9Z','#d8faff');
      line(c,-36,0,-9,0,'#6bb7cf',1);
      box(c,-10,-8,4,16,2,gold);box(c,-6,-2.6,16,5.2,2,jade);
      box(c,9,-3,3,6,1,gold);
      const tail=3*sin(t*3.5);
      c.beginPath();c.moveTo(12,0);c.quadraticCurveTo(17,3,16+tail,11);c.strokeStyle=scarlet;c.stroke();
      oval(c,16+tail,11,2.3,2.3,gold,ink,.9);
      line(c,16+tail,14,16+tail*2,21,scarlet,3.5);c.restore();
      // Scabbard occludes the inserted portion of the blade.
      box(c,-38,-3.2,31,6.4,1,jade);
      line(c,-36,-1.3,-8,-1.3,sky,1.1);box(c,-10,-4,4,8,1,gold);
      shine(c,h-12-21*glint,-2,6*sin(PI*glint),pearl);c.restore();
    }
  }
}};
const repair={name:'校准提尔锋',duration:9.3,pose(t){
  const set=gate(t,.94,7.39,.86),test=gate(t,7.1,9.04,.61);
  const y=22-11*test,x=-7-8*test,twist=sin(5.7*t)*gate(t,2,6.7,.42);
  const r=-.49+.28*twist,dx=x+12*(1-set),dy=y-6*(1-set);
  const at=axis(dx,dy,r);
  return {hands:[[x-13,y],at(17,0)],nod:.8*set,look:-.41,drop:1.9*set,smile:test>.6,
    back(c){
      local(c,x,y,.1*test*sin(8*t));
      path(c,'M-18 -9H1L9 -4V5L1 10H-18Z',midnight);
      box(c,-17,-10,6,20,2,'#d2e2ed');box(c,-8,-8,11,16,3,'#8396aa');
      oval(c,0,0,4,4,sky,ink);line(c,-2,0,2,0,ink);
      for(let i=0;i<3;i++)box(c,-8,-6+i*5,3,3,.6,t>2.2+i*1.8?sky:ink,ink,.6);
      c.restore();local(c,dx,dy,r);line(c,0,0,14,0,ink,4);line(c,0,0,14,0,'#e5f5ff',2);
      box(c,11,-4,15,8,2,jade);line(c,12,twist*2,23,twist*2,sky,1.8);c.restore();
      shine(c,x+4,y-8,test*5,sky);
    }
  }
}};
const pin={name:'珍藏郁金香发卡',duration:7.9,pose(t){
  const lift=gate(t,.95,7.32,1.33),turn=gate(t,2.5,6.16,.83),r=-.16-.36*turn+.1*sin(3*t);
  const y=28-20*lift,x=-9+12*turn,at=axis(x,y,r),stroke=gate(t,2.1,5.5,.85);
  return {hands:[at(-12,1),at(16-10*stroke+3*sin(t*4)*stroke,6)],nod:.54-.58*turn,look:x/44,sway:-.043*turn,smile:turn>.7,
    back(c){
      local(c,x,y,r);
      box(c,-17,-2,33,7,3,gold);box(c,-13,.3,24,2.1,1,cream,ink,.65);
      path(c,'M0 0Q-12 -3 -10 -8Q-2 -7 0 0M0 0Q9 -7 14 -5Q9 1 0 0',jade);
      path(c,'M-7 -15L-2 -11L1 -17L4 -11L9 -14Q9 0 1 0Q-7 0 -7 -15',pink,wine);
      path(c,'M-6 -12Q1 -10 3 -1M7 -12Q1 -9 0 -6',null,cream,1);
      shine(c,8,-13,5*gate(t,4.5,5.8,.5),pearl);c.restore();
    }
  }
}};
const manual={name:'研读剑谱竹简',duration:9.7,pose(t){
  const open=gate(t,.76,8.96,1.34),read=gate(t,2.08,8.12,.45);
  const w=9+18*open,x=3*sin(t*1.4)*read,y=23-6*open+1.3*cos(t*2.8);
  const r=.075*cos(t*1.4),at=axis(x,y,r);
  return {hands:[at(-w,5),at(w,5)],look:read*.7*cos((t-2)*2.2),nod:.7+.15*sin(4*t),sway:r*.43,
    back(c){
      local(c,x,y,r);box(c,-w,-14,2*w,30,1,'#ffe6ae');
      for(let i=-4;i<=4;i++){
        const u=i*w/5;line(c,u,-14,u,16,'#b78446',.8);
        if(open>.16){
          for(let j=0;j<4;j++)line(c,u+1,-8+j*5,u+1+.43*w/5,-7+j*5-(i*j%2),ink,1);
        }
      }
      for(const s of [-1,1]){
        line(c,-w,s*11,w,s*11,scarlet,1.2);box(c,s*w-3.5,-16,7,34,2,'#d4a254');
        line(c,s*w-1,-14,s*w-1,16,cream,1.35);
      }
      c.restore();
    }
  }
}};

const orchard={name:'催开一枝桃花',duration:9.1,pose(t){
  const lift=gate(t,.8,8.68,1.21),sweep=smooth((t-1.8)/3.43);
  const x=-21+6*lift,y=34-10*lift,r=-.18+.24*lift+.052*sin(2*t),at=axis(x,y,r);
  const drift=smooth((t-5.2)/2.52),h=at(21+22*sweep-10*drift,1-18*sin(PI*sweep)+6*drift);
  return {hands:[[x,y],h],look:.59*sweep-.16,nod:.19+.35*drift,smile:drift>.36,sway:.034*sin(1.3*t),
    back(c){
      local(c,x,y,r);
      path(c,'M-11 10Q4 -11 16 -12L43 -19M11 -10L10 -24M24 -14L34 -8M-2 -2L-8 -13',null,'#6a3944',3.5);
      path(c,'M16 -12Q20 -24 28 -23Q25 -13 16 -12M32 -16Q34 -27 40 -26Q42 -20 32 -16',jade);
      for(const [i,[a,b]] of [[-8,-13],[10,-24],[20,-13],[34,-8],[43,-19]].entries())
        blossom(c,a,b,(i===2?1.08:.83)*smooth((t-1.44-i*.69)/.85));
      if(drift>0)oval(c,43-13*drift+2*sin(T*drift),-19+26*drift,3,1.8,pink,wine,.7);
      c.restore();
    }
  }
}};
const keepsake={name:'轻启螺钿匣',duration:9.6,pose(t){
  const open=gate(t,1.03,8.73,1.1),pull=gate(t,3.36,7.26,1.05),touch=gate(t,2.26,8.08,.86);
  const x=13-8*touch+9*pull,y=19-20*open+19*touch-22*pull;
  return {hands:[[-21,26+2*open],[x,y]],nod:.38+.37*touch-.69*pull,look:x/41,drop:1.85*touch,smile:pull>.86,
    back(c){
      local(c,-4,20);box(c,-21,-22*open,42,22*open+4,2,midnight);
      if(open>.08)box(c,-18,-19*open,36,18*open+2,1,wine,gold,.9);
      line(c,-20,-22*open,20,-22*open,gold,2); c.restore();
      local(c,x-7,29-31*pull,-.13*pull);
      box(c,-12,-7,24,15,1,cream,'#8b664b',1);
      path(c,'M-11 -6L0 2L11 -6',null,wine,1);blossom(c,0,1,.49);c.restore();
      box(c,-25,0,42,16,3,midnight);line(c,-24,3,16,3,gold,1.2);
      for(const d of [-14,6])blossom(c,d,9,.54);
      box(c,-7,-1,6,9,1,gold);oval(c,-4,3,1.3,1.3,jade);
    }
  }
}};
const cloth={name:'折起蓝色手帕',duration:8.7,pose(t){
  const unfold=gate(t,.71,5.54,1.21),fold=gate(t,4.46,8.22,1.04),lift=gate(t,5.83,8.37,.8);
  const w=11+14*unfold,y=20-10*unfold-14*lift,x=4*fold,h=29-13*fold;
  const r=.12*sin(3*t)*unfold-.19*lift,at=axis(x,y,r);
  return {hands:[at(-w,2),at(w,2)],nod:.52-.86*lift,sway:.032*unfold*sin(3*t),look:-.27*lift,smile:lift>.81,
    back(c){
      local(c,x,y,r);box(c,-w,0,2*w,h,2,shade(c,0,h,'#b7edff','#6287cb'), '#394877');
      box(c,2-w,2,2*w-4,h-4,1,null,pearl,1);line(c,-w+5,3,-w+9,h-3,'#688bcc',1.3);
      line(c,w-4,3,w-7,h-2,'#d2f1ff',1.4);blossom(c,w-8,h-7,.55);c.restore();
    }
  }
}};
const jewels={name:'迎光赏珠链',duration:8.5,pose(t){
  const high=gate(t,.82,7.8,1.15),rock=gate(t,1.6,6.7,.91);
  const w=14+12*high,y=22-17*high,r=.33*rock*sin(t*2.16),at=axis(0,y,r);
  const sag=32-11*high,lag=4*rock*sin(t*2.16-.7);
  return {hands:[at(-w,0),at(w,0)],nod:.33+.32*high,look:.7*rock*sin(t*2.16-.48),sway:-r*.12,
    back(c){
      local(c,0,y,r);
      for(let i=0;i<=18;i++){
        const u=i/9-1,x=u*w+lag*(1-u*u),v=sag*(1-u*u);
        oval(c,x,v,2.72,2.72,i%3===0?gold:pearl,'#72506a',.93);
        oval(c,x-.75,v-1,.85,.85,pearl);
        shine(c,x,v,4.9*gate(t,2+i*.19,2.68+i*.19,.3),pearl);
      }
      local(c,lag,sag,-r);
      path(c,'M0 1Q-12 14 0 15Q12 14 0 1',wine,gold,1.65);
      oval(c,-1.7,9,1.4,2.1,pink);c.restore();c.restore();
    }
  }
}};

const robot={name:'唤醒火种侍卫',duration:8.9,pose(t){
  const boot=gate(t,1.21,3,.48),on=gate(t,2.63,8.32,.52),salute=gate(t,4.04,6.14,.47);
  const y=24-on*(8+2*sin(4.2*t)),x=-6+4*on*sin(t*2);
  return {hands:[[x-9,y+11],[x+25-19*boot,y+11-26*boot]],nod:.73*boot-.31*salute,look:x/30,smile:salute>.7,drop:1.83*boot,
    back(c){
      local(c,x,y);
      for(const s of [-1,1]){
        const h=s===1?salute:0;
        line(c,s*9,4,s*(15+3*h),10-18*h,ink,4);
        oval(c,s*(15+3*h),10-18*h,3.8,3.8,gold,ink);
      }
      box(c,-10,0,20,14,4,scarlet);box(c,-14,-14,28,18,6,cream);box(c,-11,-10,22,11,4,midnight);
      for(const s of [-1,1])oval(c,5*s,-4.5,2.2,1+2.3*on,on>.2?sky:'#877d84');
      line(c,0,-14,0,-19,ink);oval(c,0,-20,3,3,on>.2?gold:scarlet,ink);
      shine(c,0,9,4,cream);shine(c,0,-20,6*salute,cream);c.restore();
    }
  }
}};
const lecture={name:'御前小课堂',duration:9.4,pose(t){
  const teach=gate(t,1.1,8.28,.93),u=smooth((t-2.11)/3.62),y=23-5*teach;
  const tip=[-17+26*u,y-8+8*sin(PI*u)],a=.21+.75*teach+.15*sin(3.2*t),L=24;
  const h=[tip[0]+L*cos(a),tip[1]+L*sin(a)];
  return {hands:[[-24,y+4],h],look:(u-.5)*teach,nod:.38*teach,smile:u>.91,sway:.028*cos(t*2.4),
    back(c){
      box(c,-28,y-14,50,33,3,'#874923');box(c,-25,y-11,44,27,2,'#204c52',gold,.8);
      line(c,-20,y+10,13,y+10,cream,1);line(c,-20,y+10,-20,y-6,cream,1);
      path(c,'M-17 '+(y-8)+'q13 16 26 0',null,sky,1.8);
      sun(c,10,y-5,2.7,t);
      line(c,...tip,...h,ink,3.6);line(c,...tip,...h,gold,1.55);oval(c,...tip,2.5,2.5,scarlet,cream,.9);
    }
  }
}};
const decree={name:'颁发小太阳诏书',duration:8.6,pose(t){
  const unroll=gate(t,.83,7.91,1.03),present=gate(t,4.42,7.37,.82),w=8+17*unroll;
  const y=27-7*unroll-9*present,x=-2*sin(3*t)*unroll;
  return {hands:[[x-w,y],[x+w,y]],nod:.57*unroll-.87*present,drop:-1.6*present,smile:present>.62,look:.42*sin(2.41*t)*(1-present),
    back(c){
      local(c,x,y);box(c,-w,-15,2*w,34,1,shade(c,-15,34,gold,cream,gold),scarlet);
      for(const s of [-1,1]){
        box(c,s*w-3.6,-19,7.2,42,2,scarlet);line(c,s*w-1,-16,s*w-1,19,pink,1.5);
        for(const v of [-17,20])box(c,s*w-4,v,8,3,1,gold,ink,.88);
      }
      c.scale(unroll,1);sun(c,0,-4,5.8,.4*t);
      for(const d of [8,12])line(c,-14,d,11,d,wine);
      box(c,12,7,6,7,.5,scarlet,wine,.7);shine(c,15,10,present*3,cream);
      for(const s of [-1,1])shine(c,s*27,-15,5*present,cream);
      c.restore();
    }
  }
}};
const cosmos={name:'推演日月轨道',duration:9.8,pose(t){
  const up=gate(t,.81,9.21,1.14),turn=smooth((t-1.82)/6.3),a=T*2*turn,r=-.53+.83*turn;
  const x=-5+3*sin(3*t)*up,y=23-12*up,at=axis(x,y,r);
  const orb=at(24*cos(a),10*sin(a)),nudge=gate(t,1.22,2.79,.56);
  return {hands:[[x-8,y+20],[x+28-5*nudge,y+18-23*nudge]],look:orb[0]/41,nod:.32+.24*sin(a),sway:.025*sin(a),smile:turn>.92,
    back(c){
      line(c,x,y,x,y+21,ink,5);line(c,x,y,x,y+21,gold,2.8);
      box(c,x-14,y+18,28,6,2,scarlet);local(c,x,y,r);
      oval(c,0,0,24,10,null,ink,3);oval(c,0,0,24,10,null,gold,1.48);
      const moon=()=>{oval(c,24*cos(a),10*sin(a),5,5,sky,ink);oval(c,24*cos(a)-1,10*sin(a)-2,2,1.5,pearl)};
      if(sin(a)<0)moon();
      sun(c,0,0,8,t*.93);
      if(sin(a)>=0)moon();
      shine(c,24*cos(a)-3,10*sin(a)-4,4*up,pearl);c.restore();
    }
  }
}};
export const haruOutfits={rharu:[blade,repair,pin,manual],rlongyan:[orchard,keepsake,cloth,jewels],cfritia3:[robot,lecture,decree,cosmos]};
