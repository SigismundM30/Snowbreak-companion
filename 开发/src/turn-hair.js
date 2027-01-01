import {dimensions} from './head-shape.js';
// Head-local coordinates: positive x is behind the ear, zero y at chin.
// Back hair swings below the occiput, ponytails pivot above the ear.
import {looks} from './hair.js';
const ease=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x));
export function headVolume(id){
 const twin=id==='cfritia'||id==='cfritia2',long=id==='rclorina'||id==='cclorina2';
 const short=id==='cfritia3'||id==='cclorina3'||id==='cclorina4';
 const [light,mid,dark,edge]=looks[id].split(' ').map(x=>'#'+x);
 // The atlas portraits have different crown heights. Preserve the ear
 // line and vary cranial depth, without shortening the visible neck.
 const [,,width,height,offset]=dimensions(id);
 function orient(c,yaw,d){
   const k=ease(yaw);
   c.translate(-d*offset*k,0);
   c.scale(-d*(1+(width-1)*k),1+(height-1)*k);
 }
 function skull(c,yaw,d){
   if(!twin&&!long&&!short&&!['rharu','qsiris','qmarian','cmarian','qacacia','cbubu','qfenny','cmarian2'].includes(id))return;
   const k=ease((yaw-.12)/.7),w=125-(twin?69:long?67:64)*k;
   if(!k)return;
   c.beginPath();c.moveTo(-154,-220);c.lineTo(155,-220);
   c.lineTo(155,-133);c.lineTo(w-8*k,-98);c.lineTo(w-6*k,-82);
   c.bezierCurveTo(w+2*k,-64,w+7*k,-34,w-3*k,-18);
   c.quadraticCurveTo(w-4*k,-6,w-12*k,1);
   c.lineTo(w-11*k,-5);c.quadraticCurveTo(w-17*k,1,w-27*k,3);
   c.lineTo(10,19);c.lineTo(-50,15); const z=65*(1-k);
   c.quadraticCurveTo(-64-z,3,-61-z,-16);
   c.lineTo(-62-z,-39);c.lineTo(-83-z,-74);c.lineTo(-150,-120);c.closePath();c.clip()
 }
 function hair(c,yaw,phase,speed,near){
   if(!twin&&!long||near&&long)return;
   const k=ease((yaw-.17)/.57);if(!k)return;
   c.save();c.globalAlpha*=k;c.lineCap=c.lineJoin='round';
   const sway=speed*(.068+.052*Math.sin(phase-.62));
   const path=(p,fill,line=edge,w=1.55)=>{
     const a=new Path2D(p);if(fill){c.fillStyle=fill;c.fill(a)}
     if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke(a)}
   };
   const grad=(x,y,to,z)=>{const g=c.createLinearGradient(x,y,to,z);g.addColorStop(0,dark);g.addColorStop(.39,mid);g.addColorStop(.68,mid);g.addColorStop(1,dark);return g};
   if(long){
     c.translate(12+15*k,-46);c.rotate(-sway);
     path('M-17 -21 C24 -29 31 -10 32 26 C33 59 59 69 40 87 Q42 79 37 75 C37 93 16 94 6 89 Q11 89 13 86 Q-9 89 -19 73 Q-24 64 -18 38Z',grad(-20,26,48,25));
     path('M27 23 C26 65 49 68 40 83 Q40 76 34 72 Q32 84 21 86 C32 72 13 67 21 40 C21 56 29 58 29 65 Q23 48 27 23Z',light,null);
     path('M10 41 C1 61 26 78 10 87 M32 43 C37 64 50 66 42 83 M-7 37 Q-18 68 4 83',null,dark,1.3);
     path('M-10 53 Q-11 71 5 79 Q-4 67 -2 56Z',mid,null);
   }else{
     // Near root travels from the temple towards the ear. The opposite
     // root recedes behind the occiput and its hanging tip follows it.
     const pool=id==='cfritia2';
     c.translate(near?65-34*k:56-12*k,pool?-65:-53);
     c.rotate(-(near?.16:.29)-sway*(near?1:1.36));
     c.scale(near?1:.72,pool?.78:near?1:.91);
     path('M-6 0 C14 -12 23 10 24 29 C25 46 45 59 31 70 Q34 61 25 56 Q27 82 4 81 Q14 76 6 60 C-6 42 8 32 -6 13Z',grad(-4,30,33,27));
     path('M5 5 C20 12 14 37 24 49 Q16 43 13 34 C14 49 27 65 15 74 C22 49 0 39 5 5Z',mid,null);
     path('M7 8 Q16 17 13 26 L10 23 L10 30 Q6 19 7 8 M21 42 Q35 57 31 63 Q28 54 21 50Z',light,null);
     path('M1 14 C10 30 -1 42 13 60 M23 47 Q33 61 30 67',null,dark,1.3);
     if(near){
       path('M-7 1 Q-5 -9 5 -7 L10 0 Q1 -2 -4 7Z',pool?'#f7bf4d':'#d94655',edge,1.2);
       path('M-3 0 Q0 -4 4 -4',null,'#fff6cf',1.5);
     }
   }
   c.restore()
 }
 return {orient,hair,skull}
}
