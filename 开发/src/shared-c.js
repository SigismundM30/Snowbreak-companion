import {PI,sin,cos,min,max,abs,floor,T,mix,smooth,gate,ink,cream,gold,paint,path,oval,box,line,local,shade,shine,steam} from './prop-art.js';
import {tint,tempo} from './acting.js';
const navy='#203554',ocean='#3686bf',snow='#e7f9ff',sky='#69e3fb',amber='#ffb65b',rose='#ed7394';
const at=(x,y,r)=>(a,b)=>[x+a*cos(r)-b*sin(r),y+a*sin(r)+b*cos(r)];
const rotate=(c,x,y,r,s=1)=>{local(c,x,y,r);c.scale(s,s)};
const lenses=(c,x,y,d,glass=sky)=>{
  oval(c,x,y,d,d,navy,'#55799d',1.2);
  oval(c,x,y,d*.72,d*.72,glass);
  oval(c,x-d*.22,y-d*.26,d*.26,d*.19,snow);
};
function ticks(c,x,y,r,n,tone){
  local(c,x,y);
  for(let i=0;i<n;i++){
    line(c,0,-r,0,-r+(i%3?1.4:2.9),tone,1.14);c.rotate(T/n);
  }
  c.restore();
}
function burst(c,x,y,k,color=gold){
  if(k<=.02)return;
  local(c,x,y);c.globalAlpha*=sin(k*PI);
  for(let j=0;j<7;j++){
    const u=T*j/7+.21,r=(15+j%3*4)*(.6+.8*k);
    shine(c,r*cos(u),r*sin(u),4-j%2,color);
  }
  c.restore();
}
function pulse(c,x,y,r,q,color){
  c.save();c.globalAlpha*=(1-q);oval(c,x,y,r*q,r*q,null,color,1.6);c.restore();
}
// A small visual response sits beside the hair, above the object being used.
function response(c,key,k,x=70,y=-87,color=ocean){
  if(!key||k<.008)return;
  rotate(c,x,y+.55*(1-k),-.075,k*(1+.12*sin(k*PI)));c.globalAlpha*=k;
  path(c,'M-13 8L-20 17L-7 13C14 23 26 0 13 -13C-2 -26 -25 -10 -13 8Z','#f7fdff',navy,1.8);
  if(key==='?'){
    path(c,'M-6 -6C-6 -14 10 -14 6 -4Q5 -2 0 1V3',null,'#b16c18',4.3);oval(c,0,9,2.24,2.24,'#b16c18');
  }else if(key==='ok')path(c,'M-8 0L-2 6L9 -7',null,'#2cb993',4);
  else if(key==='heart')path(c,'M0 9C-23 -5 -6 -16 0 -7C8 -16 22 -3 0 9Z',rose,'#be4463',1.25);
  else if(key==='z')path(c,'M-6 -6H6L-6 7H6',null,'#6879ab',3);
  else if(key==='note'){
    path(c,'M-2 5V-9L6 -7V-3L-2 -5',color,navy,1.6);oval(c,-5,5,4,3,color,navy,1.2);
  }else if(key==='idea'){
    oval(c,0,-4,7.3,7.3,'#ffd457','#9e6924',1.4);box(c,-3,3,6,6,1,navy,navy);
    for(const side of [-1,1])line(c,side*8,-9,side*10,-11,amber,1.8);
  }else if(key==='save'){
    box(c,-8,-9,16,17,2,color,navy,1.1);box(c,-5,-9,8,7,1,snow,navy,1);box(c,-5,1,10,7,1,snow,navy,1);
  }else if(key==='paw'){
    oval(c,0,4,6,4.6,color,navy,1);for(let i=-1;i<2;i++)oval(c,i*6,-4+2*abs(i),2.4,3.3,color,navy,.95);
  }else shine(c,0,0,12,color);
  c.restore();
}
const phones={
  晴:['duty','save'],妮塔:['city','ok'],薇蒂雅:['fashion','star'],克罗瑞纳:['beat','note'],胧嫣:['read','heart'],
  里芙:['duty','ok'],芬妮:['fashion','heart'],辰星:['read',''],凯茜娅:['beat','note'],
  茉莉安:['code','ok'],安卡希雅:['guide','save'],米娅:['city','star'],肴:['alarm','z'],
  苔丝:['vanish','star'],瑟瑞斯:['calendar','save'],伊切尔:['upside','?'],恩雅:['cats','paw'],
  芙提雅:['graph','idea'],琴诺:['draft','heart'],猫汐尔:['track','paw'],卜卜:['stars','star'],奈莉德:['sonar','ok']
};
function phoneScreen(c,story,t,scroll,k,color){
  c.save();c.beginPath();c.roundRect(-11,-19,22,38,3);c.clip();
  box(c,-12,-20,24,40,1,shade(c,-20,40,'#102440',color),'#1b3b6d');
  if(story==='guide'){
    // An archived walkthrough, viewed sideways. The yellow bookmark
    // advances from one annotated panel to the next without a game pad.
    c.rotate(PI*.5);
    const card=smooth((t-3.96)/.72)+smooth((t-5.6)/.74);
    box(c,-16,-8,31,16,1.5,'#edfafc',navy,.72);
    box(c,-14,-6,10,10,1,navy,null);
    for(let i=0;i<3;i++)line(c,-1,-5+i*4,11-2*(i%2),-5+i*4,navy,1);
    path(c,'M-12 2L-9 -3L-6 2Z',amber,sky,.88);
    line(c,0,-5+4*card,11,-5+4*card,gold,1.9);
    path(c,'M9 -8H13V0L11 -2L9 0Z',rose,navy,.44);
  }else if(story==='calendar'){
    box(c,-9,-11,18,22,2,cream,navy,1);
    box(c,-9,-12,18,5,1.5,rose,navy,.78);
    for(let j=0;j<9;j++)oval(c,-5+(j%3)*5,-3+5*floor(j/3),.97,.97,navy);
    oval(c,5,-3+5*smooth((t-3.3)/.75),2.4,2.4,null,rose,1);
    shine(c,-5,13,2.5*gate(t,4.35,8.1,.66),gold);
  }else if(story==='stars'){
    local(c,0,0,.15*t);
    const points=[[-8,5],[-4,-5],[0,-3],[3,-9],[7,-2],[6,6]];
    for(const [i,[a,b]] of points.entries()){
      if(i){const q=points[i-1],u=smooth((t-1.91-.67*i)/.63);line(c,...q,mix(q[0],a,u),mix(q[1],b,u),sky,.88)}
      shine(c,a,b,1.96+.56*sin(t*2+i),i===4?gold:cream);
    }
    c.restore();
  }else if(story==='city'){
    for(let j=0;j<7;j++){
      const d=sin(j*4+t*.2)*4;
      box(c,-12+4*j,d,3.8,20,.3,navy,null);
      for(let b=0;b<3;b++)oval(c,-10+4*j,d+3+3.1*b,.46,.67,cream);
    }
    shine(c,3,-10,3.8,cream);
  }else if(story==='beat'||story==='graph'){
    for(let j=0;j<7;j++){
      const n=2+abs(8*sin(t*(story==='beat'?7:3)+j));
      line(c,-8+j*2.7,6,-8+j*2.7,6-n,color===sky?gold:sky,1.65);
    }
    line(c,-9,-11,3+4*sin(t),-11,snow,1);
  }else if(story==='fashion'){
    // Compare two dress colours and favourite one. No selfie pose.
    const chosen=gate(t,3.52,7.8,.51);
    path(c,'M-7 -10L-3 -13Q0 -9 3 -13L7 -10L5 -6H3L8 6Q0 9 -8 6L-3 -6H-5Z',chosen>.54?rose:gold,cream,1);
    if(chosen>.1){local(c,3,12,0);c.globalAlpha*=chosen;path(c,'M0 3C-11 -4 -1 -7 0 -3 C2 -7 10 -4 0 3Z','#fd5275',cream,.8);c.restore()}
  }else if(story==='cats'||story==='track'){
    for(const sx of [-1,1])path(c,'M'+(sx*8)+' -4V-11L'+(sx*2)+' -6Z',cream,navy,.9);
    oval(c,0,0,8,7.3,cream,navy,1);
    for(const s of [-1,1])oval(c,s*4,0,1.1,1.45,navy);
    if(story==='track')oval(c,7*sin(4*t),9+sin(5*t),1.7,1.7,rose);
  }else if(story==='alarm'){
    path(c,'M-8 5Q-5 1 -5 -5C-5 -13 5 -13 5 -5Q5 1 8 5Z',gold,navy,1.5);
    oval(c,0,7,1.9,1.9,cream);const quiet=smooth((t-3.4)/.55);
    line(c,-7,9,-7+14*quiet,9-20*quiet,rose,2.9);
  }else if(story==='sonar'){
    oval(c,0,0,9,9,navy,cream,1);ticks(c,0,0,8,12,cream);
    const u=t*2;
    line(c,0,0,7*cos(u),7*sin(u),gold,1.4);line(c,0,0,-5.2,1.3,sky,1.5);
    if(story==='sonar')pulse(c,1,-1,9,t%1,sky);
  }else{
    c.translate(0,-(scroll%9));
    for(let j=0;j<6;j++){
      const x=j%2?1:-1,y=-14+9*j;
      box(c,-8.3+x,y,16.6,6,1.8,j%2?'#e8f3ff':'#caecfc',null);
      if(story==='code')for(let i=0;i<5;i++)oval(c,x-5+2.5*i,y+3,.84,1.2,navy);
      else line(c,x-5.5,y+3,x+(story==='draft'?-4+8*k:4),y+3,navy,1);
    }
  }
  c.restore();
}
const phone={key:'phone',name:'刷手机',duration:9.6,pose(t,k,role){
  const [story,sign]=phones[role],color=tint(role);
  const hold=gate(t,3.26,7.78,1.03),end=gate(t,6.03,8.53,.48);
  const swipeRate=story==='read'?.65:story==='guide'?1.68:story==='track'?1.37:.95;
  const phase=(t*swipeRate)%1,u=smooth((phase-.23)/.42);
  const finger=sin(PI*smooth((phase-.03)/.89));
  const swipe=sin(phase*T),tap=sin(9*t);
  let x=-2,y=19+sin(t*2.61),r=.046*sin(t*1.9),bb=0,look=.18*swipe,nod=.74,smile=false;
  switch(story){
   case 'upside':r=PI*hold+.075*sin(t*3)*end;look=sin(t*5)*.49*hold;y-=4*hold;break;
   case 'guide':r=-PI*.5*hold;x+=1.3*hold*sin(2*t);y-=3*hold;look=.51*hold*sin(t*2);bb=hold*.36;break;
   case 'read':r*=.33;y-=2;look=.36*cos(t*swipeRate*PI);break;
   case 'beat':r+=.12*hold*sin(6*t);nod+=.2*cos(t*6);break;
   case 'fashion':r+=.145*hold;x+=5*hold;y-=3*hold;smile=end>.82;break;
   case 'alarm':r-=.21*hold;y+=6*hold;nod=.91;break;
   case 'sonar':x+=4*hold*cos(t*2);look=cos(t*2)*.44;break;
   case 'city':r+=.2*hold;x-=7*hold;y-=6*hold;break;
   case 'vanish':y+=5*hold;x+=4*sin(t)*hold;break;
   case 'draft':y-=8*hold;x-=4*hold;look=end*.77;break;
   case 'calendar':y-=7*hold;x-=3*hold;nod-=.51*hold;break;
   case 'cats':y-=5*hold;r-=.12*hold;smile=hold>.85;break;
   case 'track':look=sin(4*t)*.72;break;
   case 'graph':r-=.32*hold;look=-.55*hold;break;
   case 'stars':x+=3.4*sin(2*t)*hold;r+=.22*hold*sin(2.3*t);look=.5*cos(2*t);break;
   case 'duty':nod=.88-.57*end;x+=4*end;break;
   case 'code':y-=3*hold;r+=.14*hold;break;
  }
  // Slide along the supporting edges while turning. The hands stay on
  // their own sides, and keep an opposed grip even when upside down.
  const sideways=sin(r)**2,edge=12+8*sideways;
  const both=story==='upside'||story==='guide'?gate(t,2.62,8.58,.55):0;
  const scroll=(floor(t*swipeRate)+u)*9;
  const swipeX=story==='track'?10+4*sin(4*t):14-5* finger;
  const a=[x-edge,y+4-3*sideways+bb*sin(13*t)];
  const b=[x+mix(swipeX,edge,both),y+mix(5+6*swipe,2*bb*tap,both)];
  return {hands:[a,b],nod,look,smile,shift:x*.18,sway:story==='upside'?-.106*hold:.019*sin(t*1.93),
    back(c){
      local(c,x,y,r);
      box(c,-13,-22,26,44,4.6,'#264660','#162039',1.6);
      box(c,-12.5,-21.2,25,42,4.1,'#5683a8',sky,.67);
      phoneScreen(c,story,t,scroll,finger,color);
      box(c,-4,-19,8,2.5,1.1,'#122238',null);
      line(c,-4,17,4,17,cream,1.2);
      if(story==='vanish')shine(c,0,0,11*gate(t,3.6,5.21,.41));
      c.restore();
    },
    front(c){
      if(story==='vanish')burst(c,x,y-21,smooth((t-4.55)/1.15),sky);
      const q=story==='upside'?gate(t,4.47,6.99,.38):gate(t,5.26,7.92,.36);
      response(c,sign,q,71,-92-2*sin(t*3),color);
    }
  };
}};
const musicPlayer={key:'musicPlayer',name:'听随身音乐',duration:9.5,pose(t,k,role){
  const rocker=role==='凯茜娅',sleep=role==='肴',game=role==='安卡希雅';
  const singer=['米娅','卜卜','芬妮','伊切尔'].includes(role);
  const soft=['恩雅','茉莉安','琴诺','辰星'].includes(role);
  const color=tint(role),freq=(rocker?7.4:singer?5.6:sleep?2:soft?3.2:4.35)*(.8+.2*tempo(role));
  const p=gate(t,1.18,8.57,.95),choose=gate(t,2.25,4.61,.82),rise=gate(t,4.05,7.51,.86);
  const twist=smooth((t-3.09)/.68);
  const x=-6+3.1*choose,y=20+sin(t*2)-(role==='奈莉德'?4.2*choose:0),angle=-.09-.07*sin(freq*t)*p;
  const pos=at(x,y,angle),l=pos(-12,7);
  const bud=[27+10*p,21-23*p],turn=2.1*twist-.81;
  const dial=pos(3+5*cos(turn),7+5*sin(turn));
  const liftHand=[mix(bud[0],25+5.3*sin(t*freq*.5),rise),mix(bud[1],19+(sleep?2.1:6)*cos(t*freq),rise)];
  const r=[mix(liftHand[0],dial[0],choose),mix(liftHand[1],dial[1],choose)];
  const beat=sin(t*freq),lift=rocker?3.2:sleep?.42:1.59;
  return {hands:[l,r],outer:[false,true],look:-.31+.58*p-.87*choose,nod:.42+.29*beat*p,shift:lift*beat*p,
    smile:!sleep&&rise>.67,sway:(.035+(rocker?.033:0))*p*sin(t*freq-.27),drop:lift*cos(t*freq)*p,
    chew:singer?p*(.36+.22*sin(t*8)):0,
    back(c){
      local(c,x,y,angle);
      box(c,-12,-16,24,30,4,shade(c,-16,29,snow,color),navy,1.54);
      oval(c,0,-6,8,8,navy,snow,.68);
      oval(c,0,-6,5.6,5.6,null,'#627e9a',.82);
      oval(c,0,-6,2.5,2.5,twist>.5?amber:sky);
      oval(c,5*cos(t*freq),-6+5*sin(t*freq),1.1,1.1,snow);
      oval(c,3,7,5.7,5.7,snow,navy,1.1);oval(c,3,7,3.6,3.6,color);
      line(c,3,7,3+4.8*cos(turn),7+4.8*sin(turn),navy,1.47);
      c.restore();
      // Clip the earbud to the ear before the right hand leaves for
      // the dial. While undocked it moves with the hand, not the cable.
      const dock=gate(t,1.75,7.94,.45),plug=pos(8,-16);
      const end=[mix(r[0]+1,47,dock),mix(r[1]-6,-26,dock)];
      const chord='M'+plug.join(' ')+'C'+(x+21)+' '+(y+27)+' '+(end[0]+15)+' '+(y+14)+' '+end.join(' ');
      path(c,chord,null,navy,2.9);path(c,chord,null,snow,1.18);
      local(c,...end,.23*p);
      if(dock>0){
        c.save();c.globalAlpha*=dock;
        path(c,'M-4 -5 C-8 -18 14 -20 9 -3 Q7 4 3 4',null,navy,3.5);
        path(c,'M-4 -5 C-8 -18 14 -20 9 -3 Q7 4 3 4',null,sky,1.48);c.restore();
      }
      box(c,-6,-10,11,16,4,color,navy,1.42);
      box(c,-9,-8,5,12,2.4,snow,navy,1.06);line(c,-2,-6,-2,1,sky,1.6);c.restore();
    },
    front(c){
      for(let j=0;j<3;j++){
        const z=(t*freq*.146+j/3)%1;
        local(c,47+j*8+10*sin(z*2),-12-50*z,.17+.34*sin(t*2+j));
        c.globalAlpha*=sin(PI*z)*p;
        if(game){box(c,-4,-4,8,8,1,gold,navy);line(c,-2,0,2,0,navy,1);line(c,0,-2,0,2,navy,1)}
        else if(sleep)path(c,'M-4 -5H4L-4 5H4',null,navy,2);
        else{oval(c,-3,0,4,2.78,color,navy,1.28);path(c,'M0 0V-12L6 -9V-6L0 -8',color,navy,1.64)}
        c.restore();
      }
    }};
}};
// Roll a clean length of gauze onto its spindle and tuck away the end.
const bandage={key:'bandage',name:'整理急救绷带',duration:8.7,pose(t,k,role){
  const careful=['里芙','辰星','恩雅','奈莉德','茉莉安'].includes(role);
  const chase=['猫汐尔','伊切尔','卜卜'].includes(role),show=['芬妮','苔丝','凯茜娅','米娅'].includes(role);
  const wind=smooth((t-2.1)/3.77),check=gate(t,5.7,7.97,.67),pull=gate(t,.92,4.5,1.32);
  const phase=t*(careful?3.2:5.6)*(.7+.3*tempo(role));
  const left=-18-11*pull+5*wind,y=21+1.9*sin(phase);
  const right=15+7*pull+5*check,Y=18+3*cos(phase)-5*check;
  const sag=(chase?10+7*sin(t*4.7):careful?4:9)*(1-wind);
  const slack=mid=>('M'+left+' '+(y+mid)+'Q3 '+((y+Y)/2+sag+mid)+' '+right+' '+(Y+mid));
  return {hands:[[left-3,y+4],[right+3,Y+4]],nod:.67-.27*check,look:mix(-.51,.47,pull),sway:.025*sin(t*2.3),smile:show&&check>.72,
    back(c){
      path(c,slack(0),null,navy,10.6);path(c,slack(0),null,'#ffe9dd',8);
      path(c,slack(-1.4),null,snow,1.6);
      for(const [x,q,r,z] of [[left,y,11-4*wind,1],[right,Y,7+6*wind,-1]]){
        local(c,x,q,z*wind*13);
        oval(c,0,0,r,r,shade(c,-r,2*r,'#fffef9','#efe5dc','#bca8ad'),ink,1.3);
        oval(c,0,0,r*.6,r*.6,null,'#c79682',1.04);
        oval(c,0,0,3.5,3.5,navy,'#a78377',1.42);line(c,1,-r+1,1,-r+4,'#e17f73',1.38);c.restore();
      }
      if(chase)path(c,'M18 14 Q29 '+(20+6*sin(t*5))+' 41 '+(26+6*cos(t*5)),null,'#edc5ae',3.6);
    },
    front(c){
      if(check>.01){
        rotate(c,right-6,Y-4,.11,check);
        box(c,-6,-6,12,12,3,cream,'#cb786e',1.32);
        path(c,'M-3 0H3M0 -3V3',null,'#dd545f',2.6);c.restore();
        if(careful)response(c,'ok',check,61,-88);
        if(show)burst(c,right,Y,smooth((t-6)/1.29),gold);
      }
    }};
}};
const light={key:'light',name:'试用巡逻手电',duration:8.6,pose(t,k,role){
  const cat=role==='猫汐尔'||role==='伊切尔',signal=['里芙','茉莉安','辰星','奈莉德'].includes(role);
  const magic=role==='苔丝'||role==='卜卜',flicker=role==='芙提雅'||role==='瑟瑞斯';
  const phase=t*(cat?3.5:signal?1.55:2.31)*(.58+.42*tempo(role)),aim=gate(t,1.13,7.82,.64);
  const sweep=sin(phase+.2),r=-.51+.49*sweep*aim+(1-aim)*.45;
  const x=14,y=19-4.9*aim,tip=at(x,y,r),hand=tip(9,2);
  const check=gate(t,3.2,6.8,.47),beam=aim*(signal?.32+.68*smooth((sin(t*9)+.33)*2):flicker?.81+.18*sin(26*t):1);
  return {hands:[[-19+4*check,24-9*check],hand],look:.68*aim,nod:.17+sweep*.43,shift:2.1*sweep*aim,
    sway:.045*sweep*aim,smile:cat&&t>6.25&&t<7.2,
    back(c){
      local(c,x,y,r);c.save();c.globalAlpha*=beam;
      const grad=c.createLinearGradient(24,0,78,0);grad.addColorStop(0,'#ffe687eb');grad.addColorStop(1,'#67c5ec0a');
      path(c,'M23 -6L79 -19L79 19L23 6Z',grad,null);oval(c,75,0,4.9,17,'#ffde9a71','#fff4b0',.89);
      if(cat||magic){
        const a=cat?65:58;local(c,a,0,-r);
        if(cat){oval(c,0,3,5,4,tint(role));for(const i of [-1,0,1])oval(c,5*i,-3-1.3*(1-abs(i)),2,2.6,tint(role))}
        else shine(c,0,0,10,tint(role));
        c.restore();
      }
      c.restore();
      box(c,-11,-6,32,12,4,shade(c,-6,12,'#96b7cd','#31567a','#212b43'),navy);
      for(let j=-1;j<3;j++)line(c,j*4,-4.6,j*4,4.6,navy,1.35);
      box(c,14,-9,10,18,3,'#5e87a1',navy);
      oval(c,24,0,3.6,8.7,beam>.2?'#fff5c3':snow,navy,1.25);
      box(c,5,-7,6,3,1,aim>.1?sky:amber,navy,.74);c.restore();
      box(c,-26+4*check,10-9*check,14,16,3,navy,ocean,1.1);
    },
    front(c){
      // Show the removed cap just above the thumb, even on long sleeves.
      local(c,-19+4*check,10-9*check);
      box(c,-7,0,14,8,1.8,navy,ocean,1.12);
      oval(c,0,0,6.8,2.46,sky,navy,1.12);line(c,-3.5,.1,3.5,.1,snow,.9);c.restore();
      if(flicker)response(c,'idea',gate(t,5.53,7.42,.46));
    }
  };
}};
const target={key:'target',name:'全息靶训练',duration:9.1,pose(t,k,role){
  const calm=['里芙','茉莉安','辰星','奈莉德','肴'].includes(role),fast=['安卡希雅','芬妮','凯茜娅','芙提雅'].includes(role);
  const clever=role==='苔丝'||role==='卜卜',cat=role==='伊切尔'||role==='猫汐尔';
  const use=gate(t,.6,8.4,.7),n=fast?5:calm?3:4,u=(t-.98)*n/6.76,z=max(0,u)%1;
  const focus=gate(z,.05,1,.29),release=gate(z,.49,.84,.12);
  const x=2+sin(t*2*tempo(role)),y=22+use*sin(t*6)*.83;
  // Leave the iris and fringe clear even at the outer edge of a sweep.
  // A short ease-out at the end of each shot avoids a jumping reticle.
  const cx=72+cos(t*2)*2,cy=-64+sin(t*2.5)*10;
  const ax=cx-(1-focus)*(6+3*sin(t*3)),ay=cy+(1-focus)*14;
  return {hands:[[-21+x,23+2*release],[x+21,y-4*release]],sway:.021*cos(t*2.4),look:.76*use,nod:-.28*focus,
    smile:(clever||fast)&&t>7.22&&t<8.15,
    back(c){
      local(c,x,y);
      box(c,-28,-10,56,20,5,shade(c,-10,21,'#f1f8ff','#8babc1','#4e5e82'),navy,1.5);
      box(c,-13,-9,26,16,3,navy,'#40778c',1.4);
      for(let i=-2;i<=2;i++)line(c,5*i,-6,5*i,5,'#34768d',.83);
      path(c,'M-11 0H11M0 -6V5',null,sky,1);
      oval(c,-4+6*cos(t*3),-2,1.4,1.4,amber);
      lenses(c,17,-4.3,3.5,release>.66?rose:gold);c.restore();
    },
    front(c){
      c.globalAlpha*=use;
      // Keep the reticle, hit sparks and aim line clear of the display edge.
      c.save();c.translate(cx,cy);c.scale(.69,.69);c.translate(-cx,-cy);
      local(c,cx,cy);
      oval(c,0,0,20,20,'#204367be','#88e2fd',1.37);
      for(const r of [5,11,16])oval(c,0,0,r,r,r===5?rose:null,'#b7f3ff',1.08);
      ticks(c,0,0,19,16,sky);
      if(cat)for(const s of [-1,1])oval(c,6*s,-6,2.44,2.8,gold);
      c.restore();
      local(c,ax,ay);c.rotate(clever?T*focus:0);
      path(c,'M-27 0H-7M7 0H27M0 -26V-8M0 8V26',null,navy,3);
      path(c,'M-26 0H-8M8 0H26M0 -25V-9M0 9V25',null,release>.5?cream:gold,1.65);
      c.restore();
      if(z>.55&&u>0&&u<n)burst(c,cx,cy,smooth((z-.55)/.44),fast?gold:sky);
      c.restore();
      if(t>7)response(c,calm?'ok':'star',gate(t,7.22,8.52,.36),-66,-89,amber);
    }};
}};
const sample={key:'sample',name:'观察泰坦残片',duration:9.3,pose(t,k,role){
  const scientist=['奈莉德','芙提雅','辰星','猫汐尔'].includes(role),fear=['琴诺','伊切尔'].includes(role);
  const scale=gate(t,2.13,7.5,.88);
  const recoil=fear?gate(t,4.6,5.8,.24):0,look=sin(t*2.6*tempo(role));
  const x=-10,y=17-4*scale+4*recoil,r=.062*look*scale;
  const read=at(x,y,r),rx=27-6*scale+1.64*look,ry=20-13*scale+4*look*scale;
  return {hands:[read(-12,8),[rx+1,ry+8]],shift:-2*recoil,sway:-.013*look-.063*recoil,
    look:-.29+.27*look,nod:.43+.26*scale-.56*recoil,smile:!fear&&t>7.42&&t<8.2,
    back(c){
      local(c,x,y,r);
      box(c,-13,-16,26,32,3,'#264390df',navy);
      const a=sin(t*3.2);
      local(c,0,a, .24*cos(t*2.4));
      path(c,'M-7 2L2 -14L7 -6L3 10L-2 12Z',shade(c,-12,24,'#f5c3ff','#a760ef','#5132b2'),'#deb6ff',1.32);
      path(c,'M2 -12L0 0L4 8L-6 1H5',null,'#fff2dc',1.1);c.restore();
      box(c,-15,-20,30,6,2,'#a8c1d9',navy);box(c,-15,14,30,7,2,'#7e9caf',navy);
      for(const i of [-1,1])line(c,i*11,-12,i*11,12,'#ccf6ffb6',1.44);
      line(c,-8,4*sin(4*t),8,4*sin(4*t),sky,1.49);
      c.restore();
      local(c,rx,ry,-.07);box(c,-3,-6,7,18,2,navy,ink,1.05);c.restore();
    },
    front(c){
      // The lens sits in front of the cuff. Its handle remains in the fist.
      local(c,rx,ry,-.07);box(c,-3,-6,7,9.5,2,navy,ink,1.05);
      lenses(c,0,-7,10,shade(c,-14,14,'#ecfbff','#50bee5','#1b5487'));c.restore();
      c.globalAlpha*=scale;
      for(let i=0;i<4;i++)pulse(c,rx-9,ry-4,7,(i/4+t)%1,sky);
      if(scientist){
        local(c,79,-45);
        box(c,-16,-10,32,21,3,'#194060ed','#64e2ff',1.27);
        for(let i=-4;i<=4;i++)line(c,i*3,6,i*3,-3-3*sin(t*4+i),i>1?gold:sky,1.76);c.restore();
      }else response(c,fear?'?':'idea',gate(t,4.76,6.92,.39),58,-72);
      burst(c,x,y-9,smooth((t-4.31)/.79),'#c6b2ff');
    }};
}};
// A different tiny mascot appears in every operative's light bubble.
const pins={
  晴:'knot',妮塔:'star',薇蒂雅:'hat',克罗瑞纳:'pick',胧嫣:'paw',
  里芙:'soldier',芬妮:'crown',辰星:'knot',凯茜娅:'pick',茉莉安:'tea',安卡希雅:'pad',米娅:'star',
  肴:'clock',苔丝:'hat',瑟瑞斯:'fish',伊切尔:'paw',恩雅:'bunny',芙提雅:'sun',
  琴诺:'cake',猫汐尔:'cat',卜卜:'charm',奈莉德:'jelly'
};
function pin(c,name,t,color){
  const dot=(x,y,r,a=color)=>oval(c,x,y,r,r,a,navy,1.1);
  switch(name){
   case 'soldier':box(c,-6,-3,12,13,2,navy);box(c,-8,-10,16,11,3,color,navy);box(c,-7,-7,14,4,1,navy,null);line(c,-3,-5,4,-5,sky);break;
   case 'crown':path(c,'M-11 -9L-5 -2L0 -11L5 -2L11 -9L8 8H-8Z',gold,ink);dot(0,2,2.4,rose);break;
   case 'knot':path(c,'M0 -10L8 0L0 10L-8 0Z M-4 4L-4 14M4 4V14',null,'#c32d42',3.2);dot(0,0,3.6,amber);break;
   case 'pick':path(c,'M0 12Q-21 -10 0 -10Q21 -10 0 12Z',color,navy);path(c,'M2 -7L-4 0H2L0 5L6 -2H0Z',snow,null);break;
   case 'tea':dot(7,-1,4,cream);path(c,'M-9 -4H7L5 6H-6Z',snow,navy);oval(c,-1,-4,8,2.4,'#925541',ink,1);line(c,-10,7,9,7,gold,2);break;
   case 'pad':box(c,-12,-6,24,13,4,color,navy);path(c,'M-9 0H-3M-6 -3V3',null,snow,2.1);dot(6,1,2.7,rose);break;
   case 'star':shine(c,0,0,13,gold);shine(c,8,-7,4.6,rose);break;
   case 'clock':dot(0,0,10,amber);dot(0,0,7.4,cream);path(c,'M0 -5V0L5 2',null,navy,1.8);break;
   case 'hat':box(c,-7,-10,14,16,1,navy,ink);box(c,-12,4,24,4,2,color,ink);line(c,-6,0,6,0,rose,3.2);break;
   case 'fish':path(c,'M4 1L13 -5V7Z',amber,ink);oval(c,-2,1,9,7,amber,ink,1.3);dot(-6,0,1.6,navy);break;
   case 'paw':oval(c,0,4,7,5.5,rose,navy,1.1);for(let i=-1;i<2;i++)dot(i*7,-5+2*abs(i),2.59,rose);break;
   case 'bunny':for(const s of [-1,1])oval(c,s*4,-7,3.2,7.8,cream,navy,1.4);oval(c,0,3,9,7.1,cream,navy,1.17);for(const s of [-1,1])dot(s*4,2,1.3,navy);break;
   case 'sun':ticks(c,0,0,12,12,'#bf542c');dot(0,0,7.55,gold);break;
   case 'cake':box(c,-9,-5,18,13,2,cream,navy);line(c,-8,2,8,2,rose,2.61);dot(0,-7,4,rose);break;
   case 'cat':path(c,'M-9 -10L-3 -5H3L9 -10V3Q0 13 -9 3Z',color,ink);for(const s of [-1,1])line(c,s*3,1,s*6,0,navy,1.63);break;
   case 'charm':box(c,-6,-11,12,22,1,gold,navy);path(c,'M-3 -6H2L-2 -1H3L-1 7',null,'#be4536',1.72);break;
   case 'jelly':for(let i=-2;i<=2;i++)line(c,i*3,0,i*3+2*sin(t*4+i),9+2*cos(t*5+i),ocean,1.92);path(c,'M-10 1C-10 -15 10 -15 10 1Z',sky,navy);break;
  }
}
// Put the ring at the lips even on Nita’s low shoulder line.
const loopLift={奈莉德:12,瑟瑞斯:3,伊切尔:5,恩雅:4,猫汐尔:5,肴:5,琴诺:2,米娅:2,安卡希雅:3,卜卜:3,苔丝:5,茉莉安:4,凯茜娅:3,里芙:3};
const bubbles={key:'lightBubble',name:'吹光泡',duration:9.4,pose(t,k,role){
  const eager=['伊切尔','米娅','芙提雅','卜卜','芬妮'].includes(role),c=tint(role);
  const dip=gate(t,.7,2.04,.47),raise=gate(t,2.08,5.77,.88);
  const puff=gate(t,3.07,4.83,.52),seek=gate(t,5.36,8.54,.79);
  const x=-15+5*dip,y=22+2*sin(t*2*tempo(role));
  const grip=[25-14*dip-10*raise+14*seek,20+7*dip-24*raise-16*seek];
  // Dip into the opening. Raise the loop at the lips, then turn it
  // upright. Keep the shaft under the fingers and the rim above the cuff.
  const extra=loopLift[role]||0;
  const aim=[mix(grip[0]-11+9*seek,x,dip),mix(grip[1]-12-(8+extra)*raise-7*seek,y-5,dip)];
  const shaft=Math.atan2(aim[1]-grip[1],aim[0]-grip[0]);
  const z=smooth((t-3.22)/1.37),flight=smooth((t-4.55)/3.1);
  // Grow on the outward side of the ring. Travel past the cheek before
  // gaining height, so the enamel pin never sweeps through either eye.
  const out=smooth((t-3.58)/1.62);
  const bx=4+mix(4+15*z,60,out)+2.2*sin(t*4)*flight;
  const by=-23+11*z+2.4*sin(z*PI)-68*flight+sin(6*t)*flight*1.65-extra*(1-smooth(z*2.1));
  const pop=smooth((t-7.49)/.73);
  function wand(ctx){
    const a=grip[0]+4.4*cos(shaft),b=grip[1]+4.4*sin(shaft);
    const u=aim[0]-5.2*cos(shaft),v=aim[1]-5.2*sin(shaft);
    line(ctx,a,b,u,v,navy,3.7);line(ctx,a,b,u,v,cream,1.63);
    oval(ctx,...aim,6.2,6.2,null,navy,3.46);oval(ctx,...aim,6.1,6.1,'#73e9fd38',sky,1.78);
    oval(ctx,aim[0]-2,aim[1]-5.5,1.65,.75,snow);
  }
  return {hands:[[x-7,y+4],grip],nod:.73-.59*raise-1.13*seek,look:seek*.95-.33*dip,
    outer:[false,false],chew:puff*.46,sway:-.035*dip+.027*raise+.044*seek,shift:seek*(eager?3:1.25),
    smile:pop>.36&&t<8.55,
    back(ctx){
      line(ctx,...grip,grip[0]+5*cos(shaft),grip[1]+5*sin(shaft),navy,3.7);
      wand(ctx);
      local(ctx,x,y);box(ctx,-9,-5,18,18,4,shade(ctx,-6,19,'#e3fcff',c),navy,1.3);
      box(ctx,-7,-9,14,7,2,'#7ad3e4',navy,1.4);
      oval(ctx,0,-9,7,2.65,navy,'#4797b5',1);oval(ctx,1,5,4,4,snow,ocean,.86);ctx.restore();
    },
    front(ctx){
      if(dip<.9){
        ctx.save();ctx.globalAlpha*=1-smooth(dip/.9);wand(ctx);ctx.restore();
      }
      if(z>0&&pop<.999){
        rotate(ctx,bx,by,sin(t*2)*.13,z*(1+.09*pop));ctx.globalAlpha*=1-pop;
        oval(ctx,0,0,16,16,'#d8faff79',ocean,1.4);
        oval(ctx,0,0,14.3,14.3,null,cream,1.18);
        ctx.scale(.88,.88);pin(ctx,pins[role],t,c);oval(ctx,-8,-11,4.1,1.66,'#fff');ctx.restore();
      }
      if(eager)for(let i=0;i<2;i++){
        const f=smooth((t-4.6-.38*i)/2.17);
        if(f>.01&&f<1)oval(ctx,31+36*f,-14-34*f*f-i*4,5*sin(f*PI),5*sin(f*PI),'#e7f6ff94',sky,1);
      }
      burst(ctx,bx,by,pop,c);
    }};
}};
export const sharedC=[phone,musicPlayer,bandage,light,target,sample,bubbles];
