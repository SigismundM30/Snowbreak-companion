'use strict';
const {join}=require('node:path');
const shortcut='Control+Shift+F9';
// The settings IPC validates the sender, route and command. The .NET assembly
// runs in this same process. It is loaded on the first explicit user action.
exports.create=({app,globalShortcut,powerMonitor,folder})=>{
  let api=null, bound=false, timer=null,closing=false;
  const idle={state:'未开启',detail:'点开启后，切到想看的窗口。',running:false,seq:0};
  function release(){
    if(timer){clearInterval(timer);timer=null;}
    if(bound){globalShortcut.unregister(shortcut);bound=false;}
  }
  function status(){
    const s=api?JSON.parse(api.Read()):{...idle};
    if(!s.running)release();
    return {...s,hotkey:bound};
  }
  function stop(){
    if(api)api.Stop();
    release();
    return status();
  }
  function start(value,seconds){
    if(closing || !value || typeof value!=='object')throw Error('Bad state');
    const {mode,power,pin,stage,sample}=value;
    if(![0,1,2].includes(mode)||![0,1,2].includes(power)||
       !Number.isInteger(seconds)||seconds<15||seconds>300||
       !Number.isInteger(sample)||sample< -1||sample>6||
       typeof pin!=='boolean'||typeof stage!=='boolean')throw Error('Bad options');
    if(status().running)return status();
    if(!api){
      const clr=require('node-api-dotnet/net472');
      clr.load(join(__dirname,'SnowLive.dll'));
      api=clr.Snowbreak.Live.Embedded;
    }
    api.Begin(folder,mode,seconds,power,pin,stage,sample);
    try{bound=globalShortcut.register(shortcut,stop);}catch{bound=false;}
    timer=setInterval(()=>{try{status();}catch{stop();}},1400);
    timer.unref();
    return status();
  }
  function quit(){closing=true;stop();}
  app.whenReady().then(()=>{
    powerMonitor.on('suspend',stop);
    powerMonitor.on('lock-screen',stop);
    powerMonitor.on('shutdown',stop);
  });
  app.on('before-quit',quit);
  return {start,status,stop,interval(seconds){if(api)api.Interval(seconds);}};
};
