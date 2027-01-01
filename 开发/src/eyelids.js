// Distances from the iris centre to the outermost lash, brow side of
// the lash, tear duct and lower lid. In the same 256 units as faces.json.
// Separate left/right shapes keep the wider eye of the three-quarter art.
import {looks} from './hair.js';
import {pmxRigs} from './pmx-rigs.js';
const fit={
 qlyfe:   ['fdf2ed',[17,15.6,10.7,11],[22.7,16.6,11.6,11]],
 qfenny:  ['fce5db',[19,16.7,11.5,11],[24.8,19.6,15,11.6]],
 qchenxing:['fcebe4',[19,18,12.6,12.5],[23,18.3,14,12.2]],
 qkatya:  ['fcebe5',[19,16,11.7,10],[24,16,13.5,10.7]],
 qmarian: ['fce2dc',[19,17.7,12.7,11.5],[22,19,14.2,11.7]],
 qacacia: ['fcf1ee',[17.5,17,11.1,12],[21,17.9,14.1,11.7]],
 qmia:    ['fcf1e9',[20.5,18.7,12.7,11.5],[23,19.4,15,11.8]],
 qyao:    ['fce6d7',[19.5,8.2,13.5,8.6]],
 qtess:   ['fce9df',[21.5,19.2,13,11.5],[24,21.5,14,11.8]],
 qsiris:  ['fcefe9',[19,16.8,11.8,11.7],[20,17.6,13,11.7]],
 qeatchel:['fcece9',[18.5,16.2,12,12],[21,17.2,13,11.6]],
 qenya:   ['fcede7',[21,19.4,14,12.2],[26,20.4,15,12.3]],
 cfenny:  [null,[21.8,16.3,11.8,11.3]],
 cchen:   [null,[23,17.6,12.3,12]],
 ckatya:  [null,[22.5,17.7,12.4,12]],
 cfritia: [null,[23,17.5,12.6,12.6]],
 ccherno: [null,[20.2,15.3,11,11.4]],
 cmauxir: [null,[20.9,15.7,11.4,11.8]],
 cbubu:   [null,[20.5,15.5,11.6,11.6]],
 cnita:   [null,[21,16.5,11.5,11.6]],
 cmarian: [null,[16,15,11.1,10.8]],
 cyao:    [null,[20,8.4,12.7,8]],
 cyao2:   [null,[20,8.4,12.7,8]],
 ctess:   [null,[16.9,16.4,12.7,11.4]],
 cacacia: [null,[16.6,15.5,10.7,10.8]],
 cacacia2:[null,[17.3,15.5,11,10.8]],
 clyfe2:  [null,[16.4,15.5,10.8,10.7]],
 cmarian2:[null,[16,15.5,10.3,10.3]],
 cenya:   [null,[22.2,17.9,13.5,12.7]],
 cfenny2: [null,[23.4,18,13.5,12.7]],
 cacacia3:[null,[20.3,16.2,12.4,11.2]],
 cfritia2:[null,[22,17.4,12.5,12.3]]
};
export const complexion=role=>fit[role.id]?.[0]?'#'+fit[role.id][0]:role.skin||'#ffece2';

// Measured in the unrotated eye frame, with positive x towards the ear.
// A path hugs the upper lash, including any fringe crossing the original
// iris, and ends just below the outer corner. The optional pair locates
// the side lock that was concealed by the solid tip of a winged lash.
const lashes={
  qlyfe:[
    ['Q-12 -5 -9 -9 Q-4 -18 7 -15 L13 -11 L17 -7 Q16 4 9 9',10,8],
    ['Q-14 -10 -4 -14.9 Q7 -17 14 -14 L17 -11 L23 -6 Q20 4 11 10',13,10]],
  qfenny:[
    ['Q-12 -4 -7 -9 L-7 -14 Q2 -19 10 -13 L16 -8 L20 -7 Q18 4 10 9',10,9],
    ['Q-16 -7 -11 -11 L-11 -17 Q0 -22 14 -15 L18 -11 L25 -11 Q20 4 12 9',14,11]],
  qchenxing:[
    ['Q-13 -5 -9 -10 Q-4 -17 1 -17.4 Q5 -18 11 -14 L15 -15 L15 -11 L20 -9 Q18 4 10 9',11,9],
    ['Q-15 -7 -9 -12 Q-2 -21 12 -15 L17 -15 L17 -10 L23 -9 Q21 4 11 9',13,10]],
  qkatya:[
    ['Q-12 -3 -10 -7 L-12 -5 Q-8 -15 7 -15 L15 -12 L19 -10 Q15 1 9 8',10,8],
    ['Q-13 -4 -13 -8 Q-7 -19 12 -14 L23 -11 L20 -5 Q19 3 10 9',14,10]],
  qmarian:[
    ['Q-13 -6 -8 -11 Q0 -21 11 -13 L18 -7 Q18 4 10 8',11,9],
    ['Q-15 -3 -10 -9 L-10 -15 Q0 -22 14 -14 L22 -7 Q20 5 11 9',15,10]],
  qacacia:[
    ['Q-12 -4 -7 -10 Q-2 -20 8 -15 L13 -10 L18 -8 Q15 4 10 8',10,9],
    ['Q-15 -6 -9 -10 L-10 -16 L-4 -16 L-1 -18 Q9 -19 16 -13 L21 -8 Q18 3 10 10',13,10]],
  qmia:[
    ['Q-14 -6 -8 -11 Q-3 -20 8 -18 L14 -16 L15 -10 L20 -7 Q17 4 10 9',11,9],
    ['Q-16 -7 -8 -14 Q0 -22 14 -15 L18 -10 L23 -7 L18 4 L11 10',14,11]],
  qyao:[['L-14 -6 Q-13 -8 0 -7.7 L20 -7 L20 -2 L14 -2 Q12 5 9 7',14,9]],
  qtess:[
    ['Q-13 -4 -9 -10 Q-2 -22 10 -17 L16 -12 L21 -10 L18 -4 Q17 5 10 9',11,10],
    ['Q-15 -9 -10 -14 Q1 -26 14 -16 L20 -11 L25 -10 Q20 5 11 10',15,11]],
  qsiris:[
    ['Q-13 -6 -6 -10 L-7 -14 Q3 -20 11 -14 L18 -8 Q17 3 10 8',9,9],
    ['Q-14 -6 -8 -9 L-8 -15 Q2 -19 13 -14 L20 -9 Q18 5 10 10',13,9]],
  qeatchel:[
    ['Q-13 -7 -6 -11 Q1 -20 11 -13 L18 -7 Q18 3 10 9',11,9],
    ['Q-14 -5 -8 -9 L-5 -15 Q1 -19 12 -15 L21 -9 Q20 3 10 9',12,9]],
  qenya:[
    ['Q-14 -7 -9 -12 Q-1 -24 12 -16 L15 -17 L15 -11 L21 -11 L19 -5 L19 -2 Q16 5 10 10',11,10],
    ['Q-16 -6 -12 -11 Q-4 -23 10 -18 L18 -14 L18 -10 L26 -10 L23 -5 L23 -2 Q18 6 10 11',14,10]],
  cfenny:[
    ['Q-13 -7 -10 -11 Q-1 -18 9 -14 L12 -16 L12 -12 L17 -12 L16 -8 L22 -7 Q18 5 10 9',11,9],
    ['Q-13 -6 -10 -9 Q-4 -19 10 -14 L16 -12 L22 -6 Q19 4 10 9',13,9]],
  cchen:[
    ['Q-13 -8 -8 -12 Q-2 -18 9 -16 L12 -17 L12 -14 L19 -13 L17 -9 L23 -7 Q19 5 10 10',11,10],
    ['Q-14 -7 -8 -12 Q1 -20 12 -14 L19 -13 L18 -9 L23 -7 Q20 5 10 10',12,10]],
  ckatya:[
    ['Q-13 -7 -9 -10 L-3 -16 L9 -18 L10 -15 L18 -14 L17 -10 L23 -8 Q19 5 10 10',13,10],
    ['Q-13 -7 -7 -12 Q0 -19 10 -15 L19 -15 L18 -10 L23 -8 Q18 5 10 10',12,10]],
  cfritia:[
    ['Q-14 -6 -8 -10 Q0 -19 10 -15 L13 -16 L13 -13 L19 -13 L18 -9 L23 -8 Q20 5 10 10',12,10],
    ['Q-13 -6 -8 -10 Q1 -20 10 -16 L14 -16 L14 -13 L19 -13 L18 -9 L23 -8 Q20 5 10 10',12,10]],
  ccherno:[
    ['Q-11 -5 -7 -10 Q-2 -17 9 -14 L14 -14 L13 -11 L16 -11 L15 -6 L20 -5 Q17 5 9 9',11,8],
    ['Q-11 -7 -6 -10 L1 -15 Q10 -15 15 -9 L19 -11 L18 -6 L21 -5 Q18 5 8 10',13,8]],
  cmauxir:[
    ['Q-12 -6 -6 -10 L-4 -13 Q3 -16 11 -14 L15 -14 L14 -11 L17 -11 L16 -6 L21 -5 Q17 6 9 9',13,10],
    ['Q-13 -6 -9 -10 Q-3 -18 9 -14 L14 -12 L18 -11 L17 -6 L21 -5 Q18 5 8 10',12,8]],
  cbubu:[
    ['Q-12 -5 -7 -10 Q0 -18 9 -14 L15 -13 L14 -10 L17 -10 L16 -6 L21 -5 Q17 5 9 9',12,10],
    ['Q-12 -6 -9 -9 Q0 -20 11 -14 L17 -10 L16 -6 L21 -5 Q18 6 8 11',12,8]],
  cnita:[
    ['Q-12 -5 -8 -10 Q-1 -19 10 -14 L14 -14 L13 -11 L17 -11 L16 -6 L21 -5 Q18 3 9 9',10,8],
    ['Q-12 -5 -8 -10 Q0 -19 10 -14 L18 -11 L17 -6 L22 -5 Q18 5 8 11',13,8]],
  cmarian:[
    ['Q-12 0 -10 -3 L-6 -3 Q-2 -5 2 -5 L1 -8 L9 -4 L11 -6 Q14 -1 11 5 L8 9'],
    ['Q-11 -6 -7 -9 Q-4 -18 7 -14 Q16 -10 15 -4 Q14 4 8 9']],
  cyao:[['L-13 -6 Q-12 -7.7 -10 -7.7 L19 -7.5 L19 -2 L14 -2 Q12 4 9 7',14,10]],
  cyao2:[['L-13 -6 Q-12 -8.2 -10 -8 L19 -8 L19 -2 L14 -2 Q12 4 9 7',14,10]],
  ctess:[
    ['Q-13 -3 -10 -9 L-6 -9 L-4 -15 Q2 -17 7 -14 L11 -13 L12 -9 L15 -12 Q18 1 9 9',12,9],
    ['Q-13 -6 -8 -10 L-4 -15 Q1 -17 6 -14 L11 -12 L15 -14 L16 -6 Q17 3 9 10',12,9]],
  cacacia:[
    ['Q-11 -6 -7 -8 Q-2 -12 -1 -14 Q14 -17 16 -2 Q16 5 8 9',12,9],
    ['Q-11 -4 -9 -6 L-8 -7 Q-6 -14 4 -15 Q14 -14 16 -5 Q17 4 8 9',12,9]],
  cacacia2:[
    ['Q-11 -4 -7 -9 L-2 -14 Q14 -17 17 -3 Q16 4 8 9',12,9],
    ['Q-11 -5 -8 -7 Q-5 -16 3 -15 Q14 -14 17 -3 Q16 5 8 9',12,9]],
  clyfe2:[
    ['Q-11 -2 -8 -5 Q-3 -11 -1 -14 Q12 -16 16 -4 Q18 4 8 9',12,9],
    ['L-10 -6 Q-7 -5 -3 -6 L-6 -11 L-5 -13 Q4 -6 17 -4 Q15 5 8 9']],
  cmarian2:[
    ['Q-10 -5 -6 -8 Q-3 -15 6 -14 L8 -12 L12 -12 Q19 -4 10 8',12,9],
    ['Q-11 -5 -7 -8 Q-4 -16 5 -14 L12 -11 Q18 -2 8 8',12,9]],
  cenya:[
    ['Q-14 -7 -9 -10 Q0 -21 10 -16 L15 -14 L17 -11 L17 -8 L23 -7 Q21 4 11 9',12,11],
    ['Q-14 -6 -10 -9 L-14 -12 Q-2 -22 11 -15 L18 -12 L17 -9 L23 -7 Q20 6 10 13',13,9]],
  cfenny2:[
    ['Q-14 -7 -9 -10 Q-2 -21 12 -16 L17 -14 L17 -9 L24 -8 Q20 6 11 9',13,11],
    ['Q-14 -7 -10 -11 Q0 -21 11 -15 L18 -13 L17 -10 L24 -8 Q20 5 11 9',14,10]],
  cacacia3:[
    ['Q-13 -6 -9 -10 Q-1 -18 9 -14 L16 -12 L16 -7 L21 -6 Q19 5 10 9',11,10],
    ['Q-13 -6 -8 -10 Q0 -19 10 -14 L17 -12 L16 -8 L21 -6 Q19 5 10 9',12,10]],
  cfritia2:[
    ['Q-14 -6 -8 -10 Q1 -20 10 -14 L17 -13 L16 -9 L22 -7 Q19 5 10 9',12,11],
    ['Q-14 -7 -9 -10 Q0 -19 11 -15 L17 -13 L17 -9 L22 -7 Q19 5 10 10',12,10]]
};

// Colours just outside the left and right lashes. The highlights on the
// two sides of the same haircut can be completely different.
const temples={
  qlyfe:['e9e0ef','e1d6ec'],qfenny:['f5b87c','eba466'],qchenxing:['f6f0ee','f3ebec'],
  qkatya:['577ccc','6589d2'],qmarian:['f7baaf','f6b4a5'],qacacia:['d9d8ef','d8d5f0'],
  qmia:['fcb4b4','fbb1b3'],qyao:['8c453c','90463c'],qtess:['ed8066','f68e72'],
  qsiris:['46495f','474756'],qeatchel:['f2e8f8','9872b0'],qenya:['f398e2','eb8ee1'],
  cfenny:['fdc762','fbb756'],cchen:['bdb4d2','c3b8d8'],ckatya:['46485b','46485a'],
  cfritia:['fca7b0','fba6af'],ccherno:['ecd8db','e8d3d8'],cmauxir:['564e55','524957'],
  cbubu:['dea09d','dc9b99'],cnita:['dfd0ce','c9b5b9'],cyao:['5f4241','694646'],
  ctess:['c75a4f','ca594d'],cyao2:['55393a','5e3e3e'],cenya:['936b8c','a17699'],
  cacacia:['d1c8de','ccc5dc'],cacacia2:['cdc5db','cec5dd'],
  clyfe2:['c6d2f7','cad4f7'],cmarian2:['d2a796','cfa594'],
  cfenny2:['fac760','f5b84e'],cacacia3:['d1bed8','d1bed7'],cfritia2:['fbaabd','fbaabe']
};
// Sampled skin and cheek colours give the old iris a soft lower edge.
const tones={
  qlyfe:'fdf2eefcccc8', qfenny:'fce2d8f9c1ba', qchenxing:'f9e6dff9b9af',
  qkatya:'fbeae4fac9c8', qmarian:'fadcd4fac5c4', qacacia:'fef4f0fcdee0',
  qmia:'fdefe2fdd0c1', qyao:'fce2cffac0ad', qtess:'fbe7defacfc7',
  qsiris:'fceee8fadada', qeatchel:'fceae8facbcf', qenya:'fbede7fbbcbb',
  cfenny:'fce5d9fcbaae', cchen:'fce5d9fcbcb2', ckatya:'fbe3d6fbc0b6',
  cfritia:'fce3d6fcb3ab', ccherno:'fdebe1fccdc3', cmauxir:'e3b5a2eaa496',
  cbubu:'fceae0fcccc3', cnita:'fceadffbc9c0', cmarian:'faded2fabbb3',
  cyao:'fbe0d4f8beb7', ctess:'fadfd3fab9b1', cyao2:'faded2f9c3bc',
  cacacia:'fce9ddfbc4b9', cacacia2:'fce8dbfbc7bd', clyfe2:'fce9ddfbc4bb',
  cmarian2:'fce8dcfbcac0', cenya:'fbe3dcfcbdb9', cfenny2:'fce0d8fbb6b1',
  cacacia3:'fce3dbfbc0bb', cfritia2:'fbe1dafcbdb9'
};
// The near edge of each bang runs across the top part of the old lash.
// [root x, tip x, tip y, outer temple x], in the same outward coordinates.
const fringe={
  qlyfe:[[-2,-15,-4,8],[-10,-11,-4,8]],
  qfenny:[[-1,-17,-5,6],[-9,-13,-6,11]],
  qchenxing:[[-1,-15,-7,10],[-7,-12,-8,7]],
  qkatya:[[-2,-14,-4,8],[-9,-12,-5,8]],
  qmarian:[[-3,-16,-5,8],[-6,-12,-6,9]],
  qacacia:[[-2,-15,-4,9],[0,-17,-8,10]],
  qmia:[[-4,-15,-6,8],[-5,-14,-5,9]],
  qtess:[[-5,-17,-6,10],[-9,-12,-6,12]],
  qsiris:[[-2,-10,-6,6],[-5,-10,-5,8]],
  qeatchel:[[0,-15,-5,9],[-4,-11,-7,10]],
  qenya:[[-5,-16,-7,7],[-3,-15,-8,9]],
  cfenny:[[0,-15,-5,9],[-7,-10,-5,9]],
  cchen:[[-5,-11,-8,9],[-5,-11,-8,8]],
  ckatya:[[-1,-16,-6,7],[-9,-11,-6,7]],
  cfritia:[[-3,-17,-5,6],[0,-12,-7,6]],
  ccherno:[[0,-15,-3,9],[2,-10,-10,6]],
  cmauxir:[[1,-14,-6,7],[-9,-12,-5,7]],
  cbubu:[[-1,-15,-6,6],[-3,-11,-6,6]],
  cnita:[[1,-15,-5,9],[0,-12,-9,6]],
  ctess:[[1,-10,-9,5],[-5,-9,-9,4]],
  cacacia:[[3,-15,-3,10],[-6,-10,-7,11]],
  cacacia2:[[3,-14,-3,10],[-7,-10,-7,11]],
  clyfe2:[[2,-15,-2,10]],
  cmarian2:[[-3,-12,-4,11],[-6,-10,-5,11]],
  cenya:[[-3,-16,-8,7],[-5,-15,-10,7]],
  cfenny2:[[0,-16,-6,10],[-5,-10,-7,9]],
  cacacia3:[[-1,-15,-6,7],[-1,-12,-9,8]],
  cfritia2:[[-1,-15,-7,6],[-3,-11,-7,6]]
};
const masks=new Map();
// Fringes whose tips originally disappear under a thick lash. Restore
// their lower contour in local eye coordinates when the eye closes.
const bangsRight={
  qfenny:['M-17 -7.5 Q-10 -9 -8 -17 Q-5 -11 0 -9 L-.3 -14 Q5 -9 9 -8 Q11 -13 9 -21',' L12 -25 L-17 -27Z'],
  qlyfe:['M-16 -5 Q-9 -7 -7 -20 C-1 -16 6 -15 10 -10 L10 -17',' L9 -24 L-15 -23Z'],
  qsiris:['M-15 -6 Q-10 -5 -8 -8 L-7 -5 Q-3 -8 -3 -17 Q-2 -13 3 -11 L3 -15 Q6 -9 9 -9 L11 -19',' L10 -23 L-16 -23Z'],
  qmia:['M-16 -5 Q-14 -7 -14 -14 Q-10 -8 -8 -8 Q-3 -11 -2 -17 Q2 -12 9 -12 L9 -20',' L9 -24 L-14 -23Z'],
  ccherno:['M-13 -4 Q-6 -7 -8 -16 Q-3 -9 3 -11 Q6 -12 9 -19',' L10 -21 L-12 -24Z']
};
// Reconnect its points over the original lash once the iris is hidden.
const marianRim='M-10.8 -4.9 Q-8 -2.5 -5 -2.1 L-7.7 -5.7 Q-2 -2.2 2 -3.3 Q-1 -6 -2 -8.9 Q2.4 -5.1 9.3 -3.2 L8.6 -5.4';

const crown='M-14.8 -10.8 Q-10 -5 -3.6 -5.9 Q-6.1 -8.7 -7.1 -13.4 Q5 -4 17.4 -3.5';

for(const [id,rig] of Object.entries(pmxRigs)){
  fit[id]=[rig.skin,[21,16.5,12.8,11.8]];
  tones[id]=rig.skin+(id==='rnita'?'c77a71':'fcb7ad');
  temples[id]=Array(2).fill(rig.hair.split(' ')[1]);
  lashes[id]=[['Q-14 -10 -7 -14 Q1 -19 12 -15 L16 -17 L15 -13 L21 -12 L19 -9 L22 -8 Q19 5 10 9',14,10]];
}
function drawing(id,side){
  const key=id+side;
  if(masks.has(key))return masks.get(key);
  const fitRow=fit[id],paths=lashes[id];
  const [w,h,inner,b]=fitRow[side<0?1:2]||fitRow[1];
  const [curve,temple,tip]=paths[side<0?0:1]||paths[0];
  const area=new Path2D('M'+(-inner-.45)+' 1 '+curve+
    ' Q6 '+(b+1)+' 0 '+(b+.56)+' Q'+(-inner-.35)+' '+(b+.65)+' '+(-inner-.45)+' 1Z');
  let lock=null,seam=null,bang=null,border=null;
  const roots=fringe[id]?.[side<0?0:1];
  if(roots){
    const [from,to,y]=roots;
    const hair='M'+from+' '+(-h-4)+' Q'+(from-.5)+' '+(-h*.59)+' '+to+' '+y;
    border=new Path2D(hair);
    // Cover the old lash under the fringe only. Leave the root and
    // highlights on the original hair untouched.
    const gap=(id==='qacacia'||id==='cenya'||id==='cfritia2'||id==='cacacia3')&&side>0?14:9;
    bang=new Path2D(hair+' Q'+(from-gap)+' '+(-h*.68)+' '+(from-5)+' '+(-h-4)+'Z');
  }
  if(temple){
    const line='M'+(roots?.[3]||temple-.5)+' '+(-h-3)+' C'+(temple+3.2)+' '+(-h*.44)+' '+(tip+7.6)+' .5 '+tip+' '+(b*.78)+
      ' Q'+(tip+6)+' '+(b*.88)+' '+(w+1)+' '+(b*.12);
    seam=new Path2D(line);
    lock=new Path2D(line+' Q'+(w+7)+' '+(-h*.98)+' '+(temple-2)+' '+(-h-5)+'Z');
  }
  // The mask caches only local vector geometry and palette. No pixel
  // reads or temporary eye textures are needed during animation.
  const upper=new Path2D();
  upper.rect(0,-28,32,28+b*.58);upper.rect(-20,-28,20,34);
  const cheekArea=new Path2D('M-18 1 H13 L12 '+(b*.77)+' Q7 '+(b+7)+' 3 '+(b+9)+' H-18Z');
  const skin='#'+tones[id].slice(0,6),blush='#'+tones[id].slice(6);
  const [,mid,,code]=looks[id].split(' ');
  const strand=lock?'#'+temples[id][side<0?0:1]:skin;
  const result={w,h,b,area,upper,cheekArea,seam,lock,bang,border,temple,skin,blush,mid,line:'#'+code,strand};
  if(id==='cmarian'&&side<0){
    result.border=new Path2D(marianRim);
    result.bang=new Path2D(marianRim+' Q10 -12 2 -14 L-11 -10Z');
  }
  if(id==='clyfe2'&&side>0){
    result.border=new Path2D(crown);
    result.bang=new Path2D(crown+' L14 -12 L-5 -18 L-13 -16Z');
  }
  const edge=side>0&&bangsRight[id];
  if(edge){result.border=new Path2D(edge[0]);result.bang=new Path2D(edge[0]+edge[1])}
  masks.set(key,result);
  return result;
}
export function eraseEye(ctx,role,side){
  const id=Object.hasOwn(fit,role.id)?role.id:'qlyfe';
  const {w,h,b,area,upper,cheekArea,lock,seam,bang,border,temple,skin,blush,mid,line,strand}=drawing(id,side);
  ctx.save();ctx.scale(side,1);ctx.lineJoin='round';ctx.lineCap='round';
  const tint=ctx.createLinearGradient(0,0,w+2,0);
  tint.addColorStop(0,skin);
  if(lock){
    const end=Math.min(.95,(temple+2.2)/(w+2));
    tint.addColorStop(end-.09,skin);tint.addColorStop(end,strand);
  }
  tint.addColorStop(1,strand);
  ctx.save();ctx.strokeStyle=tint;
  const alpha=ctx.globalAlpha;
  ctx.lineWidth=3.2;ctx.globalAlpha=alpha*.3;ctx.stroke(area);
  ctx.clip(upper);ctx.globalAlpha=alpha;ctx.lineWidth=1.42;ctx.stroke(area);
  ctx.restore();
  ctx.fillStyle=tint;ctx.fill(area);
  ctx.save();ctx.clip(cheekArea);
  ctx.translate(3,b+1.2);ctx.scale(1.2,.74);
  const cheek=ctx.createRadialGradient(0,0,0,0,0,9.2);
  cheek.addColorStop(0,blush+'d0');cheek.addColorStop(.36,blush+'bb');cheek.addColorStop(1,blush+'00');
  ctx.fillStyle=cheek;ctx.fillRect(-10,-10,20,20);
  ctx.restore();
  if(id==='cmarian'&&side<0){
    const g=ctx.createLinearGradient(0,-9,0,-3);
    g.addColorStop(0,'#da946900');g.addColorStop(.55,'#cd8d69');g.addColorStop(1,'#d29876');
    ctx.fillStyle=g;ctx.fill(bang);
    ctx.strokeStyle='#592d23cb';ctx.lineWidth=1.12;ctx.stroke(border);
  }else if(id==='clyfe2'&&side>0){
    const g=ctx.createLinearGradient(0,-16,0,-6);
    g.addColorStop(0,'#c8d6ff00');g.addColorStop(.58,'#c8d6ff');g.addColorStop(1,'#c5d4f8');
    ctx.fillStyle=g;ctx.fill(bang);
    ctx.strokeStyle='#3e507ebf';ctx.lineWidth=1.15;ctx.stroke(border);
  }else if(bang){
    const col='#'+mid;
    const g=ctx.createLinearGradient(0,-h-4,0,-4);
    g.addColorStop(0,col+'00');g.addColorStop(side>0&&bangsRight[id] ? .27 : .41,col+'dc');g.addColorStop(1,col);
    ctx.fillStyle=g;ctx.fill(bang);
    const edge=ctx.createLinearGradient(0,-h-4,0,-3);
    edge.addColorStop(0,line+'00');edge.addColorStop(.48,line+'c4');edge.addColorStop(1,line+'bc');
    ctx.strokeStyle=edge;ctx.lineWidth=1.12;ctx.stroke(border);
  }
  if(lock){
    const g=ctx.createLinearGradient(0,-h-3,0,b);
    g.addColorStop(0,strand+'00');g.addColorStop(.16,strand);g.addColorStop(.94,strand+'fa');g.addColorStop(1,strand+'b2');
    ctx.fillStyle=g;ctx.fill(lock);ctx.strokeStyle=g;ctx.lineWidth=2;ctx.save();ctx.globalAlpha*=.42;ctx.stroke(lock);ctx.restore();
    const edge=ctx.createLinearGradient(0,-h-3,0,b);
    edge.addColorStop(0,line+'00');edge.addColorStop(.23,line+'c0');edge.addColorStop(.68,line+'e4');edge.addColorStop(1,line+'b8');
    ctx.strokeStyle=edge;ctx.lineWidth=1.36;ctx.stroke(seam);
  }
  ctx.restore();
}
// Same fitted contour for the original iris and lash on a turned face.
export function eyePath(role,side){return drawing(role.id,side).area}
