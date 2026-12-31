// Signature props for the three requested roles. Coordinates are relative
// to the shoulder line. Tools are attached to the moving fingertips.
const {PI,sin,cos,min,max,abs,floor}=Math,T=2*PI;
const mix=(a,b,k)=>a+(b-a)*k;
const smooth=x=>(x=max(0,min(1,x)),x*x*(3-2*x));
const gate=(t,a,b,z=.6)=>smooth((t-a)/z)*smooth((b-t)/z);
const ink='#443342',cream='#fff5d5',gold='#fac35e';
function paint(c,fill,stroke=ink,w=1.45){
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
}
function path(c,d,fill=null,stroke=ink,w=1.45){
  const p=new Path2D(d);
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(p)}
}
function oval(c,x,y,rx,ry,col,line=null,w){
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,T);paint(c,col,line,w);
}
function box(c,x,y,w,h,r,col,line=ink,n){
  c.beginPath();c.roundRect(x,y,w,h,r);paint(c,col,line,n)
}
function line(c,x,y,X,Y,color=ink,w=1.35){
  c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);paint(c,null,color,w)
}
function local(c,x,y,r=0){c.save();c.translate(x,y);c.rotate(r)}
function shade(c,y,h,...colors){
  const g=c.createLinearGradient(0,y,0,y+h);
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g;
}
function shine(c,x,y,r,color=cream){
  local(c,x,y);c.scale(r,r);path(c,'M0 -1 Q.06 -.1 .8 0 Q.07 .05 0 1 Q-.07 .06 -.8 0 Q-.1 -.08 0 -1Z',color,null);c.restore();
}
function steam(c,x,y,t,r=1){
  for(let j=-1;j<=1;j++){
    const u=(t*.87+(j+1)/3)%1;
    local(c,x+j*7*r+sin(u*7)*1.7,y-u*16*r);
    c.globalAlpha*=sin(PI*u)*.87;
    path(c,'M0 1 Q4 -2 0 -6 Q-3 -9 0 -12',null,'#fffaf1',2*r);
    c.restore();
  }
}
function page(c,s,x=1,h=0){
  local(c,0,-h);c.scale(s*x,1);
  path(c,'M0 -10 Q12 -16 26 -12 L26 12 Q10 10 0 15Z',shade(c,-12,26,'#fffdee','#fdeed2','#e2bb90'),'#754f4d',.94);
  path(c,'M3 -7 Q13 -11 22 -9 M3 8 Q13 4 22 6',null,'#a46d58',.8);
  for(let j=0;j<5;j++){
    line(c,6+3*j,-4-j*.25,6+3*j,5-j*.35,'#966954',.92);
    line(c,6+3*j,.2-j*.25,6+3*j,1-j*.25,cream,1.1)
  }
  c.restore();
}
const read={
  name:'翻阅纸书',duration:10,
  pose(t){
    const u=(t+.7)%4.15,turn=smooth((u-2.42)/1.08),lift=sin(turn*PI);
    const y=18.2+1.1*sin(t*2.35),x=1.4*sin(t*1.6);
    const grip=gate(u,2.13,3.99,.4),p=cos(PI*turn);
    return {hands:[[x-24,y+3],[x+24-28*turn*grip,y+3-10*grip-5*lift]],
      drop:lift*1.5,sway:.014*sin(t*1.6),nod:.86-.31*lift,look:mix(-.72,.67,gate(u%1.24,.02,1.22,.45))*(1-lift),smile:t>8.5&&t<9.12,
      back(c){
        local(c,x,y,.036*sin(t*1.6));
        path(c,'M-30 -14 Q-19 -19 0 -12 Q16 -19 30 -14 L29 15 Q11 14 0 19 Q-9 14 -29 15Z','#215674','#172f4b',2);
        path(c,'M-28 12 Q-11 10 0 16 Q15 11 28 12',null,gold,1.4);
        page(c,-1);page(c,1);
        path(c,'M-5 13 V25 L-2 23 L1 25 V13Z','#b72e32','#772838',.8);
        if(lift>.01)page(c,p<0?-1:1,max(.045,abs(p)),lift*6);
        c.restore();
      }};
  }
};
function dumpling(c,x,y,r,fold=1){
  local(c,x,y,r);
  c.scale(1.04-.11*fold,.48+.52*fold);
  path(c,'M-11 3 Q-8 -5 -4 -5 Q2 -9 7 -4 L11 3 Q4 8 -5 6Z',shade(c,-6,12,'#fffefa','#fff0bf','#d7985c'),'#895030',1.25);
  path(c,'M-7 0 L-5 -4 L-3 -2 L0 -6 L2 -3 L4 -5 L8 0',null,'#bf7743',1.08);
  oval(c,-1,.8,4,1.6,'#fffdf1');c.restore();
}
const cook={
 name:'捏朔州饺子',duration:9.7,
 pose(t){
   const u=(t+.05)%4.35,fold=smooth((u-.54)/1.6),carry=gate(u,2.25,4.08,.73),pinch=fold*(1-smooth((u-3.05)/.81));
   const gift=gate(t,5.1,9.28,.7),offer=gate(t,6.94,9.39,.73);
   const x=13*carry*(1-gift),y=16-5*sin(fold*PI)+9*carry*(1-gift)+4*offer;
   return {nod:.71+.22*sin(t*3),sway:.032*sin(t*1.58),shift:1.8*carry,look:x/40,
     smile:offer>.82,hands:[[x-15-3*gift+6*pinch,y+1+1.25*sin(11*t)],[x+15+3*gift-6*pinch,y-1.25*sin(11*t)]],
     back(c){
       local(c,0,39);
       // A tray supported by the serving cart, rather than a hovering plate.
       for(const s of [-1,1]){
         line(c,s*25,8,s*28,37,'#30435d',4.2);
         line(c,s*25,8,s*28,36,'#a6c5d2',1.9);
         oval(c,s*28,37,3.2,2.7,'#547795','#29496f',1);
       }
       box(c,-36,6,72,6,2,'#b9deeb','#355673',1.2);
       path(c,'M-35 -1 Q-26 20 0 15 Q27 20 35 -1Z','#70acc6','#29496f',1.7);
       oval(c,0,-1,35,10,'#e2f8ff','#315982',1.6);oval(c,0,-1,30,7,'#96c8da');
       dumpling(c,-17,-5,-.22);dumpling(c,0,-4,.21);
       if(t>3.12){c.save();c.globalAlpha*=smooth((t-3.12)/.35);dumpling(c,16,-5,.08);c.restore()}
       dumpling(c,-9,1,-.09);dumpling(c,10,2,.23);c.restore();
       if(t>3.3)steam(c,-14,24,t,.72);
     },
     front(c){
       c.globalAlpha*=Math.max(offer,(1-smooth((u-3.13)/.31))*smooth(u/.4));
       local(c,x,y);c.scale(1+.36*gift+.18*offer,1+.36*gift+.18*offer);
       dumpling(c,0,.3,.1*sin(6*t),Math.max(fold,offer));c.restore();
       if(offer>.1){shine(c,21,7,4.7*offer,gold);shine(c,-18,11,3.5*offer)}
       if(fold<.6&&offer<.01)oval(c,x,y,5*(1-fold),2,'#d6815b');
     }};
 }
};
function guitar(c){
  const blue=shade(c,-20,39,'#92deff','#438fea','#254394','#162a62');
  const edge='#1b2247';
  // Blue double-cutaway with a slanted bridge, pickups and tuning keys.
  path(c,'M-29 -14Q-22 -20 -10 -12Q-6 -11 2 -16L13 -20Q13 -11 5 -8L6 3Q14 5 15 13Q7 15 0 11Q-7 7 -13 16C-30 30 -47 4 -35 -10Z','#19315b',edge,2);
  path(c,'M-29 -17Q-22 -22 -10 -15Q-5 -13 2 -18L13 -22Q12 -14 4 -11L5 1Q14 3 15 11Q7 13 0 9Q-8 4 -14 14C-29 27 -46 1 -35 -12Z',blue,edge,1.7);
  path(c,'M-34 -8Q-30 -23 -12 -15 M-34 7 Q-26 21 -15 12',null,'#c9f5ff',1.45);
  path(c,'M-16 -9L2 -8L0 3L-19 11L-11 2Z','#f7f4eb','#3092cb',1);
  for(const x of [-24,-15,-6])box(c,x,-9,3.6,14,1,'#263044','#0e204a',.8);
  box(c,1,-7,43,10,1.1,'#323650',edge,1.3);
  for(let j=3;j<42;j+=4.5)line(c,j,-6.8,j,2.6,'#a6bcdd',.85);
  for(const x of [6,16,31])oval(c,x,0,.96,.96,'#f6d675');
  path(c,'M41 -7 L57 -10L59 -7L53 3L41 3Z',blue,edge,1.45);
  for(let j=43;j<56;j+=3)oval(c,j,-10-(j-44)*.2,1.29,2,gold,edge,.7);
  for(let j=-2;j<=2;j++)line(c,-24,-2+j*1.23,52,-2+j*1.18,'#f6fbff',.49);
  for(const x of [-29,-25])oval(c,x,8,1.65,1.73,'#ffc879',edge,.87);
}
const music={
 name:'抱琴扫弦',duration:9.6,
 pose(t){
   const beat=t*PI*2.03,hold=gate(t,3.8,4.85,.34)+gate(t,7.84,8.93,.38);
   const hit=mix(sin(beat*2-.18),.72,hold),r=-.214+.034*sin(beat)-.19*hold,y=21+1.1*cos(beat+.3);
   const fret=gate(t,1.9,3.53,.26)+gate(t,5.85,7.61,.27);
   const hx=28-10*fret+4.7*hold+1.25*sin(beat*.5);
   const map=(x,v)=>[-3+x*cos(r)-v*sin(r),y+v*cos(r)+x*sin(r)];
   return {nod:.32+.35*cos(beat)-.54*hold,look:.53*sin(t*1.7),sway:.044*sin(beat-.34)-.034*hold,shift:2.3*sin(beat),drop:1.32*cos(beat),
     smile:(t>2.18&&t<2.82)||(t>6.12&&t<6.83),
     hands:[map(-12+1.5*cos(beat*2),-2+8.6*hit),map(hx,-1.6)],
     back(c){local(c,-3,y,r);guitar(c);c.restore()},
     front(c){
       for(let j=0;j<3;j++){
         const q=(t*1.08+j*.33)%1;
         local(c,52+q*12+j*5,-8-q*26+3*j,-.17+.15*sin(t*3));
         c.globalAlpha*=sin(PI*q);
         line(c,0,0,0,-9,'#4e4776',1.8);line(c,0,-9,4,-7,'#4e4776',1.8);
         oval(c,-2,0,3.4,2.4,'#70c9ea','#4e4776',1.15);c.restore();
       }
     }};
 }
};
const coffee={
 name:'调黑耶洛沙',duration:9,
 pose(t){
   const pour=gate(t,.81,4.64,.77),up=gate(t,5.07,8.02,.72),stir=gate(t,4,5.48,.3);
   const cx=-9+6*up,cy=25-23*up,px=21-pour*7,py=16-19*pour;
   return {sway:.021*sin(t*2),nod:.75-.53*up,look:-.34,smile:t>6.35&&t<7.25,
     hands:[[cx-13,cy+2],[px+5+stir*4*cos(t*9),py+3]],
     back(c){
       local(c,cx,cy);
       path(c,'M-15 -11 L-11 12 Q0 17 11 12 L15 -11 Z',shade(c,-12,23,'#9edfeb','#fff7ea','#589bc0'),'#284055',1.55);
       path(c,'M-12 -7 H12 L9 10 Q0 13 -9 10Z',shade(c,-6,18,'#bb6642','#4c2829','#251d29'),null);
       oval(c,0,-9,14,4.5,'#ffdaa2','#794031',1.2);
       oval(c,0,-9,11,2.8,'#5e3632');
       for(let j=0;j<3;j++){local(c,j*7-7,-9+sin(4*t+j),j-.48);box(c,-3,-3,6,5,1.2,'#ffe6c8d9','#fff5da',.86);c.restore()}
       line(c,5,-4,4,6,'#ffefce',1.04);c.restore();
       if(pour>.75){
         c.globalAlpha*=smooth((pour-.75)*4);
         line(c,px-10,py+1,cx,cy-10,'#78382c',2.48);
         line(c,px-10.7,py+1,cx-.4,cy-10,'#edaf73',.72);
       }
       local(c,px,py,-.2-pour*1.13);
       path(c,'M-9 -10 H9 L11 5 Q9 11 0 11 Q-11 11 -10 6 L-9 -6 L-14 -10Z',shade(c,-9,15,'#fff8ea','#8fa2b2','#495582'),'#3f334a');
       oval(c,0,-10,9.7,2.1,'#4a3032','#8e774d',1);c.restore();
     },
     front(c){if(up>.22){steam(c,cx,cy-9,t,.69);shine(c,cx+17,cy-9,3.1*up)}}
   };
 }
};


// Eatchel rolls a skewer over the coals. The ember bed stays on the ground.
// The two hands and skewer tilt about a shared axis, the meat rolls around it.
function roast(c,x,y,angle,r=1){
 local(c,x,y,angle);c.scale(r,r);
 path(c,'M-9 -10 C-4 -16 11 -12 13 -5 Q17 4 8 10 Q1 15 -9 10 Q-16 5 -14 -3Z',
   shade(c,-11,25,'#ffc169','#ef743d','#b33d2a','#732a2b'),'#61252d',1.65);
 path(c,'M-9 -5 Q-3 -11 4 -8 Q8 -7 9 -4 M-12 0 L-8 3',null,'#ffe198',1.6);
 for(let i=-1;i<2;i++)line(c,i*5+2,-3,i*5-2,5,'#883934',1.7);
 c.restore();
}
const barbecue={
 name:'炭火烤肉串',duration:10.2,
 pose(t){
   const twist=t*2.36-.24,n=sin(twist),y=31+1.3*n-6*gate(t,7,9.8),a=.054*sin(t*1.84);
   return {ground:true,hands:[[-32,y-32*a],[32,y+32*a]],sway:.025*sin(t*1.89),drop:1.4*n,
     nod:.7+.18*cos(t*1.84),look:.4*cos(t*1.84),smile:t>8.14&&t<9.2,
     stand(c){
       oval(c,0,83,44,4.1,'#37233b30');
       for(const s of [-1,1]){
         line(c,s*21,58,s*30,81.3,ink,5);line(c,s*21,58,s*30,81.3,'#73869a',2);
         line(c,s*29,54,s*29,29,ink,2.2);
         path(c,'M'+(s*29-4)+' 27 q4 13 8 0',null,'#4e4751',2);
       }
       path(c,'M-39 50 Q-38 65 -22 66 L23 66 Q37 64 39 50Z',shade(c,50,16,'#708296','#49536a','#2f3345'),'#302938',1.8);
       oval(c,0,50,39,8.3,'#632633','#312d3b',2);
       for(let j=-4;j<=4;j++){
         const x=j*7,m=.5+.5*sin(8.5*t+3.3*j);
         oval(c,x,49+2*cos(3*j),5.5,3.4,'#e94d28','#842835',.75);
         if(j%2===0)continue;
         local(c,x,51);c.scale(.92,.7+.4*m);
         path(c,'M-6 2 Q-9 -4 -3 -10 L-2 -6 Q1 -9 1 -15 Q13 -5 5 1Z','#ff8227','#c5392e',.87);
         path(c,'M-3 2 Q-4 -3 0 -7 Q4 -2 3 2Z','#ffeb8a',null);
         c.restore();
       }
       for(let j=-2;j<=2;j++)oval(c,j*10,61,2.6,1.6,'#ff9751','#272536',.85);
     },
     back(c){
       local(c,0,y,a);
       line(c,-38,0,38,0,'#563135',3.9);line(c,-38,0,38,0,'#f6c792',1.85);
       for(const j of [-1,0,1]){
         const s=sin(twist+j*.64);
         roast(c,j*15,2.2*s,.19*s,.70+.09*cos(twist+j*.64));
       }
       c.restore();steam(c,-10,y-9,t,.96);steam(c,9,y-10,t+.54,.8);
     }};
 }
};
const meat={
 name:'大口啃烤肉',duration:9.8,
 pose(t){
   const beat=t%2.76,j=floor(t/2.76),bite=j<3?gate(beat,.25,1.98,.73):0;
   const chew=(j<3?1:0)*gate(beat,1.07,2.47,.26),x=-3-3.35*bite;
   const size=1.15-.205*min(3,j+smooth((beat-1.03)/.36));
   // Her mouth lies 31.8 units above the shoulders. As the roast gets
   // smaller, bring the bone higher to keep the bite at the same level.
   const y=mix(19+1.25*sin(t*3.7),-31.8+10.15*size,bite);
   const a=.12*cos(t*2.6);
   return {hands:[[x-20,y-20*a+3],[x+20,y+20*a+3]],nod:.25+.45*bite,look:-.07,
     drop:bite+1.1*chew*sin(15*t),sway:.042*sin(2.6*t),smile:chew>.5||t>8.36,
     chew:chew*(.32+.21*sin(17*t))+bite*.3,
     back(c){
       local(c,x,y,a);box(c,-28,-3,56,6,3,cream,'#82593d');
       for(const s of [-1,1])for(const j of [-1,1])oval(c,s*28,j*2.6,4.1,3.5,'#fffbea','#8f5745',1);
       roast(c,0,0,.055,size);
       c.restore();
     },
     front(c){
       if(j<3&&beat>1.06&&beat<1.78){
         const u=(beat-1.06)/.72;c.globalAlpha*=1-u;
         for(const s of [-1,1])for(let i=0;i<3;i++)
           oval(c,-6+s*(9+i*4+u*9),-23-u*(17-i*5)+23*u*u,1.7,1.4,'#ffcc78','#94422f',.8);
       }
       if(t>8.12)for(let i=0;i<3;i++)shine(c,47+i*9,-16+9*sin(t*3+i),gate(t,8.13,9.68,.5)*(4+i),gold);
     }};
 }
};
const knot={
 name:'编纪念绳结',duration:10.4,
 pose(t){
   const pick=sin(t*4.2),pull=gate(t,5.8,8.4,.88),rise=gate(t,7,10.2,.63);
   const x=2.9*sin(t*2.13),y=21-11*rise,spread=16+14*pull;
   const l=[x-spread+3*pick,y+5*cos(4*t)],r=[x+spread+4*cos(4*t),y-4*pick];
   const knot=gate(t,1.1,11,3.5);
   return {hands:[l,r],nod:.76-.52*rise,look:x/12,sway:.023*pick,smile:t>8.3&&t<9.35,
     back(c){
       local(c,x,y);
       for(const s of [-1,1]){
         c.save();c.scale(s,1);
         const m=s<0?l:r;
         const u=(m[0]-x)*s,v=m[1]-y;
         const tail='M0 2 Q8 '+(10-7*pull)+' '+u+' '+v+' Q'+(u+4)+' '+(v+5)+' '+(u+pick*6)+' '+(v+14);
         path(c,tail,null,'#6c2032',2.9);path(c,tail,null,'#ef4340',1.48);c.restore();
       }
       path(c,'M0 0 L0 22',null,'#ad2034',2.3);
       oval(c,0,23,6,6,'#56c7bb','#7a4329',1.3);oval(c,0,23,2.3,2.3,'#205759');
       local(c,0,28,.21*pick);
       for(let j=-2;j<=2;j++)line(c,j*.6,0,1.66*j,14-abs(j),'#d03339',1.8);
       box(c,-2.9,0,5.8,4,1,gold,'#873830',.88);
       c.restore();c.restore();
     },
     front(c){
       local(c,x,y,.07*pick);c.scale(.2+.8*knot,.2+.8*knot);
       const loop='M0 0 C-24 -23 -9 22 0 0 C22 -23 10 22 0 0 C-18 -10 18 -17 0 0 C-18 10 18 17 0 0';
       path(c,loop,null,'#842432',3.9);path(c,loop,null,'#fa5b49',2.1);
       oval(c,0,0,3.4,3.4,gold,'#804427',1);shine(c,-1,-1,2);c.restore();
     }};
 }
};
const compass={
 name:'推演堪舆盘',duration:9.4,
 pose(t){
   const u=t%3,spin=smooth((u-.51)/1.46),pick=gate(u,.19,2.85,.57),r=sin(t*1.73)*.16;
   const x=-3,y=21.4+sin(t*2.4),ang=-1.47+spin*2.63;
   return {hands:[[x-19,y+6],[mix(27,x+20*cos(ang),pick),mix(20,y+15*sin(ang),pick)]],
     sway:.026*sin(t*2.1),nod:.72-.3*pick,look:.32*cos(ang),
     back(c){
       local(c,x,y,r);c.scale(1,.83);
       oval(c,0,3,25,25,'#69403b','#4e3032',1.9);
       oval(c,0,0,25,25,'#f9cb6c','#69352d',1.6);
       oval(c,0,0,21,21,'#24606a','#77442f',1.2);
       oval(c,0,0,14,14,'#fff2ce',gold,1.3);
       for(let j=0;j<24;j++){line(c,0,16,0,j%3===0?21:18.5,gold,j%3===0?1.6:.8);c.rotate(PI/12)}
       c.rotate((floor(t/3)+spin)*2.4+.1*sin(t*9));
       path(c,'M0 -16 L4 0 L0 16 L-4 0Z','#81422b','#5c3642',.86);
       path(c,'M0 -15 L3 0 L-3 0Z','#ef5040',null);oval(c,0,0,2.8,2.8,gold,ink,.75);
       c.restore();
     }};
 }
};


// A slalom ski with a warm wax block. Her left mitten braces the edge.
const ski={
 name:'给雪板打蜡',duration:8.8,
 pose(t){
   const u=.5+.5*sin(4.08*t),r=-.49+.04*sin(t*1.55),y=21;
   const map=(x,v)=>[x*cos(r)-v*sin(r),y+x*sin(r)+v*cos(r)];
   return {hands:[map(-24,-4),map(3+25*u,-4)],nod:.6+.21*u,look:.13+.42*u,
     shift:1.8*sin(4.08*t),sway:.026*sin(4.08*t-.4),smile:t>7.33&&t<8,
     back(c){
       local(c,0,y,r);
       path(c,'M-55 9 Q-62 1 -56 -9 L44 -9 Q61 -9 61 -2 Q61 7 45 9Z',
         shade(c,-9,18,'#e3fbff','#739cd4','#364d99'),'#1d3a68',1.8);
       path(c,'M-55 7 H50 M-53 -7 H48',null,'#ceebff',1.1);
       path(c,'M-49 -6 H-32 L-41 5 H-51Z M35 -6 H47 L39 5 H26Z','#254375',null);
       for(let j=-1;j<=1;j++){local(c,10*j,0);path(c,'M-4 4 L4 -4',null,'#e9f6ff',2);c.restore()}
       shine(c,46,0,5);shine(c,-45,0,4);c.restore();
     },
     front(c){
       local(c,0,y,r);box(c,-4+25*u,-4,15,8,2,'#ffa253','#803d39',1.2);
       line(c,-2+25*u,-1,9+25*u,-1,'#fff3b1',1.36);
       for(let j=0;j<3;j++)shine(c,-2+18*j,7,(.5+.5*cos(t*6+j))*3.9);
       c.restore();
     }};
 }
};
const bolt={
 name:'检视蓝闪弩',duration:9.7,
 pose(t){
   const check=gate(t,1.1,4.4,.8),raise=gate(t,5.3,8.55,.86),r=-.14-.36*raise+.055*sin(t*2.2);
   const x=3-2*raise,y=24-10*raise;
   const map=(u,v)=>[x+u*cos(r)-v*sin(r),y+u*sin(r)+v*cos(r)];
   return {hands:[map(-21+8.5*check,2),map(19+8*sin(t*3)*check,1)],
     sway:.019*sin(t*2.2)-.022*raise,nod:.74-.35*raise,look:.56*check-.36*raise,smile:t>8.31&&t<8.96,
     back(c){
       local(c,x,y,r);
       path(c,'M-39 -25 L-21 0 L-39 25',null,'#9bedfb',1.4);
       path(c,'M-38 -26 Q-18 -25 -15 -7 L-17 9 Q-23 23 -38 26 L-32 16 L-29 17 L-24 6 L-24 -6 L-29 -17 L-33 -16Z',
         shade(c,-22,39,'#93e7ff','#4970be','#2b406e'),'#213453',1.4);
       path(c,'M-35 -22 Q-23 -17 -20 -4 M-35 22 Q-23 17 -20 4',null,'#affcff',1.5);
       path(c,'M-42 0 L-28 -7 H19 L25 -3 L43 -4 L47 5 L37 12 L18 5 L5 7 L0 13 L-7 11 L-7 5 L-28 6Z',
         shade(c,-7,19,'#94bace','#455771','#272d52'),'#262139',1.6);
       box(c,-14,-13,18,8,2,'#455f80','#222838');
       oval(c,-12,-9,2.8,4,'#86eef9','#293850',1);
       line(c,-24,-3,24,-3,'#94f6ff',1.4);
       path(c,'M-8 3 L0 -2 L7 3 L0 7Z','#75e8ff','#2b60b4',1.1);
       if(check>0)shine(c,-20+39*check,-5,5*check,'#cafcff');
       c.restore();
     }};
 }
};
function chick(c,x,y,r,w){
  local(c,x,y,r);
  path(c,'M5 4 L18 -2 L13 7 L6 10Z','#6094c9',ink,1.1);
  oval(c,0,0,11,9.6,'#7caee0','#40344d',1.2);
  oval(c,-3,2.1,8.2,6.9,'#fff6df');
  path(c,'M-9 -3 L-17 0 L-9 2Z',gold,ink,1);
  oval(c,-6,-3,1.75,2.3,ink);oval(c,-6.4,-4,.61,.7,'white');
  local(c,2,1,-.2-w);path(c,'M0 0 Q6 -8 14 -1 Q7 8 0 3Z','#527fb4','#40344d',1.1);
  line(c,5,1,10,.3,'#a2d7ff',1);c.restore();c.restore();
}
const sparrow={
 name:'和小雀对话',duration:10,
 pose(t){
   const stay=gate(t,.52,9.44,1.48),wing=.6+.51*sin(t*26);
   const v=gate(t,2,8,1.2),call=gate(t,3.1,4.45,.4)+gate(t,5.9,7.6,.41);
   // Keep the perch beyond the shoulder, with the elbow below the wrist.
   const r=[44+1.4*sin(t*1.9)+2*v,21-18*v+1.05*cos(t*3.6)];
   return {hands:[[-34+19*call,30-14*call+.65*sin(2*t)],r],nod:.44+.19*sin(t*4.8),
     look:.82*stay,sway:.019*sin(t*2.2)+.018*v,chew:call*(.35+.16*cos(10*t)),smile:t>6.83&&t<7.75,
     front(c){
       if(stay<=0)return;
       c.globalAlpha*=smooth(stay*4);
       chick(c,r[0]+62*(1-stay),r[1]-15-54*(1-stay)+sin(t*13)*(1-stay)*7,.16*sin(t*9),wing*(1.1-.91*stay));
       if(call>.1){
         c.globalAlpha*=call;
         for(let j=0;j<2;j++){
           const d=(t*2+.5*j)%1;local(c,r[0]-18-d*6,r[1]-22-d*4,-.49);
           path(c,'M0 -3 Q-3 0 0 3',null,'#f6c14f',1.8);c.restore();
         }
       }
     }};
 }
};
const lesson={
 name:'雪豹练写字',duration:9.3,
 pose(t){
   const strokes=[[1,5,1,20],[-9,11,-9,25],[-9,25,11,25],[11,10,11,25]];
   const u=min(3.999,max(0,(t-.85)*.74)),j=floor(u),q=smooth((u-j)*1.54);
   const [x,y,X,Y]=strokes[j],after=smooth((t-6.44)/.7);
      // Finish the stroke, raise the chalk and move it to the next start
   // point during the blank interval. No discontinuity at pen-up.
   const next=strokes[j+1]||[X,Y],step=smooth((u-j-.66)/.34);
   const p=mix(mix(x,X,q),next[0],step)-4;
   const v=mix(mix(y,Y,q),next[1],step)+4-3.7*sin(PI*step);
   const hand=[mix(p+13,28,after),mix(v-2,4,after)];
   return {hands:[[-25,24],hand],sway:.032*sin(t*1.92),nod:.79-.48*after,look:p*.024,smile:after>.85,
     back(c){
       box(c,-28,3,51,38,4,'#cb824b','#653733',1.8);
       box(c,-25,6,45,32,2,'#345a60','#fee6ba',1.75);
       for(let m=0;m<=j;m++){
         const [a,b,d,e]=strokes[m],f=m<j?1:q;
         line(c,a-4,b+4,mix(a,d,f)-4,mix(b,e,f)+4,'#f5f8df',2.6);
       }
       if(after>.1)path(c,'M8 30 L11 34 L18 24',null,'#ffb081',2);
     },
     front(c){
       line(c,hand[0]-12,hand[1]+2,hand[0]+3,hand[1]-1,'#43626a',4.3);
       line(c,hand[0]-12,hand[1]+2,hand[0]+3,hand[1]-1,'#fffbe4',2.7);
       if(after>.1){shine(c,28,-11,after*6,gold);shine(c,43,-6,after*4)}
     }};
 }
};
export const groupLead={
  '辰星':[read,cook,knot,compass],
  '凯茜娅':[music,coffee,ski,bolt],
  '伊切尔':[barbecue,meat,sparrow,lesson]
};
