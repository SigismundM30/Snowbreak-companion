// Project the actual 256-unit cap artwork around the head. The trim and
// badges stay in the original image order, even when facing the other way.
const {min,max,abs,sign}=Math;
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>(t=min(1,max(0,t)),t*t*(3-2*t));
function path(c,d,fill,edge,w=1.45){
  const p=new Path2D(d);
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(p)}
}
function shade(c,y,h,...colours){
  const g=c.createLinearGradient(0,y,0,y+h);
  colours.forEach((v,j)=>g.addColorStop(j/(colours.length-1),v));
  return g;
}

// One projected texture per live native cut-out. The integral boundaries are
// important here: the art is anti-aliased and a second alpha blend leaves
// dark stripes. Only update the texture while the face is actually turning.
const cache=new WeakMap();
const res=3,X0=43,Y0=8,W=172,H=95;
export function releaseCap(a){
  const record=cache.get(a);
  if(!record)return;
  record.pic.width=record.pic.height=0;
  cache.delete(a);
}
function surface(src,yaw,project,bend){
  const {a,u,v,w,h}=src;
  let record=cache.get(a);
  if(!record){
    const pic=document.createElement('canvas');
    pic.width=W*res;pic.height=H*res;
    record={pic,c:pic.getContext('2d'),last:null};
    cache.set(a,record);
  }
  if(yaw===record.last)return record.pic;
  const {c,pic}=record,R=a.width/w;
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,pic.width,pic.height);
  const column=x=>Math.round((project(x)-X0)*res);
  let x=u,left=column(u),rise=bend?bend(u):0;
  for(let end=u+2;end<=u+w+1;end+=2){
    const X=min(u+w,end),right=column(X),drop=bend?bend(X):0;
    if(right<=left){x=X;rise=drop;continue}
    c.setTransform(1,(drop-rise)*res/(right-left),0,1,left,(v-Y0+rise)*res);
    c.drawImage(a,(x-u)*R,0,(X-x)*R,h*R,0,0,right-left,h*res);
    left=right;rise=drop;x=X;
  }
  record.last=yaw;
  return pic;
}
function peak(c,src,d,t){
  const front=src.x-3,toward=d>0?45:60;
  const project=x=>{
    const q=d*(x-front),near=max(0,-q)/toward;
    const arc=50+q*(q>0?.70/(1+.048*q):.76+(103/toward-.76)*near*near);
    return mix(x,128+d*arc,t);
  };
  const bend=x=>{
    const q=max(0,d*(front-x))/toward;
    return t*(12*q-16*q*q);
  };
  const pic=surface(src,d*t,project,bend);
  // The upper rim rolls back over the crown. The short side wall and
  // shadowed locks beneath it are hidden at rest.
  c.save();c.translate(128,0);c.scale(d,1);
  c.globalAlpha*=smooth(t/.5);
  const ink='#201c28';
  path(c,'M-42 51 Q-15 36 29 37 L42 46 L-30 60Z','#302d33',ink,1.25);
  c.save();c.globalCompositeOperation='source-atop';
  path(c,'M-29 71 Q-6 52 42 56 L48 78 Q43 91 14 94 L-3 91 Q-16 86 -25 78Z',
    shade(c,66,28,'#766572','#af9ca8','#bfb2b8','#d7caca00'),null);
  path(c,'M-14 71 Q3 83 -8 90 Q-6 83 -19 71Z M2 72 Q12 80 5 91 Q5 82 -4 77Z',
    shade(c,76,15,'#66505d78','#90808b2e'),null);
  path(c,'M-25 71 Q-16 77 -14 84 M-12 74 Q-1 82 -2 88 M5 77 Q9 82 8 90 M18 80 Q18 87 16 91 M25 85 L24 91',null,shade(c,76,15,'#483b48aa','#68525b5e','#6e596220'),1.15);
  path(c,'M-13 75 L-9 82 M-2 77 L2 83 M15 83 L14 88',null,'#fffaf642',1.08);
  c.restore();
  c.save();c.globalAlpha*=smooth((t-.62)/.32);c.globalCompositeOperation='source-atop';
  path(c,'M41 56 Q51 53 52 63 L55 75 L45 76Z',shade(c,58,17,'#70616b','#d0bec4'),'#483c47',1.08);
  c.restore();
  path(c,'M-49 55 Q-20 51 18 53 L41 70 Q8 76 -42 75 L-48 67Z',
    shade(c,53,22,'#424145','#28272d','#434247','#29262f'),ink,1.44);
  path(c,'M-47 68 Q-28 66 2 66 M-42 72 Q-28 70 -20 70',null,'#25232a',1.35);
  c.restore();
  // Keep the upper crest upright. The projecting visor reaches beyond
  // the forehead instead of being flattened against the hair.
  const pivot=src.y-6,lean=.92*d*t;
  c.drawImage(pic,0,0,W*res,(pivot-Y0+.32)*res,X0,Y0,W,pivot-Y0+.32);
  c.save();c.transform(1,0,lean,1,-pivot*lean,0);
  const p=(x,y)=>project(x)+' '+(y+bend(x));
  c.clip(new Path2D('M'+p(88,64)+' L'+p(177,64)+' L'+p(177,75)+' L'+p(170,74)+' Q'+p(144,90)+' '+p(121,89)+' Q'+p(89,88)+' '+p(89,76)+'Z'));
  c.drawImage(pic,0,(pivot-Y0)*res,W*res,(Y0+H-pivot)*res,X0,pivot,W,Y0+H-pivot);
  c.restore();
  if(t>.34){
    // Polished strap button on the visible side, circular in profile.
    const u=d<0?169.8:94.4;
    c.save();c.translate(project(u)+1.35*lean,71.3+bend(u));
    if(d<0){c.translate(.96*t,-.96*t);c.scale(1+.27*t,1)}
    c.globalAlpha*=smooth((t-.34)/.58);
    c.fillStyle=shade(c,-4,8,'#fff4bf','#edbe80','#b3794e');c.strokeStyle='#513525';c.lineWidth=1.23;
    c.beginPath();c.ellipse(0,0,3.7,3.65,0,0,Math.PI*2);c.fill();c.stroke();
    c.fillStyle='#fff3d4';c.beginPath();c.ellipse(-1,-1.48,1.25,.97,-.5,0,Math.PI*2);c.fill();c.restore();
  }
}
function owl(c,src,d,t){
  const project=x=>{
    const q=(x-src.x)*d;
    // The beak keeps its volume. The hidden eye leaves the visible
    // hemisphere before the thin outer line on the far temple does.
    const arc=q<0?.88*q:.68*min(q,7.5)+.17*max(0,q-32);
    return mix(x,128+d*(47+arc),t);
  };
  const pic=surface(src,d*t,project);
  // The plush strap stays on the head. The front is carried on the brow,
  // rolling the opposite closed eye out of view at the temple.
  c.save();c.translate(128,0);c.scale(d,1);
  c.globalAlpha*=smooth((t-.11)/.72);
  c.save();c.globalCompositeOperation='source-atop';
  path(c,'M-35 59 Q-17 37 12 35 Q36 40 38 64 Q21 60 11 75 Q2 72 -12 76 C-12 74 -27 75 -31 66Z',
    shade(c,38,38,'#49292a','#643d39','#774d46','#653b3771'),null);
  path(c,'M-3 40 Q-19 46 -20 68 Q-18 52 -2 45Z M8 38 Q-7 49 -5 70 Q-11 57 4 39Z',
    shade(c,43,25,'#442327','#4723254c'),null);
  path(c,'M-7 41 Q-27 52 -28 70 M2 39 Q-10 46 -13 64 M9 43 Q-1 59 2 72',null,'#39202687',1.04);
  path(c,'M-22 61 Q-19 53 -16 54 L-18 60Z M-4 60 Q-2 55 1 55 L-1 60Z','#f8b1a530');
  path(c,'M-25 71 Q-14 61 -12 48 M-7 73 Q-5 64 -7 57',null,'#3a212652',1.1);
  c.restore();
  c.restore();
  c.save();c.translate(128,0);c.scale(d,1);
  c.globalAlpha*=smooth(t/.28);
  // The white band pivots with the ear cup and remains behind the mask.
  const e=-52+5*t+49*t*t;
  path(c,'M'+(e-5)+' 89 Q'+(e-5)+' 41 '+(2+e*.3)+' 32 Q'+(16+e*.3)+' 29 '+(17+e*.3)+' 38 Q'+(e+4)+' 46 '+(e+4)+' 89Z',
    shade(c,35,52,'#fff7f2','#ebdcd6','#fff9f0'),'#4d302d',1.58);
  path(c,'M'+(e-2)+' 78 Q'+(e-2)+' 45 '+(9+e*.3)+' 35',null,'#fffcf5',1.92);
  c.restore();
  c.save();c.translate(128,56-4*t);
  c.transform(1,.17*d*t,.19*d*t,1,0,0);c.translate(-128,-56);
  const p=(x,y)=>project(x)+' '+y;
  c.save();
  c.clip(new Path2D('M'+p(79,79)+' L'+p(79,43)+' L'+p(88,39)+' Q'+p(91,30)+' '+p(106,31)+' Q'+p(116,29)+' '+p(128,36)+' Q'+p(137,30)+' '+p(148,32)+' Q'+p(165,29)+' '+p(168,41)+' L'+p(176,42)+' L'+p(176,79)+' Z'));
  // Round the far rim as the upper and lower contours overlap in profile.
  // A rectangular clip here leaves two dark spikes above the eye mask.
  if(t>.52){
    const side=mix(75,53,smooth((t-.52)/.45));
    const depth=mix(0,8,smooth((t-.52)/.45));
    const q=(x,y)=>(128+d*x)+' '+y;
    c.clip(new Path2D('M'+q(-50,24)+' L'+q(33,28)+' Q'+q(side,30+depth)+' '+q(side,49)+' L'+q(side,59)+' Q'+q(side,77-depth)+' '+q(32,79)+' H'+(128-50*d)+'Z'));
  }
  c.drawImage(pic,X0,Y0,W,H);c.restore();
  if(t>.67){
    c.translate(128,0);c.scale(d,1);c.globalAlpha*=smooth((t-.67)/.29);
    path(c,'M45 38 Q51 35 53 43 Q56 48 54 53 Q56 60 52 64 Q53 69 47 72 L49 67 Q55 60 51 48Z',
      shade(c,40,32,'#fff9f5','#efe6e1','#fff7ef'));
    path(c,'M45 38 Q51 36 53 43 Q56 48 54 53 Q56 60 52 64 Q53 69 47 72',null,'#422c2f',1.42);
  }
  c.restore();
}
function nurse(c,src,d,t){
  const project=x=>mix(x,d<0?x-39+.0045*(x-132)**2:137+(x-118)*.73,t);
  const pic=surface(src,d*t,project);
  c.save();
  const b=d>0?.055*t:-.057*t;
  c.transform(1,b,0,1,0,-b*project(149)+(d>0?9.55:6.15)*t);
  // Give the fold a continuous back seam, even when the side ribbon is
  // occluded. The heart itself is part of the unmirrored source image.
  const p=(x,y)=>project(x)+' '+y;
  c.save();c.globalAlpha*=smooth((t-.07)/.74);
  path(c,'M'+p(120,47)+' Q'+p(148,41)+' '+p(178,61)+' L'+p(174,67)+' Q'+p(147,46)+' '+p(120,51)+'Z',
    shade(c,47,20,'#955684','#723461'),'#5c2249',1.22);
  c.restore();
  c.drawImage(pic,X0,Y0,W,H);c.restore();
}
export function drawCap(c,id,yaw,a,u,v,w,h,x,y){
  if(abs(yaw)<.001){c.drawImage(a,u,v,w,h);return}
  const src={a,u,v,w,h,x,y},d=sign(yaw),t=min(1,abs(yaw)/.98545);
  c.save();c.lineCap=c.lineJoin='round';
  if(id==='cnita')peak(c,src,d,t);
  else if(id==='cyao')owl(c,src,d,t);
  else nurse(c,src,d,t);
  c.restore();
}
