// Local desktop commands. Only the actor is moved. The transparent host
// continues to cover the work area and owns all monitor and DPI conversions.
const snowPlace={active:false,remembered:false,away:false,held:false,revision:0,
  last:'',serial:0,request:0,walking:null,waiting:null};
function snowDeskState(){return {remembered:snowPlace.remembered,away:snowPlace.away}}
function snowDeskAvailable(){
  return !!(snowPlace.active&&host?.snowDesk&&skin.figure==='snowbreak'&&body?.pack==='snowbreak');
}
function snowDeskPoint(l=at()){
  if(!Number.isFinite(l?.x)||innerWidth<2||innerHeight<2)return null;
  return {x:clamp(l.x/innerWidth,0,1),facing:l.facing===-1?-1:1,revision:snowPlace.revision,
    ...(Number.isFinite(l.y)?{y:clamp(l.y/Math.max(1,bounds().floorY),0,1)}:{})};
}
function snowDeskAccept(packet){
  if(!packet||!Number.isSafeInteger(packet.revision)||packet.revision<snowPlace.revision)return false;
  snowPlace.revision=packet.revision;
  snowPlace.remembered=packet.remembered===true;
  snowPlace.away=packet.away===true;
  return true;
}
async function snowDeskBoot(next,signal){
  if(!host?.snowDesk)return;
  if(next.figure!=='snowbreak'){
    if(snowPlace.active){
      Object.assign(snowPlace,{active:false,held:false,away:false,waiting:null,walking:null});
      ++snowPlace.serial;
      host.snowDesk('leave').catch(()=>{});
    }
    return;
  }
  try{
    const start=await host.snowDesk('boot',{x:clamp((firstX??innerWidth*.7)/Math.max(1,innerWidth),0,1)});
    if(signal.aborted||!snowDeskAccept(start))return;
    snowPlace.active=true;
    if(!start.point)return;
    if(start.moved)await settleSize(start);
    if(signal.aborted||start.revision!==snowPlace.revision)return;
    firstX=innerWidth*start.point.x;
    firstY=Number.isFinite(start.point.y)?bounds().floorY*start.point.y:null;
  }catch{/* Leave native rememberPosition and the default placement available. */}
}
function snowDeskTrack(l=at()){
  if(!snowDeskAvailable()||snowPlace.held||snowPlace.waiting||snowPlace.request||
     !l||l.busy||l.pressing||l.mode==='walk'||l.mode==='run')return;
  const p=snowDeskPoint(l);
  if(!p)return;
  const key=[Math.round(p.x*innerWidth),p.y,p.facing,p.revision].join('/');
  if(key===snowPlace.last)return;
  snowPlace.last=key;
  host.snowDesk('track',p).catch(()=>{});
}
function snowDeskEvent(kind,d){
  if(!snowDeskAvailable())return;
  if((kind==='interrupted'||kind==='arrived')&&d.walkId===snowPlace.walking){
    snowPlace.walking=null;
  }
  if(kind!=='mode')return;
  if(d.mode==='drag'){
    // A real drag supersedes a delayed hot-plug or return.
    ++snowPlace.serial;
    Object.assign(snowPlace,{held:true,away:false,waiting:null,walking:null});
    host.snowDesk('grab').then(snowDeskAccept,()=>{});
    return;
  }
  if(['drag','air','crouch'].includes(d.mode))return;
  if(snowPlace.held){
    snowPlace.held=false;
    host.snowDesk('drop',snowDeskPoint()).then(snowDeskAccept,()=>{});
    return;
  }
  if(snowPlace.waiting){
    const packet=snowPlace.waiting;
    snowPlace.waiting=null;
    void snowDeskRecover(packet);
    return;
  }
  snowDeskTrack();
}
function snowDeskPlace(p){
  const x=p.x*innerWidth,y=Number.isFinite(p.y)?p.y*bounds().floorY:undefined;
  if(snowPlace.walking)body.stopWalk(snowPlace.walking);
  snowPlace.walking=null;
  // place() resets the kit's walk target and clamps the feet to its
  // current footprint, including the much wider terminal costumes.
  body.place(x,p.facing,y);
  holdRoam(5);
  smoothFor(230);
}
async function snowDeskRecover(packet){
  if(!snowDeskAvailable()||!packet?.point||snowPlace.held||!snowDeskAccept(packet))return;
  const owner=body,serial=++snowPlace.serial;
  try{
    await settleSize(packet);
    if(owner!==body||serial!==snowPlace.serial||!snowDeskAvailable()||snowPlace.held)return;
    if(at()?.busy||at()?.pressing||pressing||shifting||walkTargets.size){
      snowPlace.waiting=packet;return;
    }
    if(!menu.hidden)closeMenu();
    snowDeskPlace(packet.point);
  }catch{/* A renderer can be disposed while its monitor changes. */}
}
host?.onSnowLayout?.(p=>void snowDeskRecover(p));
function snowDeskAside(l){
  const edge=Math.min(innerWidth/2,Math.ceil(l.box.w*.54)+9);
  const left=l.x-edge,right=innerWidth-edge-l.x;
  const stride=Math.max(115,Math.min(330,l.box.w*1.46+28));
  const towardLeft=l.x<innerWidth/2;
  // Move toward the nearer edge if that clears the previous footprint.
  // A pet already at an edge must be able to make room in the other direction.
  const direction=(towardLeft?left:right)>=stride?(towardLeft?-1:1):(left>right?-1:1);
  return clamp(l.x+direction*stride,edge,innerWidth-edge);
}
async function snowDeskCommand(action){
  if(!['avoid','home','remember','primary'].includes(action)||!snowDeskAvailable()||
     snowPlace.request||snowPlace.held||shifting||pressing||walkTargets.size)return false;
  const l=at(),owner=body,scheme=skin.scheme,here=snowDeskPoint(l);
  if(!here||l.busy||l.pressing||!l.box?.w)return false;
  const aside=action==='avoid'?snowDeskAside(l):null;
  if(aside!==null&&Math.abs(aside-l.x)<8)return false;
  const seq=snowPlace.request=++snowPlace.serial;
  snowPlace.waiting=null;
  try{
    if(aside!==null)here.aside=aside/innerWidth;
    const reply=await host.snowDesk(action,here);
    if(!snowDeskAccept(reply))return false;
    if(reply.moved)await settleSize(reply);
    if(seq!==snowPlace.serial||body!==owner||skin.scheme!==scheme||!snowDeskAvailable()||
        at()?.busy||at()?.pressing||pressing||shifting||walkTargets.size)return false;
    if(action==='remember'){
      holdRoam(4);
      return true;
    }
    const p=aside===null?reply.point:{...here,x:aside/innerWidth};
    if(!p)return false;
    const target=p.x*innerWidth,dist=Math.abs(target-at().x);
    const run=!reply.moved&&action!=='primary'&&!lowMotion()&&dist>6&&dist<=410;
    if(run){
      const walk='snow-desk-'+seq;
      if(body.walk(target,true,walk)===false)return false;
      snowPlace.walking=walk;
    }else{
      if(['walk','run'].includes(at().mode))body.do('stand');
      snowDeskPlace(p);
    }
    holdRoam(action==='avoid'?90:10);
    return true;
  }catch{return false}
  finally{if(snowPlace.request===seq)snowPlace.request=0}
}
