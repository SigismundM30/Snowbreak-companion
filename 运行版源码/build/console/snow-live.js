import {tr} from './snow-english.js';
// A Coopanion console feature. No native window, URL or file is opened here.
// Keep the user’s choices when switching tabs. Never retain running state.
const choicesForWindow={mode:0,power:2,stage:true,pin:false};
export function mount({root,ui,signal}){
  const {h}=ui;
  const ask=(key,value)=>window.snowDesktop.invoke(key,value);
  root.classList.add('home','featureslot-snowbreak','snow-observer');
  const head=h('header','featureintro');
  const title=h('h1','pagetitle',tr('实时陪伴'));
  const badge=h('span','lv-chip',tr('仅本机处理'));
  head.append(title,badge);root.append(head);
  function group(title){
    const sheet=ui.sheet({title});root.append(sheet.el);return sheet.body;
  }
  function row(parent,name,help,field){
    const el=h('div','snow-row');
    const copy=h('div','snow-copy');
    const hint=h('p','home-note',help);
    copy.append(h('h3','snow-name',name),hint);el.append(copy,field);parent.append(el);
    return hint;
  }
  const opts=choicesForWindow;
  let latest={running:false},version=0,waiting=false,ready=false,setting=false,previous=-1;
  const panel=group(tr('陪伴状态'));
  const main=h('div','lv-main');
  const portrait=h('img','snow-avatar');portrait.alt='';portrait.hidden=true;
  const copy=h('div','snow-copy');
  const state=h('h3','snow-name',tr('正在连接桌宠…'));
  state.setAttribute('role','status');
  const detail=h('p','home-note','');
  copy.append(state,detail);
  const go=ui.button(tr('开启实时陪伴'),{variant:'primary',onClick:()=>latest.running?command('watch-stop'):command('watch-start',-1)});
  go.dataset.snow='live-start';go.disabled=true;
  main.append(portrait,copy,go);
  const bubble=h('div','lv-quote');
  const caption=h('span','lv-source',tr('最近反馈'));
  const line=h('div','lv-line',tr('玩游戏时聊刚才的动作，做文档时留意图表和排版。'));
  bubble.append(caption,line);
  const privacy=h('p','home-note lv-policy','');
  const warning=h('p','snow-error');warning.setAttribute('role','alert');
  panel.append(main,bubble,privacy,warning);
  const choices=group(tr('观察方式'));
  const controls=[],refresh=[];
  function select(name,key,values,descriptions){
    const box=h('div','snow-motions snow-options');
    box.setAttribute('role','group');box.setAttribute('aria-label',name);
    const buttons=values.map(([value,label])=>{
      const b=ui.button(label,{onClick:()=>{
        if(waiting||latest.running)return;
        opts[key]=value;paint();
      }});
      controls.push(b);box.append(b);return b;
    });
    const hint=row(choices,name,'',box);
    refresh.push(()=>{
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(opts[key]===values[i][0])));
      hint.textContent=descriptions[String(opts[key])];
    });
  }
  select(tr('场景'),'mode',[[0,tr('自动')],[1,tr('游戏')],[2,tr('办公')]],{
    0:tr('跟随正在做的事。遇到不认识的软件也会对比前后画面。'),
    1:tr('按游戏节奏观察动作，也留意明确的游戏提示。'),
    2:tr('关注页面结构、排版和编辑进度。')});
  select(tr('观察范围'),'pin',[[false,tr('跟随前台')],[true,tr('只看一个窗口')]],{
    false:tr('切换窗口后丢弃上一段画面，停稳后继续。'),
    true:tr('开启后锁定接下来切入的窗口，切走暂停。')});
  select(tr('本地模型'),'power',[[2,tr('优先 8B')],[0,tr('优先 2B')],[1,tr('轻量')]],{
    2:tr('显存足够时优先用大模型，显存紧张时降级。'),
    0:tr('优先用小模型，降低显存占用。'),
    1:tr('不加载视觉模型，仅识别有限的提示和版面变化。')});
  select(tr('角色反应'),'stage',[[true,tr('动作和气泡')],[false,tr('仅气泡')]],{
    true:tr('随内容配合表情和舞台动作。'),false:tr('保留文字和表情，关闭舞台动作。')});
  const cadence=h('div','snow-presets');
  const presets=[];
  for(const [n,label] of [[15,tr('15 秒')],[30,tr('30 秒')],[60,tr('自动')],[120,tr('2 分钟')]]){
    const b=ui.button(label,{onClick:()=>save(n)});presets.push([n,b]);cadence.append(b);
  }
  const time=row(choices,tr('普通点评间隔'),tr('按实际变化接话，重要提示可提前回应。'),cadence);
  let seconds=15;
  function showTime(n){
    seconds=n;
    time.textContent=tr('当前')+(n===60?tr('约 60–90 秒'):n+tr(' 秒'))+tr('，画面没变化时会安静。可在「尘白桌宠」页自定义。');
    presets.forEach(([v,b])=>b.setAttribute('aria-pressed',String(n===v)));
  }
  async function save(n){
    if(setting)return;setting=true;
    try{const data=await ask('save',n);if(!signal.aborted)showTime(data.seconds);}
    catch{warning.textContent=tr('间隔未保存，请稍后再试。');}
    finally{setting=false;}
  }
  const samples=group(tr('模拟体验'));
  samples.append(h('p','home-note',tr('只用内置画面，不读取真实桌面。选择场景后看桌宠的气泡。')));
  const examples=h('div','snow-motions lv-scenes');
  for(const [i,label] of [[0,tr('PPT 图表')],[1,tr('Word 段落')],[5,tr('平台跳跃')],[4,tr('赛车')],[6,tr('农场')],[3,tr('切换装备')],[2,tr('场景变化')]]){
    const b=ui.button(label,{onClick:()=>{if(!latest.running&&!waiting)command('watch-start',i);}});
    b.dataset.demo=String(i);controls.push(b);examples.append(b);
  }
  samples.append(examples);
  const log=h('details','lv-log');const meta=h('summary',null,tr('本次观察记录'));
  const info=h('div','lv-details');log.append(meta,info);samples.append(log);
  function paint(){
    const s=latest;
    if(s.running)for(const key of Object.keys(opts))if(key in s)opts[key]=s[key];
    for(const update of refresh)update();
    for(const b of controls)b.disabled=!ready||waiting||s.running;
    const demo=s.running&&s.sample>=0;
    const headline=[tr(s.role),tr(s.state)||tr('未开启')].filter(Boolean).join('  ·  ');
    if(state.textContent!==headline)state.textContent=headline;
    badge.textContent=demo?tr('模拟中 · 不读屏'):s.running?tr('本地观察中'):tr('仅本机处理');
    badge.dataset.active=String(!!s.running);
    detail.textContent=[tr(s.detail),s.running?tr(s.profile):''].filter(Boolean).join('  ·  ');
    go.disabled=(!ready&&!s.running)||waiting||!!s.stopping;
    go.textContent=s.stopping?tr('正在停止…'):demo?tr('停止预演'):s.running?tr('停止陪伴'):tr('开启实时陪伴');
    go.dataset.stop=String(!!s.running);
    privacy.textContent=demo?tr('只用内置图像，预演后自动结束。'):
      (opts.pin?tr('只观察锁定窗口的可见区域。'):tr('开启后会跟随前台窗口，可能看到遮挡它的内容。'))+
      tr('画面不保存、不上传。最小化后继续，关闭设置窗口即停止。')+
      (s.running&&!s.hotkey?tr('快捷键被占用，请用上方按钮停止。'):tr('登录或支付前请按 Ctrl + Shift + F9 停止。'));
    const current=[s.seq,!!s.running,s.shown,s.source,s.speech].join('|');
    if(current!==previous){
      previous=current;
      caption.textContent=s.speech?[tr(s.source)||tr('最近反馈'),s.shown?tr('气泡已显示'):tr('仅在此预览')].join('  ·  '):tr('最近反馈');
      line.textContent=s.speech||(s.running?tr('等待值得说的新变化…'):tr('玩游戏时聊刚才的动作，做文档时留意图表和排版。'));
    }
    const description=s.summary||tr('开启后显示本次采样、跳过原因和气泡确认次数。');
    if(info.textContent!==description)info.textContent=description;
  }
  let reading=false;
  async function sync(){
    if(waiting||reading||signal.aborted)return;
    reading=true;const id=version;
    try{
      const s=await ask('watch-status');
      if(signal.aborted||id!==version)return;
      ready=true;latest=s;paint();
    }catch{if(!signal.aborted&&id===version){ready=false;paint();state.textContent=tr('正在等待本地组件');}}
    finally{reading=false;}
  }
  async function command(key,sample){
    if(waiting||(!ready&&key!=='watch-stop')||signal.aborted)return;
    waiting=true;version++;warning.textContent='';paint();
    try{
      const result=await ask(key,key==='watch-start'?{...opts,sample}:undefined);
      if(!signal.aborted){
        latest=result;
        if(key==='watch-start'&&sample>=0){for(let el=root;el;el=el.parentElement)if(el.scrollTop)el.scrollTop=0;}
      }
    }catch{warning.textContent=key==='watch-stop'?tr('停止未确认，请关闭设置窗口或用托盘停止。'):tr('实时陪伴未能启动，请检查桌宠组件是否完整。');}
    finally{waiting=false;if(!signal.aborted){paint();sync();}}
  }
  async function refreshUser(){
    try{
      const [data,who]=await Promise.all([ask('read'),ask('look')]);
      if(signal.aborted)return;
      if(!setting)showTime(data.seconds);
      portrait.hidden=!who?.image;
      if(who?.image)portrait.src=who.image;
    }catch{}
  }
  paint();sync();refreshUser();
  const timer=setInterval(sync,760);
  signal.addEventListener('abort',()=>clearInterval(timer),{once:true});
  window.addEventListener('focus',()=>{sync();refreshUser();},{signal});
}
