'use strict';
const fs = require('node:fs');
const path = require('node:path');
const flags = {mouseGreeting:true,windowPeek:true,drop:true,desktop:false,qq:false};
const definitions = [
  ['mouseGreeting','停留招手','mouseGreeting','fun'],
  ['windowPeek','窗口探头','windowPeek','focus'],
  ['drop','拖到身旁','drop','warm'],
  ['fileImage','新增图片','desktop','awe'],
  ['fileDoc','新增文档','desktop','focus'],
  ['fileMedia','新增影音','desktop','fun'],
  ['fileOther','新增文件','desktop','warm'],
  ['fileBatch','批量新增','desktop','awe'],
  ['qqReply','QQ 闪烁提醒','qq','focus']
];
const moves = {
  fun:['眨眼挥手','wink','wave'], warm:['爱心点头','love','nod'],
  focus:['好奇点头','thinking','nod'], proud:['得意点头','smug','nod'],
  praise:['开心小跳','excited','hop'], awe:['惊讶跳起','surprised','jump'],
  shy:['害羞鞠躬','shy','bow'], worry:['担心摇头','worried','shake'],
  cheer:['打气小跳','determined','hop'], relief:['微笑点头','happy','nod'],
  fear:['受惊发抖','scared','shiver'], sad:['难过摇头','sad','shake']
};
const events=definitions.map(([id,label,flag,mood])=>({id,label,flag,mood}));
const moods=Object.entries(moves).map(([id,[label]])=>({id,label}));
function clean(input){
  const src=input||{};
  const out={enabled:src.enabled!==false,quietFullscreen:src.quietFullscreen!==false,flags:{...flags},mapping:{},lines:{}};
  for(const key of Object.keys(flags))if(typeof src.flags?.[key]==='boolean')out.flags[key]=src.flags[key];
  for(const {id} of events){
    const choice=src.mapping?.[id];
    if(typeof choice==='string' && Object.hasOwn(moves,choice))out.mapping[id]=choice;
    const raw=src.lines?.[id];
    if(typeof raw==='string'){
      const line=[...raw.trim().replace(/\s+/gu,' ')].slice(0,40).join('');
      if(line && line.length<=52 && !/[\x00-\x1f\x7f<>{}\[\]\u202a-\u202e\u2066-\u2069]|(?:https?|file):/i.test(line))out.lines[id]=line;
    }
  }
  return out;
}
// Lines are always literal speech. No command/markdown parsing, no model request.
const voices={
  里芙:['分析员，我在。','窗沿靠过来了。还看得见我吗？','看见了。文件留在原处。'],
  芬妮:['达令，看这边！本小姐可没走神。','这扇窗，想跟本小姐抢镜？','给本小姐的？眼光不错嘛！'],
  辰星:['郎君，今日也陪你读一会儿书。','郎君，这扇窗恰好停在我身旁。','郎君，心意我记下了。原件还在原处。'],
  凯茜娅:['盯了这么久，想听我说什么？','隔着这扇窗，也能找到我吧？','专程送过来给我看的？'],
  茉莉安:['分析员，想休息片刻吗？','靠窗的位置，留给我可好？','谢谢，我会轻轻接住的。'],
  安卡希雅:['触发了隐藏对话。只有这一句。','窗边刷新了一只我。','道具展示成功。物品不消耗。'],
  米娅:['分析员，我在这儿！','这扇窗挪过来了，我没被挡住吧？','放心，文件还在原来的地方！'],
  肴:['嗯？还没到下班时间吧……','窗边这个位置，正好打个盹。','看一眼可以，别是加班通知啊。'],
  苔丝:['快看快看！这次轮到我招手啦。','借这扇窗当个小舞台，好不好？','锵锵！文件还在原处，没变走！'],
  瑟瑞斯:['咦，分析员？我们聊到哪儿啦？','窗户靠过来了，我往这边看看。','给我看看？好呀，我记住这一刻。'],
  伊切尔:['分析员！你看见我挥手了吗？','这扇窗靠得好近呀！','哇，是给我看的吗？'],
  恩雅:['来啦，姐姐在听。','窗边还有空位，姐姐陪着你。','姐姐看到了，原件还好好的。'],
  芙提雅:['芙提雅老师点名，分析员在吗？','这扇窗正好当小黑板！','新来的课堂展示？给老师看看。'],
  琴诺:['那个……琴诺在这里。','窗边有一点空，琴诺能站吗？','嗯……琴诺接到了。'],
  猫汐尔:['唔……你在看我吗，喵？','窗沿，很适合趴一会儿。','给我闻闻……是文件，喵。'],
  卜卜:['本天师掐指一算，你在找我！','窗边这个方位，正合适！','本天师接住啦！原件安然无恙。'],
  奈莉德:['分析员，我听着。','窗口移到身边了。视野还好。','确认收到。没有改动文件。'],
  陶:['分析员，说吧。我有时间。','这扇窗靠近了。给彼此留点位置。','让我过目？原件你收好。'],
  晴:['分析员，有什么要我帮忙的？','窗口到了身边。我在这儿。','收到，我不会动你的文件。'],
  克罗瑞纳:['分析员，很高兴你来了。','窗边这个位置，倒是很合适。','谢谢你特地拿来给我看。'],
  薇蒂雅:['分析员……镜头对准我了吗？','这窗框，像不像电影的取景框？','这是要给我看的新素材吗？'],
  妮塔:['好兄弟，找我呀？','窗边的好位置，这回不收租吧？','收到了！放心，这回不收跑腿费。'],
  埃达:['分析员，我在。要从哪里开始？','窗口和我之间，距离刚刚好。','投递动作已收到，原件位置不变。'],
  胧嫣:['分析员，特意来看我？','这扇窗靠过来，倒像个小铺面。','礼物我心领了，原件请收好。']
};
const notices={
  fileImage:'桌面多了一张新图',fileDoc:'桌面多了一份文档',fileMedia:'桌面来了新的影音文件',
  fileOther:'桌面多了个文件',fileBatch:'桌面一下多了好几个文件',qqReply:'QQ 窗口在闪'
};
function reaction(id,role,settings){
  const event=events.find(x=>x.id===id);
  if(!event)return null;
  const actions=moves[settings.mapping[id]||event.mood].slice(1);
  const i=['mouseGreeting','windowPeek','drop'].indexOf(id);
  let line=settings.lines[id];
  if(!line && process.env.SNOWPET_LANG==='en'){
    const greeting={芬妮:'Darling, did you miss me?',辰星:'My love, I am here.',妮塔:'Hey, buddy! Need a hand?',薇蒂雅:'Am I in frame, Adjutant?',晴:'Standing by, Adjutant.',胧嫣:'Here to see me, Adjutant?',克罗瑞纳:'Good to see you, Adjutant!'};
    const message={mouseGreeting:greeting[role]||'Hey, Adjutant!',windowPeek:'Mind if I peek around the corner?',drop:'Got it! Your file will stay right where it is.',fileImage:'A new picture appeared on your desktop.',fileDoc:'There is a new document on your desktop.',fileMedia:'A new media file just appeared.',fileOther:'A new file appeared on your desktop.',fileBatch:'Several files just arrived on your desktop.',qqReply:'Your QQ window is flashing.'};
    line=message[id]||'Over here!';
    if(role==='芬妮'&&i!==0)line='Darling! '+line;
  }
  if(!line && i>=0)line=(voices[role]||voices.里芙)[i];
  if(!line){
    const msg=notices[id];
    const variants={辰星:'郎君，'+msg+'。',芬妮:'达令，快看，'+msg+'！',苔丝:'快看快看，'+msg+'！',恩雅:'姐姐瞧见'+msg+'呢。',琴诺:'那个……'+msg+'。',猫汐尔:msg+'，喵。',肴:'唔，'+msg+'……',安卡希雅:msg+'。提示结束。',芙提雅:'分析员注意啦，'+msg+'！',伊切尔:msg+'！你看到了吗？'};
    line=variants[role]||'分析员，'+msg+'。';
  }
  return {event:id,actions,line};
}
function stateDir(base){return path.join(base,'snow-fun');}
function read(file){
  try{if(fs.statSync(file).size<=16384)return JSON.parse(fs.readFileSync(file,'utf8'));}catch{}
  return null;
}
function save(file,value){
  const tmp=file+'.'+process.pid+'.tmp';
  fs.mkdirSync(path.dirname(file),{recursive:true});
  try{fs.writeFileSync(tmp,JSON.stringify(value,null,2),'utf8');fs.renameSync(tmp,file);}
  finally{try{fs.unlinkSync(tmp);}catch{}}
}
module.exports={events,moods,clean,read,save,reaction,stateDir};
