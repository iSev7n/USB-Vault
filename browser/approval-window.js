// Dedicated approval surface: no vault preload, no network, no renderer IPC.
const path=require('node:path');
function approvalDialog(BrowserWindow,ipcMain){return {showMessageBox:async(_parent,options)=>{
 if(options.signal.aborted)return {response:0};
 const w=new BrowserWindow({width:440,height:460,resizable:false,alwaysOnTop:true,show:false,autoHideMenuBar:true,webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false,webSecurity:true,preload:path.join(__dirname,'approval-preload.js')}});
 return new Promise(resolve=>{let done=false;const receive=(event,response)=>{if(event.sender===w.webContents&&event.senderFrame===w.webContents.mainFrame&&(response===0||response===1))finish(response);};ipcMain.on('approval:decision',receive);const finish=response=>{if(done)return;done=true;ipcMain.removeListener('approval:decision',receive);options.signal.removeEventListener('abort',abort);if(!w.isDestroyed())w.destroy();resolve({response});};const abort=()=>finish(0);options.signal.addEventListener('abort',abort,{once:true});w.on('closed',()=>finish(0));w.webContents.setWindowOpenHandler(()=>({action:'deny'}));w.webContents.on('will-navigate',e=>e.preventDefault());w.webContents.on('will-attach-webview',e=>e.preventDefault());w.webContents.on('render-process-gone',abort);w.webContents.on('before-input-event',(e,input)=>{if(input.key==='Escape'){e.preventDefault();abort();}});
 w.loadFile(path.join(__dirname,'approval.html')).then(async()=>{if(done)return;const detail=JSON.stringify(options.detail);const theme=JSON.stringify(options.theme||'dark');await w.webContents.executeJavaScript(`document.getElementById('detail').textContent=${detail};document.documentElement.dataset.theme=${theme};document.getElementById("countdown").dataset.deadline=${JSON.stringify(options.deadline)};`);if(done)return;w.show();w.focus();}).catch(abort);

 });
}};}
module.exports={approvalDialog};
