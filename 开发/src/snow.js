import {programs} from './commons.js';
import {playtime} from './playtime.js';
import {effectiveRoam} from './life.js';
import {odometer,REVERSAL_RATE} from './stride.js';
import {createRadio} from './radio.js';
import {createSprite} from './sprite.js';
import {createEffects} from './effects.js';
const NS='http://www.w3.org/2000/svg';
const Z=.93,L=128-300*Z,T=256-565*Z;
const lx=x=>L+x*Z,ly=y=>T+y*Z;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const sphere=(x,y,r)=>[lx(x),ly(y),r*Z];
const css='width:100%;height:100%;position:absolute;inset:0;pointer-events:none;display:block;';
const gestures=['nod','shake','wave','bow','spin','flap','shiver'];
const sheet=()=>{const c=document.createElement('canvas');c.width=c.height=600;c.style.cssText=css;return c};
// Three restores its own scene. Until then, use the lightweight receiver
// with the same active costume, gesture and walking clock.
function backupReceiver(canvas,primary,role){
  let backup=null,replacement=null,lost=false;
  function suspend(event){
    event.preventDefault();lost=true;view.rest=0;
  }
  function resume(){
    lost=false;view.rest=0;
    backup?.dispose();backup=replacement=null;
  }
  const view={
    zoom:primary.zoom,
    get surface(){return lost&&replacement?replacement:canvas},
    draw(f,dt){
      if(!lost)return primary.draw(f,dt);
      if(!backup){replacement=sheet();backup=createRadio(replacement,role)}
      return backup.draw(f,dt);
    },
    dispose(){
      canvas.removeEventListener('webglcontextlost',suspend);
      canvas.removeEventListener('webglcontextrestored',resume);
      backup?.dispose();primary.dispose();backup=replacement=null;
    }
  };
  canvas.addEventListener('webglcontextlost',suspend);
  canvas.addEventListener('webglcontextrestored',resume);
  return view;
}
const hasDolls=typeof DOLLS!=='undefined'&&DOLLS;
export async function createSnowBody(base,{model,scheme,kit,loadImage,asset,host}){
  const activities=playtime({snowLife:true});
  let puzzle=null,dead=false,missingAtlas=false,requested=false;
  // The terminal does not use the humanoid activity atlas.
  function preparePuzzle(){
    if(requested)return;
    requested=true;
    loadImage(asset('costumes/puzzle.webp')).then(img=>{if(!dead)puzzle=img}).catch(()=>{missingAtlas=true});
  }
  const fx=createEffects(), layer=sheet(), ctx=layer.getContext('2d');
  const box=document.createElementNS(NS,'foreignObject');
  for (const [key,val] of Object.entries({x:L,y:T,width:600*Z,height:600*Z})) box.setAttribute(key,String(val));
  const root=document.createElement('div');root.style.cssText='position:relative;width:100%;height:100%;overflow:hidden;pointer-events:none';
  root.append(layer);box.append(root);
  const faces=await (await fetch(asset('faces.json'))).json();
  let live=null,painted=null,skin=null,stage=null,request=0,body,now=0,phase=0,last=-1,patEnd=-1,pressTime=-5,combo=0,bounce=-1;
  let discardGesture=false,advance=odometer();
  let brake=0,turnTo=0,plant=0,paintYaw=0,turningHome=false,prevStep=null,followUntil=-1;
  let mode='system',speed=0,parts={headX:300,headY:232,headR:150,top:70,eyeY:277};
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let requestedMotion='system',snowMode='normal',roam='free',appliedRoam='free';
  let advancing=false,autonomous='',dressing=false;
  let hits=[sphere(300,225,141),sphere(300,403,90),sphere(300,516,60)],extent=[-32,-197,288,256];
  const anchors={head:[128,-200],bubble:[128,-203],gaze:[128,-16],z:[252,-155]};
  const mount=async(id,first=false)=>{
    const role=model.characters.find(c=>c.id===id)||model.characters[0];
    const seq=++request;
    dressing=skin!==role.id;
    if(!dressing)return;
    if(!first)activities.cancel();
    let canvas=sheet();
    let newBody;
    try {
      if(role.type==='radio'){
        try{
          if(!window.WebGL2RenderingContext)throw Error('no gl');
          const {createTerminal}=await import('./terminal-player.js');
          if(dead || request!==seq)return;
          newBody=backupReceiver(canvas,createTerminal(canvas,role),role);
        }catch{
          canvas=sheet();newBody=createRadio(canvas,role);
        }
        newBody.receiver=true;
        newBody.rest=0;
        canvas.addEventListener('contextrestored',()=>{newBody.rest=0});
      }
      else if(role.type==='vrm'&&hasDolls){
        const {createDoll}=await import('./doll.js');
        newBody=await createDoll(canvas,asset(role.file).href,role);
      }else{
        preparePuzzle();
        newBody=await createSprite(canvas,asset,loadImage,role,faces);
      }
    }catch(err){if(seq!==request||dead)return;dressing=false;throw err}
    if(dead||seq!==request){newBody.dispose();return}
    dressing=false;
    // Keep the previous painted canvas until the replacement has a complete frame.
    // A fast second pick can supersede a renderer that has never been displayed.
    if(live && live!==painted)live.dispose();
    activities.select(role.type==='radio'?'':role.role,role.id);
    live=newBody;skin=role.id;stage=canvas;advance=odometer();prevStep=null;paintYaw=brake=turnTo=plant=0;turningHome=false;
    pressTime=-5;combo=0;patEnd=-1;bounce=-1;
    // The kit retains its pulse across changes of clothing. An old character's
    // wave must not alternate the incoming character's full-body reach poses.
    discardGesture=!first;
    if(!first){
      if(newBody.receiver&&body.layout?.().mode==='dance')body.do('stand');
      body.do('neutral');
    }
    fx.trigger(first?'hello':'swap');
  };
  await mount(scheme,true);
  const figure={
    drawsPose:true,particles:false,continuousPet:true,gestures,anchors,colors:{z:'#86b9ef'},
    get extent(){return extent},get hits(){return hits},get outline(){return extent},
    setScheme:id=>mount(id),
    dispose(){dead=true;activities.cancel();reduced?.removeEventListener?.('change',systemMotion);puzzle=null;++request;if(live!==painted)live?.dispose();painted?.dispose();box.remove()},
    poke(p){
      const x=(p.x-L)/Z,y=(p.y-T)/Z;
      // Match the click burst in snow-touch.ts even at a reduced drawing rate.
      const at=performance.now()/1000;
      combo=at-pressTime<.32?combo+1:1;pressTime=at;bounce=now;
      const crown=y<parts.headY+.08*parts.headR,face=y<parts.headY+parts.headR;
      host.sound('poke','touch');patEnd=-1;
      if(combo>=3){
        fx.trigger('combo',x,y);body.do(combo%2?'shake':'shiver');body.do(combo%2?'angry':'flustered');
      }else if(crown){
        patEnd=now+1.35;fx.trigger('pet',x,y);body.do('love');
      }else if(face){
        fx.trigger('poke',x,y);body.do(combo===2?'surprised':'wink');
      }else{
        fx.trigger('cheer',x,y);body.do('wave');
      }
      return {part:crown?'head':face?'cheek':'hand'};
    },
    draw(g,mask,f){
      if(box.parentNode!==g)g.appendChild(box);
      const travelDt=clamp(last<0?1/60:f.t-last,1/240,.25);
      const dt=Math.min(.12,travelDt);now=last=f.t;
      f.travelDt=travelDt;
      const walking=f.mode==='walk'||f.mode==='run',run=f.mode==='run';
      speed+=((walking?1:0)-speed)*(1-Math.exp(-dt*10));
      phase+=dt*Math.PI*2*(run?2.75:f.mode==='dance'?1.12:1.24)*Math.max(.4,speed);
      f.tilt=Number.isFinite(f.tilt)?clamp(f.tilt,-40,40):0;
      f.phase=phase;f.speed=speed;f.motion=mode;
      if(!walking){brake=turnTo=plant=0}
      f.intent=walking&&(brake>0||plant>0)?turnTo:0;
      advance(body,f,travelDt,walking?(host.bounds().S||1)*Z*(live.zoom||2.2):1,live.rigged);
      // The host's default step clock follows its stock gait. A clothed
      // figure plants a foot on each half-cycle of the measured distance.
      const nowStep=f.gait;
      if(live.rigged && walking && !document.hidden && prevStep?.weight>.01 &&
        nowStep.weight>.03 && !nowStep.settling && prevStep.direction===nowStep.direction &&
        Math.floor(prevStep.cycle*2)!==Math.floor(nowStep.cycle*2)){
        host.sound?.('step','move',run,Math.floor(nowStep.cycle*2));
      }
      prevStep=nowStep;
      const jumpAge=now-bounce;
      f.patK=clamp((patEnd-now)/1.35,0,1);
      f.jump=jumpAge<.52?Math.sin(Math.PI*jumpAge/.52)*32:0;
      f.squash=jumpAge<.82?Math.cos(jumpAge*16)*Math.exp(-jumpAge*3):0;
      if(discardGesture){
        if(f.gesture)f.gesture=null;
        else discardGesture=false;
      }
      f.puzzle=puzzle;
      f.activity=activities.step(f,body,dt,!!puzzle,turningHome,autonomous);
      if(f.mode==='dance'&&!live.receiver){
        const age=f.modeT;
        f.activity={kind:'dance',age,duration:3.2,amount:clamp(Math.min(age,3.2-age)/.22,0,1)};
      }
      const mood=f.activity?.acting;
      const pose=f.activity?.pose;
      if(mood&&f.activity.amount>.59){
        if(mood.wink)f.face='wink';
        else if(mood.rest)f.eyeClose=Math.max(f.eyeClose||0,.93);
        else if(mood.smile)f.face='happy';
      }
      if(pose){
        const k=f.activity.amount;
        f.look=[f.look[0]*(1-k)+(pose.look||0)*3*k*f.facing, f.look[1]*(1-k)+(pose.nod||0)*3.3*k];
        if(k>.53&&pose.smile)f.face='happy';
        if(pose.chew)f.talk=pose.chew*k;
      }
      // Keep a quiet receiver on the last settled frame. Ignore random
      // glances and blinks while it is parked. A touch, nearby cursor,
      // voice status, expression or travel wakes it on that same frame.
      const quiet=live.receiver && f.mode==='idle' && f.face==='neutral' &&
        !f.status && !f.gesture && !f.patK && !f.jump && !f.squash &&
        !f.gait.weight && !(f.talk>.001) && now>followUntil;
      if(!quiet){
        if(live.receiver)live.rest=0;
        parts=live.draw(f,dt)||parts;
      }else if(live.rest<.5){
        live.rest+=dt;
        const settled={...f,t:0,blink:0,eyeClose:0,look:[0,0],motion:'low',talk:0};
        parts=live.draw(settled,dt)||parts;
      }
      paintYaw=f.rotation||0;
      turningHome=live.rigged&&(Math.abs(paintYaw)>.008||Math.abs(f.bodyTurn||0)>.008);
      const surface=live.surface||stage;
      if(painted!==live||surface!==layer.previousSibling){
        if(surface!==stage)surface.style.cssText=css;
        if(painted)root.replaceChild(surface,layer.previousSibling);
        else root.insertBefore(surface,layer);
        if(painted!==live)painted?.dispose();
        painted=live;
      }
      const {headX:x=300,headY:y=224,headR:r=139,top=Math.max(15,y-r*1.13),eyeY=y+42}=parts;
      Object.assign(f,parts);
      ctx.clearRect(0,0,600,600);
      fx.draw(ctx,f,dt);
      const a=clamp(top,8,382),dx=clamp(x-300,-76,76);
      const height=565-a;
      // The kit clamps the root to the current extent after arrival.
      // A moving head must not pull the feet away from an edge. This
      // envelope stays constant while walking, dancing and lifting props.
      // Katya's asymmetrical veil swings as far as x=551 on a strong beat.
      const right=skin==='qkatya'?552:532;
      extent=live.rigged?[lx(68),ly(a),lx(right),256]:
        [lx(105+Math.min(0,dx)),ly(a),lx(495+Math.max(0,dx)),256];
      anchors.gaze=[lx(x),ly(eyeY)];anchors.bubble=[lx(x),ly(a-9)-f.low];anchors.head=[lx(x),ly(a-7)];
      hits=[sphere(x,y,r*.93),sphere(x,eyeY+16,r*.78),
        sphere(300+dx*.4,a+height*.66,99),sphere(300+dx*.22,a+height*.83,78),sphere(300,525,60)];
    }
  };
  const proxy={...host,sound(name,...args){
    if(name!=='step'||!live.rigged)host.sound?.(name,...args);
  },emit(kind,d){
    // Only modes entered inside the kit's physics tick are autonomous.
    // A walk requested by the user can have the same mode and no ID.
    if(kind==='mode')autonomous=advancing&&['walk','run','sit','sleep','look'].includes(d.mode)?d.mode:'';
    if(kind==='touch'){
      if(d.kind!=='poke'){pressTime=-5;combo=0;}
      if(d.kind==='pet'){
        if(!d.asleep)patEnd=now+1.35;
        fx.trigger('pet');
      }else if(d.kind!=='poke'){
        if(d.kind==='grab')patEnd=-1;
        fx.trigger(d.kind);
      }
    }
    host.emit(kind,d);
  }};
  // The host takes care of bounds and inertia. Match target speed to the
  // character's on-screen stride so small pets do not have to sprint in place.
  function travelSpeed({run,elapsed,remaining}){
    const unit=(host.bounds().S||.42)*Z*(live.zoom||2.2);
    const cruise=run?Math.min(250,171*unit):Math.min(78,67*unit);
    const u=clamp(elapsed/(run?.32:.25),0,1);
    return Math.min(cruise,remaining*(run?3.9:3)+(run?16:12))*u*u*(3-2*u);
  }
  body=kit.createBody(proxy,{figure,travelSpeed,css:'.kit .shadow{fill:#344f72;fill-opacity:.19}'});
  // A background window can receive one 100–120 ms step. Integrating the
  // kit's spring at that rate amplifies tilt at every step. Advance the same
  // amount of time in short increments and paint just once on the last one.
  const tick=body.step.bind(body);
  const set=body.set,cue=body.cue,act=body.do,walk=body.walk;
  let still=false;
  body.step=(delta,draw=true)=>{
    const dt=Number.isFinite(delta)?clamp(delta,0,.25):0;
    const n=Math.max(1,Math.ceil(dt*30-1e-7));
    for(let i=0;i<n;i++){
      // A frame can include multiple non-painting host calls. Make sure a
      // reversal shows at least one planted pose, even at 4–5 fps. Hidden
      // views must not freeze indefinitely while waiting to be painted.
      const turning=(brake>0||plant>0)&&!still;
      // A new walk target used to apply the old velocity with the new
      // sign. Pause travel for the plant and pivot. The integration clock,
      // gaze, pointer handling and the host's own still flag stay live.
      if(turning)set({still:true});
      advancing=true;
      try{tick(dt/n,draw&&i===n-1)}
      finally{advancing=false;if(turning)set({still})}
      brake=Math.max(0,brake-dt/n);
      plant=draw&&i===n-1?0:Math.max(0,plant-dt/n);
    }
  };
  // Both menu words and explicit destinations may replace a live walk.
  // Read the resolved target after acceptance, including stage bounds.
  function steer(destination){
    if(!live.rigged)return;
    const x=body.travelTarget?.().x??destination;
    const dx=x-body.toStage(128,256).x;
    if(!(Math.abs(dx)>=2))return;
    const d=Math.sign(dx);
    const flip=prevStep&&d!==prevStep.direction;
    turnTo=d;
    // A short host hold can unload both shoes while the face is still
    // looking the other way. Wait until it crosses the front, even when
    // the pause ends on a slow frame and the previous step weighs little.
    const untilFront=Math.max(0,-paintYaw*d)/REVERSAL_RATE;
    const footHold=flip&&prevStep.weight>.13?.152:prevStep?.weight>.12?0:.001;
    brake=Math.max(footHold,untilFront);
    plant=brake>.01?.25:0;
    patEnd=-1;bounce=-1;
  }
  body.walk=(x,run,id)=>{
    if(!walk(x,run,id))return false;
    autonomous='';activities.cancel();
    steer(x);
    return true;
  };
  const pointer=body.pointer;
  if(pointer)body.pointer=(type,p)=>{
    if(live.receiver)followUntil=type==='leave'?-1:now+.65;
    return pointer(type,p);
  };
  function standForAction(){
    if(!act('stand'))return false;
    discardGesture=true;patEnd=-1;bounce=-1;
    return true;
  }
  body.snowFeed=(food,onDone)=>{
    if(dead||dressing||live.receiver)return false;
    const view=body.layout();
    if(view.pressing||!['idle','look','walk','run'].includes(view.mode))return false;
    return activities.feed(food,onDone,standForAction);
  };
  body.do=word=>{
    if(live.receiver&&word==='dance')return false;
    if(Object.hasOwn(programs,word)||['cube','stretch','swingDance','habitOne','habitTwo','habitThree','habitFour'].includes(word)){
      if(live.receiver || word==='cube' && missingAtlas)return false;
      // A new explicit menu pick supersedes the prior touch, even
      // within its short bounce. Later touches still cancel normally.
      return standForAction()&&activities.command(word==='swingDance'?'dance':word);
    }
    const ok=act(word);
    if(ok&&(word==='walk'||word==='run'))steer();
    if(ok){
      if(autonomous===word)autonomous='';
      activities.cancel(!['walk','run','stand','dance','sleep','sit'].includes(word));
    }
    if(ok && gestures.includes(word))discardGesture=false;
    return ok;
  };
  // Keep the user's latest roaming preference separate from the temporary
  // limit. Reapplying a setting must not restart the kit's decision timer.
  function systemMotion(){
    mode=requestedMotion==='system'&&reduced?.matches?'low':requestedMotion;
    const next=effectiveRoam(roam,snowMode,mode==='low');
    if(next===appliedRoam)return;
    const stop=next==='off'||next==='calm'&&autonomous==='run';
    if(stop&&autonomous)act('stand');
    set({roam:next});appliedRoam=next;
  }
  reduced?.addEventListener?.('change',systemMotion);systemMotion();
  body.set=s=>{
    if(typeof s.still==='boolean')still=s.still;
    activities.set(s);
    if(s.motion)requestedMotion=s.motion;
    if(['normal','office','game'].includes(s.snowMode))snowMode=s.snowMode;
    if(['free','calm','off'].includes(s.roam))roam=s.roam;
    if(s.motion||s.snowMode||s.roam)systemMotion();
    set(s.roam?{...s,roam:undefined}:s);
  };
  body.cue=k=>{if(k==='cheer'||k==='perk')fx.trigger('cheer');if(k==='bounce')bounce=now;cue(k)};
  return body;
}
