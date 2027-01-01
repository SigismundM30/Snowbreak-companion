// True side elevations. In these plates the neck lies at y=0, the waist
// at 34 and the leg cut at 64. All offsets are measured towards the nose.
// Fabric colours, lining, piping, trim, cut, train length and back hair.
// A single side panel replaces the two front gores at a full quarter turn.
import {looks} from './hair.js';
const wardrobe={
 qlyfe:'fafaff cddfff 485acc 6492fc lace 32 0',
 qfenny:'ffe9d4 f9ded6 9d665f f9965c lace 24 0',
 qchenxing:'dd201f c92928 ffd562 1da896 robe 26 0',
 qkatya:'fcfaff dde4ff 427fcf 5acdf0 lace 32 43',
 qmarian:'fff3e8 fff0e6 9f5856 c47c72 lace 16 58',
 qacacia:'fbfbff d5d2ff 5451ba 7a76ff lace 18 24',
 qmia:'fff8ed fff5e9 cd3735 f69e66 robe 10 53',
 qyao:'e92a21 dd1c1a ffd55b ff7148 robe 12 55',
 qtess:'ffe9ec fff4f9 e87688 ec858a lace 24 36',
 qsiris:'fbfaff 38405b 162644 3dbeeb pleat 0 54',
 qeatchel:'bfdbff b4d4ff 404bb1 6779ee lace 0 0',
 qenya:'fff8f7 fff6fa a72055 f1386d coat 0 40',
 cfenny:'e73226 d22e26 f7cc6b 15a7a0 robe 16 0',
 cchen:'bbb9d6 302e37 47455e e1b86d suit 0 17',
 ckatya:'fff7ee 313344 2d3f78 3ea4e8 pleat 0 63',
 cfritia:'d93c47 ffb6c4 fff4ed e32b4a apron 0 0',
 ccherno:'302c36 2d2933 fffaf2 70d2c3 apron 0 32',
 cmauxir:'fffaff 2d2631 38313b 8fcdc4 short 0 0',
 cbubu:'fff6eb 292634 e1b05b a32136 short 0 28',
 cnita:'36333a 312d36 f3ce85 b32647 uniform 17 0',
 cmarian:'fffdf6 fffaf3 b27868 b41732 lace 13 50',
 cyao:'31252a 34282e f4e6d8 e29153 apron 0 45',
 ctess:'fff4ed b24b3d 412b2c e6af69 plaid 0 0',
 cyao2:'34282a 32272a 171217 b63b54 short 0 0',
 cacacia:'f9faff 413e51 283458 4e89dd short 0 61',
 cacacia2:'fffffb 393748 34314a 588fdd short 0 68',
 clyfe2:'edeaff 223459 324577 6ccaff sash 29 65',
 cmarian2:'38313e 342c39 e5be86 b9226e short 0 59',
 cenya:'29242c 2b2326 f8c975 c18999 swim 0 52',
 cfenny2:'ffa531 f49414 ffe4ac fff5e0 swim 0 47',
 cacacia3:'557ffd fffbff 315aca 62c1ff pleat 0 0',
 cfritia2:'24213e 212037 131329 f0ca61 short 0 0',
 rclorina:'b3292b c53436 672328 e7c076 corset 28 0',
 cclorina2:'a12728 f4e8db 763634 d3b99d corset 28 0',
 cclorina3:'f4f6ff d3deee ce974e ffffff angel 0 19',
 cclorina4:'302533 98232a e8b359 e03937 devil 0 17',
 rvidya:'353149 443566 e9b56d 3dbcb6 plume 19 0',
 cvidya2:'353149 443566 e9b56d 3dbcb6 plume 19 0',
 cvidya3:'de6c32 f9e2d0 f4bd60 00b0c1 silk 32 28',
 rnita:'fff7ec fff7ed f0b856 1ac6d5 silk 0 57',
 rharu:'fcfbfa 215858 f4c25e 349c9b robe 28 65',
 rlongyan:'29252e 2f2632 f5e3da b11a62 rose 34 85',
 cfritia3:'fff1dd f6ab3c 9d271a ed4120 robe 28 0'
};
export function sideElevation(role,head,hub,cap,y){
  const id=role.id,record=wardrobe[id];
  if(!record)return null;
  const [top,skirt,edge,accent,cut,length,hair]=record.split(' ').map((x,i)=>i<4?'#'+x:i===4?x:+x);
  const [shine,mid,low,outline]=looks[id].split(' ').map(x=>'#'+x);
  const skin=role.skin||'#ffe1d3',gold='#f4c667',ivory='#fff8ea';
  const ink=role.colors[2]||'#42273a',shadow='#271c454d',glow='#fffffc61';
  const fitted=['short','swim','suit','uniform','sash'].includes(cut);
  const dance=['silk','swim','plume','plaid'].includes(cut);
  const narrow=fitted?17:cut==='robe'?21:23;
  const back=fitted?19:cut==='lace'?33:29;
  const base=head.bottom-2,unit=(cap-base)/64;
  const height=256-y;
  let c;
  function shape(d,col,stroke=ink,w=1.36){
    const p=new Path2D(d);
    if(col){c.fillStyle=col;c.fill(p)}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
    return p;
  }
  function fleck(x,v,r,col,stroke){
    c.beginPath();c.arc(x,v,r,0,2*Math.PI);c.fillStyle=col;c.fill();
    if(stroke){c.strokeStyle=stroke;c.lineWidth=.85;c.stroke()}
  }
  function grad(a,b,...colors){
    const g=c.createLinearGradient(a,0,b,0);colors.forEach((x,i)=>g.addColorStop(i/(colors.length-1),x));return g;
  }
  function enamel(x,v,size,col){
    c.save();c.translate(x,v);c.scale(size,size);
    shape('M0 -1L.73 0 0 1 -.73 0Z',col,gold,.25);
    shape('M0 -.68L-.4 0H0Z',ivory,null);c.restore();
  }
  function rose(x,v,k,col){
    c.save();c.translate(x,v);c.scale(k,k);
    for(let i=0;i<6;i++){c.rotate(Math.PI/3);fleck(3,0,2.6,col,ink)}
    fleck(0,0,2.6,col,ink);fleck(-.8,-1,.9,ivory);c.restore()
  }
  function behind(){
    if(cut==='rose'){
      shape('M-9 -4C-62 14 -32 77 -80 84Q-57 85 -49 75L-55 82Q-30 78 -15 54Q-3 29 -9 -4Z',grad(-75,-11,low,mid,shine),outline);
      shape('M-12 24Q-19 76 -61 81Q-26 72 -26 44Z',low,null);
      shape('M-19 22Q-28 65 -45 73',null,shine,1.5);
    }
    if(hair){
      c.save();c.translate(-8,-6);c.scale(1,(hair+6)/63);
      shape('M-37 -4 Q-39 20 -48 35 Q-57 51 -46 58 Q-48 51 -43 46 Q-46 62 -22 63 Q-26 61 -25 57 Q-7 63 2 50 Q-9 29 6 -5Z',grad(-48,-4,mid,mid,low),outline,1.4);
      shape('M-35 6 Q-39 46 -43 50 Q-36 46 -35 34 Q-38 58 -27 59 Q-35 53 -31 30Z',shine,null);
      shape('M-22 15Q-31 44 -20 55M-41 30Q-52 48 -48 53',null,low,1);
      c.restore();
    }
    if(cut==='angel'||cut==='devil'){
      const angel=cut==='angel';
      shape(angel?'M-9 20Q-26 -3 -53 12 Q-49 18 -39 18 Q-59 23 -58 33 Q-51 35 -42 31 Q-49 37 -46 41 Q-19 40 -9 20Z':'M-9 25 Q-43 -12 -62 34 Q-53 23 -42 40 Q-33 27 -24 37 Q-20 29 -9 25Z',angel?grad(-52,-9,'#fffeff','#c4bdd5'):grad(-55,-10,'#ed4945','#6b1627'),ink,1.8);
      shape(angel?'M-41 18Q-25 21 -19 15 Q-29 26 -44 28 Q-33 28 -28 27 Q-34 34 -41 36':'M-11 24Q-33 8 -42 39M-32 17Q-20 20 -24 36M-30 11Q-43 8 -58 27',null,angel?'#a99fc3':'#461a28',1.45);
    }
    // Rear silhouette matched to the character's PMX side elevation.
    if(cut==='angel'||cut==='devil'||cut==='corset'){
      const angel=cut==='angel',classic=cut==='corset',cord=angel?'#e8d8c6':classic?'#38313c':'#871728';
      shape('M-12 43 Q-24 51 -55 91',null,ink,classic?3.4:1.9);
      shape('M-12 43 Q-24 51 -55 91',null,cord,classic?2.1:1.15);
      for(let i=0;i<4;i++)fleck(-20-i*2.7,50+i*3.1,1.35,angel?gold:'#dbccc6',ink);
      shape('M-54 88L-60 96L-53 92Z',angel?ivory:'#b82028',ink,1);
      if(classic){
        shape('M-9 39 Q-28 48 -36 80L-34 79Q-24 52 -5 47Z',id==='rclorina'?'#cc433a':'#ece0d5',ink,.9);
        enamel(-36,81,2.3,'#a52330');
      }
      return;
    }
    if(cut==='plume'){
      shape('M-14 34 Q-22 50 -33 76L-24 73L-23 83Q-7 74 -6 52Z',grad(-32,-8,'#74599d',skirt),ink);
      shape('M-12 41L-23 75 L-29 70 M-18 45L-28 68',null,edge,1.1);
      enamel(-22,72,5,'#ad97e9');enamel(-29,77,3.6,accent);return;
    }
    if(id==='rharu'){
      shape('M-13 33 Q-17 47 -41 76 L-20 85 Q-5 65 -1 39Z',ivory,skirt,2);
      shape('M-13 37 Q-32 44 -54 88 M-13 39 Q-37 60 -38 89',null,accent,2.3);
      shape('M-26 65Q-12 67 -24 75Q-31 75 -25 71 M-34 77L-20 82',null,'#94c9cc',1.5);
      enamel(-54,89,3,accent);enamel(-39,89,2.7,accent);return;
    }
    if(id==='cfritia3'){
      shape('M-9 35Q-16 53 -43 88L-12 72L-3 37Z',skirt,edge,1.1);
      shape('M-42 86Q-16 80 -8 67 Q-20 87 -42 86Z','#f4e5fd',gold,1.2);
      shape('M-13 39L-31 76 L-11 64',null,ivory,1.6);return;
    }
    if(id==='cvidya3'){
      shape('M-11 34 C-18 58 -17 73 -29 85 Q-32 94 -22 98 Q-8 82 -7 39Z',grad(-31,-11,'#813458','#e88f45',gold));
      enamel(-24,97,3,accent);return;
    }
    if(cut==='rose'){
      shape('M-11 34 Q-10 80 -39 96 L-32 86 L-38 89 Q-18 64 -20 43Z',accent);
      shape('M-8 36Q-14 71 -29 77L-21 67L-29 70L-15 40Z',skirt);return;
    }
    if(length){
      const trim=cut==='uniform'?'#94203f':cut==='silk'?(id==='rnita'?'#d6b8f3':'#e9974c'):cut==='rose'?accent:skirt;
      c.save();c.translate(-11,cut==='uniform'?13:33);
      c.scale(cut==='uniform'?1.12:cut==='corset'?.78:1,Math.min((239-base-unit*(cut==='uniform'?13:33))/(unit*53),.48+length/34+(cut==='uniform'?.31:0)));
      shape('M4 -1 Q-7 32 -39 39 Q-27 50 -17 46 L-18 52 Q1 48 9 20L8 0Z',trim,ink);
      shape('M3 0 Q-5 37 -36 40 Q-29 42 -21 41 Q-11 43 -1 30Z',shadow,null);
      shape('M-39 39 Q-28 48 -17 46 L-18 52 Q1 46 6 31',null,edge,1.3);
      if(cut==='robe'||cut==='corset'||cut==='plume'){
        shape('M-4 1 Q-12 33 -36 44 L-30 46 Q-3 34 2 2Z',cut==='robe'?ivory:trim,edge,1);
        enamel(-34,48,3,accent);
      }
      if(cut==='rose')shape('M-2 7 Q-11 43 -36 55 Q-27 46 -32 45 Q-11 27 -12 13Z',skirt);
      c.restore();
    }
  }
  function bodice(){
    // Curved nape, straight back and inset waist; a single lapel at the
    // leading contour. The near sleeve is drawn on top around x=-1.5.
    shape('M-12 -6 L-12 2 Q-19 5 -16 19 Q-15 31 -12 36 L14 36 Q13 31 19 27 Q27 16 13 4 L11 -6Z',skin);
    const collar=dance||cut==='corset'||cut==='angel'||cut==='devil'||cut==='rose'?
      'M-16 12 Q-4 17 16 9 Q27 18 19 27 Q8 32 -15 26Z':
      'M-12 1 Q-1 4 12 2 C15 9 28 20 19 27 Q9 32 -15 26 Q-19 6 -12 1Z';
    if(!dance)shape('M-15 20 L-13 37H14Q13 31 19 26Z',top);
    shape(collar,top);
    shape('M-14 20Q-2 29 20 24Q18 30 -14 27Z',shadow,null);
    shape('M8 15 Q14 12 19 19 Q16 16 9 18Z',glow,null);
    shape('M-12 -1 Q-2 2 12 -1 L13 4 Q-1 6 -13 4Z',edge,ink,.9);
    if(cut==='suit'||cut==='coat'){
      shape('M3 7L10 19L12 12L17 16L10 7Z',ivory,edge,.95);
      if(cut==='suit')shape('M9 18L17 19L16 25L8 24Z','#fffefb',ink,.9);
      if(cut==='coat')shape('M13 18V25M10 21H16',null,accent,2);
    }else{
      shape('M9 4 Q12 9 14 14',null,edge,1.5);enamel(13,12,3.2,accent);
    }
    if(cut==='corset'){
      shape('M11 11Q25 18 17 28L21 26Q26 16 11 11Z',ivory,ink,.88);
      shape('M8 28 L11 38L16 36L18 27Z','#a02427',ink,.85);
      shape('M10 29L16 32L11 35M17 29L11 32L15 35',null,ivory,.75);
    }
    if(cut==='plume'){
      shape('M-11 34L13 25L16 27L-6 36Z',skirt);
      rose(14,12,.78,accent);enamel(18,20,3.8,'#967dde');
    }
    if(cut==='rose'){
      shape('M2 20 Q12 40 20 24M3 25Q14 46 19 26',null,ivory,1.25);
    }
  }
  function lower(){
    // The raised back and higher front seam are intentionally different.
    const hem='M-'+back+' 58 Q-10 67 6 65 Q15 65 '+narrow+' 62';
    const gown='M-13 34 Q-'+(fitted?21:18)+' 41 -'+back+' 58 Q-10 67 6 65 Q15 65 '+narrow+' 62 Q'+(narrow-3)+' 46 14 34Z';
    const p=shape(gown,skirt);
    c.save();c.clip(p);
    c.fillStyle=grad(-back,narrow,shadow,'#271c450e','#fffaff21','#00000000');c.fillRect(-40,30,72,42);
    if(!fitted){
      for(let i=-2;i<=2;i++){
        const x=i*5,w=i*(back+narrow)*.19-3;
        shape('M'+x+' 35 Q'+(x-1)+' 47 '+(w-4)+' 68L'+(w+1)+' 68Z',shadow,null);
        shape('M'+x+' 39L'+(w+3)+' 65',null,glow,.95);
      }
    }
    if(cut==='plaid')shape('M-29 47L28 50 M-31 55L29 58 M-11 35L-21 65 M3 36L0 66 M13 38L18 65',null,'#f8d8b5b3',1.65);
    if(cut==='corset'||cut==='lace'||cut==='apron'){
      c.save();c.translate(0,-4);
      shape(hem,null,ivory,4);
      shape(hem,null,cut==='apron'?accent:edge,1);
      c.restore();
      for(let i=-3;i<=2;i++)fleck(i*7,64-(i*7-4)**2*.007,2.45,ivory);
    }
    if(cut==='apron'){
      shape('M-9 35Q-6 60 24 58L18 32Z',id==='cfritia'?'#ffd5db':ivory,edge,1.3);
      rose(13,46,.62,accent);
    }else if(cut==='robe'||cut==='sash'||cut==='plume'||cut==='uniform'){
      shape('M-19 59 Q0 51 8 33 L18 34 L25 66 L-7 67Z',cut==='robe'?top:skirt,edge,1.4);
      shape('M10 34Q6 52 -7 59L-4 65',null,edge,1.1);
      enamel(11,52,4.6,accent);
    }else if(cut==='short'||cut==='swim'){
      shape('M-23 46 Q-6 54 17 46L20 53Q10 60 4 67L-23 63Z',skirt,edge,1.3);
    }
    c.restore();shape(gown,null,ink,1.45);
    if(cut==='rose'){
      shape('M10 46 Q16 72 13 88L22 99Q17 71 17 49Z',skirt);
      shape('M14 58Q16 66 17 82L14 75L19 92',null,accent,2.3);
    }
    if(id==='rharu'){
      shape('M-21 48 Q-15 70 -14 80Q-2 72 10 47Z',ivory,skirt,1.6);
      shape('M-18 59Q-11 58 -13 66Q-7 70 -8 62',null,'#8dcfc8',1.3);
    }
    shape('M-14 33 Q0 36 15 33L16 39Q-2 42 -16 39Z',fitted?skirt:edge,ink,1.1);
    shape('M-13 35 Q0 38 15 35',null,glow,1);
    if(cut==='silk'||cut==='rose'){
      for(let i=-1;i<2;i++){
        const b=i*10;shape('M'+(b-5)+' 39q5 10 10 0',null,edge,1.25);enamel(b,46,2.4,accent);
      }
      if(id==='rnita'){
        shape('M-18 45 Q-3 84 16 44 Q1 99 -20 47Z','#e9c3f2','#aa7eb3',1.15);
        shape('M-16 40 Q-5 59 16 39 Q9 68 -19 44Z','#e9c3f2','#b991d1',1.1);
        shape('M-14 42Q1 54 14 42',null,ivory,1.6);
        enamel(-1,73,2.7,accent);
      }
    }
    if(cut==='rose')rose(-13,41,1.28,accent);
    else if(cut==='apron'||cut==='lace'){
      shape('M-14 38 Q-30 21 -27 35 Q-34 47 -14 38 L-26 51L-18 48Z',edge,ink,1);
      rose(-16,38,.89,accent);
    }else if(cut==='corset'){
      shape('M-15 35L-27 49L-14 46L-10 40L-4 46L-6 36Z',id==='rclorina'?'#302b33':'#f3e4db',ink,1.1);
      shape('M-10 39L-19 56',null,'#c6bfc5',2);enamel(-19,56,4,'#d2ccce');
    }else enamel(14,37,3.7,accent);
  }
  function plate(front){
    const canvas=document.createElement('canvas');
    canvas.width=256*3;canvas.height=height*3;
    c=canvas.getContext('2d');c.setTransform(3,0,0,3*unit,hub*3,(base-y)*3);
    c.lineJoin=c.lineCap='round';
    if(front)lower();else {behind();c.translate(0,-2.4);c.scale(1.06,1.072);bodice()}
    return canvas;
  }
  const rear=plate(false),face=plate(true);
  return {rear,face,dispose(){rear.width=face.width=0}};
}
