// renderer/app/events.js
import { showToast, toastFromError } from "./toast.js";
import { closeAllModals } from "./modals.js";
import { resetIdleTimer, stopIdleTimer } from "./idle.js";
import { refreshStatus, updateAuthButtons, clearAuth } from "./status.js";
import { renderEntries } from "./entries.js";
import { bindEntryModal, showEntryModal } from "./entryModal.js";
import { bindAddModal } from "./addModal.js";
import { bindReauth } from "./reauthModal.js";
import { bindAboutSettings } from "./aboutSettings.js";
import { bindGenerator } from "./generatorModal.js";

export function bindEvents(dom, state) {
  window.vaultAPI.onClipboardWarning(() => showToast(dom,"Clipboard warning","Sensitive clipboard cleanup failed; retrying. Avoid pasting and clear clipboard manually if needed.","bad"));
  // Sub-modules
  bindEntryModal(dom, state);
  bindAddModal(dom, state);
  bindGenerator(dom, state);
  bindReauth(dom, state);
  bindAboutSettings(dom, state);

  // Backdrop click closes
  dom.backdrop?.addEventListener("click", () => closeAllModals(dom));

  // Lock buttons
  dom.btnLockTop?.addEventListener("click", () => void lockNow(dom, state, "Locked."));
  dom.btnLock?.addEventListener("click", () => void lockNow(dom, state, "Locked by user."));

  // List “Show Info”
  dom.entriesList?.addEventListener("click", (ev) => {
    const t = ev.target;
    if (!(t instanceof HTMLElement)) return;
    const showId = t.getAttribute("data-show");
    if (showId) showEntryModal(dom, state, showId);
  });

  dom.searchEl?.addEventListener("input", () => renderEntries(dom, state));
  dom.categoryFilter?.addEventListener("change", () => renderEntries(dom, state));

  for (const el of [dom.pinInput, dom.confirmPin, dom.usbChoice]) {
    el.addEventListener("input", () => updateAuthButtons(dom,state));
    el.addEventListener("change", () => updateAuthButtons(dom,state));
  }
  dom.showPin.addEventListener("change", () => {dom.pinInput.type=dom.confirmPin.type=dom.showPin.checked?"text":"password";});
  async function authAction(action,title){
    if(state.authBusy)return;
    state.authBusy=true;state.statusGeneration=(state.statusGeneration||0)+1;updateAuthButtons(dom,state);
    try {await action();} catch(err){clearAuth(dom);showToast(dom,title,toastFromError(err),"bad");}
    finally {state.authBusy=false;try{await refreshStatus(dom,state);}catch{state.authStage=null;}updateAuthButtons(dom,state);}
  }
  dom.btnCreateUSB.addEventListener("click", () => {
    if(dom.btnCreateUSB.disabled)return;
    const mount=dom.usbChoice.value;
    void authAction(async()=>{await window.vaultAPI.createUSBKey(mount);showToast(dom,"USB key created","Keep a protected backup of identity.key.","good");},"USB key error");
  });
  for (const field of [dom.pinInput,dom.confirmPin]) field.addEventListener("keydown",ev=>{
    if(ev.key!=="Enter"||ev.isComposing)return;
    ev.preventDefault();
    if(ev.repeat)return;
    const button=state.authStage==="create"?dom.btnCreate:state.authStage==="unlock"?dom.btnUnlock:null;
    if(button&&!button.disabled)dom.passwordSetup.requestSubmit(button);
  });
  dom.passwordSetup.addEventListener("submit",ev=>{
    ev.preventDefault();
    const pin=dom.pinInput.value, confirmation=dom.confirmPin.value;
    if(state.authStage==="create"&&!dom.btnCreate.disabled){
      void authAction(async()=>{await window.vaultAPI.createVault(pin,confirmation);clearAuth(dom);showToast(dom,"Vault created","Enter your password again to unlock.","good");},"Create failed");
    }else if(state.authStage==="unlock"&&!dom.btnUnlock.disabled){
      void authAction(async()=>{
        const epoch=state.lockEpoch||0;
        const res=await window.vaultAPI.unlockVault(pin);
        if(epoch!==(state.lockEpoch||0))return;
        clearAuth(dom);
        state.unlockedVault=res.data;
        state.unlockedVault.entries ||= [];
        state.unlockedVault.entries=state.unlockedVault.entries.map(en=>({category:en.category||"Other",...en}));
        state.isUnlocked=true;
        dom.authView.classList.add("hidden");dom.mainView.classList.remove("hidden");dom.btnLockTop.classList.remove("hidden");dom.btnSettings?.classList.remove("hidden");
        renderEntries(dom,state);resetIdleTimer(state);showToast(dom,"Unlocked","Vault opened successfully.","good");
      },"Unlock failed");
    }
  });

  // Generator modal wiring stays in its own file if you want next
}

export async function lockNow(dom, state, reason = "") {
  stopIdleTimer(state);
  state.lockEpoch=(state.lockEpoch||0)+1;
  state.statusGeneration=(state.statusGeneration||0)+1;
  clearAuth(dom);
  state.authContext=null;
  state.authStage=null;
  updateAuthButtons(dom,state);
  state.isUnlocked = false;
  const browserState=document.getElementById("browserState");if(browserState)browserState.textContent="Pairing required · Windows";
  state.unlockedVault = null;
  state.snapshot = null;
  state.activeEntryId = null;
  state.passShown = false;
  state.editing = false;
  for (const el of [dom.pinInput, dom.reauthPin, dom.siteEl, dom.userEl, dom.passEl, dom.notesEl, dom.entryModalUser, dom.entryModalPass, dom.entryModalNotes, dom.searchEl, dom.genOut]) { if (el) { if ("value" in el) el.value = ""; else el.textContent = ""; } }
  dom.entryModalPass.type = "password";
  dom.toggleEntryPass.textContent = "Show";
  dom.entryModalTitle.textContent = "";
  dom.entryModalSub.textContent = "";
  dom.confirmText.textContent = "";
  dom.allOut.textContent = "";
  dom.entriesList.innerHTML = "";
  closeAllModals(dom);

  // Clear sensitive stuff (best effort)
  try {
    // Main-process lock clears only clipboard content owned by USB Vault.
  } catch {}
  try {
    await window.vaultAPI.lockSession(); // only works after you add session:lock IPC + preload
  } catch {}

  state.unlockedVault = null;
  state.isUnlocked = false;
  dom.entriesList.innerHTML = "";

  closeAllModals(dom);

  dom.authView.classList.remove("hidden");
  dom.mainView.classList.add("hidden");
  dom.btnLockTop?.classList.add("hidden");
  dom.btnSettings?.classList.add("hidden");

  if (reason) showToast(dom, "Locked", reason, "warn");
}
