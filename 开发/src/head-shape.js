// Width and height of the scalp relative to each costume's original
// artwork. Ignore detached props, tails, veils and ears when fitting.
const shapes={
// front x/y, profile x/y, horizontal centre correction in profile
 qlyfe:[.93,1.10,.87,1.10,1], qfenny:[.88,1.127,.91,1.06,0],
 qchenxing:[.966,1.031,.993,1.01,0],qkatya:[.92,1.08,.90,1.07,1],
 qmarian:[.91,1.11,.913,1.083,1],qacacia:[.92,1.10,.94,1.06,1],
 qmia:[.93,1.09,.978,1.03,0],qyao:[.954,1.045,.99,1.027,0],
 qtess:[.926,1.087,.9,1.098,0],qsiris:[.925,1.11,.95,1.052,1],
 qeatchel:[.943,1.076,.944,1.045,2],qenya:[.94,1.08,.916,1.084,1],
 cfenny:[.97,1.037,.91,1.04,1],cchen:[.944,1.075,.95,1.05,1],
 ckatya:[.958,1.052,.95,1.034,1],cfritia:[.925,1.106,.855,1.12,0],
 ccherno:[.965,1.043,.956,1.035,0],cmauxir:[.94,1.088,.95,1.051,1],
 cbubu:[.953,1.064,.88,1.09,0],cnita:[.976,1.039,.946,1.032,0],
 cmarian:[.949,1.091,.96,1.042,0],cyao:[.947,1.085,.979,1.04,1],
 ctess:[.94,1.095,.886,1.092,1],cyao2:[.955,1.065,.939,1.054,1],
 cacacia:[.939,1.103,.895,1.097,1],cacacia2:[.96,1.068,.891,1.10,0],
 clyfe2:[.938,1.089,.91,1.095,0],cmarian2:[.969,1.088,.864,1.147,0],
 cenya:[.934,1.093,.921,1.066,1],cfenny2:[.911,1.119,.903,1.105,1],
 cacacia3:[.936,1.085,.879,1.105,1],cfritia2:[.913,1.125,.844,1.132,1],
 rclorina:[.954,1.076,.928,1.075,1],cclorina2:[.95,1.082,.921,1.081,1],
 cclorina3:[.95,1.077,.916,1.094,1],cclorina4:[.958,1.069,.925,1.072,1],
 rvidya:[.955,1.056,.959,1.035,1],cvidya2:[.955,1.056,.959,1.035,1],
 cvidya3:[.958,1.052,.96,1.035,1],rnita:[.958,1.068,.944,1.048,1],
 rharu:[.953,1.069,.889,1.112,1],rlongyan:[.931,1.104,.883,1.106,1],
 cfritia3:[.948,1.095,.886,1.112,1]
};
export function dimensions(id){return shapes[id]}
// Keep the original hand and foot anchors. Blend the head adjustment
// below the chin over a short band, including at the first walking frame.
export function portraitPass(id,stage){
 const [w,h]=shapes[id];
 const buffer=document.createElement('canvas');buffer.width=buffer.height=600;
 const g=buffer.getContext('2d');g.imageSmoothingQuality='high';
 return {buffer,draw(chin,center,weight,ceiling){
   const dst=stage.getContext('2d');
   dst.clearRect(0,0,600,600);
   if(weight<.001){dst.drawImage(buffer,0,0);return 1}
   const x=1+(w-1)*weight,y=1+Math.min((h-1)*weight,Math.max(0,ceiling-8)/Math.max(1,chin-ceiling));
   const split=Math.max(1,Math.min(540,Math.round(chin-26))),bend=58;
   const start=Math.round(chin+(split-chin)*y);
   dst.drawImage(buffer,0,0,600,split,center*(1-x),start-split*y,600*x,split*y);
   let prev=start;
   for(let i=1;i<=bend;i++){
     const k=i/bend,s=k*k*(3-2*k),u=x+(1-x)*s,t=split+i;
     const end=Math.round(t+(1-s)*(t-chin)*(y-1));
     if(end>prev)dst.drawImage(buffer,0,t-1,600,1,center*(1-u),prev,600*u,end-prev);
     prev=end;
   }
   dst.drawImage(buffer,0,split+bend,600,600-split-bend,0,split+bend,600,600-split-bend);
   return y
 },dispose(){buffer.width=buffer.height=0}}
}
