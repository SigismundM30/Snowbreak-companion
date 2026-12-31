'use strict';
const fs=require('node:fs');
const {join}=require('node:path');
const load=file=>fs.readFileSync(join(__dirname,file),'utf8').trimEnd();
// Each hook has its own reversible marker. This runs after both portable
// adapters and the native menu builder and never owns their source blocks.
function render(file,source){
  function insert(name,at,content,css=false){
    const start=css?'/* snow-desk '+name+' begin */':'// snow-desk '+name+' begin';
    const end=css?'/* snow-desk '+name+' end */':'// snow-desk '+name+' end';
    const i=source.indexOf(start),j=source.indexOf(end);
    if(i!==-1||j!==-1){
      if(i<0||j<i||source.lastIndexOf(start)!==i||source.lastIndexOf(end)!==j)
        throw Error('Partial desktop adapter: '+name);
      source=source.slice(0,i)+source.slice(j+end.length).replace(/^\r?\n/,'');
    }
    if(source.split(at).length!==2)throw Error('Unexpected adapter point: '+file+' '+name);
    const nl=source.includes(at+'\r\n')?'\r\n':'\n';
    source=source.replace(at,()=>start+nl+content.replace(/\r?\n/g,nl)+nl+end+nl+at);
  }
  if(file==='web/pet-app.js'){
    insert('placement','function restorePosition(startX, startY) {',load('desk-web.js'));
    insert('initial','  const was = at();',[
      '  if(host?.snowDesk){',
      '    await snowDeskBoot(s,signal);',
      '    if(signal.aborted)return;',
      '  }'].join('\n'));
    insert('last','  if (!host || !prefs.rememberPosition || !l) return;',
      '  if(snowPlace.away&&snowDeskAvailable())return;');
    insert('mode',"  if (kind === 'arrived' || kind === 'interrupted') {",
      '  snowDeskEvent(kind,d);');
    insert('buttons','function openMenu() {',load('rail.js'));
    insert('outfit','  if (p.skin) { if (worn) worn = normalizeSkin(p.skin); else putOn(normalizeSkin(p.skin)); }',[
      "  if(p.skin&&!worn&&skin.figure==='snowbreak'){",
      "    const next=normalizeSkin(p.skin);",
      "    if(next.figure!==skin.figure||next.scheme!==skin.scheme){",
      "      // An open tray and its feedback belong to the outgoing outfit.",
      "      if(!menu.hidden){menuShow.hideNow();setBody({still:false})}",
      "      snowSnackNotice?.remove();snowSnackNotice=null;",
      "    }",
      "  }"].join('\n'));
    // Keep a Snowbreak rail even when the user has hidden every hover button.
    insert('visible','  if (!ids.length && !prefs.bot?.controls) return;',
      '  if(!snowDeskAvailable())');
    insert('actions','  if (!bot.controls) return;',
      '  if(snowDeskRail(rail,confirmQuit))return;');
    insert('bounds',"  rail.style.setProperty('--dx', onRight ? '16px' : '-16px');",
      '  snowFitRail(rail,grid,c,onRight);');
  }else if(file==='host/preload.cjs'){
    insert('bridge','  setInteractive: (on) =>',[
      "  snowDesk: (action,point) => ipcRenderer.invoke('snow:desk-command',action,point),",
      "  onSnowLayout: fn => ipcRenderer.on('snow:desk-layout',(_event,point)=>fn(point)),"
    ].join('\n'));
  }else if(file==='host/electron-main.cjs'){
    insert('monitor','    win.loadURL(url);',[
      '    try{',
      "      require('../../../app/snow-desk/host.cjs').attach({win,screen,display,cover,ipcMain,fromPet,app,powerMonitor:require('electron').powerMonitor});",
      "    }catch{warn('桌宠位置服务暂不可用');}"
    ].join('\n'));
  }else if(file==='web/pet.css'){
    insert('styles','.m-rail{display:flex; flex-direction:column; gap:8px}',load('rail.css'),true);
  }else throw Error('Unexpected desktop file');
  return source;
}
const files=['web/pet-app.js','web/pet.css','host/preload.cjs','host/electron-main.cjs'];
function install(base){
  const pet=join(base,'node_modules/cortico-world-desktop-pet');
  const changes=[];
  for(const file of files){
    const path=join(pet,file),before=fs.readFileSync(path,'utf8');
    const after=render(file,before);
    if(after!==before)changes.push([path,after]);
  }
  const dest=join(base,'app/snow-desk');
  fs.mkdirSync(dest,{recursive:true});
  fs.copyFileSync(join(__dirname,'host.cjs'),join(dest,'host.cjs'));
  for(const [path,after] of changes)fs.writeFileSync(path,after);
  return changes.length;
}
module.exports={render,files,install};
