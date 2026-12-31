'use strict';
const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('snowGuide',{
  mounted:()=>ipcRenderer.send('snow-guide:mounted'),
  close:()=>ipcRenderer.send('snow-guide:close'),
  status:()=>ipcRenderer.invoke('snow-guide:status'),
  launch:key=>ipcRenderer.invoke('snow-guide:launch',key)
});
