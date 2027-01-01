// Temperament is applied to a common routine, never to a personal clip.
// The first three values control footwork, dominant arm and the way a
// performer turns the cube. The last two are the accent and body colour.
const actors={
  克罗瑞纳:[.96,1,1.06,'#d83c56','reveal'],
  薇蒂雅:[1.08,-1,1.23,'#9d73dd','pose'],
  妮塔:[1.19,1,1.25,'#37b6bb','rock'],
  晴:[.92,-1,.96,'#35a6a0','guard'],
  胧嫣:[.86,1,.89,'#b64379','predict'],
  里芙:[.84,-1,1.07,'#7e9bec','guard'],
  芬妮:[1.21,1,1.15,'#ffb443','pose'],
  辰星:[.75,1,.83,'#df6860','read'],
  凯茜娅:[1.29,-1,1.31,'#498ddd','rock'],
  茉莉安:[.83,-1,.95,'#b35f8f','bow'],
  安卡希雅:[.92,1,1.42,'#8078ff','speed'],
  米娅:[1.14,1,1.02,'#ed8476','light'],
  肴:[.67,-1,.54,'#cc857b','sleep'],
  苔丝:[1.04,-1,1.26,'#bd5996','reveal'],
  瑟瑞斯:[.95,1,.74,'#539de8','recall'],
  伊切尔:[1.06,-1,.8,'#7b7be3','notice'],
  恩雅:[.86,1,.76,'#e998ac','offer'],
  芙提雅:[1.13,-1,1.19,'#ff7851','idea'],
  琴诺:[.72,1,.67,'#7086b1','shy'],
  猫汐尔:[.71,-1,.92,'#72bbbc','listen'],
  卜卜:[1.1,1,1.04,'#efa946','predict'],
  奈莉德:[.81,1,.98,'#427bb4','observe']
};
const {sin,cos,PI,min,max}=Math;
const ease=x=>(x=min(1,max(0,x)),x*x*(3-2*x));
const between=(x,a,b,w)=>ease((x-a)/w)*ease((b-x)/w);
export const tempo=name=>actors[name]?.[0]??1;
export const tint=name=>actors[name]?.[3]||'#659fd5';
// All gestures use local time. Lean about the hips so a foot or resting
// prop does not slide when someone gets curious, nods or looks up.
export function acting(role,kind,t,duration){
  const [pace,side,turnSpeed,color,style]=actors[role]||actors.里芙;
  const p=t/duration;
  const finish=between(p,.63,.96,.105),check=between(p,.32,.61,.085);
  const beat=sin(2*PI*(p-.06)*3),mark=sin(PI*check);
  const a={pace,side,turnSpeed,color,style,finish,check,lean:0,nod:0,shift:0,drop:0,look:0,smile:false};
  switch(style){
    case 'guard':a.look=.85*between(p,.19,.42,.09)-.8*between(p,.43,.63,.08);a.nod=.41*finish;a.drop=1.57*mark;break;
    case 'pose':a.lean=.064*finish;a.nod=-.56*finish;a.shift=3.2*finish;a.wink=finish>.82;break;
    case 'read':a.look=check*(.46*cos(t*3.1));a.nod=check*.36-finish*.24;a.drop=finish*1.2;a.lean=.012*mark;break;
    case 'rock':a.lean=.046*sin(6.3*t);a.drop=1.5*sin(6.3*t-.5);a.look=-.52*finish;a.wink=finish>.91;break;
    case 'bow':a.lean=-.032*finish;a.drop=2.6*finish;a.nod=.58*finish;a.smile=finish>.91;break;
    case 'speed':a.look=.62*sin(5*t)*check;a.lean=.021*sin(3*t)*finish;a.nod=.28*check-.44*finish;break;
    case 'light':a.look=.46*check;a.shift=1.63*finish;a.drop=-1.92*finish;a.smile=finish>.65;break;
    case 'sleep':a.drop=2.35*check+1.9*finish;a.nod=.75*check-.4*mark;a.lean=-.073*check;a.rest=check>.64;break;
    case 'reveal':a.lean=-.044*check+.056*finish;a.shift=2.35*finish-1.91*check;a.wink=finish>.76;break;
    case 'recall':a.lean=-.042*check+.037*finish;a.look=-.73*check+.49*finish;a.nod=.3*mark;a.smile=finish>.93;break;
    case 'notice':a.lean=.047*check-.059*finish;a.look=.62*check-.65*finish;a.nod=-.35*finish;a.drop=1.02*beat;break;
    case 'offer':a.lean=.032*finish;a.nod=-.4*finish;a.drop=1.7*finish;a.smile=finish>.63;break;
    case 'idea':a.drop=-2.2*finish+1.28*mark;a.look=.52*check;a.nod=.53*check-.53*finish;a.smile=finish>.83;break;
    case 'shy':a.shift=-2*check;a.lean=.032*check-.036*finish;a.drop=2*check;a.look=-.73*check+.43*finish;a.nod=.46*check;break;
    case 'listen':a.lean=.058*check;a.look=.79*check-.5*finish;a.rest=finish>.83;a.nod=.27*check;break;
    case 'predict':a.lean=-.035*mark+.049*finish;a.look=.67*check;a.shift=2.1*finish;a.wink=finish>.76;break;
    case 'observe':a.nod=.35*check;a.look=.55*check-.38*finish;a.lean=-.018*check;a.drop=1.31*finish;break;
  }
  return a;
}
