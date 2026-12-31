import {
  Group,Mesh,BufferGeometry,Float32BufferAttribute,MeshBasicMaterial,
  CanvasTexture,SRGBColorSpace,LinearFilter,Vector2,Vector3,ShapeUtils,Color
} from 'three';
import {foot} from './stride.js';

const {sin,cos,PI,abs,max,min}=Math,TAU=2*PI;
const sat=x=>max(0,min(1,x)),mix=(a,b,k)=>a+(b-a)*k;
const white='#fffefa',up=new Vector3(0,1,0);
const still={cycle:0,weight:0,run:0,direction:1};

// Keep a wide flat front, like the receiver's enamel bezel in radio.js.
// Each independently moving assembly is one indexed mesh. Bake the enamel
// and ink into vertex colours so the palette stays legible under any light.
function rounded(w,h,r,n=5){
  const points=[];
  for(let corner=0;corner<4;corner++){
    const x=(corner===0||corner===3?1:-1)*(w/2-r),y=(corner<2?1:-1)*(h/2-r);
    for(let j=0;j<=n;j++){
      const a=(corner+j/n)*PI/2;
      points.push([x+r*cos(a),y+r*sin(a),cos(a),sin(a)]);
    }
  }
  return points;
}
function casting(material,light,accent,ink){
  const pts=[],colors=[],idx=[];
  const pearl=new Color(white),base=new Color(light),tint=new Color(accent);
  const color=new Color();
  function vertex(x,y,z,c){
    pts.push(x,y,z);colors.push(c.r,c.g,c.b);
    return pts.length/3-1;
  }
  function join(a,b,len,back){
    for(let i=0;i<len;i++){
      const j=(i+1)%len;
      if(back)idx.push(a+i,b+j,a+j,a+i,b+i,b+j);
      else idx.push(a+i,a+j,b+j,a+i,b+j,b+i);
    }
  }
  function box(x,y,z,w,h,d,r,finish,border=0){
    // The inverted outer shell makes the dark rim follow the silhouette in
    // profile too. The screen and other recessed details have solid bezels.
    const rim=border>0;
    if(rim)box(x,y,z,w+2*border,h+2*border,d+2*border,r+border,ink,-1);
    const back=border<0;
    const b=min(r*.93,d*.49),dz=d/2,loops=rounded(w,h,r,w>.22?6:4);
    const length=loops.length,flat=finish?new Color(finish):null;
    const start=pts.length/3;
    for(const [inset,depth,nz] of [[b,-dz,.94],[b*.293,-dz+b*.293,.7],[0,b-dz,0],[0,dz-b,0],[b*.293,dz-b*.293,.7],[b,dz,.97]]){
      const ring=pts.length/3;
      for(const [sx,sy,nx,ny] of loops){
        const u=sx-nx*inset,v=sy-ny*inset,k=2*v/h;
        if(flat)color.copy(flat);
        else color.copy(base).lerp(k<0?tint:pearl,k<0?k*k*.75:k*k*.86);
        if(!back)color.multiplyScalar(.66+.34*nz+(.24*ny-.12*nx)*(1-nz)+.055*k);
        vertex(x+u,y+v,z+depth,color);
      }
      if(ring!==start)join(ring-length,ring,length,back);
    }
    const front=pts.length/3-length;
    const a=vertex(x,y,z+dz,flat||base),b0=vertex(x,y,z-dz,flat||base);
    for(let i=0;i<length;i++){
      const j=(i+1)%length;
      if(back)idx.push(a,front+j,front+i,b0,start+i,start+j);
      else idx.push(a,front+i,front+j,b0,start+j,start+i);
    }
  }
  // Extruded, coloured insignia use real side walls, including the concave
  // silhouettes of the bat, flower petals and four-point star.
  function relief(points,z,depth,fill){
    const shape=points.map(([x,y])=>new Vector2(x,y));
    if(ShapeUtils.isClockWise(shape))shape.reverse();
    const faces=ShapeUtils.triangulateShape(shape,[]),n=shape.length,a=pts.length/3;
    color.set(ink);
    for(const v of shape)vertex(v.x,v.y,z-depth,color);
    const front=pts.length/3;
    color.set(fill);
    for(const v of shape)vertex(v.x,v.y,z,color);
    join(a,front,n,false);
    for(const [i,j,k] of faces)idx.push(front+i,front+j,front+k,a+k,a+j,a+i);
  }
  function mesh(name,parent){
    const geometry=new BufferGeometry();
    geometry.setAttribute('position',new Float32BufferAttribute(pts,3));
    geometry.setAttribute('color',new Float32BufferAttribute(colors,3));
    geometry.setIndex(idx);
    const m=new Mesh(geometry,material);
    m.name=name;parent.add(m);return m;
  }
  return {box,relief,mesh,count:()=>colors.length};
}

function insignia(cast,character,head){
  const [,accent,trim,ink]=character.colors;
  const {box,relief,mesh}=cast();
  const disk=(x,y,z,r,color,border=.003)=>box(x,y,z,2*r,2*r,.017,r*.995,color,border);
  const radial=(count,outer,inner,phase=PI/2)=>Array.from({length:count*2},(_,i)=>{
    const theta=phase+i*PI/count,r=i%2?inner:outer;
    return [cos(theta)*r,sin(theta)*r];
  });
  const motif=(points,fill,z=.018)=>{
    relief(points.map(([x,y])=>[x*1.16,y*1.16]),z-.006,.021,ink);
    relief(points,z,.009,fill);
  };
  const rotate=(points,a)=>points.map(([x,y])=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a)]);
  switch(character.emblem){
    case 'stem':
      motif([[0,-.037],[-.031,-.019],[-.048,.013],[-.044,.055],[-.01,.034],[0,.007]],trim);
      motif([[0,-.027],[.013,.015],[.032,.031],[.061,.031],[.055,0],[.03,-.022]],trim,.021);
      relief([[-.034,.029],[0,-.015],[.04,.014],[.001,-.04]],.025,.005,ink);
      break;
    case 'sun':
      motif(radial(8,.065,.033),trim);
      disk(0,0,.026,.035,trim);disk(-.012,.012,.036,.010,white,0);
      break;
    case 'bat':
      motif([[-.076,.037],[-.034,.033],[0,.011],[.042,.041],[.081,.046],[.061,.017],[.066,-.007],[.041,-.008],[.029,-.036],[.008,-.029],[-.006,-.056],[-.025,-.036],[-.045,-.042],[-.047,-.016],[-.066,-.012],[-.061,.011]],'#745390');
      motif([[0,.026],[.024,0],[0,-.027],[-.024,0]],trim,.031);
      break;
    case 'cinema':
      disk(0,0,.01,.061,trim,.005);
      disk(0,0,.021,.008,accent,0);
      for(let j=0;j<5;j++)disk(.035*cos(j*TAU/5),.035*sin(j*TAU/5),.02,.012,ink,0);
      break;
    case 'coin':
      disk(0,0,.009,.059,trim,.005);disk(0,0,.02,.042,'#ee9328',0);
      relief(radial(4,.038,.017),.034,.005,'#fff6ba');
      break;
    case 'peach':
      for(let j=0;j<5;j++)motif(rotate([[0,0],[-.018,.025],[-.02,.048],[-.012,.061],[0,.054],[.014,.063],[.021,.044],[.018,.025]],j*TAU/5),'#ffa2b3');
      disk(0,0,.026,.017,trim);
      break;
    default:
      motif(radial(4,.068,.019),trim);
      disk(0,0,.024,.011,white,0);
  }
  const badge=mesh('insignia-'+character.emblem,head);
  badge.position.set(.261,.163,.18);
  return badge;
}

const patterns={
  dizzy:['10001','01010','00100','01010','10001'],
  sleep:['1100011','0111110'],closed:['0011100','0110110','1100011'],
  tense:['00011','01111','11111','11111','01110'],
  sad:['11000','11110','11111','11111','01110'],
  wide:['011110','110011','110011','110011','011110'],
  normal:['0110','1111','1111','1111','1111','0110']
};
function display(head,title,labelW,ink){
  // Only the LCD and name insert are rasterized. Both name inserts face
  // outwards, so neither a turn nor a spin mirrors the lettering.
  const canvas=document.createElement('canvas');
  canvas.width=288;canvas.height=256;
  const c=canvas.getContext('2d',{alpha:false});
  c.lineCap='round';
  const texture=new CanvasTexture(canvas);
  texture.colorSpace=SRGBColorSpace;
  texture.generateMipmaps=false;
  texture.minFilter=texture.magFilter=LinearFilter;
  const mat=new MeshBasicMaterial({map:texture,toneMapped:false});
  const points=[],uv=[],indices=[];
  function panel(w,h,r,y,z,dx,dy,pw,ph,side){
    const outline=rounded(w,h,r,6),n=outline.length,start=points.length/3;
    for(const [x,v] of outline){
      points.push(x*side,y+v,z);
      uv.push((dx+x/w*pw)/288,1-(dy-v/h*ph)/256);
    }
    for(let j=1;j<n-1;j++)indices.push(start,start+j,start+j+1);
  }
  panel(.549,.343,.112,-.007,.181,144,91,278,174,1);
  const width=labelW/.00196-14;
  panel(labelW-.025,.103,.042,.278,.091,144,220,width,53,1);
  panel(labelW-.025,.103,.042,.278,-.091,144,220,width,53,-1);
  const screen=new BufferGeometry();
  screen.setAttribute('position',new Float32BufferAttribute(points,3));
  screen.setAttribute('uv',new Float32BufferAttribute(uv,2));
  screen.setIndex(indices);
  const mesh=new Mesh(screen,mat);
  mesh.name='receiver LCD and name';head.add(mesh);
  c.fillStyle=white;c.fillRect(0,184,288,72);
  c.textAlign='center';c.textBaseline='middle';
  c.font='bold 41px "Microsoft YaHei UI","Microsoft YaHei",sans-serif';
  c.fillStyle=ink;c.fillText(title,144,220,width-7);
  const glass=c.createLinearGradient(0,2,0,179);
  glass.addColorStop(0,ink);glass.addColorStop(.48,'#16273d');glass.addColorStop(1,'#233654');
  function pixel(x,y,w,h,r,color){
    c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
  }
  let previous='';
  function update(f,x,y,dance){
    const mood=f.face,nap=f.mode==='sleep'||mood==='sleep'||mood==='sleepy'||f.drowse>.75;
    const happy=f.patK>0||mood==='love'||mood==='shy'||mood==='happy'||mood==='excited'||dance;
    const wide=mood==='surprised'||mood==='dragged'||mood==='confused'||f.mode==='drag'||f.mode==='air';
    const tense=mood==='angry'||mood==='determined'||mood==='pout';
    const sad=mood==='worried'||mood==='cry'||mood==='sad'||mood==='flustered';
    const lost=f.mode==='dizzy'||mood==='dizzy';
    const shut=f.blink>.48||f.eyeClose>.58;
    const talk=Math.round(sat(f.talk||0)*8),tear=mood==='cry'?Math.round(12*sin(f.t*8)):0;
    const dx=Math.round(x*2)*1.5,dy=Math.round(y)*2;
    const state=[mood,nap,happy,wide,tense,sad,lost,shut,talk,tear,dx,dy].join('/');
    if(state===previous)return;
    previous=state;
    c.fillStyle=glass;c.fillRect(0,0,288,184);
    c.save();
    c.beginPath();
    c.moveTo(0,0);c.lineTo(149,0);c.lineTo(42,182);c.lineTo(0,182);
    c.moveTo(180,0);c.lineTo(202,0);c.lineTo(94,182);c.lineTo(72,182);
    c.fillStyle='#ffffff0d';c.fill();
    pixel(58,18,88,7,3.5,'#ffffff42');
    c.translate(144+dx,94+dy);
    const led=tense?'#ff996e':happy?'#fff1a3':nap?'#8eb9de':'#9afaff';
    for(const side of [-1,1]){
      c.save();c.translate(side*66,0);c.scale(side,1);
      const mask=lost?patterns.dizzy:nap?patterns.sleep:
        shut||happy||(side>0&&mood==='wink')?patterns.closed:
        tense?patterns.tense:sad?patterns.sad:wide?patterns.wide:patterns.normal;
      for(let j=0;j<mask.length;j++){
        const line=mask[j];
        for(let i=0;i<line.length;i++)if(line[i]==='1')
          pixel((i-line.length/2)*9,(j-mask.length/2)*9,9.3,9.3,1.7,led);
      }
      if(!nap){
        for(let i=0;i<3;i++)pixel(18+i*10,26,6,happy?16:10,3,happy?'#ff839b':'#ffacc4');
        if(mood==='cry')pixel(8,36+tear,11,21,6,'#77d4ff');
      }
      c.restore();
    }
    if(talk||wide)pixel(-12,10,24,wide?24:10+talk*2.9,9,led);
    else if(nap)pixel(-10,17,20,6,3,led);
    else{
      c.beginPath();
      if(tense||sad){c.moveTo(-13,23);c.quadraticCurveTo(0,10,13,23);}
      else{c.moveTo(-21,13);c.quadraticCurveTo(-14,32,0,17);c.quadraticCurveTo(14,32,21,13);}
      c.lineWidth=7.5;c.strokeStyle=led;c.stroke();
    }
    c.restore();
    texture.needsUpdate=true;
  }
  return {update,release(){texture.dispose();canvas.width=canvas.height=0;}};
}

export function makeTerminal(character){
  const [light,accent,trim,ink]=character.colors;
  const title=character.name.split('·')[0].trim();
  const labelW=max(118,title.length*43+35)*.00196;
  const root=new Group();root.name='terminal-'+character.id;
  const material=new MeshBasicMaterial({vertexColors:true,toneMapped:false});
  const cast=()=>casting(material,light,accent,ink);
  const head=new Group();head.name='receiver';root.add(head);
  let mould=cast();
  const box=(...args)=>mould.box(...args);
  box(0,0,0,.664,.492,.30,.171,null,.012);
  box(0,-.007,.142,.604,.398,.036,.142,ink);
  box(0,-.007,.154,.591,.384,.033,.135,accent);
  box(0,-.007,.166,.566,.361,.027,.12,ink);
  for(const s of [-1,1]){
    box(s*.321,-.007,0,.134,.242,.179,.062,accent,.007);
    box(s*.361,-.007,.063,.044,.155,.054,.021,ink);
    box(s*.361,-.007,.076,.032,.14,.039,.015,trim);
    box(s*.383,-.006,0,.018,.129,.051,.009,trim);
    box(0,.278,s*.077,labelW-.011,.119,.024,.051,accent);
  }
  box(0,.273,0,labelW,.135,.154,.058,ink,.004);
  // Vent slots and a recessed back panel read clearly during a turn.
  box(0,0,-.147,.45,.29,.023,.121,accent);
  box(0,0,-.156,.425,.265,.024,.109,null);
  for(let i=-2;i<=2;i++)box(0,i*.037,-.168,.225-.022*abs(i),.015,.011,.007,ink);
  mould.mesh('enamel housing',head);
  const lcd=display(head,title,labelW,ink);
  const badge=insignia(cast,character,head);
  mould=cast();
  box(0,.055,0,.028,.13,.029,.013,light,.005);
  box(0,.113,0,.069,.069,.068,.034,trim,.005);
  box(-.009,.123,.03,.021,.021,.015,.01,white);
  const mast=mould.mesh('antenna',head);
  mast.position.set(-.22,.173,.012);
  mould=cast();
  const marks=[];
  for(const r of [.061,.088,.115]){
    for(const [width,fill,z] of [[.011,ink,0],[.005,trim,.006]]){
      const arc=[];
      for(let j=0;j<=16;j++){
        const a=2.05+1.32*j/16;
        arc.push([(r+width)*cos(a),(r+width)*sin(a)]);
        arc.unshift([(r-width)*cos(a),(r-width)*sin(a)]);
      }
      mould.relief(arc,z,.008,fill);
    }
    marks.push(mould.count());
  }
  const signal=mould.mesh('signal',mast);signal.position.y=.113;
  const arcs=signal.geometry.attributes.color,enamel=arcs.array.slice();
  const muted=new Color('#d5dce3').toArray();
  let lastPulse=-1;
  mould=cast();
  box(0,0,0,.398,.304,.262,.128,null,.010);
  box(0,-.024,.112,.282,.171,.054,.077,ink);
  box(0,-.024,.123,.262,.15,.044,.071,accent);
  box(0,-.024,.136,.219,.116,.028,.056,ink);
  box(0,0,-.126,.195,.109,.034,.043,accent,.004);
  box(0,.006,-.144,.102,.016,.01,.007,ink);
  const chest=mould.mesh('speaker',root);
  mould=cast();
  for(let j=-2;j<=2;j++)box(j*.034,0,0,.016,.06-abs(j)*.01,.011,.007,j===0?trim:light);
  const bars=mould.mesh('volume',chest);bars.position.set(0,-.024,.154);

  const sides=[1,-1].map(s=>{
    const side=s===1?'left':'right';
    mould=cast();
    box(0,0,0,.17,.112,.19,.051,null,.006);
    box(0,-.021,.085,.133,.03,.027,.014,accent,.003);
    box(-.019,.022,.09,.045,.013,.01,.006,white);
    const shoe=mould.mesh(side+' shoe',root);
    mould=cast();
    box(0,.5,0,.086,1.2,.082,.04,ink);
    const leg=mould.mesh(side+' shin',root);
    mould=cast();
    box(0,.5,0,.089,1.24,.091,.043,ink);
    box(0,.49,0,.108,.72,.104,.048,accent,.004);
    const upper=mould.mesh(side+' upper arm',root);
    mould=cast();
    box(0,.48,0,.12,1.18,.112,.052,accent,.006);
    box(0,.2,.055,.048,.32,.02,.009,trim);
    const lower=mould.mesh(side+' forearm',root);
    mould=cast();
    box(0,0,0,.116,.144,.13,.057,null,.007);
    box(-s*.048,.012,.023,.044,.071,.063,.021,light,.003);
    box(-.019,.024,.06,.033,.039,.012,.016,white);
    const hand=mould.mesh(side+' hand',root);
    return {s,shoe,leg,upper,lower,hand};
  });
  const axis=new Vector3();
  function link(mesh,x,y,z,endX,endY,endZ){
    mesh.position.set(x,y,z);
    axis.set(endX-x,endY-y,endZ-z);
    mesh.scale.y=max(.001,axis.length());
    mesh.quaternion.setFromUnitVectors(up,axis.normalize());
  }
  let tilt=0,dead=false;
  function update(f,dt=1/60){
    if(dead)return;
    const {mode,t=0,modeT=0,look=[0,0],activity,gesture,gait=still}=f;
    const move=f.motion==='low'?.32:f.motion==='medium'?.7:1;
    const nap=mode==='sleep',drag=mode==='drag',air=mode==='air';
    const sit=max(sat(f.sit||0),nap||mode==='crouch'?1:0);
    const a=activity?.amount||0,age=activity?.age||0;
    const cube=activity?.kind==='cube'?a:0,stretch=activity?.kind==='stretch'?a:0;
    const dance=mode==='dance'?1:activity?.kind==='dance'?a:0;
    const phase=mode==='dance'?f.phase??t*7:age*7;
    const k=gesture?.k||0,pose=kind=>gesture?.kind===kind?sin(k*PI):0;
    const nod=pose('nod')*abs(sin(k*TAU)),bow=pose('bow'),pat=f.patK||0;
    const wave=max(pose('wave'),activity?.kind==='wave'?a:0);
    const flap=pose('flap'),shake=pose('shake'),shiver=pose('shiver');
    const wavePhase=gesture?.kind==='wave'?k*TAU*3:age*14;
    const walk=gait.weight,run=gait.run;
    const x=max(-5,min(5,look[0])),y=max(-5,min(5,look[1]));
    const beat=sin(phase)*dance;
    const squash=(f.squash||0)*.041+(mode==='land'?.085*max(0,1-modeT/.3)*sin(modeT*14):0);
    const bob=move*((nap?.005:.008)*sin(t*(nap?1.5:3))+walk*(.009+.01*run)*sin(TAU*2*gait.cycle)+dance*.028*abs(sin(phase)));
    const lean=move*(.027*sin(t*1.9)+.127*beat+.12*shake*sin(k*PI*5)+.072*pat*sin(t*7)+.04*shiver*sin(t*42))
      +x*.009+(drag?max(-30,min(30,f.tilt||0))*.01:0)+walk*gait.direction*.051-(nap?.11:0);
    tilt+=(lean-tilt)*(1-Math.exp(-min(.12,max(0,dt))*18));
    const shift=tilt*.25+move*shiver*sin(t*51)*.009;
    const dy=bob-.085*sit-.042*bow+.021*stretch-.32*squash;
    const torsoX=shift*.35,torsoY=.287+dy*.69;
    chest.position.set(torsoX,torsoY,0);
    chest.rotation.set(.1*bow,-.09*beat,-tilt*.42);
    chest.scale.set(1+squash,1-squash,1);
    bars.scale.y=1+.4*(f.talk||0)*sin(t*17);
    head.position.set(shift,.67+dy-.024*nod-.026*bow,.049*bow+.018*nod);
    head.rotation.set(.019*y+.18*nod+.4*bow+.12*nap+.14*cube-.11*stretch,.023*x+.23*shake*sin(k*TAU*2),-tilt);
    head.scale.set(1+squash,1-squash,1);
    mast.rotation.z=.26-move*.075*sin(t*3)-pat*.17;
    signal.visible=!nap;
    // Preserve all three concentric radio waves. Only change the strip
    // colours on each signal pulse, never redraw the LCD for this animation.
    const pulse=f.motion==='low'?2:min(2,Math.floor(t*4)%4);
    if(!nap&&pulse!==lastPulse){
      lastPulse=pulse;
      arcs.array.set(enamel);
      for(let j=marks[pulse];j<enamel.length;j++)arcs.array[j]=mix(enamel[j],muted[j%3],.64);
      arcs.needsUpdate=true;
    }
    badge.rotation.z=character.emblem==='cinema'||character.emblem==='star'?-t*move*.43:-.12-.04*move*sin(t*2)-.09*(wave+pat);
    lcd.update(f,x,y,dance>.3);
    for(const {s,shoe,leg,upper,lower,hand} of sides){
      const {fore,lift,roll}=foot(gait,s);
      const sway=drag||air?sin(t*9+s)*.028:0;
      const step=dance*max(0,s*sin(phase))*move;
      const toe=walk*roll*.69+step*.18;
      const sx=s*(.116+.051*sit+.031*step)+sway;
      // Stance has a horizontal sole at y=0. Roll around the toe/heel only
      // during the airborne half, compensating the bottom of the shoe.
      const sy=.062+walk*lift*(.053+.021*run)+.1*abs(sin(toe))+.039*step+(drag||air?.014+sway*.4:0);
      const sz=.02+walk*fore*(.077+.024*run)+sit*.059;
      shoe.position.set(sx,sy,sz);
      shoe.rotation.set(toe,s*(.058+.16*sit),0);
      link(leg,torsoX+s*.098,torsoY-.077,0,sx,sy+.008,sz-.028);

      const raised=s>0?wave:0;
      const swing=move*walk*fore;
      const liftArm=max(raised,stretch,flap,(drag||air)?.63:0,dance*(.5+.44*s*sin(phase)));
      const shoulderX=torsoX+s*.167,shoulderY=torsoY+.036;
      const armX=.249+liftArm*.126+raised*.036*sin(wavePhase)+flap*.045*cos(k*TAU*3);
      const armY=.176+dy*.48+.35*liftArm+.055*stretch+.03*abs(swing)+.011*move*sin(t*3+s);
      const armZ=.07-.122*swing+.107*liftArm+.058*bow+.035*sit;
      const hx=mix(torsoX+s*armX,s*.159,cube);
      const hy=mix(armY,.32+s*.015*sin(6*age),cube);
      const hz=mix(armZ,.29+s*.015*cos(6*age),cube);
      const ex=mix(torsoX+s*(.23+liftArm*.098),s*.239,cube);
      const ey=mix(shoulderY-.044+liftArm*.127,torsoY-.034,cube);
      const ez=mix(.012-swing*.055+.078*liftArm,.173,cube);
      link(upper,shoulderX,shoulderY,0,ex,ey,ez);
      link(lower,ex,ey,ez,hx,hy,hz);
      hand.position.set(hx,hy,hz);
      hand.rotation.set(.22*swing,s*.21*cube,s*((.44*(1-liftArm)+.5*raised*sin(wavePhase))*(1-cube)+.21*cube*sin(6*age)));
    }
  }
  function dispose(){
    if(dead)return;
    dead=true;lcd.release();
    // The owner traverses the scene once to dispose its geometries/materials.
  }
  update({mode:'idle',face:'neutral',t:0});
  return {root,update,dispose,hands:sides.map(v=>v.hand)};
}
