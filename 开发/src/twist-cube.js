import {
  Color, DynamicDrawUsage, Group, InstancedMesh, Matrix4, MeshPhongMaterial, Vector3
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const pitch=.06, halfPi=Math.PI/2;
const axes=[new Vector3(1,0,0),new Vector3(0,1,0),new Vector3(0,0,1)];
const colors=[[0xff852d,0xf33a51],[0xffdb39,0xfff9ec],[0x16c88b,0x2684ff]];
// In screen order the right hand starts, then left, right, left. Play the
// same poses backwards to undo the scramble, including after skipped frames.
const turns=[
  {axis:0,side: 1,angle:-halfPi},
  {axis:1,side: 1,angle: halfPi},
  {axis:2,side: 1,angle:-halfPi},
  {axis:0,side:-1,angle: halfPi}
];

function inLayer(matrix,turn){
  return turn.side*matrix.elements[12+turn.axis]>pitch/2;
}

export function makeCube(){
  const root=new Group(),grip=new Group();
  root.add(grip);
  root.visible=false;
  const shells=new InstancedMesh(
    new RoundedBoxGeometry(.0584,.0584,.0584,1,.0046),
    new MeshPhongMaterial({color:0x1c2336,specular:0x393d50,shininess:30}),26
  );
  // Flatten the rounded tiles after beveling so their corners remain round.
  // Plastic and tiles together span precisely .18 in each local axis.
  const tiles=new InstancedMesh(
    new RoundedBoxGeometry(.050,.050,.010,1,.0045).scale(1,1,.16),
    new MeshPhongMaterial({specular:0x343847,shininess:40}),54
  );
  grip.add(shells,tiles);
  shells.instanceMatrix.setUsage(DynamicDrawUsage);
  tiles.instanceMatrix.setUsage(DynamicDrawUsage);

  const blocks=[],stickers=[];
  for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++){
    if(!x && !y && !z)continue;
    const owner=blocks.length;
    blocks.push(new Matrix4().makeTranslation(x*pitch,y*pitch,z*pitch));
    for(const [axis,side] of [x,y,z].entries()){
      if(!side)continue;
      const local=new Matrix4();
      if(axis===0)local.makeRotationY(side*halfPi);
      if(axis===1)local.makeRotationX(-side*halfPi);
      if(axis===2 && side<0)local.makeRotationY(Math.PI);
      local.setPosition(axes[axis].clone().multiplyScalar(side*.0292));
      tiles.setColorAt(stickers.length,new Color(colors[axis][side>0?1:0]));
      stickers.push({owner,local});
    }
  }

  // Each turn uses the nine pieces currently in the slice, irrespective of
  // their original colours. Cache the exact quarter turns in cube space.
  const poses=[blocks],rotation=new Matrix4(),tile=new Matrix4();
  for(const turn of turns.slice(0,-1)){
    rotation.makeRotationAxis(axes[turn.axis],turn.angle);
    poses.push(poses[poses.length-1].map(m=>inLayer(m,turn)?m.clone().premultiply(rotation):m));
  }
  const current=blocks.map(()=>new Matrix4());
  let last=-1,dead=false;
  function twist(index,u){
    if(last===index+u)return;
    last=index+u;
    const turn=turns[index];
    rotation.makeRotationAxis(axes[turn.axis],turn.angle*u);
    for(let i=0;i<blocks.length;i++){
      const base=poses[index][i];
      const piece=current[i].copy(base);
      if(inLayer(base,turn))piece.premultiply(rotation);
      shells.setMatrixAt(i,piece);
    }
    for(let i=0;i<stickers.length;i++){
      const {owner,local}=stickers[i];
      tiles.setMatrixAt(i,tile.multiplyMatrices(current[owner],local));
    }
    shells.instanceMatrix.needsUpdate=tiles.instanceMatrix.needsUpdate=true;
  }

  function update(activity,dt){
    if(dead)return;
    root.visible=activity?.kind==='cube' && activity.amount>.001;
    if(!root.visible)return;
    const age=activity.age,t=10*age/(activity.duration||10);
    // The first and last beats leave time to bring the hands together.
    const beat=Math.max(0,Math.min(t,10-t)-1);
    const index=Math.min(turns.length-1,Math.floor(beat));
    const x=Math.max(0,Math.min(1,(beat-index-.18)/.64));
    twist(index,x*x*(3-2*x));
    const press=Math.sin((beat-index)*Math.PI)**2;
    const side=index%2?-1:1;
    grip.scale.setScalar(Math.min(1,activity.amount));
    grip.rotation.set(.30+.06*Math.sin(age*2.1),-.43+.09*Math.sin(age*1.45)+side*.04*press,
      .045*Math.sin(age*2.6)-side*.09*press,'YXZ');
  }
  function dispose(){
    if(dead)return;
    dead=true;
    root.visible=false;
    for(const mesh of [shells,tiles]){
      mesh.dispose();
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
    root.clear();
  }
  return {root,update,dispose};
}
