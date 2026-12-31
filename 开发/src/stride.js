import {boot,kneePose,profileLeg} from './step-links.js';
import {classicData} from './stride-classic.js';
import {strideData} from './stride-data.js';
const {min,max,sin,cos,PI,abs}=Math;
const smooth=t=>t*t*(3-2*t);

// Keep the travel hold in sync with the turn rendered on screen.
export const REVERSAL_RATE=5.75;

// Track the distance the kit actually placed on the stage. A stalled walk,
// capped frame rate or change of desktop scale must not make the feet race.
export function odometer(){
  let previous=null, cycle=.75, direction=1, weight=0, run=0, decel=null;
  return (body,f,dt,stageScale,rigged)=>{
    const moving=f.mode==='walk'||f.mode==='run';
    const here=body?.toStage?.(128,256);
    const dx=here && previous ? here.x-previous.x : 0;
    const dy=here && previous ? here.y-previous.y : 0;
    previous=here;
    const pixels=Math.hypot(dx,dy);
    const travel=pixels/max(.08,stageScale);
    const active=moving && travel>.001;
    let settling=0;
    if(active){
      decel=null;
      const next=abs(dx)>.01?Math.sign(dx):Math.sign(f.facing)||direction;
      if((rigged?!weight:weight<.01)||next!==direction){
        cycle=.75;
        weight=0;
      }
      direction=next;
      const rate=f.mode==='run'?1:0;
      run+=(weight?1-Math.exp(-dt*10):1)*(rate-run);
      // A full left/right cycle advances four times the stance reach.
      const length=rigged?58+run*19:60+run*18;
      cycle=(cycle+min(travel/length,dt*(1.38+run*1.12)))%1;
      // During walk-to-run acceleration, keep the planted reach while the
      // pace ramps up. Preserve the measured phase through both speed changes.
      const fast=rigged?smooth(max(0,(run-.7)/.3)):run;
      const target=min(1,travel/(dt*(42+fast*61)));
      weight+=(target-weight)*(1-Math.exp(-dt*18));
    }else if(weight&&(moving||f.mode==='idle')){
      // Unload the rear heel first. On a reversal, finish this shortened
      // step before the other foot takes over. A still pet never marches.
      decel??={elapsed:0,start:weight};
      decel.elapsed+=dt;
      settling=min(1,decel.elapsed/(f.intent?.152:.237));
      weight=decel.start*(1-smooth(settling));
      if(weight<.006)weight=0;
    }else{weight=0;decel=null}
    f.gait={cycle,direction,weight,run,settling,settleWeight:decel?.start||0};
  };
}

// In stance, the shoe travels backwards at ground speed. The other leg
// folds, passes the planted foot and rolls from toe-off to heel strike.
export function foot(g,side){
  const t=(g.cycle+(side===g.direction?0:.5))%1;
  const u=max(0,t*2-1);
  // The seven terminals have their own rigid legs and contact clock.
  if(!g.side){
    const push=sin(PI*(u+.058*g.run*sin(PI*u)));
    const fore=t<=.5?1-4*t:2*smooth(u)-1-2*u*(1-u)*(1-2*u);
    const tuck=sin(PI*(g.settling||0))*max(0,-fore);
    return {fore,lift:push*push+.45*tuck,roll:push*(.19+.45*cos(PI*u))+.19*tuck};
  }
  // Enter and leave the swing at stance speed. The heel folds behind a
  // running knee before the foot passes under the chest, never at impact.
  const wave=sin(PI*u),run=g.run;
  const fore=t<=.5?1-4*t:2*smooth(u)-1-2*u*(1-u)*(1-2*u)-(.06+.16*run)*wave*wave;
  const push=sin(PI*(u+(.032+.047*run)*wave));
  // The contact leg stays put while the other steps around it. A paused
  // stride used to lift the trailing heel as well as the airborne shoe,
  // then merge the two at the instant the pelvis turned through centre.
  const cross=smooth(max(0,min(1,-side*g.direction*fore)));
  const pivot=t<.5?0:(g.settleWeight||0)*sin(PI*(g.settling||0))*smooth(min(1,g.side/.48))*(.28+.72*cross);
  // Roll off the toe only at the end of support. A light heel strike
  // settles before the weight of the torso passes over the ankle.
  const toe=t<.66?smooth(max(0,(t-.312)/.348)):smooth(max(0,(.88-t)/.22));
  const entry=t<.5?t+1:t;
  const heel=entry<.936?smooth(max(0,(entry-.775)/.161)):smooth(max(0,(1.085-entry)/.149));
  const roll=(.48+.385*run)*toe-(.108+.077*run)*heel;
  return {fore,lift:push*push,roll,pivot};
}

// Back panels hidden by the joined legs in the source drawing. The small
// inset extends the lining between the moving legs, never past the exterior.
const linings={
  qlyfe:[107,145,225,'#595da1','#aeaee0'],
  qfenny:[100,141,224,'#95646a','#f0cbc1'],
  qchenxing:[106,137,226,'#7e1821','#e32e2a'],
  qkatya:[114,151,251,'#7992db','#d0d4f6'],
  qmarian:[103,144,232,'#a76972','#e4c2c4'],
  qacacia:[103,140,222,'#6668b5','#c3c4ec'],
  qyao:[109,149,236,'#551610','#a62b1c'],
  qtess:[103,142,223,'#a3749e','#ebd4e3'],
  cnita:[108,152,221,'#85213e','#c23357'],
  cyao:[107,151,221,'#a95a39','#df7842'],
  cmarian:[109,156,247,'#93889f','#e2d9e5'],
  cacacia2:[109,152,221,'#665e7d','#b4aacd'],
  cenya:[108,152,222,'#472e4c','#754875']
};
const R=3;
function plate(x,y,w,h){
  const layer=document.createElement('canvas');
  layer.width=R*w;layer.height=R*h;
  const c=layer.getContext('2d');
  c.setTransform(R,0,0,R,-R*x,-R*y);
  return {layer,c};
}
function cut(path){
  const p=new Path2D();
  for(let i=0;i<path.length;i+=2)p.lineTo(path[i],path[i+1]);
  p.closePath();
  return p;
}
function bounds(path){
  const xs=path.filter((_,i)=>!(i%2)),ys=path.filter((_,i)=>i%2);
  const x=Math.floor(min(...xs))-1,y=Math.floor(min(...ys))-1;
  return {x,y,w:Math.ceil(max(...xs))-x+1,h:256-y};
}
function slice(source,bone,id,index){
  const {x,y,w,h}=bounds(bone.path);
  const {c,layer}=plate(x,y,w,h),shape=cut(bone.path);
  c.save();c.clip(shape);
  c.drawImage(source,0,0,256,256);
  c.restore();
  if(id==='clyfe2'){
    // Rebuild the inside contour hidden by the central tie. The art here
    // is exposed only as the two stockings move away from the tie.
    c.globalCompositeOperation='destination-over';
    c.fillStyle=index?'#4262a8':'#564448';
    c.strokeStyle=index?'#232845':'#29202b';
    const inner=new Path2D(index
      ?'M138.5 211L133.8 211 Q134 224 133.3 231 L134 236 L139 235 Z'
      :'M124 202 L128.5 202 Q128 226 130 234 L127 237 L124 233 Z');
    c.lineWidth=1.45;c.fill(inner);c.stroke(inner);
  }
  // Some hems are diagonal. Keep the full seam attached, including the
  // short tip on the outer thigh, before the first moving joint.
  let anchor=bone.hip[1];
  for(let i=1;i<2*bone.seam;i+=2)anchor=max(anchor,bone.path[i]);
  return {layer,shape,bone,x,y,w,anchor,index};
}

// The hem stays attached to the original costume. Map the thigh and shin
// between their joint centres and rotate the entire shoe about the ankle.
function limb(c,part,g,side){
  const {layer,bone:{knee,ankle,sole},x,y,w,anchor:hy}=part;
  const ky=knee[1],[ax,ay]=ankle;
  const {fore,lift,roll}=foot(g,side);
  const len=ay-hy, d=g.direction, a=g.weight;
  const profile=g.side||0, stride=g.tap?.[side];
  const reach=min(16+4.5*g.run,(sole[1]-hy)*.5);
  const liftY=stride?stride.lift:lift*min(len*.41,8+g.run*5.5)*a;
  const angle=stride?stride.angle:d*roll*a*(1.06+.52*g.run);
  const drop=g.drop||0, hips=g.hips||0;
  const offset=side*(3.2+3.2*d*side*fore);
  const ankleX=stride?stride.x:(offset*(1-profile)+d*fore*reach*profile)*a;
  const ankleY=-liftY;
  const ratio=(ky-hy)/len;
  // During recovery the knee leads while the heel folds back. Absorb
  // weight at the hip, leaving the other ankle fixed on the ground.
  const bend=stride?0:min(len*.30,liftY*.79+max(0,drop)*.7);
  const kneeX=hips*(1-ratio)+ankleX*ratio+d*bend;
  const kneeY=drop*(1-ratio)+ankleY*ratio;
  function link(start,end,x1,y1,x2,y2,from,to){
    c.save();
    c.translate(x1,start+y1);
    c.transform(1,0,(x2-x1)/(end-start),1+(y2-y1)/(end-start),0,0);
    c.drawImage(layer,0,(from-y)*R,w*R,(to-from)*R,x,from-start,w,to-from);
    c.restore();
  }
  // The ankle overlap covers the rotating upper edge of the shoe.
  const cover=.8+abs(sin(angle))*9;
  c.save();
  c.translate(ax+ankleX,ay+ankleY);
  c.rotate(angle);
  if(profile)c.transform(1+.075*profile,0,d*profile*.22,1,0,0);
  c.drawImage(layer,0,(ay-cover-y)*R,w*R,(256-ay+cover)*R,x-ax,-cover,w,256-ay+cover);
  c.restore();
  // Round the knee contour between the thigh and calf instead of leaving a
  // sharp hinge. Outer boundaries of all segments meet in the same pose.
  const aY=ky-(ky-hy)*.34,bY=ky+(ay-ky)*.34;
  const ax1=hips*.34+kneeX*.66,ax2=kneeX*.66+ankleX*.34;
  const ay1=drop*.34+kneeY*.66,ay2=kneeY*.66+ankleY*.34;
  const joint=kneeX*.5+.25*(ax1+ax2);
  link(bY,ay,ax2,ay2,ankleX,ankleY,bY-.4,ay+.4);
  link(ky,bY,joint,kneeY,ax2,ay2,ky-.4,bY+.4);
  link(aY,ky,ax1,ay1,joint,kneeY,aY-.4,ky+.4);
  link(hy,aY,hips,drop,ax1,ay1,hy-.4,aY+.4);
  c.drawImage(layer,0,0,w*R,(hy-y+.35)*R,x+hips,y+drop,w,hy-y+.35);
}

// Near the front the original stockings are almost straight. Shear to
// the same ankle target as the bent view and keep the shoe at full height.
function turnFront(c,part,g,pose){
  const {x,y,w,bone,layer}=part;
  const [ax,ay]=bone.ankle;
  const offset=pose.hipX-bone.hip[0],drop=g.drop||0;
  const toe=pose.ankleX-ax+g.direction*g.side*4.6;
  const h=ay-y;
  c.save();c.translate(offset,y+drop);
  c.transform(1,0,(toe-offset)/h,(pose.ankleY-y-drop)/h,0,0);
  c.drawImage(layer,0,0,w*R,(h+.4)*R,x,0,w,h+.4);
  c.restore();
  c.save();c.translate(toe,pose.ankleY);
  c.transform(1,0,g.direction*g.side*.32,1,0,0);
  c.drawImage(layer,0,(h-.4)*R,w*R,(256-ay+.4)*R,x,-.4,w,256-ay+.4);
  c.restore();
}

export function createStride(character,atlas){
  const specs=strideData[character.id]||classicData[character.id];
  if(!specs)return null;
  const {c,layer}=plate(0,0,256,256);
  if(character.crop)c.drawImage(atlas,...character.crop);
  else c.drawImage(atlas,0,0,256,256);
  const legs=specs.map((b,i)=>slice(layer,b,character.id,i));
  // The cut line follows the costume; the two sockets share one pelvis
  // even when a sash hides most of one thigh.
  const seam=min(...legs.map(p=>p.anchor));
  const floor=max(...legs.map(p=>p.bone.sole[1]));
  for(const leg of legs){
    leg.socket=min(196,seam-7);
    leg.floor=floor;
    // The lifted wedding train uses the same offset in profileDraw.
    leg.hemLift=character.id==='cmarian'?3.7:0;
  }
  const holes=new Path2D();
  for(const p of legs)holes.addPath(p.shape);
  c.globalCompositeOperation='destination-out';
  c.fill(holes);
  if(character.id==='cmarian'){
    // Hide the fine seam at the far side of the skirt when the shoes part.
    c.clearRect(131.8,206,2.8,49);
    c.clearRect(143,251.6,7,4.4);
  }
  // A thin strip of the standing stockings lies between the two
  // original masks. Remove it before drawing the inner side of the hem.
  if(character.id==='qkatya')c.clearRect(130.7,225.4,4.2,30.6);
  if(character.id==='qsiris')c.clearRect(99.8,208.1,6.1,25.1);
  if(character.id==='qenya')c.clearRect(101.7,214.8,6.3,9);
  if(character.id==='clyfe2')c.clearRect(126.1,235.1,10.4,20.9);
  const lining=linings[character.id];
  if(lining){
    const [x0,x1,bottom,dark,light]=lining;
    c.globalCompositeOperation='destination-over';
    const tint=c.createLinearGradient(x0,0,x1,0);
    tint.addColorStop(0,dark);tint.addColorStop(.44,light);tint.addColorStop(.7,dark);tint.addColorStop(1,light);
    c.fillStyle=tint;c.beginPath();
    c.moveTo(x0-2,190);c.lineTo(x1+2,190);
    if(character.id==='cmarian'){
      c.lineTo(x1,bottom+3);c.bezierCurveTo(141,251,130,243,122,242);
      c.quadraticCurveTo(116,241,x0,236);
    }else{
      c.lineTo(x1+2,bottom-1);c.quadraticCurveTo((x0+x1)*.5,bottom-3,x0-2,bottom-1);
    }
    c.closePath();c.fill();
    c.strokeStyle=dark;c.lineWidth=1.15;c.stroke();
  }
  const hem=new Path2D();
  const low=Math.max(...legs.map(l=>l.anchor));
  const corners=legs.flatMap(({bone:b})=>b.path.slice(0,b.seam*2));
  const stop=corners.at(-2);
  hem.moveTo(corners[0]-11,low-26);hem.lineTo(corners[0]-10,corners[1]+2.2);
  for(let j=0;j<corners.length;j+=2)hem.lineTo(corners[j],corners[j+1]+.6);
  hem.lineTo(stop+10,corners.at(-1)+2.2);hem.lineTo(stop+11,low-26);
  hem.closePath();
  let pivot;
  return {
    layer,c,hem,
    prepare(){for(const leg of legs)leg.trim??=boot(leg,character)},
    seam,
    cap:Math.max(...legs.map(l=>l.anchor)),
    hub:(legs[0].bone.hip[0]+legs[1].bone.hip[0])*.5,
    leg(ctx,g,i){
      const part=legs[i],sign=i?1:-1;
      if(g.side==null){limb(ctx,part,g,sign);return}
      if(g.side<.001){
        ctx.drawImage(part.layer,part.x,part.y,part.w,256-part.y);return;
      }
      const x=(legs[0].bone.hip[0]+legs[1].bone.hip[0])*.5;
      part.trim??=boot(part,character);
      const step=foot(g,sign);
      const pose=kneePose(part,g,sign,step,x);
      // Both views follow the same ankle while the shoe pivots. Reuse a
      // small plate only while the laces and outer ornaments change sides.
      const blend=smooth(max(0,min(1,(g.side-.155)/.29)));
      if(blend===1){profileLeg(ctx,part,g,sign,pose);return}
      if(!blend){turnFront(ctx,part,g,pose);return}
      const {layer:poses,c:paint}=pivot??=plate(80,175,192,84);
      paint.clearRect(80,175,192,84);
      turnFront(paint,part,g,pose);
      paint.save();paint.translate(96,0);
      profileLeg(paint,part,g,sign,pose);
      paint.restore();
      // Turn the foot before the shin. A short feather follows the roll
      // up the calf; two fading full-leg outlines would show a second heel.
      const cutY=268-92*smooth(blend);
      paint.save();paint.globalCompositeOperation='destination-out';
      for(const s of [1,-1]){
        const ramp=paint.createLinearGradient(0,cutY-s*.9,0,cutY+s*5.4);
        ramp.addColorStop(0,'#0000');ramp.addColorStop(1,'#000');
        paint.fillStyle=ramp;paint.fillRect(s===1?80:176,175,96,84);
      }
      paint.restore();
      ctx.drawImage(poses,0,0,96*R,84*R,80,175,96,84);
      ctx.drawImage(poses,96*R,0,96*R,84*R,80,175,96,84);
    },
    draw(ctx,g){
      ctx.drawImage(layer,0,0,256,256);
      const far=g.direction>0?1:0;
      limb(ctx,legs[far],g,g.direction);
      limb(ctx,legs[1-far],g,-g.direction);
      if(character.id==='clyfe2'){
        // This long blue tie hangs in front of both knees.
        ctx.drawImage(layer,126*R,198*R,11*R,37*R,126,198,11,37);
      }
    },
    dispose(){for(const canvas of [layer,...(pivot?[pivot.layer]:[]),...legs.flatMap(l=>[l.layer,l.trim?.shoe,l.trim?.tint,l.trim?.strip].filter(Boolean))])canvas.width=canvas.height=0}
  };
}
