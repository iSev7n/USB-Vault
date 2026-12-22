// Authenticated, metadata-only status; never retrieves credentials or extends vault idle time.
async function refreshVaultTheme() {
 const api=browser; const allowed=['dark','light','green','blue','purple'];
 const apply=t=>{if(allowed.includes(t))document.documentElement.dataset.theme=t;};
 try { const cached=await api.storage.local.get('theme');apply(cached.theme);
 const {pairing}=await api.storage.session.get('pairing');if(!/^[a-f0-9]{32}:[a-f0-9]{64}$/.test(pairing||''))return;
 const [pipe,token]=pairing.split(':');const r=await api.runtime.sendNativeMessage('com.thomas.usbvault',{version:1,pipe,token,op:'status'});
 if(r?.ok&&r.paired===true&&allowed.includes(r.theme)){apply(r.theme);await api.storage.local.set({theme:r.theme});}
 }catch{/* Offline or locked: retain last known appearance. */}
}
