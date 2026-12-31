const {PI,sin,cos,min,max,abs,floor}=Math,T=2*PI;
const mix=(a,b,k)=>a+(b-a)*k;
const smooth=x=>(x=max(0,min(1,x)),x*x*(3-2*x));
const gate=(t,a,b,z=.6)=>smooth((t-a)/z)*smooth((b-t)/z);
const ink='#443342',cream='#fff5d5',gold='#fac35e';
function paint(c,fill,stroke=ink,w=1.45){
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
}
function path(c,d,fill=null,stroke=ink,w=1.45){
  const p=new Path2D(d);
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(p)}
}
function oval(c,x,y,rx,ry,col,line=null,w){
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,T);paint(c,col,line,w);
}
function box(c,x,y,w,h,r,col,line=ink,n){
  c.beginPath();c.roundRect(x,y,w,h,r);paint(c,col,line,n)
}
function line(c,x,y,X,Y,color=ink,w=1.35){
  c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);paint(c,null,color,w)
}
function local(c,x,y,r=0){c.save();c.translate(x,y);c.rotate(r)}
function shade(c,y,h,...colors){
  const g=c.createLinearGradient(0,y,0,y+h);
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g;
}
function shine(c,x,y,r,color=cream){
  local(c,x,y);c.scale(r,r);path(c,'M0 -1 Q.06 -.1 .8 0 Q.07 .05 0 1 Q-.07 .06 -.8 0 Q-.1 -.08 0 -1Z',color,null);c.restore();
}
function steam(c,x,y,t,r=1){
  for(let j=-1;j<=1;j++){
    const u=(t*.87+(j+1)/3)%1;
    local(c,x+j*7*r+sin(u*7)*1.7,y-u*16*r);
    c.globalAlpha*=sin(PI*u)*.87;
    path(c,'M0 1 Q4 -2 0 -6 Q-3 -9 0 -12',null,'#fffaf1',2*r);
    c.restore();
  }
}

export {PI,sin,cos,min,max,abs,floor,T,mix,smooth,gate,ink,cream,gold,paint,path,oval,box,line,local,shade,shine,steam};
