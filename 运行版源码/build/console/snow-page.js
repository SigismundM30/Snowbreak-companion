import {tr} from './snow-english.js';
export function mount({root,ui,signal}){
  const {h}=ui;
  const invoke=(action,value)=>window.snowDesktop.invoke(action,value);
  const listen=(el,type,cb)=>el.addEventListener(type,cb,{signal});
  root.classList.add('home');
  const heading=h('header','featureintro');
  const actions=h('div','companion-introacts');
  const issue=h('p','snow-error');
  issue.setAttribute('role','alert');
  function action(key,label,variant){
    const button=ui.button(label,{variant,onClick:async ()=>{
      if(button.disabled)return;
      button.disabled=true;
      issue.textContent='';
      try{
        const result=await invoke(key);
        if(!result?.ok)throw Error();
      }catch{
        issue.textContent=tr('无法打开「')+label+tr('」，请检查桌宠目录是否完整。');
        button.after(issue);
      }finally{
        if(!signal.aborted)button.disabled=false;
      }
    }});
    button.dataset.snow=key;
    return button;
  }
  actions.append(action('guide',tr('新手指引'),'ghost'));
  heading.append(h('h1','pagetitle',tr('尘白桌宠')),actions);
  root.append(heading);

  function section(title){
    const sheet=ui.sheet({title});
    root.append(sheet.el);
    return sheet.body;
  }
  function row(parent,label,note,button){
    const line=h('div','snow-row');
    const words=h('div','snow-copy');
    const name=h('h3','snow-name',label);
    const hint=h('p','home-note',note);
    words.append(name,hint);
    line.append(words,button);
    parent.append(line);
    return {line,name,hint};
  }

  const pet=section(tr('我的角色'));
  const current=row(pet,tr('选择角色'),tr('同一角色换装时会保留她的对话记忆。'),action('picker',tr('切换角色'),'primary'));
  const avatar=h('img','snow-avatar');
  avatar.alt='';avatar.hidden=true;
  current.line.prepend(avatar);
  let loadId=0,actorRevision=0;
  const mealPrompt=tr('挑一份送给她，看看她的反应。');
  const previewPrompt=tr('选择动作，在桌面上查看。');
  async function look(){
    const id=++loadId;
    try{
      const raw=await invoke('look');
      const info={...raw,name:tr(raw.name),personal:raw.personal?.map(tr)};
      if(signal.aborted || id!==loadId)return;
      if((info.name||tr('选择角色'))!==current.name.textContent){
        // A late response must not describe the previous outfit on this one.
        ++actorRevision;
        meal.hint.textContent=mealPrompt;
        hint.textContent=previewPrompt;
      }
      meal.line.hidden=!info.name||!!info.receiver;
      clocks.line.hidden=!!info.receiver;
      current.name.textContent=info.name || tr('选择角色');
      updateMoves(info);
      avatar.hidden=!info.image;
      if(info.image)avatar.src=info.image;
      return info;
    }catch{} // The Core may still be starting. Tools and cadence remain available.
  }
  const house=section(tr('日常陪伴'));
  const buttons=(title)=>{
    const box=h('div','snow-motions snow-options');
    box.setAttribute('role','group');box.setAttribute('aria-label',title);return box;
  };
  const modes=buttons(tr('陪伴模式'));
  const descriptions={
    normal:tr('沿用平时的漫游和互动设置。三个模式都保留原读屏授权和反馈间隔。'),
    game:tr('暂停自主漫游、趣味提醒和舞台表演，减少大动作。保留点播、投喂和已开启的读屏反馈。'),
    office:tr('自由漫游改为小范围活动。已开启的窗口互动仍有效，可选择休息提醒。')
  };
  const modeRow=row(house,tr('陪伴模式'),descriptions.normal,modes);
  const schedule=ui.button(tr('开启作息'),{onClick:()=>setRoutine('life',!config.life)});
  schedule.dataset.routine='life';
  const clocks=row(house,tr('角色作息'),tr('按当地时间调整动作概率，有时会连演。关闭后仍会随机待机。'),schedule);
  const remind=ui.button(tr('开启提醒'),{onClick:()=>setRoutine('breaks',!config.breaks)});
  remind.dataset.routine='breaks';
  const breaks=row(house,tr('休息提醒'),tr('办公模式每 45 分钟提醒一次，忙碌时跳过。'),remind);
  breaks.line.hidden=true;
  const desk=buttons(tr('位置操作'));
  const home=row(house,tr('桌面位置'),tr('先记住常用位置。临时让开后，点「归位」即可回去。'),desk);
  const prefsNote=h('p','snow-error');
  prefsNote.setAttribute('role','status');house.append(prefsNote);
  let config={mode:'normal',life:true,breaks:false},revisionPrefs=0,saving=false;
  function showPrefs(data){
    if(!data||!Object.hasOwn(descriptions,data.mode))throw Error();
    config=data;
    for(const b of modes.children)b.setAttribute('aria-pressed',String(b.dataset.mode===config.mode));
    modeRow.hint.textContent=descriptions[config.mode];
    schedule.textContent=config.life?tr('作息已开启'):tr('作息已关闭');
    remind.textContent=config.breaks?tr('提醒已开启'):tr('提醒已关闭');
    schedule.setAttribute('aria-pressed',String(config.life));
    remind.setAttribute('aria-pressed',String(config.breaks));
    breaks.line.hidden=config.mode!=='office';
  }
  async function setRoutine(key,value){
    if(saving||signal.aborted)return;
    const rev=++revisionPrefs;
    const buttons=[...modes.children,schedule,remind];
    if(key){saving=true;for(const b of buttons)b.disabled=true}
    try{
      const prefs=await invoke(key?'configure':'routine',key?{key,value}:undefined);
      if(signal.aborted||rev!==revisionPrefs)return;
      showPrefs(prefs);prefsNote.textContent='';
    }catch{
      if(!signal.aborted&&rev===revisionPrefs)prefsNote.textContent=key?tr('未能保存，原设置未改变。'):tr('读取陪伴设置失败，请重新打开此页。');
    }finally{if(key){saving=false;for(const b of buttons)b.disabled=false}}
  }
  for(const [mode,title] of [['normal',tr('日常')],['game',tr('安静陪玩')],['office',tr('办公陪伴')]]){
    const b=ui.button(title,{onClick:()=>setRoutine('mode',mode)});
    b.dataset.mode=mode;modes.append(b);
  }
  const food=buttons(tr('点心盒'));
  const meal=row(pet,tr('点心盒'),mealPrompt,food);
  meal.line.hidden=true;
  let activeOrder=false;
  function command(box,entry,kind,id,title,ok){
    const btn=ui.button(title,{onClick:async()=>{
      if(activeOrder||pending||signal.aborted)return;
      const who=current.name.textContent,revision=actorRevision;
      const relevant=()=>!signal.aborted&&(kind!=='food'||revision===actorRevision);
      activeOrder=true;entry.hint.textContent=tr('正在发送…');
      for(const b of [...desk.children,...food.children])b.disabled=true;
      try{
        if(kind==='food'){
          const latest=await look();
          if(signal.aborted)return;
          if(!latest?.name||latest.receiver||latest.name!==who||revision!==actorRevision){
            entry.hint.textContent=tr('角色已切换，请重新选择。');return;
          }
        }
        const receipt=await invoke(kind,id);
        if(relevant())entry.hint.textContent=receipt?.ok?ok:tr('桌宠未就绪或正在忙，请稍候再试。');
      }catch{if(relevant())entry.hint.textContent=tr('发送失败，请确认尘白桌宠正在桌面显示。')}
      finally{activeOrder=false;for(const b of [...desk.children,...food.children])b.disabled=false}
    }});
    btn.dataset[kind]=id;box.append(btn);
  }
  for(const [id,title] of [['meat',tr('烤肉')],['veg',tr('蔬菜')],['dumpling',tr('饺子')],['cake',tr('蛋糕')],['coffee',tr('咖啡')]])
    command(food,meal,'food',id,title,tr('送出了')+title+tr('，看看她的反应吧。'));
  for(const [id,title,note] of [
    ['remember',tr('记住这里'),tr('已记住当前位置。')],['avoid',tr('让开一下'),tr('已请桌宠向屏幕边缘避让。')],
    ['home',tr('归位'),tr('已请求桌宠回到记忆的位置。')],['primary',tr('回主屏'),tr('已请求桌宠回到主屏。')]])
    command(desk,home,'desk',id,title,note);
  // Keep one-click actions next to the current portrait.
  current.line.after(meal.line);
  showPrefs(config);
  const moves=h('div','snow-motions');
  moves.setAttribute('role','group');
  moves.setAttribute('aria-label',tr('动作预览'));
  const {hint}=row(pet,tr('动作预览'),previewPrompt,moves);
  hint.dataset.snow='preview-status';
  hint.setAttribute('role','status');
  const retry=tr('桌宠未显示或正在忙，请稍候再试。');
  let pending=false;
  async function preview(word,label,slot){
    if(pending||activeOrder||signal.aborted)return;
    const revision=actorRevision;
    pending=true;
    for(const button of [...moves.children,...personal.children,...routines.children])button.disabled=true;
    hint.textContent=tr('正在发送「')+label+(tr('」…'));
    try{
      // The picker can update the outfit before this window regains focus.
      // A numbered slot on that outfit may mean a completely different act.
      if(slot!==undefined){
        const latest=await look();
        if(signal.aborted)return;
        if(!latest){hint.textContent=retry;return}
        if(revision!==actorRevision||latest.personal?.[slot]!==label){
          hint.textContent=tr('衣装已更换，请重新选择动作。');
          return;
        }
      }
      const receipt=await invoke('preview',word);
      if(!signal.aborted&&revision===actorRevision)hint.textContent=receipt?.ok?tr('已发送「')+label+tr('」，请看桌面。'):retry;
    }catch{
      if(!signal.aborted&&revision===actorRevision)hint.textContent=retry;
    }finally{
      pending=false;
      if(!signal.aborted)for(const button of [...moves.children,...personal.children,...routines.children])button.disabled=false;
    }
  }
  for(const [word,label] of [['walk',tr('散步')],['run',tr('小跑')]]){
    const button=ui.button(label,{onClick:()=>preview(word,label)});
    button.dataset.snow=word;
    moves.append(button);
  }
  const personal=h('div','snow-motions');
  personal.setAttribute('role','group');
  personal.setAttribute('aria-label',tr('专属待机'));
  const unique=row(pet,tr('专属待机'),tr('每套 4 个。空闲时会和通用动作一起随机播放，也可以点播。'),personal);
  unique.line.hidden=true;
  const shelf=h('div','snow-shelf');
  const tabs=h('div','snow-motions snow-tabs');
  const routines=h('div','snow-motions snow-routines');
  for(const [el,title] of [[tabs,tr('通用待机分类')],[routines,tr('通用待机')]]){
    el.setAttribute('role','group');el.setAttribute('aria-label',title);
  }
  shelf.append(tabs,routines);
  const library=row(pet,tr('通用待机'),'',shelf);
  library.line.hidden=true;
  let active=0,groups=[],signature='';
  function choose(i){
    active=i;
    for(const [n,tab] of Array.from(tabs.children).entries())tab.setAttribute('aria-pressed',String(n===i));
    routines.replaceChildren();
    for(const {key,name} of groups[i]?.items||[]){
      const button=ui.button(tr(name),{onClick:()=>preview(key,tr(name))});
      button.dataset.snow=key;button.disabled=pending;
      routines.append(button);
    }
  }
  function updateMoves(info){
    const data=info.receiver?[]:info.common||[];
    const key=JSON.stringify(data);
    library.line.hidden=!data.length;
    if(key!==signature){
      signature=key;groups=data;
      tabs.replaceChildren();
      for(const [n,group] of groups.entries()){
        const button=ui.button(tr(group.tab),{variant:'ghost',onClick:()=>choose(n)});
        button.dataset.snowTab=String(n);
        tabs.append(button);
      }
      library.hint.textContent=tr('共 ')+data.reduce((n,g)=>n+g.items.length,0)+tr(' 种。低动态时只点播，游戏模式会减少动作。');
      if(groups.length)choose(Math.min(active,groups.length-1));else routines.replaceChildren();
    }
    const names=info.receiver?[]:info.personal||[];
    unique.line.hidden=!names.length;
    if(names.join()===Array.from(personal.children,b=>b.textContent).join())return;
    personal.replaceChildren();
    for(const [i,label] of names.entries()){
      const word=['habitOne','habitTwo','habitThree','habitFour'][i];
      const button=ui.button(label,{onClick:()=>preview(word,label,i)});
      button.dataset.snow=word;button.disabled=pending;
      personal.append(button);
    }
  }
  row(pet,tr('趣味交互'),tr('设置鼠标停留、窗口靠近和文件投喂时的动作与台词。'),action('fun',tr('互动设置')));

  const watch=section(tr('屏幕陪伴'));
  row(watch,tr('实时陪伴'),tr('跟随游戏、文档和其他前台窗口。进入设置后手动开启。'),ui.button(tr('实时陪伴设置'),{variant:'primary',onClick:()=>{location.hash='#/snowlive'}}));
  const wrap=h('div','snow-cadence');
  watch.append(wrap);
  const title=h('div','snow-title');
  const status=h('span','snow-current');
  status.setAttribute('role','status');
  const label=h('label','snow-name',tr('读屏反馈间隔'));
  label.htmlFor='snow-interval';
  title.append(label,status);
  const toolbar=h('div','snow-toolbar');
  const presets=h('div','snow-presets');
  const presetsMap=new Map();
  for(const [n,text] of [[15,tr('15 秒')],[30,tr('30 秒')],[60,tr('自动 · 60–90 秒')],[120,tr('2 分钟')]]){
    const button=ui.button(text,{onClick:()=>save(n)});
    button.dataset.seconds=String(n);
    presetsMap.set(n,button);
    presets.append(button);
  }
  const custom=h('div','snow-custom');
  const input=ui.input();
  Object.assign(input,{id:label.htmlFor,type:'text',inputMode:'numeric',autocomplete:'off'});
  input.dataset.snow='seconds';
  input.setAttribute('aria-describedby','snow-hint');
  const apply=ui.button(tr('应用'),{onClick:()=>save(input.value.trim())});
  apply.dataset.snow='save';
  custom.append(input,h('span',null,tr('秒')),apply);
  toolbar.append(presets,custom);
  const note=h('p','home-note',tr('自定义 15–300 秒。填 60 使用自动档，显卡繁忙时会稍后回应。'));
  note.id='snow-hint';
  const warning=h('p','snow-error');
  warning.setAttribute('role','alert');
  wrap.append(title,toolbar,note,warning);
  row(watch,tr('模型看屏'),tr('可看一次或定时 30 分钟。每次授权后才会把截图发给所选模型。定时需在看屏面板单独停止。'),action('peek',tr('打开看屏反馈')));

  const readFailure=tr('无法读取间隔，请检查便携目录。');
  let currentValue=null, dirty=false, busy=false, revision=0;
  function show(n,updated){
    if(signal.aborted)return;
    currentValue=n;
    if(!dirty)input.value=String(n);
    status.textContent=(updated?tr('已保存 · '):tr('当前 · '))+(n===60?tr('自动'):n+tr(' 秒'));
    for(const [seconds,button] of presetsMap)button.setAttribute('aria-pressed',String(n===seconds));
  }
  function lock(yes){
    busy=yes;apply.disabled=input.disabled=yes;
    for(const button of presetsMap.values())button.disabled=yes;
  }
  async function read(){
    if(busy)return;
    const request=++revision;
    try{
      const {seconds}=await invoke('read');
      if(request!==revision || signal.aborted)return;
      if(warning.textContent===readFailure)warning.textContent='';
      if(!dirty || seconds!==currentValue)show(seconds,false);
    }catch{
      if(request===revision && !signal.aborted)warning.textContent=readFailure;
    }
  }
  async function save(raw){
    if(busy)return;
    const n=Number(raw);
    if(!/^\d+$/.test(String(raw)) || !Number.isInteger(n) || n<15 || n>300){
      input.setAttribute('aria-invalid','true');
      warning.textContent=tr('请输入 15 到 300 之间的整数，原间隔未改变。');
      return;
    }
    ++revision;
    lock(true);
    try{
      const {seconds}=await invoke('save',n);
      if(signal.aborted)return;
      dirty=false;
      warning.textContent='';
      input.removeAttribute('aria-invalid');
      show(seconds,true);
    }catch{
      if(!signal.aborted)warning.textContent=tr('未能保存，请检查便携目录是否可写。');
    }finally{lock(false)}
  }
  listen(input,'input',()=>{dirty=true;warning.textContent='';input.removeAttribute('aria-invalid')});
  listen(input,'keydown',e=>{
    if(e.isComposing)return;
    if(e.key==='Enter'){e.preventDefault();save(input.value.trim())}
    if(e.key==='Escape' && currentValue!==null){
      dirty=false;warning.textContent='';input.removeAttribute('aria-invalid');show(currentValue,false);
    }
  });
  const reload=()=>{read();look();setRoutine()};
  listen(window,'focus',reload);
  reload();
}
