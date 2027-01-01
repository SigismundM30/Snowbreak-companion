const esbuild=require('esbuild'),fs=require('fs'),path=require('path');
if (!process.argv[2]) throw Error('Pass the path to a fresh SnowPet portable copy');
const dir=path.resolve(process.argv[2],'形象包','snowbreak'),dolls=process.argv.includes('--3d');
// Generate the offline settings labels from the same catalogue as the
// renderer. Stop before replacing the working bundle on an incomplete rig.
const {commonWords,programs}=require('./src/commons.js');
const common=require('../运行版源码/app/snow-menu/shared-catalog.cjs').flatMap(g=>g.items);
const {hobbies,habitsFor,variants}=require('./src/hobbies.js');
const roster=JSON.parse(fs.readFileSync(path.join(dir,'roster.json'),'utf8')).characters;
const labels={},wardrobe={};
const keys=new Set(),names=new Set();
for(const {key,name} of common){
  if(!name||keys.has(key)||names.has(name))throw Error('Duplicate shared clip '+name);
  const record=programs[key];
  if(!['cube','stretch','swingDance'].includes(key)&&!(record?.name===name&&record.duration>0&&typeof record.pose==='function'))throw Error('Incomplete shared clip '+key);
  keys.add(key);names.add(name);
}
if(keys.size!==24||Object.keys(programs).length!==21||new Set(commonWords).size!==24)throw Error('Incomplete common library');
const clips=new Set();
for(const c of roster){
  const habits=habitsFor(c.role,c.id);
  if(c.type==='radio'){
    if(habits.length)throw Error('Unexpected idle set '+c.role);
    continue;
  }
  if(!habits||habits.length!==variants.length||habits.some(h=>!h.name||typeof h.pose!=='function'||!(h.duration>0)))
    throw Error('Incomplete idle set '+c.role);
  labels[c.role]=hobbies[c.role].map(h=>h.name);
  wardrobe[c.id]=habits.map(h=>{
    if(names.has(h.name)||clips.has(h.pose))throw Error('Duplicate clip '+c.id+' '+h.name);
    names.add(h.name);clips.add(h.pose);
    return h.name;
  });
}
if(Object.keys(wardrobe).length!==43||Object.keys(labels).length!==22||clips.size!==172)throw Error('Incomplete character library');
const options={bundle:true,platform:'browser',format:'esm',target:'es2022',minify:true,logLevel:'info',legalComments:'linked'};
if(dolls)esbuild.buildSync({...options,entryPoints:[path.join(__dirname,'src','doll.js')],outfile:path.join(dir,'doll.js')});
esbuild.buildSync({...options,entryPoints:[path.join(__dirname,'src','terminal-player.js')],outfile:path.join(dir,'terminal-player.js')});
esbuild.buildSync({...options,entryPoints:[path.join(__dirname,'src','snow.js')],outfile:path.join(dir,'snow.js'),define:{DOLLS:String(dolls)},external:['./doll.js','./terminal-player.js']});
fs.writeFileSync(path.join(dir,'hobbies.json'),JSON.stringify(labels,null,2)+'\n','utf8');
fs.writeFileSync(path.join(dir,'outfits.json'),JSON.stringify(wardrobe,null,2)+'\n','utf8');
console.log('Outfits',Object.keys(wardrobe).length,'individual',clips.size,'shared',keys.size);
