// 600px stage. Sample original line art on a shallow 3D skull and a separate
// shoulder surface. Positions are in source-pixel space, Y goes down.
const vert = /* GLSL */ [
'precision highp float;',
'attribute vec2 uv;',
'uniform vec4 skull;', // centre xy, head radius, eye Y
'uniform vec4 turn;', // yaw, pitch, ear follow, time
'uniform vec4 pose;', // torso yaw, arm counter-swing, wave, ground sit
'uniform vec4 rig;', // feet height, torso lean, bend, body secondary motion
'uniform vec4 shape;',
'uniform float upright;', // A standing ruler occupies the outer right edge.
'varying vec2 tex;',
'varying vec3 normal;',
'varying vec3 areas;',
'float sq(float x){return x*x;}',
'void main(){',
'  tex=uv;',
'  vec2 p=uv*600.;',
'  float r=skull.z;',
'  vec2 center=vec2(skull.x,skull.w-r*.27);',
'  vec2 q=(p-center)/r;',
'  float jaw=(p.y-skull.w)/r;',
'  float head=1.-smoothstep(.32,.65,jaw);',
'  float atFeet=smoothstep(skull.w+r*.42,max(skull.w+r*.43,rig.x),p.y);',
'  float yaw=turn.x,pitch=turn.y;',
'  float band=1.-smoothstep(.32,.78,length(vec2(q.x*.83,(q.y-.24)*1.16)));',
'  float fog=exp(-.86*q.x*q.x-.79*sq(q.y-.10));',
'  float cap=exp(-1.06*q.x*q.x-1.24*sq(q.y+.37));',
'  float z=r*(.65*fog+.18*cap+.049*band-.135);',
'  float lock=smoothstep(.4,.9,abs(q.x))*(1.-smoothstep(.7,1.6,abs(q.x)));',
'  float sway=turn.z*lock;',
'  vec2 facing=vec2(sin(yaw),sin(pitch));',
'  vec2 d=facing*z;',
'  d.x+=q.x*r*(cos(yaw)-1.)*(.78*band+.10);',
'  d.y+=q.y*r*(cos(pitch)-1.)*.8 - yaw*pitch*q.x*r*.27;',
'  d.x+=sway*r*.30;',
'  d.y+=sway*q.x*r*.18;',
'  float ax=(p.x-300.)/r;',
'  float bodyZ=exp(-2.4*ax*ax-3.1*sq(atFeet-.34));',
'  float foot=smoothstep(.37,.83,atFeet);',
'  float side=(2.*smoothstep(-.213,.213,ax)-1.);',
'  float limb=smoothstep(.14,.44,abs(ax))*(1.-smoothstep(.68,.95,atFeet));',
'  float step=pose.y*side;',
'  float shoulder=pose.z*smoothstep(.2,.46,ax)*(1.-smoothstep(.58,.82,atFeet));',
'  vec2 body=vec2(pose.x*r*(bodyZ*.42+.04)+rig.y*(1.-foot),-3.*bodyZ*abs(pose.x));',
'  body+=vec2(-limb*step*5.,limb*step*3.)*(1.-foot);',
'  body+=vec2(shoulder*14.,-shoulder*18.);',
'  body.x+=sin(ax*3.7)*rig.z*3.;',
'  float longLocks=lock*(1.-smoothstep(.38,.98,atFeet));',
'  body.x+=longLocks*rig.w;',
'  vec2 xy=p+mix(body,d,head);',
'  float jawWeight=1.-smoothstep(.33,1.14,jaw);',
'  float collar = skull.w+r*.32;',
'  float feet = clamp((p.y-collar)/max(100.,rig.x-collar),0.,1.);',
'  float shift=shape.y*mix(1.-feet,1.,jawWeight);',
'  xy.y+=shift+min(p.y-skull.w,0.)*shape.z*jawWeight;',
'  xy.x+=(p.x-skull.x)*shape.x*jawWeight+shape.w*jawWeight;',
'  xy.y+=rig.z*36.*(1.-smoothstep(.02,1.,feet));',
'  xy.x+=rig.z*(8.*jawWeight+5.*q.y*head);',
'  float fixedPart=max(smoothstep(381.,418.,p.x),1.-smoothstep(73.,103.,p.y));',
'  xy=mix(xy,p,upright*fixedPart);',
'  float depth=mix(bodyZ*r*.3,z,head);',
'  vec2 slope=vec2(q.x*.94,q.y*.67)+vec2(yaw*.82,pitch*.67);',
'  vec2 coat=vec2(ax,atFeet-.38)*.94;',
'  normal=normalize(vec3(mix(coat,slope,head),.95));',
'  areas=vec3(head,(1.-band)*head,smoothstep(.22,.46,jaw)*(1.-smoothstep(.53,.85,jaw))*exp(-sq(ax*1.6)));',
'  gl_Position=vec4(xy.x/300.-1.,1.-xy.y/300.,-.002*depth,1.);',
'}'].join('\n');
const frag = [
'precision highp float;',
'uniform sampler2D artwork;',
'uniform vec4 turn;',
'varying vec2 tex;',
'varying vec3 normal;',
'varying vec3 areas;',
'void main(){',
'  vec4 color=texture2D(artwork,tex);',
'  if(color.a<.125) discard;',
'  vec3 N=normalize(normal);',
'  float light=dot(N,normalize(vec3(-.55,-.67,1.0)));',
'  float edge=clamp((.85-N.z)*2.3,0.,1.);',
'  float gloss=pow(max(0.,dot(N,normalize(vec3(-.32,-.43,1.)))),26.)*areas.y;',
'  float ambient=1.-.067*areas.z;',
'  float turnAmount=min(1.,abs(turn.x)*2.+abs(turn.y));',
'  vec3 ink=color.rgb/max(.001,color.a);',
'  float lum=dot(ink,vec3(.25,.57,.18));',
'  float paint=smoothstep(.16,.52,lum);',
'  vec3 tone=mix(vec3(.87,.87,.94),vec3(1.025,1.012,1.0),smoothstep(-.05,.92,light));',
'  ink*=mix(vec3(1.),tone*ambient, (.40+.49*turnAmount)*paint);',
'  ink+=paint*(vec3(.060,.068,.09)*edge+vec3(.055,.048,.042)*gloss)*(.32+.64*turnAmount);',
'  gl_FragColor=vec4(ink*color.a,color.a);',
'}'].join('\n');

function compile(gl,type,source){
 const obj=gl.createShader(type);gl.shaderSource(obj,source);gl.compileShader(obj);
 if(!gl.getShaderParameter(obj,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(obj));
 return obj;
}

export function relief(canvas,extra,proportion){
 const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:true,powerPreference:'low-power',depth:false,stencil:false});
 if(!gl)return {source:canvas,draw(_f,part){return part},dispose(){}};
 let gone=false;
 const source=document.createElement('canvas');source.width=source.height=600;
 // Keep the original pose canvas alive through a driver reset. Resource
 // handles from the old WebGL context cannot be reused after restoration.
 function createPass(){
   const prog=gl.createProgram();
   for(const [ty,code] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]){
     const shader=compile(gl,ty,code);gl.attachShader(prog,shader);gl.deleteShader(shader);
   }
   gl.linkProgram(prog);
   if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
   gl.useProgram(prog);
   const U=Object.fromEntries(['skull','turn','pose','rig','shape','upright'].map(n=>[n,gl.getUniformLocation(prog,n)]));
   const N=86,points=[],indices=[];
   for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){
     points.push(j/N,i/N);
     if(i&&j){let k=i*(N+1)+j;indices.push(k-N-2,k-N-1,k,k-N-2,k,k-1)}
   }
   const mesh=gl.createBuffer(),cells=gl.createBuffer();
   gl.bindBuffer(gl.ARRAY_BUFFER,mesh);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points),gl.STATIC_DRAW);
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,cells);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
   const a=gl.getAttribLocation(prog,'uv');
   gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
   const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
   for(const w of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE);
   gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
   gl.clearColor(0,0,0,0);
   const {sin,exp,abs,min,max}=Math,clamp=(x,v)=>min(v,max(-v,x));
   let yaw=0,pitch=0,follow=0,shoulder=0,seat=0;
   function draw(f,part,dt){
     if(gone)return part;
     const t=f.t, quiet=f.mode==='sleep'||f.mode==='dizzy', low=f.motion==='low'?.23:1;
     const k=f.gesture?.k||0, kind=f.gesture?.kind;
     const x=clamp(f.look[0]*f.facing*.2,1),y=clamp(f.look[1]*.25,1);
     const glance=quiet?.06:1,mag=low*glance;
        const spin=kind==='spin'?sin(k*Math.PI*2):0;
     const a=(f.rotation||0)*.031+(1-abs(f.rotation||0))*mag*clamp(.277*x+.045*f.facing+.023*sin(t*1.44)+spin*.38+(kind==='shake'?.24*sin(k*Math.PI*5):0),.38);
        const b=mag*clamp((f.activity?.kind==='cube'?.096*f.activity.amount:0)+.143*y+.009*sin(t*2.4)+(kind==='nod'?.16*abs(sin(k*6.28)):kind==='bow'?.22*sin(k*3.14):0)+f.patK*.071,.216);
     yaw+=(a-yaw)*(1-exp(-10.3*dt));pitch+=(b-pitch)*(1-exp(-11.6*dt));
     follow+=(yaw-follow)*(1-exp(-4.7*dt));shoulder+=(yaw-shoulder)*(1-exp(-5.4*dt));
     const r=max(92,part.headR);
     const step=extra && !f.rotation?Math.cos(f.gait.cycle*2*Math.PI)*f.gait.weight*low:0;
     const greet=extra&&kind==='wave'?sin(k*3.14)*(.8+.4*sin(k*19)):0;
        const sitTarget=extra?max(part.rest||0,(f.sit||0)*.79,f.mode==='crouch'?.38:0):0;
     seat+=(sitTarget-seat)*(1-exp(-dt*13));const sit=seat;
     const [w,drop,lift,bias]=proportion||[0,0,0,0];
     gl.uniform4f(U.shape,w,drop,lift,bias);
     gl.uniform1f(U.upright,f.activity?.pose?.upright?f.activity.amount:0);
     gl.clear(gl.COLOR_BUFFER_BIT);
     gl.uniform4f(U.skull,part.headX,part.headY,r,part.eyeY);
     gl.uniform4f(U.turn,yaw,pitch,(follow-yaw)*1.2+.018*mag*sin(3*t),t);
     gl.uniform4f(U.pose,shoulder*.74,step,greet,sit);
     gl.uniform4f(U.rig,565-(f.jump||0),-step*1.7,sit,low*(2.5*sin(t*2.1)+(follow-yaw)*23));
     gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
     gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
     const shift=drop+sit*36;
     part.top+=shift+Math.min(part.top-part.eyeY,0)*lift;part.headX+=r*sin(yaw)*.53+bias+sit*8;
     part.eyeY+=r*sin(pitch)*.56+shift;part.headY+=r*sin(pitch)*.42+shift;
     return part;
   }
   function release(){
     gl.deleteBuffer(mesh);gl.deleteBuffer(cells);
     gl.deleteTexture(tex);gl.deleteProgram(prog);
   }
   return {draw,release};
 }
 let pass=null;
 function start(){
   if(gone)return;
   try{pass=createPass()}
   catch(error){
     pass=null;
     if(!gl.isContextLost())console.warn('Snowbreak: using Canvas 2D',error.message);
   }
 }
 function lost(event){
   event.preventDefault();
   // The driver releases these resources. Rebuild only after restore.
   pass=null;
 }
 canvas.addEventListener('webglcontextlost',lost);
 canvas.addEventListener('webglcontextrestored',start);
 start();
 function dispose(){
   if(gone)return;
   gone=true;
   canvas.removeEventListener('webglcontextlost',lost);
   canvas.removeEventListener('webglcontextrestored',start);
   pass?.release();pass=null;
   if(!gl.isContextLost())gl.getExtension('WEBGL_lose_context')?.loseContext();
   source.width=source.height=0;
 }
 return {
   source,get surface(){return pass?canvas:source},
   draw(f,part,dt){return pass?pass.draw(f,part,dt):part},
   dispose
 };
}
