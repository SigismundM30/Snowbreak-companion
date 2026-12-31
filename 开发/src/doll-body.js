import {
  Group, Bone, Skeleton, SkinnedMesh, BufferAttribute, BufferGeometry, MeshBasicMaterial,
  DoubleSide, Vector3, Quaternion, Matrix4
} from 'three';

const {abs,max,min}=Math;
const lerp=(a,b,t)=>a+(b-a)*t;
const clamp=t=>max(0,min(1,t));
const smooth=t=>(t=clamp(t),t*t*(3-2*t));

// VRM files from different exporters have different bind poses. Read the
// original matrices before flattening the GLB, including secondary joints.
export function readRig(parser) {
  const {nodes,skins,extensions,meshes,accessors}=parser.json;
  const parent=[],rest=[],human=[],owner=[],arm=[];
  const landmark={}, names=[];
  const data=extensions.VRMC_vrm.humanoid.humanBones;
  for(const [name,bone] of Object.entries(data)) {
    names.push(name);
    human[bone.node]=name;
  }
  nodes.forEach((n,i)=>n.children?.forEach(child=>parent[child]=i));
  function matrix(i) {
    if(i==null)return new Matrix4();
    if(rest[i])return rest[i];
    const n=nodes[i];
    const mat=n.matrix?new Matrix4().fromArray(n.matrix):new Matrix4().compose(
      new Vector3(...(n.translation||[0,0,0])),
      new Quaternion(...(n.rotation||[0,0,0,1])),
      new Vector3(...(n.scale||[1,1,1]))
    );
    return rest[i]=matrix(parent[i]).clone().multiply(mat);
  }
  function ancestor(i) {
    while(i!=null&&!human[i])i=parent[i];
    return human[i];
  }
  const hierarchy={};
  for(const [name,{node}] of Object.entries(data)) {
    const p=hierarchy[name]=ancestor(parent[node]);
    landmark[name]=new Vector3().setFromMatrixPosition(matrix(node));
    arm[names.indexOf(name)]=/Arm|Hand|Thumb|Index|Middle|Ring|Little/.test(name);
    if(!p&&name!=='hips')hierarchy[name]='hips';
  }
  let ground=Infinity;
  for(const m of meshes)for(const prim of m.primitives){
    const acc=accessors[prim.attributes.POSITION];
    if(acc.min)ground=min(ground,acc.min[1]);
  }
  const binds=skins.map(async skin=>{
    await Promise.resolve();
    const inv=await parser.getDependency('accessor',skin.inverseBindMatrices);
    return skin.joints.map((i,j)=>{
      const name=owner[i]||=ancestor(i)||'hips';
      const index=names.indexOf(name);
      const xform=matrix(i).clone().multiply(new Matrix4().fromArray(inv.array,j*16));
      return {index,arm:arm[index],matrix:xform.elements};
    });
  });
  return {
    names,landmark,hierarchy,arm,ground,
    bindings:Promise.all(binds)
  };
}

// Remap the human landmarks once. Keep the outfit, trim, footwear and arms in
// the same space, so a textured cuff follows the hand even across materials.
function proportion(rig) {
  const {landmark:p,ground}=rig;
  const origin=p.hips.x;
  const {leftUpperArm:shoulder,leftLowerArm:elbow,leftHand:wrist,
    leftUpperLeg:thigh,leftLowerLeg:knee,leftFoot:ankle}=p;
  const ax=shoulder.x-origin, ex=elbow.x-origin, wx=wrist.x-origin;
  const legX=thigh.x-origin;
  const lerpAt=(x,x0,x1,y0,y1)=>lerp(y0,y1,(x-x0)/(x1-x0));
  const ty=thigh.y,hy=p.hips.y,sy=shoulder.y,ny=p.neck.y;
  const v=new Vector3();
  return (X,y,Z,armWeight=0)=>{
    const x=X-origin,side=x<0?-1:1,a=abs(x);
    const z=Z-p.neck.z;
    const leg=smooth((ty-y+.030)/.22);
    const shoe=smooth((ankle.y+.16-y)/.13);
    let bodyY;
    if(y<ankle.y)bodyY=lerpAt(y,ground,ankle.y,0,.066);
    else if(y<knee.y)bodyY=lerpAt(y,ankle.y,knee.y,.066,.163);
    else if(y<ty)bodyY=lerpAt(y,knee.y,ty,.163,.252);
    else if(y<sy)bodyY=lerpAt(y,ty,sy,.252,.423);
    else if(y<ny)bodyY=lerpAt(y,sy,ny,.423,.452);
    else bodyY=lerpAt(y,ny,p.head.y,.452,.477);
    // Round the outline around the waist and shorten the boots without
    // scaling the heel or sleeve thickness by the full leg/arm ratio.
    const waist=smooth((y-hy)/.19)*smooth((sy-y)/.17);
    const bodyWidth=.875+.16*waist;
    const knuckle=smooth((knee.y+.17-y)/.18)*smooth((y-knee.y+.19)/.17);
    const localLeg=.060+(a-legX)*(.755+.23*knuckle+.45*shoe);
    let bodyX=lerp(a*bodyWidth,localLeg,leg*smooth(a/.050));
    let bodyZ=z*(.79+.075*leg+.13*waist-.09*shoe);
    if(z>.03)bodyZ-=smooth((y-hy)/.20)*smooth((ny-y)/.10)*(z-.03)*.33;
    if(abs(z)>.13)bodyZ-=Math.sign(z)*max(0,abs(z)-.13)*.24;
    // Use the same mapping at armholes for both sleeve and torso vertices.
    const arm=max(armWeight*smooth((y-sy+.20)/.11),smooth((a-.16)/.08)*smooth((y-sy+.12)/.08));
    let armX;
    if(a<ax)armX=a*.95;
    else if(a<ex)armX=lerpAt(a,ax,ex,ax*.95,ax*.95+.084);
    else if(a<wx)armX=lerpAt(a,ex,wx,ax*.95+.084,ax*.95+.163);
    else armX=ax*.95+.163+(a-wx)*.45;
    const armY=.423+(y-sy)*.78;
    const armZ=(Z-shoulder.z)*.85+(shoulder.z-p.neck.z)*.79;
    return v.set(side*lerp(bodyX,armX,arm),lerp(bodyY,armY,arm),lerp(bodyZ,armZ,arm));
  };
}

export async function createBody(rig,parts,head) {
  const {names,hierarchy,landmark}=rig;
  const bindings=await rig.bindings;
  const scene=new Group(), boneMap={}, world={}, joints=[];
  const project=proportion(rig);
  for(let i=0;i<names.length;++i) {
    const name=names[i], src=landmark[name];
    const joint=new Bone();
    joint.name=name;
    boneMap[name]={node:joint};
    joints.push(joint);
    world[name]=project(src.x,src.y,src.z,rig.arm[i]?1:0).clone();
  }
  for(const name of names) {
    const joint=boneMap[name].node, parent=hierarchy[name];
    joint.position.copy(world[name]);
    if(parent)joint.position.sub(world[parent]);
    (boneMap[parent]?.node||scene).add(joint);
  }
  const face=boneMap.head.node;
  face.add(head.root);
  scene.updateMatrixWorld(true);
  const skeleton=new Skeleton(joints);
  const feet=['leftFoot','rightFoot'].map(name=>({joint:boneMap[name].node,origin:world[name],support:[]}));
  for(const source of parts) {
    const {part,skin}=source.userData;
    const bind=bindings[skin];
    const geo=source.geometry, mat=source.material;
    if(mat.opacity<.05)continue;
    const src=geo.getAttribute('position'), normal=geo.getAttribute('normal');
    const si=geo.getAttribute('skinIndex'),sw=geo.getAttribute('skinWeight');
    if(!si||!sw||!bind)throw Error('角色骨骼数据缺失 '+part);
    const count=src.count, points=new Float32Array(count*3);
    const jointsOut=new Uint16Array(count*4),weights=new Float32Array(count*4);
    const color=new Float32Array(count*3);
    const mantle=/^外套/.test(part);
    for(let i=0;i<count;++i) {
      const x0=src.getX(i),y0=src.getY(i),z0=src.getZ(i);
      let x=0,y=0,z=0,arm=0,total=0;
      for(let j=0;j<4;++j) {
        const k=i*4+j;
        const w=sw.getComponent(i,j);
        if(!w)continue;
        const a=bind[si.getComponent(i,j)];
        const m=a.matrix;
        x+=(m[0]*x0+m[4]*y0+m[8]*z0+m[12])*w;
        y+=(m[1]*x0+m[5]*y0+m[9]*z0+m[13])*w;
        z+=(m[2]*x0+m[6]*y0+m[10]*z0+m[14])*w;
        const index=mantle&&a.arm?names.indexOf(names[a.index].startsWith('left')?'leftShoulder':'rightShoulder'):a.index;
        if(a.arm&&!mantle)arm+=w;
        jointsOut[k]=index; weights[k]=w;
        total+=w;
      }
      if(total<1e-6) {
        x=x0;y=y0;z=z0;total=1;
        jointsOut[i*4]=names.indexOf('hips');weights[i*4]=1;
      }
      const v=mantle ? project(x0,y0,z0) : project(x/total,y/total,z/total,arm/total);
      if(mantle&&abs(v.x)>.137)v.x=Math.sign(v.x)*(.137+(abs(v.x)-.137)*.28);
      v.toArray(points,i*3);
      if(v.y<.035) {
        const foot=feet[v.x>=0?0:1], o=foot.origin;
        foot.support.push(v.x-o.x,v.y-o.y,v.z-o.z);
      }
      const light=.935+.108*(normal?.getY(i)??0)-.032*(normal?.getX(i)??0);
      color[i*3]=light;color[i*3+1]=light;color[i*3+2]=light*1.02;
    }
    const out=new BufferGeometry();
    out.setAttribute('position',new BufferAttribute(points,3));
    out.setAttribute('skinIndex',new BufferAttribute(jointsOut,4));
    out.setAttribute('skinWeight',new BufferAttribute(weights,4));
    out.setAttribute('color',new BufferAttribute(color,3));
    out.setAttribute('uv',geo.getAttribute('uv'));
    out.setIndex(geo.getIndex());
    const blend=mat.transparent;
    const material=new MeshBasicMaterial({
      map:mat.map,color:0xffffff,vertexColors:true,
      opacity:blend?mat.opacity:1,side:DoubleSide,transparent:blend,
      depthWrite:!blend,alphaTest:blend?.025:.40
    });
    const mesh=new SkinnedMesh(out,material);
    mesh.name=part;
    mesh.frustumCulled=false;
    mesh.normalizeSkinWeights();
    mesh.bind(skeleton,new Matrix4());
    scene.add(mesh);
  }
  return {
    scene,face,skeleton,feet,
    humanoid:{normalizedHumanBones:boneMap,getNormalizedBoneNode:name=>boneMap[name]?.node},
    bottom(){
      let low=Infinity;
      for(const {joint,support} of feet) {
        const m=joint.matrixWorld.elements;
        let y=support.length?Infinity:-.057;
        for(let i=0;i<support.length;i+=3) {
          y=min(y,m[1]*support[i]+m[5]*support[i+1]+m[9]*support[i+2]);
        }
        low=min(low,y+m[13]);
      }
      return low;
    }
  };
}
