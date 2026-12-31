import {foot} from './stride.js';
// A tiny, standalone desk receiver. The screen, speaker, feet and antenna all
// move in one 600 x 600 design space. No downloaded material or web fonts.
const {sin,cos,abs,PI,max,min}=Math, clamp=(n,l,h)=>max(l,min(h,n));
const mix=(a,b,k)=>a+(b-a)*k;
export function createRadio(canvas,role){
 const c=canvas.getContext('2d',{alpha:true});
 const [light,accent,trim,ink]=role.colors;
 const title=role.name.split('·')[0].trim();
 const tau=PI*2;
 function fill(color,sw=0,line=ink){
   if(color){c.fillStyle=color;c.fill()}
   if(sw){c.strokeStyle=line;c.lineWidth=sw;c.stroke()}
 }
 function oval(x,y,w,h,col,sw=0,line){
   c.beginPath();c.ellipse(x,y,w,h,0,0,tau);fill(col,sw,line)
 }
 function box(x,y,w,h,r,col,sw,line){
   c.beginPath();c.roundRect(x,y,w,h,r);fill(col,sw,line)
 }
 function path(d,col,sw,line){
   const p = new Path2D(d);
   if(col){c.fillStyle=col;c.fill(p)}
   if(sw){c.strokeStyle=line||ink;c.lineWidth=sw;c.stroke(p)}
 }
 function gradient(a,b,...colors){
   const g=c.createLinearGradient(0,a,0,b);
   colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g
 }
 function local(x,y,angle=0){
   c.save();c.translate(x,y);c.rotate(angle)
 }
 const white='#fffefa';
 const enamel=(a,b)=>gradient(a,b,white,light,light,accent);
 function badge(t,boost){
   local(137,-86,.12+.04*sin(t*2)+boost*.1);
   if(role.emblem==='stem'){
     path('M0 22Q-41 6 -23 -29Q10 -18 0 19M0 15Q3 -22 32 -17Q36 12 0 15',trim,6);
     path('M-18 -15Q-6 0 0 21Q6 3 20 -7',null,4)
   }else if(role.emblem==='bat'){
     path('M-39 -17Q-14 -19 0 -4Q13 -27 43 -23Q29 -12 34 4Q17 0 16 19Q4 11 -4 30Q-11 16 -22 22Q-18 6 -34 6Q-30 -4 -39 -17Z','#745390',6);
     path('M0 -11L13 0L1 17L-13 0Z',trim,4)
   }else if(role.emblem==='cinema'){
     oval(0,0,32,32,trim,6);oval(0,0,5,5,accent);
     for(let i=0;i<5;i++){
       const a=t*.5+i*tau/5;
       oval(cos(a)*18,sin(a)*18,7,7,ink)
     }
   }else if(role.emblem==='coin'){
     oval(0,0,31,31,trim,6);oval(0,0,22,22,'#ee9328',3,'#ffe588');
     path('M0 -21L7 -6L20 0L6 7L0 20L-7 6L-20 0L-7 -7Z','#fff6ba',2,'#ad631b')
   }else if(role.emblem==='sun'){
     for(let i=0;i<8;i++){c.rotate(PI/4);box(-5,-36,10,16,5,trim,4)}
     oval(0,0,21,21,trim,5);oval(-6,-6,7,6,white)
   }else if(role.emblem==='peach'){
     for(let i=0;i<5;i++){
       c.rotate(tau/5);
       path('M0 2Q-27 -23 -10 -33L0 -29L8 -35Q28 -21 0 2Z','#ffa2b3',4)
     }
     oval(0,0,10,10,trim,4)
   }else{
     c.rotate(t*.4);
     path('M0 -37Q6 -6 35 0Q6 6 0 37Q-7 6 -35 0Q-6 -6 0 -37Z',trim,6);
     oval(0,0,6,6,white)
   }
   c.restore()
 }
 function eyes(f,x,y,nap,smile){
   const mood=f.face,t=f.t;
   const happy=smile||f.patK>0||['love','shy','happy','excited'].includes(mood);
   const wide=['surprised','dragged','confused'].includes(mood)||f.mode==='drag'||f.mode==='air';
   const tense=['angry','determined','pout'].includes(mood);
   const sad=['worried','cry','sad','flustered'].includes(mood);
   const sleepy=nap||mood==='sleep'||mood==='sleepy'||f.drowse>.75;
   const lost=f.mode==='dizzy'||mood==='dizzy';
   const led=tense?'#ff996e':happy?'#fff1a3':sleepy?'#8eb9de':'#9afaff';
   local(x*3,y*2+6);
   for(const s of [-1,1]){
     local(66*s,0);
     c.scale(s,1);
     const shut=sleepy||f.blink>.48||f.eyeClose>.58||(mood==='wink'&&s>0);
     const pattern=lost?['10001','01010','00100','01010','10001']:
       sleepy?['1100011','0111110']:shut||happy?['0011100','0110110','1100011']:
       tense?['00011','01111','11111','11111','01110']:
       sad?['11000','11110','11111','11111','01110']:
       wide?['011110','110011','110011','110011','011110']:
       ['0110','1111','1111','1111','1111','0110'];
     const pix=9;
     for(let j=0;j<pattern.length;j++){
       const row=pattern[j];
       for(let i=0;i<row.length;i++) if(row[i]==='1'){
         box((i-row.length/2)*pix,(j-pattern.length/2)*pix,pix+.3,pix+.3,1.7,led)
       }
     }
     if(!sleepy){
       for(let i=0;i<3;i++)box(18+i*10,26,6,happy?16:10,3,happy?'#ff839b':'#ffacc4');
       if(sad&&mood==='cry')oval(11,32+25*(.5+.5*sin(t*8)),6,10,'#77d4ff')
     }
     c.restore()
   }
   const talk=clamp(f.talk||0,0,1);
   if(talk>.05||wide)box(-12,10,24,wide?24:10+23*talk,9,led);
   else if(tense||sad)path('M-13 23Q0 10 13 23',null,7,led);
   else if(sleepy)box(-10,17,20,6,3,led);
   else path('M-21 13Q-14 32 0 17Q14 32 21 13',null,8,led);
   c.restore()
 }
 // Two short links let a hand turn inward without rotating the whole sleeve.
 // Resting joint positions match the single-piece idle arm.
 function reach(s,ex,ey,hx,hy,roll,amount,front){
   ex=mix(s*(91+34*sin(.53)),ex,amount);
   ey=mix(-12+34*cos(.53),ey,amount);
   hx=mix(s*(91+73*sin(.53)),hx,amount);
   hy=mix(-12+73*cos(.53),hy,amount);
   if(!front){
     local(s*91,-12,Math.atan2(s*91-ex,ey+12));
     box(-23,-17,46,Math.hypot(ex-s*91,ey+12)+50,21,ink);
     c.restore();
     return;
   }
   local(ex,ey,Math.atan2(ex-hx,hy-ey));
   box(-32,-23,64,Math.hypot(hx-ex,hy-ey)+20,25,accent,6);
   c.restore();
   local(hx,hy,mix(-s*.53,roll,amount));
   oval(0,0,33,41,enamel(-27,38),6);
   oval(-9,-10,10,13,white);
   c.restore();
 }
 let tilt=0, closed=false;
 return {draw(f,dt=1/60){
   if(closed)return;
   f.gait??={weight:0,run:0,cycle:0,direction:1};
   const {mode:m,t=0,gesture:g,modeT:u=0,look=[0,0],activity:a}=f;
   const low=f.motion==='low'?.32:f.motion==='medium'?.7:1;
   const drag=m==='drag',sleep=m==='sleep',sit=m==='sit'||m==='crouch'||sleep;
   const age=a?.age??u,amount=clamp(a?.amount??1,0,1);
   const dance=a?.kind==='dance'?amount:m==='dance'?1:0;
   const stretch=a?.kind==='stretch'?amount:0;
   const cube=a?.kind==='cube'&&f.puzzle?amount:0;
   const phase=a?age*tau*1.1:f.phase??age*tau*1.1;
   const beat=sin(phase)*dance*low,lean=sin(age*1.6)*stretch*low;
   // The atlas has four turns and their inverses with a rest at each end.
   // Use elapsed time for the fingers too, even when frames are skipped.
   const progress=cube?clamp(age/(a.duration||10),0,1):0;
   const turn=max(0,10*min(progress,1-progress)-1);
   const side=min(3,Math.floor(turn))%2?-1:1,press=sin(turn*PI)**2;
   const gripX=4*sin(age*1.45)*low,gripY=4+3*sin(age*2.1)*low;
   const x=mix(clamp(look[0],-5,5),side*press*2,cube);
   const y=mix(clamp(look[1],-5,5),3.5,cube)-stretch*1.5;
   const k=g?.k||0,kind=g?.kind;
   const gesture=name=>kind===name?sin(k*PI):0;
   const wave=gesture('wave'),shiver=gesture('shiver'),flap=gesture('flap');
   const pat=f.patK||0,speed=f.speed||0;
   const squish=(f.squash||0)*.067+(m==='land'?.15*max(0,1-u/.3)*sin(u*14):0);
   const bob=low*(sleep?sin(t*1.5)*4:sin(t*3)*5)*(1-.8*dance)-stretch*7;
   const drop=sit?47:0;
   const boost=pat+wave+(f.talk||0)*.3;
   const wobble=.087*beat+.057*lean+low*(.027*sin(t*1.9)+.14*sin(k*PI*5)*gesture('shake')+.075*pat*sin(t*7)+.04*shiver*sin(t*42));
   const angle=wobble+x*.009+(drag?clamp(f.tilt||0,-30,30)*.01:0)+speed*(f.facing||1)*.06+(sleep?-.11:0);
   tilt+=(angle-tilt)*(1-Math.exp(-dt*18));
   c.clearRect(0,0,600,600);c.save();c.lineCap='round';c.lineJoin='round';
   c.translate(300,565-(f.jump||0));c.scale(1+squish,1-squish);c.translate(0,-565);
   if(kind==='spin')c.scale(.15+.85*abs(cos(k*tau)),1);
   for(const s of [-1,1]){
     const {direction,weight,run}=f.gait;
     const {fore,lift,roll}=foot(f.gait,s);
     const stride=direction*weight*fore*(29+run*6);
     // Only the foot opposite the weight shift moves.
     const tap=max(0,-s*beat);
     local(s*(58+drop*.6+14*tap)+stride,530-weight*lift*(26+run*9)-10*tap,
       drag?s*.22*sin(t*12):direction*weight*roll*.62+s*.14*tap);
     box(-25,-55,50,57,20,ink);
     box(-44,-29,88,59,27,enamel(-29,34),7);
     box(-34,5,68,16,8,accent,3);
     box(-22,-18,26,8,4,white);
     c.restore()
   }
   const headY=255+drop+bob+13*gesture('nod')*abs(sin(k*tau))+35*gesture('bow');
   const headX=tilt*140+shiver*sin(t*51)*5+12*beat;
   const torsoX=headX*.35+6*beat,torsoY=431+drop*.7+bob*.5;
   local(torsoX,torsoY,tilt*.42);
   const arms=front=>{
    for(const s of [-1,1]){
     if(cube){
       const active=s===side?press:0;
       reach(s,s*(126+6*active),22-8*active,gripX+s*(32+46*cube-7*active),
         gripY+9-26*active,s*(.2-.5*active),cube*(2-cube),front);
       continue;
     }
     if(dance){
       const swing=s*sin(phase)*low,follow=s*sin(phase-.46)*low;
       reach(s,s*(143+9*cos(phase)*low),-9-24*swing,
         s*(178+12*sin(phase*.5)*low),-23-61*follow+10*cos(phase*2)*low,
         s*(.37+.44*follow),dance,front);
       continue;
     }
     if(stretch){
       const bend=low*sin(age*1.6);
       reach(s,s*151,-36-9*s*bend,s*193+15*bend,-95-12*s*bend,
         s*.38+.2*bend,stretch,front);
       continue;
     }
     const lift=(s>0?wave*(1.68+.42*sin(k*tau*3)):0)+flap*(1.4+.6*cos(k*tau*3))+(drag?1.2+.7*sin(t*11+s):0);
     if(front!==(lift>.75))continue;
     local(s*91,-12,-s*(.53+lift+f.gait.weight*cos(f.gait.cycle*tau)*s*.48));
     box(-23,-17,46,84,21,ink);
     box(-32,11,64,59,25,accent,6);
     oval(0,73,33,41,enamel(46,111),6);
     oval(-9,63,10,13,white);
     c.restore()
    }
   };
   arms(false);
   box(-103,-73,206,158,68,enamel(-56,96),8);
   box(-69,-24,138,82,38,accent,6);
   box(-55,-13,110,58,27,ink);
   for(let j=-2;j<=2;j++){
     const h=30-abs(j)*5+(f.talk||0)*10*sin(t*18+j)+dance*low*9*sin(phase*2+j);
     box(j*17-4,15-h/2,8,h,4,j===0?trim:light)
   }
   c.restore();
   local(headX,headY,tilt);
   // Spring-mounted antenna and three white signal rings.
   local(-119,-94,-.26+.08*sin(t*3)*low+pat*.22);
   box(-7,-75,14,80,7,light,5);
   oval(0,-69,18,18,trim,6);
   oval(-4,-74,6,6,white);
   if(!sleep)for(let j=0;j<3;j++){
     c.save();c.globalAlpha=.32+.68*Number(Math.floor((t*4)%4)>=j);
     for(const [width,color] of [[12,ink],[6,trim]]){
       c.beginPath();c.arc(0,-69,35+j*17,-3.4,-2.06);fill(null,width,color)
     }
     c.restore()
   }
   c.restore();
   for(const s of [-1,1]){
     local(s*162,4,s*(.05+pat*.1*sin(t*9)));
     box(-36,-62,72,124,33,accent,8);
     box(s*21-10,-37,20,74,10,trim,5);c.restore()
   }
   box(-169,-124,338,251,89,enamel(-122,139),9);
   box(-151,-95,302,199,68,accent,6);
   box(-140,-84,280,175,60,gradient(-84,91,ink,'#16273d','#233654'),6);
   c.save();c.clip();
   path('M-162 -89H8L-105 102H-180Z M37 -89H59L-48 100H-73Z','#ffffff0d');
   box(-85,-69,89,7,3.5,'#ffffff42');
   eyes(f,x,y,sleep,dance>.18||stretch>.78);
   c.restore();
   const labelW=max(118,title.length*43+35);
   box(-labelW/2,-175,labelW,70,29,ink,6);
   box(-labelW/2+4,-174,labelW-8,61,25,white,4,accent);
   c.fillStyle=ink;c.font='bold 41px "Microsoft YaHei UI","Microsoft YaHei",sans-serif';
   c.textAlign='center';c.textBaseline='middle';
   c.fillText(title,0,-142,labelW-22);
   badge(t,boost);
   const mat=c.getTransform();
   const top=mat.f-205*mat.d-abs(mat.b)*144;
   c.restore();
   local(torsoX,torsoY,tilt*.42);
   if(cube){
     const j=min(139,Math.floor(progress*140)),size=cube*148;
     c.drawImage(f.puzzle,j%14*120,Math.floor(j/14)*120,120,120,
       gripX-size*.5,gripY-size*.5,size,size);
   }
   arms(true);
   c.restore();c.restore();
   return {headX:mat.e,headY:mat.f,eyeY:mat.f+7+y*2,top,headR:157};
 },dispose(){closed=true}};
}

