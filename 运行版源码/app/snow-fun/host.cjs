'use strict';
const fs=require('node:fs');
const {join,dirname}=require('node:path');
const {stateDir,read,clean,events,reaction}=require('./settings.cjs');
const watchFiles=require('./files.cjs').watch;
const encounter=require('./upstream/window-encounter.cjs');

module.exports=function attach({win,app,screen,ipcMain,fromPet,foreground,fullscreen,hwndOf,powerMonitor,native=require('./windows.cjs'),pack}){
  const dir=stateDir(dirname(app.getPath('userData')));
  const file=join(dir,'settings.json'),trial=join(dir,'preview.json');
  const routineFile=join(dir,'routine.json');
  let mode='normal', life=true, breaks=false, routineTimer;
  function loadRoutine(){
    const v=read(routineFile);
    mode=['office','game'].includes(v?.mode)?v.mode:'normal';
    life=v?.life!==false;breaks=v?.breaks===true;
  }
  function tellRoutine(){send({type:'routine',mode,life,breaks})}
  function reloadRoutine(){
    if(shutting)return;
    const prev=mode;
    loadRoutine();tellRoutine();
    if((prev==='game')!==(mode==='game'))configure();
  }
  loadRoutine();
  const root=pack||join(dirname(process.execPath),'..','形象包','snowbreak');
  const roles=new Map((readRoster()||[]).map(r=>[r.id,r.role]));
  function readRoster(){try{return JSON.parse(fs.readFileSync(join(root,'roster.json'),'utf8')).characters;}catch{return [];}}
  let settings=clean(read(file)),check=encounter(),pose=null,seen=0,paused=false,shutting=false;
  let lower=false,stopWatch,stopQQ,watcher,timer,previewTimer,nativeAPI,lastTrial=Date.now(),next=0;
  const cooldown=new Map(),unsub=[];
  const own=process.platform==='win32'?hwndOf(win):0n;
  try{nativeAPI=native(win,screen,own,foreground);}catch{}
  function listen(emitter,channel,fn){emitter.on(channel,fn);unsub.push(()=>emitter.removeListener(channel,fn));}
  function message(channel,fn){
    listen(ipcMain,'snow:'+channel,(e,...args)=>{if(!shutting && fromPet(e))fn(...args);});
  }
  function send(payload){
    if(!shutting && !win.isDestroyed() && !win.webContents.isDestroyed())win.webContents.send('snow:fun',payload);
  }
  function lowerRate(value){
    if(lower===value)return;
    lower=value;
    send({type:'rate',lite:lower});
  }
  function suspended(){
    if(shutting || paused || win.isDestroyed() || !win.isVisible())return true;
    try{return !!(settings.quietFullscreen && foreground && fullscreen?.(foreground.current(),own));}
    catch{return true;}
  }
  function trigger(id,scheme,preview){
    const now=Date.now(),ev=events.find(x=>x.id===id);
    const direct=id==='mouseGreeting' || id==='drop';
    if((mode==='game'&&!preview)||!ev || !pose || suspended() || (scheme && scheme!==pose.scheme))return;
    if(!preview && (!settings.enabled || !settings.flags[ev.flag] || now<next || now<(cooldown.get(id)||0)))return;
    if(!direct && !preview && (pose.blocked || now-seen>1300))return;
    const result=reaction(id,roles.get(pose.scheme),preview||settings);
    if(!result)return;
    send({type:'play',...result,scheme:pose.scheme,preview:!!preview,expires:now+860});
    if(!preview){
      next=now+(direct?2500:4800);
      cooldown.set(id,now+({mouseGreeting:45000,windowPeek:35000,qqReply:20000,drop:2500}[id]||12000));
    }
  }
  function flags(){
    const enabled=settings.enabled&&!paused&&mode!=='game';
    send({type:'flags',mouseGreeting:enabled&&settings.flags.mouseGreeting,drop:enabled&&settings.flags.drop,
      geometry:enabled&&(settings.quietFullscreen||settings.flags.windowPeek||settings.flags.desktop||settings.flags.qq)});
  }
  function configure(){
    check=encounter();
    lowerRate(false);
    if(stopWatch){stopWatch();stopWatch=null;}
    if(stopQQ){stopQQ();stopQQ=null;}
    if(settings.enabled && !paused && mode!=='game'){
      if(settings.flags.desktop)try{stopWatch=watchFiles(app.getPath('desktop'),id=>trigger(id));}catch{}
      if(settings.flags.qq)try{stopQQ=nativeAPI?.qq(id=>trigger(id));}catch{}
    }
    flags();
  }
  message('ready',()=>{tellRoutine();lower=false;pose=null;check=encounter();flags();});
  message('trigger',(id,scheme)=>{
    if((id==='mouseGreeting'||id==='drop') && typeof scheme==='string')trigger(id,scheme);
  });
  message('pose',b=>{
    if(!b||![b.x,b.y,b.width,b.height].every(Number.isFinite)||b.width<=0||b.height<=0||
       typeof b.scheme!=='string'||!roles.has(b.scheme))return;
    const now=Date.now();
    if(pose?.scheme!==b.scheme){check=encounter();cooldown.clear();next=0;}
    pose=b;seen=now;
    if(!settings.enabled||mode==='game')return;
    try{
      const silent=suspended();
      lowerRate(settings.quietFullscreen && silent && !paused);
      if(silent){check=encounter();return;}
      if(!settings.flags.windowPeek || !nativeAPI)return;
      const origin=win.getBounds();
      const body={x:b.x+origin.x,y:b.y+origin.y,width:b.width,height:b.height};
      if(check({now,window:nativeAPI.read(),body,blocked:b.blocked!==false}))trigger('windowPeek');
    }catch{check=encounter();}
  });
  function reload(){settings=clean(read(file));configure();}
  function preview(){
    const draft=read(trial);
    if(!draft || !Number.isFinite(draft.at) || draft.at<=lastTrial || Math.abs(Date.now()-draft.at)>1700)return;
    lastTrial=draft.at;trigger(draft.id,null,clean(draft.settings));
  }
  function changed(_event,name){
    if(shutting)return;
    if(!name || name==='routine.json'){clearTimeout(routineTimer);routineTimer=setTimeout(reloadRoutine,35);}
    if(!name || name==='settings.json'){clearTimeout(timer);timer=setTimeout(reload,45);}
    if(!name || name==='preview.json'){clearTimeout(previewTimer);previewTimer=setTimeout(preview,45);}
  }
  function backupWatcher(){
    watcher?.close();watcher=null;
    fs.watchFile(routineFile,{interval:1600},reloadRoutine);
    unsub.push(()=>fs.unwatchFile(routineFile,reloadRoutine));
    fs.watchFile(file,{interval:1200},reload);fs.watchFile(trial,{interval:650},preview);
    unsub.push(()=>{fs.unwatchFile(file,reload);fs.unwatchFile(trial,preview);});
  }
  try{
    fs.mkdirSync(dir,{recursive:true});
    watcher=fs.watch(dir,{persistent:false},changed);
    watcher.once('error',backupWatcher);
  }catch{backupWatcher();}
  const blocked=new Set();
  for(const [evt,cause,on] of [['lock-screen',1,true],['unlock-screen',1,false],['suspend',2,true],['resume',2,false]]){
    listen(powerMonitor,evt,()=>{
      if(on)blocked.add(cause);else blocked.delete(cause);
      paused=!!blocked.size;pose=null;configure();
    });
  }
  listen(win,'hide',()=>{check=encounter();pose=null;});
  listen(win,'show',flags);
  win.once('closed',()=>{
    shutting=true;clearTimeout(routineTimer);watcher?.close();clearTimeout(timer);clearTimeout(previewTimer);
    for(const fn of unsub)fn();
    if(stopWatch)stopWatch();
    if(stopQQ)stopQQ();
  });
  configure();
};
