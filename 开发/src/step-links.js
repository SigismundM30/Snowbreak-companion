// Preserve each costume's stocking bands and shoe decorations. Side poses
// share one continuous leg outline, with a rigid shoe hinged at the ankle.
import {limbGuide} from './limb-guide.js';
const {cos,sin,sqrt,hypot,min,max,abs}=Math;
const clamp=(x,l=0,u=1)=>max(l,min(u,x));
const blend=(a,b,t)=>a+(b-a)*t;
const ease=t=>(t=clamp(t),t*t*(3-2*t));
const R=3;
const rgba=(c,a=1)=>'rgba('+c.join(',')+','+a+')';
const mix=(a,b,t)=>a.map((v,i)=>Math.round(blend(v,b[i],t)));
// These ornaments protrude from the source ankle. Preserve their ink
// separately, otherwise a wing or ribbon gets smeared across the shin.
// Each costume lists the left and right pivots in the 256-unit artwork,
// followed by the local cut line in the left-facing ankle patch.
const cuffs={
  qlyfe:{trim:[229,241,114.9,140.5],pivots:[[111.2,236],[143.9,236]],x:1.4,y:-3.3,
    cut:[-2.8,-6,-1.8,-7,1,-5,3,-1.5,3.3,3,0,5,-2.9,3,-3.6,-.4]},
  qkatya:{trim:[236,244,122.3,144.3],pivots:[[119,240],[147.8,240]],x:1.8,y:-1.55,
    cut:[-3.6,-3,-1.7,-4,2.4,-3.5,3.5,-2,3.6,2,1.1,4,-2.6,3.3,-3.8,1]},
  qtess:{trim:[229.5,246.8,113.1,133.7],pivots:[[109.4,238.3],[137.1,238.3]],x:2.8,y:2.6,
    cut:[-8.5,-6.8,-7.4,-8.7,-4.5,-8.9,-1.3,-6.5,.7,-3.3,3.4,-2,3.6,1.9,1,3.4,-1.2,7.3,-5.6,8.2,-7,5.6,-7.1,3.1,-9.8,.8,-9.5,-3.1,-7.5,-4.2]},
  ccherno:{trim:[231.5,244.7,117.4,147.1],pivots:[[115.7,236.3],[148.6,236.3]],x:.94,y:-2.36,
    cut:[-8.8,-2.9,-6.9,-4.8,-3.5,-4.5,1.2,-2.8,1.1,1.5,-3.2,6.8,-6.9,7.7,-8.5,5.4,-6.5,1.9,-8.5,-.1]}
};
// Wing tips belong to the shoe and rotate around its ankle.
for(const id of ['cclorina3','cclorina4']){
  cuffs[id]={trim:[225,243,111,145],pivots:[[112,237],[144,237]],x:1.5,y:-2,
    cut:[-10,-11,-6,-9,1,-2,4,-1,5,3,2,6,-3,4,-8,1,-10,-5]};
}
function ankleTrim(ctx,part,ornament,sock){
  const {layer,x,y,index}=part;
  const [ax,ay]=ornament.pivots[index];
  ctx.save();ctx.translate(-sock+ornament.x,ornament.y);
  ctx.beginPath();
  for(let i=0;i<ornament.cut.length;i+=2)ctx.lineTo(ornament.cut[i],ornament.cut[i+1]);
  ctx.closePath();ctx.clip();
  if(index)ctx.scale(-1,1);
  ctx.drawImage(layer,x-ax,y-ay,layer.width/R,layer.height/R);
  ctx.restore();
}
// Cache the colour of both stocking outlines and sample the actual leg
// silhouette rather than stretching the transparent corners of its cutout.
export function boot(part,role){
  const {layer,y,bone,anchor}=part;
  const ay=bone.ankle[1];
  const ctx=layer.getContext('2d');
  const rows=ctx.getImageData(0,0,layer.width,layer.height);
  const rgb=(u,v)=>{
    const i=(clamp(Math.round(v),0,rows.height-1)*rows.width+clamp(Math.round(u),0,rows.width-1))*4;
    return [rows.data[i],rows.data[i+1],rows.data[i+2],rows.data[i+3]];
  };
  const r0=Math.round((anchor-y)*R),r1=Math.round((ay-y)*R);
  const ornament=cuffs[role.id];
  const strap=role.id==='cmauxir';
  // The vertical T-strap crosses the ankle pivot. Sample skin underneath
  // it so the strip and the rotating shoe don't each carry half a strap.
  function sample(a,b,t,v){
    if(strap&&v>=r1-13&&v<=r1+5&&abs(t-.5)<.202)t=t<.5?.264:.74;
    const pos=blend(a,b,t),col=pos|0,k=pos-col;
    const i=4*(v*rows.width+col),j=min(i+4,(v*rows.width+b)*4);
    const d=rows.data;
    return [blend(d[i],d[j],k),blend(d[i+1],d[j+1],k),blend(d[i+2],d[j+2],k),d[i+3]];
  }
  function clipped(a,b,v){
    if(ornament){
      const [first,last,left,right]=ornament.trim;
      const h=v/R+y;
      const k=ease(h-first+1)*ease(last+1-h);
      if(part.index)b=Math.round(blend(b,min(b,(right-part.x)*R),k));
      else a=Math.round(blend(a,max(a,(left-part.x)*R),k));
    }
    return {a,b,v};
  }
  const info=[];
  for(let v=r0;v<=r1-3;v++){
    let a=0,b=rows.width-1;
    while(a<b&&rows.data[(v*rows.width+a)*4+3]<136)a++;
    while(b>a&&rows.data[(v*rows.width+b)*4+3]<136)b--;
    info.push(clipped(a,b,v));
  }
  const widths=info.map(r=>(r.b-r.a)/R).sort((a,b)=>a-b);
  const width=clamp(widths[Math.floor(widths.length*.56)]*.94,13,19.1);
  const row=info[Math.floor(info.length*.53)];
  const pick=(k)=>rgb(blend(row.a,row.b,k),row.v).slice(0,3);
  const nominal=clamp((bone.knee[1]-anchor)/(bone.ankle[1]-anchor-1),.22,.72);
  const fill=pick(.5);
  const deep=role.colors?.[2]||'#574957';
  const dark=[1,3,5].map(n=>parseInt(deep.slice(n,n+2),16));
  const edge=mix(mix(pick(.065),pick(.93),.5),dark,.76);
  const strip=document.createElement('canvas');
  strip.width=48;strip.height=info.length;
  const g=strip.getContext('2d');
  const data=g.createImageData(strip.width,strip.height);
  // The two bridal panels cross the leg above the boot. Keep them on
  // the hem, not as a red mark that follows the knee.
  const clean=role.id==='qchenxing'?228.4:role.id==='qyao'?232:0;
  const first=clamp(Math.round((clean-anchor)*R),0,info.length-1);
  for(let k=0;k<info.length;k++){
    const {a,b,v}=info[max(k,first)];
    for(let u=0;u<strip.width;u++){
      const j=4*(k*strip.width+u);
      const t=u/(strip.width-1);
      const col=sample(a,b,.118+.764*t,v);
      const c=col[3]>110&&b-a>18?col.slice(0,3):fill;
      const shade=1-.13*(2*t-1)**2;
      for(let i=0;i<3;i++)data.data[j+i]=Math.round(c[i]*shade);
    }
  }
  // Use a quiet row near the original joint. Keep straps and buckles
  // on one side of the fold and feather only the material at the bend.
  let best=Infinity,q=nominal;
  for(let k=Math.ceil((nominal-.17)*strip.height);k<(nominal+.17)*strip.height;k+=2){
    const t=k/strip.height;
    if(t<.22||t>.72)continue;
    let score=48*abs(t-nominal),n=0,total=0;
    const center=(k*strip.width+24)*4;
    const half=max(3,Math.round(strip.height*.078));
    for(let v=k-half;v<=k+half;v+=3)for(let u=5;u<47;u+=6){
      const j=4*(v*strip.width+u);
      for(let a=0;a<3;a++)total+=abs(data.data[j+a]-data.data[center+a]);
      n+=3;
    }
    score+=total/n;
    if(score<best){q=t;best=score}
  }
  for(let v=0;v<strip.height;v++){
    const dist=abs(v/strip.height-q);
    for(let u=0;u<strip.width;u++){
      const edge=abs(2*u/(strip.width-1)-1);
      const edgeStart=.51+.27*ease(dist/.43);
      const fade=ease(dist/.091)*(1-ease((edge-edgeStart)/(1-edgeStart)));
      data.data[(v*strip.width+u)*4+3]=Math.round(255*fade);
    }
  }
  const center=(Math.round(q*strip.height)*strip.width+24)*4;
  const joint=[0,1,2].map(i=>data.data[center+i]);
  g.putImageData(data,0,0);
  // Trace the original across the ankle and vamp. Re-project those colours
  // onto a low heel and rounded toe, once per boot. Rotating a rectangular
  // cutout otherwise leaves a triangular cuff sticking out of the shin.
  const shoe=document.createElement('canvas');
  const sock=width*.425,heel=width*.482,toe=width*.89;
  const h=(part.floor??bone.sole[1])-ay;
  const l=-Math.ceil(heel+(ornament?10:2)),top=ornament?-13:-3;
  const W=Math.ceil(toe+2)-l,H=Math.ceil(h+1)-top;
  shoe.width=W*R;shoe.height=H*R;
  const sh=shoe.getContext('2d',{willReadFrequently:true});
  sh.setTransform(R,0,0,R,-l*R,-top*R);
  const rim=new Path2D();
  rim.moveTo(-sock,-1.1);
  rim.bezierCurveTo(-sock,h*.17,-heel,h*.27,-heel,h*.68);
  rim.quadraticCurveTo(-heel,h-.53,-heel*.48,h-.53);
  rim.lineTo(toe*.56,h-.53);
  rim.bezierCurveTo(toe*.88,h-.53,toe,h*.82,toe,h*.68);
  rim.bezierCurveTo(toe,h*.4,sock*1.14,h*.46,sock,-1.1);
  const raw=sh.createImageData(sh.canvas.width,sh.canvas.height);
  for(let j=(-top-2)*R;j<raw.height;j++){
    const q=clamp((j/R+top)/h);
    const v=clamp(Math.round(r1+min(.93*h,j/R+top)*R),0,rows.height-1);
    let a=0,b=rows.width-1;
    while(a<b&&rows.data[(v*rows.width+a)*4+3]<147)a++;
    while(b>a&&rows.data[(v*rows.width+b)*4+3]<147)b--;
    ({a,b}=clipped(a,b,v));
    const start=-blend(sock,heel,ease(q*2.7)),end=blend(sock,toe,ease((q-.04)*1.5));
    // Match the scale of the calf material above the ankle, then expand
    // to the shoe. The original ink at the edges is already in the rim.
    const inset=blend(.175,.062,ease((j/R+top+.8)/5.2));
    for(let i=0;i<raw.width;i++){
      const t=clamp((l+i/R-start)/(end-start));
      const col=sample(a,b,inset+(1-2*inset)*t,v),dest=(j*raw.width+i)*4;
      const shade=1-.1*(2*t-1)**2;
      for(let n=0;n<3;n++)raw.data[dest+n]=(col[3]>80?col[n]:fill[n])*shade;
      const lap=(1-ease((j/R+top+1.1)/1.6))*(1-ease((abs(2*t-1)-.34)/.48));
      raw.data[dest+3]=255*(1-lap);
    }
  }
  sh.putImageData(raw,0,0);
  sh.globalCompositeOperation='destination-in';sh.fill(rim);
  sh.globalCompositeOperation='source-over';
  sh.strokeStyle=rgba(edge);sh.lineWidth=1.1;sh.lineCap='round';sh.stroke(rim);
  if(ornament)ankleTrim(sh,part,ornament,sock);
  // Follow the projected sole, including the upturned tip, for every pitch.
  const data0=sh.getImageData(0,0,shoe.width,shoe.height).data;
  const sole=[];
  let bottom=0;
  for(let u=0;u<shoe.width;u++){
    for(let v=shoe.height-1;v>=0;v--){
      if(data0[(v*shoe.width+u)*4+3]<113)continue;
      const dy=top+(v+1)/R;
      sole.push(l+(u+.5)/R,dy);bottom=max(bottom,dy);break;
    }
  }
  function clearance(angle,p,d){
    const a=sin(angle)*d*(.78+.22*p),b=cos(angle);
    let depth=0;
    for(let i=0;i<sole.length;i+=2)depth=max(depth,sole[i]*a+sole[i+1]*b);
    return depth-bottom;
  }
  const tint=document.createElement('canvas');
  tint.width=shoe.width;tint.height=shoe.height;
  const s=tint.getContext('2d');
  s.drawImage(shoe,0,0);s.globalCompositeOperation='source-atop';
  s.fillStyle='#221f4e3b';s.fillRect(0,0,shoe.width,shoe.height);
  // Follow each outfit's thigh proportion, with a small chibi allowance
  // for short hemlines and the exposed round knee during deep flexion.
  const thigh=blend(.51,clamp(limbGuide[role.id]?.[1]??.51,.46,.52),.72);
  return {width,edge,fill:joint,strip,shoe,tint,l,top,W,H,clearance,q,thigh,strap};
}

export function kneePose(part,g,side,step,center){
  const {bone,anchor}=part;
  const [ax,ay]=bone.ankle;
  const {fore,lift,roll,pivot=0}=step;
  const p=g.side,d=g.direction,run=g.run;
  const width=g.reach||14.5+run*4.75;
  const f=g.weight*ease(p*1.24);
  const restHip=part.socket??min(196,anchor-7);
  // A resting stance is wider than a running lane. Never squeeze both
  // heels onto one axis just because the torso has turned before a step.
  const hipX=blend(bone.hip[0],center+side*1.95,p*(.47+.53*f))+(g.hips||0);
  // Both sockets transfer load together inside the covered part of the
  // thigh. Never move the grounded boot to accommodate a long stride.
  const extension=cos((g.cycle||0)*2*Math.PI)**6;
  const hipY=restHip+(g.drop||0)+f*(.59+1.59*run)*extension;
  const angle=d*(roll*f+.33*pivot);
  const height=clamp((ay-restHip)*.113,4.1,5.5)*(1+run*.83);
  const rise=blend(lift*height*f,7.7+run*1.65,pivot);
  const ankleY=ay-rise-(angle?part.trim.clearance(angle,p,d):0);
  // During heel and toe contact the ankle travels around the support.
  const rollX=sin(angle)*((part.floor??bone.sole[1])-ay)*.81*max(0,1-1.6*lift);
  const restX=blend(ax,center+side*7.8,p);
  const ankleX=blend(restX,center+side*1.4,f)+d*fore*f*width+rollX;
  const dx=ankleX-hipX,dy=ankleY-hipY,r=hypot(dx,dy)||1;
  // Two-link IK, always on the forward branch. Near extension a small
  // compliant zone avoids locking a knee or snapping it the other way.
  const length=hypot(ay-restHip+(part.hemLift||0),10.35);
  const excess=length-r,soft=.5*(excess+sqrt(excess*excess+.85));
  // A raised knee still needs to fold in a braking step. Scaling only
  // by speed compresses the shin as the lifted sole moves around its mate.
  const flex=blend(f,1,ease(p*1.55)*ease(rise/4.1));
  const bend=min(length*.396,sqrt(3.0+soft*(length+r)*.25))*flex;
  const along=part.trim.thigh;
  const kx=hipX+along*dx+d*bend*dy/r;
  const ky=hipY+along*dy-d*bend*dx/r;
  return {hipX,hipY,kx,ky,ankleX,ankleY,angle};
}

export function profileLeg(c,part,g,side,pose){
  const {anchor}=part;
  const {hipX,hipY,kx,ky,ankleX:x,ankleY:y,angle}=pose;
  const {width,strip,shoe,l,top,W,H,fill,edge}=part.trim;
  const p=g.side,d=g.direction,far=side===d;
  const ink=far?mix(edge,[30,28,62],.21*p):edge;
  // Join the two offsets at their actual inside intersection. Simply
  // joining their corners with a cubic produces a loop behind the knee.
  const hx=kx-hipX,hy=ky-hipY,vx=x-kx,vy=y-ky;
  const thigh=hypot(hx,hy)||1,lower=hypot(vx,vy)||1;
  const ux=hx/thigh,uy=hy/thigh,wx=vx/lower,wy=vy/lower;
  const dot=clamp(ux*wx+uy*wy,-.57,1),turn=ux*wy-uy*wx;
  const span=width*.486,off=d*span;
  const tx=off*uy,ty=-off*ux,nx=off*wy,ny=-off*wx;
  const cut=span*abs(turn)/(1+dot);
  const inset=clamp((anchor-hipY+(g.drop||0)-4.2)/max(1,hy),.13,.62);
  const upper=min(thigh,max(cut+4,thigh*(1-inset)));
  const sx=kx-ux*upper,sy=ky-uy*upper;
  // A deep pointed hem exposes only the inside edge of each thigh.
  // Taper the covered end while the skirt is still facing the viewer.
  const topWidth=1.04-.67*ease((anchor-214)/7)*(1-ease(p));
  const ix=kx-(tx+nx)/(1+dot),iy=ky-(ty+ny)/(1+dot);
  const arc=clamp(min(lower-cut,upper-cut)*.51,.75,2.8);
  const rim=new Path2D();
  const size=d*width*.425*(.78+.22*p);
  const ax=size*cos(angle),ay=size*sin(angle);
  const bx=sin(angle),by=-cos(angle);
  const cx=x+1.1*bx,cy=y+1.1*by;
  rim.moveTo(sx+tx*topWidth,sy+ty*topWidth);
  rim.lineTo(kx+tx-ux*upper*.45,ky+ty-uy*upper*.45);
  rim.bezierCurveTo(kx+tx,ky+ty,kx+nx,ky+ny,kx+nx+vx*.35,ky+ny+vy*.35);
  rim.bezierCurveTo(kx+nx+vx*.54,ky+ny+vy*.54,cx+ax+bx*3.2,cy+ay+by*3.2,cx+ax,cy+ay);
  rim.quadraticCurveTo(x-bx*5,y-by*5,cx-ax,cy-ay);
  rim.bezierCurveTo(cx-ax+bx*2.4,cy-ay+by*2.4,ix+wx*(arc+2.3),iy+wy*(arc+2.3),ix+wx*arc,iy+wy*arc);
  rim.quadraticCurveTo(ix,iy,ix-ux*arc,iy-uy*arc);
  rim.lineTo(sx-tx*topWidth,sy-ty*topWidth);
  rim.quadraticCurveTo(sx-ux*span,sy-uy*span,sx+tx*topWidth,sy+ty*topWidth);
  c.save();c.lineCap='round';c.lineJoin='round';
  c.save();c.clip(rim);c.fillStyle=rgba(fill);c.fill(rim);
  const q=part.trim.q;
  const join=q*strip.height,radius=span*1.07;
  const aX=.66*wy+.34*cos(angle),aY=-.66*wx+.34*sin(angle);
  const across=1/(aX*wy-aY*wx);
  c.save();c.transform(aX*across,aY*across,wx,wy,kx,ky);
  c.drawImage(strip,0,join,strip.width,strip.height-join,-radius,-.28,2*radius,lower-.63);
  c.drawImage(strip,0,strip.height-1,strip.width,1,-radius,lower-1.12,2*radius,span*1.75);
  c.restore();
  c.save();c.transform(uy,-ux,ux,uy,sx,sy);
  c.drawImage(strip,0,0,strip.width,join,-radius,-.28,2*radius,upper+.51);
  c.restore();
  if(far){c.fillStyle=rgba([32,29,70],.24*p);c.fill(rim)}
  c.restore();
  c.strokeStyle=rgba(ink);c.lineWidth=1.23;c.stroke(rim);
  c.translate(x,y);c.rotate(angle);c.scale(d*(.78+.22*p),1);
  if(far&&p<1){c.drawImage(shoe,l,top,W,H);c.globalAlpha*=p}
  c.drawImage(far?part.trim.tint:shoe,l,top,W,H);
  c.restore();
  if(part.trim.strap){
    // Join the actual cuff on the calf to the top of the vamp. Follow
    // each tangent independently so the leather bends without a kink.
    const row=(235.13-anchor)*R;
    const at=(row-join)/(strip.height-join)*(lower-.63)-.28;
    const u=kx+wx*at,v=ky+wy*at;
    const tipX=x+d*.52*cos(angle)-2.48*sin(angle);
    const tipY=y+d*.52*sin(angle)+2.48*cos(angle);
    c.save();c.lineCap='butt';
    c.beginPath();c.moveTo(u,v);
    c.bezierCurveTo(u+wx*2.5,v+wy*2.5,tipX+bx*2.5,tipY+by*2.5,tipX,tipY);
    c.lineWidth=3.45;c.strokeStyle='#211b25';c.stroke();
    c.lineWidth=1.58;c.strokeStyle=far?'#363345':'#44404a';c.stroke();
    c.restore();
  }
}
