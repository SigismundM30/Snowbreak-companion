// The desk strip and snack tray share a single slot in the native rail.
// The power confirmation still owns the entire rail while it is open.
const snowGlyphs={
  live:'<rect x="2.5" y="4" width="19" height="14" rx="3"/><path d="M9 21h6m-3-3v3M5 11h3l2-4 3 8 2-4h4"/>',
  avoid:'<path d="M20 12H5m5-5-5 5 5 5M20 5v14"/>',
  home:'<path d="M3 11 12 3l9 8M6 10v10h12V10m-8 10v-6h4v6"/>',
  tray:'<path d="M3 15h18M5 15a7 7 0 0 1 14 0M12 5v3M5 19h14M10 5h4"/>',
  meat:'<path fill="#eab798" d="M8 6c5-6 14 0 11 7-2 4-6 5-11 2S4 9 8 6Z"/><path d="m8 15-4 4m-1-2 3 3m4-10 3-3m1 6 3-3"/>',
  veg:'<path fill="#a8d69c" d="M5 17C0 6 14 4 20 4c0 12-7 18-15 13Z"/><path d="m4 20 12-11m-6 6v-4m1 3h4"/>',
  dumpling:'<path fill="#f5dfbd" d="M3 15C6 6 9 5 12 7c4-2 7 3 9 8-4 4-14 4-18 0Z"/><path d="M8 8 7 11m5-4v3m4-2 1 3"/>',
  cake:'<path fill="#feb1c5" d="M4 11 14 5l6 6v8H4Z"/><path d="M4 11h16M4 15h16"/><circle fill="#e47081" cx="14" cy="5" r="2"/>',
  coffee:'<path fill="#deb594" d="M4 9h13v5c0 7-13 7-13 0Z"/><path d="M17 10h2a2.5 2.5 0 0 1 0 5h-2M9 6 8 3m5 3-1-3M4 21h13"/>',
  back:'<path d="m10 5-6 6 6 6m-6-6h9a6 6 0 0 1 6 6v1"/>'
};
// Only an explicit snack pick should skip the rail's exit animation.
// closeMenu alone leaves the body on hold until the next frame after fadeout.
// Post the release before the meal, in order, to the same sandbox.
let snowSnackNotice=null;
async function snowPickSnack(key,label){
  menuShow.hideNow();
  setBody({still:false});
  snowSnackNotice?.remove();
  snowSnackNotice=null;
  const owner=body,scheme=skin.scheme;
  let accepted=false;
  try { accepted=await snowServe(key); } catch { /* A disposed frame cannot take food. */ }
  if(accepted||body!==owner||skin.scheme!==scheme||!windowShown||document.hidden||!menu.hidden)return;
  const pos=at();
  if(!pos?.box)return;
  const note=document.createElement('div');
  note.setAttribute('role','status');
  note.dataset.snowSnack='busy';
  note.textContent=language()==='en'?'Could not serve '+label+'. Try again when she is free.':label+'没送出，等她空闲再试一次吧';
  Object.assign(note.style,{position:'fixed',zIndex:'1000',pointerEvents:'none',
    fontSize:'14px',lineHeight:'1.5',padding:'7px 12px',borderRadius:'12px',
    maxWidth:'calc(100vw - 16px)',background:'#163652',color:'#fff'});
  document.body.appendChild(note);
  snowSnackNotice=note;
  note.style.left=clamp(pos.x-note.offsetWidth/2,8,innerWidth-note.offsetWidth-8)+'px';
  note.style.top=clamp(pos.box.y-note.offsetHeight-10,8,innerHeight-note.offsetHeight-8)+'px';
  setTimeout(()=>{note.remove();if(snowSnackNotice===note)snowSnackNotice=null},2200);
}
function snowDeskRail(rail,confirmQuit){
  rail.classList.remove('snow-paired','snow-solo','snow-meals');
  if(confirmQuit||!snowDeskAvailable()){delete rail.dataset.snacks;return false}
  const tray=typeof snowServe==='function'&&(typeof snowMeals==='undefined'||!!snowMeals[skin.scheme]);
  const expanded=tray&&rail.dataset.snacks==='1';
  rail.hidden=false;
  rail.classList.add(expanded?'snow-meals':prefs.bot?.controls?'snow-paired':'snow-solo');
  const strip=document.createElement('div');
  strip.className='snow-strip';
  function item(key,label){
    if(language()==='en')label=({avoid:'Move',home:'Home',live:'Live',tray:'Snacks',meat:'Steak',veg:'Greens',dumpling:'Dumpling',cake:'Cake',coffee:'Coffee',back:'Back'})[key]||label;
    const b=document.createElement('button');
    b.type='button';b.setAttribute('role','menuitem');
    b.setAttribute('aria-label',label);
    b.dataset.snow=key;
    b.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+snowGlyphs[key]+'</svg><span>'+label+'</span>';
    if(key==='tray')b.setAttribute('aria-haspopup','menu');
    b.addEventListener('click',e=>{
      e.stopPropagation();
      if(repeatClick(e)||!openNow(menu)||!snowDeskAvailable())return;
      sfx.tick();
      if(key==='tray'||key==='back'){
        rail.dataset.snacks=key==='tray'?'1':'0';
        renderMenuRail();
        if(at())placeMenu(at());
        return;
      }
      closeMenu();
      if(key==='live'){send({t:'control',action:'snow-live-settings'});return;}
      if(expanded)void snowPickSnack(key,label);
      else void snowDeskCommand(key);
    });
    strip.appendChild(b);
  }
  if(expanded){
    for(const [id,label] of [['meat','烤肉'],['veg','蔬菜'],['dumpling','饺子'],['cake','蛋糕'],['coffee','咖啡'],['back','返回']])item(id,label);
  }else{
    item('avoid','让开');item('home','归位');
    if(tray)item('tray','点心盒');
    item('live','实时陪伴');
  }
  rail.appendChild(strip);
  return !!expanded;
}
function snowFitRail(rail,grid,spot,gridRight){
  if(!rail.classList.contains('snow-paired')&&!rail.classList.contains('snow-solo')&&!rail.classList.contains('snow-meals'))return;
  // The native rail is normally just 38 px wide. At a screen edge the
  // buttons can instead sit beside the action grid, or stack above it.
  const w=rail.offsetWidth,h=rail.offsetHeight;
  const free=gridRight?spot.left:innerWidth-spot.right;
  if(free>=w+8)return;
  const left=grid.offsetLeft,gw=grid.offsetWidth;
  const outer=gridRight?left+gw+8:left-w-8;
  rail.style.right='auto';
  if(!grid.hidden&&outer>=8&&outer+w<=innerWidth-8){
    rail.style.left=outer+'px';
    return;
  }
  const x=gridRight?spot.right:spot.left-w;
  rail.style.left=Math.round(clamp(x,8,innerWidth-w-8))+'px';
  if(grid.hidden)return;
  const gh=grid.offsetHeight,limit=uiBottom();
  if(h+gh+24<=limit){
    const top=Math.round(clamp(spot.y-(h+gh+8)/2,8,limit-h-gh-16));
    rail.style.top=top+'px';
    grid.style.top=(top+h+8)+'px';
  }else{
    // Even on a very small stage the grid and the desk buttons must
    // remain clickable. They may overlap the artwork, never one another.
    rail.style.left=(gridRight?8:innerWidth-w-8)+'px';
    grid.style.left=(gridRight?innerWidth-gw-8:8)+'px';
  }
}
