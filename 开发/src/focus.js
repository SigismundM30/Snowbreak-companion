// Keep the painted lashes and iris outline still. Move only the
// interior colour and highlight. A dark rim must never be painted
// a second time below a white crescent on down-gaze.
const iris={
 qlyfe:[9.6,10,11.1,10],qfenny:[10.2,10.4,12.7,10.6],qchenxing:[11.4,11.4,12.75,11.3],
 qkatya:[9.35,9.4,10.8,9.4],qmarian:[10.7,10.6,12,10.3],qacacia:[9.7,11,11.4,10.9],
 qmia:[10.8,11.05,13.5,11.2],qtess:[11.8,11.3,13.6,11.8],qsiris:[10.5,10.8,11.8,10.8],
 qeatchel:[10.7,10.8,11.6,11.1],qenya:[12.2,11.1,13.3,11.6]
};
export function eyesForTask(c,role,points,source,f){
  const task=f.activity;
  if(!task||task.amount<.015||role.model==='marian'||role.id==='qyao'||role.model==='yao'||role.model==='yao2')return;
  const {pose,kind,age,amount:k}=task;
  const horizontal=.45*(task.acting?.look||0)+(pose?.look??(kind==='cube'?.33*Math.sin(age*3):kind==='dance'?.42*Math.sin(age*4.67):0));
  const down=.36*(task.acting?.nod||0)+(pose?.nod??(kind==='cube'?.95:kind==='stretch'?-.47:0));
  const radii=iris[role.id]||role.iris;
  if(!radii||Math.abs(horizontal)+Math.abs(down)<.08)return;
  for(let i=0;i<2;i++){
    const x=points[2*i],y=points[2*i+1];
    const w=(radii[i*2]||radii[0])*.94,h=(radii[i*2+1]||radii[1])*.95;
    const dx=1.84*k*Math.tanh(horizontal),dy=1.9*k*Math.tanh(down);
    // A small inward convergence as both eyes focus on a page close by.
    const pupil=x+dx+(i?-1:1)*Math.max(0,dy)*.22;
    c.save();
    c.globalAlpha*=Math.min(1,k*2);
    c.beginPath();c.ellipse(x,y,w*.90,h*.91,0,0,Math.PI*2);c.clip();
    // Sample a slightly smaller region so the old rim never re-enters
    // the clip. Expand around the centre of the eye, never the face.
    const scale=1+.115*Math.hypot(pupil-x,dy);
    c.translate(pupil,y+dy);c.scale(scale,scale);
    c.drawImage(source,-x,-y,256,256);
    c.restore();
  }
}
