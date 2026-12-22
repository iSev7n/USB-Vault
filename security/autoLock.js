function autoLock({scan,session,lock,fingerprint}){
 let busy=false;
 const timer=setInterval(async()=>{if(busy||!session.key)return;busy=true;const epoch=session.epoch;try{const s=await scan();if(session.epoch===epoch&&(!s.keyfilePath||!session.matches(fingerprint(s.keyfilePath))))lock('USB identity removed or changed.');}catch{if(session.epoch===epoch)lock('USB identity unavailable.');}finally{busy=false;}},1500);
 return ()=>clearInterval(timer);
}
module.exports={autoLock};
