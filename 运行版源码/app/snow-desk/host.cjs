'use strict';
// The transparent BrowserWindow covers one monitor. The actor lives in local
// CSS pixels inside that window. Only a deliberate "remember" writes to disk.
const fs=require('node:fs');
const {join,dirname}=require('node:path');
const fraction=v=>Number.isFinite(v)&&v>=0&&v<=1;
function point(p,id){
  if(!p||!fraction(p.x)||!(p.y==null||fraction(p.y))||!Number.isSafeInteger(id))return null;
  return {display:id,x:p.x,...(p.y==null?{}:{y:p.y}),facing:p.facing===-1?-1:1};
}
function storage(file){
  return {
    read(){
      try{
        if(fs.statSync(file).size>512)return null;
        const data=JSON.parse(fs.readFileSync(file,'utf8'));
        return data?.version===1?point(data,data.display):null;
      }catch{return null}
    },
    write(value){
      // Small, infrequent user-initiated commit. Keep the old point intact
      // on a full or read-only volume, including when rename fails.
      const temp=file+'.'+process.pid+'.tmp';
      try{
        fs.mkdirSync(dirname(file),{recursive:true});
        fs.writeFileSync(temp,JSON.stringify({version:1,...value})+'\n',{mode:0o600});
        fs.renameSync(temp,file);
        return true;
      }catch{
        try{fs.unlinkSync(temp)}catch{}
        return false;
      }
    }
  };
}

function session({screen,display,cover,win,store}){
  let saved=store.read(),target=null,before=null,revision=0,held=false,geometry='';
  const signature=(d,b)=>[d.id,b.width,b.height,d.scaleFactor,d.rotation,d.workArea?.width,d.workArea?.height].join('/');
  // target is kept even if that monitor is disconnected. Native place()
  // immediately moves the window to the primary. Reconnecting restores the
  // unsaved session position unless the user has deliberately moved it since.
  function route(next,recover=false){
    const dest=screen.getAllDisplays().find(d=>d.id===next.display)||screen.getPrimaryDisplay();
    if(!dest)return null;
    const moved=display().id!==dest.id;
    const rect=moved?cover(dest):win.getBounds();
    if(!(rect?.width>1&&rect.height>1))return null;
    target=next;geometry=signature(dest,rect);
    return {...status(),revision:++revision,point:next,moved,recover,w:rect.width,h:rect.height};
  }
  const status=()=>({remembered:!!saved,away:!!before,revision});
  return {
    get active(){return !!target&&!held},
    tracks(id){return target?.display===id||display()?.id===id},
    restore(){
      if(!target||held)return null;
      const d=display();
      // Inserting an unrelated monitor or waking the PC must never stop
      // an in-progress animation on an otherwise unchanged display.
      if(geometry===signature(d,win.getBounds())&&
         (target.display===d.id||!screen.getAllDisplays().some(next=>next.id===target.display)))return null;
      return route(target,true);
    },
    command(action,value,pending=false){
      if(action==='leave'){target=before=null;held=false;revision++;return status()}
      const current=display().id,here=point(value,current);
      if(action==='boot'){
        held=false;before=null;
        if(saved)return route(saved,true);
        target=here||point({x:.7,facing:-1},current);
        geometry=signature(display(),win.getBounds());revision++;
        return status();
      }
      if(!target)return null;
      if(action==='grab'){
        held=true;before=null;revision++;
        return status();
      }
      if(action==='track'){
        // Never replace a disconnected screen with the fallback screen just
        // because an automatic bound change or idle animation moved the body.
        if(here&&!held&&!pending&&target.display===current&&value.revision===revision)target=here;
        return null;
      }
      if(!here)return null;
      if(action==='drop'){
        held=false;target=here;before=null;geometry=signature(display(),win.getBounds());revision++;
        return status();
      }
      if(held)return null;
      if(action==='remember'){
        if(!store.write(here))return null;
        target=saved=here;before=null;revision++;
        return status();
      }
      if(action==='avoid'){
        before??=target.display===current?here:target;
        // Reduced motion uses place(), which emits no subsequent walk
        // event. Remember its intended endpoint in this session only.
        target=fraction(value.aside)?{...here,x:value.aside}:here;revision++;
        return status();
      }
      if(action==='primary'||action==='home'){
        const dest=action==='primary'?screen.getPrimaryDisplay().id:current;
        const fallback=point({x:.7,facing:-1},dest);
        const reply=route(action==='primary'?fallback:saved||before||fallback);
        if(!reply)return null;
        before=null;reply.away=false;
        return reply;
      }
      return null;
    }
  };
}

function attach({app,screen,display,cover,win,ipcMain,fromPet,powerMonitor,store}){
  const file=store?null:join(dirname(app.getPath('userData')),'snow-desk','home.json');
  const state=session({screen,display,cover,win,store:store||storage(file)});
  const subscriptions=[];
  let closed=false,timer=null;
  function listen(emitter,name,fn){
    if(!emitter)return;
    emitter.on(name,fn);subscriptions.push(()=>emitter.removeListener(name,fn));
  }
  const alive=()=>!closed&&!win.isDestroyed()&&!win.webContents.isDestroyed();
  function layout(){
    if(!alive()||!state.active)return;
    // Debounce the OS burst (display-removed, scale factor, work area)
    // after the existing host has processed WM_DPICHANGED and the taskbar.
    clearTimeout(timer);
    timer=setTimeout(()=>{
      timer=null;
      if(!alive())return;
      try{
        const packet=state.restore();
        if(packet)win.webContents.send('snow:desk-layout',packet);
      }catch{/* The next native display event will retry a disappearing output. */}
    },150);
    timer.unref?.();
  }
  listen(screen,'display-added',layout);
  listen(screen,'display-removed',layout);
  listen(screen,'display-metrics-changed',(_e,d,fields)=>{
    if(!state.active||!state.tracks(d.id))return;
    if(!Array.isArray(fields)||fields.some(k=>['bounds','workArea','scaleFactor','rotation'].includes(k)))layout();
  });
  listen(powerMonitor,'resume',layout);
  listen(powerMonitor,'unlock-screen',layout);
  const route='snow:desk-command';
  ipcMain.handle(route,(event,action,value)=>{
    if(!alive()||!fromPet(event)||event.senderFrame!==win.webContents.mainFrame)return null;
    try{return state.command(action,value,!!timer)}catch{return null}
  });
  win.once('closed',()=>{
    closed=true;
    clearTimeout(timer);ipcMain.removeHandler(route);
    for(const off of subscriptions)off();
  });
}
module.exports={attach,session,storage};
