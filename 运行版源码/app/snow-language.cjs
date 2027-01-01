'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {randomUUID} = require('node:crypto');
const valid = code => code === 'en' || code === 'zh';
function put(file,value) {
  fs.mkdirSync(path.dirname(file),{recursive:true});
  const tmp=file+'.'+randomUUID()+'.tmp';
  try {
    fs.writeFileSync(tmp,value,{flag:'wx',mode:0o600});
    fs.renameSync(tmp,file);
  } finally { try {fs.unlinkSync(tmp)} catch {} }
}
function saved(dir) {
  try {const v=fs.readFileSync(path.join(dir,'snow-language.txt'),'utf8').trim();return valid(v)?v:null}
  catch {return null}
}
function remember(dir,code) {
  if(valid(code)&&saved(dir)!==code)put(path.join(dir,'snow-language.txt'),code);
}
// Only touch the deployment while its Core is stopped. Leave existing profiles intact.
function select(dir,code) {
  if(!valid(code))throw Error('Unsupported language');
  const file=path.join(dir,'home','companion','config.json');
  if(fs.existsSync(file)){
    const obj=JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''));
    if(!obj || Array.isArray(obj)||typeof obj!=='object')throw Error('Invalid deployment config');
    const standard=['尘白桌宠','Snowbreak Desktop Companion'].includes(obj.displayName);
    const displayName=standard?(code==='en'?'Snowbreak Desktop Companion':'尘白桌宠'):obj.displayName;
    if(obj.language!==code||obj.displayName!==displayName){
      obj.language=code;
      if(standard)obj.displayName=displayName;
      put(file,JSON.stringify(obj,null,2)+'\n');
    }
  }
  remember(dir,code);
}
function ask(dialog,previous,change=false) {
  const n=dialog.showMessageBoxSync({
    title:'Snowbreak Desktop Companion  ·  尘白桌宠',
    message:'Choose your language  /  选择语言',
    detail:change?'Save your work first. Changing language restarts the app.\n切换语言会重启桌宠，请先保存修改。':'You can change this later from the tray menu.\n以后可以在托盘菜单中切换语言。',
    buttons:['简体中文','English',change?'Cancel / 取消':'Exit / 退出'],
    defaultId:previous==='en'?1:0,cancelId:2,noLink:true
  });
  return ['zh','en'][n]||null;
}
module.exports={ask,select,saved,remember,valid};
