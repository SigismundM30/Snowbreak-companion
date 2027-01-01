import {frameLens} from './head-regalia.js';
// Positions use the pack's 256-unit artwork space. Move the native crown,
// ornaments and eyelashes; only the exposed cheek and turning locks are drawn.
import {eraseEye,complexion,eyePath} from './eyelids.js';
import {outlineAccessory} from './trailing.js';
import {looks} from './hair.js';
import {heading} from './heading.js';
import {headwear} from './adornment.js';
const R=3;
function ink(c,d,color,line,w=1.5){
  const p=new Path2D(d);c.fillStyle=color;c.fill(p);
  if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke(p)}
}
function tint(c,colors,x1,y1,x2,y2){
  const g=c.createLinearGradient(x1,y1,x2,y2);
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));
  return g;
}
function sheet(h){
  const canvas=document.createElement('canvas');
  canvas.width=256*R;canvas.height=h*R;
  const c=canvas.getContext('2d');c.scale(R,R);c.lineCap='round';c.lineJoin='round';
  return [canvas,c];
}
// Rotate the original crown, bangs, glasses and ornaments together around
// the skull. Draw the eyes again later, on the visible hemisphere only.
function headdress(source,role,points,bottom,skin){
  const [ex,ey,X,Y,mx,my]=points,center=(ex+X)*.5;
  const [clean,c]=sheet(bottom+2),[pic,out]=sheet(bottom+1);
  c.drawImage(source,0,0,256,256);
  outlineAccessory(c,role.id);
  for(const s of [-1,1]){
    c.save();c.translate(s<0?ex:X,s<0?ey:Y);c.rotate(Math.atan2(Y-ey,X-ex));eraseEye(c,role,s);c.restore();
  }
  c.fillStyle=skin;c.beginPath();c.ellipse(mx,my,7.4,4.1,0,0,Math.PI*2);c.fill();
  c.globalCompositeOperation='destination-in';
  const neck=c.createLinearGradient(0,bottom-6,0,bottom+1);
  neck.addColorStop(0,'#000');neck.addColorStop(1,'#0000');c.fillStyle=neck;c.fillRect(0,0,256,bottom+2);
  c.globalCompositeOperation='source-over';
  let last=-3;
  const turn=heading(role.id,center),column=turn.column;
  const wear=headwear(role.id,source,c,bottom,turn);
  // The silhouette of a round skull should survive the turn. At the
  // apex the visible cross-section shrinks to a point. Subtract the
  // horizontal travel of that contour, retaining motion inside it.
  const hairTop=({qlyfe:39,qfenny:41,qchenxing:40,qkatya:40,qmarian:45,
    qacacia:44,qmia:43,qyao:23,qtess:34,qsiris:43,qeatchel:48,qenya:48,
    cfritia:47,cmauxir:54,cbubu:66,cmarian2:60,cfritia2:53,rclorina:51,cclorina2:51,cclorina3:50,cclorina4:50,rharu:50,rlongyan:55,cfritia3:55})[role.id]??34;
  const correction=role.id==='cfenny'?0:role.id==='qtess'?19:16;
  const [shell,rows]=sheet(bottom+1);
  rows.setTransform(1,0,0,1,0,0);
  const low=Math.round((ey+Y)*.5-8);
  function roundHead(s){
    const depth=y=>Math.max(0,Math.min(1,(low-y)/(low-hairTop)));
    const delta=y=>-correction*s*depth(y)**2*R;
    rows.clearRect(0,0,shell.width,shell.height);
    for(let y=0;y<=bottom;){
      const b=y<hairTop?hairTop:y<low?Math.min(low,y+10):bottom+1;
      const start=delta(y),slope=(delta(b)-start)/((b-y)*R);
      rows.setTransform(1,0,slope,1,start,y*R);
      rows.drawImage(pic,0,y*R,pic.width,(b-y)*R,0,0,pic.width,(b-y)*R);
      y=b;
    }
    rows.setTransform(1,0,0,1,0,0);
  }
  const accents=role.id==='ccherno'?[
    [119,34,new Path2D('M118.5 82 C119 100 133 110 152 109 Q132 104 125 82 Z')]
  ]:null;
  function ornaments(ctx,amount){
    wear.front(ctx);
    if(accents)for(const [u,width,path] of accents){
      const x=column(u,amount)/R,w=column(u+width,amount)/R-x;
      ctx.save();ctx.translate(x,0);ctx.scale(w/width,1);ctx.translate(-u,0);
      ctx.clip(path);ctx.drawImage(source,0,0,256,256);ctx.restore();
    }
  }
  function draw(ctx,amount,f){
    if(last!==amount){
      out.save();out.setTransform(1,0,0,1,0,0);
      out.clearRect(0,0,pic.width,pic.height);
      const project=x=>column(x,amount);
      let a=0,previous=project(0);
      // Round shared edges once. The narrow columns approximate the
      // curved hairline while the transparent perimeter stays continuous.
      for(let b=4;b<=256;b+=4){
        const next=project(b);
        if(next<=previous){a=b;continue}
        out.drawImage(clean,a*R,0,(b-a)*R,pic.height,previous,0,next-previous,pic.height);
        a=b;previous=next;
      }
      out.restore();
      if(correction){
        roundHead(amount);
        rows.save();rows.scale(R,R);wear.decorate(rows,amount);rows.restore();
      }
      last=amount;
    }
    wear.draw(ctx,correction?shell:pic,amount,f);
    wear.inside(ctx);
  }
  return {draw,ornaments,dispose(){wear.dispose();shell.width=shell.height=clean.width=clean.height=pic.width=pic.height=0}};
}
// The fringe over the brow foreshortens with the cheek. The longer lock
// behind the temple rolls into view instead. Keep each haircut's silhouette.
const locks={
  cascade:{
    fore:'M-52 -39 Q-62 -18 -56 -10 Q-51 -12 -50 -20 Q-48 -11 -41 -10 L-44 -14 Q-40 -10 -34 -10 Q-40 -14 -37 -22 Q-32 -13 -24 -12 Q-26 -15 -24 -19 Q-22 -15 -16 -14 L-14 -35Z',
    ids:'qlyfe qfenny qmarian qtess qenya cmarian cfenny2 cfenny',
    cut:'M-30 -38 C-20 -25 -38 -10 -28 8 Q-25 13 -17 10 Q-24 10 -23 5 C-25 1 -15 -5 -14 -15 C-13 1 -20 5 -15 14 Q-10 23 -1 18 Q-12 19 -8 9 C-5 4 4 0 5 -10 Q4 11 14 14 Q11 6 18 0 Q27 -7 23 -26 Q30 -5 38 0 Q36 -24 28 -39Z',
    glints:'M-26 -15 Q-32 -3 -24 6 M-13 -20 Q-7 -12 -14 6 M4 -24 Q6 -12 -3 0 M17 -27 Q24 -16 16 -6 M-9 22 Q1 24 6 18',
    lower:'M-34 -43 Q-35 -12 -30 -1 C-24 12 -34 16 -29 22 Q-25 29 -14 23 Q-15 26 -19 27 Q-7 29 1 22 L-2 24 Q10 26 24 18 L20 22 Q38 20 44 8 Q50 -2 46 -23 Q45 -35 31 -42Z'
  },
  bob:{
    fore:'M-52 -39 Q-60 -24 -57 -10 L-53 -17 Q-54 -13 -52 -9 L-45 -9 Q-42 -13 -42 -18 L-42 -13 Q-38 -16 -37 -22 Q-34 -14 -27 -12 L-24 -17 L-21 -11 L-12 -32 Z',
    ids:'cchen ccherno cnita cmauxir cbubu',
    cut:'M-30 -42 C-32 -14 -22 1 -32 13 Q-18 10 -14 -3 C-13 9 -17 15 -23 19 Q-12 20 -4 14 Q1 10 2 -4 Q4 4 1 10 Q17 7 17 -12 Q18 4 11 8 Q34 7 35 -10 L30 -41 Z',
    glints:'M-23 -28 Q-19 -14 -22 1 M-11 -31 Q-3 -3 -12 12 M9 -22 Q12 -10 7 1 M24 -34 Q33 -9 26 1',
    lower:'M-34 -42 Q-37 -12 -29 3 Q-27 8 -34 12 Q-28 17 -19 14 Q-21 21 -32 24 Q-22 29 -8 23 L-12 27 Q17 27 39 8 L37 14 Q53 0 47 -21 L33 -40Z'
  },
  straight:{
    fore:'M-51 -34 Q-57 -22 -55 -9 L-51 -9 L-50 -14 L-49 -9 L-42 -9 Q-40 -11 -39 -17 Q-39 -12 -37 -10 L-37 -15 Q-36 -11 -33 -10 L-27 -10 L-25 -17 L-24 -11 Q-19 -13 -21 -35Z',
    ids:'cyao cyao2 qyao rclorina cclorina2 cclorina3 cclorina4',
    cut:'M-33 -45 Q-36 -10 -29 8 Q-28 12 -33 14 Q-21 15 -19 7 Q-17 15 -21 18 Q-13 20 -7 16 Q-1 11 -4 -7 Q1 7 0 12 Q22 9 16 -21 Q24 -2 22 6 Q41 -8 34 -30 L28 -44 Z',
    glints:'M-27 -22 Q-22 -10 -24 1 M-11 -22 Q-6 6 -11 11 M11 -15 Q13 -5 11 1 M29 -21 L31 -8',
    lower:'M-33 -40 Q-38 -7 -30 7 Q-29 11 -33 14 Q-28 16 -22 15 C-22 21 -28 24 -34 24 Q-16 31 -3 19 Q-3 22 -6 25 Q17 26 24 14 Q24 17 22 20 Q45 14 46 -6 L40 -37Z'
  },
  twin:{
    fore:'M-52 -41 Q-62 -21 -57 -10 Q-54 -12 -52 -17 Q-49 -10 -42 -8 L-45 -12 Q-38 -8 -34 -9 Q-41 -13 -39 -20 C-35 -15 -30 -14 -25 -15 Q-29 -17 -29 -20 Q-22 -12 -15 -11 Q-23 -26 -18 -39Z',
    ids:'cfritia cfritia2 cfritia3',
    cut:'M-31 -40 C-26 -24 -25 -16 -19 -9 C-14 -3 -16 8 -25 10 Q-14 15 -8 5 C-5 0 -6 -7 -9 -15 Q0 -7 2 -1 Q5 8 -3 13 Q15 9 14 -4 Q16 3 24 4 Q19 -2 20 -18 Q28 0 40 -2 Q32 -13 32 -34 L15 -41Z',
    glints:'M-20 -24 Q-11 -18 -10 -10 M-1 -21 Q9 -8 7 2 M10 -32 Q14 -23 13 -17 M-25 19 Q-16 17 -13 13 M24 -23 Q23 -18 28 -10',
    lower:'M-34 -39 Q-36 -21 -27 -8 C-20 2 -22 13 -34 15 Q-25 21 -15 15 Q-10 14 -9 10 C-13 20 -30 19 -30 32 C-19 24 -8 30 5 21 Q10 18 11 13 Q11 21 7 23 Q22 24 33 12 Q33 15 31 17 Q48 12 48 -19 L26 -41Z'
  },
  waves:{
    fore:'M-54 -38 Q-63 -18 -58 -8 Q-54 -12 -53 -16 Q-51 -10 -44 -9 Q-47 -12 -47 -16 Q-42 -10 -35 -10 Q-39 -13 -38 -21 Q-34 -14 -27 -14 L-21 -40Z',
    ids:'qchenxing qmia cmarian2 cenya ctess',
    cut:'M-29 -44 C-22 -23 -40 -11 -30 11 Q-28 16 -30 18 Q-19 12 -21 4 C-21 -6 -12 -7 -12 -20 Q-9 -11 -14 0 Q-21 13 -10 16 Q-12 10 -2 4 C8 -3 3 -6 11 -20 Q6 2 12 8 Q22 -5 20 -21 Q25 -3 36 -3 Q29 -11 35 -41 Z',
    glints:'M-23 -25 C-25 -16 -33 -8 -26 3 M-15 -19 Q-15 -11 -19 -7 M-1 -21 Q-1 -9 -10 4 M11 -29 Q14 -16 13 -13 M-12 19 Q-3 22 8 14',
    lower:'M-35 -42 Q-37 -18 -30 2 C-26 9 -33 14 -34 15 Q-31 21 -19 17 Q-22 23 -31 24 Q-25 29 -13 23 Q-10 28 5 26 L1 22 Q14 25 25 17 L23 21 Q38 18 45 9 Q51 0 44 -20 Q40 -37 30 -44 Z'
  },
  feather:{
    fore:'M-53 -38 Q-61 -24 -56 -7 Q-54 -10 -53 -16 L-52 -11 Q-49 -16 -47 -21 Q-47 -14 -40 -12 L-42 -17 Q-37 -11 -30 -10 Q-33 -14 -32 -19 Q-28 -15 -18 -13 L-17 -39 Z',
    ids:'rvidya cvidya2 cvidya3 rharu qkatya ckatya qsiris clyfe2 cacacia2',
    cut:'M-31 -45 C-24 -26 -44 -5 -26 18 Q-23 12 -18 9 Q-14 4 -13 -5 Q-14 11 -17 21 C1 11 -4 6 4 -9 Q4 5 0 14 Q12 9 18 -12 Q24 5 35 7 Q29 1 33 -22 L29 -42 Z',
    glints:'M-25 -21 Q-32 -2 -25 8 M-13 -31 Q-17 -18 -19 -9 M0 -20 Q-6 5 -10 9 M15 -28 Q11 -6 9 3 M-17 24 Q5 25 14 18',
    lower:'M-35 -37 Q-36 -11 -29 15 Q-30 21 -33 23 Q-24 27 -15 22 Q-10 28 7 26 L4 23 Q21 25 35 17 L31 21 Q49 16 51 -4 Q49 -27 38 -40Z'
  },
  tuft:{
    fore:'M-54 -39 Q-61 -23 -56 -8 L-52 -13 L-51 -10 Q-42 -12 -38 -20 Q-35 -13 -26 -9 L-28 -13 Q-25 -9 -20 -9 Q-23 -21 -14 -33 Z',
    ids:'rnita rlongyan qeatchel qacacia cacacia cacacia3',
    cut:'M-29 -39 C-23 -26 -25 -2 -30 14 Q-17 10 -13 -5 Q-14 8 -20 16 Q0 7 4 -13 Q6 3 1 11 Q18 2 18 -18 Q28 -1 40 0 Q32 -8 31 -24 Q21 -46 -6 -46 Z',
    glints:'M-18 -39 Q-12 -12 -23 7 M-7 -38 Q2 -17 -11 7 M8 -30 Q15 -21 12 -8 M22 -39 Q22 -18 32 -8',
    lower:'M-32 -43 Q-36 -11 -30 5 Q-29 9 -33 11 Q-28 17 -32 23 Q-24 26 -17 21 Q-13 27 -4 26 L-7 19 Q6 30 24 24 L19 18 Q37 26 47 11 L39 12 Q58 -2 42 -27 L13 -40 Z'
  },
};
const byId=Object.fromEntries(Object.values(locks).flatMap(s=>s.ids.split(' ').map(id=>[id,s])));
export function profile(role,source,points){
  const [light,mid,dark,line,bottom]=looks[role.id].split(' ').map((x,i)=>i<4?'#'+x:+x);
  const [ex,ey,ex2,ey2,mx,my]=points,center=(ex+ex2)*.5;
  const height=bottom+14;
  const skin=complexion(role);
  const r=role.iris?.[0]||11.3;
  const angle=Math.atan2(ey2-ey,ex2-ex);
  const eyeLeft=eyePath(role,-1),eyeRight=eyePath(role,1);
  // The blink masks cover a fine rim of skin around the upper eyelid.
  // Keep that rim from showing against dark hair when the head turns.
  const lashHeight=['qkatya','qsiris','ckatya','cenya','qenya','cmauxir'].includes(role.id) ? .948 : 1;
  // A piece of the front lock already crosses the original iris on these
  // two asymmetric faces. The exposed edge must travel with the eye.
  const lockOver=role.id==='cmarian'?{side:-1,path:new Path2D(
    'M-18 -27 Q-17 -8 -12 -1 Q-7 -1 -4 -3 L-7 -5 Q-1 -2 2 -3 Q-1 -5 -1 -8 Q3 -4 9 -3 Q8 -6 11 -13 L15 -27')}:
    role.id==='clyfe2'?{side:1,path:new Path2D(
    'M-17 -27 Q-20 -13 -11 -6 Q-8 -4 -3 -5 L-7 -10 Q3 -5 16 -3 Q10 -10 9 -27')}:null;
  const style=byId[role.id]||locks.tuft;
  // The inner corner of Fritia's eye touches a pink tuft in the artwork.
  const corner=style===locks.twin?new Path2D('M-13 3 Q-11 -11 -2 -14 L2 -20 H25 V15 H-13Z'):null;
  const fore=role.id==='cmauxir'?
    'M-45 -40 Q-59 -21 -55 -8 Q-53 -11 -52 -16 Q-51 -12 -47 -10 Q-40 -12 -38 -19 Q-36 -13 -30 -11 Q-31 -14 -30 -18 L-22 -9 L-16 -39 Z':style.fore;
  function prepare(light,mid,dark,right=false){
    const [base,c]=sheet(height);
    c.save();c.translate(center,bottom-24);
    const cheek=tint(c,[skin,skin,'#fbc1ba'],-46,0,-46,29);
    const shape='M-49 -29 Q-56 -22 -55 -8 C-55 2 -53 10 -47 15 C-41 21 -30 24 -22 24 C-11 24 -6 18 -3 11 L2 -26 Z';
    ink(c,shape,cheek,line,1.46);
    const blush=c.createRadialGradient(-36.5,10,1,-36.5,10,11);
    blush.addColorStop(0,'#fc76898a');blush.addColorStop(1,'#fc849100');
    c.fillStyle=blush;c.fillRect(-49,-1,27,23);
    // The new side part overlaps the cheek, with a second lock behind it.
    const bangColors=role.id!=='qeatchel'?[light,mid,mid,dark]:right?
      ['#c2aeea','#9c79b9','#9069ae','#5b498a']:['#fffbff','#f5f0ff','#e7e3ff','#a6a3df'];
    const bang=tint(c,bangColors,-42,-46,-30,27);
    c.save();c.clip(new Path2D(shape));
    c.fillStyle=tint(c,[line+'36',line+'15',line+'00'],0,-19,0,-3);c.fillRect(-59,-28,60,28);
    c.translate(0,2.1);ink(c,fore,line+'1f');
    c.restore();ink(c,fore,bang,line,1.22);
    if(role.id==='qeatchel'){
      c.save();c.clip(new Path2D(fore));
      const streak=tint(c,[light,mid,mid],-29,-39,-20,-7);
      ink(c,'M-27 -42 Q-34 -23 -27 -13 Q-32 -15 -35 -20 Q-33 -9 -22 -5 L-10 -6 L-10 -42 Z',streak,line+'d0',1.16);
      c.restore();
    }
    c.translate(14,0);c.scale(1,.94);
    const tips=role.id==='qkatya'?'#78effd':role.id==='qsiris'?'#68bcd8':null;
    const fringe=tips?tint(c,[mid,dark,mid,tips],7,-15,1,27):tint(c,[light,mid,mid,dark],7,-37,-3,27);
    ink(c,style.lower,fringe,line,1.34);
    const lock=tips?tint(c,[mid,dark,mid,tips],0,-36,-4,25):tint(c,[mid,light,mid,mid,dark],-12,-48,6,28);
    ink(c,style.cut,lock,line+'de',1.22);

    function lockLine(d,color,width){
      const path=new Path2D(d);c.strokeStyle=color;c.lineWidth=width;c.stroke(path);
    }
    lockLine(style.glints,light+'81',1.52);
    lockLine('M-18 -19 Q-21 -15 -20 -8 M-5 -9 Q-4 -12 -3 -18 M16 -15 Q20 -9 23 -4',line+'4a',.77);
    c.fillStyle=light+'80';
    for(const [x,y,w,h] of [[-24,-10,1.5,3.1],[-13,-14,1.25,1.9],[3,-11,1.65,3.2],[11,-13,1.12,1.95]]){
      c.beginPath();c.ellipse(x,y,w,h,.15,0,0,Math.PI*2);c.fill();
    }
    c.restore();
    c.globalCompositeOperation='destination-in';
    const fade=c.createLinearGradient(0,ey-35,0,ey-21);
    fade.addColorStop(0,'#0000');fade.addColorStop(.68,'#000b');fade.addColorStop(1,'#000');
    c.fillStyle=fade;c.fillRect(0,0,256,height);
    return base;
  }
  let left=null,rightHand=null;
  // Rotate the facial landmarks on a curved surface. The eye farthest
  // from the camera disappears at the temple; the near eye follows the
  // cheek all the way around. Never flip the veil or the crown.
  const {min,max,sin,cos,PI}=Math;
  const mix=(a,b,t)=>a+(b-a)*t;
  const smooth=x=>(x=max(0,min(1,x)),x*x*(3-2*x));
  const half=(ex2-ex)*.5;
  const eyeY=(ey+ey2)*.5;
  const gear=headdress(source,role,points,bottom,skin);
  function draw(ctx,closed,talk,yaw,d,f){
    const a=yaw*1.40,si=sin(a),co=cos(a);
    const h=smooth((yaw-.10)/.76);
    const right=d>0;
    const nearX=half*co-35.8*si-3.1*sin(yaw*PI);
    // Close the small exposed wedge between the rounded skull and the
    // fringe before drawing either layer. No translucent step at the brow.
    if(yaw>.32){
      ctx.save();ctx.translate(center,eyeY);if(right)ctx.scale(-1,1);
      ctx.globalAlpha*=smooth((yaw-.32)/.36);
      const root=role.id==='qeatchel'?(right?'#9074ab':'#f2eeff'):mid;
      ink(ctx,role.id==='cmauxir'?'M-54 -11 Q-54 -32 -34 -50 L-20 -44 L-23 -9 L-49 -4Z':'M-56 -11 Q-57 -36 -36 -50 L-20 -44 L-23 -9 L-49 -4Z',root,line,1.58);
      ctx.restore();
    }
    // Occlude the old front-view jaw behind the new cheek. Its corner
    // must never stick out under the lips as the forehead turns away.
    ctx.save();
    if(yaw>.21){
      ctx.translate(center,bottom);ctx.scale(-d,1);
      const fullFringe=role.id.includes('marian')||role.id==='rclorina'||role.id.startsWith('cclorina')||role.id.startsWith('cfritia');
      const z=90*(1-smooth(fullFringe?(yaw-.16)/.37:(yaw-.21)/.54));
      ctx.beginPath();ctx.moveTo(-155,-240);ctx.lineTo(155,-240);
      ctx.lineTo(155,50);ctx.lineTo(-8-z,50);ctx.lineTo(-8-z,-4);
      ctx.quadraticCurveTo(-39-z,-8,-47-z,-26);
      ctx.lineTo(-58-z,-39);
      if(['qsiris','qfenny','qacacia','qmia','qlyfe','qmarian','cmarian','cyao2','rvidya','cvidya2','cvidya3','cbubu'].includes(role.id)){
        ctx.bezierCurveTo(-64-z,-62,-52-z,-96,-24-z,-103);
        ctx.lineTo(-64-z,-150);
      }else ctx.lineTo(-88-z,-70);
      ctx.lineTo(-155,-120);
      ctx.closePath();ctx.clip();ctx.scale(-d,1);ctx.translate(-center,-bottom);
    }
    gear.draw(ctx,d*si,f);ctx.restore();
    ctx.save();ctx.translate(center,eyeY);if(right)ctx.scale(-1,1);
    const cheekY=mix(0,bottom-27.4-eyeY,h);
    // Allow a foreshortened far eye until the cheek occludes it.
    const farSize=(1-.22*si)*(1-smooth((yaw-.26)/.276));
    // The two sides meet at the temple. Rotate the cheek out of view
    // while the opposite lock comes forward, without two hovering faces.
    const temple=nearX+20+7*h;
    const rightEdge=64-21.6*si*si;
    // The owl mask's fluffy ear pads sit closer to the cheek.
    const muff=role.id==='cyao';
    const nose=mix(-42,muff?-52:-54.6,si);
    const lockWidth=rightEdge-temple;
    const farX=max(nose+(r+3.6)*farSize+1.5,mix(-half*co-41.7*si,nose+3,smooth((yaw-.37)/.215)));
    if(yaw>.055){
      const base=right&&role.id==='qeatchel'?
        (rightHand??=prepare('#fffbff','#e7e3ff','#a6a3df',true)):(left??=prepare(light,mid,dark));
      ctx.save();
      ctx.globalAlpha*=smooth((yaw-.055)/.18);
      // In the 256-unit templates the split is x=-16, 40 units after
      // the outline and 78 before the back of the lock. Overlap .2 units.
      const U=center-16;
      const split=U*R;
      const scale=(temple-nose)/40;
      ctx.drawImage(base,0,0,split,base.height,temple-U*scale,-eyeY,U*scale,height);
      // The painted side lock needs space before its ink lines become visible.
      ctx.globalAlpha*=smooth((yaw-.116)/.265);
      ctx.drawImage(base,split-.6,0,base.width-split+.6,base.height,temple-.2,-eyeY,(256-U)*lockWidth/78+.2,height);
      ctx.restore();
    }
    function eye(pos,near){
      const srcRight=right!==near,u=srcRight?ex2:ex,v=srcRight?ey2:ey;
      const side=srcRight?1:-1;
      ctx.save();
      if(!near)ctx.globalAlpha*=smooth(farSize/.105);
      ctx.translate(pos,cheekY+(v-eyeY)*(1-h));
      ctx.scale((near?1-.035*h:farSize)*(right?-1:1),near?1-.056*h:.49+.51*farSize);
      if(closed){
        ctx.beginPath();ctx.moveTo(-r*.73,1);ctx.quadraticCurveTo(-1,5,r*.73,1);
        ctx.lineWidth=2.2;ctx.strokeStyle=role.colors[2];ctx.lineCap='round';ctx.stroke();
      }else{
        ctx.save();ctx.rotate(angle);ctx.scale(side,lashHeight);ctx.clip(srcRight?eyeRight:eyeLeft);
        if(corner)ctx.clip(corner);
        ctx.scale(side,1/lashHeight);ctx.rotate(-angle);
        ctx.drawImage(source,-u,-v,256,256);ctx.restore();
      }
      frameLens(ctx,role,side,yaw,r);
      if(lockOver?.side===side){
        ctx.globalAlpha*=smooth((yaw-.04)/.16);
        ctx.scale(side,1);
        const paint=tint(ctx,[mid+'00',mid,mid],0,-24,0,-8);
        const rim=tint(ctx,[line+'00',line+'aa',line],0,-21,0,-5);
        ctx.fillStyle=paint;ctx.fill(lockOver.path);ctx.lineWidth=1.43;ctx.strokeStyle=rim;ctx.stroke(lockOver.path);
      }
      ctx.restore();
    }
    if(farSize>.014)eye(farX,false);
    eye(nearX,true);
    ctx.translate(mix((mx-center)*(right?-1:1),muff?-38.8:-40.1,si),mix(my-eyeY,cheekY+14.55,h));
    ctx.scale(1-h*.35,1-h*.31);
    if(talk>.05){
      ctx.fillStyle='#a44149';ctx.beginPath();ctx.ellipse(0,0,3.7,1+talk*2.1,0,0,PI*2);ctx.fill();
    }else{
      ctx.beginPath();ctx.moveTo(-4,-.7);ctx.quadraticCurveTo(0,3.4,4,-.7);
      ctx.lineWidth=1.33;ctx.strokeStyle='#c36b63';ctx.lineCap='round';ctx.stroke();
    }
    ctx.restore();
    gear.ornaments(ctx,d*si);
  }
  return {bottom,center,draw,palette:[mid,dark,line],dispose(){gear.dispose();for(const base of [left,rightHand])if(base)base.width=base.height=0}};
}
