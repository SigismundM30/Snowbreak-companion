import {pmxRigs} from './pmx-rigs.js';
// Sleeve reconstruction in the front plane. The two projected links are
// connected by one rounded contour. Cuffs and hands are separate rigid
// pieces, even if the wrist points toward the viewer.
// Ink, upper/lower fabric, radius in 256px art units, extent of the original
// shoulder trim from shoulder and cuff from palm, shoulder inset.
const trims={
 qlyfe:['403d77','ffe9e4','ffe9e4',4.9,8,13,2],
 qfenny:['854942','ffe6d8','ffe5d7',5.7,0,13,2.8],
 qchenxing:['762336','d23136','da3033',7,13,18,1.5],
 qkatya:['404272','ffe6df','ffe7e3',4.9,6.4,12,1.8],
 qmarian:['854543','ffdfdc','ffddd7',5.8,0,10,1.5],
 qacacia:['302774','e2e4ff','f5ecff',5.7,9,14,1.7],
 qmia:['85363a','fff1e8','fff7ec',5.7,7,13,1.6],
 qyao:['83232e','e13635','de3336',7,14,19,1.6],
 qtess:['853647','ffdfd9','ffe5df',5.6,9,13,1.5],
 qsiris:['1e2349','ffe8e3','ffebe5',5.15,10,13,1.2],
 qeatchel:['33326b','b4cbfc','a9c2ff',7.42,8.5,12.8,1.9],
 qenya:['832559','ffdfdf','ffe3e4',5,9,13,1.7],
 cfenny:['451d29','c51830','40282b',5.9,10,17,1],
 cchen:['39314d','a8a4c9','aeabcd',5.7,9,17,1.8],
 ckatya:['352b40','fff4ef','ede9ed',5.65,9,17,1.8],
 cfritia:['591627','e62236','dc1c34',6.4,10,18,1.8],
 ccherno:['251b2c','ffe0d5','ffe6d7',5.35,11,14,1.7],
 cmauxir:['2b1d27','e8baa6','efc6b3',5.2,0,9,1.9],
 cbubu:['291822','31242c','302531',5.7,11,15,1.2],
 cnita:['291b26','ffe4da','ffe5db',5.15,0,12,2.2],
 cmarian:['4d292a','ffe4d8','ffe2d7',5.45,8,15,1.5],
 cyao:['3a2430','ffdfd0','704c54',5.85,9,18,1.9],
 ctess:['522635','fce9de','c38b82',6.15,9,17,1.7],
 cyao2:['39202c','ffe9e1','ffeae2',5.3,8,9,1.25],
 cacacia:['342843','383747','373340',5.65,9,14,1.8],
 cacacia2:['32263d','312733','2e2634',5.6,8,16,1.8],
 clyfe2:['142644','164778','163b64',5.5,10,12,1.5],
 cmarian2:['392031','ffe4d9','ffe2dc',5.55,7,15,1.5],
 cenya:['361d2b','ffe1d5','ffe4d9',5.15,0,13,2],
 cfenny2:['995022','ffe1d1','ffe1d4',5.6,11,12,1.7],
 cacacia3:['373153','ffdfd5','ffe5dc',4.95,10,12,1.6],
 cfritia2:['5b2638','ffdfd4','ffe1d4',5.2,8,10,1.6]
};
const {sin,cos,atan2,hypot,min,max,PI}=Math;
const mix=(a,b,t)=>a+(b-a)*t;
const length=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]);
const angle=(a,b)=>atan2(b[1]-a[1],b[0]-a[0]);
const between=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)];
const clamp=(v,a,b)=>max(a,min(b,v));
// Cache the two trims independently of angle. The feather at the interior
// edge eliminates the cut line on a glove rotated above the shoulder.
function trim(src,p,A,B,depth,r,width){
  if(!depth)return null;
  const tex=document.createElement('canvas'),scale=3;
  const h=depth+15,w=width*2;
  tex.width=h*scale;tex.height=w*scale;
  const c=tex.getContext('2d');c.scale(scale,scale);
  c.save();c.translate(12,width);c.rotate(-angle(A,B));c.translate(-A[0],-A[1]);
  c.drawImage(src,p.x,p.y,p.w,p.h);c.restore();
  const g=c.createLinearGradient(12+depth-3,0,12+depth,0);
  g.addColorStop(0,'#000');g.addColorStop(1,'#0000');
  c.globalCompositeOperation='destination-in';c.fillStyle=g;c.fillRect(0,0,h,w);
  return {tex,w,h};
}
export function tailor(v,id,i){
  const [line,upper,lower,r,cap,cuff,inset]=trims[id];
  const cat=id==='cmauxir'&&i;
  const end=cat?17:cuff;
  const origin=trim(v.upper,v,v.shoulder,v.elbow,id==='cmauxir'&&i?10:cap,r,15);
  const tip=trim(v.canvas,v,v.hand,v.elbow,end,r,15);
  const ink='#'+line,top=cat?'#573940':'#'+upper,base=cat?'#56373e':'#'+lower;
  return {id,i,ink,top,base,r,inset,end,origin,tip,
    dispose(){for(const a of [origin,tip])if(a)a.tex.width=a.tex.height=0}};
}
function stamp(c,stamp,A,theta,k=1){
  if(!stamp)return;
  c.save();c.translate(...A);c.rotate(theta);c.scale(k,1);
  c.drawImage(stamp.tex,-12,-stamp.w/2,stamp.h,stamp.w);c.restore();
}
function tube(c,a,b,r,col){
  c.lineWidth=2*r;c.strokeStyle=col;
  c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();
}
// Round the cross section with a narrow rim shadow and a broad highlight.
function cloth(c,A,B,r,color){
  const m=between(A,B,.5),t=angle(A,B),q=cos(t)>=0?1:-1;
  const dx=sin(t)*q*r,dy=-cos(t)*q*r;
  const g=c.createLinearGradient(m[0]-dx,m[1]-dy,m[0]+dx,m[1]+dy);
  g.addColorStop(0,'#44183548');g.addColorStop(.48,'#5b152400');
  g.addColorStop(.71,'#fffaf72b');g.addColorStop(1,'#fffaf700');
  tube(c,A,B,r,color);tube(c,A,B,r,g);
}
export function paintArms(c,v,S,E,H,defer){
  const {ink,top,base,r,inset,origin,tip,i,end,id}=v.suit;
  const inside=i?-1:1;
  if(id==='cnita'){
    // The epaulette is above the visible cutout of the bare arm.
    S=[S[0]-inside*1.4,S[1]-10];
    E=[E[0]-inside*1.25,E[1]-3.5];
  }
  const root=[S[0]+inside*inset,S[1]-.35];
  const a=angle(S,E),b=angle(E,H),dist=length(E,H);
  const elbow=between(S,E,.97);
  const wrist=between(E,H,clamp(1-5.6/dist,.28,.92));
  const lw=id[0]==='q'?1.38:1.28;
  c.save();c.lineCap='round';
  // The shoulder is attached to the clavicle, not to the sleeve's edge.
  tube(c,root,elbow,r+lw*.45,ink);
  cloth(c,root,elbow,r-lw*.55,top);
  stamp(c,origin,S,a);
  if(v.suit.cat){
    c.save();c.translate(...S);
    v.suit.cat.sleeve(c,i,false,0,[E[0]-S[0],E[1]-S[1]]);
    c.restore();
  }
  c.restore();
  const fore=()=>{
    c.save();c.lineCap='round';
    // The far edge of the bent elbow rounds off behind the lower arm.
    const e=between(E,wrist,.05);
    tube(c,e,wrist,r+lw*.4,ink);
    const same=base===top||Math.abs(sin((a-b)/2))<.83;
    if(same)tube(c,between(root,elbow,.76),elbow,r-lw*.59,top);
    cloth(c,e,wrist,r-lw*.6,base);
    if(id==='qeatchel'){
      // Puff the fur at the elbow but keep the ribbed cuff on the wrist.
      c.save();c.translate(...H);c.rotate(b+PI);
      const g=c.createLinearGradient(0,-8,0,8);
      g.addColorStop(0,'#e1ebff');g.addColorStop(.4,'#c4d8ff');g.addColorStop(1,'#8ca6ed');
      c.fillStyle=g;c.strokeStyle=ink;c.lineWidth=1.25;
      c.beginPath();c.ellipse(7+dist*.32,0,Math.max(5,dist*.35),7.5,0,0,2*PI);c.fill();
      c.strokeStyle='#637cc3';c.lineWidth=.85;
      c.beginPath();c.moveTo(10,-5);c.quadraticCurveTo(12,-3,14,-3);c.stroke();c.restore();
    }
    // Rotate around the centre of the palm. Never shear the glove art.
    stamp(c,tip,H,b+PI,clamp((dist+1.5)/end,.86,1));
    c.restore();
  };
  if(defer)defer.push(fore);else fore();
}

for(const [id,rig] of Object.entries(pmxRigs))trims[id]=rig.trim;
