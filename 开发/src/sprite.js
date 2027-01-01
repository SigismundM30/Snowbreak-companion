import {portraitPass} from './head-shape.js';
import {looks} from './hair.js';
import {eraseEye,complexion} from './eyelids.js';
import {REVERSAL_RATE} from './stride.js';
import {makePuppet} from './puppet.js';
import {relief} from './relief.js';
const {sin,cos,abs,PI,max,min} = Math;
const clamp=(n,l=0,h=1)=>max(l,min(n,h));
const wave=(v)=>.5-.5*cos(clamp(v)*PI);
const cycle=(a,n)=>a[Math.floor(n)%a.length];
const ellipse=(c,x,y,w,h,color)=>{
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI);c.fill()
};
function pick(f){
  const {mode:m,modeT:u,face,gesture:g,t}=f;
  const k=g?.k??0;
  if(m==='drag') return cycle([5,7,9,7,6,8,10,8],u*9);
  if(m==='air') return face==='surprised'||face==='dragged'?4:22;
  if(m==='land') return u<.10?18:u<.21?19:1;
  if(m==='crouch') return 19;
  if(m==='sleep') return u<.18?11:u<.32?20:21;
  if(m==='wake') return u<.15?20:u<.3?11:u<.46?19:1;
  if(m==='dizzy') return u<.15?19:u<.5?20:cycle([27,11,29,11],u*3);
  if(m==='sit'){
    if(f.patK>0) return cycle([11,27,11,29],t*3.5);
    if(f.drowse>.47) return 11;
    if(f.look[1]<-1.7)return 26;
    if(u>2.2 && u%8<4.5) return cycle([31,32,31,33],u*4);
    return 11;
  }
  if(m==='walk'||m==='run')return 1;
  if(m==='dance') return cycle([16,23,17,22,17,23,16,1],u*4.4);
  if(g?.kind==='wave') return k<.12||k>.91?1:cycle([34,37,37,34],k*11);
  if(g?.kind==='bow')return k>.22&&k<.75?19:1;
  if(g?.kind==='flap')return cycle([22,23],k*9);
  if(g?.kind==='shake')return cycle([16,1,17,1],k*10);
  if(g?.kind==='nod')return cycle([1,19,1,1],k*7);
  if(f.patK>0)return cycle([16,1,17,1],(1-f.patK)*4.1);
  if(m==='look')return u<.9?17:u<1.8?16:1;
  if(face==='love'||face==='shy'||face==='listening')return 17;
  if(face==='confused'||face==='thinking'||face==='pout'||face==='wink')return 16;
  if(face==='excited'||face==='surprised')return 23;
  if(face==='angry'||face==='determined')return 34;
  if(face==='sad'||face==='cry'||face==='worried')return 18;
  if(face==='sleepy')return 11;

  return 1;
}
function drawFace(ctx,role,points,first,f,flip){
  const [x,y,X,Y,m,n]=points;
  const [x0,y0,x1,y1]=first;
  const dir=Math.atan2(Y-y,X-x);
  const sc=clamp(Math.hypot(X-x,Y-y)/Math.hypot(x1-x0,y1-y0),.84,1.18);
  const mood=f.face, asleep=mood==='sleep'||mood==='sleepy'&&f.modeT%3<2||f.drowse>.73;
  const {kind,age=0,amount=0}=f.activity||{};
  const accent=kind==='dance'&&amount>.74&&((age>1.48&&age<2.02)||(age>4.2&&age<4.78));
  const cheerful=accent||f.patK>0||mood==='happy'||mood==='love'||mood==='shy';
  const ink=role.colors[2];
  const skin=complexion(role);
  const dizzy=mood==='dizzy';
  const squint=mood==='dragged'||mood==='squeeze'||mood==='cry'||mood==='flustered';
  const sleepy=asleep||mood==='bowing'||(kind==='stretch'&&amount>.65&&age<3.02);
  const blink=f.blink>.42||f.eyeClose>.65;
  for(const side of [-1,1]){
    const a=side===-1?x:X,b=side===-1?y:Y;
    ctx.save();ctx.translate(a,b);ctx.rotate(dir);ctx.scale(sc,sc);
    const w=role.iris?.[0]|| (role.folder==='Katya'?9:role.folder==='Yao'?10.8:side<0?10:11.45);
    const h=role.iris?.[1]|| (role.folder==='Yao'?6.7:role.folder==='Katya'?8.6:10.45);
    const closed=blink||cheerful||sleepy||squint||dizzy||mood==='wink'&&side>0;
    if(closed){
      eraseEye(ctx,role,side);
      ctx.strokeStyle=ink;ctx.lineWidth=2.35;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();
      if(dizzy){
        for(let i=0;i<13;i+=.18){let p=i*.65;ctx.lineTo(p*cos(i),p*sin(i))}
      }else if(squint){
        ctx.moveTo(side*6,-5);ctx.lineTo(-side*6,0);ctx.lineTo(side*6,5);
      }else{
        const curve=(cheerful||mood==='wink')&&!sleepy?-1:1;
        ctx.moveTo(-w*.79,1);ctx.quadraticCurveTo(0,curve*8,w*.79,1);
        ctx.moveTo(w*.64*side,1+curve);ctx.lineTo(w*.95*side,-.35);
      }
      ctx.stroke();
      if(['rvidya','cvidya2','cvidya3'].includes(role.id)){
        ctx.lineWidth=1;ctx.strokeStyle='#b07d46';ctx.beginPath();
        ctx.ellipse(0,0,w+2.5,h+2,0,0,2*PI);ctx.stroke();
      }
    }else {
      if(mood==='angry'||mood==='determined'){
        ctx.strokeStyle=ink;ctx.lineWidth=2.15;ctx.lineCap='round';
        ctx.beginPath();ctx.moveTo(-side*8,-6);ctx.lineTo(side*8,-12);ctx.stroke()
      }
    }
    if(cheerful||mood==='wink'||mood==='flustered'){
      const g=ctx.createRadialGradient(0,0,0,0,0,8);
      g.addColorStop(0,'#ff7392bb');g.addColorStop(1,'#ff759700');
      ctx.translate(side*5,9);ctx.scale(1.22,.65);ellipse(ctx,0,0,8,8,g);
    }
    ctx.restore();
  }
  let gap=Math.max(f.talk||0, mood==='surprised'||mood==='dragged'?.5:0);
  if(gap>.05 || asleep || mood==='pout'||mood==='angry'){
    ctx.save();ctx.translate(m,n);ctx.rotate(dir);ctx.scale(sc,sc);
    if(gap>.05){
      ellipse(ctx,0,0,4+gap,1.9+gap*3.6,'#a33d52');
      ellipse(ctx,0,1.1+gap,3.4,1+gap*1.8,'#ff91a0');
    }else{
      ellipse(ctx,0,0,6.4,3.1,skin);
      if(asleep)ellipse(ctx,0,.2,1.7,1.25,'#bd6a69');
      else {ctx.strokeStyle='#bb5749';ctx.lineWidth=1.35;ctx.beginPath();ctx.moveTo(-4,1.4);ctx.quadraticCurveTo(0,-3,4,1.4);ctx.stroke()}
    }
    ctx.restore();
  }
}
export async function createSprite(canvas,asset,loadImage,character,faces){
 const extra=character.type==='chibi';
 const scene=relief(canvas,extra,null);
 const portrait=portraitPass(character.id,scene.source), chin0=+looks[character.id].split(' ')[4];
 const c=portrait.buffer.getContext('2d',{alpha:true});
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 const indices=[1,2,3,4,5,6,7,8,9,10,11,16,17,18,19,20,21,22,23,26,27,29,31,32,33,34,37];
 const sprites=[];
 if(extra){sprites[1]=await loadImage(asset(character.atlas||character.thumb))}else await Promise.all(indices.map(async i=>{sprites[i]=await loadImage(asset('sprites/'+character.folder+'/shime'+i+'.png'))}));
 const pts=extra?[null,character.points]:faces[character.folder].slice();
 // These two emotes use a tilted head. Keep all other frames and
 // the original shared face metadata unchanged.
 const correction=character.folder==='Marian'?[17,101.5,129.4,140.1,119.2,124,138.4]:
   character.folder==='Enya'?[37,94.6,126.4,132,130.8,109.8,140.5]:null;
 if(correction){
   const [i,...eyes]=correction;
   if(pts[i])pts[i]=eyes.concat(pts[i].slice(6));
 }
 const [,,,,,,x0,top,x1,bottom]=pts[1];
 const zoom=Math.min(extra?2.48:2.28,492/(bottom-top+1)),center=128;
 let sway=0,rest=0,rig,turn=0;
 // Prepare only the visible, settled outfit. Costly readbacks are
 // split across idle periods and cancelled on a quick costume change.
 // In reduced motion, hidden views or a busy renderer, build on demand.
 let began,job=null,prepared=0,tries=0,dead=false,eligible=false;
 function prepare(f){
   if(prepared===2||tries>=8||!globalThis.requestIdleCallback)return;
   began??=f.t;
   eligible=f.mode==='idle'&&!f.activity&&f.motion!=='low';
   if(!eligible||job!==null||f.t-began<.46+tries*.33||document.hidden)return;
   tries++;
   job=requestIdleCallback(slot=>{
     job=null;
     if(dead||!eligible||document.hidden||slot.timeRemaining()<11)return;
     if(!rig){
       rig=makePuppet(character,sprites[1],pts[1]);
       prepared=1;
     }else{
       rig.prepare();prepared=2;
     }
   });
 }

 return {
  zoom,rigged:true,
  get surface(){return scene.surface||canvas},
  draw(f,dt){
   f.gait??={weight:0,run:0,cycle:0,direction:1};
   const {mode:m,modeT:u,t,gesture:g,phase}=f;
   const idx=extra||f.activity||abs(turn)>.001?1:pick(f),p=pts[idx];
   const amin=f.motion==='low'?.25:f.motion==='medium'?.7:1;
   const flip=1;
   const moving=m==='walk'||m==='run',running=m==='run',drag=m==='drag';
   const {weight,direction}=f.gait;
   const targetSide=moving?(f.intent||(weight>.01?direction:0)):0;
   // A single signed bearing for the whole rig. Consume the remainder of
   // the frame at the outgoing speed once a reversal crosses centre.
   let elapsed=f.travelDt||dt;
   if(targetSide*turn<0){
     const braking=Math.min(elapsed,abs(turn)/REVERSAL_RATE);
     turn=Math.sign(turn)*Math.max(0,abs(turn)-REVERSAL_RATE*braking);
     elapsed-=braking;
   }
   const delta=targetSide-turn;
   turn+=Math.sign(delta)*Math.min(abs(delta),elapsed*(targetSide?4.2:3.95));
   if((!moving&&m!=='idle')||f.activity)turn=0;
   const side=abs(turn)>.008;
   f.profile=abs(turn)>.55;f.rotation=f.bodyTurn=turn;
   const breath=sin(t*(m==='sleep'?1.85:2.77));
   const grounded=f.activity?.pose?.ground?f.activity.amount:0;
   const jump= f.jump||0;
   const squash=f.squash||0;
   let sx=1-.006*breath*amin+.027*squash,sy=1+.009*breath*amin-.03*squash;
   let elev=jump*amin+(f.activity?.pose?.deckLift||0)*zoom;
   // Keep every contact drawing on the same floor, including the run.
   if(moving && !extra && !side)elev+=(p[9]-bottom)*zoom;
   if(side||f.activity){sx=1+(sx-1)*.26;sy=1+(sy-1)*.23}
   if(m==='crouch'){sx+=.035;sy-=.025}
   if(m==='air'){sx-=.012;sy+=.017}
   if(m==='land'){const r=max(0,1-u/.36)*sin(u*17);sx+=r*.041;sy-=r*.044}
   if(drag){sy+=.025*sin(t*15);elev+=6*cos(t*13)}
   if(m==='dizzy'){elev+=sin(t*12)*3}
   const moveLean=0;
   const gesture=g?.kind,k=g?.k??0;
   const spin=gesture==='spin'?sin(2*PI*k):0;
   if(gesture==='bow')sy-=.025*sin(k*PI);
   if(gesture==='nod')sy-=.014*abs(sin(k*PI*2));
   if(gesture==='shake')sx+=.007*sin(k*PI*5);
   const twist=gesture==='shiver'?sin(u*52)*.02:gesture==='wave'?sin(k*PI*6)*.07:0;
      rest+=((extra&&m==='sleep'?1:0)-rest)*(1-Math.exp(-6.1*dt));
   const target=moveLean+twist+.093*spin*amin+(drag?clamp(f.tilt,-35,35)*.013:side||f.activity?0:f.tilt*.005)+(1-abs(turn))*(.018*sin(t*1.93)+clamp(f.look[0]*f.facing,-5,5)*.004)*amin;
   sway+=(target-sway)*(1-Math.exp(-18*dt));
   const pivot=drag?127:251;
   const s=zoom*clamp(sx,.981,1.025)*flip;
   const drawX=300+spin*11*amin+(drag?0:sin(t*1.6)*2*amin*(1-weight)*(1-grounded))+(gesture==='shiver'?4*sin(u*44):0);
   const drawY=565-(255-pivot)*zoom-elev;
   c.clearRect(0,0,600,600);c.save();
   c.translate(drawX,drawY);c.rotate(sway*(1-weight)*(1-grounded));
   if(weight)c.transform(1,0,-sway*weight,1,0,0);
   c.scale(s,zoom*clamp(sy,.969,1.026));c.translate(-center,-pivot);
   prepare(f);
   if((moving||side||f.activity) && !rig)rig=makePuppet(character,sprites[1],pts[1]);
   if(side)rig.profileDraw(c,f);
   else if(f.activity){
     rig.play(c,f,()=>drawFace(c,character,pts[1],pts[1],f,1),f.puzzle);
   }else{
     if(extra)c.drawImage(sprites[1],...character.crop);
     else c.drawImage(sprites[idx],0,0,256,256);
     drawFace(c,character,p,pts[1],f,flip);
   }
   const D=c.getTransform(),mid=side?128+turn*6:(p[0]+p[2])/2,eye=side?pts[1][1]:(p[1]+p[3])/2;
   const map=(x,y)=>[D.a*x+D.c*y+D.e,D.b*x+D.d*y+D.f];
   const [hx,hy]=map(mid,eye-20);
   c.restore();
   const radius=extra?Math.max(140,Math.min(165,(p[2]-p[0])*zoom*1.78)):Math.min(169,zoom*(p[8]-p[6])*.39);
   const jaw=map(mid,chin0+eye-pts[1][1])[1],top0=map(mid,p[7])[1];
   const amount=wave(1-abs(turn))*(1-rest);
   const scale=portrait.draw(jaw,hx,amount,top0);
   const adjust=v=>v+(v-jaw)*(scale-1);
   return scene.draw(f,{headX:hx,headY:adjust(hy),headR:radius,rest,top:Math.round(adjust(top0)),eyeY:adjust(map(mid,eye)[1]),index:side?1:idx,profile:f.profile},dt);
  },
  dispose(){dead=true;if(job!==null)cancelIdleCallback(job);job=null;rig?.dispose();rig=null;sprites.length=0;portrait.dispose();scene.dispose()}
 };
}

