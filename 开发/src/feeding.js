// Manual snacks only. These lines are local dialogue, never model prompts.
import {PI,sin,cos,min,max,abs,mix,smooth,gate,path,oval,box,line,local,shade,shine,steam} from './prop-art.js';
export const foods=Object.freeze(['meat','veg','dumpling','cake','coffee']);
const names=['啃烤肉','尝蔬菜','夹饺子','吃蛋糕','喝咖啡'];
// A favourite, the colour of the tableware, then the five replies in menu order.
const cast={
  晴:['dumpling','#448f8f','练完剑再吃烤肉，果然更香。','清脆爽口。你也尝一口吧。','这道褶子捏得真好，教教我？','稍等，我把剑放好再接。','我来守夜，你安心睡。'],
  妮塔:['meat','#33a8ae','这么大一块！今晚算是赚到啦。','生菜包烤肉，绝配！','数好了，咱俩一人一半。','奶油可别掉了，浪费多可惜。','提神了，再干一单去！'],
  薇蒂雅:['cake','#9663bd','这香味，隔着镜头都能闻见。','绿叶配紫盘，颜色正好。','猜猜我一口能吃几个？','先拍一张，把你也拍进去。','咖啡配夜戏，搭档就位。'],
  克罗瑞纳:['cake','#cb5061','这次没烤焦，快来尝尝。','我把脆嫩的那片留给你。','热气把窗户都熏白了呢。','这一口甜得像个高音。','喝完这杯，陪我听首曲子吧。'],
  胧嫣:['coffee','#97365e','火候不错，赏你先挑一块。','清清爽爽，倒也解腻。','看这只饺子，像不像狐狸耳朵？','唇边沾了奶油？替我看看。','苦里藏着甜，你品出来了吗？'],
  '里芙':['dumpling','#5288cb',
    '烤肉还热着。坐近一点，分你一半。',
    '很脆。下一口，一起吃。',
    '饺子很好吃。陪你吃饭，我也很喜欢。',
    '奶油沾到嘴角了？……帮我擦一下。',
    '咖啡我收下了。困了就靠着我，我在。'],
  '芬妮':['cake','#e49739',
    '外焦里嫩！本小姐宣布，这份烤肉夺冠。',
    '这口蔬菜这么脆，害本小姐一点形象都没啦！',
    '一人一个，最后那只饺子嘛……本小姐让给你！',
    '草莓给你。能让本小姐割爱的，可只有你哦！',
    '咖啡够香。接下来，目光可要留给本小姐！'],
  '辰星':['dumpling','#c85d55',
    '这烤肉的火候正好。配一碟朔州小菜如何？',
    '菜叶清甜。若拌进馅里，应该也好吃。',
    '最大的这只饺子，照例留给你。',
    '这一口蛋糕的甜度，我会好好记住。',
    '咖啡的余香很长，正好陪你再读几页。'],
  '凯茜娅':['coffee','#5485c1',
    '拿烤肉引我过来？好吧，这招确实管用。',
    '蔬菜咔嚓一响，正好踩在鼓点上。',
    '饺子封得真严。猜猜看，我咬到了什么？',
    '蛋糕很甜。想知道有多甜？靠近点。',
    '这杯咖啡不错。下回换我调杯黑耶洛沙。'],
  '茉莉安':['cake','#b283ac',
    '烤肉切得正合适。谢谢您这样细心。',
    '菜叶上的水珠还在呢，真新鲜。',
    '请稍等，饺子里还有热汤。让我先吹一吹。',
    '这么细腻的蛋糕，容我为您配一壶茶吧。',
    '咖啡的香气很舒服。我可以再坐一会儿吗？'],
  '安卡希雅':['cake','#7287bf',
    '烤肉，生命值回满。下一关你也来。',
    '蔬菜居然这么脆。泡面搭档有了。',
    '饺子里藏着馅。嗯，开宝箱的快乐。',
    '蛋糕解锁了隐藏结局。再陪我一局。',
    '咖啡生效。先存档，别把今天玩丢了。'],
  '米娅':['veg','#479ed5',
    '这块烤肉正好分两份。公平吧！',
    '咬下去咔嚓一声！这蔬菜也太有精神啦。',
    '饺子只剩一个也没关系，咱们一人一半！',
    '草莓在发光哎！蛋糕最上面这口给你。',
    '咖啡有一点苦。原来大人也得慢慢习惯呀。'],
  '肴':['dumpling','#b45e63',
    '热烤肉，准点下班。想想就美。',
    '这菜嚼得我都清醒了，亏了两分钟午觉。',
    '热饺子到手。来，一起歇会儿，工钱照算。',
    '蛋糕得慢慢吃，这才叫带薪休息嘛。',
    '咖啡我喝了啊，加班可还没答应。'],
  '苔丝':['cake','#9b6db8',
    '快看快看，烤肉消失啦！骨头？那是道具！',
    '咔嚓！蔬菜的音效，比苔丝的响指还脆。',
    '一、二、三！饺子消失，热气留下！',
    '蛋糕消失术大成功！咦，嘴角的奶油穿帮啦？',
    '咖啡上的小花不见了。嘿嘿，苔丝喝掉啦！'],
  '瑟瑞斯':['veg','#53a6b9',
    '烤肉好香。等等，先记下这个味道。',
    '这小朵蔬菜好像鱼缸里的树，脆脆的。',
    '饺子的褶子我数过了……刚才数到哪儿了？',
    '这口蛋糕得画颗星，下次一翻就能找到。',
    '原来咖啡凉一点，香气也会变。记住啦。'],
  '伊切尔':['meat','#658cbb',
    '肉！好香！呜嗷……我给你留了一块！',
    '是蔬菜呀……我咬了一小口。可以了吧？',
    '饺子像雪地里的小耳朵。唔，里面好暖！',
    '蛋糕上这团雪是甜的！还会在嘴里化掉。',
    '咖啡有点苦，闻起来倒像烤过的坚果。'],
  '恩雅':['veg','#cc7993',
    '烤肉真香。来，姐姐帮你把这块吹凉。',
    '脆脆的蔬菜，姐姐也想喂你一口呢。',
    '饺子里满是热汤，慢点吃，姐姐陪你。',
    '今天换姐姐被照顾啦。蛋糕好甜呀。',
    '咖啡捧着暖暖的。要不要姐姐也抱抱你？'],
  '芙提雅':['coffee','#cf684f',
    '烤肉的焦香从哪儿来？芙提雅老师开课啦！',
    '听见蔬菜的脆响了吗？这堂课研究声音！',
    '同一盘饺子怎么这只最香？得再取个样！',
    '蛋糕切成两份，快乐会翻倍。验证完毕！',
    '咖啡喝完，灵感来了！快，借老师一支笔！'],
  '琴诺':['cake','#956486',
    '这块烤肉……琴诺想给莫尔索也留一点。',
    '菜叶很嫩。琴诺也想学着做给你吃。',
    '饺子好暖。琴诺能坐到你这边来吗？',
    '蛋糕好甜……琴诺想和你、莫尔索一起分。',
    '咖啡有点苦……能再陪琴诺坐一会儿吗？'],
  '猫汐尔':['meat','#429d9c',
    '烤肉的气味很好找。闭上眼也找得到，喵。',
    '蔬菜咔嚓了一下。小凯贝，你听见了吗？',
    '唔……饺子藏着热汤。你也会先咬个小口吗？',
    '蛋糕化掉了，甜味还在。好奇怪，喵。',
    '咖啡是苦的。想再喝一口，是什么感觉？'],
  '卜卜':['dumpling','#c84f50',
    '烤肉滋滋响，吉兆！嘿嘿，本天师再尝一口。',
    '青菜青菜，好运常在！这口真脆呀。',
    '饺子像元宝！本天师掐指一算，今天有福啦。',
    '这块蛋糕甜得很，分你一半好彩头！',
    '咖啡先苦后甜。嘿嘿，苦尽甘来嘛！'],
  '奈莉德':['coffee','#874663',
    '烤肉的火候恰到好处。下次，我们一起烤。',
    '这蔬菜的分枝，很像浅海的珊瑚。',
    '饺子浮上来时，有点像水母。只说形状。',
    '奶油挤得很像水母。……我确实喜欢这块蛋糕。',
    '咖啡表面的涟漪平息了。再陪我看一会儿。']
};
const ink='#523844',cream='#fff6dc';
const pulse=(t,a,w)=>1-smooth(abs(t-a)/w);
const hold=(t,a,b,c,d)=>smooth((t-a)/(b-a))*smooth((d-t)/(d-c));
function heart(c,x,y,r,color='#fe7186'){
  local(c,x,y);c.scale(r,r);
  path(c,'M0 5 C-11 -2 -4 -8 0 -4 C4 -8 11 -2 0 5Z',color,'#893e5c',1);
  path(c,'M-3.5 -2 Q-3.2 -3.4 -2 -3.4',null,'#fff7ed',.8);
  c.restore();
}
function berry(c,x,y,r=1){
  local(c,x,y);c.scale(r,r);
  path(c,'M-4 0 Q-5 -4 0 -4 Q6 -4 4 1 Q1.5 7 0 6 Q-2 5 -4 0Z',shade(c,-4,10,'#ffaca0','#ff514c','#cb3552'),ink,1.15);
  path(c,'M-5 -4 L-2 -4 L0 -7 L1 -4 L5 -5 L2 -2 L0 -3 L-2 -2Z','#91be56','#46553c',.85);
  for(const [a,b] of [[-2,-.5],[1,-1],[2,1],[0,3]])oval(c,a,b,.48,.73,'#fff9bf');
  c.restore();
}
function leaf(c,x,y,r,s=1){
  local(c,x,y,r);c.scale(s,s);
  path(c,'M0 1 Q-9 -3 -3 -8 Q-5 -13 1 -13 Q5 -13 4 -10 Q10 -8 6 -3 Q5 0 0 1Z',shade(c,-13,14,'#e1ed87','#88c851','#459861'),'#35513e',1.2);
  path(c,'M0 0 Q-1 -4 1 -10 M0 -5 L-3 -7 M0 -3 L4 -6',null,'#eff397',.9);
  c.restore();
}
function tomato(c,x,y,r){
  oval(c,x,y,r,r*.93,shade(c,y-r,2*r,'#ffb06b','#ed4b32','#bf3948'),ink,1);
  oval(c,x-r*.32,y-r*.37,r*.38,r*.17,'#fff0b0');
}
function jiao(c,x,y,r=0,s=1){
  local(c,x,y,r);c.scale(s,s);
  path(c,'M-9 2 Q-8 0 -6 -3 Q-6 -6 -3 -5 Q-1 -8 1 -5 Q4 -6 5 -4 Q7 -4 7 -2 L9 2 Q7 6 0 5 Q-7 5 -9 2Z',shade(c,-5,10,'#fffef4','#fff2c7','#e6a268'),ink,1.25);
  path(c,'M-6 -2 Q-4 -4 -3 0 M-3 -5 Q-1 -4 -.5 -1 M1 -5 L2 -1 M5 -4 L5 0',null,'#c6834a',.88);
  path(c,'M-5 1 Q-2 3 1 2',null,'#fffdf3',1.4);c.restore();
}
function cake(c){
  path(c,'M-14 -10 L5 -16 L14 -11 L13 -.4 Q3 4 -14 0Z',shade(c,-15,18,'#f5b46d','#ed9451','#a8583f'),ink);
  path(c,'M-13.4 -6 Q0 -3.4 13.3 -6 L13.3 -3.4 Q1 -.6 -13.4 -4Z','#fff2cc',null);
  path(c,'M-14 -10 L5 -17 Q11 -16 14 -12 L14 -7 Q12 -5 10 -8 Q6 -4 3 -7 Q0 -4 -3 -7 Q-8 -5 -10 -8 L-14 -8Z','#ffe3eb',ink,1.15);
  path(c,'M-12 -10 L5 -15 Q8 -15 11 -12 Q3 -9 -12 -10Z','#fffef4',null);
  berry(c,3,-16,.92);
  oval(c,-5,-12,2.15,1.9,'#a493df','#694062',.8);
}
function roast(c,eaten){
  // Keep the carved edge attached to the bone after each bite.
  const n=eaten*8.5;
  c.save();
  if(n>.01){
    c.beginPath();c.moveTo(n-6,-11);c.lineTo(25,-11);c.lineTo(25,12);c.lineTo(n-6,12);
    c.quadraticCurveTo(n-4,7,n-4,4);c.quadraticCurveTo(n,3,n-1,-1);
    c.quadraticCurveTo(n+1,-4,n-3,-6);c.closePath();c.clip();
  }
  path(c,'M-4 1 Q-5 -7 4 -8 Q12 -10 17 -4 Q21 -1 17 4 Q10 10 1 8 Q-4 6 -4 1Z',shade(c,-9,18,'#ffcb62','#df6c2a','#883337'),ink,1.45);
  path(c,'M0 -4 Q3 -7 8 -6 M11 -5 L13 -4',null,'#fff1a4',1.65);
  path(c,'M5 -2 L3 3 M9 -3 L7 4 M13 -2 L11 3',null,'#94402b',1.5);
  if(n>.2)path(c,'M'+(n-3.9)+' -6 q5 1 3.1 5 q.5 4 -3.4 5 l-.6 2',null,'#ffd39b',2);
  c.restore();
}
function dish(c,food,color,offer){
  const bamboo=food==='dumpling',deep=food==='veg';
  oval(c,0,9,13,2.2,'#43304752');
  if(bamboo){
    path(c,'M-19 -2 L-18 7 Q0 14 18 7 L19 -2Z',shade(c,-2,11,'#ffe197','#da9142','#ae5f38'),ink);
    for(let j=-2;j<=2;j++)line(c,j*7,0,j*7,8.7-abs(j)*.6,'#9b553a',.8);
    oval(c,0,-2,19,5.7,'#fab75c',ink,1.45);
    oval(c,0,-2,16.4,3.8,'#9f5935');
    jiao(c,-8,-4,-.2,.93);jiao(c,6,-5-.7*offer,.12);
    path(c,'M-18 1 Q0 7 18 1',null,'#ffe79a',1.5);
  }else{
    path(c,deep?'M-20 -2 Q-18 10 -5 11 L5 11 Q18 10 20 -2Z':'M-21 0 Q-17 8 -6 8 L6 8 Q17 8 21 0Z',shade(c,0,11,'#fffdfa','#cbd7f2','#7789b5'),ink);
    oval(c,0,-1,deep?20:21,5.7,'#fffdf4',ink,1.4);
    oval(c,0,-1,17,3.7,'#efe5d9',color,1.05);
    if(deep){
      for(const [x,r] of [[-12,-.49],[-7,-.3],[1,0],[7,.54],[13,.31]])leaf(c,x,-1,r,.92);
      tomato(c,-9,-6,3.9);tomato(c,9,-4,3.5);
      path(c,'M-17 3 Q0 8 17 3',null,color,1.7);
    }else if(food==='cake')cake(c);
    else{
      leaf(c,-6,-2,-1.19);leaf(c,1,-1,.85,.91);
      local(c,-9,-6,-.12);c.scale(.70,.70);roast(c,0);c.restore();
      tomato(c,11,-4,3.4);
    }
  }
}
// In local space x=0 touches the lips; x=length is the gripping palm.
// The last few units go behind the glove; the rest is visible in front.
function handle(c,food,len,color,front){
  const end=len-(front?3.2:-4.5);
  if(food==='dumpling'){
    for(const s of [-1,1]){
      line(c,.3,s*2.65,end,s*.065*end,ink,2.35);
      line(c,.3,s*2.65,end,s*.065*end,'#ffbf69',1.02);
    }
  }else if(food==='meat'){
    line(c,13,0,end,0,ink,5.4);line(c,13,0,end,0,cream,2.95);
    if(!front)for(const s of [-1,1])oval(c,end+1,s*1.6,2.45,2,cream,ink,1);
  }else{
    for(const j of [-1,0,1])line(c,-3,j*2,4,j*2,ink,1.13);
    line(c,4,-2,4,2,ink,1.4);
    line(c,4,0,end,0,ink,3.45);line(c,4,0,end,0,'#fff9ef',1.44);
    line(c,11,0,end,0,ink,4.38);line(c,11,0,end,0,color,2.43);
    line(c,11,-.8,14,-.8,cream,.63);
  }
}
function bite(c,food,eaten){
  if(food==='meat'){roast(c,eaten);return}
  if(eaten>=.997)return;
  c.save();c.scale(1-eaten,1-eaten);
  if(food==='veg'){
    leaf(c,2,4,.42,.88);leaf(c,0,4,-.45,.87);tomato(c,-1,0,3.5);
  }else if(food==='dumpling')jiao(c,1,0,-.44,.97);
  else{
    box(c,-4,-5,11,9,1.7,'#efa34f',ink,1.15);
    box(c,-4,-6,11,3,1.4,'#fff7eb',ink,.86);
    line(c,-3.4,.5,6.4,.5,'#ffe7ef',1.65);
    berry(c,.3,-6,.57);
  }
  c.restore();
}
function mug(c,color,level,black){
  path(c,'M11 7 Q24 3 22 13 Q21 21 10 21 L10 17 Q18 17 18 11 Q17 9 12 11Z','#fff5dc',ink);
  path(c,'M-14 1 L-12 21 Q-10 26 0 26 Q10 26 12 21 L14 1Z',shade(c,1,25,'#fffdf1','#eae9ee','#9eb1d0'),ink);
  path(c,'M-13 8 Q0 12 13 8 L12 19 Q0 23 -12 19Z',color,null);
  path(c,'M-10 5 Q-8 6 -8 17',null,'#ffffffaa',2.2);
  oval(c,0,1,14.1,4.4,'#ffeece',ink,1.25);
  oval(c,0,1.2,12-2*level,3.2-level,black?'#522f30':'#ad5736');
  if(!black){
    c.save();c.globalAlpha*=1-level;
    path(c,'M-5 1 Q-6 -1 -2 0 Q1 -2 5 1 Q1 1 0 3 Q-2 1 -5 1Z',cream,null);
    c.restore();
  }
  line(c,-6,24,5,24,'#fcfaff',.85);
  heart(c,0,15,.76,'#fff2dd');
}

function response(c,t,role,color,favourite,coffee){
  const show=gate(t,2.84,4.97,.38);
  if(!show)return;
  local(c,41+2*sin(4*t),-12-7*(t-2.84));
  c.globalAlpha*=show;c.scale(show,show);
  if(role==='猫汐尔'){
    path(c,'M-7 -2 L-7 -8 L-2 -5 H2 L7 -8 L7 -2 Q10 6 0 6 Q-10 6 -7 -2Z',color,ink,1.1);
    path(c,'M-5 1 Q-4 -1 -3 1 M3 1 Q4 -1 5 1 M-2 2.5 Q-1 4 0 2.5 Q1 4 2 2.5',null,'#fffce1',1.05);
  }else if(role==='伊切尔'){
    for(let i=0;i<4;i++)oval(c,(i-1.5)*4.3,-3+(i===0||i===3?2:0),1.9,2.6,'#ffb2ae',ink,1);
    path(c,'M-6 5 Q-1 -4 3 1 Q10 8 4 8 Q1 6 -2 8 Q-8 9 -6 5Z','#ffb2ae',ink,1.1);
  }else if(role==='安卡希雅'){
    const pixel=['0110110','1111111','1111111','0111110','0011100','0001000'];
    for(const stroke of [true,false]){
      for(let i=0;i<6;i++)for(let j=0;j<7;j++)if(pixel[i][j]==='1'){
        c.fillStyle=stroke?ink:i===1&&j===1?'#fff4ce':'#f46680';
        const pad=stroke?.9:0;c.fillRect(j*2.4-8-pad,i*2.4-6-pad,2.6+pad*2,2.6+pad*2);
      }
    }
  }else if(role==='凯茜娅'){
    path(c,'M-4 5 V-6 L6 -8 V3 H4 V-4 L-2 -3 V5Z','#77cfff',ink,.95);
    for(let j=0;j<2;j++)oval(c,j*10-6,5-j*2,3.1,2.35,'#77cfff',ink,1);
  }else if(role==='瑟瑞斯'){
    path(c,'M3 0 L8 -4 L8 4Z','#fdaf5e',ink,1);
    oval(c,-2,0,6.3,4.7,'#ffd779',ink,1.1);
    oval(c,-5,-.7,1.1,1.15,ink);
    oval(c,-9,-6,2,2,'#a5dfff88','#fff',1);
  }else if(role==='奈莉德'){
    for(let j=-1;j<=1;j++){
      local(c,j*4,1,.22*sin(5*t+j));path(c,'M0 0 Q-3 4 0 8',null,ink,3);path(c,'M0 0 Q-3 4 0 8',null,'#e6d0ff',1.4);c.restore();
    }
    path(c,'M-7 1 C-7 -11 7 -11 7 1 Q5 4 3 2 Q0 5 -3 2 Q-6 4 -7 1Z','#b3bcff',ink,1);
    oval(c,-2,-4,2.3,1.2,'#fff');
  }else if(role==='芙提雅'){
    for(let j=-1;j<=1;j++){
      local(c,0,0,j*PI/3+t*.4);
      oval(c,0,0,8.7,3,null,ink,2.2);oval(c,0,0,8.7,3,null,'#ffdd8f',1.03);c.restore();
    }
    oval(c,0,0,2.45,2.45,'#ef6e43',ink,1);
  }else if(role==='苔丝'){
    local(c,0,0,.4*sin(t*5));box(c,-6,-8,12,16,1.8,'#fffbf4',ink,1);
    heart(c,0,0,.7);oval(c,-4,-5.8,.8,.8,color);oval(c,4,5.8,.8,.8,color);c.restore();
  }else if(role==='芬妮'){
    path(c,'M-8 -4 L-4 0 L0 -6 L4 0 L8 -4 L6 6 H-6Z','#ffd267',ink,1.15);
    for(const x of [-8,0,8])oval(c,x,x?-4:-6,1.32,1.32,'#ffffaf',ink,.85);
    oval(c,0,2,1.63,2.32,'#ff6c62',ink,.9);line(c,-5,5,5,5,cream,1.1);
  }else if(role==='米娅'){
    path(c,'M0 -8 L2 -3 L8 -2 L4 2 L5 8 L0 5 L-5 8 L-4 2 L-8 -2 L-2 -3Z','#ffd160',ink,1.2);
    shine(c,-2,-1,2.8);
  }else if(role==='卜卜'){
    oval(c,0,0,7.3,7.3,'#ffd56c',ink,1.1);
    oval(c,0,0,5.5,5.5,'#f39c33','#ffeda0',1);
    box(c,-2.5,-2.5,5,5,.6,'#ffe6a4',ink,1.1);
    shine(c,-4,-4,3.8);
  }else if(role==='里芙'){
    for(const w of [3.1,1.46])for(let i=0;i<6;i++){
      local(c,0,0,i*PI/3+t*.56);
      path(c,'M0 0 V-8 M-2.2 -5 L0 -3 L2.2 -5',null,w>2?'#4162a6':'#eaffff',w);c.restore();
    }
    oval(c,0,0,1.95,1.95,'#a7eaff');
  }else if(role==='辰星'){
    local(c,0,0,.26*sin(t*6));
    path(c,'M-2 1 L-2 9 M2 1 L2 9',null,ink,2.7);
    path(c,'M-2 1 L-2 9 M2 1 L2 9',null,color,1.61);
    path(c,'M0 -10 L7 -3 L0 4 L-7 -3Z',color,ink,1.2);
    path(c,'M0 -8 L5 -3 L0 2 L-5 -3Z',null,'#ffdd7b',1.2);
    shine(c,0,-3,3.5);c.restore();
  }else if(role==='茉莉安'){
    leaf(c,0,1,-2.06,.74);
    for(let j=0;j<5;j++){
      local(c,0,-1,j*PI*.4);
      oval(c,0,-3.6,3.5,3.8,'#ffb2bb','#9f4465',1);c.restore();
    }
    path(c,'M-3 -3 C-3 -7 6 -4 3 1 C2 4 -5 1 -2 -2 Q1 -5 1 0','#f37592','#9f4465',1.12);
  }else if(role==='肴'){
    if(coffee){
      path(c,'M-6 0 L1 -9 L0 -3 L6 -3 L-3 9 L-1 0Z','#ffda58',ink,1.18);
    }else{
      path(c,'M3 -7 Q-3 -1 7 4 C0 13 -13 -1 -3 -7 Q-1 -8 3 -7Z','#ffdf88',ink,1.1);
      shine(c,5,-3,2.9);
    }
  }else if(role==='琴诺'){
    heart(c,2,1,1.12,'#be91ee');heart(c,-4,-4,.72);
  }else heart(c,0,0,1.23);
  if(favourite){
    shine(c,-10,6,3+sin(t*8),'#fff6ad');
    shine(c,10,-7,4+cos(t*8),'#fff6ad');
  }
  c.restore();
}
function serve(t,role,food,color,favourite){
  const coffee=food==='coffee',meat=food==='meat',cat=role==='猫汐尔',wolf=role==='伊切尔',
    shy=role==='琴诺',sleepy=role==='肴',careful=role==='茉莉安'||role==='恩雅',
    offerer=['里芙','恩雅','米娅','辰星'].includes(role),
    dash=wolf&&meat,reluctant=wolf&&food==='veg',quiet=['里芙','茉莉安','辰星','奈莉德'].includes(role);
  const age=t+(dash?.15:reluctant?-.24:careful||shy?-.12:favourite?.06:0);
  const lift=hold(age,1.03,2.12,2.51,3.39),sniff=cat?(pulse(t,1.44,.17)+pulse(t,1.82,.17)):0,
    taste=hold(age,2.05,2.19,2.45,2.63),reaction=hold(t,3.2,3.84,4.58,5.13),
    eaten=dash?.52*smooth((age-2.1)/.14)+.48*smooth((age-2.36)/.15):
      (reluctant?.38:1)*smooth((age-2.18)/.31),
    offer=offerer||food==='cake'&&role==='芬妮'?reaction:0,
    perk=role==='卜卜'||role==='芬妮'||role==='米娅'||role==='苔丝'||dash||coffee&&role==='芙提雅',
    bounce=perk?pulse(t,3.47,.3)+.75*pulse(t,4.04,.3):0,
    beat=(coffee?.23:.65)*gate(age,2.5,3.61,.26)*(.5+.5*cos((age-2.49)*(dash?20:15))),
    bow=careful||role==='辰星'?pulse(t,4.39,.51):0,
    sag=sleepy?(coffee?pulse(t,1.11,.61):pulse(t,4.09,.92)):0;
  const pose={
    hands:[],align,
    sway:(shy?-.04:quiet?.014:role==='凯茜娅'?.052:.031)*reaction+.018*lift-.015*bounce,
    shift:(offerer?-1.4:shy?1.6:.75)*reaction+.69*sniff,
    drop:1.27*lift+1.57*sag+1.38*bow-1.9*bounce+.86*sniff+beat,
    nod:.64*lift+.75*bow+.83*sag+.28*sniff,look:lift*.17-reaction*(shy?.68:.22),
    smile:!reluctant&&(taste>.6||reaction>(shy?.82:favourite?.24:.59)||sag>.48),
    chew:coffee?.19*taste:.77*taste+beat,back,front
  };
  let x,y,r,len,dx,dy,height;
  function align(mx,my){
    if(coffee){
      height=max(1,(-my-6)/21);
      x=-1.5*lift+(role==='凯茜娅'?4*reaction:0);
      y=mix(-2-14*(height-1),my+3,lift)-(shy?7:role==='凯茜娅'?10:4)*reaction;
      r=-.055*taste+.045*reaction;
      pose.hands=[[-16,21],[20.45,20]].map(([u,v])=>[x+cos(r)*u-sin(r)*v*height,y+sin(r)*u+cos(r)*v*height]);
      return;
    }
    dx=-8.5+4.8*offer;
    dy=14-3.8*offer+1.2*lift-.72*bounce;
    const bx=mx+1.5,by=my+2.4,
      reach=17.3-bx,rise=max(-5,my+22)-by;
    len=Math.hypot(reach,rise);
    r=mix(.73,Math.atan2(rise,reach),lift)-.17*reaction;
    x=mix(.6,bx,lift)+4.7*reaction+1.1*sniff;
    y=mix(food==='cake'?-1:2,by,lift)-1.9*sniff-1.4*bounce+(dash?1.4*pulse(age,2.3,.08):0);
    pose.hands=[[dx-11,dy+6.5],[x+cos(r)*len,y+sin(r)*len]];
  }
  function back(c){
    if(coffee){
      local(c,x,y,r);c.scale(1.14,height);mug(c,color,eaten,role==='凯茜娅');
      if(lift<.91)steam(c,0,-2,t,.74*(1-lift));c.restore();
    }else{
      local(c,dx,dy);dish(c,food,color,offer);
      if(meat||food==='dumpling')steam(c,-9,-8,t,.56);
      c.restore();local(c,x,y,r);handle(c,food,len,color,false);c.restore();
    }
  }
  function front(c){
    if(!coffee){
      local(c,x,y,r);handle(c,food,len,color,true);bite(c,food,eaten);c.restore();
    }
    if(!reluctant)response(c,t,role,color,favourite,coffee);
    else if(reaction){
      local(c,39,-20+reaction*6);c.globalAlpha*=reaction;
      path(c,'M0 -6 C3 0 5 2 2 4 Q0 6 -2 4 C-5 2 -3 0 0 -6Z','#a9e8ff',ink,1.13);
      line(c,-1.63,1,-1,2.4,cream,1.2);c.restore();
    }
  }
  align(-3,-28);
  return pose;
}
export function feeding(role,food){
  const i=foods.indexOf(food);
  if(i<0||typeof role!=='string'||!Object.hasOwn(cast,role))return null;
  const [favourite,color]=cast[role];
  return {name:names[i],food,duration:5.8,line:cast[role][i+2],pose(t){return serve(t,role,food,color,favourite===food)}};
}
