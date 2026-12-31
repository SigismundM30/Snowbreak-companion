// The rig supplies shoulder-relative wrists; props and contact points share
// the same clock. Standing furniture stays in the floor coordinate system.
import {PI,T,sin,cos,max,min,abs,floor,mix,smooth,gate,ink,cream,gold,
  path,oval,box,line,local,shade,shine} from './prop-art.js';

const step=(t,a,b)=>smooth((t-a)/(b-a));
const point=(p,q,k)=>[mix(p[0],q[0],k),mix(p[1],q[1],k)];
const blue='#283d6e',ice='#dffcff',wine='#722738',red='#df3742';
function arc(c,x,y,u,v,X,Y,col,w=1.4){
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(u,v,X,Y);
  c.lineWidth=w;c.strokeStyle=col;c.stroke();
}
function glints(c,x,y,t,rx,ry,n,col=cream,amount=1){
  for(let i=0;i<n;i++){
    const u=t+i*.62,a=i*2.4;
    const size=smooth(amount)*sin((u-floor(u))*PI)**4;
    if(size>.02)shine(c,x+rx*cos(a),y+ry*sin(a),3.9*size,col);
  }
}
function flakes(c,x,y,u,hue=ice){
  if(u<=0||u>=1)return;
  c.save();c.globalAlpha*=1-u*u;
  for(let j=-2;j<=2;j++){
    const a=j*.59+.13,r=(16+5*cos(j*5))*u;
    local(c,x+r*sin(a),y-r*cos(a)+15*u*u,j+u*4);
    path(c,'M-2 0 L1 -3 L2 1 L0 2Z',j%2?hue:'#fffce9','#578fce',.55);
    c.restore();
  }
  c.restore();
}
function stand(c,y,w,hue,light,trim,floorY){
  for(const s of [-1,1]){
    const x=s*w*.74;
    line(c,x,y,x+s*4,floorY-2,trim,5.2);line(c,x,y,x+s*4,floorY-2,light,2.6);
    box(c,x+s*4-5,floorY-4,10,4,1.5,hue,trim,1.1);
  }
  box(c,-w,y,w*2,6,2.5,shade(c,y,6,light,hue),trim);
  line(c,-w+4,y+1.5,w-4,y+1.5,'#fff9eaa8',1.3);
}

// 里芙 · 霜舞盛典
function skate(c){
  local(c,-1,34);
  // Blade, stanchions and front toe pick.
  path(c,'M-16 12 V23 H-10 V14 M10 13 L12 23 H17 L15 13Z','#8cabd0',blue,1.5);
  path(c,'M-25 20 H15 Q26 20 27 14 L30 16 L27 18 L28 20 L25 22 Q21 25 11 25 H-25Z',
    shade(c,18,7,ice,'#8ca7da',ice),blue,1.35);
  path(c,'M-22 10 Q-19 -1 -21 -13 L-4 -16 L3 -13 Q4 0 17 2 Q28 4 26 12 Q21 17 6 16 L-8 14 L-10 17 H-22Z',
    shade(c,-17,35,'#e3efff','#fff','#96bce9'),blue,1.75);
  path(c,'M-21 12 L-20 -5 Q-16 5 -5 6 L9 14 L-11 12 L-13 15 L-21 15Z','#365b9b',blue,1);
  path(c,'M-4 0 L-17 -7 L-13 -1 L-17 4 L-9 2 L-6 6Z','#80deff',blue,1);
  path(c,'M-23 -17 Q-21 -20 -14 -19 L2 -18 Q7 -17 5 -11 L-19 -10 Q-24 -11 -23 -17Z',
    shade(c,-19,9,'white','#cae3fb'),blue,1.45);
  for(let j=0;j<3;j++){
    const x=-5+j*3,y=-9+5*j;
    for(const s of [-1,1])oval(c,x+s*5,y,1.75,1.7,blue);
    line(c,x-5,y,x+7,y+4,'#2676c3',1.55);
    line(c,x+5,y,x-2,y+4,'#459ee4',1.55);
  }
  path(c,'M-20 11 Q-9 10 3 14 Q19 18 25 12',null,blue,1.65);
  shine(c,18,7,3,'white');c.restore();
}
const laces={
  name:'调紧冰鞋带',duration:9.4,
  pose(t){
    const pull=gate(t,.88,3.17,.79)+gate(t,3.24,5.13,.68);
    const bind=step(t,4.91,6.4),bow=step(t,5.83,7.16),done=step(t,7.43,8.38);
    const cross=sin(PI*bind),x=12+22*pull-5.45*cross+5*bow+9*done;
    const y=19-7*pull+4*cross+4*bow+4*done;
    const hands=[[-x-3,y+2*sin(t*3.1)],[x-2,y-2*sin(t*3.1)]];
    return {hands,ground:true,nod:.78-.26*pull-.52*done,look:.36*sin(t*2.35),smile:done>.73&&t<8.92,
      drop:1.7*cross-1.3*pull,sway:.012*sin(t*2.47),shift:.55*sin(2*t),
      stand(c){
        stand(c,59,34,'#6491d6','#e4faff',blue,91);skate(c);
      },
      back(c){
        for(let i=0;i<2;i++){
          const s=i?1:-1,[u,v]=point(hands[i],[-4+s*8,39],done);
          const endX=mix(-5+s*5,-4,bind);
          const sag=9*(1-pull)*(1-bow);
          arc(c,endX,24,(u+endX)*.5-s*3*cross,(v+24)*.5+sag,u,v,blue,2.8);
          arc(c,endX,24,(u+endX)*.5-s*3*cross,(v+24)*.5+sag,u,v,'#79dbff',1.42);
          line(c,u,v,u+2*s,v+4,blue,1.9);
          if(bow>.005){
            local(c,-4,24);c.scale(s*bow,bow);
            path(c,'M0 0 Q7 -13 14 -7 Q21 1 0 0Z','#7fdcf6',blue,1.25);
            path(c,'M1 0 L13 -5',null,ice,1);c.restore();
          }
        }
        if(bow>.32)oval(c,-4,24,3.5*bow,3.1*bow,'#70ccff',blue);
      },
      front(c){if(done>.02)shine(c,-23+45*done,56,5*sin(PI*done),ice)}
    };
  }
};
function swan(c){
  const fill=shade(c,-30,44,'#fff','#a6ebff','#73c8ec','#baf4ff');
  path(c,'M-23 2 Q-29 -11 -7 -8 Q9 -7 8 -15 C6 -27 -13 -15 -9 -31 Q-6 -41 7 -36 L12 -31 L6 -29 Q-4 -31 -1 -26 C25 -19 18 -8 26 -16 L22 -5 L29 -7 L17 7 Q9 13 -5 12 Q-23 12 -23 2Z',
    fill,blue,1.7);
  path(c,'M-9 -32 L-18 -28 L-8 -26 L-5 -29Z','#79b7ed',blue,1.2);
  oval(c,-4,-33,1.55,1.6,blue);
  path(c,'M-15 1 Q-16 -5 -7 -7 L15 -22 L12 -12 L22 -15 L15 -5 L19 -5 Q9 9 -9 7Z',
    shade(c,-20,26,'white','#b6edff','#609cdc'),blue,1.15);
  path(c,'M14 -19 L3 -5 L-11 4 L-2 -4Z M18 -11 L8 1 L0 3Z','#faffff',null);
  path(c,'M-11 7 L-5 12 L6 9 L15 4 L6 5Z','#588bcd',null);
  path(c,'M-3 -35 C-12 -21 15 -28 12 -14',null,'white',1.25);
}
const sculpture={
  name:'雕出冰天鹅',duration:9.6,
  pose(t){
    const cuts=6,clock=min(cuts,max(0,(t-.65)/.95)),n=floor(clock),f=clock-n;
    const hit=step(f,.14,.39)*(1-step(f,.39,.88)),show=step(t,6.15,7.3);
    const level=2+(n+step(f,.32,.63))*8.67,side=cos(clock*PI);
    const cutAngle=u=>.58-.265*u;
    const grip=[[-27-8*show,29-5*show],[34-(16-5*side)*hit+4*show,12+2*clock+4*hit]];
    return {hands:grip,ground:true,nod:.65+.24*hit-.45*show,look:.37*side*hit,drop:1.8*hit,sway:-.029*hit+.012*show,smile:show>.85&&t<8.1,
      stand(c){
        oval(c,0,88,32,3.5,'#2a396953');
        path(c,'M-25 58 L-20 79 L-30 89 H30 L20 79 L25 58Z',shade(c,57,27,'#cdeefa','#638ec4','#273e7b'),blue);
        path(c,'M-16 60 L-12 78 L-19 85 H2Z','#e0fbfe9c',null);
        box(c,-35,55,70,9,3,shade(c,55,9,ice,'#71aacd'),blue);
        local(c,0,42);c.scale(1.1,1.1);swan(c);c.restore();
        if(level<54){
          local(c,0,level);c.scale(1.1,max(.035,(56-level)/49));c.globalAlpha*=1-step(level,48,54);
          path(c,'M-28 5 L-18 -1 L7 3 L19 0 L28 4 V49 H-28 Z',
            shade(c,0,50,'#deffff','#82d9f2','#75aee9'),blue,1.4);
          path(c,'M-28 5 L-8 12 L19 0 L6 31 L-23 44Z','#b8edff',null);
          path(c,'M-18 -1 L7 3 L-8 12 L-28 5Z M15 8 L26 14 L8 35 Z','#faffff',null);
          path(c,'M-27 48 L6 31 L28 47Z','#6397df',null);
          path(c,'M19 1 L7 19 L16 18 L10 32',null,'#488fc8',1.1);
          c.restore();
        }
        if(show>.05)glints(c,0,27,t*.86,26,18,8,ice,show);
      },
      back(c){
        const [x,y]=grip[1],th=mix(.67,cutAngle(clock),hit)-2.13*show;
        local(c,x,y,th);
        path(c,'M-18 -2 H-3 V2 H-18 L-23 1Z','#c7eafa',blue,1.3);
        box(c,-6,-2.7,20,5.4,1.4,'#405a9e',blue);
        box(c,-8,-3,4,6,1.1,gold,blue,.8);
        line(c,4,-1.6,11,-1.6,'#94eaff',1.23);c.restore();
      },
      front(c){
        if(clock<cuts){
          // The chips stay at the impact site as the chisel recoils.
          const u=n+.39,angle=cutAngle(u);
          flakes(c,18+5*cos(u*PI)-23*cos(angle),16+2*u-23*sin(angle),(f-.35)/.62);
        }
        if(show>.15)shine(c,-4+17*show,6,5*sin(show*PI),ice);
      }};
  }
};
function brooch(c,x,y,z,gem){
  local(c,x,y);c.scale(z,z);
  for(let j=0;j<6;j++){
    c.rotate(PI/3);
    path(c,'M0 0 L-3 -9 L0 -16 L3 -9Z',shade(c,-16,15,'#faffff','#7ff4ff','#407beb'),blue,1.33);
    path(c,'M0 -6 L-5 -10 L-6 -7 L0 -2 L6 -7 L5 -10Z','#c6f8ff',blue,.91);
    line(c,0,-7,0,-13,'white',1.3);
  }
  oval(c,0,0,7,7,gold,blue,1.25);oval(c,0,0,4.8,4.8,'#214a81');
  if(gem)jewel(c,0,0);
  c.restore();
}
function jewel(c,x,y){
  local(c,x,y);
  path(c,'M0 -5 L5 -1 L3 4 L-3 4 L-5 -1Z',shade(c,-5,9,ice,'#22ddfe','#2474e4'),blue,1);
  path(c,'M0 -4 L-2 1 L-4 -1Z','#fff',null);c.restore();
}
const pin={
  name:'缀雪花胸针',duration:8.8,
  pose(t){
    const align=step(t,1.48,3.23),lock=gate(t,3.02,4.13,.37),lift=step(t,4.35,6.13),show=step(t,6.25,7.4);
    const x=-8+8*lift,y=22+2*lock-14*lift,z=1.24-.38*lift;
    const left=[x-13*z-15*show,y+5+13*show];
    const right=point([35,17+4*sin(2.5*t)],[x+14*z,y+6],align);
    const hands=[left,point(right,[26,24],show)];
    const gemXY=point([19,13+4*sin(2.5*t)],[x,y],align);
    return {hands,nod:.8-.62*show,look:.78*(1-align)-.21*lift,shift:1.7*(1-align),sway:.028*cos(t*1.32)*(1-show),smile:show>.86&&t<8.22,
      back(c){
        brooch(c,x,y,z,align===1);
        if(align<1){
          const [gx,gy]=gemXY;
          line(c,right[0],right[1],gx+2,gy-3,blue,1.66);
          line(c,right[0],right[1],gx+2,gy+3,blue,1.66);
          local(c,gx,gy);c.scale(z,z);jewel(c,0,0);c.restore();
        }
      },
      front(c){
        if(lock>.1)shine(c,x,y,lock*7,ice);
        if(show>.04)glints(c,x,y,t,17,12,6,ice,show);
      }};
  }
};

// The bars move under the two padded hammers. This is a silent visual.
const chimes={
  name:'轻叩冰晶琴',duration:9.5,
  pose(t){
    const playing=gate(t,.65,8.42,.56),hits=Array(8).fill(0);
    const hands=[],tips=[],offsets=[],twinkles=[];
    for(let i=0;i<2;i++){
      const side=i?1:-1,clock=t*1.47+i*.5+.12*sin(t*1.4),u=clock-floor(clock);
      const beat=gate(u,.18,.83,.25)*playing;
      // Start the next sideways transfer during the rebound, before
      // the new beat, so a wide interval never snaps the elbow across.
      const transition=clock+.095,bar=floor(transition),old=3*abs(cos((bar-1)*1.83+i)),next=3*abs(cos(bar*1.83+i));
      const target=mix(floor(old+.5),floor(next+.5),step(transition-bar,0,.48));
      const x=side*(4.3+8.6*target),y=10.5+23.5*beat;
      hands.push([x+side*12.5,15+8*beat]);
      twinkles.push([(4.3+8.6*floor((bar===floor(clock)?next:old)+.5))*side,(u-.46)/.52]);
      tips.push([x,y]);offsets.push(beat);
      hits[i?4+floor(target+.5):3-floor(target+.5)]=beat;
    }
    return {hands,ground:true,look:(tips[0][0]+tips[1][0])*.027,nod:.62+.22*playing,
      sway:.018*sin(4.62*t),drop:.9*(offsets[0]+offsets[1]),smile:t>8.17&&t<9.03,
      stand(c){
        stand(c,53,39,'#344879','#a1dcf2',blue,91);
        path(c,'M-39 32 H39 L42 52 Q0 61 -42 52Z',shade(c,34,21,'#3167af','#1e2757'),blue);
        for(let j=0;j<8;j++){
          const x=(j-3.5)*8.6,h=21-j*1.35,y=30+2.8*hits[j];
          local(c,x,y);
          box(c,-3.8,0,7.6,h,2.2,shade(c,0,h,ice,j%2?'#89e6f3':'#67b9ff','#447dd0'),blue,1.05);
          path(c,'M-2 1 L3 1 L-2 11Z','#f4ffff',null);
          oval(c,0,4,1.1,1.1,blue);
          if(hits[j]>.47){
            c.globalAlpha*=(hits[j]-.47)/.53;
            shine(c,0,3,7,'white');shine(c,3,-10,3,ice);
          }
          c.restore();
        }
      },
      back(c){
        for(let i=0;i<2;i++){
          const [x,y]=hands[i],[a,b]=tips[i],dx=(x-a)*.82,dy=(y-b)*.82;
          line(c,x+dx,y+dy,a,b,blue,3.65);line(c,x+dx,y+dy,a,b,'#ffe09f',1.88);
          oval(c,a,b,4.4,4.3,shade(c,b-4,8,cream,'#ed7a7b'),blue,1.21);
          oval(c,a-1,b-1,1.3,1,'white');
        }
      },
      front(c){
        for(const [x,u] of twinkles){
          if(u<=0||u>=1)continue;
          local(c,x+3*sin(u*T),29-20*u,u*1.5);
          c.globalAlpha*=playing*sin(u*PI);
          for(let j=0;j<3;j++){
            c.rotate(PI/3);
            line(c,-4.4,0,4.4,0,'#3963a5',2.2);
            line(c,-4.4,0,4.4,0,ice,1.48);
          }
          c.restore();
        }
      }};
  }
};

// 芬妮 · 舞狮
function stream(c,x,y,phase,angle){
  local(c,x,y,angle);
  c.beginPath();c.moveTo(-2,0);
  c.bezierCurveTo(4+4*sin(phase),8,-8,14,3,21);
  c.lineTo(2,16);c.lineTo(7,19);
  c.bezierCurveTo(-2,12,8+4*sin(phase),7,2,0);c.closePath();
  c.fillStyle=red;c.fill();c.strokeStyle=wine;c.lineWidth=1;c.stroke();
  c.restore();
}
function sparks(c,x,y,u,r=24){
  if(u<=0||u>=1)return;
  local(c,x,y);c.globalAlpha*=1-u;
  for(let j=0;j<8;j++){
    c.rotate(PI/4);
    const a=r*(j%2?.55:1)*u;
    line(c,a*.56,0,a+4,0,j%2?cream:gold,2);
  }
  c.restore();
}
const drum={
  name:'擂鼓催狮',duration:9.7,
  pose(t){
    const begin=step(t,.47,1.35),roll=step(t,3.82,5.69),final=step(t,7.28,7.69);
    const clock=t*1.3+max(0,t-4)**2*.108;
    const slam=gate(t,7.82,8.94,.31),salute=step(t,8.62,9.2);
    const hits=[],hands=[],tips=[],ripples=[];
    for(let i=0;i<2;i++){
      const side=i?1:-1,u=(clock+.5*i)%1;
      const h=mix(begin*gate(u,.15,.89,.34),slam,final),up=begin*(1-h);
      const lift=up*(1-.43*roll*(1-final))+.64*salute;
      hits.push(h);ripples.push(mix((u-.49)/.47,(t-8.11)/.82,final));
      const x=side*(32-9*h+5*lift),y=15+8*h-8*lift+6*salute;
      hands.push([x,y]);
      const a=mix(-.91,.57,h)+.51*(1-begin)-1.75*salute;
      tips.push([x-side*21*cos(a),y+21*sin(a)]);
    }
    const impact=max(...hits);
    return {hands,ground:true,look:(hits[1]-hits[0])*.44,nod:.33+.43*impact,smile:slam>.3||salute>.2,
      shift:1.61*(hits[1]-hits[0]),drop:1.92*impact,sway:.037*(hits[0]-hits[1]),
      stand(c){
        for(const s of [-1,1]){
          line(c,-s*25,59,s*27,87,wine,6);
          line(c,-s*25,59,s*27,87,'#f19743',2.8);
          box(c,s*27-6,84,12,5,2,'#e28540',wine,1.2);
        }
        local(c,0,37+impact*.86);
        path(c,'M-33 0 C-39 18 -37 32 0 33 Q39 33 33 0Z',
          shade(c,3,29,'#fa7439','#e73531','#822537'),wine,1.8);
        path(c,'M-32 19 Q0 35 32 19 M-27 24 Q0 36 27 24',null,gold,1.3);
        for(const s of [-1,1]){
          local(c,21*s,15);c.scale(s,1);
          path(c,'M-10 -1 L-3 -2 Q1 -9 7 -4 Q11 1 6 4 Q1 5 1 1 L6 0 M7 -4 L11 -6',null,'#ffcf59',1.68);c.restore();
        }
        oval(c,0,17,6,6,gold,wine,1.2);
        path(c,'M0 12 L5 17 L0 22 L-5 17Z',red,wine,1);
        oval(c,0,2,34,10.5,'#af3032',wine,1.5);
        oval(c,0,0,34,9.4,shade(c,-9,19,'#fff9d7','#ffd184','#e8a259'),wine);
        oval(c,0,0,28,6.8,'#ffe7a3','#bc6a40',1.1);
        for(let j=0;j<11;j++)oval(c,31*cos((j+.5)*PI/11),4+8*sin((j+.5)*PI/11),1.5,1.42,gold,wine,.58);
        c.restore();
      },
      back(c){
        for(let i=0;i<2;i++){
          const [x,y]=hands[i],[X,Y]=tips[i],s=i?1:-1,a=x+(x-X)*.51,b=y+(y-Y)*.51;
          stream(c,a,b,t*9+i,-s*(1.2-hits[i]*.84));
          line(c,a,b,X,Y,ink,5.1);line(c,a,b,X,Y,'#ffcf72',3.14);
          line(c,a,b,x+(a-x)*.43,y+(b-y)*.43,gold,2.9);
          oval(c,X,Y,4.1,4,shade(c,Y-4,8,'#fff5da','#eaa14d'),wine,1.17);
          if(hits[i]>.65)sparks(c,s*6,35,ripples[i]*2.3,17);
        }
        if(slam>.1)glints(c,0,29,t*2,47,17,8,gold,slam);
      },
      front(c){
        for(let j=0;j<2;j++){
          const u=ripples[j];
          if(u<=0||u>=1)continue;
          c.save();c.globalAlpha*=(1-u)*begin;
          oval(c,j?6:-6,36,3+16*u,1+4*u,null,'#fffdeb',1.75);
          c.restore();
        }
      }};
  }
};
// A silk lion puppet with hinged jaw, blinking eyes and layered wool.
function lion(c,x,y,scale,turn,eyeA,eyeB,jaw,blueFur=false,blink=1){
  const fur=blueFur?'#3acbba':red,dark=blueFur?'#255579':wine;
  local(c,x,y,turn);c.scale(scale,scale);
  local(c,0,jaw*6);
  path(c,'M-18 8 Q-12 23 0 22 Q19 22 18 8Z',dark,ink,1.55);
  path(c,'M-15 14 Q0 19 15 14 Q14 21 0 22 Q-14 21 -15 14Z',cream,dark,1);
  path(c,'M-10 20 L-8 27 L-5 24 L0 31 L4 24 L8 27 L10 19 Q0 22 -10 20Z',cream,dark,1.14);
  c.restore();
  path(c,'M-23 10 Q-33 -8 -20 -18 Q-13 -22 0 -18 Q16 -22 23 -15 Q31 -6 23 11 L0 15Z',
    shade(c,-20,34,cream,fur,dark),ink,1.85);
  for(const s of [-1,1]){
    local(c,s*14,-6);c.scale(s,1);
    path(c,'M-2 -8 Q7 -22 15 -14 Q19 -5 10 -2Z',fur,dark,1.5);
    path(c,'M2 -8 Q8 -17 12 -12 L8 -5Z',gold,null);
    oval(c,0,0,10,10.6,cream,ink,1.65);
    const amount=s<0?eyeA:eyeB;
    if(amount>.01){
      local(c,0,0);c.scale(amount,max(.12,blink)*amount);
      oval(c,-.3,.7,6.7,7.8,dark,ink,1);
      oval(c,-1,.5,4.9,5.6,'#252136');
      oval(c,-3,-2,2.4,2.8,'white');oval(c,2,3,1.35,1.3,gold);
      c.restore();
    }
    path(c,'M-10 -5 Q-14 -12 -8 -14 Q-6 -21 1 -18 Q8 -21 12 -14 Q16 -8 11 -6 Q0 -13 -10 -5Z',cream,dark,1.4);
    oval(c,7,9,5,4,fur,ink);oval(c,7.5,8.5,2.1,1.9,gold);
    c.restore();
  }
  path(c,'M-6 -16 L0 -27 L6 -16 L0 -9Z',gold,dark,1.5);
  oval(c,0,-16,3.1,3.1,red,dark,1.07);
  path(c,'M-20 9 Q-18 4 -12 5 Q-8 -2 0 3 Q8 -2 12 5 Q18 4 20 10 Q0 17 -20 9Z',cream,dark,1.5);
  oval(c,0,3,6.9,4.3,fur,ink,1.1);
  path(c,'M-15 13 L-12 17 L-9 13 M9 13 L12 17 L15 13',cream,ink,1);
  c.restore();
}
function brocade(c,x,y,a){
  local(c,x,y,a);
  oval(c,0,0,14,14,shade(c,-14,28,'#ffb450','#f6372c','#b62643'),wine,1.55);
  for(let j=0;j<6;j++){
    c.rotate(PI/3);
    path(c,'M0 0 Q-10 -7 0 -15 Q7 -11 0 0Z',j%2?'#ffbd33':'#f55137',wine,.9);
    line(c,0,-5,0,-10,cream,1);
  }
  oval(c,0,0,4.4,4.4,gold,wine,1.14);shine(c,-2,-2,3);c.restore();
}
const lure={
  name:'挥球引狮',duration:9.3,
  pose(t){
    const trace=u=>.81*sin(2.64*u+.27)+.19*sin(4.72*u);
    const wave=trace(t),tilt=wave*.86-.17,run=gate(t,.43,8.83,.64);
    const right=[35+3*wave,19+6*wave],x=right[0]+36*cos(tilt),y=right[1]+36*sin(tilt);
    const head=trace(t-.22),leap=max(0,-head-.29)**1.5*26;
    const follow=20+head*32;
    return {ground:true,hands:[[-29+10*head,22+7*head],right],shift:1.7*wave,sway:.042*wave,look:.64+.28*wave,
      nod:.6+.3*wave,smile:leap>8,
      stand(c){
        oval(c,follow,87,16-leap*.17,2.4,'#6135435f');
        local(c,follow,76-leap);c.scale(1.16,1.16);
        for(const s of [-1,1]){
          const step=2.6*s*sin(t*9.8)*run;
          box(c,s*7-5,2+step,10,5,2,gold,wine,1.14);
        }
        path(c,'M-12 4 Q-24 4 -23 -9 Q-18 -13 -8 -9 L8 -10 L12 5Z',red,wine,1.4);
        path(c,'M-20 -7 Q-15 -10 -14 -3 M-22 -4 Q-17 -7 -16 0',null,gold,1.1);
        lion(c,0,-12,.50,.21*head,1,1,.5+.5*sin(7.9*t),false,1-.94*gate(t%2.6,1.68,1.99,.13));
        c.restore();
      },
      back(c){
        const a=right[0]-23*cos(tilt),b=right[1]-23*sin(tilt);
        line(c,a,b,x,y,wine,4.8);line(c,a,b,x,y,'#ffe69b',2.45);
        oval(c,a,b,2.9,3,gold,wine,1.2);
        for(let j=0;j<3;j++)stream(c,x+j*3-4,y+9,t*6+j,trace(t-.18)*.55+(j-1)*.62);
        brocade(c,x,y,t*3.6+wave);
        if(leap>5)shine(c,x+8,y-9,leap*.34);
      }};
  }
};
function brush(c,x,y,X,Y){
  const a=Math.atan2(Y-y,X-x),d=Math.hypot(X-x,Y-y);
  local(c,x,y,a);
  line(c,-14,0,d-4,0,wine,4);line(c,-13,0,d-4,0,'#ffc46d',2);
  box(c,d-11,-2.1,5,4.2,1,'#3b3656',ink,1);
  local(c,d,0);
  path(c,'M-7 -2 Q-5 -4 0 0 Q-6 4 -7 2Z',red,wine,1.1);c.restore();
  c.restore();
}
const wakeLion={
  name:'醒狮点睛',duration:9.5,
  pose(t){
    const first=gate(t,1.24,3.22,.69),second=gate(t,3.86,5.82,.73),live=step(t,5.53,6.58);
    const x=2.4*live*sin(5.26*t),y=39-live*(3+3*sin(7*t));
    const a=step(t,1.86,2.13),b=step(t,4.52,4.85);
    const dip=gate(t,.17,1.36,.54)+gate(t,2.95,4.01,.48);
    const left=[-31+x,26-live*7];
    const target=point(point([33+6*dip,34+12*dip],[x-14,y-6],first),[x+14,y-6],second);
    // Work back from the ink and pupil targets. The brush never telescopes.
    const angle=-1.46-.25*dip+.78*first+.73*second+.085*sin(3.12*t)*(1-first-second)*(1-dip);
    const right=[target[0]+23*cos(angle),target[1]+23*sin(angle)];
    const blink=1-.94*gate((t-5.67)%1.84,.34,.6,.12);
    return {hands:[left,right],ground:true,look:.52+second*.25-first*1.28,nod:.65+.23*(first+second),
      shift:-1.8*first,sway:.03*second-.037*first,smile:live>.95&&sin(t*4)>.1,
      stand(c){
        path(c,'M-26 87 L-22 61 Q-18 49 0 51 Q18 49 22 61 L26 87Z',
          shade(c,61,25,'#da2530','#81243a'),wine,1.65);
        for(let j=-1;j<=1;j++)arc(c,j*14-8,69,j*14,80,j*14+8,69,gold,1.76);
        box(c,-30,81,60,6,2,gold,wine,1.36);
        box(c,36,52,5,33,1.5,wine,ink,1.2);
        box(c,29,83,19,4,1.8,gold,wine,1.2);
        path(c,'M28 46 Q30 64 49 51 L51 46Z',gold,wine,1.27);
        oval(c,39,46,11,3.8,cream,wine,1.14);
        oval(c,39,46,8,2.3,'#cf2032');
      },
      back(c){
        lion(c,x,y,1,.071*live*sin(4*t),a,b,live*(.5+.5*sin(7*t)),true,blink);
        brush(c,...right,...target);
      },
      front(c){
        const [X,Y]=target;
        if(dip>.81)oval(c,X,Y,2.1,2.52,'#ec3b37',wine,.73);
        if(a>0&&a<1)shine(c,-14,32,sin(a*PI)*7);
        if(b>0&&b<1)shine(c,14,32,sin(b*PI)*7);
        if(live>.02)glints(c,x,y,1.4*t,36,21,8,gold,live);
      }};
  }
};
// Two independent paper scrolls; the far spindle unrolls one beat later.
function blessing(c,x,y,progress,rot,right){
  local(c,x,y,rot);
  c.scale(1.15,1);
  const len=9+44*progress,w=10;
  path(c,'M0 -5 L-4 0 L0 5 L4 0Z',gold,wine,1.15);
  local(c,0,4);
  box(c,-w,0,w*2,len,1.4,shade(c,0,len,'#b4232b','#fc5141','#be182e'),wine,1.1);
  c.save();c.beginPath();c.rect(-w,1,2*w,len-1);c.clip();
  box(c,-w+2,2,2*w-4,50,.7,null,'#ffb54a',.8);
  for(const y of [6,48]){
    for(const s of [-1,1]){
      local(c,0,y);c.scale(s,1);
      path(c,'M0 0 H3 L5 -2 H7 M3 0 L5 2 H7',null,gold,.95);c.restore();
    }
    oval(c,0,y,1.5,1.5,cream);
  }
  // Hand-drawn gilding: 大吉 / 大利, visible only on exposed paper.
  const mark='M-5 15 L5 14 M0 10 Q1 20 -6 23 M0 15 L6 23 ';
  const tail=right?'M-5 31 L0 29 M-6 35 L1 34 M-3 31 L-3 42 M-3 35 L-6 40 M-3 35 L0 38 M2 32 L2 38 M5 29 V42 H3':
    'M-6 31 H6 M0 28 V35 M-4 35 H4 M-4 38 H4 V42 H-4Z';
  path(c,mark+tail,null,'#842336',2.7);path(c,mark+tail,null,'#ffdf78',1.85);
  c.restore();
  for(const h of [0,len]){
    box(c,-13,h-2,26,4,1.3,gold,wine,1.15);
    for(const s of [-1,1])oval(c,13*s,h,2.45,3.35,'#814136',wine,.95);
  }
  if(progress>.55){
    local(c,0,len+2,-rot*1.33);c.scale(1,(progress-.55)/.45);
    path(c,'M0 0 L-3 4 L0 7 L3 4Z',red,wine,1);oval(c,0,4,1.4,1.4,gold);c.restore();
  }
  c.restore();c.restore();
}
const lucky={
  name:'抖开贺联',duration:8.6,
  pose(t){
    const spread=step(t,.8,1.8),present=gate(t,4,7.95,.65);
    const hands=[],progress=[],angle=[];
    for(let i=0;i<2;i++){
      const s=i?1:-1,u=t-i*.61,shake=gate(u,1.41,2.31,.4)+gate(u,4,4.72,.36);
      hands.push([s*(16+17*spread+2.3*sin(3.87*t)),21-6*shake-7*present+2.45*sin(t*3.62+i)]);
      progress.push(step(u,1.7,2.65)*(1-step(u,7.1,8)));
      angle.push(s*.035+.13*sin(3.62*u)*shake+.085*present*sin(3.1*u));
    }
    return {hands,sway:.032*sin(t*3.15),shift:1.65*sin(t*3.15),nod:.37-.27*present,look:sin(3*t)*.65,smile:t>5.2&&t<6.77,
      back(c){
        for(let i=0;i<2;i++)blessing(c,...hands[i],progress[i],angle[i],i===1);
        for(let i=0;i<15;i++){
          const f=(t-2.16-i*.24)/1.88;
          if(f<0||f>1)continue;
          local(c,(i%2?1:-1)*(44+12*sin(i+f*6)),-8+94*f*f,7*f+i);
          c.globalAlpha*=sin(PI*f);
          box(c,-1.9,-3,3.8,6,.4,i%3?gold:red,wine,.6);
          c.restore();
        }
      }};
  }
};

// 芬妮 · 夕晖蜜约
function flower(c,x,y,z){
  local(c,x,y);c.scale(z,z);
  for(let i=0;i<5;i++){
    c.rotate(T/5);
    path(c,'M0 0 C-13 -5 -1 -19 5 -10 Q9 -3 0 0Z',
      shade(c,-13,12,'#fffaf4','#ffe4d2','#ffb136'),'#8b463d',1.05);
    line(c,0,-2,0,-6,gold,1.1);
  }
  oval(c,0,0,3.2,3,gold,'#bb6537',1);c.restore();
}
function straw(c,pull,bloom){
  oval(c,0,8,39,14.7,shade(c,-5,26,'#ffefaa','#f8c65c','#cb7b29'),'#814431',1.6);
  for(let j=0;j<4;j++){
    oval(c,0,8,36-2*j,12-j*1.3,null,'#a8623288',.82);
  }
  path(c,'M-25 6 C-24 -8 -22 -20 -5 -21 Q20 -25 23 -6 L25 7 Q0 19 -25 6Z',
    shade(c,-21,34,'#fff5b8','#f8bd54','#cf7536'),'#8a4b2e',1.6);
  for(let j=0;j<5;j++){
    arc(c,-19-j,-14+3.8*j,-4,-10+5.1*j,18+j,-15+3.8*j,'#bc763b90',.9);
  }
  path(c,'M-23 -2 Q0 7 23 -2 L25 7 Q0 18 -25 6Z',
    shade(c,-2,15,'#ff9261','#d93645'),wine,1.26);
  path(c,'M-23 1 Q0 10 23 1',null,'#fff7c2',1.07);
  for(const d of [-1,1]){
    local(c,0,7,d*.1);c.scale(d*(.08+.92*pull),.15+.85*bloom);
    path(c,'M0 0 C5 -5 15 -14 18 -7 Q21 6 0 0 Z',shade(c,-9,14,'#ff8a66','#db3947'),wine,1.16);
    path(c,'M0 0 L14 -5',null,'#a02c39',1.15);
    c.restore();
  }
  flower(c,-19,1,.72);
  oval(c,0,7,3.8,3.3,'#ff5e51',wine,1.2);
}
const sunhat={
  name:'系好沙滩帽',duration:9.2,
  pose(t){
    const cross=step(t,.85,2.14),pinch=sin(PI*cross);
    const pull=gate(t,2.15,4.42,.64),bow=step(t,3.41,5.02),free=step(t,4.92,5.98);
    // Once the bow is secure a sea breeze catches the brim. The hands
    // keep their grip in hat space as the ribbons trail and settle.
    const admire=gate(t,7.25,8.94,.72);
    const wind=u=>gate(u,5.56,7.82,.79)-1.56*gate(u,6.45,7.39,.42);
    const gust=wind(t),ripple=wind(t-.22);
    const tilt=.04*sin(2*t)-.39*gust+admire*.21*sin(3.24*t);
    const Y=23-8*gust*gust-8*admire+pinch*2,X=10*gust+admire*3*sin(3*t);
    const pos=(x,y)=>[X+cos(tilt)*x-sin(tilt)*y,Y+cos(tilt)*y+sin(tilt)*x];
    const hands=[],ends=[];
    for(const s of [-1,1]){
      const w=s*(15-11*pinch+17*pull),h=2+s*5*pinch-7*pull;
      hands.push(pos(mix(w,s*29,free),mix(h,6,free)));
      ends.push([mix(w,s*12+15*ripple,free),mix(h,21-6*ripple*ripple+2*sin(4*t+s),free)]);
    }
    return {hands,look:.54*sin(2*t)*(1-free)+.83*gust,nod:.83-.62*admire-.65*gust*gust,drop:1.77*pinch-1.6*gust,shift:admire*sin(3*t)+1.7*gust,sway:.037*admire*sin(3*t+.4)-.039*gust,
      smile:admire>.91&&sin(3*t)>.05,
      back(c){
        for(let j=0;j<3;j++){
          const u=(t-5.49-j*.27)/1.07;
          if(u<=0||u>=1)continue;
          local(c,-83+148*u,-2+j*14+4*cos(6*u),-.11);
          c.globalAlpha*=sin(u*PI);
          path(c,'M-17 0 H6 Q18 1 15 -6 C12 -12 5 -9 8 -5',null,'#3990ad',2.86);
          path(c,'M-17 0 H6 Q18 1 15 -6 C12 -12 5 -9 8 -5',null,ice,1.31);
          c.restore();
        }
        local(c,X,Y,tilt);straw(c,bow,bow);
        for(let i=0;i<2;i++){
          const [x,y]=ends[i],s=i?1:-1;
          const cx=x*.35+4*pinch*s-3*ripple,cy=9+6*(1-pull);
          arc(c,0,7,cx,cy,x,y,wine,5.25);arc(c,0,7,cx,cy,x,y,'#fa6552',3.42);
          if(free>.01){
            local(c,x,y,-.82*ripple);c.scale(s*free,free);
            path(c,'M2 -1 V5 L0 3 L-3 5 V-1Z','#fa6552',wine,.88);
            c.restore();
          }
        }
        oval(c,0,7,3.5,3.2,'#ff7460',wine);
        if(admire>.02)glints(c,0,0,t*1.2,42,18,6,gold,admire);
        c.restore();
      }};
  }
};
function volleyball(c,x,y,r,spin,squash){
  local(c,x,y,spin);c.scale(r*(1+squash*.08),r*(1-.11*squash));
  oval(c,0,0,1,1,cream);
  for(const hue of ['#30b9d3','#f96842','#ffca3e']){
    path(c,'M0 0 Q-.18 -.64 0 -1 Q.60 -.99 .89 -.43 Q.38 -.53 0 0Z',hue,'#743c3d',.065);
    path(c,'M.09 -.1 Q.65 -.74 .99 -.12',null,'#a37262',.041);
    c.rotate(T/3);
  }
  oval(c,0,0,1,1,null,'#65364a',.11);c.restore();
  oval(c,x-r*.28,y-r*.42,r*.27,r*.145,'#ffffffc2');
}
const volley={
  name:'沙排颠球',duration:9.65,
  pose(t){
    // Piecewise ballistic flights. A palm meets the ball at the
    // beginning and end of each flight, never at its apex.
    const contacts=[.79,1.98,3.13,4.15,5.08,5.94,6.77,8.18];
    const xs=[-36,36,-34,37,-36,35,-36,0],rise=[19,21,18,16,15,16,22];
    let i=0;
    while(i<contacts.length-2&&t>contacts[i+1])i++;
    const u=min(1,max(0,(t-contacts[i])/(contacts[i+1]-contacts[i])));
    const caught=step(t,7.68,8.18),v=4*u*(1-u);
    const X=mix(xs[i],xs[i+1],u),Y=9-rise[i]*v+caught*5;
    const hands=[],lifts=[];
    for(const s of [-1,1]){
      let push=0,draw=0,follow=0,reach=0;
      for(let j=s>0?1:0;j<7;j+=2){
        const d=t-contacts[j];
        push+=gate(d,-.13,.14,.12);
        draw+=gate(d,-.48,.02,.22);
        reach+=gate(d,-.39,.47,.24);
        follow+=gate(d,.02,.49,.21);
      }
      lifts.push(push);
      hands.push([s*mix(25+10*reach+6*follow,13,caught),mix(25+6*draw+2.4*push-12*follow,23,caught)]);
    }
    const hit=max(...lifts);
    return {hands,look:X/34,nod:.15+.54*(1-v),shift:1.95*X/34,sway:-X*.0012,drop:1.89*hit-.53*v,smile:caught>.96&&t<9.23,
      [caught>.65?'back':'front'](c){
        if(v>.02){
          c.save();c.globalAlpha*=v*.79;
          for(let j=0;j<2;j++){
            const a=max(0,u-.19-j*.075),b=max(0,u-.11-j*.05);
            line(c,mix(xs[i],xs[i+1],a),9-4*rise[i]*a*(1-a)+j*5,mix(xs[i],xs[i+1],b),9-4*rise[i]*b*(1-b)+j*5,j?gold:cream,1.96);
          }
          c.restore();
        }
        volleyball(c,X,Y,14.35,2.25*min(t,8.18)+.083*X,hit*(1-v));
        if(hit>.68&&v<.48){
          for(const s of [-1,1])line(c,X+s*13,Y+9,X+s*(18+3*v),Y+11+3*v,gold,1.8);
        }
      }};
  }
};
function turret(c,x,y,w,h){
  const rim='#895038';
  local(c,x,y);c.scale(w/22,h/34);
  path(c,'M-12 34 L-9 9 H9 L12 34Z',shade(c,5,30,'#d68a38','#ffda82','#dfa150'),rim,1.3);
  path(c,'M-11 8 V0 H-6 V4 H-2 V0 H2 V4 H6 V0 H11 V8 L8 12 H-8Z',
    shade(c,0,12,'#ffedb1','#f6b556'),rim,1.1);
  path(c,'M-2 22 V17 Q0 13 2 17 V22Z','#9f603c',rim,.8);
  path(c,'M5 14 L7 27 M-6 24 H-3 M-3 27 H3',null,'#ffebaf',1.1);
  c.restore();
}
function bucket(c,x,y,tilt){
  local(c,x,y,tilt);
  path(c,'M-10 -11 H10 L14 13 H-14 Z',shade(c,-11,24,'#7ef2ed','#32b8da','#2780c3'),'#30557b',1.5);
  oval(c,0,-11,10,2.5,'#77eceb','#30557b',1.2);
  box(c,-16,10,32,4,1.8,'#ffcf43','#844633',1.2);
  path(c,'M-12 -2 C-18 -24 18 -24 12 -2',null,'#814431',2);
  for(const s of [-1,1])oval(c,s*12,-2,2.2,2.2,gold,ink,1);
  path(c,'M-8 -6 L-9 6',null,'#cef8ff',1.6);
  c.restore();
}
const castle={
  name:'盖沙堡插旗',duration:9.8,
  pose(t){
    const tap=gate(t,.65,2.64,.43)*abs(sin(t*6.3)),lift=step(t,2.46,3.72),carry=step(t,3.32,4.55);
    const fly=step(t,4.45,5.62),plant=step(t,5.62,6.48),letGo=step(t,6.68,7.64);
    const bx=-16-17*carry,by=34-24*lift+2.4*carry+2*tap,tilt=-.43*carry;
    const mast=point([34,9],[8,-5],fly);
    mast[1]+=17*plant;
    const hands=[[bx-11*cos(tilt),by-5-6*tap],point([mast[0],mast[1]+19],[35,27],letGo)];
    return {hands,ground:true,look:-.5+.9*fly,nod:.8-.46*letGo,drop:tap*1.85+plant*(1-letGo),smile:letGo>.9&&t<9,
      stand(c){
        // This outfit has a lower shoulder line. The sand bed reaches
        // y=97, the soles in cfenny2's shoulder-relative coordinates.
        oval(c,0,87,48,9.6,shade(c,78,18,'#fcd680','#d8943e'),'#804227',1.15);
        for(let j=0;j<15;j++)oval(c,-35+j*5,91+1.5*sin(j*2),1,.77,j%3?cream:'#af653a');
        turret(c,25,49,20,31);
        turret(c,-16,33,23,45);
        turret(c,7,39,22,39);
        path(c,'M-27 79 L-24 56 L-17 56 L-17 61 H-11 V56 H-5 V61 H2 V56 H8 V61 H15 V56 H22 L27 80Z',
          shade(c,56,24,'#ffe8a7','#e49445'),'#905134',1.4);
        path(c,'M-7 79 V71 Q0 59 7 71 V79Z','#a96639','#774332',1.3);
        path(c,'M-47 86 Q-42 73 -28 76 Q-17 72 -3 78 Q8 76 16 77 Q38 69 48 86 Q18 90 -47 86Z',
          shade(c,74,13,'#ffe591','#d79852'),'#994a27',1.2);
        for(let j=0;j<20;j++)oval(c,-37+j*4,80+2.9*sin(j*1.4),.92,.71,j%2?cream:'#af653a');
        local(c,22,83,-.45);
        path(c,'M0 -8 L3 -2 L8 -2 L4 1 L5 6 L0 4 L-5 6 L-4 0 L-8 -3 L-2 -3Z','#fa6d45','#924235',1);
        c.restore();flakes(c,-12,43,(t-2.68)/.9,'#f5be68');
      },
      back(c){
        bucket(c,bx,by,tilt);
        local(c,...mast);
        line(c,0,0,0,32,'#64333a',2.8);line(c,-.3,0,-.3,31,'#ffe3ad',1.18);
        oval(c,0,0,2.3,2.3,gold,wine,1);
        const ripple=sin(t*5)*2;
        local(c,0,1);c.scale(.56+.44*fly,1);
        path(c,'M0 0 Q9 -4 22 '+(2+ripple)+' L18 7 L22 '+(13+ripple)+' Q10 8 0 12Z','#fa4c39',wine,1.3);
        oval(c,7,5.4,3.2,3.2,gold);c.restore();c.restore();
        if(letGo>.02)glints(c,6,44,t*1.11,34,17,6,cream,letGo);
      }};
  }
};
function shell(c,x,y,r){
  local(c,x,y,r);
  path(c,'M-13 6 L-28 1 L-19 -3 L-22 -8 L-12 -8 Q-9 -19 3 -15 Q10 -16 13 -8 Q25 -7 21 2 Q21 16 7 16 Q-8 20 -13 6Z',
    shade(c,-16,32,'#ffe5ae','#ffb084','#ee7681'),'#874436',1.58);
  path(c,'M-17 -3 Q-12 -2 -13 6 M-11 -9 Q-6 -4 -7 9 M-6 -14 Q-2 -3 -6 10',null,'#a55447',1.28);
  path(c,'M1 10 C14 18 24 4 16 -4 Q10 -7 8 -12 Q-3 -13 -5 -4 Q-8 6 1 10Z','#ffdfbb','#98414d',1.38);
  path(c,'M14 9 Q21 -3 7 -5 Q2 -8 -1 -4 Q-3 3 5 7Z',shade(c,-6,16,'#9c3c64','#fb6b7b','#ffc39c'),'#9d3f4d',1.21);
  path(c,'M-8 -7 Q-1 -19 8 -11 M-2 8 Q4 17 16 12',null,cream,2);
  for(let i=0;i<4;i++)oval(c,-8+i*4,11+3*sin(i*.83),1.15,1.2,cream);
  c.restore();
}
const sea={
  name:'贝壳听潮',duration:9.65,
  pose(t){
    const listen=gate(t,1.9,6.8,1.19),offer=gate(t,6.57,9.34,.89),polish=gate(t,.23,1.89,.34);
    const X=3+41*listen-5*offer,Y=20-37*listen-5*offer+1.3*sin(t*2.2);
    const right=[X+22-26*listen,Y+6+7*listen];
    const left=point([X-16+5*polish*sin(9*t),Y+6+polish*3*cos(9*t)],[-24,27],listen);
    // The right elbow stays below the shell as the wrist reaches the ear.
    return {hands:[left,right],outer:[false,true],look:.86*listen-.34*offer,nod:.71-.59*listen-.48*offer,
      shift:1.66*listen,drop:1.37*listen,sway:.045*listen-.02*offer,smile:listen>.98&&sin(3.48*t)>.03||offer>.84,
      back(c){
        shell(c,X,Y,-.07-1.14*listen+.22*offer);
        if(listen>.01){
          local(c,50,-25);c.globalAlpha*=listen;
          for(let j=0;j<3;j++){
            const u=(t*.78+j/3)%1;
            local(c,9+21*u,9-17*u);c.globalAlpha*=sin(PI*u);
            c.rotate(-.36+.17*sin(t*4+j));
            if(j===0){
              path(c,'M-6 0 Q0 -6 6 0 Q0 6 -6 0 L-10 4 L-10 -4Z','#ffbe46','#86403f',1.1);
              oval(c,3,-.2,1,1,ink);
            }else{
              oval(c,0,0,3.4,3.4,'#8ef8fff0','#326a9b',1);
              oval(c,-1,-1,1.25,1.25,'white');
            }
            c.restore();
          }
          c.restore();
        }
      },
      front(c){
        if(listen<.35)return;
        local(c,47,2);c.globalAlpha*=step(listen,.35,.98)*.91;
        for(let i=0;i<2;i++){
          local(c,2+sin(t*3+i)*4,8*i);
          path(c,'M0 4 C7 8 10 -11 20 -4 Q14 -2 15 3 Q21 7 32 2 Q20 15 0 4Z',i?'#5cbfe4':'#8befe9','#356989',1.1);
          path(c,'M6 3 Q16 -7 18 -4',null,'white',1.41);
          c.restore();
        }
        c.restore();
      }};
  }
};

// 苔丝 · 秘密约会
const plum='#573459';
function silk(c,x,y,X,Y,bend,turn,hue){
  c.beginPath();c.moveTo(x,y);
  c.bezierCurveTo(x+turn,y+bend,X-turn,Y+bend,X,Y);
  for(const [colour,w] of [[plum,10.3],[hue,8],['#fff0ef86',1.74]]){
    c.strokeStyle=colour;c.lineWidth=w;c.stroke();
  }
}
const scarves={
  name:'拉出彩绸',duration:9.4,
  pose(t){
    const draw=step(t,.66,2.02),regrip=gate(t,2.25,3.67,.53);
    const pull=step(t,3.06,4.34),again=gate(t,4.66,6.04,.55),third=step(t,5.4,6.88);
    const finish=step(t,6.71,7.83),twirl=sin(t*3.8);
    const open=draw*(1-regrip)*(1-again);
    const left=[-16-open*12-8*finish,23-7*finish+4.6*twirl];
    const right=[-1+35*open+6*finish,22-open*10+5*sin(t*3.8+2.22)];
    const links=[draw,pull,third],colors=['#ec4070','#f4b447','#40cbce'];
    const show=draw+pull+third,tails=[step(t,2.35,3.34),step(t,4.7,5.65),finish];
    return {hands:[left,right],look:.78*open-.43,sway:.031*sin(t*3),shift:1.7*open,drop:1.2*(1-open),nod:.45+.33*(1-open),smile:finish>.85&&t<8.85,
      back(c){
        // One end stays hidden in the closed fist. At each re-grip,
        // the previous strip spills over the other side of the wrist.
        const [x,y]=left,[X,Y]=right;
        for(let j=0;j<3;j++){
          const amt=links[j]*tails[j];
          if(amt<.015)continue;
          const tipX=X+amt*(sin(3.4*t-j*.81)*17-13*j),tipY=Y+amt*(43+9*j);
          silk(c,X,Y,tipX,tipY,12*amt,38*amt*sin(t*4+j),colors[j]);
          local(c,tipX,tipY,.35*cos(t*4+j));
          path(c,'M-4 -2 L-4 6 L0 3 L4 6 V-2Z',colors[j],plum,.93);c.restore();
        }
        const count=max(1,show);
        for(let i=0;i<3;i++){
          if(links[i]<.01)continue;
          const p=show<1?1:min(1,(i+links[i])/count),q=i/count;
          const sag=(sin(t*4.4+1.3)*8+21-10*finish)*draw;
          const curve=a=>[mix(x,X,a),mix(y,Y,a)+sin(PI*a)*sag];
          const from=curve(q),to=curve(p);
          silk(c,...from,...to,(1.12/count)*sag/2,2.5,colors[i]);
          if(i)oval(c,...from,2,3.1,gold,plum,1);
        }
        if(finish>.01)glints(c,0,22,t*1.65,37,19,8,'#ffe385',finish);
        for(let j=0;j<3;j++){
          const snap=links[j];
          if(snap>.1&&snap<.99)sparks(c,X-8,Y+2,snap,16);
        }
      }};
  }
};
function lily(c,x,y,k,sway){
  local(c,x,y,sway);
  for(let i=0;i<6;i++){
    const d=i<3?0:1;
    const a=(i%3-1)*T/3+d*PI/3;
    local(c,0,0,a*k-.12);
    c.scale(.14+.86*k,.60+.4*k);
    path(c,'M0 2 C-4 -2 -12 -10 -2 -17 Q2 -19 3 -23 Q5 -18 6 -14 Q12 -4 0 2Z',
      shade(c,-21,21,'#fff','#fff5f0',d?'#ffaea9':'#f3db94'),'#8a4d57',1.16);
    path(c,'M0 0 Q-2 -12 3 -19 Q0 -8 0 0Z','#eca28b',null);
    if(k>.4){
      oval(c,-2,-7,1,.66,'#dd8254');oval(c,3,-10,.88,.55,'#da7958');
    }
    c.restore();
  }
  if(k>.21){
    local(c,0,0);c.scale(k,k);
    oval(c,0,0,4.2,4,gold);
    for(let i=-1;i<=1;i++){
      line(c,0,0,i*5,-8+abs(i*1.84),'#985328',1.13);
      oval(c,i*5,-8+abs(i*1.84),1.42,1.23,'#f7a520',wine,.75);
    }
    c.restore();
  }
  c.restore();
}
const bouquet={
  name:'指尖变百合',duration:8.9,
  pose(t){
    const tap=gate(t,.74,1.89,.47)+gate(t,2.4,3.57,.46)+gate(t,4.2,5.3,.43);
    const grow=step(t,1.18,2.71),leaf=step(t,2.83,4.18),bloom=step(t,4.59,6.20);
    const give=gate(t,6.29,8.67,.73),clock=.16*sin(2.5*t);
    const left=[-15+13*give,27+2*tap-2*give];
    const x=left[0]+2.1*sin(2*t),y=left[1]-3-14*grow;
    const reach=.13+.39*grow,angle=mix(.47+.11*sin(4*t)+1.46*give,reach,tap);
    const right=point([35-3*give,15+10*give+1.1*sin(2.2*t)],[x+28*cos(reach),y+28*sin(reach)],tap);
    const tip=[right[0]-28*cos(angle),right[1]-28*sin(angle)];
    return {hands:[left,right],look:-.39+.73*(1-tap)*(1-grow),sway:.02*sin(2.5*t)-.013*tap,drop:1.84*tap,nod:.67-.42*give,smile:t>6.65&&t<7.85,
      back(c){
        const [a,b]=left;
        line(c,a-1,b+13,x,y,'#2f5547',3.9);line(c,a-1,b+13,x,y,'#91ce62',1.94);
        if(leaf>.01){
          for(const s of [-1,1]){
            local(c,a,b+4,clock);c.scale(s*leaf,leaf);
            path(c,'M0 0 Q16 2 20 -18 Q3 -14 0 0 Z',
              shade(c,-18,18,'#c9eb7d','#43af88'),'#335362',1.1);
            path(c,'M0 0 Q5 -4 15 -12',null,'#ebffae',1);
            c.restore();
          }
        }
        if(grow>.01){
          local(c,x,y);c.scale(.31+.74*grow,.31+.74*grow);
          lily(c,0,0,bloom,clock);c.restore();
        }
        local(c,...right,angle+PI);
        box(c,-10,-1.84,38,3.68,1,'#38284e',ink,.8);
        box(c,22,-2.13,7,4.26,1,cream,plum,.85);
        box(c,-10,-1.8,5,3.6,.8,gold,plum,.82);c.restore();
      },
      front(c){
        if(tap>.35)shine(c,...tip,6*tap,'#ffeda4');
        if(bloom>.01)glints(c,x,y,t*1.42,27,20,7,'#ffdd82',bloom);
      }};
  }
};
function sweet(c,x,y,berry,rot){
  local(c,x,y,rot);
  const hue=berry?'#f85c8d':'#ffb32e';
  for(const s of [-1,1]){
    local(c,0,0);c.scale(s,1);
    path(c,'M3 0 L9 -4 L8 0 L9 4Z',hue,plum,1);c.restore();
  }
  oval(c,0,0,5.45,5.45,hue,plum,1.13);
  path(c,'M-3 -4 Q-4 1 2 5 M1 -5 Q1 0 5 1',null,cream,1.6);
  c.restore();
}
function cloche(c,x,y,r){
  local(c,x,y,r);
  path(c,'M-20 21 Q-18 6 0 3 Q18 6 20 21Z',shade(c,2,19,'#f8daff','#ad6cd4','#60326c'),plum,1.67);
  path(c,'M-17 19 Q-14 11 -7 10 L-11 18Z','#f7dfff',null);
  path(c,'M-5 11 L0 6 L5 11 L0 16Z',gold,plum,.96);
  box(c,-22,19,44,4,1.65,gold,plum,1.25);
  box(c,-5,0,10,5,2,gold,plum,1.15);
  oval(c,0,-1,4.6,4.2,'#f882ae',plum,1.2);c.restore();
}
const sweets={
  name:'传送两颗糖',duration:9.6,
  pose(t){
    const peek=1-step(t,1.15,2.07)+gate(t,3.46,5.24,.56)+step(t,6.87,7.68);
    const a=step(t,2.33,3.23),b=step(t,5.51,6.62);
    const hop=gate(t,7.85,8.96,.46);
    const hands=[[-23-16*peek,30-21*peek],[23+16*peek,30-20*peek]];
    return {hands,ground:true,nod:.9-.38*peek,look:sin(2*t)*.69,
      shift:1.54*sin(t*2),drop:1.5*(1-peek),sway:.014*sin(t*3),smile:hop>.34,
      stand(c){
        stand(c,53,49,plum,'#d78ab3',plum,89);
        path(c,'M-48 54 Q-38 74 -24 61 Q0 79 24 61 Q40 74 48 54Z',
          shade(c,54,18,'#a63d77','#513366'),plum,1.4);
        path(c,'M-46 55 Q-38 69 -24 58 Q0 74 24 58 Q40 70 46 55',null,gold,1.25);
        for(const s of [-1,1]){
          oval(c,23*s,52,21.8,3.05,'#f7e7ff',plum,1);
          oval(c,23*s,62,2.5,3.6,gold,plum,1);
        }
        if(a===0||a===1)sweet(c,a?14:-14,46-8*hop,true,.15+hop*.67);
        if(b===0||b===1)sweet(c,b?32:-32,46-5*hop,false,-.18-hop*.61);
      },
      back(c){
        for(let i=0;i<2;i++)cloche(c,...hands[i],(i?1:-1)*peek*.27);
      },
      front(c){
        for(let i=0;i<2;i++){
          const u=i?b:a;
          if(u===0||u===1)continue;
          const x=mix(-23,23,u),y=42-34*sin(PI*u);
          c.save();c.globalAlpha*=sin(PI*u);
          arc(c,-23,42,0,-22,23,42,'#fff4b3',2.15);
          for(let j=0;j<7;j++){
            const v=max(0,u-j*.048);
            shine(c,mix(-23,23,v),42-34*sin(PI*v),3.1-j*.3,j%2?cream:'#ffa8e6');
          }
          sweet(c,x,y,!i,T*u);c.restore();
        }
        if(hop>.02)glints(c,23,43,t,20,13,7,cream,hop);
      }};
  }
};
function dancer(c,x,y,phase,lift){
  local(c,x,y);c.scale(lift,lift);
  const side=cos(phase);
  line(c,0,0,-.6,-10,cream,2.48);
  line(c,-.6,-10,9*side,-6,cream,1.94);line(c,9*side,-6,13*side,-13,cream,1.85);
  arc(c,0,-15,-8*side,-14,-10*side,-20,cream,1.85);
  arc(c,0,-15,11*side,-18,5*side,-25,cream,1.85);
  path(c,'M-3 -16 L3 -16 L2 -11 L10 -8 Q0 -4 -10 -8 L-2 -11Z',
    shade(c,-16,10,'#fff7c5','#ee76bf'),wine,.83);
  arc(c,-9,-8,0,-5,9,-8,cream,1.11);
  oval(c,0,-19.1,3.94,4.22,'#ffe1a5',plum,1.1);
  path(c,'M-4 -19 Q-4 -25 1 -24 Q5 -23 4 -18 Q1 -20 0 -21Z','#864151',plum,.86);
  oval(c,1,-24,2.3,2.1,gold,plum,.86);
  c.restore();
}
const musicBox={
  name:'旋开八音盒',duration:9.5,
  pose(t){
    const open=gate(t,.74,9.1,1.13),crank=gate(t,1.76,7.84,.63);
    // Four turns of the handle drive three turns of the miniature.
    const a=4*T*step(t,2.39,7.21),phase=.75*a;
    const y=25.5+1.1*sin(t*2);
    const x=30+6*cos(a),Y=y+7.2*sin(a);
    const palm=point([12-6*open,20-10*open],[x,Y],crank);
    return {hands:[[-20,y+4],palm],nod:.7+.12*sin(t),look:.58*(1-crank)+.3*cos(phase),sway:.031*sin(t*2.32),shift:sin(t*2.32),smile:t>5.6&&t<6.9,
      back(c){
        local(c,-2,y);
        // The hinged lid opens before the miniature rises from its socket.
        local(c,0,-8);
        const h=mix(-12,29,open);
        if(h>0){
          box(c,-22,-h,44,h+3,4.2,shade(c,-h,h,'#efaab3','#b33e70'),plum,1.5);
          oval(c,0,-h*.46,18,max(1,h*.44),'#42225e',gold,1.25);
          for(let j=0;j<9;j++)shine(c,15*cos(j*2.4),-h*(.47+.32*sin(j*2.4)),1.71,cream);
        }
        c.restore();
        box(c,-21,-5,42,16,3.4,shade(c,-5,16,'#df7c99','#972852','#4e2947'),plum,1.55);
        oval(c,0,-5,21,6.1,'#59344b',gold,1.5);
        oval(c,0,-5,12,3.3,'#ecad75',plum,1.2);
        line(c,0,-5,10.5*cos(phase),-5+2.9*sin(phase),cream,1.48);
        if(open>.5){
          dancer(c,4*sin(phase),-5+cos(phase)*1.1,phase,step(open,.5,.94)*(1.07+.09*cos(phase)));
        }else{
          box(c,-21,-10,42,max(2,13-22*open),2.4,shade(c,-10,12,'#fec5d4','#d35489'),plum,1.3);
          if(open<.35)oval(c,0,-4,7,2.6,gold,plum,1);
        }
        box(c,-20,5,40,2,.8,gold,plum,.6);
        path(c,'M0 2 L5 5 L0 10 L-5 5Z',cream,plum,1.05);
        line(c,20,1,27,1,gold,3.1);
        line(c,27,1,x+2,Y-y,plum,3);line(c,27,1,x+2,Y-y,gold,1.55);
        oval(c,x+2,Y-y,3.65,3.65,'#df5b7b',plum,1.1);
        if(crank>.02)glints(c,0,-16,t*.9,18,13,6,gold,crank);
        c.restore();
      }};
  }
};

export const gearOutfits={
  clyfe2:[laces,sculpture,pin,chimes],
  cfenny:[drum,lure,wakeLion,lucky],
  cfenny2:[sunhat,volley,castle,sea],
  ctess:[scarves,bouquet,sweets,musicBox]
};
