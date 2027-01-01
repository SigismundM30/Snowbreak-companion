// Separate ornaments from the 256-unit portrait before curving the scalp.
// Negative depths are behind the ears. A strip follows the skull while a
// rigid gem has its own tangent plane. Far ties pass behind the skull.
import {smooth} from './heading.js';
const {abs,sin,max}=Math;
const vidya=new Set(['rvidya','cvidya2','cvidya3']);
export function regalia(part){
  function maid(hair){
    const cap='M74 94 Q86 49 128 51 Q170 49 182 94Z';
    return [
      part(116,50,'backBow','M64 70 L65 60 L83 57 L79 31 L113 33 L119 25 L146 25 L144 43 Q114 35 90 59 L83 73Z'),
      part(80,79,'trail','M86 68 C82 79 78 93 74 110 L70 139 L59 141 L58 71Z'),
      part(176,79,'trail','M169 68 C175 83 178 94 182 111 L185 139 L199 141 L198 70Z'),
      part(128,52,'lace','M83 78 L86 66 C100 34 153 29 172 66 L174 78 L167 78 C155 43 103 41 88 78Z',hair,cap),
      part(157,75,'pin','M146 80 L149 74 L154 70 L160 71 L166 69 L168 77 L155 78Z',hair)
    ];
  }
  const halo=()=>part(137,47,'orbit','M93 25 H197 V69 L161 69 Q144 50 123 50 L114 50Z');
  function chains(){
    return [
      part(128,66,'chain','M78 54 L88 52 Q126 68 166 45 L170 49 L164 54 L176 66 L176 72 L146 61 Q109 78 85 78 L82 72Z','43384e 54445b'),
      part(82,69,'medal','M73 65 L88 66 L89 86 L66 89Z','53475d','M70 89 Q72 72 86 57 L92 90Z'),
      part(175,70,'medal','M169 67 L181 68 L181 82 L170 79Z','403349','M166 61 Q177 67 179 88 H169Z')
    ]
  }
  return {
    rclorina:maid('ffd37d'),cclorina2:maid('efdfdf'),
    cclorina3:[halo()],cclorina4:[halo(),
      part(86,77,'trail','M92 73 Q87 89 75 105 L66 112 L63 92 L81 70Z','e0d6d4','M70 111 L75 91 Q85 65 99 64 V111Z'),
      part(170,77,'trail','M160 70 Q169 91 181 104 L189 113 L192 93 L176 70Z','e0d6d4','M187 110 L181 92 Q175 65 157 64 V111Z')],
    rvidya:chains(),cvidya2:chains(),
    cvidya3:[
      part(128,65,'chain','M76 60 Q90 46 115 51 Q128 69 140 51 Q166 46 178 60 L179 72 L154 76 L139 59 L133 72 L122 72 L112 57 L101 75 L79 77Z','55475b 45394e'),
      part(77,70,'medal','M70 62 L83 59 L90 67 L77 95 H69Z','483e55','M71 95 Q73 69 86 59 L92 82Z'),
      part(179,70,'medal','M185 62 L174 59 L167 67 L180 95 H187Z','483e55','M185 95 Q183 69 170 59 L164 82Z')],
    rnita:[
      part(128,58,'chain','M78 74 Q87 41 128 33 Q169 41 178 74 L171 77 Q145 70 128 46 Q110 73 83 78Z','ede0fa f3e5ee'),
      part(128,51,'jewel','M125 30 H131 L132 41 L141 54 L138 71 L133 71 L131 83 H124 L123 71 L117 72 L115 54 L124 41Z','eee1f4 f7edec')],
    rharu:[
      part(128,51,'comb','M104 28 H153 V49 Q127 52 104 49Z','734746','M104 55 Q127 44 153 55 V60 H104Z'),
      part(92,90,'pin','M82 100 L87 81 L98 81 L98 94Z','805351'),
      part(164,90,'pin','M174 100 L169 81 L158 81 L158 94Z','805351')],
    rlongyan:[
      part(94,64,'foxEar','M79 70 L79 28 H96 L110 46 L92 71Z'),
      part(162,64,'foxEar','M177 70 L177 28 H160 L146 46 L164 71Z'),
      part(128,54,'tiara','M88 74 Q101 49 117 48 L117 38 L136 38 L142 49 Q156 49 168 75 L163 78 Q130 37 94 80Z','fff4f4 e8dde4','M86 82 Q128 33 170 82 V92 H86Z'),
      part(83,82,'tie','M60 67 L86 61 L95 72 L88 89 L84 103 L73 104 L73 94 L59 98Z','d9cddd','M70 108 Q76 77 96 66 V110Z'),
      part(173,82,'tie','M163 71 L181 56 L208 66 L202 87 L226 110 L209 124 L196 114 L203 148 L183 148 L170 94 L160 92Z','dbd1d8','M163 65 Q187 93 188 136 L170 128 L159 73Z')],
    cfritia3:[
      part(128,55,'imperial','M92 24 H164 V65 Q128 46 92 65Z','ffacb1','M90 74 Q128 43 166 74 V83 H90Z'),
      part(83,83,'tie','M74 61 L97 62 L85 91 L79 138 L72 138 L75 119 L55 119 L60 76Z','fd91a6','M76 135 Q70 84 96 66 L99 137Z'),
      part(173,83,'tie','M182 61 L159 62 L171 91 L177 138 L184 138 L181 119 L201 119 L196 76Z','fd91a6','M180 135 Q186 84 160 66 L157 137Z')]
  }
}
const roots={
  rclorina:[51,'ffcd6e','78382b','fff0b5'],cclorina2:[51,'e5d6db','594255','fffafa'],
  cclorina3:[50,'ffce70','743f27','fff2b0'],cclorina4:[49,'e4d7db','544350','fffafa'],
  rlongyan:[55,'e4d9df','574252','ffffff'],rharu:[50,'754945','322027','b77d7d'],cfritia3:[55,'ff94a6','742839','ffced4'],
  rnita:[31,'f1e1f2','614158','fbf2ff'],
  rvidya:[32,'493e55','261829','77667e'],cvidya2:[32,'493e55','261829','77667e'],cvidya3:[32,'493e55','261829','77667e']
};
export function bindRoots(c,id){
  if(!roots[id])return;
  const [y,col,line,light]=roots[id],veil=id==='rnita',cut=vidya.has(id)?86:veil?82:id==='rharu'?62:84;
  c.save();c.translate(128,y);
  const extended=veil||id==='cclorina3';
  const edge=new Path2D('M-53 111 C-68 44 -45 0 0 0 C45 0 68 44 53 111 Q0 128 -53 111Z');
  const top=extended?cut-y+6:147-y;
  const mask=new Path2D(edge);mask.rect(-118,-y,236,top+y);
  c.save();c.clip(mask,'evenodd');c.clearRect(-118,-y,236,top+y);c.restore();
  c.save();c.clip(edge);c.globalCompositeOperation='destination-over';
  c.fillStyle='#'+col;c.fillRect(-62,-y,124,top+y);c.restore();
  c.save();c.clip(edge);
  const g=c.createLinearGradient(0,0,0,cut-y+10);
  g.addColorStop(0,'#'+col);g.addColorStop(.46,'#'+light);g.addColorStop(.8,'#'+col);g.addColorStop(1,'#'+col+'00');
  c.fillStyle=g;c.fillRect(-64,-2,128,cut-y+12);
  if(!veil){
    for(let i=-4;i<=4;i++){
      const x=i*12;c.beginPath();c.moveTo(0,2);c.quadraticCurveTo(x*.91,5+abs(i)*2,x,cut-y+5);
      c.strokeStyle='#'+line+'58';c.lineWidth=.82;c.stroke();
    }
    c.fillStyle='#ffffff80';
    for(let [x,z,m] of [[-28,19,1.8],[-23,17,2.5],[-18,15,1.4],[16,15,2],[21,17,2.5],[26,20,1]]){c.beginPath();c.ellipse(x,z,m,3.3,-x/43,0,2*Math.PI);c.fill()}
  }else{
    c.strokeStyle='#b094b6';c.lineWidth=1.15;c.beginPath();c.moveTo(-54,44);c.quadraticCurveTo(-26,41,0,9);c.quadraticCurveTo(26,41,54,44);c.stroke();
  }
  if(id==='rclorina'||id==='cclorina2'||id==='cclorina4'||id==='cfritia3'||id==='rlongyan'||vidya.has(id)){
    for(const d of [-1,1]){
      c.save();c.scale(d,1);
      const edgeTone=c.createLinearGradient(36,0,57,0);
      edgeTone.addColorStop(0,'#'+col+'00');edgeTone.addColorStop(.53,'#'+col);edgeTone.addColorStop(1,'#'+line);
      c.fillStyle=edgeTone;
      c.beginPath();c.moveTo(31,21);c.quadraticCurveTo(44,37,43,100);c.lineTo(70,109);c.lineTo(70,26);c.closePath();c.fill();
      c.strokeStyle='#'+line+'84';c.lineWidth=.91;c.beginPath();c.moveTo(26,9);
      c.bezierCurveTo(48,27,48,60,50,91);c.stroke();
      c.strokeStyle='#'+light+'92';c.lineWidth=1.65;c.beginPath();c.moveTo(47,39);
      c.quadraticCurveTo(50,44,50,52);c.stroke();c.restore();
    }
  }
  c.restore();c.beginPath();c.rect(-68,-3,136,top+3);c.clip();
  c.strokeStyle='#'+line;c.lineWidth=1.8;c.stroke(edge);
  c.restore();
  if(vidya.has(id)){
    c.save();c.fillStyle='#ffe3d8';c.fillRect(121,111,14,7);c.restore();
  }
}
// These arcs start at the temple mounts and meet at a raised clasp.
// Move the clasp toward the brow, then let the far end pass out of view.
// Map the two edges of the original scalloped headband about the scalp.
// The small curved strips share their seam; distant lace recedes at the temple.
function laceSurface(c,yaw,a,u,v,w,h){
  const dir=yaw<0?-1:1,t=abs(yaw),z=t*t;
  const top=128+22*yaw;
  for(const side of [dir,-dir]){
    const far=dir===side,opacity=far?1-smooth((t-.29)/.54):1;
    if(!opacity)continue;
    const end=128+side*44*(1-.76*z)-10*yaw;
    const stop=far?Math.max(dir*(end-top),5)*dir:end-top;
    const at=x=>{
      const r=abs(x-128)/44;
      return [top+r*stop, (8-21*r*r)*z-3.7*z*sin(r*Math.PI)];
    };
    const start=side<0?-47:0;
    c.save();c.globalAlpha*=opacity;
    for(let p=start;p<start+47;p+=2){
      const q=Math.min(start+47,p+2),x=128+p;
      const [l,y]=at(x),[r,b]=at(128+q);
      c.save();c.transform((r-l)/(q-p),(b-y)/(q-p),0,1,l,y);
      c.drawImage(a,3*(x-u),0,3*(q-p+.32),a.height,0,v,q-p+.32,h);c.restore();
    }
    c.restore();
  }
}
export function bandSurface(c,kind,yaw,id,a,u,v,w,h){
  if(kind==='lace')return laceSurface(c,yaw,a,u,v,w,h);
  const t=abs(yaw),d=Math.sign(yaw)||1,z=t*t;
  const veil=id==='rnita',lace=kind==='lace',crown=kind==='tiara';
  const chain=kind==='chain';
  const cx=128+(veil?41:chain?44:25)*yaw,cy=(veil?43:chain?68:lace?48:53)+(chain?3:10)*z;
  const gold=veil?'#ffdc5c':'#f8d699',edge=veil?'#966034':'#6e4233';
  const stone=(x,y,rx,ry,fill,stroke)=>{
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*Math.PI);c.fillStyle=fill;c.fill();
    if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke()}
  };
  for(const side of [d,-d]){
    const far=side===d,fade=1-smooth((side*yaw-.21)/.42);
    if(fade<.001)continue;
    c.save();c.globalAlpha*=fade;
    const base=veil?45:chain?id==='cvidya3'?51:46:lace?48:45;
    const x=128+side*base*(1-.77*z)+(chain?veil?12:5:crown?-17:-10)*yaw;
    const y=(veil?74:chain?70:lace?77:80)+z*(chain?3:0);
    const bow=chain?veil?10:id==='cvidya3'?-7:6:-7;
    const point=f=>[cx+(x-cx)*f+(chain?0:side*6*sin(f*Math.PI)),cy+(y-cy)*f+bow*sin(f*Math.PI)];
    const span=Math.hypot(x-cx,y-cy),steps=max(4,Math.round(span/(chain?4:5)));
    const stroke=(col,w,k=0)=>{
      c.beginPath();c.moveTo(cx,cy);
      for(let j=1;j<=steps;j++){const [px,py]=point(j/steps);c.lineTo(px,py+k*sin(Math.PI*j/steps))}
      c.strokeStyle=col;c.lineWidth=w;c.stroke();
    };
    if(chain){
      stroke(edge,2.4);stroke(gold,1.26);
      stroke(edge,1.88,veil?-15:id==='cvidya3'?7:-9);stroke(gold,1.12,veil?-15:id==='cvidya3'?7:-9);
      for(let j=1;j<steps;j++){
        const [x0,y0]=point(j/steps);stone(x0,y0,1.57,1.47,gold);
        if(!veil&&j%3===1&&id==='cvidya3'){
          stone(x0,y0+5.7,3.7,4.2,gold,edge);stone(x0-1,y0+4,1.28,1.17,'#fff5ce');
        }
        if(veil&&j===Math.floor(steps*.6))stone(x0,y0-14,3.4,1.66,'#19c7ce',edge);
      }
      if(veil)stone(x,y,3.2,3.2,gold,edge);
      if(!veil&&id!=='cvidya3'&&side<0){
        const [x1,y1]=point(.72);
        stroke(edge,1.9,8);stroke(gold,1.1,8);
        stone(x1,y1+11,2.5,5.5,gold,edge);stone(x1-.55,y1+9,1,2.28,'#fff4df');
      }
    }else{
      stroke(crown?'#463c50':'#341d24',8);stroke(crown?'#c6bdcf':'#992d34',5.65);
      for(let j=0;j<=steps;j++){
        const [x0,y0]=point(j/steps);
        const k=far?1-.42*t:1;
        stone(x0,y0-2,(crown?2.1:3.6)*k,crown?2.4:3.9,crown?'#fff7fb':'#c34444',crown?'#635467':'#542029');
        stone(x0-.5,y0-3,1.3*k,.92,crown?'#fff':'#f07e68');
      }
    }
    c.restore();
  }
  if(crown){
    c.save();c.translate(cx,cy);c.scale(1-.38*z,1);
    solid(c,'M-10 2L-14 -5L-6 -3L0 -11L6 -3L14 -5L10 2Z','#f7f1ff','#49394a');
    solid(c,'M0 -8 L4 -3 L0 2 L-4 -3Z','#827ae2','#4b3654');
    stone(-1,-5,1.3,1.2,'#fff');c.restore();
  }else if(id==='cvidya3'){
    c.save();c.translate(cx,cy);c.scale(1-.44*z,1);
    solid(c,'M0 -5L4 0L0 5L-4 0Z','#f5ce82','#a4673c',.9);
    stone(-.6,-1.4,.9,1.25,'#fff');c.restore();
  }
}
export function frameLens(c,role,side,yaw,r){
  if(!vidya.has(role.id)||yaw<.025)return;
  c.save();
  c.globalAlpha*=smooth((yaw-.025)/.16);
  c.strokeStyle='#94572a';c.lineWidth=1.55;c.beginPath();c.ellipse(0,1,r+1.8,r+.8,0,0,Math.PI*2);c.stroke();
  c.strokeStyle='#f7d082';c.lineWidth=.82;c.stroke();
  const s=side;
  c.beginPath();c.moveTo(s*(r+1),-2);c.lineTo(s*(r+4+12*yaw),-5-1.3*yaw);
  c.strokeStyle='#85512a';c.lineWidth=1.6;c.stroke();
  c.restore();
}
function solid(c,path,fill,stroke,w=1.4){
  const p=new Path2D(path);
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
}
export function volume(c,id,kind,side,yaw){
  if(kind==='jewel'){
    solid(c,'M0 -17L10 1L0 16L-10 1Z','#ffce5a','#9e6635');
    solid(c,'M0 -10L6 1L0 11L-6 1Z','#27c8d6','#895e31');
    solid(c,'M-2 3L1 -6L3 -2Z','#b7fcff');
    solid(c,'M0 16V20L3 24L0 29L-3 24L0 20 M-8 5L-11 13L-8 16L-6 13Z M8 5L11 13L8 16L6 13Z','#31cede','#996638',1.08);
  }else if(kind==='foxEar'){
    // In profile the inner fold faces the muzzle. Rotate the ear
    // about its base instead of retaining the outward front splay.
    c.scale(side,1);
    const turn=smooth(abs(yaw)),pin=side*yaw<0;
    c.transform(1-.21*turn,0,(pin?.47:.25)*turn,1,0,0);
    solid(c,'M-22 6 Q-18 -14 9 -34 Q22 -13 13 12Z','#eee7f1','#382630',1.95);
    solid(c,'M-14 1 Q-5 -17 8 -27 Q15 -9 9 6Z','#f2b9aa','#986969',1);
    solid(c,'M-14 2 L-1 -14 L-3 -5 L8 -13 L6 1 L14 2 L9 11Z','#fff7f1');
    solid(c,'M2 -28 L9 -34 L13 -23 L9 -27 L9 -23Z','#4b353c');
  }else if(kind==='medal'){
    c.fillStyle='#ffc968';c.strokeStyle='#875022';c.lineWidth=1.05;
    c.beginPath();c.ellipse(0,0,4,5,0,0,6.29);c.fill();c.stroke();
    c.fillStyle=id==='cvidya3'?'#bf3426':'#ffef9a';c.beginPath();c.ellipse(0,0,2,3,0,0,6.29);c.fill();
    solid(c,'M0 4V9 M0 9 Q-6 15 0 18 Q6 15 0 9Z','#f8d08a','#925727',1);
  }else return false;
  return true;
}
