'use strict';
// Foreground bounds only. No title, chat text, global keyboard or mouse hooks.
module.exports=function native(win,screen,own,foreground){
  const k=require('koffi'),u=k.load('user32.dll');
  const bounds=u.func('int __stdcall GetWindowRect(intptr_t hwnd, void *rect)');
  const maximized=u.func('int __stdcall IsZoomed(intptr_t hwnd)');
  const iconic=u.func('int __stdcall IsIconic(intptr_t hwnd)');
  const visible=u.func('int __stdcall IsWindowVisible(intptr_t hwnd)');
  const style=u.func('int32_t __stdcall GetWindowLongW(intptr_t hwnd,int index)');
  const getPid=u.func('uint32_t __stdcall GetWindowThreadProcessId(intptr_t hwnd,void *pid)');
  function read(){
    const h=foreground?.current();
    if(!h || h===own || !visible(h) || iconic(h) || maximized(h) || !(style(h,-16)&0x00c00000))return null;
    const r=Buffer.alloc(16),pid=Buffer.alloc(4);
    if(!bounds(h,r)||!getPid(h,pid))return null;
    const a=screen.screenToDipPoint({x:r.readInt32LE(0),y:r.readInt32LE(4)});
    const b=screen.screenToDipPoint({x:r.readInt32LE(8),y:r.readInt32LE(12)});
    return {pid:pid.readUInt32LE(0),serial:String(h),x:a.x,y:a.y,width:b.x-a.x,height:b.y-a.y};
  }
  // An optional Shell taskbar flash is a reminder, not proof of a new chat.
  // Query only the binary name. QQ never has to grant access to an account.
  function qq(emit){
    const lib=k.load('kernel32.dll');
    const reg=u.func('int __stdcall RegisterShellHookWindow(intptr_t hwnd)');
    const unreg=u.func('int __stdcall DeregisterShellHookWindow(intptr_t hwnd)');
    const message=u.func('uint32_t __stdcall RegisterWindowMessageW(const char16_t *name)')('SHELLHOOK');
    const open=lib.func('intptr_t __stdcall OpenProcess(uint32_t access,int inherit,uint32_t pid)');
    const close=lib.func('int __stdcall CloseHandle(intptr_t obj)');
    const name=lib.func('int __stdcall QueryFullProcessImageNameW(intptr_t proc,uint32_t flags,void *buf,void *len)');
    if(!message||!reg(own))return ()=>{};
    win.hookWindowMessage(message,(code,param)=>{
      if(code.readUInt32LE(0)!==0x8006)return;
      const handle=param.length>=8?param.readBigInt64LE():BigInt(param.readInt32LE());
      const pid=Buffer.alloc(4);
      if(!handle || !getPid(handle,pid))return;
      const p=open(0x1000,0,pid.readUInt32LE());
      if(!p)return;
      try{
        const buf=Buffer.alloc(2048),len=Buffer.alloc(4);len.writeUInt32LE(buf.length/2);
        if(name(p,0,buf,len) && /\\(?:QQ|QQNT|TIM)\.exe$/i.test(buf.toString('utf16le',0,len.readUInt32LE()*2)))emit('qqReply');
      }catch{}finally{close(p);}
    });
    return ()=>{unreg(own);if(!win.isDestroyed())win.unhookWindowMessage(message);};
  }
  return {read,qq};
};
