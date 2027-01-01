import {tr} from './snow-english.js';
// The packaged console exports its own registry and router. Start it once,
// after registering the page in both the basic and advanced navigation.
import {ENTRIES,boot} from './index.js';
const note=document.getElementById('snow-boot-note');
if(note){
  note.id='boot-note';
  const page={
    route:'snowbreak',label:tr('尘白桌宠'),icon:'sparkles',
    async mount(ctx){
      const {mount}=await import('./snow-page.js');
      if(!ctx.signal.aborted)return mount(ctx);
    }
  };
  // An already running pre-update main process can still load this HTML.
  if(window.snowDesktop && !ENTRIES.some(item=>item.route===page.route)){
    const {route,label,icon}=page;
    ENTRIES.splice(1,0,{route,label,icon,basic:true,group:'primary',page});
    const observer={route:'snowlive',label:tr('实时陪伴'),icon:'activity',async mount(ctx){
      const mod=await import('./snow-live.js');
      if(!ctx.signal.aborted)return mod.mount(ctx);
    }};
    ENTRIES.splice(2,0,{route:observer.route,label:observer.label,icon:observer.icon,basic:true,group:'primary',page:observer});
  }
  boot(document);
}
