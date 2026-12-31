'use strict';
const {join} = require('node:path');
const fs = require('node:fs');
const {randomUUID} = require('node:crypto');
const common=require('./shared-catalog.cjs');
const previewMotions=Object.freeze(['walk','run','habitOne','habitTwo','habitThree','habitFour',...common.flatMap(g=>g.items.map(i=>i.key))]);

// The .NET observer uses this same bounded integer and notices atomic replaces.
const inRange = n => Number.isInteger(n) && n>=15 && n<=300;
function interval(file, value) {
  if (value===undefined) {
    try {
      if(fs.statSync(file).size>48)return 60;
      const text=fs.readFileSync(file,'utf8').trim();
      return /^\d+$/.test(text) && inRange(Number(text)) ? Number(text) : 60;
    } catch(e) {
      if(e.code==='ENOENT')return 15;
      throw e;
    }
  }
  if (!inRange(value))throw new RangeError('interval');
  fs.mkdirSync(require('node:path').dirname(file),{recursive:true});
  const tmp=file+'.'+randomUUID()+'.tmp';
  try {
    fs.writeFileSync(tmp,String(value),{flag:'wx'});
    fs.renameSync(tmp,file);
  } finally {
    try {fs.unlinkSync(tmp)} catch {}
  }
  return value;
}

const treats=['meat','veg','dumpling','cake','coffee'];
const desk=['avoid','home','remember','primary'];
const extraMotions=[...treats.map(k=>'food:'+k),...desk.map(k=>'desk:'+k)];
const validMode=m=>['normal','game','office'].includes(m);
function routine(file,change){
  let current={mode:'normal',life:true,breaks:false};
  try{
    const data=JSON.parse(fs.readFileSync(file,'utf8'));
    if(validMode(data.mode))current.mode=data.mode;
    for(const k of ['life','breaks'])if(typeof data[k]==='boolean')current[k]=data[k];
  }catch(e){if(e.code!=='ENOENT'&&!(e instanceof SyntaxError))throw e}
  if(change===undefined)return current;
  const {key,value}=change||{};
  if(!(key==='mode'?validMode(value):['life','breaks'].includes(key)&&typeof value==='boolean'))throw Error('bad preference');
  current[key]=value;
  fs.mkdirSync(require('node:path').dirname(file),{recursive:true});
  const tmp=file+'.'+randomUUID()+'.tmp';
  try{fs.writeFileSync(tmp,JSON.stringify(current),{flag:'wx'});fs.renameSync(tmp,file)}
  finally{try{fs.unlinkSync(tmp)}catch{}}
  return current;
}
function install({snowLive,openLive,ipcMain,settings,settingsUrl,folder,shell,current,preview,fun,guide}){
  const file=join(folder,'Coopanion','data','snow-live','interval.txt');
  const prefs=join(folder,'Coopanion','data','snow-fun','routine.json');
  const pack=join(folder,'形象包','snowbreak');
  const tools=new Map([['picker','切换角色.exe'],['peek','看屏反馈.exe']]);
  ipcMain.handle('settings:snow',async (event,action,value)=>{
    const win=settings();
    const origin=settingsUrl();
    if(!win || win.isDestroyed() || !origin || event.sender!==win.webContents ||
       !event.senderFrame || event.senderFrame!==win.webContents.mainFrame ||
       event.senderFrame.url.split('#')[0]!==origin) throw new Error('Not the settings window');
    if(action==='live'){openLive();return {ok:true};}
    if(action==='watch-stop')return snowLive.stop();
    if(action==='watch-status')return snowLive.status();
    if(action==='watch-start'){
      if(event.senderFrame.url!==settingsUrl('#/snowlive'))throw Error('Wrong settings page');
      return snowLive.start(value,interval(file));
    }
    if(action==='routine')return routine(prefs);
    if(action==='configure'&&value)return routine(prefs,value);
    if(action==='desk'&&desk.includes(value)||action==='food'&&treats.includes(value)){
      const answer=await preview(action+':'+value);
      return {ok:answer?.ok===true};
    }
    if(action==='read')return {seconds:interval(file)};
    if(action==='save' && inRange(value)){
      const seconds=interval(file,value);
      snowLive.interval(seconds);
      return {seconds};
    }
    if(action==='preview' && previewMotions.includes(value)){
      const receipt=await preview(value);
      return {ok:receipt?.ok===true};
    }
    if(action==='look'){
      const state=await current();
      if(state?.skin?.figure!=='snowbreak')return {};
      const id=state.skin.scheme;
      if(typeof id!=='string' || !/^[a-z0-9_-]+$/i.test(id))return {};
      const {characters}=JSON.parse(fs.readFileSync(join(pack,'roster.json'),'utf8'));
      const c=characters.find(item=>item.id===id);
      if(!c)return {};
      const thumb=join(pack,'thumbs',id+'.png');
      const image=fs.existsSync(thumb) ? 'data:image/png;base64,'+fs.readFileSync(thumb).toString('base64') : '';
      let personal=[];
      if(c.type!=='radio'){
        try{
          const wardrobe=join(pack,'outfits.json');
          const perSkin=fs.existsSync(wardrobe);
          const index=JSON.parse(fs.readFileSync(perSkin?wardrobe:join(pack,'hobbies.json'),'utf8'));
          const list=index[perSkin?id:c.role];
          if(Array.isArray(list))personal=list.slice(0,4).filter(x=>typeof x==='string'&&x.length<22);
        }catch{}
      }
      return {name:c.name,image,personal,common:c.type==='radio'?[]:common,receiver:c.type==='radio'};
    }
    if(tools.has(action)){
      const error=await shell.openPath(join(folder,tools.get(action)));
      if(error)throw new Error('Tool unavailable');
    }else if(action==='fun')await fun();
    else if(action==='guide')await guide();
    else throw new Error('Unsupported action');
    return {ok:true};
  });
}
module.exports={install,previewMotions,extraMotions};
