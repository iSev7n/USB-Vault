import { passwordStrength } from "./passwordStrength.mjs";
export function setPill(el,text,kind){el.textContent=text;el.classList.remove('good','warn','bad');el.classList.add(kind);}
export function clearAuth(dom){dom.pinInput.value='';dom.confirmPin.value='';dom.showPin.checked=false;dom.pinInput.type=dom.confirmPin.type='password';}
export function updateAuthButtons(dom,state){
 const pin=dom.pinInput.value, confirmation=dom.confirmPin.value;
 const strength=passwordStrength(pin);
 const valid=strength.acceptable;
 const match=!!confirmation&&pin===confirmation;
 dom.strengthText.textContent=strength.label;
 dom.strengthBar.style.width=`${strength.level*25}%`;
 dom.strengthBar.dataset.level=String(strength.level);
 dom.matchText.textContent=confirmation?(match?'Passwords match.':'Passwords do not match.'):'Re-enter your password to confirm.';
 dom.matchText.dataset.match=confirmation?(match?'yes':'no'):'pending';
 dom.btnCreateUSB.disabled=state.authBusy||state.authStage!=='key'||!dom.usbChoice.value;
 dom.btnCreate.disabled=state.authBusy||state.authStage!=='create'||!valid||!match;
 dom.btnUnlock.disabled=state.authBusy||state.authStage!=='unlock'||!pin.trim();
}
function renderAuth(dom,state,usb,exists){
 let stage=usb.error?'error':!usb.usbPresent?'waiting':usb.keyPresent?(exists?'unlock':'create'):exists?'missing':'key';
 const context=JSON.stringify([stage,usb.keyfilePath||null]);
 if(state.authContext!==context){clearAuth(dom);state.authContext=context;}
 state.authStage=stage;
 const texts={error:['USB unavailable',usb.error||'Reconnect your USB and try again.'],waiting:['Connect your USB drive','Insert your USB flash drive to begin.'],missing:['Connect your original USB key','An encrypted vault already exists. Insert its matching identity key or restore a protected backup.'],key:['USB drive detected','Choose the drive that will hold your identity key.'],create:['Create your secure vault','USB identity detected. Choose and confirm a strong password.'],unlock:['Welcome back','USB identity detected. Enter your existing password to unlock.']};
 dom.authTitle.textContent=texts[stage][0];dom.authHint.textContent=texts[stage][1];
 dom.usbSetup.classList.toggle('hidden',stage!=='key');dom.passwordSetup.classList.toggle('hidden',!['create','unlock'].includes(stage));dom.confirmSetup.classList.toggle('hidden',stage!=='create');dom.btnCreate.classList.toggle('hidden',stage!=='create');dom.btnUnlock.classList.toggle('hidden',stage!=='unlock');dom.pinLabel.textContent=stage==='create'?'Master password':'Master password / PIN';dom.strengthSetup.classList.toggle('hidden',stage!=='create');
 if(stage==='key'){
 const mounts=usb.mounts||[];const old=dom.usbChoice.value;const signature=JSON.stringify(mounts);
 if(state.mountSignature!==signature){dom.usbChoice.replaceChildren(new Option('Select a USB drive…',''),...mounts.map(m=>new Option(m,m)));dom.usbChoice.value=mounts.length===1?mounts[0]:mounts.includes(old)?old:'';state.mountSignature=signature;}
 }else{state.mountSignature=null;dom.usbChoice.replaceChildren();}
 updateAuthButtons(dom,state);
}
export async function refreshStatus(dom,state){
 const generation=(state.statusGeneration||0)+1;state.statusGeneration=generation;
 const usb=await window.vaultAPI.usbStatus();const vault=await window.vaultAPI.vaultExists();
 if(generation!==state.statusGeneration)return;
 const key=!!usb.keyPresent,exists=!!vault.exists;
 setPill(dom.usbStatus,usb.error?'USB: unavailable':key?'USB key: detected':usb.usbPresent?'USB: detected (no key)':'USB: not detected',key?'good':usb.usbPresent&&!usb.error?'warn':'bad');
 setPill(dom.vaultStatus,exists?'Vault: exists':'Vault: not found',exists?'good':'warn');
 setPill(dom.lockStatus,state.isUnlocked?'State: unlocked':'State: locked',state.isUnlocked?'good':'warn');
 renderAuth(dom,state,usb,exists);
 dom.btnLock.disabled=!state.isUnlocked;dom.btnAddEntry.disabled=!key||!state.isUnlocked;dom.btnShowAll.disabled=!key||!state.isUnlocked;dom.btnGenOpen.disabled=false;
 if((!key||!usb.sessionUnlocked)&&state.isUnlocked)window.dispatchEvent(new CustomEvent('usbvault:key-removed'));
 state.lastUsbPresent=key;
}
