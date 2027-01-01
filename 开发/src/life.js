import {variants} from './hobbies.js';
import {commonWords} from './commons.js';

// Each row belongs to one costume. The five digits point to existing
// personal clips for morning, lunch, afternoon, evening and late night.
// A second clip is optional: finish one task before taking up another.
const routines={
  rclorina:['12342',{1:3}],cclorina2:['23413',{2:4}],cclorina3:['12431',{1:2}],cclorina4:['41234',{4:2}],
  rvidya:['13241',{1:4}],cvidya2:['31242',{3:4}],cvidya3:['23413',{2:1}],rnita:['21432',{1:4}],
  rharu:['14321',{1:2}],rlongyan:['34123',{3:4}],cfritia3:['12341',{2:3}],
  qlyfe:    ['13241',{1:2,4:'target'}],             // 兵人列队、比奥丁之眼
  qfenny:   ['11314',{1:2,4:3}],                    // 补妆、自拍；精华、滚轮
  qchenxing:['42111',{1:'warmCup',4:'report'}],    // 晚上翻书、捧热杯
  qkatya:   ['32412',{1:'musicPlayer',4:'target'}],
  qmarian:  ['14231',{1:4,2:'target'}],
  qacacia:  ['23142',{1:'tableGame',2:4}],
  qmia:     ['34312',{3:'routePlan',1:2}],
  qyao:     ['11342',{1:3}],                        // 看钟、抱枕打盹
  qtess:    ['24133',{2:1,4:3}],
  qsiris:   ['12413',{1:3}],                        // 记下声音、备份记忆
  qeatchel: ['31413',{1:2}],                        // 午晚餐先烤、再吃
  qenya:    ['24131',{1:3}],
  cfenny:   ['32134',{3:1,1:2}],
  cchen:    ['42311',{2:1,4:'target'}],
  ckatya:   ['21341',{1:'report',3:'comms'}],
  cfritia:  ['12342',{1:2,3:'report'}],
  ccherno:  ['43121',{1:2,3:'shareSnack'}],
  cmauxir:  ['32144',{1:2,4:'report'}],
  cbubu:    ['41231',{4:2,1:3}],
  cnita:    ['34124',{3:'report',1:4}],
  cmarian:  ['32141',{3:1,4:2}],
  cyao:     ['12343',{1:2,3:4}],
  ctess:    ['12314',{1:2,3:'shareSnack'}],
  cyao2:    ['34211',{1:3,3:4}],
  cacacia:  ['32114',{3:1}],
  cacacia2: ['13422',{1:'cube',3:'report'}],
  clyfe2:   ['13244',{1:2,4:'musicPlayer'}],
  cmarian2: ['42314',{4:2}],
  cenya:    ['14233',{1:2,3:4}],
  cfenny2:  ['12344',{1:2,3:4}],
  cacacia3: ['41234',{3:4,1:2}],
  cfritia2: ['13431',{1:4,3:2}]
};
const work=['stretch','warmCup','report','routePlan','phone','bandage','medal','comms','photoAlbum','tableGame','musicPlayer'];
const quiet=['warmCup','report','bandage','medal','phone','photoAlbum'];
const periods=[
  ['stretch','routePlan','comms','supply'],
  ['shareSnack','warmCup','phone'],
  ['stretch','report','sample','beacon','target'],
  ['musicPlayer','tableGame','photoAlbum','cube'],
  ['warmCup','snowGlobe','phone','medal']
];
// One small signature per skin. Keep the feet planted and avoid large
// vehicles, stage scenery, flashes and props launched above the head.
const calmSlot={
  rclorina:2,cclorina2:3,cclorina3:1,cclorina4:2,rvidya:2,cvidya2:3,cvidya3:1,rnita:2,rharu:2,rlongyan:3,cfritia3:2,
  qlyfe:1,qfenny:4,qchenxing:1,qkatya:2,qmarian:1,qacacia:2,
  qmia:2,qyao:2,qtess:3,qsiris:3,qeatchel:4,qenya:3,
  cfenny:4,cchen:4,ckatya:3,cfritia:2,ccherno:1,cmauxir:4,cbubu:2,cnita:4,
  cmarian:1,cyao:2,ctess:4,cyao2:4,cacacia:1,cacacia2:3,clyfe2:3,
  cmarian2:2,cenya:3,cfenny2:4,cacacia3:4,cfritia2:1
};
const word=n=>typeof n==='number'?variants[n-1]:n;
function period(){
  const h=new Date().getHours();
  return h<6||h>=23?4:h<11?0:h<14?1:h<18?2:3;
}
export function effectiveRoam(roam,mode,low){
  if(low||mode==='game')return 'off';
  return mode==='office'&&roam==='free'?'calm':roam;
}
function choose(pool,weights){
  const total=weights.reduce((a,b)=>a+b,0);
  let r=Math.random()*total;
  for(let i=0;i<pool.length;i++)if((r-=weights[i])<0)return pool[i];
  return pool.at(-1);
}

// Two bags, drawn without replacement. A choice consumes a slot only
// when it finishes. Time of day changes the odds, never the opening clip.
// The clock is sampled at a draw or hand-off, never on a timer.
export function createLife(){
  let routine,small,last,streak,pending,signatures,shared;
  function reset(id){
    if(id!==undefined){
      routine=routines[id];small=word(calmSlot[id]);last='';streak=0;
    }
    pending=null;signatures=[];shared=[];
  }
  reset('');
  function pick(t,mode,enabled,available){
    const part=enabled?period():-1;
    const business=mode==='office',game=mode==='game';
    if(!signatures.length)signatures=game?(small?[small]:[]):[...variants];
    if(!shared.length||!available&&shared.length===1&&shared[0]==='cube')
      shared=[...(game?quiet:business?work:commonWords)];
    const personal=signatures.filter(k=>k!==last);
    const common=shared.filter(k=>(k!=='cube'||available)&&k!==last);
    const follow=pending;pending=null;
    if(follow&&t<follow.until&&part===follow.part&&
        (personal.includes(follow.kind)||common.includes(follow.kind))){
      return {kind:follow.kind,second:true};
    }
    const wasPersonal=variants.includes(last);
    const odds=game?.31:business?.42:.5;
    const selectPersonal=personal.length>0&&(!common.length||
      (streak>=2?!wasPersonal:Math.random()<odds));
    if(selectPersonal){
      const focus=enabled&&routine?word(+routine[0][part]):null;
      return {kind:choose(personal,personal.map(k=>k===focus?3.6:1))};
    }
    const weights=common.map(k=>(enabled&&periods[part].includes(k)?2.6:1)*(business&&k==='stretch'?3:1));
    return {kind:choose(common,weights)};
  }
  function finish(a,t,mode,enabled){
    const key=a.kind,personal=variants.includes(key);
    streak=last&&personal===variants.includes(last)?streak+1:1;
    last=key;
    signatures=signatures.filter(k=>k!==key);
    shared=shared.filter(k=>k!==key);
    if(!enabled||!personal||a.second||mode==='game'||!routine)return false;
    const next=word(routine[1][variants.indexOf(key)+1]);
    const nextPersonal=variants.includes(next),bag=nextPersonal?signatures:shared;
    if(!next||next===key||streak>=2&&nextPersonal||bag.length&&!bag.includes(next)||
        mode==='office'&&!nextPersonal&&!work.includes(next))return false;
    const part=period(),focus=word(+routine[0][part]);
    if(Math.random()>=(key===focus?.26:.13))return false;
    pending={kind:next,until:t+34,part};
    return true;
  }
  return {reset,pick,finish,forget(){pending=null},get pending(){return !!pending}};
}
