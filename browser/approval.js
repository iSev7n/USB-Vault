function createApproval(dialog,{timeout=30000,poll=250,raiseParent=true}={}){
 let pending=null;
 function cancel(){pending?.abort();}
 async function ask(win,origin,username,live,theme){
  if(pending||!win||win.isDestroyed()||!live())return false;
  const controller=new AbortController();pending=controller;
  const wasTop=win.isAlwaysOnTop();let timer,watch;
  try{
   if(raiseParent){if(win.isMinimized())win.restore();win.show();win.setAlwaysOnTop(true);win.focus();win.flashFrame(true); }
   timer=setTimeout(()=>controller.abort(),timeout);watch=setInterval(()=>{if(!live()||win.isDestroyed())controller.abort();},poll);
   const result=await dialog.showMessageBox(win,{theme,deadline:Date.now()+timeout,type:'question',buttons:['Deny','Fill login'],defaultId:0,cancelId:0,signal:controller.signal,message:'Allow browser autofill?',detail:'Website: '+origin+'\nAccount: '+String(username||'').slice(0,200)+'\nRequest expires in 30 seconds.'});
   return !controller.signal.aborted&&live()&&result.response===1;
  }catch{return false;}finally{clearTimeout(timer);clearInterval(watch);pending=null;if(raiseParent&&!win.isDestroyed()){win.flashFrame(false);win.setAlwaysOnTop(wasTop);}}
 }
 return {ask,cancel};
}
module.exports={createApproval};
