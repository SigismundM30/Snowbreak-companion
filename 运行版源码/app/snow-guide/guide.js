'use strict';
const english=new URLSearchParams(location.search).get('lang')==='en';
const labels={
  "初次见面": "Welcome",
  "你好，分析员！": "Hello, Adjutant!",
  "我会陪在你的桌面上。先记住一个入口，以后换人、聊天、看屏都从这里开始。": "I’ll keep you company on your desktop. Start with the tray menu for characters, chat and screen features.",
  "看向任务栏右下角，找到 <b>Coopanion</b> 图标。没看到时，点时钟旁的 <b>∧</b> 展开隐藏图标。": "Look for <b>Coopanion</b> by the clock on the taskbar. Click <b>∧</b> to reveal hidden icons.",
  "<b>右键图标</b> 打开菜单。桌宠不见了，选 <b>显示桌宠</b>。想结束运行，选 <b>退出</b>。": "<b>Right-click the icon</b> to show your companion again or quit the app.",
  "以后想重看这份教程，右键托盘图标，选择「新手指引」。": "To replay this guide, right-click the tray icon and open Getting Started.",
  "选人换装": "Outfits",
  "今天想和谁一起？": "Who’s joining you?",
  "在示范区点一下名字，先看看不同角色。这里的选择只影响本次教程。": "Choose a name in the preview. This only changes the example in this guide.",
  "实际换人时，打开 <b>切换角色</b>，输入角色名或衣装名，点一下卡片就能切换。": "Open <b>Switch character</b>, search by character or outfit, then select a card.",
  "<b>换装</b> 延续同一人的性格。<b>换人</b> 会改变语气和称呼。试试里芙的「分析员」和辰星的「郎君」。": "<b>Outfits</b> share a personality. <b>Characters</b> have their own voices. Lyfe calls you Adjutant and Fenny calls you Darling.",
  "有些角色只有人设，在「通讯」里会以带名字的终端出现。": "In Comms, two characters appear as terminals with their names.",
  "打开切换角色": "Switch character",
  "桌面互动": "Interact",
  "试试摸摸她的头": "Try a head pat",
  "点她的头顶、脸颊或小手，看看她怎么回应。也可以把鼠标停在她身上一秒，等她招手。": "Tap her head, cheek or hand to see her reaction. Hover for a second to get a wave.",
  "回到桌面，按住她拖动就能挪位置。试试把窗口边缘移到她身旁，或拖文件给她，原件会留在原处。": "Drag her to move her. Try bringing a window close, or dropping a file on her. The original file stays put.",
  "在 <b>趣味交互 · SO1</b> 里，可以试播动作、自定义台词，或开启桌面新增文件和 QQ 闪烁提醒。": "Open <b>Interactions</b> to preview actions, write custom lines or enable new desktop file and QQ alerts.",
  "桌宠点不动时，右键托盘图标，检查是否开启了鼠标穿透。": "If clicks pass through her, check click-through mode in the tray menu.",
  "打开趣味交互": "Open interactions",
  "聊天设置": "Chat",
  "和她聊聊今天的事": "Tell her about your day",
  "把鼠标移到桌宠身上，点工具栏里的 <b>打字对话</b>。输入想说的话，再按 <b>Enter</b> 发送。": "Hover over your companion and choose the text chat tool. Type a message and press <b>Enter</b>.",
  "想自由聊天，先到 <b>连接模型 / API</b> 选择模型并按提示配置。已有可用配置就能直接聊。": "Open <b>model settings</b> to choose and connect a provider. Already connected? You can start chatting.",
  "外部模型会收到对话内容，可能产生费用。不要在聊天中发送密钥或私人资料。": "External providers receive your messages and may charge fees. Never send API keys or private details in chat.",
  "不接入聊天模型也能换装、玩桌面互动和使用本地实时陪伴。": "Outfits, desktop interactions and Live Companion work without a chat model.",
  "打开模型设置": "Open model settings",
  "实时陪伴": "Live",
  "让她跟着当前画面接话": "Reactions to your screen",
  "右键角色点 <b>实时陪伴</b>。在设置里可先选 <b>模拟体验</b>，不读取实际窗口。": "Right-click your companion and select <b>Live Companion</b>. Try a demo first without sharing your screen.",
  "点 <b>开启实时陪伴</b> 后，默认跟随前台。玩游戏、做演示和写文档时都能接话。最小化设置继续，关闭设置停止。": "When you click <b>Start Live Companion</b>, she follows the active window. Minimizing settings keeps it running. Closing settings stops it.",
  "画面在本机处理。输入密码或付款前，先点 <b>停止陪伴</b>，或按 <span class=\"keys\"><kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>F9</kbd></span>。": "Frames stay on your device. Before signing in or paying, click <b>Stop watching</b> or press <span class=\"keys\"><kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>F9</kbd></span>.",
  "另一个入口「看屏反馈」经你授权后，会把截图发给外部模型。": "The separate screen feedback tool can send screenshots to an external model with your permission.",
  "前往实时陪伴": "Open Live Companion",
  "分析员，我在。": "I’m here, Adjutant.",
  "本小姐来啦！": "Here I am, Darling!",
  "郎君，今日的绳结，系在这里可好？": "My dear, shall I tie the knot here?",
  "我在听，慢慢说。": "I’m listening. Take your time.",
  "说吧，本小姐听着呢！": "Go on, Darling. I’m all ears!",
  "郎君，请讲。我会记得。": "Go ahead, my dear. I’ll remember.",
  "摸头": "Pat head",
  "戳脸": "Poke cheek",
  "牵手": "Hold hands",
  "招手": "Wave",
  "胜利。漂亮，分析员。": "Victory. Nice work, Adjutant.",
  "赢啦！这一局真漂亮！": "We won! What a game, Darling!",
  "郎君，过关的这一刻，值得记下。": "My dear, this win is worth remembering.",
  "已保存，放心。": "Saved. You can relax.",
  "存好啦！这下踏实了吧。": "Saved it! Feel better now?",
  "郎君，有了柱状图，差别就清楚了。": "That bar chart makes it clear, my dear.",
  "分析员，我在这边！": "Over here, Adjutant!",
  "<span class=\"tray\"><img alt=\"托盘图标\" src=\"tray.png\">Coopanion</span>": "<span class=\"tray\"><img alt=\"Tray icon\" src=\"tray.png\">Coopanion</span>",
  "点点看，我会回应你。": "Go on, give me a tap.",
  "对话示例 · 不调用模型": "Chat demo · No model call",
  "游戏示例": "Game demo",
  "办公示例": "Work demo",
  "当前已开启鼠标穿透。右键托盘图标，选择「停用鼠标穿透」后再试。": "Click-through mode is on. Turn it off in the tray menu, then try again.",
  "启动时已检测到模型配置。教程不会发送消息或测试连接。": "A chat model is configured. This guide does not send messages or test the connection.",
  "启动时尚未配置聊天模型。你仍可使用换装、互动和本地实时陪伴。": "No chat model was configured at launch. Outfits, interactions and Live Companion are still available.",
  "第 ": "Step ",
  " 步": "",
  "完成教程": "Finish",
  "下一步": "Next",
  "关闭指引，不会开启看屏": "Close the guide without starting screen access",
  "下一步（→）": "Next (→)",
  "未能打开，请检查程序文件。": "Could not open this tool. Check the app files.",
  "尘白桌宠 · 新手指引": "Snowbreak · Getting Started",
  "尘白桌宠": "Snowbreak",
  "新手指引": "Getting Started",
  "关闭后可从托盘再次打开（Esc）": "Reopen from the tray at any time (Esc)",
  "跳过教程": "Skip",
  "选择教程步骤": "Select a step",
  "本地示范": "Offline preview",
  "里芙": "Lyfe",
  "上一步（←）": "Back (←)",
  "上一步": "Back"
};
function tr(value){return english && Object.hasOwn(labels,value)?labels[value]:value;}
// Translate the authored HTML before controls, reactions or user data are loaded.
if(english){
  document.documentElement.lang='en';
  const nodes=document.createTreeWalker(document.documentElement,NodeFilter.SHOW_TEXT);
  for(let n=nodes.nextNode();n;n=nodes.nextNode()){
    const key=n.data.trim();
    if(key && Object.hasOwn(labels,key))n.data=n.data.replace(key,labels[key]);
  }
  for(const node of document.querySelectorAll('[title],[placeholder],[aria-label],[alt]')){
    for(const attr of ['title','placeholder','aria-label','alt']){
      if(node.hasAttribute(attr))node.setAttribute(attr,tr(node.getAttribute(attr)));
    }
  }
}
const sampleLines=[
  {head:['Mm. A little longer.','You messed up my hair. Help me fix it?'],cheek:['Is there something on my face?','That tickles. Don’t laugh, Adjutant.'],hand:['Here. Hold tight.','I’m right here.'],wave:['I’m here, Adjutant.']},
  {head:['Watch my pigtails, Darling!','Well? Don’t stop now!'],cheek:['Is it really that fun, Darling?','Hey! I just put on blush!'],hand:['Hold on, Darling. Don’t get lost!','High five! I’m waiting!'],wave:['Over here, Darling!']},
  {head:['I’ll remember that, my dear.','Fixing my hair? Thank you.'],cheek:['Am I blushing?','Did you find my beauty mark?'],hand:['I’ll remember this moment.','Let’s tie a knot together, my dear.'],wave:['Shall we read together, my dear?']}
];
const byId=id=>document.getElementById(id);
const api=window.snowGuide;
const nav=document.querySelector('nav');
let page=0,role=0,hoverTimer,scene='game',state={};
const pages=[
  {tab:tr('初次见面'),title:tr('你好，分析员！'),intro:tr('我会陪在你的桌面上。先记住一个入口，以后换人、聊天、看屏都从这里开始。'),
   points:[
    tr('看向任务栏右下角，找到 <b>Coopanion</b> 图标。没看到时，点时钟旁的 <b>∧</b> 展开隐藏图标。'),
    tr('<b>右键图标</b> 打开菜单。桌宠不见了，选 <b>显示桌宠</b>。想结束运行，选 <b>退出</b>。')
   ],note:tr('以后想重看这份教程，右键托盘图标，选择「新手指引」。')},
  {tab:tr('选人换装'),title:tr('今天想和谁一起？'),intro:tr('在示范区点一下名字，先看看不同角色。这里的选择只影响本次教程。'),
   points:[
    tr('实际换人时，打开 <b>切换角色</b>，输入角色名或衣装名，点一下卡片就能切换。'),
    tr('<b>换装</b> 延续同一人的性格。<b>换人</b> 会改变语气和称呼。试试里芙的「分析员」和辰星的「郎君」。')
   ],note:tr('有些角色只有人设，在「通讯」里会以带名字的终端出现。'),action:'picker',label:tr('打开切换角色')},
  {tab:tr('桌面互动'),title:tr('试试摸摸她的头'),intro:tr('点她的头顶、脸颊或小手，看看她怎么回应。也可以把鼠标停在她身上一秒，等她招手。'),
   points:[
    tr('回到桌面，按住她拖动就能挪位置。试试把窗口边缘移到她身旁，或拖文件给她，原件会留在原处。'),
    tr('在 <b>趣味交互 · SO1</b> 里，可以试播动作、自定义台词，或开启桌面新增文件和 QQ 闪烁提醒。')
   ],note:tr('桌宠点不动时，右键托盘图标，检查是否开启了鼠标穿透。'),action:'fun',label:tr('打开趣味交互')},
  {tab:tr('聊天设置'),title:tr('和她聊聊今天的事'),intro:tr('把鼠标移到桌宠身上，点工具栏里的 <b>打字对话</b>。输入想说的话，再按 <b>Enter</b> 发送。'),
   points:[
    tr('想自由聊天，先到 <b>连接模型 / API</b> 选择模型并按提示配置。已有可用配置就能直接聊。'),
    tr('外部模型会收到对话内容，可能产生费用。不要在聊天中发送密钥或私人资料。')
   ],note:tr('不接入聊天模型也能换装、玩桌面互动和使用本地实时陪伴。'),action:'chat',label:tr('打开模型设置')},
  {tab:tr('实时陪伴'),title:tr('让她跟着当前画面接话'),intro:tr('右键角色点 <b>实时陪伴</b>。在设置里可先选 <b>模拟体验</b>，不读取实际窗口。'),
   points:[
    tr('点 <b>开启实时陪伴</b> 后，默认跟随前台。玩游戏、做演示和写文档时都能接话。最小化设置继续，关闭设置停止。'),
    tr('画面在本机处理。输入密码或付款前，先点 <b>停止陪伴</b>，或按 <span class="keys"><kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>F9</kbd></span>。')
   ],note:tr('另一个入口「看屏反馈」经你授权后，会把截图发给外部模型。'),action:'live',label:tr('前往实时陪伴')}
];
const greetings=[tr('分析员，我在。'),tr('本小姐来啦！'),tr('郎君，今日的绳结，系在这里可好？')];
const chat=[tr('我在听，慢慢说。'),tr('说吧，本小姐听着呢！'),tr('郎君，请讲。我会记得。')];
const touches=[['head',tr('摸头'),16],['cheek',tr('戳脸'),17],['hand',tr('牵手'),34],['wave',tr('招手'),37]];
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
  pet.alt=english?samples[role].id:samples[role].name;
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
  const lines=english?sampleLines[role][key]:samples[role].lines[key];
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
  const line=key==='game'?[tr('胜利。漂亮，分析员。'),tr('赢啦！这一局真漂亮！'),tr('郎君，过关的这一刻，值得记下。')][role]:
    [tr('已保存，放心。'),tr('存好啦！这下踏实了吧。'),tr('郎君，有了柱状图，差别就清楚了。')][role];
  pose(line,key==='game'?37:16);
}
function preview(){
  const sample=byId('sample');sample.replaceChildren();
  switch(page){
    case 0:
      pose(tr('分析员，我在这边！'),37);
      sample.innerHTML=tr('<span class="tray"><img alt="托盘图标" src="tray.png">Coopanion</span>');
      break;
    case 1:
      pose(greetings[role],1);
      segment(samples.map((s,i)=>[i,english?s.id:s.name]),role,i=>{role=i;pose(greetings[i],1);});
      break;
    case 2:
      pose(tr('点点看，我会回应你。'),1);
      segment(touches,null,react);
      break;
    case 3:
      pose(chat[role],17);sample.textContent=tr('对话示例 · 不调用模型');
      break;
    case 4:
      showScene(scene);
      segment([['game',tr('游戏示例')],['work',tr('办公示例')]],scene,showScene);
      break;
  }
}
function copy(){
  const p=pages[page];
  let note=p.note;
  if(page===2 && state.through)note=tr('当前已开启鼠标穿透。右键托盘图标，选择「停用鼠标穿透」后再试。');
  if(page===3 && state.running && state.missing===false)
    note=tr('启动时已检测到模型配置。教程不会发送消息或测试连接。');
  if(page===3 && state.running && state.missing===true)
    note=tr('启动时尚未配置聊天模型。你仍可使用换装、互动和本地实时陪伴。');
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
  byId('step').textContent=tr('第 ')+(i+1)+' / '+pages.length+tr(' 步');
  byId('skip').hidden=last;byId('prev').hidden=i===0;
  byId('next').textContent=last?tr('完成教程'):tr('下一步');
  byId('next').title=last?tr('关闭指引，不会开启看屏'):tr('下一步（→）');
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
  }catch{if(i===page)byId('result').textContent=tr('未能打开，请检查程序文件。');}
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
