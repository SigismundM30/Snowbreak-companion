// Groups share a single mount, including ribbons which trail a brooch.
// [x pivot, offset along the face, fraction of width retained, pieces]
const mounts={
  qmarian:[[157,20,.39,[0,2]]],qacacia:[[168,35,.24,[1,2]]],
  cmarian:[[163,17,.45,[0,1]]],
  qlyfe:[[163,25,.26,[0,1,2]],[78,18,.28,[3]]],
  qmia:[[70,-15,.41,[2,4]],[193,-15,.41,[3,5]]],
  clyfe2:[[174,18,.45,[1,2]]],
  cfenny2:[[81,21,.38,[0,2]],[178,21,.38,[1,3]]]
};
const {min,max}=Math;
const ease=x=>(x=max(0,min(1,x)),x*x*(3-2*x));
export function mount(id,i,x,s){
  const group=mounts[id]?.find(g=>g[3].includes(i));
  if(!group)return null;
  const [u,depth,l]=group;
  const side=u<128?-1:1,away=side*s,z=s*s;
  const outer=id==='qmia'||id==='cfenny2';
  const visible=1-ease(outer?(away-.21)/.31:(away-.235)/.28);
  const scale=1-z*(away>0?.62:id==='qacacia'?.246:.09);
  const shift=away>0?side*(outer?-19:-7)*z:depth*s+(128-u)*(1-l)*z;
  return {x:u+shift+(x-u)*scale,scale,visible};
}
function arc(c,path,fill,line,w=1.8){
  const p=new Path2D(path);
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke(p)}
}
// Complete a continuous silhouette inside the area normally hidden by
// the decoration. Use the local hair palette, then the hand inked contour.
function reveal(c,area,edge,colors,line,strands,light){
  c.save();c.clip(new Path2D(area));c.clearRect(0,0,256,168);
  const g=c.createLinearGradient(121,38,132,125);
  colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));
  arc(c,edge,g,line,2.1);c.clip(new Path2D(edge));
  arc(c,strands,null,line+'8e',1.12);arc(c,light,null,'#ffffff88',2.8);
  c.restore();
}
export function repair(c,id){
  c.save();
  if(id==='cyao2'||id==='ctess'){
    c.save();c.globalCompositeOperation='source-atop';
    const patch=c.createRadialGradient(158,74,9,158,74,23);
    const warm=id==='ctess'?'#c45b49':'#654344';
    patch.addColorStop(0,warm);patch.addColorStop(.45,warm+'fa');patch.addColorStop(1,warm+'00');
    c.fillStyle=patch;c.fillRect(134,50,50,50);
    if(id==='cyao2'){
      arc(c,'M139 47 Q151 51 155 79 M144 46 Q164 49 170 87 M151 61 Q158 72 157 80',null,'#352332ad',1.3);
      arc(c,'M155 62 L159 73 M162 60 L166 72',null,'#955d6075',1.6);
    }else{
      arc(c,'M142 55 Q153 59 158 85 M154 58 Q166 68 168 88',null,'#732c2ba7',1.33);
      arc(c,'M150 68 L153 75 M157 69 L160 76',null,'#f692838c',2);
    }
    c.restore();
  }
  if(id==='cmarian2'){
    reveal(c,'M68 22 H183 V72 Q147 59 141 63 L115 65 Q92 69 68 100Z',
      'M72 102 Q97 55 125 56 Q155 54 182 86 L176 104 L74 110Z',['#d99c7a','#f1c9a9','#c58c70'],'#492939',
      'M90 81 Q100 66 114 62 M149 62 L160 71','M126 58 L139 60');
  }
  if(id==='qsiris'){
    c.save();c.globalCompositeOperation='source-atop';
    const ink=c.createLinearGradient(160,64,188,92);
    ink.addColorStop(0,'#262945');ink.addColorStop(1,'#323551');
    arc(c,'M161 59 Q175 56 191 69 L203 76 L194 89 L181 95 L175 93Z',ink);
    arc(c,'M159 55 Q177 63 179 96 M169 60 Q188 64 195 88 M177 67 L189 90',null,'#11152dce',1.8);
    c.restore();
  }
  const silver=['#f6f3ff','#d9d8f9','#ebeaff','#bcc2ef','#dedfff'];
  if(id==='cmarian2'){
    c.save();c.globalCompositeOperation='destination-over';
    arc(c,'M75 100 Q90 68 127 59 Q156 59 171 76 L158 100Z','#efc6a6');
    c.restore();
  }
  if(id==='cmarian2'||id==='clyfe2'||id==='ccherno'||id==='qacacia'){
    // Continue the cranium behind the moving ornament.
    c.save();c.globalCompositeOperation='destination-over';
    if(id==='cmarian2')arc(c,'M73 99 Q95 57 129 58 Q154 60 169 79 L128 100Z','#e9bb98','#522936',1.5);
    if(id==='clyfe2')arc(c,'M70 106 C70 46 126 27 161 49 L166 84 L120 113Z','#cadafb','#383362',1.55);
    if(id==='qacacia')arc(c,'M76 86 C83 48 119 34 149 48 L177 89 L97 113Z','#dbddff','#212854',1.5);
    if(id==='ccherno')arc(c,'M68 100 Q80 50 122 50 Q165 48 188 81 L182 115Z','#dfced2','#462634',1.45);
    c.restore();
  }
  if(id==='qmarian'){
    reveal(c,'M132 35 H203 V112 L190 112 Q180 105 168 119 L166 88 L148 77 L135 75Z',
      'M93 56 C139 26 175 55 195 110 L196 122 L168 125 L103 65Z',
      ['#ffccc3','#ffb8ac','#ffaaa3','#e58e87'],'#8a3c3f',
      'M131 47 Q161 48 166 80 M155 52 Q171 60 181 96 M160 83 Q167 91 173 96','M141 51 L151 57 M172 72 L177 87');
  }
  if(id==='qacacia'){
    reveal(c,'M120 49 L142 46 L158 42 L201 51 L200 100 L197 104 L191 116 L173 127 L162 98 L147 81 L136 70Z',
      'M123 41 C162 39 178 65 190 99 Q193 106 198 111 L187 128 L157 126 L108 71Z',
      ['#e4e7ff','#e7e9ff','#d5d8ff','#abaeea'],'#23246e',
      'M133 49 Q161 57 163 85 M151 50 Q177 67 181 102','M136 63 L144 67 M164 66 L168 76');
  }
  if(id==='cmarian'){
    reveal(c,'M136 23 H210 V86 L181 97 L160 93 L157 74 L137 55Z',
      'M121 30 Q172 30 179 97 L156 106 L120 89Z',
      ['#d59b79','#dda17b','#c98760','#955539'],'#612e26',
      'M138 39 Q160 47 164 83 M149 46 Q168 52 176 81 M144 43 L154 53','M152 48 L161 57');
  }
  if(id==='qacacia'){
    c.save();c.globalCompositeOperation='source-atop';
    arc(c,'M153 69 Q185 86 177 106 Q181 115 173 132 Q172 118 168 112 L164 91Z','#c8cafa');
    arc(c,'M163 75 Q179 102 168 127 M173 82 Q187 111 174 130 M176 103 Q185 116 193 118',null,'#5a59a0b6',1.6);
    const lock=c.createLinearGradient(153,64,174,124);
    lock.addColorStop(0,'#d7daff55');lock.addColorStop(.52,'#c9cefa');lock.addColorStop(1,'#aaaee9');
    arc(c,'M169 71 Q181 80 192 104 Q203 116 199 120 Q184 114 179 107 Q181 123 171 130 Q179 118 170 101Z',lock);
    arc(c,'M173 74 Q179 75 188 98 Q193 104 201 110',null,'#282464',1.55);
    arc(c,'M166 79 Q183 101 171 128 M176 91 Q181 106 197 116',null,'#676ca8af',1.3);
    arc(c,'M168 88 Q175 102 172 112',null,'#e9ecff',2.7);c.restore();
  }
  if(id==='qmarian'){
    c.save();c.globalCompositeOperation='source-atop';
    arc(c,'M167 85 Q178 87 193 113 Q192 126 174 135 Q183 124 177 116 Q178 100 168 92Z','#f398908e');
    arc(c,'M169 87 Q182 99 168 116 M175 74 C182 83 198 111 183 123 M156 76 Q172 89 165 107 M147 48 Q160 56 163 69 M128 51 Q135 57 132 72 M132 44 Q149 48 161 61 M193 107 Q207 126 185 134',null,'#ac4e5099',1.55);
    c.restore();
  }
  if(id==='cmarian'){
    c.save();c.globalCompositeOperation='source-atop';
    arc(c,'M163 65 Q186 101 170 116 L178 106 L180 118 L186 90 L175 70Z','#a56943');
    arc(c,'M163 63 Q179 90 170 120 M134 31 Q160 37 167 56 M142 36 Q157 45 160 61',null,'#763a2ac7',1.15);
    c.restore();
  }
  if(id==='qlyfe'){
    reveal(c,'M129 35 L165 38 L223 90 L219 121 L182 118 L171 92 L152 84 L134 70Z',
      'M113 39 Q152 36 177 69 L204 100 Q218 115 199 123 L135 124Z',silver,'#504a86',
      'M126 43 Q148 46 176 92 Q172 75 154 60 M138 63 Q147 74 167 84 M156 50 Q182 76 185 101 Q195 103 200 111',
      'M132 48 Q151 51 159 61 M165 56 L176 73 M178 80 L185 96 M192 103 L199 111');
    reveal(c,'M45 44 H96 L88 63 L71 100 L56 119 L41 116Z',
      'M50.7 118 Q77 69 96 51 L113 94 L67 122Z',silver,'#514f88','M72 90 L86 68','M76 77 L84 67');
    c.save();c.globalCompositeOperation='source-atop';
    arc(c,'M165 67 Q188 82 199 108 L181 116 Q189 106 178 96Z','#eff2ff69','#a7b0e394',1.13);
    c.restore();
  }
  if(id==='clyfe2'){
    reveal(c,'M146 34 L213 35 V128 L183 136 L175 121 L177 97 L171 92 L155 80Z',
      'M120 38 Q162 32 183 69 Q201 116 175 132 L156 137 L134 92Z',
      ['#d8e6ff','#c0d2f6','#cfdfff','#99aadc'],'#3b456b',
      'M143 47 Q172 55 178 91 Q182 100 177 110 M154 70 Q161 87 169 94 M169 51 Q193 78 187 106',
      'M163 62 Q173 71 176 78 M178 63 L183 73');
    c.save();c.globalCompositeOperation='destination-over';
    arc(c,'M118 48 Q133 28 164 47 L175 58 L136 61Z','#d7e6ff','#384376',1.68);c.restore();
  }
  if(id==='cfenny2'){
    const gold=['#ffcf6f','#ffdc88','#fcbf49','#ee962c'];
    reveal(c,'M53 23 H104 L105 57 L93 78 L77 104 L61 101 L47 83Z',
      'M59 119 Q63 65 89 46 Q109 31 126 34 L118 119Z',gold,'#904326',
      'M73 99 Q78 54 111 46 M87 87 Q93 57 106 56 M74 61 Q87 44 111 41',
      'M80 68 Q82 63 90 58');
    reveal(c,'M155 29 H205 L209 85 L198 101 L184 108 L168 82 L156 62Z',
      'M126 32 Q179 30 200 102 L203 119 H129Z',gold,'#904326',
      'M147 43 Q178 51 188 96 M157 53 Q171 62 177 84 M157 43 Q180 48 189 70',
      'M169 56 Q175 61 179 69');
  }
  if(id==='qmia'){
    const pink=['#ffb8b5','#ffafad','#ee8c8b','#e37374'];
    reveal(c,'M40 47 L97 49 L74 100 L65 118 H44Z',
      'M60 123 Q62 70 95 51 Q114 37 134 39 V135Z',pink,'#863335',
      'M69 103 Q74 65 105 58 M72 96 Q76 80 91 70','M78 76 L84 65');
    reveal(c,'M159 41 L222 43 V116 L189 118 L176 91 L171 72Z',
      'M121 39 Q183 33 198 105 Q203 121 196 132 H142Z',pink,'#832e32',
      'M163 55 Q186 67 193 104 M173 74 Q182 79 189 96','M177 69 L185 81');
  }
  if(id==='qmia'){
    c.save();c.globalCompositeOperation='destination-over';
    arc(c,'M132 42 Q177 37 194 90 L153 107Z','#ffafad','#8f3133',1.6);c.restore();
    c.save();c.globalCompositeOperation='source-atop';
    arc(c,'M154 46 Q175 50 182 68 Q165 60 164 69Z','#ffada883');c.restore();
  }
  if(id==='qeatchel'){
    // Continuous two-tone crown behind the independently moving ears.
    c.save();
    c.clip(new Path2D('M49 17 H215 V96 L203 99 L193 103 Q183 109 175 100 Q169 103 160 88 Q151 81 145 73 Q133 50 119 59 Q111 63 105 81 Q97 98 84 97 L75 101 L68 104 L49 110Z'));
    c.clearRect(44,15,180,104);
    const hair='M51 120 C63 84 80 60 111 52 C145 35 189 54 199 96 Q201 103 205 104 L199 113Z';
    const violet=c.createLinearGradient(155,45,177,113);
    violet.addColorStop(0,'#b29edb');violet.addColorStop(.46,'#9277b2');violet.addColorStop(1,'#624b8c');
    arc(c,hair,violet,'#262352',2.3);c.clip(new Path2D(hair));
    arc(c,'M50 40 H112 Q116 52 138 55 C112 51 126 84 145 88 Q126 90 116 71 Q117 92 132 98 Q109 96 104 84 L79 115 H50Z','#f1edff','#bbb4dd',1.48);
    arc(c,'M61 114 Q75 63 110 56 M82 97 Q92 70 108 64 M116 54 Q143 53 154 79 M156 63 Q177 79 175 104 M179 74 Q193 97 189 107',null,'#38296b6c',1.16);
    arc(c,'M61 108 Q73 101 82 90 M178 74 Q185 92 179 106 M188 86 Q191 103 201 102',null,'#2c235680',1.33);
    arc(c,'M78 81 Q82 71 90 67 M99 73 L105 66 M136 54 Q144 54 151 60 M179 76 L184 83',null,'#ffffff8c',3.2);
    c.restore();
    c.save();c.globalCompositeOperation='source-atop';
    const lock=c.createLinearGradient(177,71,180,116);
    lock.addColorStop(0,'#8468ad00');lock.addColorStop(.66,'#856ca8');lock.addColorStop(1,'#78599000');
    arc(c,'M158 82 Q174 88 185 78 L195 104 Q182 113 162 110Z',lock);
    arc(c,'M171 78 Q181 88 175 108 M185 90 Q188 107 196 111',null,'#33265c84',1.2);
    arc(c,'M61 107 Q85 103 91 76 Q84 110 63 112Z','#e6dffd9c');
    c.restore();
  }
  if(id==='qenya'||id==='qsiris'){
    const nurse=id==='qenya';
    c.save();c.globalCompositeOperation='source-atop';
    const p=nurse?'M142 76 Q169 65 179 89 Q177 98 169 104 L152 102Z':'M134 90 Q148 75 162 81 Q164 96 157 100 Q138 99 134 90Z';
    const paint=c.createLinearGradient(0,75,4,104);
    paint.addColorStop(0,nurse?'#e578ce':'#403f55');paint.addColorStop(.85,nurse?'#cd5eac':'#35354f');
    arc(c,p,paint);
    arc(c,nurse?'M141 70 Q165 82 165 105 M152 66 Q181 81 177 110':'M140 70 Q143 95 157 102 M154 66 Q164 82 160 109 M150 76 Q147 88 151 95 M131 84 L134 100',null,nurse?'#a83873b5':'#14172d85',1.22);
    c.restore();
  }
  if(id==='ckatya'){
    // Cover the hand-painted band under 贴身特助 once, before drawing its
    // side view around the temple. Keep the bangs and outer silhouette.
    c.save();c.globalCompositeOperation='source-atop';
    const line='M79 130 C66 103 83 46 119 42 C161 33 197 85 174 132';
    arc(c,line,null,'#35394b',13.5);
    arc(c,'M73 132 Q61 79 102 45 M95 52 Q111 35 132 40 M134 40 Q178 42 180 111 M86 75 Q90 60 108 54 M143 45 Q172 57 172 83',null,'#53556999',2.3);
    arc(c,'M128 45 Q100 44 92 93 M121 47 Q109 59 108 93 M131 42 Q160 47 165 87 M143 44 Q184 69 173 114 M166 55 Q193 87 177 128',null,'#1d1f32b5',1.53);
    c.restore();
  }
  if(id==='cenya'){
    reveal(c,'M179 55 L218 61 L222 136 H181 L184 105Z',
      'M128 30 C185 35 198 90 183 129 L179 141 L153 104Z',['#a0698b','#9a688c','#784769'],'#50294b',
      'M182 74 Q193 97 186 119 M185 93 L188 111','M185 79 L188 88');
  }
  if(id==='qenya'){
    reveal(c,'M162 49 L221 53 V126 L185 115 L174 92Z',
      'M118 46 Q177 42 189 94 Q195 118 186 134 L133 121Z',['#f788dc','#ce61ac','#b44692'],'#812053',
      'M164 67 Q185 78 186 107 M179 70 L188 88','M174 74 L176 79');
  }
  // Fill just the original ribbon before projecting it around the crown.
  if(id==='qmarian'||id==='cmarian'||id==='cacacia2'){
    c.save();c.globalCompositeOperation='source-atop';
    if(id==='qmarian'){
      arc(c,'M56 88 Q95 98 139 59',null,'#ffb5ac',8.5);
      arc(c,'M60 100 Q73 64 104 57 M101 61 Q84 79 82 98 M111 56 Q100 70 101 94 M123 67 L122 79',null,'#993f493e',1.3);
    }else if(id==='cmarian'){
      arc(c,'M71 91 Q121 75 151 46',null,'#dfa47e',6.8);
      arc(c,'M82 83 Q95 46 133 46 M102 89 Q140 38 146 58',null,'#8f523381',1.21);
    }else{
      arc(c,'M152 73 Q160 83 163 96 L171 92 L163 72Z','#dbdbfa','#d6d5f3',4);
      arc(c,'M85 96 L92 79 L98 82 L89 99Z','#d8d7f1','#dbdbf8',3);
      arc(c,'M90 80 Q124 28 159 78 L156 83 Q126 47 94 82Z','#d9dbfa','#d9dbfa',4);
      arc(c,'M92 80 Q98 56 121 53 M107 84 L119 54 M135 58 Q146 64 154 86',null,'#8578ab88',1.24);
    }
    c.restore();
  }
  c.restore();
}

// The strand connects its brooch to the hairline. Its far end rolls
// around the temple instead of stopping in the middle of the forehead.
export function bandArc(c,id,s){
  if(!['cmarian','qmarian','cacacia2'].includes(id))return;
  const z=s*s,t=Math.abs(s);
  c.save();c.globalCompositeOperation='source-atop';c.lineCap='round';c.lineJoin='round';
  if(id==='cacacia2'){
    const x=91+13*s+36*.41*z,y=159+13*s-32*.41*z;
    const p='M'+x+' 80 Q'+(124+30*s)+' '+(28+14*z)+' '+y+' 78 Q'+(124+31*s)+' '+(42+14*z)+' '+x+' 80Z';
    arc(c,p,'#fada72','#835939',1.05);
  }else{
    const rose=id==='qmarian',start=rose?55:71,end=rose?136:150;
    const x=start-12,y=rose?85:95;
    const anchor=mount(id,rose?2:1,end,s);
    const X=s<0?anchor.x+7:end+6+56*s;
    const Y=(rose?60:48)+(s>0?(rose?5:13):4)*z;
    const a=(x+X)*.5+7+11*s,b=rose?105-1.4*z:82+8*z;
    const line='M'+x+' '+y+' Q'+a+' '+b+' '+X+' '+Y;
    arc(c,line,null,rose?'#bd6e68':'#815246',rose?1.8:4.5);
    if(!rose)arc(c,line,null,'#fff8f2',2.65);
    else {
      const count=Math.round((X-x)/5.7);
      for(let i=0;i<=count;i++){
        const q=i/count,k=1-q;
        c.fillStyle='#fff2dc';c.beginPath();
        c.arc(k*k*x+2*k*q*a+q*q*X,k*k*y+2*k*q*b+q*q*Y,2.18,0,Math.PI*2);
        c.fill();c.strokeStyle='#a85c59ad';c.lineWidth=.82;c.stroke();
      }
    }
  }
  c.restore();
}
export function blueBand(c,yaw){
  const t=Math.abs(yaw),d=yaw>0?1:-1;
  const x=128+22*yaw;
  c.save();c.translate(x,42);c.scale(-d,1);
  const color=c.createLinearGradient(0,-3,0,82);
  color.addColorStop(0,'#57cff6');color.addColorStop(.42,'#38bdf0');color.addColorStop(.9,'#3388d1');color.addColorStop(1,'#3388d100');
  // The far branch terminates at the horizon. The near branch ends
  // above the side lock, directly below the painted diamond.
  const side=(mirror,w,h)=>{
    c.save();if(mirror)c.scale(-1,1);
    c.scale(w/53,h/79);
    const p='M-1 -2 C34 -5 62 35 52 80 Q51 67 50 57 C47 29 27 2 -1 4Z';
    arc(c,p,color,'#18243e',1.38);
    arc(c,'M1 -1 C23 -3 39 17 43 28',null,'#a7ecff9f',1);
    c.restore();
  };
  side(true,53-39*t,79-55*t);side(false,53-4*t,79-29*t);
  arc(c,'M-2 -1.26 H2 V3.24 H-2Z','#56cdf6');
  c.restore();
}
