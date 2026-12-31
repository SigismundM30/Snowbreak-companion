'use strict';
// Refresh the desktop pet + menu hooks in the embedded Node 24 loader cache.
const fs = require('node:fs');
const path = require('node:path');
const keys = ['core/companion.ts','node_modules/cortico-world-desktop-pet/src/world.ts'];
function refresh(app, esbuild) {
  if (esbuild.version !== '0.27.2') throw Error('Expected esbuild 0.27.2, got '+esbuild.version);
  const file = path.join(app, 'build/core-modules.json');
  const cache = JSON.parse(fs.readFileSync(file,'utf8'));
  for (const key of keys) {
    if (typeof cache.sources?.[key] !== 'string') throw Error('Missing core module: '+key);
    const src = fs.readFileSync(path.join(app,key), 'utf8');
    const code = esbuild.transformSync(src,{
      loader:'ts',format:'esm',platform:'node',target:'node24',keepNames:true,
      sourcemap:'inline',sourcesContent:false,sourcefile:path.basename(key)
    }).code;
    if (!code.includes('openSnowLive') || (key.endsWith('/world.ts') && !code.includes('snow-live-settings'))) {
      throw Error('Missing embedded realtime menu hook: '+key);
    }
    cache.sources[key]=code;
  }
  const body=JSON.stringify(cache);
  if (fs.readFileSync(file,'utf8')!==body) {
    const tmp=file+'.snowlive-'+process.pid+'.tmp';
    fs.writeFileSync(tmp,body,{flag:'wx'});
    fs.renameSync(tmp,file);
  }
  console.log('Embedded core refreshed: '+keys.join(', '));
}
module.exports=refresh;
if (require.main === module) {
  if(!process.argv[2]) throw Error('Usage: node refresh-core.cjs <Coopanion/resources/app> [esbuild folder]');
  refresh(path.resolve(process.argv[2]),require(process.argv[3]?path.resolve(process.argv[3]):'../开发/node_modules/esbuild'));
}

