// Project the bodice around the waist, carrying the decorations on
// the front forward. The veil and long hair start on the skull. Join
// both surfaces before bending the train behind the running figure.
import {trailing,outlineAccessory} from './trailing.js';
const R=3;
const {abs,max,min,floor}=Math;
const smooth=t=>(t=min(1,max(0,t)),t*t*(3-2*t));
function panel(w,h){
  const c=document.createElement('canvas');
  c.width=w*R;c.height=h*R;
  return c;
}
function mauxirTrim(c,src){
  // The rosette and both ruffles are sewn to the moving sleeves.
  // Cut them from the original before closing the exposed armholes.
  function cut(x,y,w,h,path){
    const a=panel(w,h),b=a.getContext('2d');
    b.scale(R,R);b.translate(-x,-y);
    b.clip(new Path2D(path));b.drawImage(src,0,0,256,256);
    return a;
  }
  const rose=cut(143,144,27,26,'M143 150 Q145 144 150 145 Q159 143 160 155 L169 167 L162 166 L161 169 L153 160 Q143 161 143 150Z');
  c.save();
  c.lineJoin=c.lineCap='round';
  function fill(d,col,line){
    const p=new Path2D(d);c.fillStyle=col;c.fill(p);
    if(line){c.strokeStyle='#231e29';c.lineWidth=line;c.stroke(p)}
  }
  c.globalCompositeOperation='destination-out';
  fill('M103 149 L114 149 L117 156 L116 180 H105 Z M141 147 Q155 139 161 149 L171 168 L162 172 L154 168 L153 181 L143 181 L142 158Z','#000');
  c.globalCompositeOperation='source-over';
  // The underside of the bob is visible between the neck and the
  // lifted shoulder. Reconnect the pointed locks below the head instead
  // of putting flat patches on the shoulder plane.
  const fur=c.createLinearGradient(0,139,0,157);
  fur.addColorStop(0,'#534c56');fur.addColorStop(.34,'#8c8a99');
  fur.addColorStop(.67,'#dedfe9');fur.addColorStop(1,'#f7f7fc');
  c.save();
  c.globalCompositeOperation='destination-over';
  fill('M96 137 C99 148 104 154 111 156 Q107 152 106 149 Q111 154 119 154 L118 140Z',fur,1.25);
  fill('M138 139 Q145 147 143 152 Q148 150 149 148 L148 151 Q155 148 157 144 L153 153 Q163 149 166 136Z',fur,1.25);
  c.restore();
  fill('M157 141 Q156 147 152 152 Q159 149 164 142 Q161 143 157 141Z',fur);
  fill('M101 141 Q103 150 109 154 Q106 150 106 145Z',fur);
  c.lineWidth=.88;c.strokeStyle='#312934af';
  c.stroke(new Path2D('M162 142 Q159 149 152 152 M155 142 Q152 149 147 150 M100 143 Q102 150 110 155'));
  c.strokeStyle='#fffdf9ab';c.lineWidth=.76;
  c.stroke(new Path2D('M156 147 Q155 150 153 151 M161 146 Q158 151 154 152 M104 149 L107 152'));
  const g=c.createLinearGradient(0,154,0,176);
  g.addColorStop(0,'#f7f7fa');g.addColorStop(.55,'#fcfbff');g.addColorStop(1,'#d6d2db');
  fill('M118 149 Q107 166 122 176 L125 174 L125 151Z',g,1.25);
  fill('M140 148 Q153 166 137 176 L133 174 L133 151Z',g,1.25);
  // Keep the original buttons and bow on the shirt, away from the arms.
  c.save();c.clip(new Path2D('M116 144 H143 L142 157 L133 155 V178 H125 V155 L117 159 L115 154Z'));
  c.drawImage(src,0,0,256,256);c.restore();c.restore();
  return {sleeve(ctx,i,far,t,elbow){
    ctx.save();
    ctx.rotate(-.22*Math.atan2(elbow[0],elbow[1]));
    ctx.scale(1-t*(far?.60:.08),1);
    ctx.fillStyle='#fbfaff';ctx.strokeStyle='#211d25';ctx.lineWidth=1.1;
    const r=new Path2D('M-5 -14 Q-8 -11 -6 -9 Q-8 -6 -5 -5 Q-6 -2 -3 -2 Q-2 0 1 -1 Q4 1 5 -3 Q8 -9 6 -14Z');
    ctx.fill(r);ctx.stroke(r);
    ctx.fillStyle='#e6e2eb';ctx.fill(new Path2D('M-5 -10 L3 -12 L-4 -8Z M-4 -5 L3 -10 L-2 -5Z'));
    if(i)ctx.drawImage(rose,-6.6,-22.2,27,26);
    ctx.restore();
  },dispose(){rose.width=0}};
}
export function idleCat(layer){
  const pic=panel(256,256),c=pic.getContext('2d');
  c.scale(R,R);c.drawImage(layer,0,0,256,256);
  const trim=mauxirTrim(c,layer);
  return {pic,trim,dispose(){trim.dispose();pic.width=pic.height=0}};
}
// Distance from the hip axis to the front of the chest, waist and hem
// in side view. Only the outfits with a veil, cape or long hair across
// this area need another layer. The curve moves with the shirt, not the
// swinging hand, so a cuff gradually disappears behind the right seam.
const edgeWidths={
  qmarian:[18.8,16.8,22], qmia:[20.2,18.7,23], qsiris:[20,18.5,22],
  qtess:[21,18.3,23], qyao:[20,18.4,22], ckatya:[21,18.5,21],
  cnita:[20,17,19], cenya:[20.3,18,22], cmarian:[21,17.6,20],
  cacacia2:[19.2,16.6,20], cfenny2:[21,18.5,23], clyfe2:[18.8,17.4,21],
  qkatya:[21,19.6,23], ccherno:[21,18.7,21]
};
function sleeveEdge(id){
  const sizes=edgeWidths[id];
  const [bust,waist,hem]=sizes||[21.5,18.7,23.5];
  // A narrow, reusable strip lets the cast shadow end at the sleeve
  // rather than drawing a line on exposed skin or on the surrounding hair.
  const w=88,h=78,layer=panel(w,h),g=layer.getContext('2d');
  const wall=new Path2D();
  wall.moveTo(bust-3,-16);
  wall.quadraticCurveTo(bust+4,4,bust,11);
  wall.quadraticCurveTo(waist,16,waist,22);
  wall.quadraticCurveTo(waist+1,30,hem,36);wall.lineTo(hem+11,62);
  wall.lineTo(96,62);wall.lineTo(96,-16);wall.closePath();
  function front(ctx,d,x,y,lean,sleeve,far,cover){
    if(!sizes&&cover===1)return;
    // Start just inside the part of the shoulder visible in front view.
    // The seam travels a short arc across that shoulder. With short hair
    // the rear sleeve can subsequently remain behind the body entirely.
    const retreat=sizes?0:34*smooth((cover-.6)/.4);
    const seam=x+d*(retreat-15.2*(1-cover));
    const x0=floor(x)-(d>0?19:w-19),y0=floor(y)-16;
    g.setTransform(R,0,0,R,-x0*R,-y0*R);g.clearRect(x0,y0,w,h);
    g.save();g.translate(seam,y);g.transform(d,0,-lean,1,0,0);
    g.clip(wall);
    g.save();g.setTransform(R,0,0,R,-x0*R,-y0*R);sleeve(far,false,g);g.restore();
    g.globalCompositeOperation='source-atop';
    g.globalAlpha=cover;
    g.fillStyle='rgba(39,35,81,.165)';g.fillRect(-12,-16,110,78);
    g.lineWidth=3.15;g.strokeStyle='rgba(41,28,62,.47)';g.stroke(wall);g.restore();
    ctx.drawImage(layer,x0,y0,w,h);
  }
  return {
    front,
    dispose(){layer.width=layer.height=0}
  };
}
// These areas are behind both elbows on the front illustration. Continue
// the seam across the old cutouts in one pass, before projecting the coat.
// Nothing here changes a resting sleeve or the grip of a held item.
function shoulders(c,id){
  if(!['cmarian','cnita','cacacia2','qyao'].includes(id))return;
  c.save();
  c.lineJoin=c.lineCap='round';
  function path(d,fill,line,w=1.25){
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke(p)}
  }
  function blend(y,end,a,b){
    const g=c.createLinearGradient(0,y,0,end);
    g.addColorStop(0,a);g.addColorStop(1,b);return g;
  }
  if(id==='cmarian'){
    // Detached hair and lace are rendered behind the shoulder.
    path('M111 170 C104 156 117 142 124 142 L122 150 Q113 154 115 162 L113 167Z',
      blend(142,168,'#ffdfd2','#ffe9de'));
    path('M111 170 C104 156 117 142 124 142',null,'#6d3c34',1.59);
    path('M141 142 Q152 140 157 162 L151 167 L144 159 L140 149Z','#7f4936');
    path('M141 144 Q157 151 146 170 L145 166 Q149 157 137 151 L138 146Z',
      blend(146,170,'#fbded5','#ffeddf'));
    path('M141 144 Q157 151 146 170',null,'#6f3d34',1.55);
  }else if(id==='cnita'){
    // The gold piping turns continuously from the lapel to the cape.
    c.translate(129.6,0);
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      path('M14 175 Q20 179 31 183 Q36 191 41 211 Q41 214 40 217 L24 217 Q24 204 19 196 L14 187 L11 183Z',
        blend(176,216,'#64142e','#9a2043'));
      path('M18 179 Q26 189 28 210 L34 215 Q31 198 24 182Z',
        blend(182,216,'#501229','#881630'));
      path('M14 175 Q20 179 31 183 Q39 195 42 213',null,'#211c27',1.73);
      path('M25 179 Q38 190 42 214 L46 211 Q39 190 33 181Z','#28262c');
      path('M27 181 Q36 186 40.9 214 L41.7 218',null,'#f4d8a7',1.39);
      path('M11.7 182 Q20 198 22 209 L19 209 Q17 196 10 186Z','#23202a');
      path('M15 209.7 L22 209.1',null,'#f2d59c',1.13);
      c.restore();
    }
  }else if(id==='cacacia2'){
    // The detached gloves used to leave two rectangular lavender patches.
    // Restore the long strands and their rounded tips around the waist.
    c.translate(131.3,0);
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      const hair=blend(160,205,'#b5afd6','#a7a1c6');
      path('M19 153 Q26 154 33 167 Q35 184 46 191 Q48 203 42 208 L24 202 L22 190 L15 176 Q23 165 19 153Z',hair);
      path('M37 171 Q46 198 34 211 Q32 212 31 214 Q45 215 47 194 L47 188Z',hair);
      path('M39 172 Q42 199 31 214 Q43 208 47 196',null,'#504c72',1.4);
      path('M30 164 Q36 185 29 198 Q30 192 27 191 Q33 181 30 164Z','#d2cce9');
      path('M23 161 Q25 177 21 181',null,'#837da6',.85);
      path('M14 172 Q21 183 24 193',null,'#494465',1.59);
      c.restore();
    }
  }else if(id==='qyao'){
    c.translate(129.6,0);
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      path('M4 157 Q20 159 14 177 L10 180 Q11 165 4 160Z','#ffede4');
      path('M4 157 Q20 159 14 177',null,'#612529',1.61);
      path('M3 157 Q10 161 12 169 L10 170 Q6 162 3 162Z','#d92427','#8b2422',1);
      path('M2 158 Q7 161 9 165',null,'#ffbf57',.88);
      c.restore();
    }
  }
  c.restore();
}
function card(src){
  const {width,height}=src;
  const dest=panel(width/R,height/R);
  const ctx=dest.getContext('2d');
  const data=src.getContext('2d').getImageData(0,0,width,height);
  const pixels=ctx.createImageData(width,height);
  return {dest,ctx,src:new Uint32Array(data.data.buffer),out:new Uint32Array(pixels.data.buffer),pixels};
}
// Measured half widths on the original 256-unit drawing. The three
// samples run from shoulder through waist to hem. Last value controls
// how far hair, capes and trains extend behind the turning shoulder.
const cuts={
 qlyfe:[19,16,26,.64],qfenny:[18,15,35,.72],qchenxing:[16,16,30,.7],
 qkatya:[18,16,33,.76],qmarian:[18,15,34,.83],qacacia:[21,16,34,.67],
 qmia:[21,18,30,.67],qyao:[18,17,32,.69],qtess:[19,17,30,.65],
 qsiris:[18,15,23,.76],qeatchel:[18,14,22,.7],qenya:[20,17,26,.74],
 cfenny:[22,15,25,.72],cchen:[19,16,24,.67],ckatya:[18,16,27,.79],
 cfritia:[20,19,28,0],ccherno:[19,15,27,.8],cmauxir:[19,16,26,.71],
 cbubu:[18,14,24,.64],cnita:[24,17,23,.88],cmarian:[17,16,28,.69],
 cyao:[20,16,32,.73],ctess:[19,16,31,.58],cyao2:[20,17,26,.7],
 cacacia:[18,15,25,.79],cacacia2:[19,15,22,.76],clyfe2:[22,18,25,.8],
 cmarian2:[18,15,23,.85],cenya:[20,17,23,.77],cfenny2:[20,18,25,.73],
 cacacia3:[20,16,31,.68],cfritia2:[19,16,24,0],
 rclorina:[20,15,36,0],cclorina2:[20,15,36,0],cclorina3:[21,16,35,.92],
 cclorina4:[21,16,35,.92],rvidya:[20,16,32,.76],cvidya2:[20,16,32,.76],
 cvidya3:[20,17,26,.82],rnita:[21,16,30,.82],rharu:[20,16,25,.84],
 rlongyan:[20,16,22,.93],cfritia3:[21,17,24,.75]
};
// Side measurements: distance from spine to front, back and waist,
// followed by the front and rear hem. The three stations rotate as
// elliptical cross sections. Hair and back panels travel behind the hips.
const depth={
 qlyfe:[22,14,13,19,28],qfenny:[23,15,14,22,30],qchenxing:[21,14,14,20,25],
 qkatya:[24,14,14,20,31],qmarian:[23,14,14,22,29],qacacia:[21,14,13,19,25],
 qmia:[23,13,13,17,23],qyao:[21,14,14,20,29],qtess:[22,13,14,19,28],
 qsiris:[21,13,14,19,23],qeatchel:[18,14,13,18,20],qenya:[23,14,13,18,22],
 cfenny:[22,14,14,19,23],cchen:[22,14,14,18,21],ckatya:[23,14,14,19,24],
 cfritia:[19,13,14,19,24],ccherno:[22,14,14,19,23],cmauxir:[20,14,13,17,20],
 cbubu:[22,14,13,16,18],cnita:[23,15,14,18,23],cmarian:[23,14,13,18,25],
 cyao:[24,15,14,22,27],ctess:[21,14,13,20,25],cyao2:[23,14,14,18,20],
 cacacia:[19,13,13,16,19],cacacia2:[22,13,13,17,20],clyfe2:[22,14,13,18,23],
 cmarian2:[23,14,13,16,19],cenya:[23,13,13,17,18],cfenny2:[22,14,13,17,21],
 cacacia3:[19,14,13,19,25],cfritia2:[19,13,13,18,22],
 rclorina:[22,14,13,22,29],cclorina2:[22,14,13,22,29],cclorina3:[21,13,13,20,25],
 cclorina4:[21,13,13,20,25],rvidya:[22,13,13,19,25],cvidya2:[22,13,13,19,25],
 cvidya3:[23,14,13,18,23],rnita:[22,14,13,19,23],rharu:[22,14,13,18,24],
 rlongyan:[23,14,14,17,20],cfritia3:[18,13,13,18,21]
};
function pattern(id,hub,chest,cap,height){
 const [b,w,h,train]=cuts[id],[front,rear,waist,lead,tail]=depth[id];
 const rows=[];
 for(let v=0;v<height*R;v++){
   const y=v/R,upper=smooth((y-28)/16),lower=smooth((y-44)/max(14,cap-45));
   const radius=b+(w-b)*upper+(h-w)*lower;
   const center=hub+(chest-hub)*(1-upper);
   const neck=smooth((y-8)/19),bust=(front-1.4)*neck+10.75*(1-neck);
   const a=bust+(waist-bust)*upper+(lead-waist)*lower;
   const z=rear+(waist-rear)*upper+(tail-waist)*lower;
   const root=(1-smooth(y/29))*(id==="cclorina3"||id==="cclorina4"?0:1);
   rows.push({center:center*R,r:radius*R,front:a*R,back:z*R,
      trail:(train||smooth((y-47)/19)*.72)*(1-.28*root),
      theta:1.14-.17*lower,hem:lower});
 }
 return rows
}
// Inverse angular projection. Only the portion of the front arc that
// faces the viewer remains visible. Extend the nearest fabric into the
// hidden back seam; keep both layers on identical texture coordinates.
function wrap(body,hem,rows,d,p){
 const n=body.dest.width,a=body.src,b=hem.src,so=body.out,ho=hem.out;
 const arc=Math.sin(p*Math.PI*.5),sweep=arc*arc;
 so.fill(0);ho.fill(0);
 for(let v=0;v<rows.length;v++){
   const row=rows[v],{center,r,front,back,trail,theta}=row,off=v*n;
   const lead=Math.sqrt(r*r*(1-sweep)+front*front*sweep);
   const rear=Math.sqrt(r*r*(1-sweep)+back*back*sweep);
   const extent=(lead+rear)/2,bias=(lead-rear)/2;
   const cable=1+(trail-1)*sweep,far=1-smooth((p-.035)/.93);
   const cover=v>=hem.first&&v<hem.last;
   const angle=theta*p,co=Math.cos(angle),si=Math.sin(angle);
   const origin=center+d*bias,side=.79+.058*row.hem;
   const start=max(0,floor(origin-extent-(d>0?cable:far)*(center-r)));
   const end=min(n,Math.ceil(origin+extent+(d>0?far:cable)*(n-center-r)));
   for(let j=start;j<end;j++){
     const x=(j-origin)*d;
     let q,shade=0;
     if(x>extent){
       if(far<.001)continue;
       q=r+(x-extent)/far;
     }else if(x< -extent){
       if(cable<.001)continue;
       q=-r+(x+extent)/cable;
     }else{
       const u=x/extent;
       if(u>=-co){
         const tex=u*co-si*Math.sqrt(max(0,1-u*u));
         q=r*tex*(1-(1-side)*sweep);
         shade=sweep*.075*(1-u);
       }else{
         const t=(-co-u)/(1-co);
         q=-r*(1-(1-side)*sweep-.19*t*sweep);
         shade=sweep*(.10+.14*t);
       }
     }
     const from=Math.round(center+d*q);
     if(from<0||from>=n)continue;
     let value=a[off+from];
     if(shade>0&&value){
       const scale=256-Math.round(shade*256);
       value=(value&0xff000000)|((((value&0xff00ff)*scale)>>>8)&0xff00ff)|((((value&0xff00)*scale)>>>8)&0xff00);
     }
     so[off+j]=value;
     if(cover&&b[off+from])ho[off+j]=(value&0xffffff)|(b[off+from]&0xff000000);
   }
 }
 body.ctx.putImageData(body.pixels,0,0);
 hem.ctx.putImageData(hem.pixels,0,0,0,hem.first,n,hem.last-hem.first);
}

export function costume(rig,role,head,chest){
  const {layer,cap,hub,seam}=rig;
  const h=floor(head.bottom);
  const y=h-10,height=256-y;
  const torso=panel(256,height),hem=panel(256,height);
  const painter=(canvas)=>{
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    ctx.scale(R,R);ctx.translate(0,-y);return ctx;
  };
  const train=trailing(role,layer);
  const t=painter(torso);t.drawImage(layer,0,0,256,256);
  outlineAccessory(t,role.id);
  shoulders(t,role.id);
  // Fill only the portion of the turned collar that the front arm
  // used to conceal. Restore a continuous throat below the chin.
  t.save();t.globalCompositeOperation='destination-over';t.translate(hub,h);
  t.beginPath();t.moveTo(-9,-6);t.lineTo(9,-6);t.lineTo(9,5);
  t.quadraticCurveTo(17,7,15,20);t.lineTo(-15,20);
  t.quadraticCurveTo(-17,7,-9,5);t.closePath();
  t.fillStyle=['rnita','rvidya','cvidya2','cvidya3'].includes(role.id)?'#d69e82':'#f5d7ca';
  t.fill();t.lineWidth=1.15;t.strokeStyle='#78454b';t.stroke();t.restore();
  const trim=role.id==='cmauxir'?mauxirTrim(t,layer):null;
  // Two dark strokes over the braids already move on the crown layer.
  // Keep the narrow ends out of the independent coat projection.
  if(role.id==='ckatya'){
    t.clearRect(66,y,8,2);t.clearRect(184.5,y,6,2);
  }
  if(role.id==='cfritia2'){
    // The very tip of this lock already turns with the side bangs.
    t.clearRect(66.5,y,5.5,.8);
    t.clearRect(112,148,4,2.36);t.clearRect(140,148,4,1.5);
  }
  const c=painter(hem);
  let edge=rig.hem,tip=cap+4,start=cap-28;
  if(role.id==='qchenxing'){
    // Two short scarlet panels lie over the thigh, beside the gold
    // point. Keep them on the front mask up to their stitched corners.
    // The longer loose ribbons behind the boots remain on the train.
    edge=new Path2D(edge);
    edge.addPath(new Path2D('M98 208 L94 224 Q101 229 109.9 226.4 L110 214 L108 208 Z'));
    edge.addPath(new Path2D('M127.7 208 L127.2 225.7 Q132 228.8 141 225.6 L141 208 Z'));
    tip=229;
  }else if(role.id==='qyao'){
    // Her tall embroidered centre piece hangs in front of both thighs.
    // The apex of a swinging leg can reach above the usual skirt mask.
    edge=new Path2D(edge);
    edge.addPath(new Path2D('M111 181 L107 211 L150 211 L146 181Z'));
    start=180;
  }
  c.save();c.clip(edge);c.drawImage(torso,0,y,256,height);
  c.restore();
  if(role.id==='clyfe2')c.drawImage(layer,126*R,198*R,11*R,37*R,126,198,11,37);
  const side=card(torso),skirt=card(hem);
  skirt.first=max(0,floor(R*(start-y)));skirt.last=min(height*R,Math.ceil(R*(max(tip,role.id==='clyfe2'?237:0)-y)));
  torso.width=torso.height=hem.width=hem.height=0;
  const form=pattern(role.id,hub,chest,cap-y,height);
  // The painted underskirt plugs holes between the feet in the front
  // view. Keep it tucked under the actual hem as the legs separate.
  const inset=({cmarian:4,qmarian:6,qlyfe:7,qfenny:7,qkatya:21,qacacia:7,
     qchenxing:13,qtess:12,cenya:6,cacacia2:6,qyao:10})[role.id];
  let old=-1,way=0;
  function draw(ctx,front,d,p,wind){
    if(old!==p||way!==d){
      wrap(side,skirt,form,d,p);
      if(inset&&p>.06){
        const panel=side.ctx,u=hub+(d>0?-1:1)*3;
        const lift=smooth((p-.06)/.65);
        panel.save();panel.scale(R,R);panel.globalCompositeOperation='destination-out';
        panel.globalAlpha=lift;panel.fillStyle='#000';
        panel.beginPath();panel.moveTo(u-28,cap-y+inset+3);
        panel.quadraticCurveTo(u,cap-y+inset-6,u+28,cap-y+inset+3);
        panel.lineTo(u+28,height);panel.lineTo(u-28,height);panel.closePath();panel.fill();
        panel.restore()
      }
      old=p;way=d;
    }
    if(!front&&p>.03){
      // A missing side plane between the front collar and the nearest
      // sleeve is visible only when the chin and shoulder separate.
      ctx.save();ctx.translate(hub,h-2);ctx.scale(d,1);
      ctx.globalAlpha*=smooth(p/.49);
      ctx.beginPath();ctx.moveTo(-9,-8);ctx.lineTo(7,-8);ctx.lineTo(7,6);
      ctx.quadraticCurveTo(12,9,12,18);ctx.lineTo(-11,18);ctx.lineTo(-9,6);ctx.closePath();
      ctx.fillStyle=['rnita','rvidya','cvidya2','cvidya3'].includes(role.id)?'#ce9578':'#f2c7b7';ctx.fill();
      ctx.strokeStyle='#76444b';ctx.lineWidth=1.15;ctx.stroke();
      if(role.id==='cmarian2'){
        ctx.fillStyle='#301f2d';ctx.fillRect(-9,5,17,4);
        ctx.fillStyle='#e86298';ctx.beginPath();ctx.moveTo(-9,5);ctx.lineTo(-16,1);ctx.lineTo(-15,10);ctx.lineTo(-9,7);ctx.fill()
      }
      ctx.restore()
    }
    const card=front?skirt.dest:side.dest;
    const hinge=floor(seam)-13,split=hinge-y;
    const rest=256-hinge;
    // The blue train grazes the floor in the source. Let it lift a
    // little with air resistance, leaving the supporting shoe visible.
    const lift=role.id==='qkatya'?p*5.3/rest:0;
    if(!wind&&!lift){
      ctx.drawImage(card,0,y,256,height);
      return;
    }
    // Cloth is fixed at the hip. Let its slope build up over a short fold
    // before it streams backward. Use the same bend on the front and back
    // of the skirt, and leave the centre of the belt in the torso plane.
    ctx.drawImage(card,0,0,card.width,split*R,0,y,256,split);
    let from=0,prev=0;
    for(const to of [5,10,15,rest]){
      if(to<=from)continue;
      const dist=to<15?to*to/30:to-7.5;
      const gradient=(dist-prev)/(to-from);
      ctx.save();ctx.translate(-wind*prev,hinge+from-lift*prev);
      ctx.transform(1,0,-wind*gradient,1-lift*gradient,0,0);
      ctx.drawImage(card,0,(split+from-1)*R,card.width,(to-from+1)*R,0,-1,256,to-from+1);
      ctx.restore();
      prev=dist;from=to;
    }
  }
  const sleeves=sleeveEdge(role.id);
  return {draw,train,trim,edge:sleeves,dispose(){trim?.dispose();train?.dispose();sleeves.dispose();for(const p of [side,skirt]){
    p.dest.width=p.dest.height=0;p.src=p.out=p.pixels=null;
  }}};
}
