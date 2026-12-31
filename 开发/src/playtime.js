import {commonWords,programs} from './commons.js';
import {acting} from './acting.js';
import {habitsFor,variants} from './hobbies.js';
import {createLife} from './life.js';
import {feeding} from './feeding.js';
// Visible idle time only. A hidden or interrupted pet never banks an action.
export const releaseDuration=.42;
const lengths={cube:10,dance:6.4,stretch:4.6};
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
export function playtime({snowLife=true}={}){
  let wait=14+Math.random()*8,previous=0,current=null,queued=null,hold=0,loading=0;
  let role='',choices=[],opening=true;
  const state={snowLife,snowMode:'normal'},life=createLife();
  const entry=()=>state.snowMode==='game'?40+Math.random()*22:10+Math.random()*6;
  const cancel=(touch=false)=>{
    if(current||queued)wait=state.snowMode==='game'?entry():16+Math.random()*12;
    if(touch&&current?.auto&&state.snowLife&&!current.release&&current.age>.68*current.duration){
      // A late pat can acknowledge the first task. Never eat meat still
      // on the grill, or repeat an already completed follow-up.
      if(life.finish(current,previous,state.snowMode,state.snowLife))wait=8+Math.random()*5;
    }else if(!touch)life.forget();
    if(touch&&life.pending)wait=Math.max(wait,7);
    current=null;queued=null;hold=0;loading=0;
  };
  function select(key,id){
    cancel();
    // Even two outfits of one person can have entirely different clips.
    // Never retain a prop, pending hand-off or timer from an old skin.
    wait=entry();life.reset(id||'');opening=true;
    role=key;choices=habitsFor(key,id);
  }
  function enqueue(order){
    life.forget();opening=false;
    if(current){
      if(current.kind===order.kind&&!current.release&&order.kind!=='feed'){
        current.auto=false;
        return true;
      }
      current.release??={remaining:releaseDuration,base:current.amount,weight:1};
    }
    queued=order;loading=0;
    return true;
  }
  function command(kind){
    if(!choices.length||!commonWords.includes(kind)&&!choices[variants.indexOf(kind)])return false;
    return enqueue({kind});
  }
  function feed(food,onDone,start){
    if(!choices.length||document.hidden||blocked())return false;
    const item=feeding(role,food);
    if(!item||start&&!start())return false;
    return enqueue({kind:'feed',item,onDone:typeof onDone==='function'?onDone:null});
  }
  function blocked(){
    return state.dialogOpen||state.listening||state.thinking||state.still||state.optionCount>0||state.status;
  }
  function set(s){
    const mode=state.snowMode,enabled=state.snowLife;
    Object.assign(state,s);
    if(typeof s.snowLife!=='boolean')state.snowLife=enabled;
    if(!['normal','office','game'].includes(s.snowMode))state.snowMode=mode;
    if(mode!==state.snowMode||enabled!==state.snowLife){
      life.reset();
      if(current?.auto)current=null;
      wait=entry();hold=0;
    }
  }
  function reserve(body,dt){
    hold-=dt;
    if(hold<=0){body?.set({hold:.98});hold=.24}
  }
  function step(f,body,dt,available,turningHome=false,automatic=''){
    if(!choices.length)return null;
    const gap=f.t-previous;previous=f.t;
    // The host advances a displayed frame in substeps, up to 250 ms
    // total. The physics clamp must not slow the activity or its hold.
    // Do not consume time banked while the page was hidden.
    if(gap>0&&gap<=.25001)dt=gap;
    // Free roaming may spend almost all its time on long walks. Count
    // that visible time towards the next draw, but let the kit arrive
    // and turn to face us naturally. User orders never count as roaming.
    if(automatic&&f.mode===automatic&&!current&&!queued&&gap<=.7&&
      !document.hidden&&f.motion!=='low'&&!f.gesture&&!f.status&&!blocked()&&
      !(f.patK>.01||f.jump>.05||f.talk>.01)){
      wait=Math.max(0,wait-dt);
      return null;
    }
    if(current?.auto&&queued&&f.motion==='low')current=null;
    const interrupt=(gap>.7&&!queued)||document.hidden||f.mode!=='idle'||f.gesture||
      f.patK>.01||f.jump>.05||f.sit>.06||f.talk>.01||f.drowse>.35||
      f.status||blocked();
    if(interrupt||current?.auto&&f.motion==='low'){
      const short=gap<=.7&&!document.hidden&&f.motion!=='low'&&!blocked()&&f.mode==='idle'&&!f.status;
      cancel(short);wait=Math.max(['walk','run','look','sit'].includes(f.mode)?.3:3,wait);return null;
    }
    // A menu request can stop a run mid-stride. Let the head and chest
    // settle through the usual side poses before reaching for a prop.
    // Keep the request interruptible and start its clock only when visible.
    if(turningHome&&!current){
      if(queued||f.motion!=='low'&&wait<=3)reserve(body,gap>0?gap:dt);
      return null;
    }
    if(current?.release){
      // Return the old item before reaching for a new one. A rapid series
      // of menu clicks keeps only the most recent request.
      const r=current.release;r.remaining-=dt;
      r.weight=smooth(r.remaining/releaseDuration);
      current.amount=r.base*r.weight;
      if(r.remaining>0)return current;
      current=null;
    }
    if(!current){
      if(!queued){
        if(f.motion==='low'){life.forget();return null}
        // Give a new outfit its first performance. After it, leave the
        // middle of every interval free and protect just the hand-off.
        if(opening||wait<=3||life.pending&&wait<4)reserve(body,gap>0?gap:dt);
        if(f.modeT<.8)return null;
        wait-=dt;
        if(wait>0)return null;
      }
      const order=queued||life.pick(f.t,state.snowMode,state.snowLife,available);
      const {kind}=order;
      if(kind==='cube'&&!available){if((loading+=dt)>3)cancel();return null}
      const item=order.item||choices[variants.indexOf(kind)];
      const routine=Object.hasOwn(programs,kind)?programs[kind]:null;
      current={...order,duration:item?.duration||routine?.duration||lengths[kind],age:0,amount:0,item,routine,auto:!queued};
      opening=false;queued=null;
    }
    const a=current;
    a.age+=dt;
    if(a.age>=a.duration){
      cancel();
      const game=state.snowMode==='game';
      wait=game?65+Math.random()*35:18+Math.random()*15;
      if(a.auto&&life.finish(a,f.t,state.snowMode,state.snowLife))wait=1.8+Math.random()*1.9;
      if(a.kind==='feed')a.onDone?.(a.item.line);
      return null;
    }
    // Leave enough room for the next paint, including a short series
    // of skipped draws up to the 700 ms interruption boundary above.
    reserve(body,gap>0?gap:dt);
    const ease=a.kind==='stretch'?.93:a.kind==='dance'?.52:.77;
    a.amount=smooth(a.age/ease)*smooth((a.duration-a.age)/ease);
    if(a.item)a.pose=a.item.pose(a.age,a.amount);
    else {
      a.acting=acting(role,a.kind,a.age,a.duration);
      if(a.routine)a.pose=a.routine.pose(a.age,a.amount,role);
    }
    return a;
  }
  return {command,feed,cancel,select,step,set};
}
