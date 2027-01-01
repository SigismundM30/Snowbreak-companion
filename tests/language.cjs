const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const lang=require('../运行版源码/app/snow-language.cjs');
const d=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'snowpet-'));
const file=path.join(d,'home','companion','config.json');
try{
  assert.equal(lang.saved(d),null);
  for(const [i,result] of ['zh','en',null].entries()){
    assert.equal(lang.ask({showMessageBoxSync:o=>{assert.equal(o.cancelId,2);return i}},'en'),result);
  }
  fs.mkdirSync(path.dirname(file),{recursive:true});
  for(const name of ['尘白桌宠','Custom']){
    fs.writeFileSync(file,JSON.stringify({language:'zh',displayName:name,profiles:[1]}));
    for(const code of ['en','en','zh']){
      lang.select(d,code);
      assert.equal(lang.saved(d),code);
      assert.deepEqual(JSON.parse(fs.readFileSync(file)),{language:code,displayName:name==='Custom'||code==='zh'?name:'Snowbreak Desktop Companion',profiles:[1]});
    }
  }
  fs.writeFileSync(file,'{');
  assert.throws(()=>lang.select(d,'en'));
  assert.equal(fs.readFileSync(file,'utf8'),'{');
  assert.equal(lang.saved(d),'zh');
  console.log('Language picker, persistence, profiles, invalid config: PASS');
}finally{fs.rmSync(d,{recursive:true,force:true})}
