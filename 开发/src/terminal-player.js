import {
  DirectionalLight,HemisphereLight,OrthographicCamera,Scene,Vector3,WebGLRenderer
} from 'three';
import {makeTerminal} from './terminal-3d.js';
import {makeCube} from './twist-cube.js';

// World +Z looks at the user. The host draws effects and does hit testing in
// the original 600 x 600 design space, independently of backing resolution.
const {abs,min,max,PI,sin,cos}=Math;
const floor=565,scale=488/1.045,quarter=PI/2;
const smooth=t=>t*t*(3-2*t);

// A rectangular box over the curved antenna overestimates its height when
// tilted. Keep the upper vertices only, and project just their Y coordinates.
function peakOf(mesh){
  const geometry=mesh.geometry,points=geometry.attributes.position.array;
  geometry.computeBoundingBox();
  const cap=geometry.boundingBox.max.y-.15,upper=[];
  for(let i=0;i<points.length;i+=3){
    if(points[i+1]>=cap)upper.push(points[i],points[i+1],points[i+2]);
  }
  return ()=>{
    if(!mesh.visible)return 0;
    const e=mesh.matrixWorld.elements;
    let best=-Infinity;
    for(let i=0;i<upper.length;i+=3){
      best=max(best,e[1]*upper[i]+e[5]*upper[i+1]+e[9]*upper[i+2]);
    }
    return best+e[13];
  };
}

function turntable(){
  let yaw=0,from=0,goal=0,progress=1,duration=1;
  return (f,dt)=>{
    const walking=f.mode==='walk'||f.mode==='run';
    const direction=f.gait?.weight?f.gait.direction:f.facing||f.gait?.direction||1;
    const target=walking?Math.sign(direction)*quarter:0;
    if(target!==goal){
      from=yaw;goal=target;progress=0;
      // A reversal crosses the front of the model. Restart from the actual
      // intermediate pose if a tap or another change interrupts the turn.
      duration=max(.09,.21*Math.sqrt(abs(goal-from)/quarter));
    }
    progress=min(1,progress+max(0,dt)/duration);
    yaw=from+(goal-from)*smooth(progress);
    if(f.gesture?.kind!=='spin')return yaw;
    const angle=2*PI*smooth(max(0,min(1,f.gesture.k||0)));
    return yaw+(f.motion==='low'?.46*sin(angle):angle);
  };
}

export function createTerminal(canvas,character){
  const renderer=new WebGLRenderer({
    canvas,alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'
  });
  const scene=new Scene();
  const camera=new OrthographicCamera(-300/scale,300/scale,floor/scale,(floor-600)/scale,.01,8);
  const turn=turntable(),point=new Vector3();
  let model,head,crown,cube,dead=false;
  try{
    renderer.setSize(canvas.width||600,canvas.height||600,false);
    renderer.setClearColor(0,0);
    camera.position.z=3;
    model=makeTerminal(character);
    scene.add(model.root);
    head=model.root.getObjectByName('receiver');
    crown=['enamel housing','antenna','signal'].map(name=>peakOf(head.getObjectByName(name)));
  }catch(err){
    dispose();throw err;
  }
  function draw(f,dt=1/60){
    if(dead)return;
    if(!cube&&f.activity?.kind==='cube'){
      // Only the puzzle's plastic needs lighting. All enamel colours are
      // baked into the casing meshes, with no shadow pass or screen filter.
      cube=makeCube();
      cube.root.position.set(0,.32,.29);
      model.root.add(cube.root);
      const key=new DirectionalLight(0xfff5e5,1.85);
      key.position.set(-2,4,3);
      scene.add(new HemisphereLight(0xfffaff,0xdde6ff,1.96),key);
    }
    cube?.update(f.activity,dt);
    model.update(f,dt);
    model.root.rotation.y=turn(f,dt);
    model.root.position.y=(f.jump||0)/scale;
    // The host drives visible frames. Three restores the context and GPU
    // resources on its next render. There is no second animation loop.
    renderer.render(scene,camera);
    const matrix=head.matrixWorld;
    point.setFromMatrixPosition(matrix);
    const headX=300+scale*point.x,headY=floor-scale*point.y;
    const lookY=max(-5,min(5,f.look?.[1]||0));
    point.set(0,-.013-.00392*Math.round(lookY),.181).applyMatrix4(matrix);
    const eyeY=floor-scale*point.y;
    let top=floor;
    for(const peak of crown)top=min(top,floor-scale*peak());
    const headR=120+37*abs(cos(model.root.rotation.y));
    return {headX,headY,eyeY,top,headR};
  }
  function dispose(){
    if(dead)return;
    dead=true;
    cube?.dispose();
    model?.dispose();
    const resources=new Set();
    scene.traverse(o=>{
      if(o.geometry)resources.add(o.geometry);
      if(o.material)resources.add(o.material);
    });
    for(const item of resources)item.dispose();
    scene.clear();
    renderer.dispose();
    renderer.forceContextLoss();
  }
  // One full stride covers 4 x .077 world units, i.e. 144 design pixels.
  return {draw,dispose,zoom:2.4};
}
