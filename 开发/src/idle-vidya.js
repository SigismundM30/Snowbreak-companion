import {PI,T,sin,cos,abs,max,min,smooth,mix,gate,ink,gold,cream,box,local,oval,line,path,shade,shine} from './prop-art.js';
const teal='#20afa9',mint='#92ffed',navy='#283457',lilac='#b9a0fb',pink='#ff7298',fire='#f66a33';
const clip=(name,pose,duration=8.4)=>({name,pose,duration});
const ramp=(t,a,b)=>smooth((t-a)/(b-a));
function heart(c,x,y,k,col=pink){
  local(c,x,y);c.scale(k,k);path(c,'M0 6 C-15 -4 -3 -10 0 -5 C4 -10 14 -4 0 6Z',col,ink,1);c.restore();
}
function gem(c,x,y,r,col=teal){
  local(c,x,y);c.scale(r,r);path(c,'M0 -1L.72 0 0 1 -.72 0Z',col,gold,.2);
  path(c,'M0 -.75V0H-.5Z',cream,null);c.restore();
}
function sparks(c,x,y,t,col=cream){
  for(let i=0;i<5;i++){
    const a=i*T/5+t*.6;
    shine(c,x+17*t*sin(a),y+15*t*cos(a)-8*t,4*sin(PI*t),col);
  }
}
function reel(c,x,y,r,a){
  local(c,x,y,a);oval(c,0,0,r,r,shade(c,-r,2*r,'#fff','#969bb7'),navy);
  for(let i=0;i<5;i++)oval(c,r*.59*cos(i*T/5),r*.59*sin(i*T/5),r*.21,r*.21,navy);
  oval(c,0,0,1.5,1.5,gold,ink,.8);c.restore();
}

// The slate pivots at the brass pin. The right mitten follows the free end.
const slate=clip('为初遇打场记板',t=>{
  const a=-.52*(gate(t,.7,2.6,.45)+gate(t,3.8,5.8,.55)),y=15+6*gate(t,6,8);
  const clap=gate(t,2.52,2.92,.15)+gate(t,5.72,6.12,.15);
  return {hands:[[-22,y+14],[-22+43*cos(a),y+43*sin(a)]],nod:.48+clap*.46,drop:clap*2,smile:t>6,
    back(c){
      box(c,-25,y+3,50,24,2,navy);
      line(c,-19,y+14,19,y+14,cream);line(c,0,y+15,0,y+24,cream);
      for(const j of [0,1]){
        local(c,-22,y+j*6,j?0:a);box(c,-3,-3,50,6,1,ink);
        for(let x=1;x<44;x+=10)line(c,x,-2,x+4,2,cream,3);
        c.restore();
      }
      oval(c,-22,y,2,2,gold);heart(c,10,y+20,.68);line(c,-14,y+20,-6,y+20,mint,2);
    },front(c){shine(c,28,y-8,clap*7)}
  };
});
const plume=clip('翠翎扇开屏',t=>{
  const open=gate(t,.75,7.6,.9),s=sin(3*t)*open,x=11+6*s,y=31-4*open;
  return {hands:[[-18,24+3*s],[x,y]],sway:-.043*s,look:s*.55,smile:open>.92,
    back(c){
      for(let i=-4;i<=4;i++){
        local(c,x,y,.29*s+i*(.035+.247*open));
        path(c,'M0 0Q-12 -27 0 -38Q12 -27 0 0Z',shade(c,-38,38,mint,teal,navy),navy,1);
        line(c,0,0,0,-23,gold,1);oval(c,0,-27,3.5,5,navy,gold,1);
        oval(c,0,-28,1.7,2.8,lilac);c.restore();
      }
    },front(c){shine(c,x+2,y-5,3+sin(6*t),gold)}
  };
});
const script=clip('勾画恋爱分镜',t=>{
  const u=ramp(t,.8,3.5),v=ramp(t,4,6.6),x=-9+18*u+5*sin(T*(u+v)),y=17+3*cos(T*(u+v));
  return {hands:[[-22,26],[x+7,y-5]],look:x/20,nod:.72,smile:v>.93,
    back(c){
      box(c,-24,6,48,34,3,teal);box(c,-22,7,44,30,2,cream);
      for(const i of [-1,1]){
        box(c,i*9-8,12,16,12,1,'#f8e3ed',navy,1);
        line(c,i*9-7,28,i*9+6,28,navy,1);line(c,i*9-7,32,i*9+2,32,navy,1);
        heart(c,9*i,18,.69*(i<0?u:v));
      }
      for(let i=-15;i<=15;i+=6)line(c,i,4,i,9,navy,2);
      line(c,x,y,x+18,y-15,ink,4);line(c,x+2,y-2,x+17,y-14,gold,2);
    },front(c){sparks(c,10,12,ramp(t,6.6,7.9))}
  };
});
const camera=clip('镜头追焦',t=>{
  const up=gate(t,.6,7.5,.85),x=9*sin(t*1.45)*up,y=28-25*up,flash=gate(t,3,3.46,.18)+gate(t,5.35,5.81,.18);
  return {hands:[[x-20,y+5],[x+20,y+5]],look:x/14,nod:.64-.82*up,sway:x*.004,
    back(c){
      local(c,x,y);box(c,-10,-17,20,9,2,navy);box(c,-25,-12,50,28,4,teal);
      box(c,-23,-10,46,6,1,cream);box(c,13,-15,8,4,1,pink);
      for(const [r,col] of [[14,navy],[11,lilac],[9,navy],[6,teal]])oval(c,0,3,r,r,col,ink,.9);
      oval(c,-3,0,3,2,cream);c.restore();
    },front(c){shine(c,x,y-12,15*flash,'#fff')}
  };
});
const film=clip('展开珍藏胶片',t=>{
  const k=gate(t,.75,7.6,1.5),w=13+18*k,a=.14*sin(t*1.8),y=21+4*cos(t*1.8);
  return {hands:[[-w*cos(a),y-w*sin(a)],[w*cos(a),y+w*sin(a)]],nod:.68,look:k*sin(t*2.4),sway:-a*.25,
    back(c){
      local(c,0,y,a);box(c,-w,-10,w*2,20,1,navy);
      for(let i=-w+2;i<w-2;i+=5)for(const j of [-9,7])box(c,i,j,3,2,.2,cream,null);
      for(const i of [-1,0,1]){
        const x=i*w*.58;box(c,x-w*.25,-6,w*.5,12,1,i?lilac:cream,null);
        if(i)shine(c,x,0,5);else heart(c,x,0,.72*k);
      }
      c.restore();
    }
  };
});
const cinema=clip('放映掌中电影',t=>{
  const k=gate(t,1,7.4,.75),x=-8,y=26-4*k,a=t*3;
  return {hands:[[x-14,y+3],[x+17,y+4]],look:.75*k,nod:.62-.55*k,smile:k>.85,
    back(c){
      local(c,x,y);reel(c,-9,-16,10,a);reel(c,11,-16,10,-a);
      box(c,-19,-9,38,22,4,navy);box(c,-13,-4,20,8,2,lilac);
      path(c,'M17 -4L26 -9V10L17 5Z',teal);oval(c,26,0,3,9,cream,ink);
      c.globalAlpha*=k;path(c,'M26 0L73 -24V24Z','#fff5be99',null);
      heart(c,58,3*sin(t*2),1+.17*cos(t*5));c.restore();
    }
  };
});
const interview=clip('记者现场连线',t=>{
  const ask=gate(t,2,4.5,.75)+gate(t,5.5,7.5,.7),x=9+23*ask,y=8+9*ask;
  return {hands:[[-18,23+4*sin(t*2)],[x,y]],look:ask*.8,nod:.28*sin(t*4),sway:.045*ask,outer:[false,true],
    back(c){
      local(c,-18,23+4*sin(t*2),-.2);box(c,-10,-14,20,25,2,cream);box(c,-6,-16,12,5,1,teal);
      for(let i=0;i<3;i++)line(c,-6,-6+i*5,6,-6+i*5,ink,1);c.restore();
      local(c,x,y,ask*.94-.36);box(c,-3,-16,6,26,2,navy);oval(c,0,-19,8,8,lilac,ink);
      box(c,-8,-14,16,9,1,teal);shine(c,0,-9,4);c.restore();
    }
  };
});
const mixer=clip('导播台切换机位',t=>{
  const k=gate(t,1,4,.9),j=gate(t,3,7.6,1),u=27-16*k,v=12+15*j;
  return {hands:[[-14,u],[14,v]],nod:.78,look:.65*(j-k),drop:2*k,
    back(c){
      box(c,-27,1,54,37,4,navy);for(const s of [-1,1]){
        line(c,s*14,10,s*14,30,cream,2);box(c,s*14-9,(s<0?u:v)-3,18,6,1,s<0?teal:lilac);
        for(let i=0;i<7;i++)box(c,4*s-2,29-i*3.4,4,2,0,i<3+2*sin(6*t+s)?mint:'#57607b',null);
        oval(c,14*s,5,3,2,s*(v-u)>0?pink:cream);
      }
    }
  };
});

function flame(c,x,y,t,k){
  local(c,x,y,.12*sin(5*t));c.scale(k,k*(1+.1*cos(8*t)));
  path(c,'M0 1 Q-12 0 -7 -15 Q-1 -12 0 -27 Q12 -13 8 -5 Q6 1 0 1Z',shade(c,-26,27,pink,fire,gold),'#994828',1);
  path(c,'M0 0 Q-6 -2 1 -13 Q7 -2 0 0Z',cream,null);c.restore();
}
const fireDance=clip('双掌传焰',t=>{
  const a=sin(t*2.7),k=gate(t,.6,7.9,.65),u=.5-.5*cos(t*2.7),y=23;
  return {hands:[[-25,y+5*a],[25,y-5*a]],look:1.4*u-.7,sway:.055*a,drop:2*a*a,
    front(c){const x=mix(-25,25,u),h=y-5-22*a*a+5*a*(1-2*u);flame(c,x,h,t,k);
      for(let i=1;i<=5;i++)shine(c,x-i*a*3,h+i*2,3*k*(1-i/6),gold)}
  };
});
const scarves=clip('金绸绕腕',t=>{
  const a=t*2.75,k=gate(t,.5,7.8,.8),hands=[-1,1].map(s=>[s*(26+10*k*cos(a)),21+s*14*sin(a)*k]);
  return {hands,outer:[true,true],sway:.065*sin(a),look:.6*sin(a),smile:k>.8,
    back(c){for(const [i,[x,y]] of hands.entries()){
      local(c,x,y);c.scale(i?1:-1,1);
      const d=15*sin(a-1+i)*k;
      path(c,'M-3 0Q'+(20+d)+' 15 11 31T24 55L12 57Q-2 42 4 30Q'+(11+d)+' 15 -9 3Z',shade(c,0,55,gold,fire,'#a84475'),'#9e542c',1);
      gem(c,18,56,4);c.restore();
    }}
  };
});
const lamp=clip('点亮夜宴提灯',t=>{
  const up=gate(t,.6,7.7,.7),light=gate(t,2,7,.8),x=7*sin(t*2),y=20-16*up;
  return {hands:[[x-13,y+3],[x+13,y+3]],nod:.77,look:x*.05,
    back(c){
      local(c,x,y,.11*sin(2*t));path(c,'M-15 2H15L20 15L12 37H-12L-20 15Z',navy,gold,2);
      path(c,'M-9 8H9L12 16L8 32H-8L-12 16Z','#733451',gold,1);
      flame(c,0,30,t,.8*light);gem(c,0,39,5);c.restore();
    },front(c){sparks(c,x,y+20,ramp(t,2,3.3),gold)}
  };
});
const tambourine=clip('摇铃鼓收拍',t=>{
  const beat=sin(6*t),hit=max(0,beat)**2,x=-7+2*hit,y=20+4*cos(3*t);
  return {hands:[[x-17,y],[x+30-17*hit,y+4]],sway:.046*beat,nod:.48*hit,drop:2*hit,
    back(c){
      local(c,x,y,.14*beat);oval(c,0,0,19,19,fire,ink);oval(c,0,0,15,15,cream,ink);
      for(let i=0;i<8;i++){c.rotate(PI/4);oval(c,0,18,4,2+hit,gold,ink,.8)}
      shine(c,0,0,10,fire);c.restore();
    },front(c){shine(c,x+17,y-10,7*hit,gold)}
  };
});
function coin(c,x,y,k=1){
  local(c,x,y);c.scale(k,1);oval(c,0,0,7,7,gold,ink);oval(c,0,0,5,5,'#f69536',cream,1);shine(c,0,0,4);c.restore();
}
const toss=clip('出发前抛幸运币',t=>{
  const a=ramp(t,1.3,2.8),b=ramp(t,4.4,5.9),p=a+b,h=sin(PI*p)**2;
  const snap=gate(t,.85,1.9,.46)+gate(t,5.7,6.5,.4),left=gate(t,2.55,4.9,.5);
  const x=19*cos(PI*p),y=26-8*(snap+left*.5)-48*h;
  return {hands:[[-19,31-4*left],[19,31-8*snap]],look:x/27,nod:.63-1.35*h,smile:t>6,
    front(c){coin(c,x,y,.18+.82*abs(cos(T*p*3)));sparks(c,19,18,ramp(t,6,7.3),gold)}
  };
});
const crush=clip('压扁两银空罐',t=>{
  const p=ramp(t,2.1,2.55),q=ramp(t,3.8,4.1),h=18-7*p-6*q,y=21;
  const press=gate(t,1.9,2.9,.35)+gate(t,3.55,4.55,.35);
  return {hands:[[-7,y+h+2],[7,y-h-2]],nod:.65*press,drop:4*press,sway:.035*sin(4*t),smile:q>.9,
    back(c){
      local(c,0,y);c.scale(1,h/18);
      path(c,'M-10 -18H10L13 -9 10 0 13 10 10 18H-10L-13 9 -10 0 -13 -10Z',shade(c,-18,36,teal,mint,teal));
      for(const s of [-1,1])box(c,-12,s*18-2,24,4,2,'#b9cede');
      shine(c,0,0,10);c.restore();
    },front(c){for(const i of [-1,1]){let u=ramp(t,i<0?4.5:4.9,i<0?5.1:5.5);if(u>0)coin(c,i*(14+9*u),19-16*u-6*sin(PI*u),u)}}
  };
});
const savings=clip('给伙伴攒路费',t=>{
  const k=gate(t,.9,3.5,.78)+gate(t,4.1,7,.78),x=23-22*k,y=21-20*k;
  return {hands:[[-21,29],[x,y]],nod:.7,look:x/39,smile:t>6.7,
    back(c){
      oval(c,-2,28,23,15,'#ff9dad',ink);
      for(let i of [-1,1])box(c,-2+i*12,39,7,6,2,pink);
      path(c,'M-14 17L-13 8L-4 15Z',pink);oval(c,-24,29,6,5,pink,ink);
      oval(c,-15,23,2,2,ink);heart(c,6,29,1,cream);line(c,-5,15,8,15,ink,2);
      c.save();c.beginPath();c.rect(-16,-20,53,35);c.clip();
      coin(c,x,y+5+18*(gate(t,1.9,3.43,.54)+gate(t,5.08,6.95,.54)));c.restore();
    },front(c){sparks(c,5,16,ramp(t,2,3)+ramp(t,5.2,6.2)-Number(t>=4),cream)}
  };
});
const jewels=clip('试戴流苏手链',t=>{
  const u=gate(t,.7,7.7,.8),x=19+8*sin(t*2)*u,y=29-17*u+5*cos(t*3),k=gate(t,1.25,3,.8)+gate(t,5.2,7,.8);
  return {hands:[[-21+(x+13)*k,26+(y-22)*k],[x,y]],look:x/31,nod:.48,sway:-.045*k,smile:k<.2,
    front(c){
      local(c,x,y+3,.34*sin(3*t-.5));for(let i=-3;i<=3;i++)oval(c,i*2.7,4-i*i*.56,2.3,2.3,i%2?cream:gold,ink,.8);
      for(let i=-1;i<=1;i++){line(c,i*6,3,i*7,18-6*abs(i),gold,1.8);gem(c,i*7,18-6*abs(i),5,i?lilac:teal)}
      shine(c,2,16,3+2*cos(t*6));c.restore();
    }
  };
});
export const vidyaOutfits={
  rvidya:[slate,plume,script,camera],
  cvidya2:[film,cinema,interview,mixer],
  cvidya3:[fireDance,scarves,lamp,tambourine],
  rnita:[toss,crush,savings,jewels]
};
