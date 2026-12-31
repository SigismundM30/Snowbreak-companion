import {
  TextureLoader, BufferAttribute, DoubleSide, MeshBasicMaterial, DynamicDrawUsage,
  Color, Vector3, Group, Mesh, BufferGeometry, Box3
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { readRig, createBody } from './doll-body.js';

// Faces use the original morph targets and textures. Separate rigid head
// accessories from the armature controlling the body and clothing.
const facial = /^(脸|眼睛|眼睛1|眼睛高光|眼白|白目|眉毛|舌头|牙齿|口腔)$/;
const hair = /^(头发|头发1|前发|后发|发|发带|头带|头带饰|头饰|头饰1|头箍|头巾|头巾边|头纱|帽子|帽子饰|发饰|耳朵|眼镜|镜片)$/;
const morphs = new Set(['あ','い','う','お','口角上げ','笑い','にこり','怒り','困る','びっくり','なごみ','まばたき','ウィンク','ウィンク右']);
const nameOf = s => s.replace(/\.\d+$/, '');
const { min, max, abs, exp, sin, tanh } = Math;
const clamp = (v,a,b) => max(a,min(b,v));
function smooth(a,b,v) { const x = clamp((v-a)/(b-a),0,1); return x*x*(3-2*x); }

function extractParts(parser,rig) {
  // Blob images are allowed by the figure frame's image policy. The source
  // GLB itself is the only resource fetched from the pack.
  parser.textureLoader = new TextureLoader(parser.options.manager);
  const doc = parser.json;
  if (!doc.extensions?.VRMC_vrm || doc.buffers.some(v => v.uri) || doc.images.some(v => v.uri)) {
    throw new Error('需要内嵌贴图的 VRM 1.0 文件');
  }
  rig.info=readRig(parser);
  const shapes = [];
  const skins = [];
  for(const n of doc.nodes) if(n.mesh!=null)skins[n.mesh]=n.skin;
  for (const [meshIndex,mesh] of doc.meshes.entries()) {
    for (const prim of mesh.primitives) {
      const mat = doc.materials[prim.material], name = nameOf(mat.name);
      if (/^表情/.test(name))continue;
      if (!mat.pbrMetallicRoughness.baseColorTexture && mat.emissiveTexture) {
        mat.pbrMetallicRoughness.baseColorTexture = mat.emissiveTexture;
      }
      const attrs = prim.attributes;
      const shape = {...prim, attributes:attrs };
      const names = [], targets = [];
      if (facial.test(name)) {
        for (const [i,key] of (mesh.extras?.targetNames || []).entries()) {
          if (!morphs.has(key)) continue;
          const a = prim.targets?.[i]?.POSITION;
          if (a == null) continue;
          const ac = doc.accessors[a];
          if (!ac.sparse && !ac.min?.some(v=>v!==0) && !ac.max?.some(v=>v!==0)) continue;
          names.push(key);
          targets.push({POSITION:a});
        }
      }
      delete shape.targets;
      if (names.length) shape.targets = targets;
      shapes.push({primitives:[shape], extras:{part:name, skin:skins[meshIndex], targetNames:names}});
    }
  }
  doc.meshes = shapes;
  doc.nodes = shapes.map((_,mesh)=>({mesh}));
  doc.scenes = [{nodes:shapes.map((_,i)=>i)}];
  doc.scene = 0;
  doc.skins = [];
  doc.animations = [];
  doc.extensions = {};
  return { name:'SnowbreakFigure' };
}

function proportions(parts) {
  function box(name) {
    const geo = parts.find(p=>p.userData.part===name)?.geometry;
    if (!geo) throw new Error('这份 VRM 缺少「' + name + '」网格');
    return new Box3().setFromBufferAttribute(geo.getAttribute('position'));
  }
  const face = box('脸'), eye = box('眼睛');
  const x0 = (face.min.x + face.max.x) / 2;
  const y0 = (eye.max.y + eye.min.y) / 2;
  const z0 = face.max.z - .095;
  const k = .164/(face.max.x - face.min.x);
  const kY = .084/(y0-face.min.y);
  const v = new Vector3();
  function project(x,y,z,front) {
    const px = (x-x0)*k, py = (y-y0)*kY, pz = (z-z0)*k;
    const u = abs(px) / .082;
    const cheek = front ? exp(-((py+.048)**2)/.0011) * smooth(.12,.70,u) : 0;
    const eyeZone = front ? exp(-(py*py)/.00145)*smooth(0,.16,u)*smooth(.99,.73,u) : 0;
    const widening = .0055 * sin((u-.377)*5.4) * eyeZone;
    const below = max(0,-py-.072);
    const tail = 1 - exp(-below*5);
    const side = px<0 ? -1 : 1;
    const xx = abs(px) * (1 + .076*cheek) + widening;
    const ax = xx>.086 ? .086 + .040 * Math.log1p((xx-.086)/.040) : xx;
    const rx = side * ax * (2.94 - .61*tail);
    let ry = .196 + .090 * tanh(py/.029) + (py<0?1.27:1.75)*py;
    if (py<-.072) ry = .016 - .46 * (1 - exp(-below*2.6));
    if (py>.108) ry = .475 + .25*(1 - exp(-7.7*(py-.108)));
    if (front) {
      const mouth = exp(-(((py+.054)/.016)**2))*smooth(.045,.084,pz);
      ry += mouth * (.015 * smooth(.003,.017,abs(px)) + .006);
    }
    if (front) ry -= .013 * smooth(.022,.063,-py) * smooth(.002,.032,abs(px)) * smooth(.075,.050,abs(px));
    let rz = (pz<-.05 ? -.05 + .095*tanh((pz+.05)/.095) : pz) * (2.29 - .54*tail);
    if (!front) rz -= .108 * tail * smooth(.20,.10,abs(rx));
    return v.set(rx, ry, rz);
  }
  return {project,x0,y0,z0,k,kY};
}

// Convert each relevant morph to a sparse displacement in the resized face.
// Nonlinear rounding has to be applied to both ends of the displacement.
function projectPart(source, metrics, movers) {
  const { project,x0,y0,z0,k,kY } = metrics;
  const part = source.userData.part, front = facial.test(part);
  const geo = source.geometry, pos = geo.getAttribute('position'), norm = geo.getAttribute('normal');
  const colors = new Float32Array(pos.count*3), points = new Float32Array(pos.count*3);
  const hairWeight = [], morph = [];
  for(let j=0;j<pos.count;++j) {
    const x=pos.getX(j), y=pos.getY(j), z=pos.getZ(j);
    const p=project(x,y,z,front);
    p.toArray(points,3*j);
    const ny=norm?.getY(j)??0, nx=norm?.getX(j)??0;
    let r=1,g=1,b=1;
    if (part==='脸') {
      const px=abs(x-x0)*k, py=(y-y0)*kY;
      const blush = exp(-(((px-.047)/.019)**2)-(((py+.026)/.013)**2)) * smooth(.035,.066,(z-z0)*k);
      const shade = smooth(-.35,-1,ny);
      r=1.03; g=1-.23*blush-.092*shade; b=1.01-.14*blush-.063*shade;
    } else if (!front) {
      const light = clamp(.925 + ny*.116 - nx*.038 - .10*smooth(.04,-.34,p.y),.64,1.1);
      r=light;g=light;b=.06+.95*light;
      if (p.y<.14 && !/眼镜|镜片|帽子/.test(part)) {
        hairWeight.push(j*3,smooth(.14,-.36,p.y));
      }
    }
    colors[3*j]=r; colors[3*j+1]=g; colors[3*j+2]=b;
  }
  const dict={};
  for (const [key,id] of Object.entries(source.morphTargetDictionary||{})) {
    const d=geo.morphAttributes.position?.[id];
    if (!d) continue;
    const deltas=[];
    for(let j=0;j<pos.count;++j) {
      const dx=d.getX(j),dy=d.getY(j),dz=d.getZ(j);
      if(abs(dx)+abs(dy)+abs(dz)<1e-8) continue;
      const p=project(pos.getX(j)+dx,pos.getY(j)+dy,pos.getZ(j)+dz,front);
      const i=3*j;
      deltas.push(i,p.x-points[i],p.y-points[i+1],p.z-points[i+2]);
    }
    if (deltas.length) {dict[key]=morph.length; morph.push(deltas);}
  }
  const out = new BufferGeometry();
  const attr = new BufferAttribute((morph.length || hairWeight.length) ? points.slice() : points,3);
  out.setAttribute('position',attr);
  out.setAttribute('color',new BufferAttribute(colors,3));
  out.setAttribute('uv',geo.getAttribute('uv'));
  if(part==='头纱') {
    // The veil and disconnected footwear lace share this source material.
    // Keep complete connected surfaces anchored at the crown.
    const index=geo.getIndex().array;
    const roots=Array.from({length:pos.count},(_,i)=>i);
    const root=i=>{while(roots[i]!==i){roots[i]=roots[roots[i]];i=roots[i];}return i;};
    for(let i=0;i<index.length;i+=3) {
      const a=root(index[i]);
      roots[root(index[i+1])]=a;
      roots[root(index[i+2])]=a;
    }
    const keep=new Set();
    for(let i=0;i<pos.count;++i)if(pos.getY(i)>y0)keep.add(root(i));
    out.setIndex(Array.from(index).filter(i=>keep.has(root(i))));
  } else out.setIndex(geo.getIndex());
  const sourceMat = source.material, map = sourceMat.map;
  const blend = /^(头纱|头巾|镜片|头饰)$/.test(part) && sourceMat.transparent;
  const mat = new MeshBasicMaterial({
    map, vertexColors:true, color: map ? 0xffffff : new Color(/口腔/.test(part)?'#761f39':/舌头/.test(part)?'#f88893':/眉毛/.test(part)?'#674359':'#fffffa'),
    alphaTest: blend ? .02 : .44, transparent:blend, depthWrite:!blend,
    side:front ? sourceMat.side : DoubleSide,
    opacity:blend ? Math.max(.4, sourceMat.opacity) : 1
  });
  const mesh = new Mesh(out,mat);
  mesh.name=part;
  mesh.frustumCulled=false;
  if(morph.length) {
    attr.setUsage(DynamicDrawUsage);
    mesh.morphTargetDictionary=dict;
    mesh.morphTargetInfluences=morph.map(()=>0);
    const last=morph.map(()=>0);
    movers.push(()=>{
      const values=mesh.morphTargetInfluences;
      let changed=false;
      for(let i=0;i<values.length;++i) if(abs(values[i]-last[i])>.0004) {changed=true;break;}
      if(!changed) return;
      const a=attr.array;
      a.set(points);
      for(let i=0;i<morph.length;++i) {
        const w=last[i]=values[i];
        if(!w) continue;
        const delta=morph[i];
        for(let h=0;h<delta.length;h+=4) {
          const j=delta[h];
          a[j]+=delta[h+1]*w; a[j+1]+=delta[h+2]*w; a[j+2]+=delta[h+3]*w;
        }
      }
      attr.needsUpdate=true;
    });
  }
  if(hairWeight.length) {
    attr.setUsage(DynamicDrawUsage);
    movers.push((sway,depth)=>{
      const a=attr.array;
      for(let h=0;h<hairWeight.length;h+=2) {
        const j=hairWeight[h],w=hairWeight[h+1];
        a[j]=points[j]+sway*w;
        a[j+2]=points[j+2]-depth*w;
      }
      attr.needsUpdate=true;
    });
  }
  return mesh;
}

export async function loadFigure(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error('无法加载角色文件 ('+response.status+')');
  const rig={};
  const gltf = await new GLTFLoader().register(parser=>extractParts(parser,rig)).parseAsync(await response.arrayBuffer(),'');
  const parts = gltf.scene.children;
  const metrics = proportions(parts), movers=[];
  const root = new Group();
  const clothing=[];
  for(const part of parts) {
    const name=part.userData.part;
    if(facial.test(name)||hair.test(name)) {
      if(name!=='眼睛1')root.add(projectPart(part,metrics,movers));
    } else clothing.push(part);
  }
  const support=[];
  for (const child of root.children) {
    const points=child.geometry.getAttribute('position').array;
    for(let i=0;i<points.length;i+=3)if(points[i+1]>.23) support.push(points[i],points[i+1],points[i+2]);
  }
  const pupils=root.children.filter(m=>m.name==='眼睛'||m.name==='眼睛高光');
  let sway=0,velocity=0;
  const head={
    root,
    crown() {
      const a=root.matrixWorld.elements;
      let high=-1;
      for(let j=0;j<support.length;j+=3) {
        high=max(high, a[1]*support[j]+a[5]*support[j+1]+a[9]*support[j+2]);
      }
      return high+a[13];
    },
    update(frame,dt) {

      const swing = clamp((frame.swing||0)*.0018,-.08,.08);
      const target = swing + .010*sin((frame.t||0)*2.8);
      const step=clamp(dt,0,.05);
      velocity += ((target-sway)*85-velocity*10)*step;
      sway = clamp(sway+velocity*step,-.09,.09);
      for(const move of movers) move(sway,abs(sway)*.30);
      for(const m of pupils) {
        m.position.x = (frame.look?.[0]||0) * (frame.facing ?? 1)*.0018;
        m.position.y = -(frame.look?.[1]||0)*.0012;
      }
    }
  };
  const body=await createBody(rig.info,clothing,head);
  for(const part of parts) {
    part.geometry.dispose();
    part.material.dispose();
  }
  return {head,body};
}
