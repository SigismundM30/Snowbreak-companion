'use strict';
const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('snowFun',{
  load:()=>ipcRenderer.invoke('snow:load'),
  save:settings=>ipcRenderer.invoke('snow:save',settings),
  preview:(id,settings)=>ipcRenderer.invoke('snow:preview',id,settings)
});
