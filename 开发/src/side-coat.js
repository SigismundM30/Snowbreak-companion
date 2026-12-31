// Project the bodice around the waist, carrying the decorations on
// the front forward. The veil and long hair start on the skull. Join
// both surfaces before bending the train behind the running figure.
import {trailing,outlineAccessory} from './trailing.js';
const R=3;
const {abs,exp,max,min,round,floor}=Math;
const smooth=t=>(t=min(1,max(0,t)),t*t*(3-2*t));
function panel(w,h){
  const c=document.createElement('canvas');
  c.width=w*R;c.height=h*R;
  return c;
}
function mauxirProfile(x){
  if(x<=-47||x>=43)return x;
  if(x<-18)return -47+(x+47)*1.24;
  if(x<-10)return -11.04+(x+18)*1.06;
  if(x<-4)return -2.56+(x+10)*1.97;
  if(x<4)return 9.26+(x+4)*1.07;
  if(x<23)return 17.82+(x-4)*.139;
  return 20.461+(x-23)*1.127;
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
function shape(hub,center,cat){
  const n=256*R,vector=()=>new Float32Array(n+1);
  const depth=vector(),flat=vector(),shoulder=vector(),slope=vector(),curl=vector();
  for(let j=0;j<=n;j++){
    const x=j/R-hub;
    if(cat){
      const a=mauxirProfile(x),b=-mauxirProfile(-x);
      flat[j]=R*((a+b)*.5-x);depth[j]=R*(a-b)*.5;
      continue;
    }
    const chest=exp(-x*x/1089);
    const train=smooth((abs(x)-22)/48);
    depth[j]=R*(10.45*chest-train*5.25);
    flat[j]=-R*x*(.228-.14*train);
    // The collar is sewn to the jacket. At a reversal the gaze can
    // already point right while the shoulders are still facing left.
    // Let only the outer locks follow the head in this band. The sternum
    // and shoulder line share the signed turn of the waist at all times.
    const hair=smooth((abs(x)-20)/25);
    const seam=R*(10.8+.77*chest);
    slope[j]=-R*x*(.172-.143*hair)-flat[j];
    shoulder[j]=seam*(1-hair)-depth[j];
    curl[j]=R*hair*14.7*exp(-(((j/R-center)/52)**2));
  }
  return {n,depth,flat,shoulder,slope,curl,lookup:new Uint16Array(n),coords:vector()};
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
    // The comb, bow and veil move separately. Only a short folded ribbon
    // is pinned at the bodice. Leave air below it for the travelling veil.
    c.save();c.globalCompositeOperation='destination-out';
    path('M157 166 L181 170 L182 206 L164 211 Q166 201 158 193 L153 187 L153 168Z','#000');
    c.restore();
    // Back the moving tie with a pleat, hiding the diagonal upper edge
    // of the cutout, including when the veil passes under the waist.
    c.save();c.globalCompositeOperation='destination-over';
    path('M150 154 Q165 164 177 161 Q173 180 179 193 Q172 191 171 194 Q175 202 166 200 Q161 199 153 208 L146 182Z',
      blend(162,192,'#d1c5cf','#eee6eb'));
    c.restore();
    path('M170 168 Q167 177 173 189 Q171 181 172 170Z','#f7f0f4');
    path('M158 179 Q164 185 167 194 L158 189Z','#faf6f7');
    path('M155 186 Q165 192 169 199',null,'#b3a6b2',1.01);
    path('M155 188 Q165 194 162 197',null,'#f9f5f8',2.24);
    path('M143 171 Q151 167 154 165 Q163 173 171 177 L165 178 L165 184 Q155 178 146 175',
      blend(166,184,'#da223d','#8f142a'),'#6a1926',1.23);
    path('M148 174 Q153 182 158 183 L155 178 L157 177 L146 171','#b31932','#721629',1.05);
    path('M102 180 Q106 173 106 167 C106 154 111 142 122 140 L123 147 L111 166Z',
      blend(145,178,'#955238','#c88358'));
    path('M111 170 C104 156 117 142 124 142 L122 150 Q113 154 115 162 L113 167Z',
      blend(142,168,'#ffdfd2','#ffe9de'));
    path('M111 170 C104 156 117 142 124 142',null,'#6d3c34',1.59);
    path('M141 142 Q152 140 157 162 L151 167 L144 159 L140 149Z','#7f4936');
    path('M141 144 Q157 151 146 170 L145 166 Q149 157 137 151 L138 146Z',
      blend(146,170,'#fbded5','#ffeddf'));
    path('M141 144 Q157 151 146 170',null,'#6f3d34',1.55);
    // Carry the long lock past the old glove to the rose at the waist.
    path('M97 167 Q102 166 103 154 Q107 172 91 183 Q83 191 91 196 Q101 192 104 181 L113 171 Q109 174 100 172Z',
      blend(159,193,'#ab6842','#d8996d'));
    path('M97 165 Q98 175 88 182 Q79 189 88 197',null,'#864328',1.43);
    path('M108 173 Q103 188 91 192',null,'#f4b983',1.34);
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
// At 3x texture resolution one complete RGBA texel can be copied at
// once. The inverse column map is shared by every row below the neckline.
// Short turning poses perform this work. A full stride just draws the cache.
function project(card,form,d,t,join,crown=0){
  const {ctx,src,out,pixels}=card,{n,depth,flat,shoulder,slope,curl,lookup,coords}=form;
  if(t===0&&crown===0){out.set(src);ctx.putImageData(pixels,0,0);return}
  let before=-1,x0=0,x1=n;
  const first=card.first??0,last=card.last??pixels.height;
  for(let v=first;v<last;v++){
    const i=v*n;
    const k=1-smooth((v-7*R)/(join-7*R));
    if(k!==before){
      for(let j=0;j<=n;j++){
        const body=flat[j]+d*depth[j];
        coords[j]=j+t*(body+k*(slope[j]+d*shoulder[j]))+k*crown*curl[j];
      }
      x0=max(0,Math.ceil(coords[0]));
      x1=min(n,floor(coords[n-1])+1);
      let j=0;
      for(let u=x0;u<x1;u++){
        while(j<n-1&&coords[j]+coords[j+1]<u*2)j++;
        lookup[u]=j;
      }
      before=k;
    }
    if(x0)out.fill(0,i,i+x0);
    if(x1<n)out.fill(0,i+x1,i+n);
    for(let u=x0;u<x1;u++)out[i+u]=src[i+lookup[u]];
  }
  ctx.putImageData(pixels,0,0,0,first,n,last-first);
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
  const form=shape(hub,head.center,trim);
  const join=min(38,cap-y-4)*R;
  let old=-1,way=0,yaw=0;
  function draw(ctx,front,d,p,wind,look){
    if(old!==p||way!==d||yaw!==look){
      // The front hem lies over the knee. Use exactly the same mapping
      // on both sides of that mask so diagonal trim cannot split in two.
      project(side,form,d,p,join,look);
      project(skirt,form,d,p,join,look);
      old=p;way=d;yaw=look;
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
