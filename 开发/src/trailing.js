// Accessories that have to pass *behind* the body during a reversal.
// Extract the artist's veil and tail only once, never mirror the face,
// text, headpiece or the rest of the costume.
import {trimHangings,inertia} from './adornment.js';
const R=3;
const {sin,cos,abs,max,min,PI}=Math;
const cuts={
  qeatchel:'M139 200 Q145 201 153 206 L156 209 Q160 212 162 213 L158 216 L151 217 L148 222 L137 241 L137 256 L211 256 L211 167 L157 167 L151 184 L141 195 Z',
  cmarian:'M175 85 L180 85 L182 81 L188 88 L197 79 L235 78 L235 256 L150 256 L150 219 L156 211 L156 201 L166 208 L172 203 L163 193 L158 182 L167 186 L168 182 L174 181 L166 172 L160 168 L157 162 L163 165 L170 161 L178 168 L186 161 L177 145 L175 142 L178 129 L179 114 L173 109 Z'
};
export function outlineAccessory(ctx,id){
  trimHangings(ctx,id);
  const path=cuts[id];
  if(!path)return;
  ctx.save();ctx.globalCompositeOperation='destination-out';
  const cut=new Path2D(path);ctx.fill(cut);
  if(id==='qeatchel'){ctx.lineWidth=1.15;ctx.stroke(cut)}
  ctx.restore();
  if(id==='cmarian'){
    ctx.save();ctx.globalCompositeOperation='destination-over';
    ctx.fillStyle='#8e533a';ctx.strokeStyle='#572e28';ctx.lineWidth=1.6;
    const lock=new Path2D('M147 83 Q169 124 147 148 L165 143 Q187 124 177 86Z');
    ctx.fill(lock);ctx.stroke(lock);
    ctx.fillStyle='#e1d7e3';
    ctx.fill(new Path2D('M147 160 L164 164 Q157 174 172 196 L156 208 L130 189Z'));
    ctx.restore();
  }
}
export function trailing(role,layer){
  const path=cuts[role.id];if(!path)return null;
  const fur=role.id==='qeatchel';
  const x=fur?108:142,y=fur?167:71,w=fur?104:93,h=256-y;
  const a=document.createElement('canvas');a.width=w*R;a.height=h*R;
  const ctx=a.getContext('2d');
  ctx.scale(R,R);ctx.translate(-x,-y);
  ctx.save();ctx.clip(new Path2D(path));ctx.drawImage(layer,0,0,256,256);ctx.restore();
  ctx.globalCompositeOperation='destination-over';
  if(fur){
    // The top of this crop grazes the last pixels of the right hair
    // lock. The lock belongs to the head and must not follow the tail.
    ctx.clearRect(154,167,10,3);
    ctx.clearRect(147,222.6,2.7,3.4);
    const base=ctx.createLinearGradient(155,178,159,239);
    base.addColorStop(0,'#edeafa');base.addColorStop(.53,'#d7e0ff');base.addColorStop(1,'#8297e4');
    ctx.fillStyle=base;ctx.strokeStyle='#222656';ctx.lineWidth=1.7;
    const root=new Path2D('M168 176 Q153 176 145 192 Q140 199 121 192 Q117 212 133 217 Q143 220 153 214 Q163 212 155 223 L165 218 Q177 207 173 194Z');
    ctx.fill(root);ctx.stroke(root);
    ctx.globalCompositeOperation='source-over';
    ctx.fillStyle=base;ctx.fill(new Path2D('M139 199 Q149 198 150 191 L164 200 L162 210 Q149 216 133 211 Z'));
  }else{
    const up=new Path2D('M179 71 L189 82 Q160 104 159 173 Q147 214 153 246 L180 251 L198 195 L198 87Z');
    ctx.fillStyle='#e7e0eb';ctx.fill(up);
  }
  const respond=fur?null:inertia();
  function draw(c,g,turn,drop,tilt,yaw,phase,f){
    const p=abs(turn),power=p*g.weight;
    c.save();
    if(fur){
      // Swing through the projected depth axis instead of flipping
      // the white tip abruptly from one hip to the other.
      const attach=126+5.8*turn;
      const scale=1-1.92*max(0,turn);
      c.translate(attach,199+drop);
      const curl=power*(.25+.065*sin(phase*2-1.21)+.061*sin(phase-.52));
      c.rotate(scale*-(curl+.04*power));
      c.scale(scale,1-.08*power);
      c.drawImage(a,x-126,y-199,w,h);
    }else{
      // The comb and small bow stay anchored on the crown. The hem
      // sweeps downwind and settles last, including on a short stop.
      const m=respond(f,yaw);
      const anchor=-8*p+tilt*58+4*yaw-.28*m.sway-.38*m.fast;
      const drift=-(79*max(0,turn)+16*m.gust)-15*m.lag;
      const baseX=x+anchor;
      const baseY=y-3.6*p+turn*power+.31*m.lift;
      const bands=20;
      // Bring the top of the lace under the turning comb, independently
      // of the moving hem. The top band shares its exact displacement.
      const crown=-26*abs(yaw)+3*yaw;
      const spread=q=>{
        const k=min(1,1.83*q);
        return crown*(1-k*k*(3-2*k))+q*q*(3-2*q)*drift+
          m.wave*5.4*q*sin(phase*2-q*4.2-.84)-4*m.sway*q;
      };
      let dx=crown;
      for(let i=0;i<bands;i++){
        const dy=h*i/bands,next=spread((i+1)/bands);
        c.save();c.translate(baseX+dx,baseY+dy*(1-.023*p));
        c.transform(1,0,(next-dx)*bands/h,1-.023*p,0,0);
        const length=h/bands;
        c.drawImage(a,0,dy*R,w*R,(length+.57)*R,0,0,w,length+.57);c.restore();dx=next;
      }
    }
    c.restore();
  }
  return {draw,dispose(){a.width=a.height=0}};
}
