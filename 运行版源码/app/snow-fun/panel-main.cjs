'use strict';
const {app,BrowserWindow,ipcMain}=require('electron');
const {join}=require('node:path');
const fs=require('node:fs');
const {read,save,stateDir,clean,events,moods}=require('./settings.cjs');
const dir=stateDir(app.getPath('userData')),file=join(dir,'settings.json'),trial=join(dir,'preview.json');
let panel,expire;
function handle(name,fn){
  ipcMain.handle('snow:'+name,(e,...args)=>{
    if(!panel || e.sender!==panel.webContents || e.senderFrame!==panel.webContents.mainFrame)return false;
    try{return fn(...args);}catch{return false;}
  });
}
handle('load',()=>({settings:clean(read(file)),events,moods}));
handle('save',settings=>{
  const obj=clean(settings);
  for(const {id} of events)if(settings?.lines?.[id]?.trim() && !obj.lines[id])return false;
  save(file,obj);return true;
});
function clearPreview(){try{fs.unlinkSync(trial);}catch{}}
handle('preview',(id,settings)=>{
  if(!events.some(x=>x.id===id))return false;
  const draft=clean(settings);
  if(settings?.lines?.[id]?.trim() && !draft.lines[id])return false;
  save(trial,{id,at:Date.now(),settings:{mapping:{[id]:draft.mapping[id]},lines:{[id]:draft.lines[id]}}});
  clearTimeout(expire);expire=setTimeout(clearPreview,2400);
  return true;
});
app.once('before-quit',()=>{clearTimeout(expire);clearPreview();});
exports.open=()=>{
  if(panel){if(panel.isMinimized())panel.restore();panel.show();panel.focus();return;}
  const english=process.env.SNOWPET_LANG==='en';
  panel=new BrowserWindow({title:english?'Snowbreak · Interactions':'尘白桌宠 · 趣味交互',width:690,height:640,minWidth:530,minHeight:510,
    useContentSize:true,show:false,autoHideMenuBar:true,backgroundColor:'#f3f7fc',
    webPreferences:{preload:join(__dirname,'panel-preload.cjs'),contextIsolation:true,sandbox:true,nodeIntegration:false,partition:'snow-fun-ui'}});
  panel.webContents.setWindowOpenHandler(()=>({action:'deny'}));
  panel.webContents.on('will-navigate',e=>e.preventDefault());
  panel.once('ready-to-show',()=>panel?.show());
  panel.on('closed',()=>{panel=null;});
  panel.loadFile(join(__dirname,'panel.html'),english?{query:{lang:'en'}}:{}).catch(()=>panel?.close());
};
