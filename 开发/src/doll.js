import {
  DirectionalLight, HemisphereLight, Scene, OrthographicCamera, WebGLRenderer, Group, Vector3,
  Mesh, PlaneGeometry, ShaderMaterial, WebGLRenderTarget, NoBlending, DepthTexture, Color
} from 'three';
import { createPose } from './pose.js';
import { loadFigure } from './doll-head.js';

const S = 488;
const ZERO = 565;

// Draw a continuous porcelain rim around the silhouette, keeping internal
// seams clean where the fringe, face and hat overlap.
function makeRim(renderer,canvas,character) {
  const toon=!!character.toon;
  const target=new WebGLRenderTarget(canvas.width,canvas.height,{samples:Math.min(renderer.capabilities.maxSamples,4)});
  if(toon)target.depthTexture=new DepthTexture(canvas.width,canvas.height);
  const camera=new OrthographicCamera(-1,1,1,-1,0,2);
  const material=new ShaderMaterial({
    defines:{SNOW_TOON:toon?1:0},
    uniforms:{portrait:{value:target.texture},distanceMap:{value:target.depthTexture},
      ink:{value:new Color(character.colors[3]||'#343856').lerp(new Color('#462a53'),.24)}},depthTest:false,depthWrite:false,blending:NoBlending,
    vertexShader:`
      varying vec2 at;
      void main() { at=uv; gl_Position=vec4(position.xy,0.,1.); }
    `,
    fragmentShader:`
      uniform sampler2D portrait;
      uniform sampler2D distanceMap;
      uniform vec3 ink;
      varying vec2 at;
      void main() {
        vec4 p=texture2D(portrait,at);
        #if SNOW_TOON == 1
        float a=p.a;
        float rim=0.;
        float outer=0.;
        float diff=0.;
        float z=texture2D(distanceMap,at).r;
        for(int i=0;i<12;i++){
          float theta=float(i)*.5235987756;
          vec2 dir=vec2(cos(theta),sin(theta))/600.;
          vec4 nearby=texture2D(portrait,at+dir*2.50);
          rim=max(rim,nearby.a);
          if(a<.997)outer=max(outer,texture2D(portrait,at+dir*5.5).a);
          if(a>.05){
            float neighbor=texture2D(distanceMap,at+dir*2.25).r;
            diff=max(diff,z-neighbor);
          }
        }
        vec3 c=p.rgb/max(.001,a);
        float y=dot(c,vec3(.25,.63,.12));
        float tone=(floor(sqrt(y)*7.+.5)/7.);
        float order=1.-smoothstep(.46,.93,y);
        c*=mix(1.,tone*tone/max(.001,y),.34*order);
        c=mix(c,clamp(c*1.08+vec3(.021,.015,.028),0.,1.),.58*order);
        float edge=smoothstep(.0022,.0065,diff);
        c=mix(c,ink,edge*.82);
        float key=(1.-a)*rim;
        float pale=(1.-a-key)*outer*.97;
        p=vec4(c*a+ink*key+vec3(.99,.97,1.)*pale,a+key+pale);
        #else
        if (p.a < .997) {
          float edge=0.;
          for (int i=0;i<12;i++) {
            float theta=float(i)*.5235987756;
            vec2 d=vec2(cos(theta),sin(theta));
            edge=max(edge,texture2D(portrait,at+d*(3.25/600.)).a);
          }
          float line=(1.-p.a)*edge*.965;
          p.rgb+=vec3(.96,.976,1.)*line;
          p.a+=line;
        }
        #endif
        gl_FragColor=vec4(p.rgb/max(.00001,p.a),p.a);
        #include <colorspace_fragment>
        gl_FragColor.rgb*=gl_FragColor.a;
      }
    `
  });
  const quad=new Mesh(new PlaneGeometry(2,2),material);
  return {
    render(stage,view) {
      renderer.setRenderTarget(target);
      renderer.render(stage,view);
      renderer.setRenderTarget(null);
      renderer.render(quad,camera);
    },
    dispose(){target.dispose();material.dispose();quad.geometry.dispose();}
  };
}

// One GL context per visible figure. The caller replaces the canvas on a swap.
export async function createDoll(canvas,url,character) {
  const {head,body} = await loadFigure(url);
  const pose = createPose(body);
  const renderer = new WebGLRenderer({
    canvas,alpha:true,antialias:false,preserveDrawingBuffer:true,powerPreference:'low-power'
  });
  renderer.setSize(canvas.width||600,canvas.height||600,false);
  renderer.setClearColor(0x000000,0);
  const camera=new OrthographicCamera(-300/S,300/S,ZERO/S,(ZERO-600)/S,.01,8);
  camera.position.set(0,0,3);
  const stage=new Scene(), pedestal=new Group();
  stage.add(pedestal);
  pedestal.add(body.scene);
  pedestal.updateMatrixWorld(true);
  const scale=Math.min(1,1.058/(head.crown()-body.bottom()));
  const sky=new HemisphereLight(0xfffaff,0xcacef7,1.85);
  const key=new DirectionalLight(0xfff1d6,1.85);
  const back=new DirectionalLight(0xdee8ff,1.3);
  key.position.set(-2,4,3);
  back.position.set(1,3,-2);
  stage.add(sky,key,back);
  const point=new Vector3(), rim=makeRim(renderer,canvas,character);
  let dead=false;
  function draw(frame,dt=1/60) {
    if(dead) return;
    const {yaw}=pose(frame,dt);
    body.scene.rotation.y=yaw;

    head.update(frame,dt);
    pedestal.position.y=0;
    const squash=frame.squash||0;
    pedestal.scale.set(scale*(1+.023*squash),scale*(1-.038*squash),scale);
    pedestal.updateMatrixWorld(true);
    const bottom=body.bottom();
    const crown=head.crown();
    pedestal.position.y=Math.min(-bottom+(frame.jump||0)/S,(ZERO-14)/S-crown);
    rim.render(stage,camera);
    point.set(0,.197,.15).applyMatrix4(body.face.matrixWorld);
    const eyeY=ZERO-S*point.y,top=ZERO-S*(crown+pedestal.position.y);
    point.set(0,.232,.036).applyMatrix4(body.face.matrixWorld);
    return {headX:300+S*point.x, headY:ZERO-S*point.y, headR:138,top,eyeY};
  }
  function dispose() {
    if(dead) return;
    dead=true;
    const resources=new Set();
    stage.traverse(o=>{
      if(o.geometry)resources.add(o.geometry);
      if(o.material)resources.add(o.material);
      if(o.material?.map)resources.add(o.material.map);
    });
    for(const item of resources)item.dispose();
    body.skeleton.dispose();
    rim.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    stage.clear();
  }
  return {draw,dispose};
}

