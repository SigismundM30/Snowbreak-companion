// Raised ornaments are isolated once, in the native illustration. This lets
// the crown pass over the fringe and roll behind the skull independently
// of the hair silhouette. Small hanging parts are already separate here.
import {smooth} from './heading.js';
const {abs,min,round,sign}=Math;
const R=3;
const bands={
  qkatya:{
    bounds:[65,44,147,75],
    cut:'M76 85 L80 75 L87 69 L99 71 L105 65 L112 67 Q123 58 134 62 Q142 53 151 56 L156 48 L162 52 L163 62 Q176 63 181 71 L182 68 Q191 72 191 85 Q206 87 206 106 L192 106 L186 115 L180 108 L167 110 L169 93 L173 90 L163 79 L159 77 L156 82 L151 76 L145 68 L142 70 L136 67 L128 68 L114 72 Q130 73 128 81 L107 84 L102 82 L95 86 L89 85 L82 91 L75 91Z'
  },
  qchenxing:{
    bounds:[42,28,169,113],
    cut:'M45 132 V85 L64 80 Q66 72 74 69 L79 59 L85 58 Q81 45 93 43 L95 50 L102 52 Q107 47 116 52 L120 43 L128 40 Q138 31 146 33 L144 39 L140 41 L143 45 L137 50 L147 50 L151 53 L155 45 Q165 43 165 58 L171 62 L171 70 L190 73 L202 89 L209 99 L210 133 H191 L179 112 L169 104 L164 97 L158 91 Q141 96 129 80 L119 77 Q105 91 91 89 L85 96 L76 106 L67 115 L64 132Z',
    wipe:'M39 2 H212 V133 L184 133 L175 117 L169 124 L158 116 L153 100 L143 95 Q134 87 128 87 Q128 104 121 105 Q113 102 113 87 L105 92 L95 92 L89 119 L76 123 L72 112 L68 134 L39 134Z',
    hair:'M74 141 C61 132 62 109 63 103 C63 68 82 55 95 50 Q113 35 135 40 Q154 39 164 55 C182 62 184 81 183 96 Q192 127 179 141 L168 145 L82 151Z',
    ground:['#f8efec','#e4d4d2','#fff7f3','#d6c6c5','#fff7ee'],
    stroke:'#743f3b', strands:'M64 128 Q61 112 79 99 M176 98 Q192 115 177 132 M167 93 Q184 114 167 126 M81 114 Q78 103 94 88 M150 87 Q162 93 168 117 M67 99 Q75 79 101 72 Q82 84 82 106 M83 73 Q99 53 128 56 Q158 52 177 80 M105 90 Q104 68 122 59 M119 78 Q113 91 118 105 M124 84 Q121 93 126 102 M120 79 Q142 72 153 96 M148 64 Q175 74 182 103 M127 44 Q151 42 156 63',
    shine:'M89 73 Q99 63 113 61 M100 82 Q102 74 108 71 M145 61 Q164 65 170 76 M162 89 L167 97 M174 100 Q185 117 176 125 M145 53 Q162 60 165 70'
  },
  qyao:{
    bounds:[59,26,152,104],
    cut:'M62 124 L62 66 L76 64 Q75 50 93 49 L100 54 Q98 34 109 32 L116 39 L114 42 L120 41 L126 30 H136 L139 39 L146 41 L152 33 Q164 31 163 50 L169 55 Q184 43 192 57 L204 56 L209 63 L209 126 L193 126 L190 108 L173 87 L165 75 L150 70 L133 79 L115 75 L100 67 L88 78 L77 107 L76 127Z',
    wipe:'M60 14 H209 V121 L195 125 L179 100 L166 81 L150 77 L132 83 L114 76 L100 68 L82 92 L71 128 H60Z',
    hair:'M73 136 Q67 106 79 80 Q74 68 89 50 Q91 25 116 26 Q131 15 152 26 Q182 23 183 53 Q196 64 189 76 Q201 103 194 128 L169 135 L95 136Z',
    ground:['#673533','#55302c','#723731','#492728','#562829'],
    stroke:'#321415',strands:'M84 62 Q92 50 108 50 M147 24 Q166 31 160 60 M186 68 Q183 59 173 56 M74 103 Q84 69 112 65 Q85 61 87 50 M103 46 Q106 35 123 36 M97 86 Q107 61 128 58 M126 49 Q151 49 163 78 M141 38 Q167 31 174 49 M146 57 Q171 52 187 100',
    shine:'M91 60 Q89 53 97 48 M110 48 Q128 36 146 44 M154 42 Q172 39 174 52 M107 75 L100 82'
  }
};
function clear(c,shape){
  const {bounds:[x,y,w,h],hair,cut,ground,stroke,strands,shine}=shape;
  const path=new Path2D(shape.wipe||cut),dome=new Path2D(hair);

  const g=c.createLinearGradient(x,y,x+w*.12,y+h);
  ground.forEach((color,j)=>g.addColorStop(j/(ground.length-1),color));
  // Repaint just the hair revealed as the metalwork turns away.
  c.save();c.clip(path);
  c.clearRect(0,0,256,180);c.lineWidth=2.02;
  c.strokeStyle=stroke;c.fillStyle=g;c.fill(dome);c.stroke(dome);
  c.clip(dome);
  c.strokeStyle=stroke+'6c';c.lineWidth=1.11;c.stroke(new Path2D(strands));
  c.strokeStyle=shape===bands.qyao?'#af665b80':'#ffffffb4';c.lineWidth=2.8;c.stroke(new Path2D(shine));
  c.restore();
}
function lift(c,shape){
  const [x,y,w,h]=shape.bounds;
  const a=document.createElement('canvas');a.width=w*R;a.height=h*R;
  const g=a.getContext('2d');
  g.scale(R,R);g.translate(-x,-y);g.clip(new Path2D(shape.cut));
  g.drawImage(c.canvas,x*R,y*R,w*R,h*R,x,y,w,h);
  if(shape===bands.qkatya){
    c.save();c.globalCompositeOperation='source-atop';
    c.clip(new Path2D('M72 98 Q75 79 85 74 L106 63 L129 59 Q146 50 159 49 Q181 57 192 76 Q203 83 205 101 L199 106 Q196 115 190 115 L185 123 Q174 115 168 121 L164 108 Q163 89 153 79 L129 83 L109 85 L92 91Z'));
    const blue=c.createLinearGradient(123,48,138,109);
    blue.addColorStop(0,'#334375');blue.addColorStop(.56,'#37447e');blue.addColorStop(1,'#293673');
    c.fillStyle=blue;c.fillRect(60,40,158,91);
    c.fillStyle='#d7ddff';c.strokeStyle='#5367a0';c.lineWidth=1.76;
    for(const path of ['M61 58 L102 61 Q85 73 76 101 H61Z','M185 67 Q196 68 203 93 Q210 106 216 110 V125 H194 Q200 110 198 92 Q196 79 185 67Z']){
      const area=new Path2D(path);c.fill(area);c.stroke(area)
    }
    c.lineWidth=1.16;c.strokeStyle='#1c255cd9';
    c.stroke(new Path2D('M175 55 Q200 77 195 107 Q194 115 190 119 M94 88 Q117 53 140 68 M139 51 C165 53 182 77 180 113 M144 56 Q169 57 172 92 M140 61 C154 66 161 88 154 109 M167 52 Q188 61 189 99 Q191 117 181 123 M103 62 Q85 81 86 98'));
    c.strokeStyle='#576BA7bb';c.lineWidth=3.2;c.stroke(new Path2D('M93 72 Q84 81 83 87 M145 54 Q165 57 170 69 M168 58 Q184 65 187 77'));
    c.fillStyle='#6675b3a8';for(const [x,y] of [[109,75],[121,73],[166,78],[180,84],[188,88]]){c.beginPath();c.ellipse(x,y,2.8,4.8,-.48,0,Math.PI*2);c.fill()}
    c.restore();
    c.save();c.globalCompositeOperation='source-atop';
    const curl=c.createLinearGradient(0,89,0,128);
    curl.addColorStop(0,'#36488100');curl.addColorStop(.45,'#2e3e78');curl.addColorStop(1,'#242d6604');
    c.fillStyle=curl;c.fill(new Path2D('M157 95 L192 89 Q196 116 185 130 L172 126 Q158 109 157 95Z'));
    c.strokeStyle='#1b2d6ca8';c.lineWidth=1.35;
    c.stroke(new Path2D('M160 88 Q165 102 178 116 M171 86 Q191 124 166 128 M187 89 Q194 121 185 132'));
    c.restore();
  }else clear(c,shape);
  return {a,x,y,w,h};
}
export function diadem(c,id,turn){
  if(id==='cfenny')return lion(c,turn);
  const data=bands[id];
  if(!data)return null;
  let bun;
  if(id==='qchenxing'){
    bun=document.createElement('canvas');bun.width=97*R;bun.height=68*R;
    const b=bun.getContext('2d');
    b.scale(R,R);b.translate(-78,0);
    const shell=new Path2D('M98 38 Q101 19 128 19 Q154 15 164 35 Q170 52 146 61 L111 66 Q87 61 98 38Z');
    const shade=b.createLinearGradient(0,19,4,61);
    shade.addColorStop(0,'#fff6f1');shade.addColorStop(.46,'#f9ece6');shade.addColorStop(1,'#ac8983');
    b.fillStyle=shade;b.fill(shell);b.lineWidth=2;b.strokeStyle='#763d34';b.stroke(shell);
    b.lineWidth=1;b.strokeStyle='#b4918c';
    b.stroke(new Path2D('M107 57 Q133 15 159 40 M117 50 Q150 22 163 48'));
    b.save();b.clip(new Path2D('M92 45 L92 4 H171 V41 Q158 46 148 43 Q142 24 122 40 L108 47Z'));
    b.drawImage(c.canvas,78*R,0,97*R,68*R,78,0,97,68);b.restore();
    b.save();b.clip(shell);
    const curl=b.createLinearGradient(0,30,0,55);
    curl.addColorStop(0,'#ebd8d000');curl.addColorStop(.54,'#efdfdbea');curl.addColorStop(1,'#c59f9e');
    b.fillStyle=curl;b.fillRect(93,29,79,38);
    b.strokeStyle='#9e73739f';b.lineWidth=1.05;
    b.stroke(new Path2D('M112 47 C128 22 159 33 164 46 M127 50 Q147 35 167 51 M104 39 Q117 20 129 23'));
    b.strokeStyle='#ffffffe0';b.lineWidth=2.18;
    b.stroke(new Path2D('M121 35 Q135 24 149 29 M141 40 Q149 38 156 43'));
    b.restore();
  }
  const {a,x,y,w,h}=lift(c,data);
  const rim=document.createElement('canvas');rim.width=256*R;rim.height=h*R;
  const bc=rim.getContext('2d');
  let prev=2;
  function paint(ctx,s){
    if(s!==prev){
      bc.clearRect(0,0,rim.width,rim.height);
      let u=x,p=round(turn.face(x,s)*R);
      const d=sign(s),t=abs(s);
      for(let v=x+4;u<x+w;v+=4){
        const b=min(v,x+w);
        const q=round(turn.face(b,s)*R);
        const away=d*((u+b)*.5-(id==='qkatya'?156:turn.axis));
        bc.globalAlpha=1-smooth((away-9)/25)*smooth((t-.57)/.34);
        if(q>p&&bc.globalAlpha>0)bc.drawImage(a,(u-x)*R,0,(b-u)*R,h*R,p,0,q-p,h*R);
        p=q;u=b;
      }
      bc.globalAlpha=1;prev=s;
    }
    if(id==='qchenxing'){
      // The gold plume sweeps back from the rigid forehead jewel. The
      // upper ridge and its setting have different depths in 欣描红妆.
      const pivot=62,top=pivot-y,shear=.70*s;
      ctx.save();ctx.transform(1,0,shear,1,-pivot*shear,0);
      ctx.drawImage(rim,0,0,256*R,(top+.42)*R,0,y,256,top+.42);ctx.restore();
      ctx.drawImage(rim,0,top*R,256*R,(h-top)*R,0,pivot,256,h-top);
    }else ctx.drawImage(rim,0,y,256,h);
  }
  return {paint,behind(ctx,s){
    if(!bun)return;
    ctx.save();ctx.translate(130+(turn.center-130)*s*s-28*s,7.7*s*s);ctx.scale(1-.095*s*s,1);
    ctx.drawImage(bun,-52,0,97,68);ctx.restore();
  },dispose(){rim.width=rim.height=a.width=a.height=0;if(bun)bun.width=bun.height=0}};
}
// Fenny's raised lion face rolls over the red cap. The fur hem stays
// against the fringe, while the brass side disc rolls out from under
// the brow. Reuse the painted brow, nose and eyes without mirroring.
function lion(c,turn){
  const hem='M62 100 Q69 94 80 95 Q83 89 95 88 C103 82 116 72 131 72 Q147 71 167 87 Q177 87 182 95 Q193 95 198 104';
  const border=new Path2D(hem+' L204 27 H56Z');
  const front=document.createElement('canvas'),layer=document.createElement('canvas');
  front.width=layer.width=256*R;front.height=layer.height=110*R;
  const a=front.getContext('2d'),b=layer.getContext('2d');
  a.scale(R,R);a.clip(border);a.drawImage(c.canvas,0,0,256,c.canvas.height/R);
  c.save();c.clip(border);c.clearRect(0,0,256,122);
  const red=c.createLinearGradient(0,44,0,109);
  red.addColorStop(0,'#fb5443');red.addColorStop(.69,'#d7241c');red.addColorStop(1,'#ac1713');
  c.fillStyle=red;c.strokeStyle='#6a281d';c.lineWidth=2.5;
  const hood=new Path2D('M72 103 C73 73 90 46 128 47 C169 47 189 68 190 103 L178 113 H78Z');
  c.fill(hood);c.stroke(hood);c.restore();
  let last=2;
  function paint(ctx,s){
    if(last!==s){
      const d=sign(s),t=abs(s);
      b.setTransform(1,0,0,1,0,0);b.clearRect(0,0,layer.width,layer.height);
      b.save();b.setTransform(R,0,0,R,0,0);
      // Map the upper edge of the fluffy brim to the actual coiffure.
      const path=new Path2D();
      const line=[[60,105],[70,96],[80,95],[87,90],[95,88],[107,81],[119,75],[131,72],[143,74],[155,80],[167,87],[177,90],[182,95],[191,97],[203,105]];
      path.moveTo(20,23);for(const [x,y] of line)path.lineTo(turn.scalp(x,s),y+.6);
      path.lineTo(239,23);path.closePath();b.clip(path);
      if(t>0){
        b.save();b.translate(129,0);b.scale(d,1);b.globalAlpha=smooth((t-.06)/.52);
        b.lineCap=b.lineJoin='round';
        const collar=new Path2D('M-43 90 Q-43 57 -19 54 Q0 48 23 55 Q42 57 49 94 L31 79 L-26 90Z');
        b.fillStyle=red;b.fill(collar);
        b.translate(-50+19*t,76-4*t);
        b.scale(.36+.64*t,1);
        const fluff=new Path2D('M-10 -7 C-23 -10 -20 -23 -15 -23 Q-14 -30 -7 -28 Q0 -33 6 -28 Q17 -30 21 -20 Q29 -13 22 -3 L6 -8Z');
        const soft=b.createLinearGradient(0,-30,0,-5);
        soft.addColorStop(0,'#fffcf5');soft.addColorStop(.55,'#f5e8e7');soft.addColorStop(1,'#c69d94');
        b.fillStyle=soft;b.strokeStyle='#623327';b.lineWidth=1.9;b.fill(fluff);b.stroke(fluff);
        b.strokeStyle='#c798875e';b.lineWidth=2;
        b.stroke(new Path2D('M-13 -14 Q-13 -22 -6 -22 M-8 -20 Q-4 -28 4 -23 M4 -25 Q15 -25 17 -15'));
        b.strokeStyle='#fff9f1bb';b.lineWidth=3;
        b.stroke(new Path2D('M-12 -18 Q-7 -27 1 -25 M5 -24 Q17 -25 15 -19'));
        b.beginPath();b.moveTo(-7,7);b.quadraticCurveTo(9,20,33,8);
        b.lineWidth=3.3;b.strokeStyle='#852d19';b.stroke();b.lineWidth=1.7;b.strokeStyle='#ffd369';b.stroke();
        const gold=b.createLinearGradient(-10,-9,10,12);
        gold.addColorStop(0,'#ffeda2');gold.addColorStop(.43,'#efae35');gold.addColorStop(1,'#b36322');
        b.fillStyle=gold;b.strokeStyle='#753a20';b.lineWidth=1.85;b.beginPath();b.arc(0,0,11,0,6.284);b.fill();b.stroke();
        b.strokeStyle='#9f5423';b.lineWidth=1.1;b.beginPath();b.arc(0,0,7.25,0,6.284);b.stroke();
        b.fillStyle='#ffe691';b.beginPath();b.arc(-2,-2,3.75,0,6.284);b.fill();
        b.fillStyle='#fff8db';b.beginPath();b.arc(-5,-6,1.8,0,6.284);b.fill();
        b.restore();
      }
      // A short tuft covers the edge where the opposite brow recedes.
      b.save();b.translate(128,0);b.scale(d||1,1);
      b.globalAlpha=smooth((t-.53)/.4);
      b.strokeStyle='#7d3322';b.lineWidth=2.25;b.fillStyle=red;
      const crest=new Path2D('M33 55 Q51 48 54 62 Q59 65 57 75 Q46 72 31 71');
      b.fill(crest);b.stroke(crest);
      b.restore();
      b.setTransform(1,0,0,1,0,0);
      let x=54,p=round(turn.face(x,s)*R);
      for(let end=x+3;end<=207;end+=3){
        const q=round(turn.face(end,s)*R);
        const u=d*((x+end)*.5-turn.axis);
        b.globalAlpha=(1-smooth((u-6)/16)*smooth((t-.49)/.37))*(1-smooth((-u-43)/13)*smooth((t-.29)/.57));
        if(q>p&&b.globalAlpha>.002)b.drawImage(front,x*R,0,(end-x)*R,110*R,p,round(2.7*t*R),q-p,110*R);
        p=q;x=end;
      }
      b.restore();last=s;
    }
    ctx.drawImage(layer,0,0,256,110);
  }
  return {paint,dispose(){layer.width=layer.height=front.width=front.height=0}};
}
