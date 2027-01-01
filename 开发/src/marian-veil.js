// 纯白恋羽. The VRM attaches a short veil to the comb and a second,
// longer train to the waist. Keep both attachment points independent.
const perimeter='M32 121H117L108 149L101 161L95 174L83 186L91 194L85 210H36Z M147 120H248V256H148L149 234Q170 225 173 208L169 199L160 193L167 185L152 162Z';
const hair='M-11 -25C-35 -17 -38 14 -47 26Q-59 42 -53 52Q-53 42 -43 39C-55 54 -47 68 -33 68Q-39 64 -35 56Q-30 70 -13 62Q-23 60 -16 45C-8 33 -15 18 0 3Z';
const lace='M-8 -13 Q-27 -14 -41 13 C-55 40 -59 50 -73 73 Q-77 82 -68 78 Q-66 85 -58 80 Q-56 88 -47 81 Q-40 87 -35 78 Q-26 83 -23 76 L-3 12Z';
const train='M-3 0C-43 -2 -34 30 -60 55 Q-73 64 -87 68 Q-95 71 -87 76 Q-72 80 -55 77 Q-52 80 -43 76 Q-38 79 -30 75 Q-25 79 -17 75 C-4 66 -12 29 5 20Z';
const ease=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x));
export function detachVeil(c){
 c.save();c.globalCompositeOperation='destination-out';c.fill(new Path2D(perimeter));
 // The silk ends behind the front leg, not inside its boot.
 c.fill(new Path2D('M145 251H163V256H145Z'));c.restore()
}
export function bridal(layer,inertia){
 const atlas=document.createElement('canvas');atlas.width=atlas.height=768;
 const ctx=atlas.getContext('2d');ctx.scale(3,3);ctx.clip(new Path2D(perimeter));ctx.drawImage(layer,0,0,256,256);
 const step=inertia();
 function draw(c,g,turn,drop,lean,yaw,phase,f){
  const t=Math.abs(turn),d=Math.sign(turn)||1,k=ease((t-.03)/.47);
  const m=step(f,yaw);
  if(k<1){
   c.save();c.globalAlpha*=1-k;
   c.translate(128+lean*29,142+drop*.52);c.scale(1-.53*k,1);c.translate(-128,-142);c.drawImage(atlas,0,0,256,256);c.restore();
  }
  if(!k)return;
  c.save();c.globalAlpha*=k;c.lineCap=c.lineJoin='round';
  function stroke(path,fill,line,width=1.36){
    const p=new Path2D(path);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke(p)}
  }
  function grad(x1,x2,cols){
   const a=c.createLinearGradient(x1,0,x2,0);cols.forEach((v,i)=>a.addColorStop(i/(cols.length-1),v));return a
  }
  function flower(x,y,s){
   c.save();c.translate(x,y);c.scale(s,s);
   for(let i=0;i<5;i++){c.rotate(1.25664);stroke('M0 0 Q-6 -7 0 -7 Q5 -6 0 0','#ffffffcd','#c4b9c5',.82)}
   c.fillStyle='#e7c384';c.beginPath();c.arc(0,0,1.45,0,6.29);c.fill();c.restore()
  }
  const silk=['#eeeaf1','#fffafc','#c9bdce','#eeeaf0','#ddd5df','#f9f4f4'];
  c.save();c.translate(130+drop*.02-d*7*k,174+drop);c.scale(d*(.47+.53*k),1);
  c.rotate((.044+.032*Math.sin(phase-1))*t*g.weight);
  stroke(train,grad(-85,-12,silk),'#61444c',1.6);
  stroke('M-17 6Q-24 56 -60 74Q-34 58 -31 27M-12 20Q-24 54 -14 71Q-30 67 -12 20','#ac9eb580');
  stroke('M-86 72Q-61 78 -53 71 Q-47 76 -41 71 Q-36 74 -29 70 Q-25 73 -15 69',null,'#c79e5a',1.42);
  stroke('M-69 71C-46 60 -28 31 -23 12 M-44 70Q-32 59 -30 46 M-25 69Q-30 52 -20 36',null,'#fffdfb',1.8);
  for(let i=0;i<8;i++)flower(-76+i*8,74-i*.4,.54);
  c.restore();
  c.save();c.translate(129+48*lean-d*8,137+drop*.49);c.scale(d*(.75+.25*k),1);
  c.rotate(.042*t*g.weight+.028*m.wave*Math.sin(phase)+.038*m.lag*d);
  stroke(hair,grad(-49,-7,['#9b6044','#d3956d','#e8ac7b','#ac694a','#854732']),'#653a2f',1.8);
  stroke('M-33 0Q-28 15 -42 34Q-33 26 -28 17Q-48 54 -31 58Q-39 50 -26 34Q-20 24 -21 15Q-19 28 -27 41Q-8 29 -15 -8Z','#eba87a');
  stroke('M-22 18Q-21 29 -35 45 Q-29 39 -25 37 Q-32 46 -25 53 Q-27 46 -20 36 Q-14 25 -22 18','#f9caa1');
  stroke('M-33 15Q-32 24 -47 39M-28 21 C-25 32 -44 48 -37 56M-17 26Q-17 34 -23 42',null,'#854932',1.1);
  c.translate(3,-49);c.rotate(.028*m.wave*Math.sin(phase-.7));
  stroke(lace,grad(-65,-18,['#fdf8ffdf','#c8b9d3b8','#f7effbd9','#d7cbe1cf','#fffaffcb']),'#826778',1.15);
  stroke('M-22 8Q-50 58 -65 68 M-13 13Q-32 48 -40 74',null,'#fffaffb3',1.38);
  for(let i=0;i<8;i++)flower(-41-i*3.8,25+i*7,.59+i*.037);
  for(let i=0;i<5;i++)flower(-62+i*8.2,76-i*.8,.76);
  c.restore();c.restore()
 }
 return {draw,dispose(){atlas.width=atlas.height=0}}
}
