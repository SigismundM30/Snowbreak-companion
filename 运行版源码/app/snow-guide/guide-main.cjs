'use strict';
const {BrowserWindow,ipcMain,screen}=require('electron');
const {join}=require('node:path');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs');
const page=join(__dirname,'index.html');
const english=process.env.SNOWPET_LANG==='en';
const pageUrl=pathToFileURL(page).href+(english?'?lang=en':'');
let current=null, shown=false;
function seen(file){
  try{return JSON.parse(fs.readFileSync(file,'utf8')).shown===true;}catch{return false;}
}
function remember(file){
  const tmp=file+'.'+process.pid+'.tmp';
  try{
    fs.mkdirSync(require('node:path').dirname(file),{recursive:true});
    fs.writeFileSync(tmp,JSON.stringify({shown:true})+'\n');
    fs.renameSync(tmp,file);
  }catch{
    try{fs.unlinkSync(tmp);}catch{}
    console.warn('[snow-guide] could not remember first launch');
  }
}
function own(e){
  return !!current && !current.win.isDestroyed() &&
    e.sender===current.win.webContents && e.senderFrame===e.sender.mainFrame &&
    e.senderFrame.url===pageUrl;
}
ipcMain.on('snow-guide:mounted',e=>{
  if(!own(e) || current.mounted)return;
  current.mounted=true;
  current.show();
});
ipcMain.on('snow-guide:close',e=>{if(own(e))current.win.close();});
ipcMain.handle('snow-guide:status',e=>own(e)?current.opts.status():null);
ipcMain.handle('snow-guide:launch',async(e,action)=>{
  if(!own(e) || !['picker','fun','chat','live'].includes(action))return false;
  try{return !(await current.opts.actions[action]());}catch{return false;}
});
exports.open=opts=>{
  const state=join(opts.userData,'snow-guide.json');
  if(current){
    if(!opts.automatic && current.visible){
      if(current.win.isMinimized())current.win.restore();
      current.win.show();current.win.focus();
    }
    return;
  }
  if(opts.automatic && (shown || seen(state)))return;
  const area=screen.getPrimaryDisplay().workAreaSize;
  const win=new BrowserWindow({
    width:Math.min(818,area.width-28),height:Math.min(642,area.height-58),
    useContentSize:true,minWidth:Math.min(490,area.width-28),minHeight:Math.min(420,area.height-58),
    title:english?'Snowbreak · Getting Started':'尘白桌宠 · 新手指引',icon:opts.icon,autoHideMenuBar:true,show:false,backgroundColor:'#f5f9ff',
    webPreferences:{preload:join(__dirname,'preload.cjs'),partition:'snow-guide',sandbox:true,
      contextIsolation:true,nodeIntegration:false,spellcheck:false}
  });
  const session=current={win,opts,mounted:false,ready:false,visible:false,show(){
    if(current!==session || session.visible || !session.ready || !session.mounted || win.isDestroyed())return;
    session.visible=true;
    clearTimeout(timer);
    win.show();
  }};
  // Persist only after successful display. Closing, skipping and finishing are
  // all deliberate dismissals. Replays through the tray ignore this flag.
  win.once('show',()=>{shown=true;if(!seen(state))remember(state);});
  win.once('ready-to-show',()=>{session.ready=true;session.show();});
  win.webContents.setWindowOpenHandler(()=>({action:'deny'}));
  win.webContents.on('will-navigate',e=>e.preventDefault());
  const fail=()=>{if(!win.isDestroyed() && !session.visible)win.destroy();};
  const timer=setTimeout(fail,15000);
  win.once('closed',()=>{clearTimeout(timer);if(current===session)current=null;});
  win.loadURL(pageUrl).catch(fail);
};
