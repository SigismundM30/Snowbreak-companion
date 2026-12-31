// 肩线中点为原点。道具使用同一局部坐标系，抓握处在前后两层之间。
const {sin,cos,PI,min,max,abs,floor}=Math;
const tau=2*PI, ink='#42314f', paper='#fffaf0', gold='#ffc14b', ruby='#eb587b';
const sat=x=>min(1,max(0,x));
const ease=x=>(x=sat(x),x*x*(3-2*x));
const ramp=(t,start,end)=>ease((t-start)/(end-start));
const hold=(t,start,end,edge=.5)=>ramp(t,start,start+edge)*ramp(t,end,end-edge);
const mix=(a,b,u)=>a+(b-a)*u;
const paths=new Map();
function at(c,x,y,a=0,w=1,h=w){
  c.save();c.translate(x,y);c.rotate(a);c.scale(w,h);
  c.lineCap='round';c.lineJoin='round';
}
function finish(c,color,width,line){
  if(color){c.fillStyle=color;c.fill()}
  if(width){c.lineWidth=width;c.strokeStyle=line;c.stroke()}
}
function oval(c,x,y,w,h,color,width=1.2,line=ink){
  c.beginPath();c.ellipse(x,y,w,h,0,0,tau);finish(c,color,width,line);
}
function rect(c,x,y,w,h,r,color,width=1.2,line=ink){
  c.beginPath();c.roundRect(x,y,w,h,r);finish(c,color,width,line);
}
function stroke(c,color,width,...xy){
  c.beginPath();c.moveTo(xy[0],xy[1]);
  for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);
  finish(c,null,width,color);
}
// Only static outlines enter this cache. Moving points are traced directly.
function shape(c,d,color,width=1.2,line=ink){
  let p=paths.get(d);
  if(!p){p=new Path2D(d);paths.set(d,p)}
  if(color){c.fillStyle=color;c.fill(p)}
  if(width){c.strokeStyle=line;c.lineWidth=width;c.stroke(p)}
}
function rampColor(c,top,bottom,a,b,d){
  const g=c.createLinearGradient(0,top,0,bottom);
  g.addColorStop(0,a);g.addColorStop(.54,b);g.addColorStop(1,d);return g;
}
const gilt=(c,y,h)=>rampColor(c,y,y+h,'#fff9b6',gold,'#cb6842');
const china=(c,y,h)=>rampColor(c,y,y+h,'#ffffff','#f9f4ff','#b4b5e2');
function glint(c,x,y,r,color='#fff5ad',a=0){
  if(r<.1)return;
  at(c,x,y,a,r);
  shape(c,'M0 -1.24 Q.13 -.13 .9 0 Q.13 .13 0 1.24 Q-.13 .13 -.9 0 Q-.13 -.13 0 -1.24Z',color,0);
  oval(c,0,0,.21,.21,'#fff',0);c.restore();
}
function scatter(c,x,y,u,color=gold){
  if(u<=0||u>=1)return;
  for(let i=0;i<7;i++){
    const a=tau*i/7+.36,dist=5+u*(16+i%3*6);
    glint(c,x+cos(a)*dist,y+sin(a)*dist-4*u,(3+i%2)*sin(u*PI),i%2?color:paper,u*.85);
  }
}
function frame(k,hands,motion,back,front){
  return {hands,back,front,outer:motion.outer,sway:motion.sway||0,shift:motion.shift||0,
    drop:motion.drop||0,nod:k*(motion.nod||0),look:k*(motion.look||0),
    smile:k>.4&&!!motion.smile};
}

// 里芙。把手里的最后一个兵人放回队列，再逐个检视。
function soldier(c,x,y,coat,turn=0){
  at(c,x,y,turn);
  oval(c,0,0,6.5,1.9,'#313757',1);
  for(const s of [-1,1])rect(c,s*2.3-1.6,-6,3.4,5.5,1.1,'#526186',.95);
  rect(c,-4.1,-11.5,8.2,8,1.6,coat,1);
  stroke(c,'#f4dfae',1.25,-3,-10,2.6,-5);
  rect(c,-4.6,-7.1,9.2,1.9,.6,'#29304c',.6);
  rect(c,-1,-7.3,2,2,.3,gold,.5);
  stroke(c,ink,3.5,-4,-10,-5,-6);
  stroke(c,coat,1.9,-4,-10,-5,-6);
  stroke(c,ink,3.2,4,-9,6,-12,4,-14);
  stroke(c,coat,1.5,4,-9,6,-12,4,-14);
  rect(c,-4.8,-17,9.6,6.7,2.7,'#2d2d49',1);
  rect(c,-3.7,-14.8,7.4,2.4,1,'#7ff2ff',0);
  shape(c,'M-5 -15 Q-5 -21 0 -21 Q5 -21 5 -15 L6 -14 L-6 -14Z',coat,1);
  stroke(c,'#defaff',1.2,-3.2,-17.2,-2,-18.8,-.7,-19.1);
  oval(c,1.3,-16,1,1,gold,.4);c.restore();
}
const arrange={
  name:'列队摆兵人',duration:9,
  pose(t,k){
    const move=ramp(t,1.1,4.4),lift=sin(PI*move),away=ramp(t,4.6,5.6);
    const inspect=hold(t,5.2,8.5,.75),sweep=sin((t-6.5)*1.9);
    const px=mix(32,13,move),py=mix(29,25,move)-8.6*lift;
    const hand=[px+4+16*away,py-1.1+5*away];
    return frame(k,[[-24,29],hand],{sway:.025*lift-.019*inspect*sweep,nod:.53+.32*inspect,
      look:(1-move)*.62+sweep*.63*inspect,smile:t>7.6&&t<8.35},c=>{
      rect(c,-29,24,55,9,3,'#49527f',1.5);
      rect(c,-28,23,53,5,2,'#94cdff',1);
      stroke(c,'#e4f8ff',1,-24,24.6,20,24.6);
      for(let i=0;i<3;i++)oval(c,-15+i*14,30,1.2,1.2,gold,.6);
      soldier(c,-15,24,'#637acb');soldier(c,-1,24,'#5fa7c8');
    },c=>{
      soldier(c,px,py-1,'#977dbd',-.16*lift);
      for(let i=0;i<3;i++)glint(c,-15+i*14,1,3.1*hold(t,5.5+i*.64,6.2+i*.64,.3),'#c5fbff');
    });
  }
};
// The two palms frame a small lens. Its light follows the raised hand to the right eye.
const odin={
  name:'比奥丁之眼',duration:8.2,
  pose(t,k){
    const focus=hold(t,.45,7.15,.9),raise=hold(t,2,6.3,1.08);
    const handX=mix(-34,-1,focus),handY=mix(23,-6,raise);
    const x=mix(1,-22,raise),y=12-53*raise;
    const spin=t*1.9,shine=.86+.14*sin(t*5);
    return frame(k,[[handX,handY],[31-16*focus,25-6*focus+5*raise]],
      {sway:-.032*raise,drop:-raise,look:-.45*raise,nod:.3*(focus-raise),smile:t>6.1&&t<6.6},c=>{
      if(focus<.01)return;
      at(c,x,y,spin,focus);c.globalAlpha*=.78;
      for(let i=0;i<4;i++){
        c.rotate(PI/2);c.beginPath();c.arc(0,0,16,0,1.18);
        finish(c,null,2.3,'#587bc8');c.strokeStyle='#b2fbff';c.lineWidth=1;c.stroke();
        stroke(c,'#fff4ae',1.6,16,0,20,0);
      }
      c.restore();
    },c=>{
      if(focus<.01)return;
      at(c,x,y,-.12,focus);
      c.globalAlpha*=shine;
      shape(c,'M-16 0 Q0 -16 16 0 Q0 16 -16 0Z','#7afaff30',2.3,'#364e9a');
      shape(c,'M-16 0 Q0 -16 16 0 Q0 16 -16 0Z',null,1.1,'#a6fffc');
      oval(c,0,0,6,6,null,1.45,'#fff9b8');
      glint(c,1,-1,3.2,'#fff');
      for(const s of [-1,1])stroke(c,'#ffe38e',1.5,16*s,0,24*s,-4,21*s,1);
      c.restore();
      glint(c,x+15*cos(spin),y+15*sin(spin),4.5*focus,'#fff7c0');
      scatter(c,x,y,(t-3.1)/.8,'#86efff');
    });
  }
};

// 芬妮。旋出口红，补两笔，再把镜面偏过来查看。
const lipstick={
  name:'对镜补口红',duration:9.2,
  pose(t,k){
    const mirror=hold(t,.3,8.7,.9),paint=hold(t,1.77,6.72,1.12),check=hold(t,6.25,8.4,.5);
    const twist=hold(t,.85,7.8,.75),pass=.5+.5*cos((t-2.85)*3.9);
    const mx=-33-6*mirror+3*check,my=24-12*mirror+1.32*sin(t*2);
    const rx=mix(31,-3.3+2.18*pass,paint),ry=mix(23,1.23+.78*pass,paint)+8.4*sin(PI*paint);
    const angle=.12-.23*paint-.07*pass;
    return frame(k,[[mx,my],[rx,ry]],{outer:[true,false],look:-.62*mirror,sway:-.028*mirror+.043*check,
      shift:-1.3*paint,nod:.22*paint,smile:t>7.3&&t<8.15},c=>{
      at(c,mx,my,-.14+.19*check);
      rect(c,-2.6,-10,5.2,15,2,gold);
      oval(c,0,-20,14.5,16.5,gilt(c,-36,32),1.55);
      oval(c,0,-20,11.4,13.5,rampColor(c,-33,-6,'#fff7fb','#bce6ff','#9287c0'),1);
      stroke(c,'#ffffffd9',3,-7,-19,1,-30);
      stroke(c,'#fff',1,-5,-15,3,-26);
      oval(c,0,-35,2.3,2.4,ruby,.8);
      glint(c,8,-29,4.5*check);c.restore();
      at(c,rx,ry,-angle);
      rect(c,-5,-5,10,15,2,'#502e60');c.restore();
    },c=>{
      // The extended tip remains visible beyond the fingers when she lowers her arm.
      at(c,rx,ry,-angle);c.beginPath();c.rect(-6,-30,12,25);c.clip();
      at(c,0,-10-13.4*twist);
      shape(c,'M-3 13V-2Q-2 -6 3 -3V13Z','#e93861',1,'#742445');
      stroke(c,'#ffb3bd',1.2,-1,-2,-1,4);c.restore();
      rect(c,-4,-11,8,10,1,gilt(c,-11,10),1);
      rect(c,-5,-7,10,2,1,gold,.7);c.restore();
      at(c,rx,ry,-angle);rect(c,-4,5,8,5,1,'#572952',1);
      stroke(c,'#ffcb75',1,-2,8,2,8);c.restore();
      glint(c,mx-14,my-22,3*hold(t,6.4,7.1,.25));
    });
  }
};
const selfie={
  name:'摆姿势自拍',duration:8.6,
  pose(t,k){
    const up=hold(t,.5,7.3,.96),second=hold(t,3.95,7.45,.85);
    const snap=hold(t,3,3.42,.18)+hold(t,5.95,6.38,.18);
    const px=26+14*up-1.5*second+3.25*sin(PI*up),py=23-28*up+5*second;
    const angle=.14+.24*up-.22*second,pose=hold(t,1.39,3.93,.84)+hold(t,4.15,6.89,.85);
    const lx=-30-10*pose+2*second,ly=24-27*pose+6*second;
    return frame(k,[[lx,ly],[px,py]],{outer:[true,true],sway:up*.035-second*.066,shift:1.4*up,
      nod:.43*(1-up),look:.93*up,smile:(t>2.7&&t<3.5)||(t>5.45&&t<6.45)},c=>{
      at(c,px,py,angle);
      const swing=.34*sin(t*4)*up+.11*sin(t*2);
      at(c,8,5,swing);
      stroke(c,'#8d4b58',1,0,0,5,9,3,17);
      oval(c,3,18,3,3,gold,.9);oval(c,4,17,1,1,paper,0);c.restore();
      rect(c,-10,-25,21.5,34,4,'#ba5774',1.55);
      rect(c,-10,-26,20,33,4,rampColor(c,-25,6,'#fff6c9','#ffa891','#d94d76'),1);
      stroke(c,'#fff3da',1.5,-6,-22,-6,1);
      rect(c,-8,-24,10.5,10.5,3,'#6c445b',1);
      oval(c,-4.8,-20.8,2.3,2.3,'#4f7293',.65);
      oval(c,-.8,-16.5,2.2,2.2,'#4f7293',.65);
      oval(c,-5.6,-21.4,.9,.9,paper,0);
      oval(c,-.3,-21.3,1.2,1.2,paper,0);
      for(let i=-1;i<=1;i++)oval(c,i*2.8,-10+abs(i)*1,1.2,1.3,paper,0);
      oval(c,0,-6,3.2,2.4,paper,0);
      c.restore();
    },c=>{
      at(c,px,py,angle);
      glint(c,0,-21,13*snap,'#fff');glint(c,9,-24,4*snap,gold,.56);c.restore();
      scatter(c,lx,ly-3,(t-2.65)/1.12,'#ffc969');
      scatter(c,px,py-16,(t-5.92)/1.15,'#ff99ba');
    });
  }
};

// 茉莉安。以壶把为支点，茶水从转换到肩线坐标的壶嘴流下。
const serve={
  name:'斟茶待客',duration:10.2,
  pose(t,k){
    const lift=hold(t,.65,6.25,.85),pour=hold(t,1.7,5.25,.65),give=hold(t,6,9.8,.78);
    const x=-34-3*lift-4*give,y=22-16*lift,a=.4*pour;
    const cx=12-9*give,cy=18-5*give,level=ramp(t,1.95,5.14);
    const tipX=x+35*cos(a)+13*sin(a),tipY=y+35*sin(a)-13*cos(a);
    return frame(k,[[x,y],[cx+10,cy+11]],{sway:.025*pour-.025*give,nod:.49*pour+.32*give,
      drop:1.25*give,look:.34*pour,smile:t>7.2&&t<8.55},c=>{
      at(c,cx,cy);
      oval(c,0,11,16,3.2,china(c,9,6));
      oval(c,11,4,4.7,4.3,null,3,ink);oval(c,11,4,4.7,4.3,null,1.5,paper);
      shape(c,'M-11 0 Q-9 14 0 11 Q10 13 11 0Z',china(c,0,12),1.15);
      oval(c,0,0,11,3.3,'#fff7f5',1.05);
      oval(c,0,1-level,8.9,1+level,rampColor(c,-2,4,'#ffdf89','#bb6831','#8b3c28'),0);
      stroke(c,gold,1.1,-8,5,0,7,8,5);c.restore();
      at(c,x,y,a);
      oval(c,2,0,7,7,null,4,ink);oval(c,2,0,7,7,null,2.1,gold);c.restore();
    },c=>{
      at(c,x,y,a);
      shape(c,'M22 -4Q30 -4 30 -13L36 -14Q33 3 22 5Z',china(c,-10,12));
      stroke(c,gold,1.5,30,-13,35,-13);
      oval(c,15,8,8,2.8,gold);
      oval(c,15,-1,12.2,11.4,china(c,-13,22),1.4);
      shape(c,'M5 -5Q14 1 25 -5M7 5Q15 9 23 5',null,1.2,'#835fa1');
      oval(c,15,1,2.3,2.8,'#b081c7',.7);
      oval(c,15,-10,9.5,2.4,gilt(c,-13,5));oval(c,15,-14,2.5,2.4,gold,1);
      stroke(c,'#fff',1.8,8,-5,6,-2);c.restore();
      const flow=hold(t,2.17,4.83,.31);
      if(flow){
        c.beginPath();c.moveTo(tipX,tipY);
        c.quadraticCurveTo(tipX+4,tipY+1,cx-2,cy+1);
        finish(c,null,3.2*flow,'#cc7438');finish(c,null,1.25*flow,'#ffe197');
      }
      for(let i=0;i<3;i++){
        const u=(t*.56+i/3)%1;
        at(c,cx-4+i*4+sin(t*4+i),cy-4-u*17);
        c.globalAlpha*=level*sin(PI*u)*.87;
        shape(c,'M0 0 Q-2 -3 0 -5 T0 -10',null,1.5,paper);c.restore();
      }
    });
  }
};
const alignLens={
  name:'校准瞄准镜',duration:9.4,
  pose(t,k){
    // 先捏住顶部滚轮，再沿镜圈转动。两道光标各自归中，最后双手抬镜检视。
    const reach=ramp(t,.58,1.65),side=ramp(t,3.59,4.78);
    const adjust=ramp(t,1.72,2.34)*.62+ramp(t,2.67,3.36)*.38;
    const twist=ramp(t,4.92,6.45),show=hold(t,6.68,8.97,.79);
    const x=4-2*show,y=23-7*show,theta=-.47+.81*twist;
    const gx=x-8+2.75*sin(tau*adjust),gy=y-14-.94*cos(tau*adjust);
    const rx=mix(29,mix(gx,x+16.4*cos(theta),side),reach);
    const ry=mix(24,mix(gy,y+16.4*sin(theta),side)-4.15*sin(PI*side),reach);
    return frame(k,[[x-26,y+2],[rx,ry]],{sway:.018*(adjust-twist)-.014*show,
      look:-.32*reach+.76*side-.37*show,nod:.71*reach-.59*show,smile:show>.78},c=>{
      at(c,x,y);
      rect(c,-37,-7,41,14,3,'#596986',1.5);
      rect(c,-39,-9,7,18,2,'#344359',1.4);
      stroke(c,'#c9eaff',1.4,-31,-4,-15,-4);
      shape(c,'M-15 -7L-6 -15H0V15H-6L-15 7Z','#425477',1.5);
      rect(c,-12,-14,8,7,1,'#3b4867',1.1);
      oval(c,0,0,16.7,16.7,'#36496d',1.64);
      for(let i=0;i<16;i++){
        const a=i*tau/16+theta;
        stroke(c,i===0?gold:'#96adcb',i===0?2.44:1.14,14*cos(a),14*sin(a),16*cos(a),16*sin(a));
      }
      rect(c,-15,-19,13.6,6.4,1.8,gilt(c,-19,6.4),1.27);
      for(let i=0;i<4;i++){
        const u=-14+3*((i+adjust*2)%4);
        stroke(c,'#91522d',.96,u,-17.7,u,-13.8);
      }
      oval(c,0,0,12.95,12.95,rampColor(c,-13,13,'#aaf1ff','#5484bd','#302461'),1.22);
      oval(c,-5,-6,4,2.18,'#fff8',0);
      const u=6.5*(1-twist),v=-6.4*(1-adjust),col=twist>.98?'#acffcc':paper;
      stroke(c,col,1.34,-10,v,10,v);stroke(c,col,1.34,u,-10,u,10);
      oval(c,0,0,4.57,4.57,null,1.4,twist>.98?'#61ffd4':gold);
      c.restore();
    },c=>{
      glint(c,x,y,4.3*sin(PI*ramp(t,6.33,7.29)),paper);
      glint(c,x-12,y-10,4.8*show,gold);
    });
  }
};

// 安卡希雅。按下按钮后像素小船跃过障碍，第三次拿到星星。
const play={
  name:'手柄闯关',duration:9.4,
  pose(t,k){
    const u=sat((t-1)/2.3-floor((t-1)/2.3)),active=hold(t,.85,8.1,.3);
    const hop=sin(sat((u-.27)/.49)*PI)*active,press=hold(u,.19,.46,.1)*active;
    const finish=hold(t,7.54,9,.32),angle=.115*sin(t*3.7)*active,cy=20.3-3*hop-3*finish;
    return frame(k,[[-26,cy+4-25*angle],[26-3*press,cy+4+25*angle-2*press]],
      {sway:angle*.32,drop:-hop,nod:.53-.42*finish,shift:1.4*angle/.115,smile:t>7.82&&t<8.56},c=>{
      at(c,0,cy,angle);
      shape(c,'M-16 -10L-10 -19L10 -19L16 -10Z','#46446e');
      rect(c,-20,-24,40,20,3,'#3b385e',1.3);
      rect(c,-17,-21.5,34,14.5,1,'#69c9ca',.8);
      rect(c,-16,-10.5,32,2,0,'#226884',0);
      const block=13-26*u;
      rect(c,block,-15,3.8,5,.35,'#203459',0);
      at(c,-4,-11-5.6*hop);
      shape(c,'M-4 0V-4H-1V-2H1V-4H3V-1H1V0Z','#fff889',.85,'#332c54');
      c.restore();
      glint(c,8,-17,t<7.62?2.4:0);
      shape(c,'M-27 1Q-25 -12 -13 -9L13 -9Q25 -12 27 1L31 12Q32 22 23 21L13 11H-13L-23 21Q-32 22 -31 12Z',
        rampColor(c,-9,21,'#fff9ff','#bcb5ef','#776db5'),1.55);
      stroke(c,'#fff',1.3,-17,-6,17,-6);c.restore();
    },c=>{
      at(c,0,cy,angle);
      shape(c,'M-16 -4H-12V0H-8V4H-12V8H-16V4H-20V0H-16Z','#4f477b',.9);
      rect(c,-4,-1,8,3,1.4,'#615982',.8);
      for(let i=0;i<3;i++)oval(c,10+i*4,3-i*2+press*(i===2?2:0),2.2,2.2,[gold,'#78eded',ruby][i],.9);
      c.restore();scatter(c,5,cy-12,(t-7.58)/1.04,'#acfcff');
    });
  }
};
function panel(c,x,scene){
  at(c,x,0);rect(c,-10,-12,20,23,.5,'#fffce9',.7);
  if(scene%2){
    rect(c,-9,-11,18,12,0,'#857eaf',0);
    oval(c,-4,-7,2.7,2.7,'#fff1a3',.75);
    shape(c,'M-9 1L-4 -4L-1 -2L3 -8L9 1Z','#b5c7e3',.65);
    stroke(c,ink,.75,-7,5,6,5);stroke(c,ink,.75,-7,8,1,8);
  }else{
    rect(c,-9,-11,18,7,0,'#9ad5f0',0);
    oval(c,0,-7,4.2,2.7,paper,.75);oval(c,1,-7,1.7,2.3,'#544172',0);
    shape(c,'M-7 9L-5 1L0 5L3 -2L8 9Z',gold,.8);
    stroke(c,ink,.8,-8,-2,-6,0);stroke(c,ink,.8,5,0,8,-2);
  }
  c.restore();
}
const manga={
  name:'翻读旧漫画',duration:10.6,
  pose(t,k){
    const turn=ramp(t,2.39,4.11)+ramp(t,6.35,8.07),u=turn%1;
    const curl=sin(PI*u),page=floor(turn+.5),peek=hold(t,8.2,10,.49);
    const cy=18-4*peek+sin(t*2)*.6;
    return frame(k,[[-28,cy+6],[28-22*curl,cy+6-7*curl]],{sway:-.022*cos(t*1.7),
      nod:.57+.2*peek,look:sin(t*1.65)*.68,smile:t>8.88&&t<9.57},c=>{
      at(c,0,cy);
      shape(c,'M-29 -16L0 -13L29 -16V16L0 20L-29 16Z','#7961ae',1.5);
      shape(c,'M-24 15L-17 16L-16 25L-20 22L-23 26Z',ruby,1);
      for(const s of [-1,1]){
        at(c,0,0,-s*.09);
        rect(c,s<0?-26:0,-14,26,30,1,'#fff6e2',1);
        panel(c,s*13,page+(s>0?1:0));c.restore();
      }
      stroke(c,'#906573',1.1,0,-13,0,17);
      if(curl>.015){
        const x=25*cos(PI*u);
        c.beginPath();c.moveTo(0,-13);c.quadraticCurveTo(x*.36,-17-curl*8,x,-15-curl*5);
        c.lineTo(x,12-curl*5);c.quadraticCurveTo(x*.5,11-curl*5,0,16);c.closePath();
        finish(c,rampColor(c,-21,17,'#fffefa','#fff6d9','#c9b5aa'),.9,ink);
      }
      c.restore();
    },c=>glint(c,24,cy-12,3*peek));
  }
};

// 米娅。光从手边掠过，双手接住后松开。
function starlight(c,x,y,r,a){
  at(c,x,y,a);
  const halo=c.createRadialGradient(0,0,0,0,0,r*2.5);
  halo.addColorStop(0,'#fffbdab3');halo.addColorStop(1,'#ffc93300');
  oval(c,0,0,r*2.5,r*2.5,halo,0);
  c.beginPath();
  for(let j=0;j<10;j++){
    const l=r*(j%2?.49:1),q=j*PI/5-PI/2;
    c.lineTo(l*cos(q),l*sin(q));
  }
  c.closePath();finish(c,gilt(c,-r,2*r),1.25,'#a7544a');
  glint(c,-.18*r,-.22*r,r*.43,'#fff');c.restore();
}
const chase={
  name:'双手追星光',duration:9.5,
  pose(t,k){
    const cross=ramp(t,.5,3.35),catchIt=ramp(t,3.55,5.6),release=ramp(t,6.75,9.22);
    const x=mix(-44,41,cross)*(1-catchIt)+47*release;
    const y=8-18*sin(cross*PI)-14*sin(catchIt*PI)-31*release;
    const cup=hold(t,4.1,8.4,1.4);
    const left=hold(t,.3,2.97,1),right=hold(t,2.12,4.45,.92)+hold(t,7.62,9.26,.68);
    return frame(k,[[-29-12*left+19*cup,26-17*left-6*cup],[29+12*right-19*cup,26-17*right-6*cup]],
      {look:x/50,sway:.035*x/50,shift:1.65*x/50,drop:1.25*cup,nod:.48*cup,
        smile:t>5.88&&t<6.7},c=>{
      for(let i=1;i<6;i++){
        const p=t-i*.105,a=ramp(p,.5,3.35),b=ramp(p,3.55,5.6),d=ramp(p,6.75,9.22);
        glint(c,mix(-44,41,a)*(1-b)+47*d,8-18*sin(a*PI)-14*sin(b*PI)-31*d,3.1-i*.48);
      }
    },c=>{
      starlight(c,x,y+sin(t*4),8+3*cup,.3*sin(t*3)+release*tau);
      scatter(c,0,7,(t-5.43)/1.3,'#ffe275');
    });
  }
};
// 米娅的旅行照片板，夹上一张新的合影后才点亮星灯。照片固定在夹子上，手会松开。
function travelShot(c,x,y,a,pair){
  at(c,x,y,a);
  rect(c,-9.9,-11.5,19.8,23,1.28,paper,1.13);
  rect(c,-8,-9.6,16,16.7,.59,rampColor(c,-10,6,pair?'#8882c9':'#519bbd','#92d2ec','#f4e8ff'),.72);
  oval(c,-4.4,-6.1,2.19,2.2,'#ffe4ab',0);
  shape(c,'M-8 3L-4 -2L0 1L4 -4L8 3V7H-8Z','#5998a4',.6);
  if(pair)for(const s of [-1,1]){
    at(c,3.26*s,1.73+1.12*s);
    rect(c,-2.78,0,5.56,3.75,1.36,s<0?'#666699':ruby,.78);
    oval(c,0,-1.92,3.28,3.27,s<0?'#544b67':'#ea887d',.79);c.restore();
  }
  glint(c,3.1,-7,2,paper);c.restore();
}
const memories={
  name:'夹好旅行合影',duration:9.7,
  pose(t,k){
    const bring=ramp(t,.92,3.56),pin=hold(t,3.53,4.28,.31),release=ramp(t,4.26,5.32);
    const glow=ramp(t,4.5,5.8),inspect=hold(t,5.26,9.12,.86);
    const x=-5+5*inspect,y=24-3*inspect+.68*cos(2*t),a=.079*inspect*sin(2.3*t);
    const tx=x+11*cos(a)-sin(a),ty=y+11*sin(a)+cos(a);
    const px=mix(30,tx,bring),py=mix(24,ty,bring)-6*sin(PI*bring);
    const rx=mix(px+6,x+24,release),ry=mix(py+3-10*pin,y+5,release);
    return frame(k,[[x-24,y+4],[rx,ry]],{sway:-.022*pin+a*.33,nod:.37*bring+.21*pin-.26*inspect,
      look:.74*(1-bring)+.45*inspect*sin(t*2),drop:pin,smile:t>7.06&&t<8.19},c=>{
        at(c,x,y,a);
        rect(c,-26,-20,52,37,3.74,rampColor(c,-20,17,'#ffda9d','#ea8961','#a15665'),1.55);
        rect(c,-23,-17,46,31.32,2.21,'#5c567e',1);
        shape(c,'M-23 -13Q0 -6 23 -13',null,1.45,'#ffe49b');
        travelShot(c,-10.8,.9,-.1,false);
        rect(c,-12.35,-13.1,3.4,6,.9,gold,1);
        c.restore();
        travelShot(c,px,py,mix(.37,a+.087,bring),true);
        at(c,x,y,a);
        at(c,11,-10,0,1,.83+.34*pin);rect(c,-1.92,-4,3.84,7,.94,ruby,.96);c.restore();
        for(let i=-2;i<=2;i++){
          oval(c,i*9,-16,1.41,1.45,glow>.5?'#fff29b':'#877388',.71);
          glint(c,i*9,-16,glow*(2.92+sin(3.9*t+i)));
        }
        c.restore();
      },c=>glint(c,px+5,py-8,3.17*pin));
  }
};


// 肴。等分针走到十二点，伸手按停双铃。
const clock={
  name:'掐点看钟',duration:8.9,
  pose(t,k){
    const alarm=hold(t,4.65,6.41,.16),press=hold(t,5.99,7.4,.39),reach=hold(t,4.76,8.38,1.22);
    const y=16+alarm*sin(26*t),x=-3+alarm*1.2*sin(32*t);
    const minutes=ramp(t,.62,4.72);
    return frame(k,[[-22,26],[28-29*reach,24-30*reach**4.32+2.26*press]],{nod:.41+.23*sin(2*t)-.26*alarm,
      look:-.2,drop:1.17*press,smile:t>6.76&&t<8.4},c=>{
      at(c,x,y,alarm*.067*cos(t*33));
      for(const s of [-1,1]){
        stroke(c,ink,4,s*10,12,s*13,19);
        at(c,s*13,-15,.58*s+alarm*.12*sin(t*36));
        shape(c,'M-8 1Q-8 -7 0 -7Q8 -7 8 1Z',gilt(c,-7,8),1.3);
        oval(c,0,-7,1.4,1.3,gold,.8);
        if(alarm>.1)shape(c,'M-6 -10Q0 -14 6 -10',null,1.7,'#ffe87c');
        c.restore();
      }
      rect(c,-2.3,-21+press*3,4.6,8,1,gold,1);
      rect(c,-5,-23+press*3,10,4,1.8,'#ffa666',1);
      oval(c,0,0,18,18,rampColor(c,-18,18,'#b6eeea','#5eacbc','#3e5c91'),1.5);
      oval(c,0,0,14.3,14.3,paper,1);
      for(let i=0;i<12;i++){
        c.rotate(PI/6);stroke(c,'#785269',i%3?1:1.6,0,-13,0,i%3?-12:-10);
      }
      at(c,0,0,-.8*(1-minutes));stroke(c,ink,1.8,0,0,0,-10.5);c.restore();
      stroke(c,ink,2.3,0,0,1-minutes,7);
      at(c,0,0,floor(t*5)*PI/15);stroke(c,ruby,1,0,2,0,-11);c.restore();
      oval(c,0,0,1.8,1.8,gold,.75);c.restore();
    },c=>glint(c,x-14,y-12,3.2*hold(t,6.61,7.45,.3)));
  }
};
const amulet={
  name:'轻抚长命锁',duration:9.6,
  pose(t,k){
    const lift=hold(t,.6,9,1.04),touch=hold(t,2,7.7,.83);
    const swing=(.2*sin(t*3.4)+.085*sin(t*1.7))*(1-.76*touch);
    const px=-13+5*lift,py=23-7*lift;
    const x=px+16*sin(.55+swing),y=py+16*cos(.55+swing);
    const rub=cos(4.12*t);
    return frame(k,[[px,py],[mix(26,x+10+2.7*rub,touch),mix(25,y-2+1.48*sin(t*4.12),touch)]],
      {sway:.018*sin(t*1.45),nod:.2+.55*touch,drop:1.2*touch,
        smile:t>5.75&&t<7.22},c=>{
      at(c,px,py,-.55-swing);
      shape(c,'M0 16 Q-10 -4 0 -10Q9 -4 0 16',null,2.7,'#902b4b');
      shape(c,'M0 16 Q-10 -4 0 -10Q9 -4 0 16',null,1,'#ff7991');c.restore();
      at(c,x,y,-swing*.65);
      for(const s of [-1,0,1]){
        at(c,s*8,5,swing*.55+sin(t*3+s)*.11);
        stroke(c,'#93404c',1.4,0,0,0,7);
        oval(c,0,7,2.2,2.6,s?gold:'#76dcc5',.9);c.restore();
      }
      oval(c,0,-7,4,5,null,2.7,ink);oval(c,0,-7,4,5,null,1.4,gold);
      shape(c,'M-14 3Q-21 -5 -12 -7Q-9 -11 -4 -7Q0 -9 4 -7Q9 -11 12 -7Q21 -5 14 3Q11 8 5 7Q0 12 -5 7Q-12 8 -14 3Z',
        gilt(c,-9,18),1.6);
      shape(c,'M-12 0Q-8 -6 -6 0Q-4 3 -1 0M12 0Q8 -6 6 0Q4 3 1 0',null,1.35,'#ad5349');
      oval(c,0,0,4.5,4.5,'#69c7ac',1.1);oval(c,0,0,2,2,'#fffaad',.65);
      c.restore();
    },c=>glint(c,x-9,y-5,3.3*(.5+.5*rub)*touch));
  }
};

// 苔丝与垂耳兔爱丽丝。帽檐前后分层，露出的耳朵先于脸颊抖动。
function rabbit(c,t,v){
  if(v<.001)return;
  at(c,0,9-17*v,.11*sin(t*3));
  for(const s of [-1,1]){
    at(c,s*6,-4,s*(.43+.21*sin(t*5+s)));
    oval(c,s*3,4,4,9,paper,1);oval(c,s*3.6,5,1.9,6,'#ffacbb',0);c.restore();
  }
  oval(c,0,0,9.5,8.7,paper,1.15);
  const blink=hold(t,5.53,5.85,.1);
  for(const s of [-1,1]){
    oval(c,s*4,-.65,1.25,1.7-1.4*blink,ink,0);
    oval(c,s*5,2,1.9,.86,'#ffadba',0);
  }
  oval(c,0,1,.96,.72,'#cf6382',0);
  shape(c,'M-2 2Q-1 4 0 2Q1 4 2 2',null,.85);c.restore();
}
const magic={
  name:'礼帽变垂耳兔',duration:10.6,
  pose(t,k){
    const wave=hold(t,.74,4.45,.58),tap=wave*(.5+.5*sin(t*5.5));
    const reveal=hold(t,3.96,9.5,.73),y=18+1.4*cos(t*2)-2*reveal;
    const x=31-8*tap,h=24-5*wave+4*tap;
    return frame(k,[[-25,y+7],[x,h]],{sway:.033*sin(t*2.65)*wave-.021*reveal,look:-.4*reveal,
      nod:.44*tap,drop:1.27*tap,smile:t>4.48&&t<5.43},c=>{
      at(c,-6,y);
      shape(c,'M-15 0L-12 21Q0 26 12 21L15 0Z',rampColor(c,0,24,'#3e3466','#665692','#2e234e'),1.55);
      shape(c,'M-14 3L14 3L13 10Q0 14 -13 10Z',ruby,.9);
      oval(c,0,0,21,5.5,'#654983',1.4);
      oval(c,0,-.5,15,3.6,'#231437',.85);
      c.beginPath();c.rect(-22,-31,44,33);c.clip();rabbit(c,t,reveal);c.restore();
      at(c,-6,y);shape(c,'M-20 0Q0 7 20 0Q12 11 -12 6Z','#674d91',1);
      shape(c,'M-17 1Q-1 7 17 1',null,1,gold);
      if(reveal>.5)for(const s of [-1,1])oval(c,s*5,2,2.6,2.45,paper,1);
      glint(c,0,13,4,gold);c.restore();
      at(c,x,h,-.58-.61*tap);
      rect(c,-2,-6,4,16,1,'#41305c',1);
      rect(c,-2,6,4,5,.8,gold,1);c.restore();
    },c=>{
      at(c,x,h,-.58-.61*tap);
      rect(c,-2,-24,4,20,1,'#41305c',1);
      rect(c,-2,-25,4,6,.6,paper,1);
      glint(c,0,-25,2+3*tap,'#fff6a6');c.restore();
      scatter(c,-6,y-4,(t-3.94)/1.03,'#ff969e');
    });
  }
};
function card(c,x,y,a,w,face){
  at(c,x,y,a,w,1);
  rect(c,-6.75,-9.5,13.5,19,1.8,'#fff8ed',1.08);
  if(face){
    shape(c,'M0 5C-9 -1 -2 -7 0 -3C2 -7 9 -1 0 5Z',ruby,.7,'#9a3254');
    oval(c,-4,-6.6,.9,1,ruby,0);oval(c,4,6.6,.9,1,ruby,0);
  }else{
    rect(c,-5.2,-8,10.4,16,1,'#644496',.65);
    shape(c,'M0 -6L4 0L0 6L-4 0Z','#b484c7',.75,paper);
    glint(c,0,0,2.7);
  }
  c.restore();
}
const cards={
  name:'悬浮扑克牌',duration:9.9,
  pose(t,k){
    const fan=hold(t,.54,9.2,.78),fly=hold(t,1.8,8.59,1.6),flip=ramp(t,3.5,4.8)+ramp(t,6.2,7.4);
    const handX=23+12*sin(t*2)*fly,handY=25-4*fly+2.8*cos(t*2)*fly;
    const x=mix(-16,handX-8,fly),y=mix(15,handY-19,fly)-10*sin(fly*PI);
    const w=cos(flip*PI);
    return frame(k,[[-20,27],[handX,handY]],{sway:-.025*sin(t*2)*fly,shift:1.5*fly,
      look:fly*x/35,nod:.43*(1-fly),smile:t>4.93&&t<5.73},c=>{
      for(let i=-2;i<=2;i++){
        const a=i*.32*fan;
        card(c,-20+sin(a)*14,26-cos(a)*14,a,1,false);
      }
      card(c,x,y,-.13+fly*.24*sin(t*2.8),max(.05,abs(w)),w<0);
      if(fly>.01){
        at(c,x,y+13,.06*sin(t*4));c.globalAlpha*=.65*fly;
        oval(c,0,0,7,1.4,null,.85,'#ffe094');c.restore();
      }
    },c=>{
      glint(c,x+8,y-7,fly*(2+sin(t*5)));
      scatter(c,x,y,(t-4.35)/.9,'#ffe391');
    });
  }
};

// 里芙偏爱凉爽的环境。折扇先展开，扇面、手腕与风痕有各自的相位。
const cool={
  name:'摇扇乘凉',duration:9.4,
  pose(t,k){
    const open=hold(t,.57,8.93,.85),wave=hold(t,1.38,8.22,.68),u=4.43*t;
    const x=31+6*open+4*wave*cos(u),y=23-9*open-3.2*wave*sin(u);
    const angle=-.14+.28*wave*sin(u-.27),span=.09+.79*open;
    return frame(k,[[-19+6*open,28-8*open],[x,y]],{sway:-.019*open+.013*wave*sin(u),
      shift:-1.12*wave,nod:.27*(open-wave),look:.53*(open-wave),smile:t>4.32&&t<5.66},c=>{
      at(c,x,y,angle);
      for(let i=-4;i<4;i++){
        const a=i*span/4,b=a+span/4;
        const p=sin(a),q=-cos(a),r=sin(b),s=-cos(b);
        c.beginPath();c.moveTo(p*11,q*11);c.lineTo(30*p,30*q);c.lineTo(30*r,30*s);
        c.lineTo(11*r,11*s);c.closePath();
        finish(c,i%2?'#c5e9ff':'#8cc2f4',.7,'#475b99');
        stroke(c,'#4e5490',1.55,0,0,30*p,30*q);
        stroke(c,'#f8f7ff',1.6,27*p,27*q,27*r,27*s);
        if(i%2&&open>.45)glint(c,20*sin((a+b)/2),-20*cos((a+b)/2),2.6*open,paper);
      }
      stroke(c,ink,1.6,0,0,30*sin(span),-30*cos(span));c.restore();
    },c=>{
      at(c,x,y,angle);rect(c,-1.8,4,3.6,5,1.23,gold,.89);c.restore();
      for(let j=0;j<3;j++){
        const a=(u/tau+j/3)%1;
        at(c,x-12-37*a,y-15-j*6-3*sin(a*PI),.23);
        c.globalAlpha*=wave*sin(a*PI);
        shape(c,'M0 1 Q-18 4 -19 -1 Q-19 -5 -15 -3',null,2.25,'#6895c1');
        shape(c,'M0 1 Q-18 4 -19 -1 Q-19 -5 -15 -3',null,1.12,'#e7fbff');c.restore();
      }
    });
  }
};
// 无限之视的「无尽霜刃」。冰晶先在掌缘集结，再沿刃脊生长，双手分开将霜刃收作碎晶。
const frost={
  name:'凝聚无尽霜刃',duration:9.6,
  pose(t,k){
    const gather=hold(t,.64,8.2,1.27),spread=hold(t,3.26,7.74,1.23);
    const check=spread*sin(t*2.63),melt=ramp(t,6.63,8.32);
    const grip=s=>[s*(30-17*gather+24*spread)+1.72*check,26-3.35*gather-8.16*spread+s*1.92*check];
    const grips=[grip(-1),grip(1)];
    const glacial=(c,i)=>{
      const s=i?1:-1,[x,y]=grips[i],size=hold(t,1.6+i*.34,8+i*.17,1.19);
      if(size<.001)return;
      at(c,x,y,s*(.15+.71*spread)+.067*check,size);
      shape(c,'M-3 8L0 11L3 8L2 -9H-2Z','#50628d',1.3);
      shape(c,'M-11 -9L-6 -13L0 -10L6 -13L11 -9L0 -5Z',rampColor(c,-14,-6,'#fff','#a5daff','#5075c5'),1.2);
      at(c,0,-10,0,1,.12+.88*size);
      shape(c,'M-4 0L-7 -12L0 -33L7 -12L4 0Z',rampColor(c,-33,0,'#fff','#95f5ff','#416fc2'),1.3,'#315286');
      shape(c,'M0 -32L0 -4L6 -12Z','#669de9',.75,'#b9efff');
      stroke(c,paper,1.2,-4,-12,0,-27);
      shape(c,'M-3 -9L0 -14L3 -9L0 -4Z',paper,.93,'#5ea4c7');
      glint(c,-2,-15-12*cos(t*3.1),3.3*spread,paper);
      c.restore();c.restore();
    };
    return frame(k,grips,{outer:[true,true],sway:.026*check,look:.5*check,
      nod:.39*gather-.32*spread,shift:1.43*check,drop:gather-1.65*spread},c=>{
        glacial(c,0);glacial(c,1);
      },c=>{
        for(const [i,[x,y]] of grips.entries()){
          const s=i?1:-1;
          for(let j=0;j<8;j++){
            const u=(t*.77+j/8)%1,d=(1-u)*(12+15*(j%3))*(1-melt);
            const px=x+s*(d*cos(j*2.2)+19*spread),py=y-11-d*sin(j*2)-9*spread;
            glint(c,px,py,gather*(1-melt)*2.87*sin(u*PI),j%2?paper:'#80ecff',u*1.57);
          }
          scatter(c,x+21*s,y-22,(t-6.82-i*.24)/1.42,'#7df5ff');
        }
      });
  }
};


// 芬妮的冰感美容滚轮。下端握柄不变长，轮面顺着脸颊滚动。
const roller={
  name:'滚轮护肤',duration:9.6,
  pose(t,k){
    const lift=hold(t,.59,8.92,1.22),roll=hold(t,1.89,7.36,.49),test=hold(t,7.59,8.96,.46);
    const u=.5-.5*cos((t-1.88)*3.49),a=-.27-.16*lift+.12*roll*u;
    const x=31+8.5*lift+2.2*roll*u,y=23-17*lift-9.7*roll*u;
    const q=(11.3*u)%tau;
    return frame(k,[[-26+14*lift,25-7*lift],[x,y]],{outer:[false,true],sway:.027*lift-.018*roll*u,
      nod:.28*test,shift:.92*lift,look:.54*test,smile:(t>3.35&&t<4.8)||(t>6.7&&t<7.63)},c=>{
        at(c,x,y,a);
        rect(c,-2.8,-16,5.6,24,2.6,rampColor(c,-16,8,'#fff7dc','#ffb8c5','#d66080'),1.22);
        rect(c,-3.3,-14,6.6,3,1,gold,1);
        shape(c,'M-10 -24V-19Q-10 -14 0 -14Q10 -14 10 -19V-24',null,3.15,ink);
        shape(c,'M-10 -24V-19Q-10 -14 0 -14Q10 -14 10 -19V-24',null,1.58,gold);
        rect(c,-10.5,-26,21,9,4.1,rampColor(c,-26,-17,'#ebffef','#87ddd0','#529caf'),1.18);
        for(const s of [-1,1])oval(c,10.3*s,-21.5,1.45,2.28,gold,.85);
        stroke(c,'#fff',1.4,-6,-22+2.45*sin(q),4,-22+2.45*sin(q));
        c.restore();
      },c=>{
        glint(c,46,3,3.8*test);glint(c,30,-16,3.1*test,paper);
      });
  }
};
// 芬妮把精华倒在手背上，轻轻晃动检查质地，再立起瓶身。
const serum={
  name:'试用护肤精华',duration:9.8,
  pose(t,k){
    const lift=hold(t,.5,8.87,1.06),pour=hold(t,1.91,6.31,.88);
    const pinch=hold(t,2.86,3.88,.41)+hold(t,4.33,5.37,.44);
    const check=hold(t,6.03,9.08,1.07);
    const lx=-29+2*lift-1.4*check,ly=24-6.5*lift+1.2*pinch;
    const rx=26-17*lift+4*check+2*check*sin(t*5),ry=25+3*lift-9*check+1.47*check*cos(t*5);
    const a=.16+1.42*pour+.04*pinch,b=1-.11*pinch;
    const tipX=lx+32*sin(a),tipY=ly-32*cos(a);
    return frame(k,[[lx,ly],[rx,ry]],{sway:.022*check-.012*pour,
      look:-.53*lift+.82*check,nod:.44*lift+.23*pinch,drop:.96*pinch,smile:t>7.15&&t<8.26},c=>{
        at(c,lx,ly,a,1.16*b,1.09);c.translate(0,-7.35);
        rect(c,-9,-14,18,26,5,rampColor(c,-14,12,'#fff5dd','#ffbeae','#d35080'),1.34);
        rect(c,-5,-18,10,5,1.45,gilt(c,-18,5),1);
        shape(c,'M-4 -18L-2 -22H2L4 -18Z','#f3fffe',.93);
        oval(c,0,-8,4,4,paper,.76);glint(c,0,-8,2.96,ruby);
        stroke(c,'#fff',1.35,-6,-10,-6,2);
        rect(c,-7,7,14,2.4,1,gold,.77);c.restore();
      },c=>{
        for(const start of [3.15,4.64]){
          const u=sat((t-start)/.49);
          if(u>0&&u<1)oval(c,mix(tipX,rx-3,u),mix(tipY,ry-2,u*u),1.73,2.42,'#ffd366',.73,'#a45a59');
          glint(c,rx-2,ry-3,4*hold(t,start+.47,start+1.14,.27));
        }
        glint(c,rx,ry-6,check*(2.3+1.57*sin(t*5)));
      });
  }
};


// 茉莉安家里的暗语。转动三个独立的刻纹环，合拢花纹后，暗格从筒内滑出。
const cipher={
  name:'转环对暗号',duration:10.4,
  pose(t,k){
    const place=hold(t,.41,9.91,.98),unseal=hold(t,6.82,9.68,.84);
    const center=3-10*unseal,y=23-2*place;
    const wheels=[0,1,2].map(i=>ramp(t,1.83+i*1.69,2.97+i*1.69));
    const rotate=wheels.reduce((s,q)=>s+q,0),swipe=sin(PI*rotate)**2;
    const rx=mix(25,center-6+9*(ramp(t,2.74,3.55)+ramp(t,4.46,5.3)),hold(t,.66,7.13,1.09));
    const ry=mix(24,y+2-4.9*swipe,place)-2*unseal;
    return frame(k,[[center-21,y+3],[rx+3*unseal,ry]],
      {look:(rx-4)/37,nod:.44*place+.21*swipe-.35*unseal,drop:swipe,shift:1.28*unseal,
        sway:.019*(rotate-1)*place,smile:t>7.97&&t<8.9},c=>{
        at(c,center,y);
        rect(c,10,-8,12+21*unseal,16,2,'#774758',1.12);
        if(unseal>.01){
          at(c,17,0,0,unseal,1);
          rect(c,0,-6,23,12,1.4,paper,.85);
          for(let i=0;i<3;i++){
            at(c,6*i+5,0);
            shape(c,'M-2 -2L0 2L2 -2',null,1.49,i===1?ruby:'#61479b');c.restore();
          }
          rect(c,22,-9,4,18,1.45,gilt(c,-9,18),1);c.restore();
        }
        rect(c,-24,-11,44,22,4,rampColor(c,-11,11,'#e5cbab','#b37976','#513755'),1.4);
        for(const x of [-20,17])rect(c,x-2.5,-13,5,26,1.72,gilt(c,-13,26),.99);
        for(let i=0;i<3;i++){
          at(c,-10+i*9,0);
          rect(c,-4.39,-11.2,8.78,22.4,.92,rampColor(c,-11,11,'#aca5d4','#6a578e','#352d59'),1);
          for(let m=0;m<4;m++){
            const a=(wheels[i]-1)*(1+i%2)*PI/2+m*PI/2;
            if(cos(a)<.05)continue;
            at(c,0,9*sin(a),0,1,cos(a));
            if(m===0)shape(c,'M-3 0L0 -4L3 0L0 4Z',gold,.85);
            else if(m===1)oval(c,0,0,2.18,2.18,paper,.8);
            else shape(c,'M-3 1L0 -2L3 1',null,1.37,'#dff3ff');
            c.restore();
          }
          c.restore();
        }
        shape(c,'M-18 -2L-15 0L-18 2Z',ruby,.71);
        shape(c,'M15 -2L12 0L15 2Z',ruby,.71);c.restore();
      },c=>{
        for(let i=0;i<3;i++)glint(c,center-10+9*i,y-7,3.2*hold(t,2.92+i*1.69,3.63+i*1.69,.27));
        glint(c,center+30,y-7,4.3*unseal);
      });
  }
};

// 取出两颗连梗的黑樱桃，轻轻提起来转看光泽，再交给分析员。
function cherry(c,x,y,r){
  at(c,x,y,0,r/5);
  shape(c,'M0 -4C5 -7 8 -2 5 3Q0 8 -5 3C-8 -2 -5 -7 0 -4Z',
    rampColor(c,-5,6,'#bf4266','#832048','#341d42'),1.06,'#39233e');
  oval(c,-2.8,-2,1.43,1.07,'#ffe8da',0);c.restore();
}
const cherries={
  name:'挑选黑樱桃',duration:9.7,
  pose(t,k){
    const pick=hold(t,.46,9.48,1.23),offer=hold(t,2.86,7.41,1.27);
    const up=hold(t,1.86,8.14,.8),clear=hold(t,2.13,7.98,1.17);
    const swing=offer*sin(t*4.61),inspect=hold(t,4.97,7.24,.63);
    const x=-6-11.4*clear,y=25+1.62*clear;
    const tx=1+37*offer+1.61*swing,ty=12-8*up+15.1*sin(PI*offer)+3.24*offer;
    const rx=mix(24,tx,pick),ry=mix(24,ty,pick)+5.43*sin(PI*pick);
    // 手松开后果梗停在篮中，臂长不随果实的摆动而改变。
    const height=hold(t,1.69,8.25,.11);
    const gx=mix(1,rx,height),gy=mix(12,ry,height);
    return frame(k,[[x-19,y+1],[rx,ry]],{look:-.45*pick+.97*offer,outer:[false,false],
      nod:.55*pick-.41*offer,shift:offer,sway:.029*offer-.014*swing,smile:t>6.36&&t<7.43},c=>{
        at(c,x,y);
        shape(c,'M-19 -5L-14 12Q0 16 14 12L19 -5Z',rampColor(c,-5,14,'#fff2bb','#e9ad68','#ad6047'),1.36);
        oval(c,0,-5,19,5.17,'#79504a',1.17);
        for(let i=-2;i<3;i++)cherry(c,6.7*i,-6+(i%2)*2.2,4.68);
        c.restore();
        at(c,gx,gy,.25*swing-.13*inspect,1+.13*offer);
        shape(c,'M-5 15Q-6 6 0 0Q3 4 6 13',null,1.78,'#4c5939');
        shape(c,'M0 1Q3 -6 11 -3Q9 4 0 1Z','#82b96b',1.13);
        stroke(c,'#f3edaf',.97,1,1,7,-2);
        cherry(c,-5,16,5.74);cherry(c,6,14,5.52);c.restore();
        at(c,x,y);
        shape(c,'M-19 -4Q0 3 19 -4L15 11Q0 17 -15 11Z',rampColor(c,-4,14,'#ffefad','#edb56d','#ac634c'),1.21);
        for(let i=-2;i<=2;i++)stroke(c,'#b26e4f',1.06,i*6,-1,i*5,11);
        shape(c,'M-16 3Q0 9 16 3M-15 7Q0 13 15 7',null,1.27,'#fff2ba');
        at(c,0,2,0,.72);shape(c,'M0 0Q-12 -10 -9 4L-1 2L8 6Q12 -9 0 0Z',ruby,1);
        oval(c,0,1,2.3,2.3,gold,.94);c.restore();c.restore();
      },c=>glint(c,gx+3,gy+13,3*inspect,paper));
  }
};


// 安卡希雅。筷尖从杯里挑出面条，抬高再放下，蒸汽逐渐飘散。
function steam(c,x,y,t,a){
  for(let j=-1;j<=1;j++){
    const u=(t*.61+1+j*.31)%1;
    at(c,x+j*7+sin(t*3+j)*2,y-19*u,.1*j);
    c.globalAlpha*=a*sin(u*PI);
    shape(c,'M0 0C-5 -6 5 -6 0 -12',null,2.4,'#fffdf4');c.restore();
  }
}
const noodles={
  name:'挑起泡面',duration:10.1,
  pose(t,k){
    const dip=hold(t,.5,9.67,.96);
    const up=hold(t,1.86,5,1.05)+hold(t,5.31,8.99,1.21),lift=hold(t,6.4,8.7,.8);
    const x=-8+6*lift,y=26-7*lift;
    const rx=31-14*dip+6.3*up,ry=25-3*dip-3*up;
    const tx=x+6+10*(1-dip)+2*up,ty=y-7-20*up-7*(1-dip);
    return frame(k,[[x-13,y+3],[rx,ry]],{sway:.025*up-.031*lift,
      shift:-up,nod:.6*dip-.45*up,drop:lift,smile:t>7.34&&t<8.3},c=>{
        at(c,x,y);
        shape(c,'M-16 -8L-12 14Q0 19 12 14L16 -8Z',rampColor(c,-8,17,'#ffefe0','#ffd984','#d87740'),1.4);
        shape(c,'M-15 -2Q0 3 15 -2L13 9Q0 14 -13 9Z','#e7564e',.78);
        shape(c,'M-9 5Q-6 1 -3 5T3 5T9 5',null,2.4,paper);
        oval(c,0,-8,16,5.4,'#fffce5',1.25);
        oval(c,0,-8,13.5,3.3,'#c77d38',.9);
        for(let i=-2;i<=2;i++)oval(c,4.6*i,-8+1.1*sin(i*4),1.2,1.2,i%2?'#71954b':gold,0);
        c.restore();
        steam(c,x,y-12,t,.72);
        // The handle ends belong behind the hand, not across the glove.
        for(const s of [-1,1]){
          const a=tx+.74*s,b=ty+.78*s,d=rx+(rx-tx)*.27,e=ry+(ry-ty)*.27+2.28*s;
          const u=mix(a,d,.6),v=mix(b,e,.6);
          stroke(c,'#633449',2.7,u,v,d,e);stroke(c,'#ffb479',1.08,u,v,d,e);
        }
      },c=>{
        if(dip>.94&&up>.09){
          for(let i=-1;i<=1;i++){
            const cx=tx+2.2*i,cy=ty-.33*i;
            c.beginPath();c.moveTo(cx,cy);
            c.bezierCurveTo(cx-4,cy+7,cx+3.8*sin(t*5+i),y-12,cx-2,y-8+i);
            finish(c,null,2.8,'#a86638');c.strokeStyle='#ffda70';c.lineWidth=1.65;c.stroke();
          }
        }
        for(const s of [-1,1]){
          const a=tx+.74*s,b=ty+.78*s,d=rx+(rx-tx)*.27,e=ry+(ry-ty)*.27+2.28*s;
          const u=mix(a,d,.69),v=mix(b,e,.69);
          stroke(c,'#633449',2.7,a,b,u,v);stroke(c,'#ffb479',1.08,a,b,u,v);
        }
      });
  }
};
// 安卡希雅从开窗纸盒里拿出中古机甲手办。抽出内托后左右转动检查关节，最后放回。
function relic(c,t,turn){
  at(c,0,0,0,turn,1);
  oval(c,0,0,10,2.55,'#444562',1.1);
  for(const s of [-1,1]){
    rect(c,s*4-2.32,-8,4.64,7.63,1.47,'#7974bd',1.05);
    rect(c,s*4-3,-4,6,3.96,1.32,paper,.92);
    at(c,6*s,-12,s*(.45+.19*sin(t*3)));
    rect(c,-2.6,0,5.2,7.3,1.24,'#625593',.9);
    rect(c,-3,-1.8,6,4.2,1.21,paper,.99);c.restore();
  }
  rect(c,-5.41,-15,10.82,9.5,2.7,rampColor(c,-15,-6,'#c5f7ff','#8c88e0','#6f558b'),1.14);
  shape(c,'M-3 -12H3L0 -8Z',ruby,.91);
  shape(c,'M-8 -19Q-6 -27 0 -26Q7 -26 8 -19L7 -14Q0 -11 -7 -14Z',china(c,-26,14),1.25);
  rect(c,-6.9,-20,13.8,5.7,2.79,'#383959',.8);
  for(const s of [-1,1]){
    stroke(c,'#81f8e6',1.82,s*2,-16.7,s*4.3,-17.72);
    stroke(c,ink,3.27,s*3,-22,s*8,-28);stroke(c,gold,1.67,s*3,-22,s*8,-28);
  }
  stroke(c,paper,1.33,-3,-24,1,-24);c.restore();
}
const figure={
  name:'拆盒看旧手办',duration:10.7,
  pose(t,k){
    const open=hold(t,.88,9.78,.81),take=hold(t,1.98,8.76,1.32),show=hold(t,3.38,7.46,.87);
    const sweep=show*sin((t-4.12)*2.85);
    const x=-11-6*take,y=22+3.4*take;
    const fx=x+1+31*take,fy=y+7-6*take-5*sin(PI*take)-.8*show;
    const a=.13*sweep,w=cos(.79*sweep);
    const dock=hold(t,1.05,9.66,.83);
    const rx=mix(19,fx+8,dock),ry=mix(23,fy-4,dock);
    return frame(k,[[x-14,y+1],[rx,ry]],{sway:.027*sweep+.02*take,
      nod:.47*open-.23*show,look:.49*take-.32*(1-take)+.15*sweep,drop:open-take,
      smile:t>6.04&&t<6.88},c=>{
        at(c,x,y);
        rect(c,-15,-23,30,35,2.54,rampColor(c,-23,12,'#c2e4ff','#8173bd','#553977'),1.52);
        rect(c,-11,-17,22,24,.97,'#454669',1.16);c.restore();
        at(c,fx,fy,a);relic(c,t,w);c.restore();
        at(c,x,y);
        const flap=cos(PI*open);
        at(c,-13,0,0,flap,1);
        if(flap<0)rect(c,0,-22,27,33,1.74,rampColor(c,-22,10,'#ffa3c3','#cb548d','#654f8a'),1.12);
        else rect(c,1,-20,25,29,1.24,null,3.8,'#cb548d');
        rect(c,2.6,-18.6,21.8,23,1.41,flap>0?'#cdf8ff74':'#f3d2e6',.87);
        stroke(c,'#fffcde',1.31,4.9,-6,11.1,-15);
        glint(c,9.4,7.85,2.48,paper);stroke(c,paper,1.29,14,8,22,8);
        c.restore();c.restore();
      },c=>{
        glint(c,fx+8*w,fy-21,3.7*show*(.63+.37*sin(4*t)),'#bafafa');
        scatter(c,fx,fy-14,(t-3.39)/1.13,'#a3d9ff');
      });
  }
};


// 米娅离家出发。把折好的围巾装进行李箱，合盖，扣上两边的搭扣。
const journey={
  name:'收拾出发行囊',duration:10.2,
  pose(t,k){
    const put=ramp(t,1.56,3.57),close=ramp(t,4,5.51);
    const press=hold(t,5.71,6.64,.33),carry=hold(t,6.85,9.9,.95);
    const a=.108*carry*sin(t*3.8),x=4*carry,y=29-5*carry+1.7*sin(t*3.8)*carry;
    const h=cos(PI*close);
    const px=28-28*put,py=19+9*put-3.28*sin(PI*put);
    const slide=ramp(t,3.53,4.68);
    return frame(k,[[x-21+3*press,y+press],[mix(px+6,x+21-5*press,slide),mix(py+2,y+press,slide)]],
      {sway:.025*(1-put)+a*.24,shift:-1.3*carry,
        nod:.66*put-.52*carry,look:(1-put)*.71,drop:1.18*press,smile:t>7.7&&t<8.8},c=>{
        at(c,x,y,a);
        if(h>0){
          at(c,0,-8,0,1,h);
          rect(c,-22,-22,44,25,4,'#4a99bc',1.5);
          rect(c,-18,-18,36,20,3,'#4c648a',.92);
          for(const s of [-1,1])stroke(c,'#98b6ce',1.55,-17*s,-17,17*s,0);
          c.restore();
        }
        rect(c,-22,-8,44,23,4,'#8ed9e6',1.55);
        rect(c,-19,-6,38,15,3,'#365483',1);
        rect(c,-18,-4,16,12,3,'#f9c096',1);
        rect(c,0,-4,17,12,3,'#9e86c9',1);c.restore();
        if(h>-.98){
          at(c,px,py,.23-.3*put,1-.22*put);
          rect(c,-11,-8,22,15,4,rampColor(c,-8,7,'#ffd6e4','#ef7790','#ac4d80'),1.18);
          rect(c,-12,-10,24,10,4,rampColor(c,-10,0,'#fff0cf','#ff837b','#ce4d75'),1.08);
          stroke(c,'#ffe2d7',2.1,-5,-9,-1,-1);stroke(c,'#ffe2d7',1.32,-1,-9,3,-1);
          for(let i=-2;i<=2;i++)stroke(c,'#ffa686',1.43,4*i,7,4*i+1,10);
          glint(c,4,-6,2,paper);c.restore();
        }
        at(c,x,y,a);
        shape(c,'M-21 4Q0 7 21 4V11Q21 15 17 15H-17Q-21 15 -21 11Z','#5caabc');
        rect(c,-7,8,14,4,2,'#234b68',1);
        if(h<0){
          at(c,0,-8,0,1,-h);
          rect(c,-22,0,44,18,4,rampColor(c,0,20,'#bcf7f6','#5acadd','#3690b7'),1.45);
          for(const s of [-1,1]){
            rect(c,s*14-2,0,4,18,.8,'#7d4b57',.84);
            rect(c,s*14-3,12+press,6,6,1,gilt(c,12,7),.9);
          }
          oval(c,-2,8,7,5.8,'#326f9c',.8,paper);
          glint(c,-2,8,4.6);c.restore();
        }
        c.restore();
      },c=>{
        for(const s of [-1,1])glint(c,x+s*14,y+4,3.6*press);
      });
  }
};
// 桌上推币机。手上那枚币落进槽口后，推板才前进，最前排的币滚落到接盘。
function coin(c,x,y,a=0,w=1){
  at(c,x,y,a,1,w);
  oval(c,0,0,4.5,4.6,gilt(c,-5,10),1.05);
  oval(c,0,0,2.9,3,'#f3ac32',.75,'#b16931');
  glint(c,0,0,2.1);c.restore();
}
const arcade={
  name:'玩推币机',duration:10.9,
  pose(t,k){
    const load=hold(t,.82,4.54,1.54),fall=ramp(t,2.4,3.2);
    const push=hold(t,3.4,5.21,.69)+hold(t,5.35,7.66,.77);
    const win=hold(t,6.8,10.1,.85);
    const x=29-31*load+8*win,y=24-28*load**3.4-13*win;
    return frame(k,[[-28+4*win,26-4*push],[x,y]],
      {sway:.029*(1-load)-.031*win,drop:1.47*push,nod:.72*push,
        look:.6*(1-load)*(1-push),smile:t>7.3&&t<8.9},c=>{
        at(c,-2,20);
        rect(c,-22,-25,44,49,6,rampColor(c,-25,24,'#ff94bb','#d45594','#7b5ca9'),1.55);
        rect(c,-18,-16,36,29,2,'#303760',1.22);
        rect(c,-6,-23,12,4,1.8,'#352c51',1);
        for(const s of [-1,1])for(let i=0;i<2;i++){
          oval(c,s*(11+5*i),-20,1.62,1.62,sin(8*t+i*PI)>0?'#ffefa4':'#f6b39f',.6);
        }
        rect(c,-16,-10+6*push,32,6,1,'#90c5df',1);
        rect(c,-17,4,34,4,1,'#8186ae',.9);
        for(let i=-1;i<=1;i++){
          coin(c,10*i,-3+6*push,0,.59);
          if(fall>.99&&i===0)coin(c,0,-8+6*push,.09,.52);
        }
        rect(c,-16,14,32,8,2,'#523460',1.05);
        for(let i=-1;i<=1;i++){
          const drop=ramp(t,5.97+i*.24,6.65+i*.24);
          coin(c,10*i,3+14*drop+.64*push,.7*sin(drop*PI),.48+.45*sin(drop*PI));
        }
        shape(c,'M-18 18Q0 21 18 18L16 23H-16Z','#a385d5',1);
        stroke(c,'#fff3f396',1.4,-15,-6,-8,-13,0,-13,-15,2);c.restore();
      },c=>{
        if(fall<1)coin(c,-2+(x+2)*(1-fall),mix(y+2,12,fall),2.6*fall,1-.5*fall);
        scatter(c,-2,36,(t-6.24)/1.23);scatter(c,-2,15,(t-7.19)/1.65,'#70ffff');
        for(let i=0;i<5;i++){
          const u=(t-6.55-i*.22)/1.71;
          if(u<0||u>1)continue;
          const side=i%2?1:-1;
          coin(c,-3+side*(7+u*(20+5*i)),32-45*sin(PI*u)+14*u,u*7,.26+.65*abs(cos(7*u)));
        }
      });
  }
};

// 肴用靠枕垫下巴。先捏瘪两角，再慢慢打瞌睡，小幅呼吸。
const doze={
  name:'抱枕打盹',duration:10.8,
  pose(t,k){
    const lift=hold(t,.63,10.35,1.54),snooze=hold(t,2.72,9.8,1.45),breathe=cos(t*2.33);
    const squeeze=.5+.5*sin(3.02*t),y=28-12*lift+breathe*snooze;
    const angle=.11*snooze+.054*lift*sin(t*1.2);
    return frame(k,[[-26+4*lift,y+5-2*lift],[26-4*lift,y+4+2*lift]],
      {sway:angle*.26,drop:1.52*snooze-.38*breathe,nod:.24*lift+.72*snooze,
        shift:1.4*snooze,smile:t>3.37&&t<9.73},c=>{
        at(c,0,y,angle,1-.064*lift*squeeze,1+.036*lift*squeeze);
        shape(c,'M-21 -11Q-32 -23 -17 -18Q-3 -22 16 -18Q32 -23 22 -10Q28 0 22 12Q32 23 17 18Q0 22 -17 18Q-31 23 -22 10Q-27 0 -21 -11Z',
          rampColor(c,-20,21,'#fff3c7','#feb29d','#cf7a8d'),1.65);
        shape(c,'M-19 -9Q-23 0 -18 10M-16 13Q0 18 16 13M19 11Q23 0 19 -10M16 -14Q0 -18 -17 -14',
          null,1.45,'#fff5d9');
        shape(c,'M-14 -9L-20 -13M16 -9L20 -13M16 9L20 13M-14 10L-20 14',null,1.2,'#ac576f');
        // 一只绣在枕面上的小懒鱼。
        shape(c,'M-14 0Q-5 -12 8 -3L14 -7Q11 0 14 7L8 3Q-5 12 -14 0Z','#fff8da',.92,'#954b58');
        shape(c,'M-9 -1Q-7 2 -5 -1M0 -3Q4 -2 0 2',null,1.1,'#954b58');c.restore();
      },c=>{
        for(let i=0;i<3;i++){
          const u=(t*.45+i/3)%1;
          at(c,-25-12*u+3*sin(t*2),-6-28*u);
          c.globalAlpha*=snooze*sin(PI*u)*.85;
          const size=2+4*u;
          oval(c,0,0,size,size,'#d9f6ff66',1.05,'#86a5ce');
          oval(c,-.34*size,-.49*size,.27*size,.21*size,paper,0);c.restore();
        }
      });
  }
};
const sparks={
  name:'手持小烟花',duration:10.2,
  pose(t,k){
    const light=hold(t,.85,3.89,.94),burn=hold(t,2.33,9.48,.63),sweep=hold(t,3.53,9.3,1.05);
    const a=-.34-.33*light+.57*sweep+.4*sin(t*2.38)*sweep;
    const x=31-8*light+6*cos(t*2.38)*sweep,y=26-5*light-5*sin(t*2.38)*sweep;
    const px=x+29*sin(a),py=y-29*cos(a);
    const lx=-27+28*light,ly=25-11*light;
    return frame(k,[[lx,ly],[x,y]],{sway:.03*sweep*sin(t*2.38),
      drop:light,look:.83*burn-.4*light,nod:.43*light,smile:t>5.4&&t<6.81},c=>{
        at(c,x,y,a);
        stroke(c,ink,2.2,0,7,0,-29);stroke(c,'#f0daba',1.08,0,7,0,-29);
        stroke(c,'#8b516a',4,0,5,0,-7);stroke(c,ruby,2,0,3,0,-6);
        c.restore();
        if(light>0){
          at(c,lx,ly,.23);
          c.globalAlpha*=light;
          rect(c,-5,-7,10,13,1.83,'#a94b5b',1.24);
          rect(c,-5,-11,10,5,1.55,gilt(c,-11,5),.92);
          at(c,0,-11,.14*sin(t*9),1,.85+.19*cos(t*10));
          shape(c,'M0 0Q-7 -1 0 -12Q7 0 0 0Z','#ffcf52',1.24,'#ba593d');c.restore();c.restore();
        }
      },c=>{
        at(c,x,y,a);stroke(c,ink,2.43,0,-6,0,-29);stroke(c,'#fff0c4',1.08,0,-6,0,-29);c.restore();
        if(!burn)return;
        at(c,px,py,0,burn);
        for(let i=0;i<18;i++){
          const v=(t*2.46+.131*i)%1,d=i*2.4+.43*sin(3*t+i),r=4+v*(9+i%6*2.7);
          const q=cos(d),s=sin(d),yy=9*v*v;
          const col=i%3?gold:'#ff9980';
          stroke(c,col,1.15,q*r,s*r+yy,q*(r-4),s*(r-4)+yy);
          glint(c,q*r,s*r+yy,(1-v)*3.7,i%2?col:paper,d);
        }
        glint(c,0,0,8+2*cos(26*t),'#ffb349',2*t);glint(c,0,0,5.6,paper,.67);
        c.restore();
      });
  }
};

// 苔丝的日记。笔尖沿纸面移动，笔迹只延伸到已经写到的位置。
const diary={
  name:'写秘密日记',duration:10.6,
  pose(t,k){
    const open=hold(t,.54,10.14,1.05),write=hold(t,1.73,8.15,.77);
    const a=ramp(t,2.45,4.58),b=ramp(t,5.03,7.15),line=ramp(t,4.59,5.02);
    const u=a-line+b,pen=sin(19*t);
    const x=-13+14*u,y=17+line*6+pen-3.5*sin(PI*line);
    const rx=mix(28,x+15,write),ry=mix(24,y+3,write);
    return frame(k,[[-26,25],[rx,ry]],{sway:-.024*write+.012*u,shift:.9*u,
      nod:.68*write,look:-.39*write+.29*u,drop:1.27*write,smile:t>7.48&&t<8.86},c=>{
        at(c,-5,23);
        rect(c,-20,-17,40,35,3,'#865697',1.32);
        rect(c,-17,-15,34,30,2,'#fff6e4',1.12);
        for(let j=0;j<4;j++)stroke(c,'#d0c9dc',.8,-11,-5+6*j,12,-5+6*j);
        shape(c,'M8 14L8 21L10 19L12 21V14',ruby,.92);
        for(let j=0;j<4;j++)rect(c,-20,-11+7*j,6,3,1,gilt(c,-11+7*j,3),.91);
        for(let i=0;i<2;i++){
          const p=i?b:a;
          if(!p)continue;
          c.beginPath();c.moveTo(-8,-6+6*i);
          for(let j=0;j<16*p;j++)c.lineTo(-8+14*min(p,(j+1)/16),-6+6*i+1.26*sin(j*(2+i)));
          finish(c,null,1.21,'#7c5a93');
        }
        const flip=cos(open*PI);
        if(flip>-.96){
          at(c,-17,0,0,flip,1);
          rect(c,0,-17,37,35,3,rampColor(c,-17,18,'#db91bd','#9868b4','#78498f'),1.35);
          rect(c,3,-14,31,29,2,null,1.1,gold);
          shape(c,'M18 -6C6 -13 8 0 18 5C28 1 30 -14 18 -6Z','#ff91a9',1.04);
          glint(c,18,-5,3.1,paper);c.restore();
        }
        c.restore();
        at(c,rx,ry,.197);rect(c,-8,-2,22,4,1.3,'#8263cd',1.15);c.restore();
      },c=>{
        at(c,rx,ry,.197);
        shape(c,'M-15 0L-7 -2V2Z',gold,1);
        rect(c,-8,-2,5,4,1.3,'#8263cd',1.15);rect(c,3,-2,11,4,1.3,'#8263cd',1.15);
        rect(c,11,-2.5,4,5,1,gold,.95);
        stroke(c,paper,1,4,-.9,9,-.9);c.restore();
        glint(c,-8,16,3*hold(t,7.23,8.03,.36));
      });
  }
};
function kitten(c,x,y,t,eat){
  const tail=.32*sin(t*3.67);
  at(c,x,y,0,1.46);
  at(c,-10,6,-.44+tail);
  shape(c,'M1 0Q-13 -4 -9 -19Q-7 -24 -4 -21Q-4 -6 4 -6Z','#d88b49',1.14);
  stroke(c,paper,3.1,-7,-18,-6.5,-20);c.restore();
  oval(c,-2,0,13,12,'#e69c51',1.35);
  oval(c,1,3,7.2,7.8,paper,.89);
  for(const s of [-1,1])oval(c,s*7,10,4.4,3.1,paper,1);
  at(c,3*eat,-13+6*eat+1.6*sin(t*7)*eat,.14*eat-.07*sin(2*t));
  shape(c,'M-12 -3L-12 -14L-4 -9Q1 -10 5 -9L13 -14L12 -2Q16 11 0 11Q-16 10 -12 -3Z',
    rampColor(c,-12,9,'#ffe3a8','#ef944c','#cf6e47'),1.35);
  shape(c,'M-11 3Q-3 -1 0 -5Q2 -1 11 3Q9 10 0 10Q-9 10 -11 3Z',paper,0);
  for(const s of [-1,1]){
    at(c,0,0,0,s,1);
    shape(c,'M8 -8L11 -11L10 -6Z','#ffaaa5',0);
    if(eat>.55)shape(c,'M3 0Q6 -4 8 0',null,1.29);
    else {oval(c,5,-1,1.15,1.8,ink,0);oval(c,5.4,-1.7,.47,.47,paper,0)}
    stroke(c,ink,.68,8,3,15,1);
    stroke(c,ink,.68,8,4,14,5);c.restore();
  }
  oval(c,0,2.1,1.27,1.03,'#a8484c',.5);
  shape(c,'M-3 4Q-2 6 0 4Q2 6 3 4',null,.83);c.restore();c.restore();
}
const feed={
  name:'喂流浪猫',duration:10.9,
  pose(t,k){
    const call=hold(t,.48,3.51,.7),come=hold(t,1.12,10.68,1.64);
    const pour=hold(t,2.14,6.83,1.09),eat=hold(t,4.3,9.43,1.11);
    const pet=hold(t,6.48,9.39,.65),pat=pet*(.5+.5*sin(t*5.1));
    const x=-73+42*come+8*eat,y=70-2*sin(t*9)*(1-come);
    const lx=-34-3*call+4*pet+5*pat,ly=24-4*call*sin(6*t)+8*pet+pat;
    const rx=30-24*pour,ry=26-6*pour;
    const stand=c=>{
        if(come>0){
          c.save();c.globalAlpha*=come;
          kitten(c,x,y,t,eat);c.restore();
        }
        at(c,-11,78);
        shape(c,'M-13 -1L-9 9Q0 12 9 9L13 -1Z','#8da8ed',1.3);
        oval(c,0,-1,13,4,china(c,-5,8),1.22);
        oval(c,0,-1,10.6,2.8,'#654549',.81);
        const pile=ramp(t,2.9,4.64)*(1-ramp(t,5.9,9.2));
        for(let i=-3;i<=3;i++)if(abs(i)<=3.85*pile&&pile>.03)
          oval(c,i*2.5,-2-pile*2*(i%2===0?1:0),1.94,1.61,'#efa864',.86);
        c.restore();
    };
    const pose=frame(k,[[lx,ly],[rx,ry]],{sway:-.022*come+.012*pat,
      shift:-.84*pet,look:-.8*come,nod:.82*come,drop:1.13*come+.62*pat,smile:t>7.1&&t<8.79},c=>{
        at(c,rx,ry,-1.91*pour);
        shape(c,'M-9 -14L-6 -6L-10 11L-8 13H9L9 10L6 -6L9 -14Z',
          rampColor(c,-15,14,'#fff8cd','#ff9e8b','#df6774'),1.28);
        stroke(c,ink,1.16,-7,-11,7,-11);
        oval(c,0,1,4.23,3.73,paper,.86);
        for(let i=-1;i<=1;i++)oval(c,i*3.41,-4+(i?1:0),1.4,1.46,paper,.43);
        c.restore();
      },c=>{
        for(let i=0;i<10;i++){
          const u=(t-3.17-i*.21)/.82;
          if(u<0||u>=1)continue;
          oval(c,-7-7*u+i%3*2,24+50*u*u,1.71,1.72,'#ffb576',.78);
        }
        if(pet>.2){
          at(c,x-17,y-40-4*pat,-.3,.62*pet);
          shape(c,'M0 4Q-15 -4 -8 -9Q-4 -11 0 -7Q4 -11 8 -9Q15 -4 0 4Z',ruby,1.15);
          glint(c,-5,-6,2.31,paper);c.restore();
        }
      });
    pose.ground=true;pose.stand=stand;return pose;
  }
};

export {sat,ease,ramp,hold,mix,ink,paper,gold,ruby,at,finish,oval,rect,stroke,shape,rampColor,gilt,china,glint,scatter,frame,steam};
export const groupA={
  '里芙':[arrange,odin,cool,frost],
  '芬妮':[lipstick,selfie,roller,serum],
  '茉莉安':[serve,alignLens,cipher,cherries],
  '安卡希雅':[play,manga,noodles,figure],
  '米娅':[chase,memories,journey,arcade],
  '肴':[clock,amulet,doze,sparks],
  '苔丝':[magic,cards,diary,feed]
};
