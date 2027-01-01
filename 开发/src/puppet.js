import {headVolume} from './turn-hair.js';
import {restoreEdges} from './idle-edges.js';
import {tailor,paintArms} from './idle-sleeves.js';
import {costume,idleCat} from './side-coat.js';
import {eyesForTask} from './focus.js';
import {armLinks,armStep} from './travel-arms.js';
import {armData} from './arm-data.js';
import {paintBehind} from './sleeve-back.js';
import {createStride} from './stride.js';
import {profile} from './profile.js';
const {PI,cos,sin,abs,min,max,hypot,atan2}=Math, tau=PI*2, R=3;
const mix=(a,b,t)=>a+(b-a)*t;
const blend=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)];
function armTexture(source,part,id,opposite){
  // Keep the real cutout for the body when the left glove is occluded
  // (Tess’s bouquet) or the left sleeve was painted edge-on (Fenny, Mia).
  const contour=pts=>{
    const p=new Path2D();
    for(let i=0;i<pts.length;i+=2)p.lineTo(pts[i],pts[i+1]);
    p.closePath();return p;
  };
  const shape=contour(part.path);
  let axis=0,dy=0;
  if(opposite){
    axis=part.shoulder[0]+opposite.shoulder[0];
    dy=part.shoulder[1]-opposite.shoulder[1];
    const flip=([x,y])=>[axis-x,y+dy];
    part={...part,elbow:flip(opposite.elbow),wrist:flip(opposite.wrist),
      hand:flip(opposite.hand),path:opposite.path.map((p,i)=>i%2?p+dy:axis-p)};
  }
  let x=256,y=256,X=0,Y=0;
  for(let i=0;i<part.path.length;i+=2){
    const u=part.path[i],v=part.path[i+1];
    x=min(x,u);y=min(y,v);X=max(X,u);Y=max(Y,v);
  }
  const margin=id==='qsiris'||id==='qenya'?5:1;
  x=Math.floor(x)-margin;y=Math.floor(y)-margin;
  const w=Math.ceil(X)-x+margin,h=Math.ceil(Y)-y+margin;
  const sheet=()=>{
    const a=document.createElement('canvas');a.width=w*R;a.height=h*R;return a;
  };
  const canvas=sheet(),upper=sheet();
  const c=canvas.getContext('2d'),d=upper.getContext('2d');
  c.scale(R,R);c.translate(-x,-y);c.save();
  c.clip(opposite?contour(part.path):shape);
  if(opposite){c.translate(axis,dy);c.scale(-1,1)}
  c.drawImage(source,0,0,256,256);c.restore();
  const [a,b]=part.elbow,[u,v]=part.shoulder;
  const rgb=c.getImageData(Math.round((a-x)*R),Math.round((b-y)*R),1,1).data;
  const fabric='rgb('+Array.from(rgb.slice(0,3)).join(',')+')';
  if(id==='qsiris'||id==='qenya'){
    // Her watch and jacket hide the inner half of one sleeve. Keep the
    // accessory on the chest and continue the fabric under the moving cuff.
    const siris=id==='qsiris',trim=siris?'#1c254f':'#923452';
    c.save();c.translate(u,v);c.rotate(-atan2(a-u,b-v));
    c.globalCompositeOperation='destination-out';c.fillRect(-25,-30,50,38.25);
    c.globalCompositeOperation='source-over';
    const cuff=document.createElement('canvas');cuff.width=24;cuff.height=24;
    const q=cuff.getContext('2d');q.translate(12,9);
    q.lineJoin='round';q.lineWidth=1.58;q.strokeStyle=trim;
    const white=q.createLinearGradient(-6,0,6,0);
    white.addColorStop(0,siris?'#adafde':'#e6bace');
    white.addColorStop(.38,'#fff8ff');white.addColorStop(1,siris?'#dcd9ef':'#ffe2df');
    q.fillStyle=white;
    const cap=new Path2D('M-5.6 8.5Q-8 3 -5 -2Q-2 -5.8 3 -4Q7 -3 6.2 4L5.8 8.5Z');
    q.fill(cap);q.stroke(cap);
    q.beginPath();q.moveTo(-6,6.65);q.quadraticCurveTo(1,5.96,5.89,6.65);
    q.strokeStyle=siris?'#549ecc':'#e16385';q.lineWidth=1.2;q.stroke();
    if(a>u){
      const badge=new Path2D(siris?'M-6 -2L4 4L-2 6L-6 4Z':'M0 4.6C-8 .7 -3 -4 0 -.85C3 -4 8 .7 0 4.6Z');
      q.fillStyle=siris?'#49c4df':'#fd99ac';q.fill(badge);
      q.strokeStyle=siris?trim:'#e74a71';q.lineWidth=1.18;q.stroke(badge);
      q.beginPath();q.arc(-2.2,1,.86,0,tau);q.fillStyle=siris?'#ffdd58':'#fff';q.fill();
    }
    c.drawImage(cuff,-12,-9);c.restore();cuff.width=cuff.height=0;
    if(siris&&a<u){
      // The skirt partly hides the left palm in the original frame.
      const [tx,ty]=part.hand;
      c.save();c.translate(tx,ty);c.rotate(-atan2(tx-a,ty-b));
      c.globalCompositeOperation='destination-over';
      c.strokeStyle='#202047';c.lineWidth=1.86;c.lineJoin='round';
      c.fillStyle='#ffedea';
      const palm=new Path2D('M-4.8 -13L-5.4 -2Q-6 5 -1 6Q5 7 5.8 2L5 -12Z');
      c.stroke(palm);c.fill(palm);c.restore();
    }
  }
  d.drawImage(canvas,0,0);d.scale(R,R);d.translate(-x,-y);
  // The sleeve's transverse axis is perpendicular to the bisector of
  // its painted bones. Leave room for the slanted cloth in both crops.
  const [pad,offset]=under[id]?.[u>128?3:2]||[];
  const wide=['qyao','qacacia','cyao','cfritia','ccherno','cfenny','cfenny2','cacacia'].includes(id);
  const bare=['cmauxir','cmarian','cacacia3','cmarian2'].includes(id);
  const span=wide?11:7;
  const bend=pad?(angle(part.shoulder,part.elbow)+angle(part.elbow,part.hand))*.5:0;
  const border=pad?Math.ceil(3+(pad+3)*abs(sin(bend))):0;
  for(const q of [c,d]){
    q.save();q.translate(a,b);
    q.rotate(-bend);
    if(q===d)q.scale(1,-1);
    q.globalCompositeOperation='destination-in';
    const edge=q.createLinearGradient(0,pad?-2.4:-.74,0,pad?-.28:bare?4.15:wide?1.32:2.74);
    edge.addColorStop(0,'#0000');edge.addColorStop(1,'#000');
    q.fillStyle=edge;
    if(pad){
      q.fillRect(-80,-3,160,95);q.restore();continue;
    }
    q.beginPath();q.moveTo(-80,7);q.lineTo(-span,5);
    q.bezierCurveTo(-span*.66,-4.2,span*.66,-4.2,span,5);
    q.lineTo(80,7);q.lineTo(80,90);q.lineTo(-80,90);q.closePath();q.fill();q.restore();
  }
  // Detach the thin wedge of neck/strap at the top of a bare shoulder.
  if(!['qlyfe','qtess','qacacia','qeatchel','qenya','qsiris','ccherno','cfenny','cfritia','cmauxir'].includes(id)){
    d.save();d.globalCompositeOperation='destination-in';
    d.translate(u,v);d.rotate(-atan2(a-u,b-v));
    d.beginPath();d.moveTo(-52,5);d.lineTo(-9,5);
    d.bezierCurveTo(-6,-6.8,6,-6.8,9,5);
    d.lineTo(52,5);d.lineTo(52,84);d.lineTo(-52,84);d.closePath();d.fill();d.restore();
  }
  return {canvas,upper,x,y,w,h,shape,...part,fabric,pad,border,offset};
}
// Keep the hand and cuff rigid. The exposed inside of a bent elbow is
// drawn behind both textured bones using the costume's own sleeve colour.
function arm(ctx,part,shoulder,elbow,hand,forearms=null,wrist=null){
  const {canvas,x,y,w,h,shoulder:s,elbow:e,hand:t}=part;
  const join=e[1]-y;
  function bone(a,b,A,B,from,to){
    const tex=b===t?canvas:part.upper;
    const u=b[0]-a[0],v=b[1]-a[1],dx=B[0]-A[0],dy=B[1]-A[1];
    const angle=atan2(dy,dx),length=hypot(dx,dy)/max(1,hypot(u,v));
    ctx.save();ctx.translate(A[0],A[1]);ctx.rotate(angle);
    // Leave the glove rigid if the wrist is foreshortened.
    if(b===t&&(wrist!==null||abs(length-1)>.08)){
      const reach=hypot(u,v),cut=clamp(part.wrist[1]-y,from+2,to-1);
      ctx.save();ctx.scale(length,1);ctx.rotate(-atan2(v,u));
      ctx.drawImage(tex,0,from*R,w*R,(cut-from+1)*R,x-a[0],y+from-a[1],w,cut-from+1);ctx.restore();
      ctx.translate(reach*length,0);ctx.rotate(-atan2(v,u));
      if(wrist){
        const rx=part.wrist[0]-b[0],ry=part.wrist[1]-b[1];
        ctx.translate(rx,ry);ctx.rotate(-wrist);ctx.translate(-rx,-ry);
      }
      ctx.drawImage(tex,0,(cut-2)*R,w*R,(to-cut+2)*R,x-b[0],y+cut-2-b[1],w,to-cut+2);
    }else{
      ctx.scale(length,1);ctx.rotate(-atan2(v,u));
      ctx.drawImage(tex,0,from*R,w*R,(to-from)*R,x-a[0],y+from-a[1],w,to-from);
    }
    ctx.restore();
  }
  ctx.save();ctx.lineJoin=ctx.lineCap='round';
  ctx.strokeStyle=part.line||'#493449';
  ctx.beginPath();ctx.moveTo(...shoulder);ctx.lineTo(...elbow);
  ctx.lineTo(...blend(elbow,hand,.76));ctx.lineWidth=10.3;ctx.stroke();
  ctx.strokeStyle=part.fabric;ctx.lineWidth=8.05;ctx.stroke();ctx.restore();
  // The painted joint can sit off the anatomical pivot. Rotate that
  // offset with the cloth, keeping the wrist and hand anchors unchanged.
  let [ex,ey]=elbow;
  if(part.offset){
    const start=angle(shoulder,elbow),end=angle(elbow,hand);
    const tilt=.5*(start+end),offset=abs(end-start)>PI?-part.offset:part.offset;
    ex+=offset*cos(tilt);ey-=offset*sin(tilt);
  }
  if(part.join){
    const {cap}=part.join,size=part.pad?part.pad+1.7:part.join.size;
    ctx.drawImage(cap,ex-size,ey-size,size*2,size*2);
  }else if(part.pad){
    ctx.save();ctx.beginPath();ctx.arc(ex,ey,part.pad,0,tau);
    ctx.fillStyle=part.fabric;ctx.fill();
    ctx.lineWidth=1.23;ctx.strokeStyle=part.line||'#493449';ctx.stroke();ctx.restore();
  }
  if(part.epaulette){
    // The front painting only includes a small triangle below the cape.
    // Continue the exposed upper arm to the gold shoulder piece.
    ctx.save();ctx.lineCap=ctx.lineJoin='round';
    ctx.beginPath();ctx.moveTo(...shoulder);ctx.lineTo(...elbow);ctx.lineTo(...blend(elbow,hand,.45));
    ctx.lineWidth=12.13;ctx.strokeStyle=part.line;ctx.stroke();
    ctx.lineWidth=9.7;ctx.strokeStyle=part.shaded?'#ddc9cf':'#ffe6db';ctx.stroke();
    ctx.lineWidth=5.35;ctx.strokeStyle='#fffffb36';ctx.stroke();
    ctx.restore();
  }else bone(s,e,shoulder,elbow,0,min(h,join+(part.border||1.7)));
  const lower=()=>bone(e,t,elbow,hand,part.epaulette?join+2.4:max(0,join-(part.border||.75)),h);
  if(forearms)forearms.push(lower);else lower();
  if(part.lining){
    // Join bare elbows inside their original outline. On the unbent
    // sprite the stray seam here is hidden by a glove or the skirt.
    const [color,shade,r]=part.lining;
    const fill=part.shaded?shade:color;
    const g=ctx.createRadialGradient(ex,ey,0,ex,ey,r);
    g.addColorStop(0,fill);g.addColorStop(.52,fill+'ed');g.addColorStop(1,fill+'00');
    ctx.save();ctx.fillStyle=g;ctx.fillRect(ex-r,ey-r,2*r,2*r);ctx.restore();
  }
}
const clamp=(v,lo=0,hi=1)=>min(hi,max(lo,v));
const smooth=v=>(v=clamp(v),v*v*(3-2*v));
const angle=(a,b)=>atan2(b[0]-a[0],b[1]-a[1]);
const distance=(a,b)=>hypot(b[0]-a[0],b[1]-a[1]);
const point=(a,l,r)=>[a[0]+l*sin(r),a[1]+l*cos(r)];
function swing(ctx,part,origin,upper,lower,k,depth=1){
  const {shoulder:s,elbow:e,hand:h}=part;
  const a=mix(angle(s,e),upper,k),b=mix(angle(e,h),lower,k);
  const mid=point(origin,distance(s,e),a);
  const end=point(mid,distance(e,h)*mix(1,depth,k),b);
  paintArms(ctx,part,origin,mid,end);
}
// The resting sleeve in a front view is already foreshortened. Recover a
// little of the upper link at the side, without stretching the glove. The
// cape on Nita's portrait hides the top of the arm below the epaulette.
const elbowLining={
  qlyfe:['#fceeed','#d9ceda',4.25],
  qfenny:['#ffe4da','#e4c8c6',6.75],
  qkatya:['#fce6e3','#dfccd0',4.58],
  qsiris:['#ffefee','#e1d1d7',4.71]
};
function travelArm(v,id){
  const part={...v,...armLinks(v,id),lining:elbowLining[id],epaulette:id==='cnita'};
  if(part.epaulette){part.pad=0;part.offset=0}
  if(id==='qsiris')part.pad+=.72;
  if(id==='qmia'){part.pad=5.75;part.fabric='#fff3ee'}
  return part;
}
// Match the shade on the far boot. Cache only the two cropped sleeve
// textures. Body, hair, gloves and the original prop rig stay untouched.
function shadeArm(part){
  function shade(src){
    const out=document.createElement('canvas');
    out.width=src.width;out.height=src.height;
    const c=out.getContext('2d');
    c.drawImage(src,0,0);
    c.globalCompositeOperation='source-atop';
    c.fillStyle='rgba(39,35,81,.165)';c.fillRect(0,0,out.width,out.height);
    return out;
  }
  return {...part,shaded:true,canvas:shade(part.canvas),upper:shade(part.upper)};
}
// A two-link elbow follows a wrist point on the cube. Only shorten the
// projected forearm as the wrist moves towards the viewer. Blend in angle
// space, otherwise the hand passes through the elbow on the way up.
// Solve in arm-local angle space. The pole stays on one side through
// the whole gesture. Hands close to a shoulder have a depth offset,
// otherwise the two projected links can fold onto the exact same point.
// Soften the law-of-cosines limit to avoid a snap near full extension.
export function locateGrip(v,target,s,k,outer=false){
  const p=v.shoulder,u=distance(p,v.elbow),l=distance(v.elbow,v.hand);
  const x=s*(target[0]-p[0]),y=target[1]-p[1];
  const cross=smooth((-x-2)/13);
  const Y=mix(7+(y-7+hypot(y-7,4))*.5,y,cross);
  const d=hypot(x,Y),length=l*.84;
  const bend=(d*d+u*u-length*length)/(2*d*u);
  const flex=Math.acos(clamp((1+bend-hypot(1-bend,.12))*.5,-.07,.996));
  const dir=outer?-1:1;
  const theta=clamp(atan2(x,Y)+dir*flex,outer?-1.18:-1.32,2.04);
  const lift=smooth(-y/19)*(1-cross);
  const solved=mix(theta,Math.acos(clamp((y+.78*l)/u,-.58,.78)),lift);
  // Distribute extra reach over both bones when the source sleeve
  // was painted in perspective. Keep the glove out of this scaling.
  const ul=u+min(.21*u,max(0,(hypot(x,y)-u-l)*.5));
  // Settle the elbow under its shoulder while the lower link has
  // spare reach. Taper on both sides of the projected length limits.
  const ratio=hypot(x-sin(solved)*ul,y-cos(solved)*ul)/l;
  const settle=.18*smooth((ratio-.49)/.28)*smooth((1.28-ratio)/.23);
  const a=solved-settle*sin(solved);
  const nx=sin(a)*ul,ny=cos(a)*ul;
  const dx=x-nx,dy=y-ny;
  const b=atan2(dx,dy);
  const armA=mix(s*angle(p,v.elbow),a,k);
  const elbow=point(p,mix(u,ul,k),armA*s);
  const start=s*angle(v.elbow,v.hand);
  const forward=outer&&b< -2.4?b+tau:!outer&&b>2.4?b-tau:b;
  const armB=mix(start,forward,k);
  const hand=point(elbow,mix(l,hypot(dx,dy),k),armB*s);
  return [elbow,hand];
}
function reachProp(ctx,v,target,s,k,outer=false,forearms=null){
  const [elbow,hand]=locateGrip(v,target,s,k,outer);
  paintArms(ctx,v,v.shoulder,elbow,hand,forearms);
}
const outsideHands=new Map([
  ['摆姿势自拍',3],
  ['小缸喂金鱼',2],['掷铜钱起卦',2],
  ['摇扇乘凉',2],['和小雀对话',2],['对镜补口红',1],['斟茶待客',1]
]);
export function outerReach(name,i){return !!(outsideHands.get(name)&(1<<i))}
function piece(canvas,ctx,y0,y1){
  if(y1>y0)ctx.drawImage(canvas,0,y0*R,256*R,(y1-y0)*R,0,y0,256,y1-y0);
}
// Outline, optional fabric colour, then left/right elbow lining measurements.
// Each pair is [radius, signed offset along the cut], in 256-unit artwork space.
const under={
  qlyfe:['#413d75','#fcedee',[4.94,-1.1],[5.5,1.4]],
  qfenny:['#854949','#ffede5',[7.1,.3],[7.1,-.3]],
  qchenxing:['#803434',null,[7.9,-1.1],[9.6,.8]],
  qkatya:['#45447b',null,[5.5,.2],[5.5,.8]],
  qmarian:['#863e4d',null,[5.9,-.3],[6.4,.7]],
  qsiris:['#202850',null,[4.8,0],[5.4,-.25]],
  qeatchel:['#36316d',null,[9.6,-1],[10.5,1.25]],
  cchen:['#493449',null,[6.2,-.2],[6.5,.3]],
  cnita:['#493449',null,[5.4,-2.15],[5.6,2.3]],
  cyao2:['#381e27',null,[6.8,-2.3],[6.9,1.1]],
  clyfe2:['#152e53',null,[5.9,-.62],[6.4,1.2]],
  cenya:['#493449',null,[5.3,.7],[5.8,-1.9]],
  cfritia2:['#592335',null,[6.2,0],[6.2,.2]],
  qacacia:['#292676'],qmia:['#7f322f'],qyao:['#69222b'],qtess:['#884153'],
  qenya:['#832959'],cfenny:['#4b1c29'],cfritia:['#681f2c'],cbubu:['#311f32'],
  cmarian:['#5c332b'],ctess:['#563237'],cfenny2:['#87491e'],cacacia3:['#4d2d53']
};
function coverSleeves(c,arms,role,head,chest,collar){
  c.save();
  c.globalCompositeOperation='destination-out';
  c.lineJoin='round';c.lineWidth=2.75;
  for(const a of arms){c.fill(a.shape);c.stroke(a.shape)}
  c.globalCompositeOperation='destination-over';
  c.lineJoin=c.lineCap='round';
  paintBehind(c,role.id,head.palette,arms,chest,collar);
  c.restore();
  if(role.id==='cacacia'){
    // A fragment of the blue cuff used to stay behind between the
    // waist and the free lock when the arm lifted away from the hip.
    c.clearRect(94.7,170,5.6,9.2);
    c.clearRect(163.2,171,4.7,6.5);
  }
}
export function makePuppet(role,img,p){
  const rig=createStride(role,img);
  const {c,layer}=rig;
  const head=profile(role,layer,p),volume=headVolume(role.id);
  const data=armData[role.id];
  const mirror=['qtess','qfenny','qmia'].includes(role.id);
  const arms=data.map((v,i)=>armTexture(layer,v,role.id,mirror&&!i?data[1]:null));
  for(const v of arms){
    const [line,fabric]=under[role.id]||[];
    if(line)v.line=line;
    if(fabric)v.fabric=fabric;
    // For a flared sleeve the elbow is wider than the skin underneath.
    // Bake a small rounded lining once and draw it behind the two cuffs.
    const radius={qchenxing:7.05,qyao:7.53,qeatchel:7.6,qtess:6.25,qsiris:5.42,
      qacacia:v.elbow[0]>v.shoulder[0]?8.15:0,cyao:6.93,cchen:6.3,
      cfritia:7.35,ctess:6.12,cacacia2:5.6,cacacia3:5.7}[role.id];
    if(radius){
      const size=Math.ceil(radius+1.2);
      const cap=document.createElement('canvas');
      cap.width=cap.height=2*size*R;
      const brush=cap.getContext('2d');
      brush.scale(R,R);brush.translate(size,size);
      brush.beginPath();brush.arc(0,0,radius,0,tau);
      brush.fillStyle=v.fabric;brush.fill();brush.lineWidth=1.38;
      brush.strokeStyle=v.line||head.palette[2];brush.stroke();
      // A little light on the rounded cloth keeps it from looking flat.
      const light=brush.createLinearGradient(0,-size,0,size);
      light.addColorStop(0,'#ffffff29');light.addColorStop(.64,'#ffffff00');light.addColorStop(1,'#32163438');
      brush.fillStyle=light;brush.fill();v.join={cap,size};
    }
  }
  for(const [i,v] of arms.entries())v.suit=tailor(v,role.id,i);
  const chest=(arms[0].shoulder[0]+arms[1].shoulder[0])*.5;
  const collar=(arms[0].shoulder[1]+arms[1].shoulder[1])*.5;
  const sleeves=arms.map(v=>travelArm(v,role.id)),shadow=[];
  const shoulderY=collar+(role.id==='cmarian2'?-2.6:role.id==='cmarian'?-1.9:0)+(role.id==='cnita'?-13.3:role.id==='clyfe2'?-4:1.05);
  coverSleeves(c,arms,role,head,chest,collar);
  restoreEdges(c,role.id,chest);
  const cat=role.id==='cmauxir'?idleCat(layer):null;
  if(cat)for(const v of arms)v.suit.cat=cat.trim;
  // A front portrait ends at the chin. Taper exposed back locks into
  // the moving nape, leaving the face and any long veil unobstructed.
  const bobCut=['qchenxing','qyao','qenya','cfritia2','rharu','qmarian','cenya','cyao','clyfe2','qenya','cmarian2','qfenny','cbubu','cyao2','cchen','ctess','qacacia','cmauxir','qlyfe','qsiris','cfritia','qmia','qkatya','qtess','rvidya','cvidya2','cvidya3','rlongyan','rclorina','cclorina2','cclorina4'].includes(role.id);
  function nape(c,d,yaw){
    if(!bobCut||yaw<.16)return;
    const k=smooth((yaw-.16)/.69);
    c.translate(head.center,head.bottom);c.scale(-d,1);
    c.beginPath();c.moveTo(-150,-265);c.lineTo(155,-265);c.lineTo(155,-65*k);
    c.lineTo(78,6-35*k);
    c.quadraticCurveTo(71,8-17*k,54,7-10*k);
    c.lineTo(58,6-16*k);
    c.quadraticCurveTo(53,7-9*k,43,8-9*k);
    c.lineTo(45,8-15*k);
    c.quadraticCurveTo(35,9-8*k,27,8-8*k);
    c.lineTo(8,18);c.lineTo(-45,20);c.lineTo(-55,6-7*k);
    c.quadraticCurveTo(-67,6-14*k,-81,6-40*k);c.lineTo(-150,-55*k);
    c.closePath();c.clip();
    c.scale(-d,1);c.translate(-head.center,-head.bottom);
  }
  let coat=null;
  function profileDraw(ctx,f){
    coat??=costume(rig,role,head,chest);
    const g=f.gait,phase=g.cycle*tau,run=g.run;
    const d=Math.sign(f.rotation)||g.direction,far=d<0?0:1;
    const yaw=smooth(abs(f.rotation)),torso=yaw,hip=yaw;
    const moving=clamp(g.weight*1.06),weight=moving*hip;
    const direction=d;
    const stride=cos(phase-.04);
    // Load the bent knee just after contact, extend at push-off.
    const compression=.5+.5*cos(phase*2-.68-.7*run);
    const down=weight*((1.68+run*.97)*compression-.6);
    const drop=down-(role.id==='cmarian'?3.7*hip:0);
    const hips=(128-rig.hub)*hip;
    const lean=d*weight*(.054+.078*run+.012*sin(phase*2-.59)+(.009+.008*run)*stride);
    const wind=d*weight*(.068+.104*run+.034*sin(phase*2-1.34));
    const pivot=rig.seam-5;
    const shoulderAxis=rig.hub-d*2.65;
    const local={...g,side:hip,direction:d,weight:moving,drop};
    // The opposite heel lands as this shoulder swings forward. Drive the
    // elbow relative to the upper arm so it never snaps straight at toe-off.
    function sleeve(i,shaded=false,paint=ctx){
      const part=shaded?(shadow[i]??=shadeArm(sleeves[i])):sleeves[i];
      const s=i?1:-1,beat=i===far?-1:1,drive=cos(phase+.092)*beat;
      const rock=(1.38+.82*run)*weight*drive;
      // Rotate both collar points about the spine. At ninety degrees
      // only stride-dependent shoulder motion separates the two arms.
      const span=1-cos(torso*PI*.5);
      const mount=part.epaulette?1-(1-torso)*(1-torso):torso;
      const sy=mix(part.shoulder[1],shoulderY+(i===far?-.4:.4)-.62*part.extend,mount)-.68*drive*weight;
      const sx=mix(part.shoulder[0],shoulderAxis+s*.75,span)+d*rock*torso+hips+lean*(pivot-sy);
      const pose=armStep(part,phase,beat,d,run,torso,moving);
      paint.save();paint.translate(sx,sy+drop);
      if(i===far)paint.scale(1-.052*torso,1-.052*torso);
      if(part.epaulette&&torso<.4){
        // A low opening under the cape exposes the glove first. The
        // upper arm only becomes visible as it rises past the gold trim.
        const reveal=-3.7-8.3*smooth(torso/.4);
        paint.beginPath();paint.moveTo(-50,reveal-25*s);paint.lineTo(50,reveal+25*s);
        paint.lineTo(50,66);paint.lineTo(-50,66);paint.closePath();paint.clip();
      }
      arm(paint,part,[0,0],pose.elbow,pose.hand,null,pose.wrist);
      coat.trim?.sleeve(paint,i,i===far,torso,pose.elbow);
      paint.restore();
    }
    function body(front){
      ctx.save();
      ctx.translate(rig.hub+hips,pivot+drop);ctx.transform(1,0,-lean,1,0,0);
      ctx.translate(-rig.hub,-pivot);
      coat.draw(ctx,front,d,torso,wind,direction*sin(yaw*PI*.5));
      ctx.restore();
    }
    function crown(rear=false){
      const bob=down*.48+(.42+.46*run)*weight*sin(phase*2-.56);
      const chin=head.bottom-3;
      const offset=hips+lean*(pivot-chin)+(rig.hub-head.center)*.68*torso+d*1.65*torso;
      const tilt=d*weight*(.005+.017*run+.010*cos(2*phase-1.02));
      ctx.save();ctx.translate(head.center+offset,chin+bob);ctx.rotate(tilt);
      volume.orient(ctx,yaw,d);
      if(rear)volume.hair(ctx,yaw,phase,weight,false);
      else{
        ctx.save();volume.skull(ctx,yaw,d);
        ctx.scale(-d,1);ctx.translate(-head.center,-chin);
        nape(ctx,d,yaw);
        head.draw(ctx,f.blink>.50||f.eyeClose>.7,f.talk,yaw,direction,f);
        ctx.restore();
        volume.hair(ctx,yaw,phase,weight,true);
      }
      ctx.restore();
    }
    crown(true);
    coat.train?.draw(ctx,g,d*torso,drop,lean,direction*sin(yaw*PI*.5),phase,f);
    const cover=smooth((torso-.058)/.735);
    if(cover>0)sleeve(far,true);
    body(false);
    ctx.save();ctx.translate(hips,0);
    rig.leg(ctx,local,far);rig.leg(ctx,local,1-far);ctx.restore();
    body(true);
    // The rear sleeve travels behind the bodice but in front of long
    // hair. Reveal the continuing forearm only past the coat contour.
    const axis=rig.hub+hips+lean*(pivot-shoulderY);
    if(cover===0)sleeve(far);
    else coat.edge.front(ctx,d,axis,shoulderY+drop,lean,sleeve,far,cover);
    sleeve(1-far);
    crown();
  }
  function play(ctx,f,face,puzzle){
    const a=f.activity,t=a.age,k=a.amount,dance=a.kind==='dance',cube=a.kind==='cube';
    // Shift one's weight, set the free toe down, then change sides. The
    // wrists, shoulders and head follow the accent at different times.
    const m=a.acting,tempo=m?.pace??1,lead=m?.side??1;
    const phase=t*tau/1.33*(.58+.42*tempo), beat=sin(phase), bounce=cos(2*phase-.15);
    const reach=sin(.5*phase-.49);
    const hobby=a.pose;
    // The collar / mouth spacing belongs to the outfit, including alt skins.
    if(a.kind==='feed')hobby?.align?.(p[4]-chest,p[5]-collar);
    // On a new selection keep the *last real contact point*. Applying
    // the entry curve backwards to a partly lifted hand would accelerate
    // twice and force its wrist through the prop during the return.
    const grip=a.release?.base??k,withdraw=a.release?.weight??1;
    const approach=hobby?.ground?0:11*(1-smooth((grip-.04)/.87));
    const gripWeight=smooth(grip*1.25)*withdraw;
    const opacity=smooth((k-.24)*1.48)*(a.release?smooth((withdraw-.62)/.38):1);
    const shift=((m?.shift||0)+(hobby?(hobby.shift||0):dance?5.4*beat:cube?.55*sin(2.7*t):2.9*lead*sin(t*1.44*tempo)))*k;
    const sway=((m?.lean||0)+(hobby?(hobby.sway||0):dance?.074*sin(phase-.36):cube?.011*sin(2.7*t):.056*lead*sin(t*1.44*tempo-.26)))*k;
    const drop=((m?.drop||0)+(hobby?(hobby.drop||0):dance?1.9+1.9*bounce:cube?.9+.35*sin(t*3):-2.9-.6*sin(t*3*tempo)))*k;
    // Retiming both hands and the atlas preserves each grip on the cube.
    const fraction=t/a.duration;
    const clock=fraction+.24*((m?.turnSpeed||1)-1)*sin(PI*fraction);
    const beatCube=max(0,10*min(clock,1-clock)-1);
    const index=min(3,Math.floor(beatCube)),side=index%2?-1:1;
    const press=sin((beatCube-index)*PI)**2;
    const gripY=collar+21.5+1.55*sin(t*2.1)-1.4*press;
    const gripX=chest+1.25*sin(t*1.45)-.85*press*side;
    const ankles={};
    for(const s of [-1,1]){
      const change=dance?max(0,-s*sin(phase+.20))*k:0;
      const lift=sin(PI*change);
      ankles[s]={x:s*7.5*smooth(change),lift:lift*lift*3.2,angle:-s*change*.055};
    }
    const legs={direction:1,weight:0,run:0,cycle:0,
      tap:ankles,hips:shift,drop};
    function torso(){
      ctx.translate(chest+shift,205+drop);ctx.rotate(sway);ctx.translate(-chest,-205);
    }
    ctx.save();torso();
    ctx.drawImage(cat?.pic||layer,0,0,256,256);
    eyesForTask(ctx,role,p,layer,f);
    face();
    ctx.restore();
    rig.leg(ctx,legs,0);rig.leg(ctx,legs,1);
    // The long front sash goes over the legs but behind a table,
    // instrument or other object resting on the ground.
    if(role.id==='clyfe2'){
      ctx.save();torso();
      ctx.drawImage(layer,126*R,198*R,11*R,37*R,126,198,11,37);
      ctx.restore();
    }
    // The grill has its own contact plane. Its feet are not connected
    // to the shoulders that are turning the skewer above it.
    if(hobby?.stand){
      ctx.save();ctx.translate(chest,collar);
      ctx.globalAlpha*=opacity;
      ctx.lineCap=ctx.lineJoin='round';
      hobby.stand(ctx);ctx.restore();
    }
    ctx.save();torso();
    if(cube && puzzle){
      const j=min(139,Math.floor(clock*140)),size=k*58;
      ctx.drawImage(puzzle,j%14*120,Math.floor(j/14)*120,120,120,gripX-size*.5,gripY-size*.5,size,size);
    }
    function prop(fn){
      if(!fn)return;
      ctx.save();ctx.translate(chest,collar+approach);ctx.globalAlpha*=opacity;ctx.lineCap=ctx.lineJoin='round';
      fn(ctx);ctx.restore();
    }
    const wrists=hobby?[]:null;
    // Place upper arms behind the held object, then draw wrists in front.
    // The rear plane is still in front of the torso and ground props.
    for(const [i,v] of arms.entries()){
      const s=i?1:-1;
      if(hobby){
        const [x,y]=hobby.hands[i];
        const side=hobby.outer?.[i]??outerReach(a.item?.name??a.routine?.name,i);
        reachProp(ctx,v,[chest+x,collar+y+approach],s,gripWeight,side,wrists);
      }else if(cube){
        const active=s===side?press:0,other=s!==side?press:0;
        reachProp(ctx,v,[gripX+s*(18-active*1.8+other*.75),gripY+3.5-active*9.5+other*.9],s,k);
      }else if(dance){
        // One high wave, one low scoop, then a pair of overhead reaches.
        const twin=smooth((cos(.5*phase+.27)-.27)*1.6);
        const lift=.5+.5*s*sin(phase-.17+.22*(tempo-1));
        const upper=.52+.94*lift+.42*twin+.11*reach*s;
        const lower=.97+1.24*lift+.39*twin+.26*s*sin(phase-.86)+.09*cos(phase*2);
        swing(ctx,v,v.shoulder,s*upper,s*min(2.97,lower),k);
      }else{
        swing(ctx,v,v.shoulder,s*(1.76+.16*lead*sin(t*1.44*tempo)*s),s*(2.59+.16*lead*sin(t*1.44*tempo)*s),k);
      }
    }
    prop(hobby?.back);
    if(wrists)for(const draw of wrists)draw();
    prop(hobby?.front);
    ctx.restore();
  }
  return {profileDraw,play,prepare(){
    rig.prepare();coat??=costume(rig,role,head,chest);
  },dispose(){
    cat?.dispose();coat?.dispose();rig.dispose();head.dispose();
    for(const a of shadow)if(a)a.canvas.width=a.canvas.height=a.upper.width=a.upper.height=0;
    for(const a of arms){
      a.canvas.width=a.canvas.height=a.upper.width=a.upper.height=0;
      a.suit.dispose();
      if(a.join)a.join.cap.width=a.join.cap.height=0;
    }
  }};
}
