// Coordinates in the 256-unit outfit. The eye midpoint is off-centre in
// several Shimeji drawings. The root of a band is measured on the artwork,
// but its destination belongs to the face, even on the asymmetric outfits.
const axis={qlyfe:126,qfenny:124,qchenxing:121,qkatya:131,qmarian:123,
  qacacia:126,qmia:130,qyao:130,qtess:127,qsiris:126,qeatchel:131,
  qenya:129,cfenny:131,cchen:128,cfritia2:129};
const {min,max,abs,sign,round}=Math;
const unit=t=>min(1,max(0,t));
export const smooth=t=>(t=unit(t),t*t*(3-2*t));

// Meridian samples of the skull and the raised rim, from the back of
// the visible side to the horizon. The rim is allowed to turn behind
// the head. Never stretch the far decorations across the rear temple.
const hair=[-128,-112,-96,-80,-65,-45,-21,0,16,32,43,51,64,80,96,112,128];
const garland=[-128,-112,-96,-80,-63,-43,-18,6,22,35,46,54,64,80,96,112,128];
// Sampled at the 80-degree camera used by the face. Phoenix crown
// (欣描红妆) has two tiers of tassels, unlike the low side chains of 暖夜情醺.
// Signed depth in chibi units, rescaled to keep the jewel above the lip.
const phoenix=[-77,-60,-42,-25,-4,17,36,47,53,58,60,61,61,61,61,61,61];
const coronet=[-98,-83,-68,-54,-37,-14,15,39,51,57,60,61,61,61,61,61,61];
const endSin=Math.sin(1.4),endCos=Math.cos(1.4);
const sapphire=[-107,-87,-64,-47,-24,-5,13,29,41,51,55,57,59,59,59,59,59];
const cap=[-85,-70,-52,-36,-21,-3,14,31,44,55,60,62,62,62,62,62,62];
function meridian(u,curve){
  const z=u/16+8;
  if(z<=0||z>=16)return u;
  const j=z|0;
  return curve[j]+(z-j)*(curve[j+1]-curve[j]);
}
export function heading(id,center){
  const axisX=axis[id]??128;
  // Use the same sine of the face turn for all rigid pieces. The curvature
  // correction vanishes both at rest and at the two profile limits.
  const base=id==='qtess'||id==='cfenny'?garland:hair;
  function project(x,yaw,curve=base){
    const d=sign(yaw),t=abs(yaw),u=(x-axisX)*d;
    if(!t)return x;
    if(id==='qkatya'&&curve===coronet){
      // 星抚恋音 was drawn at a slight angle. Recover the original
      // lateral offset of the jewel before projecting the wreath.
      const f=min(1,t/endSin),co=Math.sqrt(max(0,1-t*t));
      const rel=x-center,side=meridian(d*(x-156),sapphire);
      return center+rel*(1-f+(co-1+(1-endCos)*f)*.44)+side*d*f;
    }
    const arc=meridian(u,curve);
    if(curve===phoenix||curve===coronet){
      const f=min(1,t/endSin),co=Math.sqrt(max(0,1-t*t));
      // Remove the lateral contribution already contained in the side
      // sample. At half turn the projecting near cheek is still wide.
      // The artist placed the right pair 6 and 8 units farther out. Keep
      // the asymmetry in front, but match both physical attachment depths.
      const trim=curve===phoenix&&x>121?min(8,(x-121)*.138):0;
      const sample=trim?meridian(u-d*trim,curve):arc;
      const lateral=(co-1+(1-endCos)*f)*u;
      return x+(center-axisX)*f+d*(f*(sample-u)+lateral*(u<0?1:.33));
    }
    const follow=smooth((91-abs(u))/36);
    return x+t*((center-axisX)*follow+d*(arc-u));
  }
  const crown=id==='cfenny'?cap:id==='qchenxing'?phoenix:coronet;
  return {axis:axisX,center,face:(x,s)=>project(x,s,crown),
    scalp:(x,s)=>project(x,s),column:(x,s)=>round(3*project(x,s))};
}

// The frames rest on the forehead. A temple emerges behind the near
// hinge, then the opposite lens goes edge-on and disappears. The source
// is always drawn in original order, including the asymmetric highlights.
export function spectacles(c,id,yaw,a,u,v,w,h,x,y,center){
  const t=abs(yaw),d=sign(yaw)||1,star=id==='cfritia2';
  const pivot=x+(center-x)*t+(star?45.2:42.9)*yaw;
  const front=1-.28*t*t,back=1-.86*t*t;
  const left=d>0?front:back,right=d>0?back:front;
  const corner=star?36:30;
  const hinge=pivot-d*corner*front;
  const open=smooth((t-.08)/.79);
  if(open>.001){
    c.save();c.globalAlpha*=open;
    c.translate(hinge,y+(star?1:-1));
    c.scale(-d,1);
    const end=(star?27:33)*open;
    c.lineCap='round';c.lineJoin='round';
    c.beginPath();c.moveTo(-1,0);
    c.quadraticCurveTo(end*.42,-1.6*open,end*.9,2.65*open);
    c.quadraticCurveTo(end,3.4*open,end+2,6.2*open);
    c.lineWidth=star?3.25:2.05;c.strokeStyle=star?'#80293b':'#262131';c.stroke();
    c.lineWidth=star?1.59:.58;c.strokeStyle=star?'#fdd555':'#7f748b';c.stroke();
    c.restore();
  }
  const half=(lo,hi,k,far)=>{
    const fade=far?smooth((t-.66)/.33):0;
    if(fade>=.999)return;
    c.save();c.globalAlpha*=1-fade;
    c.translate(pivot,y);
    c.transform(k,0,(star?.10:.074)*yaw,1,0,0);
    c.drawImage(a,(lo-u)*3,0,(hi-lo)*3,h*3,lo-x,v-y,hi-lo,h);
    c.restore();
  };
  half(u,x,left,d<0);half(x,u+w,right,d>0);
}
