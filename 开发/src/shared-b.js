// 七种共用道具。每列决定一种实际玩法，末色只给服饰细节和道具描边使用。
// 角色状态只取传入的名字与本次动作时间，不在服装或前后两次动作之间传递进度。
import {ink,plum,metal,teal,mix,ease,hold,pulse,at,tint,finish,oval,box,outline,path,stroke,gleam,bead,pose,speak,berry} from './hobby-b.js';
const {PI,sin,cos,min,max,abs}=Math,tau=2*PI;
const cast={
  晴:['奉茶','对半','巡航','庭灯','对齐','流苏','截击','#3e999c'],
  妮塔:['敲杯','加份','贴地','舞台','展示','星帽','抢攻','#38a4ab'],
  薇蒂雅:['拉花','爱心','翻飞','舞台','翻转','礼帽','换位','#9159ad'],
  克罗瑞纳:['捂手','爱心','滑翔','雪峰','找边','王冠','再试','#c95364'],
  胧嫣:['奉茶','变戏法','分身','庭灯','定位','豹耳','布局','#af477a'],
// 热饮  口粮  纸鸟  雪景  拼图  雪人  三子棋
  '里芙':   ['吹凉','对半','巡航','雪峰','对齐','兵人','截击','#689ccb'],
  '芬妮':   ['拉花','爱心','翻飞','舞台','展示','王冠','抢攻','#e48a34'],
  '辰星':   ['奉茶','加份','传笺','庭灯','找边','流苏','布局','#bb4951'],
  '凯茜娅': ['敲杯','抛接','贴地','雪峰','翻转','墨镜','抢攻','#567cbf'],
  '茉莉安': ['奉茶','爱心','传笺','庭灯','对齐','礼帽','布局','#ae82b9'],
  '安卡希雅':['测温','方块','折返','像素','翻转','方块','复盘','#5c94b3'],
  '米娅':   ['拉花','加份','追光','舞台','定位','星帽','再试','#599edc'],
  '肴':     ['犯困','对半','滑翔','庭灯','对齐','睡帽','省力','#ba6b77'],
  '苔丝':   ['拉花','变戏法','分身','兔子','翻转','兔耳','换位','#9970c3'],
  '瑟瑞斯': ['吹凉','小鱼','折返','金鱼','定位','鱼帽','复盘','#3991a3'],
  '伊切尔': ['捂手','兽爪','追光','雪峰','展示','豹耳','再试','#6789bd'],
  '恩雅':   ['吹凉','加份','滑翔','兔子','找边','兔耳','省力','#c577a1'],
  '芙提雅': ['测温','方块','翻飞','像素','定位','护目镜','布局','#da664c'],
  '琴诺':   ['捂手','试探','试飞','庭灯','犹豫','莓帽','再试','#996481'],
  '猫汐尔': ['测温','小鱼','巡航','像素','翻转','豹耳','换位','#428ba0'],
  '卜卜':   ['敲杯','抛接','翻飞','舞台','找边','流苏','掷子','#cf4750'],
  '奈莉德': ['捂手','对半','贴地','水母','定位','水母','截击','#8b4164']
};
const style=role=>cast[role]||cast['里芙'];
const cream='#fff5d9',cocoa='#864749',ice='#75ced7';
function heart(c,x,y,r,fill='#ff7b91'){
  at(c,x,y,0,()=>path(c,'M0 5Q-9 -1 -4 -4Q-2 -5 0 -3Q3 -6 5 -3Q7 0 0 5Z',fill,plum,1.05),r,r);
}
function star(c,x,y,s=1,col='#ffe681',turn=0){
  at(c,x,y,turn,()=>path(c,'M0 -6L2 -2L6 -1L3 2L4 6L0 4L-4 6L-3 2L-6 -1L-2 -2Z',col,'#98504b',1.14),s,s);
}
function flurry(c,x,y,gain,seed,col='#fff2ac'){
  if(gain<.02)return;
  for(let i=0;i<7;i++){
    const a=tau*i/7+seed*.24,r=16+11*(1-gain)+2*sin(i);
    gleam(c,x+r*cos(a),y+r*sin(a),gain*(.78+.38*cos(a+seed)),col);
  }
}

// 只在杯壁焐手。掌心来回蹭暖，吹气时热雾偏向一侧，仪表会从红变绿。
function warmCup(t,k,role){
  const [kind,,,,,,,color]=style(role);
  const ready=hold(t,.66,1.88,6.85,8.3),last=hold(t,5.35,6.43,7.45,8.36);
  const beat=role==='卜卜'?pulse(t,2.7,.3)+pulse(t,3.46,.31)+pulse(t,4.83,.31):sin(t*6.2);
  const nodOff=kind==='犯困'?pulse(t,4.56,1.87):0;
  const wake=kind==='犯困'?pulse(t,5.71,.48):0;
  const blow=kind==='吹凉'?pulse(t,2.86,.79)+pulse(t,4.51,.81):0;
  const check=kind==='测温'?hold(t,1.71,2.94,5.35,6.58):0;
  const tap=kind==='敲杯'?hold(t,1.75,2.57,5.47,6.24):0;
  const warm=kind==='捂手'?hold(t,2.3,3.06,4.86,5.63):0;
  const recoil=role==='伊切尔'?pulse(t,2.34,.45):0;
  const shy=role==='琴诺'?pulse(t,4.92,1.16):0;
  const foam=kind==='拉花'?hold(t,1.41,2.45,4.57,5.65):0;
  const serve=(kind==='奉茶'||role==='恩雅'||role==='里芙')?last:0;
  const fancy=kind==='敲杯'||kind==='测温';
  const side=fancy?hold(t,.91,2.04,5.88,7.32):0;
  const rub=hold(t,.73,1.42,6.11,7.23);
  const r=.067*nodOff+.035*beat*tap-.045*blow+.023*rub*sin(4*t);
  const x=-5*side+1.3*warm*sin(7*t)-1.88*shy,y=20-4*ready-2*blow-2*serve-1.6*wake+.7*sin(t*3);
  const size=1+.16*serve;
  const point=(a,b)=>[x+size*(a*cos(r)-b*sin(r)),y+size*(a*sin(r)+b*cos(r))];
  const press=rub*(.5-.5*cos(t*6))*(1-foam)*(1-tap)*(1-check);
  const left=point(-17+4*press-4*recoil,4+2*rub*sin(6*t)),grip=point(17-4*press+7*recoil,4-2*rub*sin(6*t));
  const tip=point(10-7*check,-9);
  const contact=point(15+2*(1-beat),-2);
  const sx=mix(tip[0],contact[0],tap),sy=mix(tip[1],contact[1],tap);
  const hx=mix(grip[0],sx+13+4*check+7*tap,side),hy=mix(grip[1],18+tap*(1.8-3.4*beat),side);
  const stir=side>.025&&fancy;
  return pose(k,[left,[hx,hy]],
    c=>{
      at(c,x,y,r,()=>{
        for(const s of [-1,1]){
          oval(c,16*s,1.5,5.7,7,null,metal,5.7);
          oval(c,16*s,1.5,5.7,7,null,'#e7f8fe',3.3);
        }
        path(c,'M-15 -9H15Q14 9 10 13Q0 17 -10 13Q-14 9 -15 -9Z',
          tint(c,-6,21,'#fff','#a2cde1'),metal,1.6);
        path(c,'M-14 -2Q1 2 14 -2L12 8Q1 12 -12 8Z',color,null);
        oval(c,0,-9,15,5.4,'#fffdf0',metal,1.55);
        oval(c,0,-8.7,12.4,3.6,kind==='奉茶'?'#c17838':'#84443a',cocoa,1);
        if(kind==='拉花'){
          const h=ease(2.4,4.17,t);
          if(h>.01)at(c,0,-8.7,0,()=>{
            if(role==='米娅')star(c,0,0,.87,cream,.07*t);
            else if(role==='苔丝'){
              oval(c,0,1,3.7,3,cream);
              for(const s of [-1,1])oval(c,2.1*s,-3,1.38,2.89,cream,null,1,.4*s);
            }else heart(c,0,0,1,cream);
          },1.43*h,.67*h);
        }else if(kind==='捂手'){
          for(let i=0;i<3;i++)box(c,i*6-8,-11+sin(i),4.3,4.1,1,cream,'#a76460',.74);
        }else stroke(c,'#e9b472',1.32,-8,-10,-1,-11,6,-10);
        if(role==='辰星'){
          for(const s of [-1,1])oval(c,3*s,4,3.7,2.1,'#ffe6ac',cocoa,.8,.5*s);
          bead(c,0,4,1.7,'#ed986c',cocoa);
        }else if(kind==='拉花'||kind==='奉茶')heart(c,0,4,.85,cream);
        else if(role==='伊切尔'||role==='猫汐尔'){
          oval(c,0,5,3.2,2.3,cream);
          for(let i=-1;i<=1;i++)oval(c,i*4,1+.7*abs(i),1.42,1.54,cream);
        }else star(c,0,4,.8);
        stroke(c,'#ffffffda',1.37,-12,-4,-10,3);
        for(let i=0;i<3;i++){
          const u=(.55*t+i/3)%1;
          c.save();c.globalAlpha*=sin(PI*u)*(.86-.29*blow);
          c.beginPath();c.moveTo(-7+i*7+9*u*blow,-13-12*u);
          c.bezierCurveTo(-12+i*7+10*u*blow,-16-12*u,2+i*7+14*blow,-17-13*u,-7+i*7+17*blow,-21-13*u);
          finish(c,null,'#fff8d6',1.91);c.restore();
        }
      },size,size);
      if(stir){
        c.save();c.globalAlpha*=side;
        const tx=mix(hx,sx,side),ty=mix(hy,sy,side);
        stroke(c,metal,4.8,tx,ty,hx+1.7,hy+1);
        stroke(c,kind==='测温'?'#a4fbff':'#fdf0c2',2.6,tx,ty,hx+1.7,hy+1);
        if(kind==='测温'){
          at(c,mix(tx,hx,.53),mix(ty,hy,.53),-.23,()=>{
            box(c,-5,-4,10,8,2,'#385771',metal,1.11);
            if(role==='安卡希雅'){
              for(let i=-1;i<=1;i++)box(c,i*2.4-1,-1.79,1.9,3.6,.26,t>3.76+.6*i?'#97ffcf':'#69809b',null);
            }else stroke(c,t>4.23?'#83fdae':'#ff855f',2.3,-2,0,2,0);
          });
        }else oval(c,tx,ty,3.3,2.5,cream,metal,1.2,.48);
        c.restore();
      }
    },
    c=>{
      if(tap)gleam(c,16,10,1.24*tap*max(0,beat),'#fff187');
      if(kind==='测温')gleam(c,19,0,1.4*pulse(t,4.3,.61),'#afffd9');
      if(role==='猫汐尔'&&check>.2){
        c.save();c.globalAlpha*=check*(.53+.45*sin(t*4));
        for(let i=0;i<2;i++){
          c.beginPath();c.arc(x,y-5,14+5*i,-2.15,-.71);finish(c,null,'#affffe',1.6);
        }
        c.restore();
      }
      if(role==='芬妮'&&foam>.01)heart(c,0,-9-8*foam,.71*foam,'#ffc1bf');
      if(kind==='拉花')flurry(c,x,y-9,pulse(t,5.38,.77),t);
      if(wake>.01)for(const s of [-1,1])stroke(c,'#ffe484',2,24*s,-7,30*s,-7-5*wake);
      if(press>.35)for(const s of [-1,1])at(c,x+22*s,y+8,0,()=>{
        c.globalAlpha*=press;
        path(c,'M-1 0Q-4 -4 -1 -6T-2 -14',null,'#ffb560',1.75);
      },s,1);
    },.043*nodOff-.039*wake+.026*tap*beat+.014*warm-.05*shy,.9*warm-1.5*blow-1.9*recoil,1.86*nodOff-1.7*wake+.7*serve-1.7*recoil,
    .32+.26*check+.44*nodOff+.17*serve,!!(nodOff>.4||warm>.6||last>.68&&kind!=='测温'),
    .47*check-.32*blow,{chew:.26*blow+.41*serve*speak(t)});
}

// 先剥封条，再从袋口取出饼干。手心停在饼干下缘，让递出的一面看得见。
function biscuit(c,kind,x,y,angle,size){
  at(c,x,y,angle,()=>{
    const gold=tint(c,-9,18,'#fff19a','#ef9a46');
    if(kind==='爱心')heart(c,0,0,1.76,'#f7969d');
    else if(kind==='小鱼'){
      path(c,'M-5 -3L-11 -7V6L-5 3C2 12 16 1 7 -5Q0 -11 -5 -3Z',gold,cocoa,1.24);
      bead(c,5,-2,1.4,cocoa,cocoa);
      for(let i=0;i<2;i++)stroke(c,cocoa,.97,-4+i*3,-3,-2+i*3,0,-4+i*3,2);
    }else if(kind==='方块'){
      box(c,-9,-8,18,16,2.1,gold,cocoa,1.38);
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
        box(c,4.8*i-1.7,4.4*j-1.6,3.4,3,.5,i===j?'#fff3bc':'#b65d33',null);
    }else if(kind==='兽爪'){
      oval(c,0,2.5,7.8,5.6,gold,cocoa,1.32);oval(c,0,3,4.1,2.5,'#9a4e3b');
      for(let i=-1;i<=1;i++)oval(c,i*6,-5+2*abs(i),3.15,3.7,gold,cocoa,1.13,i*.3);
    }else{
      oval(c,0,0,9,9,gold,cocoa,1.33);oval(c,0,0,7.3,7.3,null,'#b46f3e',.79);
      if(kind==='抛接')star(c,0,0,.85,'#ae542f');
      else for(const [a,b] of [[-3,-4],[3,-1],[-2,2],[2,5]])oval(c,a,b,1.65,1.36,'#92502f');
      if(kind==='对半')stroke(c,'#a25b36',1.3,0,-8,-2,-2,1,1,-1,8);
      if(kind==='试探')berry(c,0,0,.27,.92);
      if(kind==='变戏法')heart(c,0,0,.85);
    }
  },size,size);
}
function shareSnack(t,k,role){
  const [,kind,,,,,,color]=style(role);
  const tear=ease(.91,2,t),dip=hold(t,2.04,2.89,3.15,4.18);
  const take=ease(3.03,4.34,t),offer=hold(t,4.75,5.89,7.61,8.62);
  const shy=kind==='试探'?pulse(t,5.38,.72):0;
  const flip=kind==='抛接'?hold(t,4.17,4.86,4.86,5.63):0;
  const magic=kind==='变戏法'?ease(4.9,5.36,t):0;
  const extra=kind==='加份'?ease(3.13,4.19,t):magic;
  const show=offer*(1-.82*shy),x=-7-6*tear,y=22+1.4*tear-3*show;
  const tx=mix(x+13,28,tear),ty=18-4.2*sin(PI*tear)+1.5*tear;
  const hx=mix(mix(tx,7,dip),26+6*show-7*shy,take);
  const hy=mix(mix(ty,18,dip),20-2*show+3.5*shy-4*flip,take);
  const size=.76+.2*take+.25*show;
  const cx=hx-6.7,cy=mix(20,hy-8*size,take)-23*flip;
  function serving(c){
    if(extra>0)biscuit(c,'对半',cx-6*extra,cy-extra*5,-.27*extra,size*extra);
    if(kind==='对半'){
      // 留半块在袋中。另一半由指腹从缺口向上托起。
      at(c,cx+2,cy,.18*show,()=>{
        c.beginPath();c.rect(-11,-11,11,22);c.clip();
        biscuit(c,kind,2,0,0,1);
      },size,size);
    }else biscuit(c,kind,cx,cy,(kind==='抛接'?tau*ease(4.17,5.63,t):0)+.26*show,size);
  }
  return pose(k,[[x-11,y+1],[hx,hy]],
    c=>{
      at(c,x,y,0,()=>{
        path(c,'M-13 -12H15L14 13L-13 15Z',tint(c,-12,26,'#fff5c7','#df8849'),cocoa,1.38);
        oval(c,1,-10,13.5,1+3*tear,'#813f49',cocoa,1.2);
        at(c,-13,-11,-.48*tear,()=>{
          box(c,0,-3,28*(1-.95*tear),5,1,color,metal,1.13);
        });
      });
      if(take>0){
        c.save();
        if(take<.2)c.globalAlpha*=ease(0,.15,take);
        if(kind==='对半')at(c,x+3,y-8-3*take,0,()=>{
          c.beginPath();c.rect(0,-11,11,22);c.clip();biscuit(c,kind,0,0,0,1);
        });
        if(take<.68)serving(c);
        c.restore();
      }else if(tear>0&&dip<1){
        at(c,tx-2,ty-3,.22*tear,()=>{
          c.globalAlpha*=1-dip;
          box(c,-13*tear,-2,15*tear,4,1,color,metal,1.07);
          stroke(c,cream,.87,-10*tear,-.6,tear,-.6);
        });
      }
      at(c,x,y,0,()=>{
        path(c,'M-14 -10L-8 -8L-2 -10L5 -8L14 -10L12 7L15 14L-15 14L-13 7Z',color,metal,1.32);
        stroke(c,cream,1.2,-11,10,11,10);
        for(let i=0;i<7;i++)stroke(c,metal,.84,-10+3.5*i,12,-10+3.5*i,14);
        oval(c,0,0,7.6,7,'#fff1c6',cocoa,1.1);
        stroke(c,'#b06d36',1.3,0,5,0,-4);
        for(const a of [-1,1])for(const j of [0,1])oval(c,a*2.5,-2.9+4*j,1.25,2.57,'#efab45','#aa622b',.71,.72*a);
      });
    },
    c=>{
      if(take>.15){
        c.save();c.globalAlpha*=ease(.15,.68,take);serving(c);c.restore();
      }
      flurry(c,cx,cy,pulse(t,kind==='变戏法'?5.18:6.26,.63),t);
      if(role==='琴诺')gleam(c,cx+5,cy-9,pulse(t,6.68,.53));
    },-.031*sin(tear*PI)+.024*show-.053*shy,1.54*show-1.9*shy,
    1.22*dip+.88*shy-.9*flip,.4+.36*dip+.32*shy-.29*show,
    t>6.35&&t<7.05||kind==='抛接'&&flip>.8,.61*take-.52*shy-.21*(1-take),
    {chew:show*speak(t)});
}

// 一张方纸对角收折、压出翼根，两手展开后从右掌起飞，飞回左手。
function crane(c,x,y,r,wing,open,color,size=1,dir=1){
  at(c,x,y,r,()=>{
    at(c,-1,-1,-.56*open,()=>{
      path(c,'M-8 1L8 -16L6 3Z','#acd5e3',metal,1.23);
    },1,.4+.65*open+.29*wing);
    path(c,'M-8 2L-12 -9L-20 -6L-11 -14L-1 -2L17 -7L6 5L-4 7Z',
      tint(c,-12,20,'#fffdf3','#c1e6ee'),metal,1.4);
    path(c,'M-11 -13L-14 -8L-19 -6Z','#f69077',plum,.9);
    path(c,'M-2 1L16 -6L3 4Z',color,null);
    at(c,-.6,4,.14+.22*wing,()=>{
      path(c,'M-5 -2L14 -20L8 -2L-3 3Z',color,metal,1.24);
      stroke(c,'#f1f7ff',1,-1,-1,8,-12);
    },1,.29+.71*open+.58*wing);
  },size*dir,size);
}
function paperBird(t,k,role){
  const [,,kind,,,,,color]=style(role);
  const fold=ease(.75,2.44,t),open=ease(2.25,3.18,t),lift=ease(3.02,3.78,t);
  const travel=ease(3.77,7.25,t),up=sin(PI*travel),settle=ease(7.26,8.39,t);
  const across=2*travel-1;
  const lo=kind==='贴地'||kind==='滑翔',loop=kind==='翻飞'||kind==='折返';
  const wobble=kind==='试飞'?pulse(t,4.42,.54):0;
  const height=lo?10:kind==='追光'?20:kind==='翻飞'?15:17;
  const curl=loop?sin(tau*travel)*16:kind==='巡航'?14*sin(2*tau*travel):0;
  const x=-25*across+curl+7*wobble,y=13-height*up+2.7*up*sin(t*5)+9*wobble;
  const bank=up*(.27*cos(t*2.7)+(kind==='翻飞'?-.51:.07));
  const wing=(.73*sin(t*10)*up+.14*sin(t*4))*open;
  const left=[-23+12*fold-14*lift,22-3*fold+4*lift+2.2*up-3*settle];
  const right=[23-12*fold+14*lift,22-3*fold+4*lift+2*up-4*settle];
  const gx=mix(0,x,lift),gy=mix(14,y,lift);
  return pose(k,[left,right],
    c=>{
      if(open<1)at(c,0,18,0,()=>{
        c.globalAlpha*=1-open;
        path(c,'M-23 2L-14 -16L14 -16L23 2L0 14Z',tint(c,-16,30,'#fdf6e1','#dbedf6'),metal,1.35);
        path(c,'M-23 2L0 -3L23 2L0 14Z',color,metal,1.04);
        stroke(c,'#faf6ee',1.35,0,-2,0,12);
        for(const s of [-1,1])at(c,0,0,0,()=>{
          path(c,'M0 -3L-14 -16L-23 2Z','#e2f6fc',metal,1.12);
        },s*(1-1.52*fold),1);
      },1-.55*fold,1-.33*fold);
      if(open>0){
        if(kind==='分身'&&up>.01)for(const s of [-1,1])at(c,gx,gy,0,()=>{
          c.globalAlpha*=up;
          crane(c,21*up,14*s*up,bank,-wing,1,color,.59);
        });
        if(kind==='传笺')at(c,gx,gy,bank,()=>{
          stroke(c,cocoa,1.3,-2,1,7,10);
          box(c,3,8,11,7,1,'#fff6d5',plum,1.1);
          stroke(c,plum,.8,4,9,8,12,13,9);
        });
        c.save();c.globalAlpha*=open;
        crane(c,gx,gy,bank,wing,open,color,.92+.12*up);c.restore();
      }
    },
    c=>{
      if(kind==='追光'&&up>.02)star(c,gx-24*up,gy-4,.82*up,'#fff394',travel*3);
      if(up>.01)for(let n=0;n<4;n++){
        const p=(.99*t+n/4)%1;
        gleam(c,gx+13+18*p,gy+5*sin(p*4+n),up*(1-p),'#fff9ca');
      }
    },.031*lift*(1-2*travel),1.6*lift*(1-2*travel),.9*fold-.9*lift+1.64*wobble,
    .66*(1-lift)+.39*(1-up)*lift,t>7.12&&t<7.92,-.73*across*lift);
}

// 摇动时雪粒从底部卷起，停稳后从不同高度慢慢落回。每个人的纪念风景不同。
function keepsake(c,kind,t,light){
  if(kind==='水母'||kind==='金鱼'){
    const drift=light*sin(t*2.7);
    for(let j=0;j<4;j++)oval(c,12*sin(3*j),11-15*((.32*t+j/4)%1),1,1,'#c6fffa');
    if(kind==='水母')at(c,2*drift,-4+1.7*drift,.18*drift,()=>{
      for(let i=0;i<4;i++){
        const x=i*4-6;
        c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x+5,3,x-4,8,x+3*sin(t*3+i),13);
        finish(c,null,i%2?'#dc7188':'#b45a83',1.9);
      }
      path(c,'M-9 1C-10 -14 10 -14 9 1Q0 5 -9 1Z',tint(c,-9,12,'#ff98c1','#853864'),plum,1.2);
      oval(c,-3,-5,2.5,1.3,'#fff0ea',null,1,-.36);
    });
    else at(c,4*drift,0,.15*drift,()=>{
      path(c,'M-4 0L-12 -5L-10 0L-12 6L-3 3Z','#f3914b',plum,1);
      oval(c,0,0,7,5,'#f89c2c',plum,1.18);
      oval(c,-1,2.3,3,1.75,'#fff2c5');
      bead(c,3,-1,1.4,ink);
    });
    return;
  }
  path(c,'M-23 4Q-12 0 2 6Q14 0 23 4V24H-23Z','#c8f5fb','#527b98',1);
  if(kind==='兔子'){
    at(c,0,1-3*light*abs(sin(4*t)),0,()=>{
      for(const s of [-1,1])oval(c,s*4,-7,3.4,7.4,cream,plum,1.13,s*(.26+.15*sin(t*3)));
      oval(c,0,1,8,7,cream,plum,1.18);
      for(const s of [-1,1])oval(c,s*3,0,1,1.57,plum);
      heart(c,0,3,.31);
    });
  }else if(kind==='像素'){
    at(c,-6+12*light,0,0,()=>{
      // 小方块勇者踏过浮空台阶。
      box(c,-7,5,14,4,.6,'#54c695',teal,1.04);
      const y=1-6*light*abs(sin(5*t));
      box(c,-4,y-6,8,9,.7,cream,metal,1.15);
      box(c,-4,y-7,10,4,0,'#ff815b',plum,.9);
      stroke(c,metal,1.4,2,y-1,2,y+1);
    });
  }else if(kind==='舞台'){
    for(const s of [-1,1])at(c,12*s,7,s*(.23+.25*light*sin(t*4)),()=>{
      path(c,'M-1 0L-5 -29H6L1 0Z','#fffaca66',null);
      box(c,-3,-1,6,4,1,'#eeb759',metal,.85);
    });
    star(c,0,-3,1.28,'#ffe280',.38*light*sin(t*3));
    for(let i=0;i<4;i++)gleam(c,11*cos(i*1.7),-6-6*sin(i*1.7),.65*light);
  }else if(kind==='庭灯'){
    box(c,-8,-3,16,10,1,'#bd5c56',plum,1.14);
    path(c,'M-12 -3L0 -11L12 -3L9 -1L0 -7L-9 -1Z',cream,metal,1.16);
    for(const s of [-1,1])box(c,s*4-1.6,0,3.2,4,.8,light>.2?'#ffe767':'#765486',plum,.86);
  }else{
    path(c,'M-18 8L-5 -11L2 -1L9 -8L20 8Z','#5d94c9',metal,1.13);
    path(c,'M-10 -3L-5 -11L0 -4L-4 -5L-5 -3L-7 -5Z','#f5fffa',null);
    at(c,12*light-7,5-5*light,-.19,()=>{
      path(c,'M0 -10L-4 -3H-2L-6 3H6L2 -3H4Z','#69cabd',teal,1);
    });
  }
}
function snowGlobe(t,k,role){
  const [,,,kind,,,,color]=style(role);
  const vigorous=kind==='舞台'||kind==='像素'||kind==='兔子';
  const roll=hold(t,1.12,1.74,3.33,4.17);
  const second=vigorous?hold(t,4.37,4.83,5.76,6.42):0;
  const wake=hold(t,1.35,2.56,5.19+(vigorous?1.11:0),7.74+(vigorous?.61:0));
  const inspect=hold(t,4.13,5.28,7.08,8.46);
  const shake=roll*sin((vigorous?8.65:6.6)*t)+second*sin(t*9);
  const lean=(kind==='水母'||kind==='金鱼')?.143*inspect*sin(t*2):.047*inspect;
  const r=.169*shake+lean,x=2.7*shake+1.8*inspect,y=12.1+.61*shake-1.16*inspect;
  const grip=s=>[x+s*19.5*cos(r)-9.4*sin(r),y+s*19.5*sin(r)+9.4*cos(r)];
  return pose(k,[grip(-1),grip(1)],
    c=>at(c,x,y,r,()=>{
      oval(c,0,0,21,21,tint(c,-21,42,'#294a79','#78ddea'),metal,1.8);
      c.save();c.clip();
      keepsake(c,kind,t,wake);
      for(let j=0;j<26;j++){
        const a=2.4*j,p=(j*.67+.64*min(max(t,2.56),vigorous?6.3:5.19))%1;
        const px=16*sin(a)+wake*(2.6*cos(2*t+a)+4.1*shake);
        const ground=13+(j%3)*1.6;
        const py=mix(ground,-21+39*p,wake);
        oval(c,px,py,.75+.24*(j%3),.8+.24*(j%3),'#f9ffffe8');
      }
      c.restore();
      path(c,'M-16 14Q0 18 16 14L20 23Q0 27 -20 23Z',color,metal,1.45);
      stroke(c,'#ffe895',1.61,-15,21,0,22,15,21);
      bead(c,0,20,3,'#ffd065',plum);
      path(c,'M-17 -5Q-16 -13 -9 -15M10 12Q15 9 16 2',null,'#ffffffb9',1.84);
      oval(c,-9,-13,3.5,1.7,'#ffffffc9',null,1,-.56);
    }),
    c=>gleam(c,x+14,y-14,1.42*pulse(t,6.3,.64)),.022*shake+.024*inspect,
    -.84*shake+1.23*inspect,.85*shake,.35+.5*inspect,
    t>6.7&&t<7.27||vigorous&&second>.85,.37*shake+.28*inspect,
    {chew:(kind==='水母'||kind==='像素')?inspect*speak(t):0});
}

// photoAlbum 是动作槽的固定键。实物是一块基地雪景拼板，最后一片带两个凸榫。
function basePicture(c,lit){
  box(c,-22,-15,44,30,1.2,tint(c,-15,30,'#61c7ee','#eefff9'),null);
  path(c,'M-22 -3L-15 -11L-7 -1L0 -8L8 -4L17 -10L22 -3V14H-22Z','#72a4ca',null);
  path(c,'M-22 2L-8 -2L4 4L22 -2V15H-22Z','#ebfcff',null);
  path(c,'M-14 7V-1L-5 -6H11L17 -1V7Z','#66839d',metal,1.12);
  path(c,'M-12 -1L-6 -4H12L14 -1Z','#bbd9e4',metal,.94);
  for(let i=0;i<5;i++)box(c,-10+i*4.8,1,3.2,3.5,.5,lit?'#ffe17a':'#7ee0f8',metal,.84);
  stroke(c,metal,1.52,4,-4,4,-12);
  path(c,'M4 -12L11 -10L4 -8Z','#f55867',plum,.86);
  stroke(c,'#86b6cd',1.1,-16,10,-3,9,11,11,19,8);
}
const corner='M3 0H7C8 -5 14 -5 14 0H22V15H3V10C-3 11 -3 4 3 5Z';
function photoAlbum(t,k,role){
  const [,,,,kind,,,color]=style(role);
  const wrong=kind==='翻转'||kind==='犹豫';
  const fix=wrong?hold(t,1.56,2.55,3.17,4.43):0;
  const align=hold(t,.62,1.86,3.09,4.41);
  const scan=kind==='定位'?hold(t,1.23,2.12,3.41,4.2):0;
  const insert=ease(3.74,5.45,t),press=pulse(t,5.61,.44);
  const release=ease(5.79,6.73,t),show=hold(t,6.31,7.08,8.08,8.97);
  const x=-3-4*align+3*show,y=13.5-1.4*show+.55*press;
  const angle=(1-insert)*(.13+fix*(kind==='翻转'?PI:.67)+.17*sin(3*t));
  const px=mix(24.5-2*align+2.9*fix,x+12.5,insert);
  const py=mix(15.6-1.1*align+(kind==='找边'?3.16*sin(4*t)*align:1.6*sin(3*t)),y+7.5,insert);
  const hx=mix(px+8+.7*sin(angle),x+24,release);
  const hy=mix(py+3.6+.3*cos(angle),y+7,release);
  function piece(c){
    at(c,px,py,angle,()=>{
      c.translate(-12.5,-7.5);
      c.save();c.clip(outline(corner));basePicture(c,release>.5);c.restore();
      path(c,corner,null,metal,1.26);
      if(insert<.98)path(c,corner,null,cream,.84*(1-insert));
    });
  }
  return pose(k,[[x-22,y+6],[hx,hy]],
    c=>{
      at(c,x,y,0,()=>{
        box(c,-25,-18,50,36,3,color,metal,1.65);
        basePicture(c,release>.5);
        path(c,corner,'#2b3d55',metal,1.2);
        path(c,'M-22 0H-14C-13 5 -8 5 -9 0H3V-4C9 -4 9 -11 3 -10V-15M-11 -15V-12Q-4 -9 -11 -7V0V6Q-16 9 -11 11V15',
          null,'#364e6fcf',1.15);
        if(scan>.02)at(c,-21+42*ease(1.5,3.67,t),0,0,()=>{
          c.globalAlpha*=scan;
          stroke(c,'#a9fff8',2.6,0,-14,0,14);
        });
      });
      piece(c);
    },
    c=>{
      if(insert<1){
        // Keep the little right-hand tab under the thumb while revealing
        // the pattern on its leading edge in front of loose sleeves.
        c.save();c.globalAlpha*=1-ease(.82,1,insert);
        c.beginPath();c.rect(px-24,py-24,hx-px+20,48);c.clip();piece(c);c.restore();
      }
      gleam(c,px-8,py-5,1.58*pulse(t,5.65,.63));
      if(kind==='展示')flurry(c,x,y,show,t);
      if(kind==='对齐'&&align>.01){
        c.save();c.globalAlpha*=align;
        for(let j=0;j<4;j++)stroke(c,'#ffeca6',1.36,px-8-j*4.5,y+4,px-10-j*4.5,y+4);
        c.restore();
      }
      if(kind==='定位'&&scan>.05)at(c,x+11,y+7,0,()=>{
        c.globalAlpha*=scan;
        path(c,'M-7 -4V-7H-4M4 -7H7V-4M7 4V7H4M-4 7H-7V4',null,'#ffea87',1.5);
      });
    },.027*fix-.029*show,1.54*fix-1.35*show,1.6*press-1.3*show,
    .44+.36*insert*(1-release)+.15*fix,show>.7,.55*align-.16*show);
}

// 帽子和头部作为同一颗雪球滚动、落座。整套动作在托盘上完成，不依赖鞋底高度。
function snowHat(c,kind,col,t,gain){
  if(kind==='王冠'){
    path(c,'M-9 -7L-11 -15L-5 -11L0 -18L5 -11L11 -15L9 -7Z','#ffd458',cocoa,1.37);
    bead(c,0,-11,2,'#ee697e',plum);return;
  }
  if(kind==='墨镜'||kind==='护目镜'){
    const g=kind==='墨镜';
    stroke(c,metal,2.6,-11,-1,11,-1);
    for(const s of [-1,1]){
      box(c,5*s-4.5,-4,9,6.6,2.4,g?'#25274b':'#89edfa',metal,1.18);
      stroke(c,'#ffffffb8',1.07,5*s-2,-.3,5*s,-2.4);
    }
    return;
  }
  if(kind==='鱼帽'){
    path(c,'M5 -12L14 -17L13 -8L6 -10Z','#f5794c',cocoa,1.15);
    oval(c,-1,-11,9,5.2,'#ffa642',cocoa,1.3);bead(c,-5,-12,1.5,metal);return;
  }
  if(kind==='水母'){
    path(c,'M-11 -8C-10 -23 12 -21 11 -8Q0 -5 -11 -8Z',tint(c,-18,11,'#f27288','#952e56'),plum,1.22);
    for(let j=0;j<4;j++)stroke(c,plum,2.2,-7+j*4.8,-8,-6+j*4.8,-6+sin(j*.8+t*3));
    oval(c,-4,-14,2.5,1.3,'#ffb9c3',null,1,-.36);return;
  }
  if(kind==='方块'){
    for(let i=0;i<4;i++)box(c,(i%3)*6-8,-13-6*(i===3),6,6,.8,i%2?cream:col,metal,1.19);
    return;
  }
  if(kind==='礼帽'||kind==='兵人'){
    box(c,-7,kind==='礼帽'?-19:-14,14,kind==='礼帽'?11:6,2,col,metal,1.28);
    box(c,-10,-10,20,4.1,2,metal,metal,.83);
    star(c,0,-11,.53);return;
  }
  if(kind==='兔耳'||kind==='豹耳'){
    for(const s of [-1,1])at(c,s*6,-8,s*(.29+.22*gain*sin(6*t)),()=>{
      if(kind==='兔耳'){
        oval(c,0,-5,3.45,8,cream,plum,1.21);
        oval(c,0,-6,1.63,4.9,'#f596ab');
      }else{
        path(c,'M-4 0Q0 -15 3 -10L5 1Z',s===1?col:'#fff5de',metal,1.23);
        stroke(c,'#ff958c',1.8,0,-2,1,-6);
      }
    });
    return;
  }
  if(kind==='莓帽'){berry(c,0,-12,.13,1.45);return}
  path(c,'M-9 -8Q-7 -18 3 -17Q11 -17 13 -10Q8 -13 8 -8Z',col,metal,1.26);
  box(c,-10,-10,20,4,2,cream,metal,1.08);
  if(kind==='流苏')at(c,11,-11,.18*sin(t*4),()=>{
    stroke(c,cocoa,1.2,0,0,2,10);
    box(c,0,5,5,8,1,'#eb7562',plum,1);bead(c,2,6,1.85,'#ffe38e',plum);
  });
  else if(kind==='星帽')star(c,10,-12,.76);
  else bead(c,13,-9,3,cream,plum);
}
function snowPlay(t,k,role){
  const [,,,,,kind,,color]=style(role);
  const stack=ease(1.46,3.74,t),pat=pulse(t,4.19,.32)+pulse(t,4.95,.41);
  const tuck=hold(t,4.92,5.65,6.12,6.84),done=ease(5.74,7.13,t);
  const lift=hold(t,6.61,7.35,8.15,8.94);
  const x=-2+2*stack,y=23.8-3.1*lift;
  const mischief=kind==='睡帽'||kind==='兔耳'||kind==='王冠';
  const bounce=mischief?pulse(t,5.47,.66):0;
  const hx=mix(19,x,stack),hy=mix(15.6,y-17.5,stack)-3*sin(stack*PI)+1.8*pat;
  const hand=[mix(hx+9+2*tuck,x+20,done),mix(hy+8+6*tuck,y+2,done)];
  const tone=t=>t>.5?'#fda9ad':'#f9d4c4';
  return pose(k,[[x-20,y+2],hand],
    c=>{
      at(c,x,y,0,()=>{
        for(const s of [-1,1])oval(c,s*19,4,4.82,4.2,null,metal,2.6);
        oval(c,0,8,23,5.2,color,metal,1.52);
        oval(c,0,6.7,22.5,4.5,'#daf3fe',teal,1.25);
        for(const s of [-1,1])at(c,s*10,-1,-s*(.45+.17*tuck),()=>{
          stroke(c,cocoa,2.3,0,0,6*s,-4,8*s,-9);
          stroke(c,cocoa,1.56,6*s,-4,10*s,-3);
        });
        oval(c,0,-.5,12.3,10.7,tint(c,-11,22,'#fff','#b5dbf6'),metal,1.45);
        for(const a of [-3,3])bead(c,0,a,1.84,metal,metal);
        if(stack>.84){
          c.save();c.globalAlpha*=ease(.84,1,stack);
          at(c,7,-10,.72*tuck-.23,()=>{
            box(c,-1,0,5,13,1.43,color,metal,1.07);
            stroke(c,cream,1.4,0,9,3,9);
          });
          box(c,-10,-11,20,5,2.5,color,metal,1.14);c.restore();
        }
      });
      at(c,hx,hy,1.18*(1-stack)+.17*bounce,()=>{
        oval(c,0,0,10.4,9.2,tint(c,-8,19,'#fff','#c3eaff'),metal,1.4);
        for(const s of [-1,1]){
          if(pat>.56)stroke(c,ink,1.36,6*s,-2,4*s,-1,6*s,.55);
          else oval(c,4.7*s,-1,1.3,1.82,ink);
          oval(c,6.2*s,2,2.32,1.43,tone(done));
        }
        path(c,'M-1 0L6 2L-1 3Z','#ff9d42','#a75a39',1);
        path(c,'M-3 4Q0 7 3 4',null,metal,1);
        snowHat(c,kind,color,t,tuck);
      },1+.06*pat,1-.07*pat);
      if(pat>.01)for(let i=0;i<5;i++)oval(c,hx-11-i*1.44,hy+2-i*2*pat,.91,1.17,'#dbf8ff',teal,.67);
    },
    c=>flurry(c,x,y-16,pulse(t,7.4,.81),t),.03*(1-stack)-.024*lift-.026*bounce,
    1.34*(1-stack)-1.05*lift,.93*pat+.42*tuck-.72*lift,.46+.29*stack-.55*lift,
    !!(lift>.62||bounce>.63),.64*(1-stack)-.21*lift,{chew:bounce*speak(t)});
}

// 先黑后白，前四子是残局。白方回应一手后黑方落最后一子成线。
// 交替落子时不能提前成线，也不允许在同一个交点重复下子。
const lines={
  '截击':[[0,3,2,4,5,1,8],[2,5,8]],
  '抢攻':[[6,1,7,2,4,5,8],[6,7,8]],
  '布局':[[0,2,4,3,5,7,8],[0,4,8]],
  '复盘':[[3,2,4,7,8,0,5],[3,4,5]]
};
const slot=i=>[(i%3-1)*11+2,Math.floor(i/3)*10+3];
function stone(c,x,y,black,scale=1){
  if(scale<=0)return;
  at(c,x,y,0,()=>{
    oval(c,0,1,4.7,4.3,'#765047',cocoa,1.04);
    oval(c,0,0,4.7,4.4,black?'#2b3553':'#fff5d9',metal,1.04);
    oval(c,-1.44,-1.45,1.53,1.05,black?'#93a9c6':'#fff');
  },scale,scale);
}
function tableGame(t,k,role){
  const [,,,,,,kind,color]=style(role);
  const [move,line]=lines[kind]||lines[kind==='省力'?'截击':kind==='换位'?'复盘':kind==='掷子'?'抢攻':'布局'];
  const one=hold(t,.91,2.26,2.57,3.36),reply=ease(3.12,3.97,t),two=hold(t,4.24,5.78,6.03,6.88);
  const wobble=kind==='再试'?pulse(t,4.93,.52):0;
  const review=kind==='复盘'||kind==='布局'?pulse(t,4.23,1.34):0;
  const magic=kind==='换位'?pulse(t,4.81,.7):0;
  const toss=kind==='掷子'?pulse(t,5.04,.69):0;
  const slide=kind==='省力'?pulse(t,4.99,.72):0;
  const victory=hold(t,6.05,6.87,7.98,8.92),back=ease(6.31,7.18,t);
  const y=-2.6*victory,x=-2.1*review;
  const j=t<3.7?4:6,p=j===4?one:two;
  const [a,b]=slot(move[j]);
  const sx=mix(26,x+a,p)+5.1*wobble,sy=mix(14,y+b,p)+2.91*slide;
  const hx=mix(sx+5.5,x+21,back),hy=mix(sy+3.2-2.2*toss,y+21,back);
  return pose(k,[[x-17,y+21],[hx,hy]],
    c=>{
      at(c,x,y,0,()=>{
        box(c,-17,-5,38,37,3,color,metal,1.63);
        box(c,-14,-3,32,32,1.67,tint(c,-3,32,'#ffe29d','#d28149'),cocoa,1.16);
        for(let i=0;i<3;i++){
          stroke(c,'#904c3a',1,-12,3+i*10,16,3+i*10);
          stroke(c,'#904c3a',1,-9+i*11,0,-9+i*11,26);
        }
        for(let i=0;i<move.length;i++){
          const [u,v]=slot(move[i]);
          if(i<4||i===4&&t>=2.28||i===6&&t>=5.82)stone(c,u,v,i%2===0);
          else if(i===5)stone(c,u,v,false,reply);
        }
        if(review>.01){
          const u=slot(move[4]);
          oval(c,...u,6,5.8,null,'#fff092',1.64*review);
        }
        if(victory>.01){
          const [u,v]=slot(line[0]),[z,w]=slot(line[2]);
          stroke(c,'#ffe391',1.54,u,v,mix(u,z,victory),mix(v,w,victory));
        }
      });
      const holding=t<2.28?1:t>3.36&&t<5.82?ease(3.36,4.16,t):0;
      if(holding>0)stone(c,sx,sy-22*toss-8*magic,true,holding);
    },
    c=>{
      if(magic>.02)flurry(c,sx,sy,magic,t);
      if(victory>.02)for(const i of line){
        const [u,v]=slot(i);
        gleam(c,x+u,y+v,1.13*victory,'#fff8b8');
      }
    },.027*review-.033*victory+.021*wobble,-1.4*review+1.14*victory,
    1.23*p-1.44*victory,.51+.32*review-.48*victory,
    victory>.78&&kind!=='截击',.51*(one+two)-.53*reply*(1-two),{chew:victory*speak(t)});
}

export const sharedB=[
  {key:'warmCup',name:'捧杯焐手',duration:8.8,pose:warmCup},
  {key:'shareSnack',name:'分口粮饼干',duration:9.1,pose:shareSnack},
  {key:'paperBird',name:'放飞纸鹤',duration:8.9,pose:paperBird},
  {key:'snowGlobe',name:'轻摇雪景球',duration:9.1,pose:snowGlobe},
  {key:'photoAlbum',name:'拼基地拼图',duration:9.3,pose:photoAlbum},
  {key:'snowPlay',name:'堆迷你雪人',duration:9.4,pose:snowPlay},
  {key:'tableGame',name:'下三子棋',duration:9.2,pose:tableGame}
];
