'use strict';
// Apply the file-backed sources and keep the packaged Node loader in sync.
const fs=require('node:fs');
const path=require('node:path');
const esbuild=require('../开发/node_modules/esbuild');
const refresh=require('./refresh-core.cjs');
if (!process.argv[2]) throw Error('Expected the portable application folder');
const base=path.join(__dirname,'..','运行版源码');
const app=path.resolve(process.argv[2],'Coopanion/resources/app');
const cacheFile=path.join(app,'build/core-modules.json');
const cache=JSON.parse(fs.readFileSync(cacheFile,'utf8'));
const changed=[];
const cacheKeys=new Set([
  'core/companion.ts','node_modules/cortico-world-desktop-pet/src/world.ts',
  'core/guide.ts','node_modules/cortico-world-desktop-pet/src/server.ts',
  'build/cortico/bots/cormini/persona/persona.ts','build/cortico/src/core/core.ts',
  'build/cortico/src/core/loop.ts'
]);
const roots=['app','core','build/console','build/cortico','node_modules/cortico-world-desktop-pet','node_modules/cortico-bot-coo','node_modules/cortico-provider-coo'];
function copyTree(rel){
  for(const item of fs.readdirSync(path.join(base,rel),{withFileTypes:true})){
    const name=rel+'/'+item.name;
    if(item.name==='node_modules'||item.name.startsWith('.')) continue;
    if(item.isDirectory()){copyTree(name);continue;}
    if(!item.isFile())continue;
    const next=fs.readFileSync(path.join(base,name));
    const dest=path.join(app,name);
    if(fs.existsSync(dest)&&fs.readFileSync(dest).equals(next))continue;
    fs.mkdirSync(path.dirname(dest),{recursive:true});
    fs.writeFileSync(dest,next);
    changed.push(name);
    if(Object.hasOwn(cache.sources,name))cacheKeys.add(name);
  }
}
for(const root of roots)copyTree(root);
require('../开发/桌面位置/adapter.cjs').install(app);
for(const key of cacheKeys){
  if (typeof cache.sources[key]!=='string')throw Error('Missing cached module '+key);
  if (key==='core/companion.ts'||key==='node_modules/cortico-world-desktop-pet/src/world.ts')continue;
  const src=fs.readFileSync(path.join(app,key),'utf8');
  if(!key.endsWith('.ts'))throw Error('Review module extension before recompiling '+key);
  cache.sources[key]=esbuild.transformSync(src,{loader:'ts',format:'esm',platform:'node',target:'node24',keepNames:true,sourcemap:'inline',sourcesContent:false,sourcefile:path.basename(key)}).code;
}
const body=JSON.stringify(cache);
if(fs.readFileSync(cacheFile,'utf8')!==body){
  const temp=cacheFile+'.rebuild-'+process.pid+'.tmp';
  fs.writeFileSync(temp,body,{flag:'wx'});
  fs.renameSync(temp,cacheFile);
}
refresh(app,esbuild);
console.log('Updated '+changed.length+' files, processed '+cacheKeys.size+' cached modules.');
