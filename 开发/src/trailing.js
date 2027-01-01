import {detachVeil,bridal} from './marian-veil.js';
// Accessories that have to pass *behind* the body during a reversal.
// Extract the artist's veil and tail only once, never mirror the face,
// text, headpiece or the rest of the costume.
import {trimHangings,inertia} from './adornment.js';
const R=3;
const {sin,cos,abs,max,min,PI}=Math;
const cuts={
  qeatchel:'M139 200 Q145 201 153 206 L156 209 Q160 212 162 213 L158 216 L151 217 L148 222 L137 241 L137 256 L211 256 L211 167 L157 167 L151 184 L141 195 Z'
};
export function outlineAccessory(ctx,id){
  trimHangings(ctx,id);
  if(id==='cmarian')return detachVeil(ctx);
  const path=cuts[id];
  if(!path)return;
  ctx.save();ctx.globalCompositeOperation='destination-out';
  const cut=new Path2D(path);ctx.fill(cut);
  if(id==='qeatchel'){ctx.lineWidth=1.15;ctx.stroke(cut)}
  ctx.restore();

}
export function trailing(role,layer){
  if(role.id==='cmarian')return bridal(layer,inertia);
  const path=cuts[role.id];if(!path)return null;
  const x=108,y=167,w=104,h=256-y;
  const a=document.createElement('canvas');a.width=w*R;a.height=h*R;
  const ctx=a.getContext('2d');
  ctx.scale(R,R);ctx.translate(-x,-y);
  ctx.save();ctx.clip(new Path2D(path));ctx.drawImage(layer,0,0,256,256);ctx.restore();
  ctx.globalCompositeOperation='destination-over';
  {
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
  }
  function draw(c,g,turn,drop,tilt,yaw,phase,f){
    const p=abs(turn),power=p*g.weight;
    c.save();
    {
      // Swing through the projected depth axis instead of flipping
      // the white tip abruptly from one hip to the other.
      const attach=126+5.8*turn;
      const scale=1-1.92*max(0,turn);
      c.translate(attach,199+drop);
      const curl=power*(.25+.065*sin(phase*2-1.21)+.061*sin(phase-.52));
      c.rotate(scale*-(curl+.04*power));
      c.scale(scale,1-.08*power);
      c.drawImage(a,x-126,y-199,w,h);
    }
    c.restore();
  }
  return {draw,dispose(){a.width=a.height=0}};
}
