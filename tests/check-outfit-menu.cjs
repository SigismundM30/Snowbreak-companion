'use strict';
// Offline regression tests for a role switch while a menu action is pending.
// Uses the shipped UI modules and synthetic role data. No art, app or model is needed.
const {strict:assert}=require('node:assert');
const {createRequire}=require('node:module');
const fs=require('node:fs');
const {join,extname}=require('node:path');
const root=join(__dirname,'..');
const {chromium}=createRequire(join(root,'开发','package.json'))('playwright-core');
const app=join(root,'运行版源码');
const web=join(app,'node_modules','cortico-world-desktop-pet','web');
const origin='https://snow-test.invalid';
const actorA='qeatchel',actorB='clyfe2'; // Existing menu catalog keys. The body below is entirely synthetic.
const browserPath=[
  process.env.SNOW_TEST_BROWSER,
  ...[process.env['ProgramFiles(x86)'],process.env.ProgramFiles].filter(Boolean)
    .flatMap(dir=>[join(dir,'Microsoft','Edge','Application','msedge.exe'),join(dir,'Google','Chrome','Application','chrome.exe')]),
  chromium.executablePath()
].find(p=>p&&fs.existsSync(p));

async function settings(browser){
  const page=await browser.newPage({offline:true});
  page.setDefaultTimeout(5000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  try{
    const moduleURL='data:text/javascript;base64,'+fs.readFileSync(join(app,'build','console','snow-page.js')).toString('base64');
    await page.evaluate(async url=>{
      const {mount}=await import(url);
      const test=window.test={actor:'甲',outgoing:[],fail:false};
      window.snowDesktop={invoke:async (key,id)=>{
        switch(key){
          case 'read':return {seconds:60};
          case 'routine':return {mode:'normal',life:true,breaks:false};
          case 'look':return {name:test.actor,personal:['动作'+test.actor],common:[],receiver:false};
          case 'preview':case 'food':
            test.outgoing.push([key,id]);
            return new Promise((resolve,reject)=>{test.finish=()=>{
              test.finish=null;
              if(test.fail)reject(new Error('simulated failure'));else resolve({ok:true});
            }});
          default:throw new Error('Unexpected IPC '+key);
        }
      }};
      function h(tag,cls='',text=''){
        const el=document.createElement(tag);
        el.className=cls;el.textContent=text;return el;
      }
      const ui={h,input:()=>h('input'),sheet:()=>{const el=h('section');return {el,body:el}},
        button(label,{onClick}){const el=h('button','',label);el.onclick=onClick;return el}};
      mount({root:document.body,ui,signal:new AbortController().signal});
    },moduleURL);
    const meal=page.locator('[data-food="meat"]'),move=page.locator('[data-snow="habitOne"]');
    const read=async kind=>kind==='food'
      ?meal.evaluate(el=>el.closest('.snow-row').querySelector('.home-note').textContent)
      :page.locator('[data-snow="preview-status"]').textContent();
    await move.waitFor();
    const defaults={food:await read('food'),preview:await read('preview')};
    for(const kind of ['food','preview']){
      for(const [fail,switchTo] of [[false,[]],[false,['乙']],[true,['乙']],[false,['乙','甲']]]){
        await page.evaluate(fail=>{test.fail=fail;test.actor='甲';window.dispatchEvent(new Event('focus'))},fail);
        await page.waitForFunction(()=>document.querySelector('[data-snow="habitOne"]')?.textContent==='动作甲');
        await (kind==='food'?meal:move).click();
        await page.waitForFunction(()=>!!test.finish);
        for(const name of switchTo){
          await page.evaluate(name=>{test.actor=name;window.dispatchEvent(new Event('focus'))},name);
          await page.waitForFunction(name=>document.querySelector('[data-snow="habitOne"]')?.textContent==='动作'+name,name);
        }
        await page.evaluate(()=>test.finish());
        await page.waitForFunction(()=>!document.querySelector('[data-food="meat"]').disabled&&!document.querySelector('[data-snow="habitOne"]').disabled);
        const result=await read(kind);
        if(switchTo.length)assert.equal(result,defaults[kind],kind+' old receipt after switch');
        else assert.match(result,kind==='food'?/送出了烤肉/:/已发送.*动作甲/);
      }
    }
    assert.equal(await page.evaluate(()=>test.outgoing.length),8);
    assert.deepEqual(errors,[]);
    console.log('PASS 角色切换前后的投喂和动作回执，含延迟失败及切回原角色');
  }finally{await page.close()}
}

function mockHost(){
  if(top!==self)return;
  const state=window.test={sent:[],food:[]};
  window.petHost={snowDesk:async()=>({revision:1}),onSnowFun(fn){state.mode=fn},
    setInteractive(){},setLanguage(){},onShown(){}};
  window.WebSocket=class{
    constructor(){
      this.readyState=1;
      state.order=m=>this.onmessage({data:JSON.stringify(m)});
      queueMicrotask(()=>this.onopen?.());
    }
    send(v){if(typeof v==='string')state.sent.push(JSON.parse(v))}
  };
  addEventListener('message',e=>{if(e.data?.t==='snow-eating')state.food.push(e.data.ok)});
}

const bodyModule=String(function createTestBody(){
  return {step(){},do(){},setScheme(){},snowFeed(){return false},
    layout(){return {x:500,y:440,mode:'idle',facing:1,box:{x:445,y:300,w:110,h:140},
      hit:[{x:500,y:370,r:50}],bubble:{x:500,y:298},side:{x:500,y:352,reach:55}}}};
});
async function tray(browser){
  const page=await browser.newPage({offline:true,viewport:{width:1050,height:650}});
  const errors=[];
  page.setDefaultTimeout(6500);
  page.on('pageerror',e=>errors.push(e.message));
  const pack={id:'snowbreak',base:'/fixture/',entry:'body.js',export:'createTestBody',
    presets:[{id:actorA},{id:actorB}],axes:[],vocab:[],intrinsicScale:1};
  try{
    await page.route('**/*',async route=>{
      const {origin:host,pathname:path}=new URL(route.request().url());
      const reply=(body,type='text/javascript')=>route.fulfill({body,contentType:type+'; charset=utf-8',
        headers:{'access-control-allow-origin':'*'}});
      if(host===origin&&route.request().method()==='GET'){
        if(path==='/api/figures')return route.fulfill({json:[pack]});
        if(path==='/fixture/body.js')return reply('export '+bodyModule);
        if(path==='/favicon.ico')return route.fulfill({status:204});
        const file=path==='/pet'?'pet.html':path==='/figure-frame'?'figure-frame.html':
          /^\/web\/(?:[\w-]+\/)*[\w-]+\.(?:js|css|svg)$/.test(path)?path.slice(5):'';
        if(file){
          const mime={'.html':'text/html','.css':'text/css','.svg':'image/svg+xml'};
          const text=fs.readFileSync(join(web,file),'utf8');
          // Expose only read-only layout probes in the temporary browser page.
          return reply(file==='pet-app.js'?text+'\nwindow.test.probe=()=>({ready:snowDeskAvailable(),still:bodyState.still});':text,mime[extname(file)]);
        }
      }
      errors.push('Unexpected fixture request '+path);
      return route.abort();
    });
    await page.addInitScript(mockHost);
    await page.goto(origin+'/pet');
    await page.waitForFunction(()=>!!test.order);
    async function switchTo(scheme,first=false){
      const count=await page.evaluate(({scheme,first})=>{
        const count=test.sent.length;
        test.order({t:first?'init':'prefs',skin:{figure:'snowbreak',scheme},roam:'off',sound:false,motion:'high'});
        return count;
      },{scheme,first});
      await page.waitForFunction(({count,scheme})=>test.sent.slice(count).some(m=>m.t==='figure'&&m.ok&&m.scheme===scheme),{count,scheme});
    }
    const item=id=>page.locator('[data-snow="'+id+'"]');
    async function menu(){
      await page.waitForFunction(()=>test.probe?.().ready&&!test.probe().still&&document.querySelector('#menu').hidden);
      await page.mouse.click(500,370,{button:'right'});
      await item('tray').waitFor();
    }
    async function expand(){
      await menu();await item('tray').click();await item('meat').waitFor();
      await page.waitForFunction(()=>test.probe().still);
    }
    async function closed(){
      await page.waitForFunction(()=>document.querySelector('#menu').hidden&&!test.probe().still);
      assert.equal(await item('meat').isVisible(),false);
    }
    await switchTo(actorA,true);
    await page.evaluate(()=>test.mode({type:'routine',mode:'game',life:true,breaks:false}));
    await expand();await switchTo(actorB);await closed();
    await expand();await page.keyboard.press('Escape');await closed();
    assert.deepEqual(await page.evaluate(()=>test.food),[]);
    await expand();await item('meat').click();
    const busy=page.locator('[data-snow-snack="busy"]');
    await busy.waitFor();assert.deepEqual(await page.evaluate(()=>test.food),[false]);
    await switchTo(actorA);assert.equal(await busy.count(),0);
    await menu();await item('live').click();
    await page.waitForFunction(()=>test.sent.some(m=>m.t==='control'&&m.action==='snow-live-settings'));
    await closed();
    assert.deepEqual(errors,[]);
    console.log('PASS 打开点心盒时换装解除静止、Esc、清理拒收提示、右键实时陪伴入口');
  }finally{await page.close()}
}

(async()=>{
  assert(browserPath,'请用 SNOW_TEST_BROWSER 指定已安装的 Chromium、Edge 或 Chrome 可执行文件。');
  const browser=await chromium.launch({executablePath:browserPath,headless:true,args:[
    '--host-resolver-rules=MAP * ~NOTFOUND','--disable-background-networking','--disable-gpu',
    '--disable-webgl','--disable-component-update','--disable-extensions','--disable-sync']});
  try{
    for(const run of [settings,tray]){
      try{await run(browser)}catch(e){console.error(run.name,e);process.exitCode=1}
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
