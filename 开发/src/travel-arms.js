import {limbGuide} from './limb-guide.js';
const {sin,cos,hypot,atan2,min,max}=Math;
const limit=(x,a,b)=>min(b,max(a,x));
const mix=(a,b,t)=>a+(b-a)*t;

// Bind once. A tilted upper arm is shortened in the front illustration.
// Recover the length hidden by the sleeve, then bring the elbow towards
// the costume's measured position without scaling the whole character.
export function armLinks(v,id){
  const {shoulder:s,elbow:e,hand:h}=v;
  const up=hypot(e[0]-s[0],e[1]-s[1]),low=hypot(h[0]-e[0],h[1]-e[1]);
  const extra=id==='cnita'?4.25:limit((low*.72-up)*.65,0,min(3.45,.26*up));
  const total=up+extra+low,guide=limbGuide[id]?.[0];
  const target=guide===undefined?up+extra:mix(up+extra,total*guide,.81);
  const upper=id==='cnita'?up+extra:limit(target,.926*up,min(up+4.1,1.33*up));
  const fore=limit(total-upper,low*.943,low*1.058);
  return {up,low,upperLength:upper,fore,extend:upper-up,
    a0:atan2(e[0]-s[0],e[1]-s[1]),b0:atan2(h[0]-e[0],h[1]-e[1])};
}

// cycle 0 is the far heel strike. The near arm is then forward.
// Project a separate arc for each link. The shoulder initiates a stroke,
// the elbow trails it and the cuff changes direction last. All rotations
// vanish continuously as the two shoulders pass through the front view.
export function armStep(part,phase,beat,d,run,torso,moving){
  const {up,low,upperLength,fore,a0,b0}=part;
  const drive=beat*cos(phase-.122);
  const follow=beat*cos(phase-.307);
  const speed=beat*sin(phase-.307);
  const active=moving*torso;
  const aRest=a0*.24-d*.078;
  const bRest=b0*.20+d*.132;
  const a=mix(a0,aRest,torso)+active*(d*((.483+.269*run)*drive-.144-.247*run)-aRest);
  const b=mix(b0,bRest,torso)+active*(d*((.579+.262*run)*follow+.247+.679*run)-bRest);
  const u=mix(up,upperLength,torso);
  const v=mix(low,fore,torso)*(1-.036*active*(1-follow*follow));
  const x=u*sin(a),y=u*cos(a);
  const wrist=d*(.036+.019*run)*active*speed;
  return {elbow:[x,y],hand:[x+v*sin(b),y+v*cos(b)],wrist};
}
