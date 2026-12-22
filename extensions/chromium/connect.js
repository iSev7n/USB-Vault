const $=id=>document.getElementById(id);const tabParam=new URLSearchParams(location.search).get('tab');const target=tabParam===null?NaN:Number(tabParam);let snapshot=null,busy=false;
function status(message){$('status').textContent=message;}
function credentialsForm(expected,secret,nonce,expectedStage,expectedPath){
 if(location.origin!==expected||location.protocol!=='https:'||window!==window.top)return false;
 if(secret && (globalThis.__usbVaultDocumentNonce!==nonce||location.pathname!==expectedPath))return false;
 if(!secret)globalThis.__usbVaultDocumentNonce ||= crypto.randomUUID();
 const tokensOf=e=>(e.autocomplete||'').toLowerCase().split(/\s+/);
 const visible=e=>!e.disabled&&!e.readOnly&&e.getClientRects().length>0&&getComputedStyle(e).visibility==='visible'&&getComputedStyle(e).display!=='none';
 // Google uses script-driven, form-less stages with hidden credential hints.
 if(expected==='https://accounts.google.com'){
  const route=location.pathname;
  const stage=route==='/v3/signin/identifier'?'username':route==='/v3/signin/challenge/pwd'?'password':null;
  if(!stage)return false;
  const inputs=[...document.querySelectorAll('input')];
  const rendered=e=>e.getClientRects().length>0&&getComputedStyle(e).visibility==='visible'&&getComputedStyle(e).display!=='none';
  const fields=inputs.filter(e=>rendered(e)&&['text','email','tel','password'].includes(e.type));
  if(fields.length!==1)return false;
  const field=fields[0];
  if(!visible(field)||field.form)return false;
  const tokens=(field.autocomplete||'').toLowerCase().split(/\s+/);
  if(stage==='username'){
   if(field.id!=='identifierId'||field.name!=='identifier'||field.type!=='text'||!tokens.includes('username'))return false;
   const hints=inputs.filter(e=>e.type==='password');
   if(hints.length>1||hints.some(e=>e.name!=='hiddenPassword'||e.id!==''||e.form||e.getClientRects().length!==0))return false;
  }else{
   if(field.name!=='Passwd'||field.type!=='password'||!tokens.includes('current-password')||tokens.includes('new-password')||field.value)return false;
   if(inputs.some(e=>e.type==='password'&&e!==field))return false;
  }
  if(!secret)return {nonce:globalThis.__usbVaultDocumentNonce,stage,path:location.pathname};
  if(stage!==expectedStage)return false;
  const value=stage==='username'?secret.username:secret.password;
  if(typeof value!=='string'||!value||(field.value&&field.value!==value))return false;
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(field,value);
  field.dispatchEvent(new Event('input',{bubbles:true}));field.dispatchEvent(new Event('change',{bubbles:true}));return true;
 }
 // Narrow provider-specific fallback; never match suffixes or arbitrary fields.
 const providers={
 'https://www.amazon.com':{user:['ap_email','ap_email_login'],pass:['ap_password']},
 'https://accounts.google.com':{user:['identifierId','identifier'],pass:['Passwd']},
 'https://login.live.com':{user:['i0116','loginfmt'],pass:['i0118','passwd']},
 'https://login.microsoftonline.com':{user:['i0116','loginfmt'],pass:['i0118','passwd']}};
 const profile=providers[expected];const known=(e,kind)=>!!profile&&profile[kind].some(v=>e.id===v||e.name===v);
 const passwords=[...document.querySelectorAll('input[type=password]')].filter(visible);if(passwords.length>1)return false;
 const p=passwords[0];if(p&&(tokensOf(p).includes('new-password')||p.value))return false;
 const candidates=[...document.querySelectorAll('input')].filter(e=>e instanceof HTMLInputElement&&['text','email','tel'].includes(e.type)&&visible(e)&&(tokensOf(e).includes('username')||known(e,'user')));
 const forms=p?[p.form]:[...document.forms].filter(f=>[...f.elements].some(e=>e instanceof HTMLInputElement&&visible(e)&&(tokensOf(e).includes('username')||known(e,'user'))));
 if(forms.length>1)return false;const form=forms[0];
 // Some provider stages are script-driven and have no HTML form. Only explicit provider fields qualify.
 const loose=!form;if(loose&&(!profile||(p?!known(p,'pass'):candidates.length!==1||!known(candidates[0],'user'))))return false;
 const elements=form?[...form.elements]:[...document.querySelectorAll('input')];
 if(form){let action;try{action=new URL(form.action||location.href,location.href);}catch{return false;}if(action.origin!==expected||action.protocol!=='https:'||form.method.toLowerCase()!=='post')return false;}
 // Amazon's email stage includes a non-rendered password hint. Never fill it.
 const amazonHintStage=expected==='https://www.amazon.com'&&!p&&form&&new URL(form.action).pathname==='/ax/claim'&&candidates.length===1&&candidates[0].id==='ap_email_login'&&candidates[0].name==='email'&&candidates[0].form===form;
 if(elements.some(e=>e instanceof HTMLInputElement&&e.type==='password'&&e!==p&&!(amazonHintStage&&e.id==='auth-credential-autofill-hint'&&e.name==='password'&&e.getClientRects().length===0)))return false;
 const names=elements.filter(e=>e instanceof HTMLInputElement&&['text','email','tel'].includes(e.type)&&visible(e));const preferred=names.filter(e=>tokensOf(e).includes('username')||known(e,'user')||e.type==='email');const users=preferred.length?preferred:names;if(users.length>1)return false;const u=users[0];
 if(loose&&u&&!known(u,'user'))return false;const stage=p?(u?'both':(tokensOf(p).includes('current-password')||known(p,'pass'))?'password':null):u&&(tokensOf(u).includes('username')||known(u,'user'))?'username':null;if(!stage)return false;
 if(!secret)return {nonce:globalThis.__usbVaultDocumentNonce,stage,path:location.pathname};if(stage!==expectedStage)return false;if(u&&u.value&&u.value!==secret.username)return false;
 const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;const fields=[];if(u){if(typeof secret.username!=='string')return false;fields.push([u,secret.username]);}if(p){if(typeof secret.password!=='string'||!secret.password)return false;fields.push([p,secret.password]);}for(const [field,value] of fields)setter.call(field,value);for(const [field] of fields){field.dispatchEvent(new Event('input',{bubbles:true}));field.dispatchEvent(new Event('change',{bubbles:true}));}return true;
}
async function pairing(){const typed=$('pair').value.trim();if(typed){if(!/^[a-f0-9]{32}:[a-f0-9]{64}$/.test(typed))throw Error('Invalid pairing code.');await chrome.storage.session.set({pairing:typed});$('pair').value='';return typed;}const {pairing}=await chrome.storage.session.get('pairing');if(!pairing)throw Error('Copy a new pairing code from USB-Vault Actions panel.');return pairing;}
async function request(op,origin,id,stage){const [pipe,token]=(await pairing()).split(':');const r=await chrome.runtime.sendNativeMessage('com.thomas.usbvault',{version:1,pipe,token,op,origin,id,stage});if(!r?.ok)throw Error('Desktop denied the request or is unavailable.');return r;}
async function probe(){if(!Number.isInteger(target)||target<0)throw Error('Open Connect from the browser toolbar on a login page.');const tab=await chrome.tabs.get(target);if(typeof tab?.url!=='string')throw Error('Website access expired. Close this page and reopen USB-Extension from the login tab.');const url=new URL(tab.url);if(url.protocol!=='https:')throw Error('HTTPS is required.');const [r]=await chrome.scripting.executeScript({target:{tabId:target},func:credentialsForm,args:[url.origin,null]});if(!r?.result?.nonce||!r.documentId)throw Error('No supported same-origin login form found. Use a supported login page or reopen USB-Extension after navigating.');return {origin:url.origin,documentId:r.documentId,nonce:r.result.nonce,stage:r.result.stage,path:r.result.path};}
async function run(fn){if(busy)return;busy=true;$('load').disabled=$('fill').disabled=true;try{await fn();}catch(e){status(e.message||'Request failed.');}finally{busy=false;$('load').disabled=false;$('fill').disabled=!snapshot||!$('accounts').options.length;}}
$('load').onclick=()=>run(async()=>{snapshot=null;$('accounts').replaceChildren();const s=await probe();$('origin').textContent=s.origin;const r=await request('list',s.origin);if(['dark','light','green','blue','purple'].includes(r.theme)){document.documentElement.dataset.theme=r.theme;await chrome.storage.local.set({theme:r.theme});}for(const a of r.accounts||[]){$('accounts').append(new Option([a.label,a.username].filter(Boolean).join(' · ')||'(no username)',a.id));}snapshot=s;status($('accounts').options.length?'Select an account and request autofill.':'No matching account. Check the saved website in USB-Vault. Common login providers are matched automatically.');});
$('fill').onclick=()=>run(async()=>{const s=await probe();if(!snapshot||s.origin!==snapshot.origin||s.documentId!==snapshot.documentId||s.stage!==snapshot.stage||s.path!==snapshot.path||s.nonce!==snapshot.nonce)throw Error('Page changed. Find accounts again.');const id=$('accounts').value;status('Approve this request in the USB-Vault desktop window.');const secret=await request('fill',s.origin,id,s.stage);try{const [r]=await chrome.scripting.executeScript({target:{tabId:target,documentIds:[s.documentId]},func:credentialsForm,args:[s.origin,{username:secret.username,password:secret.password},s.nonce,s.stage,s.path]});if(!r?.result)throw Error('Login form changed; nothing filled.');status('Filled. Review the website before submitting.');const filledTab=await chrome.tabs.update(target,{active:true});if(Number.isInteger(filledTab?.windowId))await chrome.windows.update(filledTab.windowId,{focused:true}).catch(()=>{});window.close();}finally{secret.password='';secret.username='';snapshot=null;$('accounts').replaceChildren();}});
$('forget').onclick=async()=>{await chrome.storage.session.remove('pairing');$('pair').value='';snapshot=null;$('accounts').replaceChildren();$('fill').disabled=true;status('Pairing forgotten.');};

(async()=>{await refreshVaultTheme();const {pairing}=await chrome.storage.session.get('pairing');if(pairing)$('load').click();})();
