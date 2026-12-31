'use strict';
const byId=id=>document.getElementById(id);
const api=window.snowGuide;
const nav=document.querySelector('nav');
let page=0,role=0,hoverTimer,scene='game',state={};
const pages=[
  {tab:'初次见面',title:'你好，分析员！',intro:'我会陪在你的桌面上。先记住一个入口，以后换人、聊天、看屏都从这里开始。',
   points:[
    '看向任务栏右下角，找到 <b>Coopanion</b> 图标。没看到时，点时钟旁的 <b>∧</b> 展开隐藏图标。',
    '<b>右键图标</b> 打开菜单。桌宠不见了，选 <b>显示桌宠</b>。想结束运行，选 <b>退出</b>。'
   ],note:'以后想重看这份教程，右键托盘图标，选择「新手指引」。'},
  {tab:'选人换装',title:'今天想和谁一起？',intro:'在示范区点一下名字，先看看不同角色。这里的选择只影响本次教程。',
   points:[
    '实际换人时，打开 <b>切换角色</b>，输入角色名或衣装名，点一下卡片就能切换。',
    '<b>换装</b> 延续同一人的性格。<b>换人</b> 会改变语气和称呼。试试里芙的「分析员」和辰星的「郎君」。'
   ],note:'有些角色只有人设，在「通讯」里会以带名字的终端出现。',action:'picker',label:'打开切换角色'},
  {tab:'桌面互动',title:'试试摸摸她的头',intro:'点她的头顶、脸颊或小手，看看她怎么回应。也可以把鼠标停在她身上一秒，等她招手。',
   points:[
    '回到桌面，按住她拖动就能挪位置。试试把窗口边缘移到她身旁，或拖文件给她，原件会留在原处。',
    '在 <b>趣味交互 · SO1</b> 里，可以试播动作、自定义台词，或开启桌面新增文件和 QQ 闪烁提醒。'
   ],note:'桌宠点不动时，右键托盘图标，检查是否开启了鼠标穿透。',action:'fun',label:'打开趣味交互'},
  {tab:'聊天设置',title:'和她聊聊今天的事',intro:'把鼠标移到桌宠身上，点工具栏里的 <b>打字对话</b>。输入想说的话，再按 <b>Enter</b> 发送。',
   points:[
    '想自由聊天，先到 <b>连接模型 / API</b> 选择模型并按提示配置。已有可用配置就能直接聊。',
    '外部模型会收到对话内容，可能产生费用。不要在聊天中发送密钥或私人资料。'
   ],note:'不接入聊天模型也能换装、玩桌面互动和使用本地实时陪伴。',action:'chat',label:'打开模型设置'},
  {tab:'实时陪伴',title:'让她跟着当前画面接话',intro:'右键角色点 <b>实时陪伴</b>。在设置里可先选 <b>模拟体验</b>，不读取实际窗口。',
   points:[
    '点 <b>开启实时陪伴</b> 后，默认跟随前台。玩游戏、做演示和写文档时都能接话。最小化设置继续，关闭设置停止。',
    '画面在本机处理。输入密码或付款前，先点 <b>停止陪伴</b>，或按 <span class="keys"><kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>F9</kbd></span>。'
   ],note:'另一个入口「看屏反馈」经你授权后，会把截图发给外部模型。',action:'live',label:'前往实时陪伴'}
];
const greetings=['分析员，我在。','本小姐来啦！','郎君，今日的绳结，系在这里可好？'];
const chat=['我在听，慢慢说。','说吧，本小姐听着呢！','郎君，请讲。我会记得。'];
const touches=[['head','摸头',16],['cheek','戳脸',17],['hand','牵手',34],['wave','招手',37]];
const counts={};
let busy=false;
const tabs=pages.map((s,i)=>{
  const el=document.createElement('button');
  el.innerHTML='<span></span>'+s.tab;
  el.addEventListener('click',()=>go(i));
  nav.append(el);
  return el;
});
function pose(text,frame){
  const pet=byId('pet');
  pet.alt=samples[role].name;
  pet.src=samples[role].id+frame+'.png';
  byId('bubble').textContent=text;
}
function segment(choices,active,select){
  for(const [key,name] of choices){
    const b=document.createElement('button');
    b.textContent=name;b.dataset.key=key;
    b.setAttribute('aria-pressed',String(active===key));
    b.addEventListener('click',()=>{
      for(const el of byId('sample').querySelectorAll('button'))el.setAttribute('aria-pressed',String(el===b));
      select(key);
    });
    byId('sample').append(b);
  }
}
function react(key){
  clearTimeout(hoverTimer);
  const lines=samples[role].lines[key];
  const counter=role+key;
  const index=counts[counter]||0;
  counts[counter]=index+1;
  pose(lines[index%lines.length],touches.find(t=>t[0]===key)[2]);
}
byId('pet').addEventListener('pointerenter',()=>{
  if(page!==2)return;
  clearTimeout(hoverTimer);
  hoverTimer=setTimeout(()=>{
    if(page===2)byId('sample').querySelector('[data-key="wave"]').click();
  },1000);
});
byId('pet').addEventListener('pointerleave',()=>clearTimeout(hoverTimer));
byId('pet').addEventListener('click',e=>{
  if(page!==2)return;
  const box=e.currentTarget.getBoundingClientRect(),y=(e.clientY-box.top)/box.height;
  const key=y<.37?'head':y<.62?'cheek':'hand';
  byId('sample').querySelector('[data-key="'+key+'"]').click();
});
function showScene(key){
  scene=key;
  const line=key==='game'?['胜利。漂亮，分析员。','赢啦！这一局真漂亮！','郎君，过关的这一刻，值得记下。'][role]:
    ['已保存，放心。','存好啦！这下踏实了吧。','郎君，有了柱状图，差别就清楚了。'][role];
  pose(line,key==='game'?37:16);
}
function preview(){
  const sample=byId('sample');sample.replaceChildren();
  switch(page){
    case 0:
      pose('分析员，我在这边！',37);
      sample.innerHTML='<span class="tray"><img alt="托盘图标" src="tray.png">Coopanion</span>';
      break;
    case 1:
      pose(greetings[role],1);
      segment(samples.map((s,i)=>[i,s.name]),role,i=>{role=i;pose(greetings[i],1);});
      break;
    case 2:
      pose('点点看，我会回应你。',1);
      segment(touches,null,react);
      break;
    case 3:
      pose(chat[role],17);sample.textContent='对话示例 · 不调用模型';
      break;
    case 4:
      showScene(scene);
      segment([['game','游戏示例'],['work','办公示例']],scene,showScene);
      break;
  }
}
function copy(){
  const p=pages[page];
  let note=p.note;
  if(page===2 && state.through)note='当前已开启鼠标穿透。右键托盘图标，选择「停用鼠标穿透」后再试。';
  if(page===3 && state.running && state.missing===false)
    note='启动时已检测到模型配置。教程不会发送消息或测试连接。';
  if(page===3 && state.running && state.missing===true)
    note='启动时尚未配置聊天模型。你仍可使用换装、互动和本地实时陪伴。';
  byId('copy').innerHTML='<h1>'+p.title+'</h1><p>'+p.intro+'</p><ul>'+p.points.map(x=>'<li>'+x+'</li>').join('')+'</ul><p class="note">'+note+'</p>';
}
function go(i){
  if(i<0||i>=pages.length)return;
  clearTimeout(hoverTimer);
  page=i;
  document.body.dataset.page=String(page);
  tabs.forEach((tab,k)=>{
    if(k===i)tab.setAttribute('aria-current','step');else tab.removeAttribute('aria-current');
    tab.classList.toggle('past',k<i);tab.firstElementChild.textContent=k<i?'✓':k+1;
  });
  byId('result').textContent='';
  const p=pages[i],last=i===pages.length-1;
  byId('shortcut').hidden=!p.action;
  byId('launch').textContent=p.label||'';
  byId('step').textContent='第 '+(i+1)+' / '+pages.length+' 步';
  byId('skip').hidden=last;byId('prev').hidden=i===0;
  byId('next').textContent=last?'完成教程':'下一步';
  byId('next').title=last?'关闭指引，不会开启看屏':'下一步（→）';
  byId('next').classList.toggle('done',last);
  preview();copy();
  document.querySelector('main').scrollTop=0;
}
byId('skip').onclick=()=>api.close();
byId('prev').onclick=()=>go(page-1);
byId('next').onclick=()=>page===pages.length-1?api.close():go(page+1);
byId('launch').onclick=async()=>{
  const i=page;
  if(busy||!pages[i].action)return;
  busy=true;byId('launch').disabled=true;byId('result').textContent='';
  try{
    if(!await api.launch(pages[i].action))throw new Error();
  }catch{if(i===page)byId('result').textContent='未能打开，请检查程序文件。';}
  finally{busy=false;byId('launch').disabled=false;}
};
window.addEventListener('keydown',e=>{
  if(e.altKey || e.ctrlKey || e.metaKey || e.repeat)return;
  if(e.key==='ArrowLeft')go(page-1);
  else if(e.key==='ArrowRight')go(page+1);
  else if(e.key==='Escape')api.close();
  else return;
  e.preventDefault();
});
async function refresh(){try{state=await api.status()||{};copy();}catch{}}
window.addEventListener('focus',refresh);
go(0);refresh();api.mounted();
