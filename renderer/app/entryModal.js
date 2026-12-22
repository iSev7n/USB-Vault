// renderer/app/entryModal.js
import { openModal, closeModal } from "./modals.js";
import { resetIdleTimer } from "./idle.js";
import { showToast, toastFromError } from "./toast.js";

import { getEntryById, renderEntries } from "./entries.js";

import { confirmDialog } from "./modals.js";

const MASK = "••••••••••••••••";

export function setEntryEditing(dom, state, on) {
  state.editing = on;
  document.getElementById("toggleEntryNotes").disabled=on;
  for(const id of ["entryName","entryWebsite"])document.getElementById(id).readOnly=!on;

  dom.entryModalCategory.disabled = !on;
  dom.entryModalUser.readOnly = !on;
  dom.entryModalNotes.readOnly = !on;
  dom.entryModalPass.readOnly = !on;

  dom.editEntryBtn.classList.toggle("hidden", on);
  dom.saveEntryBtn.classList.toggle("hidden", !on);
  dom.cancelEditBtn.classList.toggle("hidden", !on);
}

export async function showEntryModal(dom, state, entryId) {
  if (!state.unlockedVault) return;

  const e = getEntryById(state, entryId);
  if (!e) return;

  const epoch=state.lockEpoch||0;
  state.activeEntryId = entryId;
  state.notesShown=false;
  if(!state.isUnlocked||epoch!==(state.lockEpoch||0)||state.activeEntryId!==entryId)return;
  state.passShown = false;

  state.snapshot = { ...e };
  setEntryEditing(dom, state, false);

  document.getElementById("entryName").value=e.site||"";document.getElementById("entryWebsite").value=e.website??(/^https:\/\/[^/]+\/?$/.test(e.site)?e.site:"");
  dom.entryModalTitle.textContent = e.site || "(no site)";
  dom.entryModalSub.textContent = e.username || "";
  dom.entryModalCategory.value = e.category || "Other";
  dom.entryModalUser.value = e.username || "";
  dom.entryModalPass.type = "text";
  dom.entryModalPass.value = e.hasPassword ? MASK : "";
  dom.entryModalNotes.value = "";
  dom.entryModalNotes.placeholder = "Sensitive notes hidden";
  document.getElementById("toggleEntryNotes").textContent="Show";
  dom.toggleEntryPass.textContent = "Show";

  openModal(dom, state, dom.entryModal);
}

export function bindEntryModal(dom, state) {
  const totpSeed=document.getElementById('totpSeed');
  async function setTotp(seed){const id=state.activeEntryId,epoch=state.lockEpoch||0;try{const data=await window.vaultAPI.setTotp(id,seed);if(state.isUnlocked&&epoch===(state.lockEpoch||0)){state.unlockedVault=data;showToast(dom,'Authenticator updated','Saved in encrypted vault.','good');}}catch(err){showToast(dom,'Authenticator failed',toastFromError(err),'bad');}finally{totpSeed.value='';}}
  document.getElementById('saveTotp').onclick=()=>{if(totpSeed.value.trim()&&state.isUnlocked&&!state.editing)setTotp(totpSeed.value);};
  document.getElementById('removeTotp').onclick=async()=>{const id=state.activeEntryId,epoch=state.lockEpoch||0;if(state.editing)return;if(await confirmDialog(dom,state,{title:'Remove authenticator?',text:'Keep your account recovery options before removing this key.'})&&state.isUnlocked&&state.activeEntryId===id&&epoch===(state.lockEpoch||0))setTotp('');};
  document.getElementById('copyTotp').onclick=async()=>{try{await window.vaultAPI.copyTotp(state.activeEntryId);showToast(dom,'Copied','Current authenticator code copied.','good');}catch(err){showToast(dom,'Copy failed',toastFromError(err),'bad');}};
  dom.entryModalClose.addEventListener("click", () => closeModal(dom, dom.entryModal));

  dom.toggleEntryPass.addEventListener("click", async () => {
    const e = getEntryById(state, state.activeEntryId);
    if (!e) return;

    state.passShown = !state.passShown;

    dom.entryModalPass.type = "text";
    if (state.editing) {
      // editing: the field contains the real password
      dom.entryModalPass.type = state.passShown ? "text" : "password";
    } else {
      if(state.passShown){const epoch=state.lockEpoch||0;try{const value=await window.vaultAPI.revealEntry(e.id);if(!state.isUnlocked||epoch!==(state.lockEpoch||0)||state.activeEntryId!==e.id||!state.passShown||dom.entryModal.classList.contains("hidden"))return;dom.entryModalPass.value=value;}catch(err){state.passShown=false;showToast(dom,"Reveal failed",toastFromError(err),"bad");}}else dom.entryModalPass.value=e.hasPassword?MASK:"";
    }

    dom.toggleEntryPass.textContent = state.passShown ? "Hide" : "Show";
    resetIdleTimer(state);
  });

  dom.copyEntryUser.addEventListener("click", async () => {
    const e = getEntryById(state, state.activeEntryId);
    if (!e) return;
    try {await window.vaultAPI.copyEntry(e.id,"username");showToast(dom,"Copied","Clipboard auto-clears after 15 seconds (best effort).","good");} catch(err){showToast(dom,"Copy blocked",toastFromError(err),"bad");}
  });

  dom.copyEntryPass.addEventListener("click", async () => {
    const e = getEntryById(state, state.activeEntryId);
    if (!e) return;
    try {await window.vaultAPI.copyEntry(e.id,"password");showToast(dom,"Copied","Clipboard auto-clears after 15 seconds (best effort).","good");} catch(err){showToast(dom,"Copy blocked",toastFromError(err),"bad");}
  });

  document.getElementById("toggleEntryNotes").addEventListener("click",async()=>{
    if(state.editing)return;const id=state.activeEntryId,epoch=state.lockEpoch||0;state.notesShown=!state.notesShown;const button=document.getElementById("toggleEntryNotes");button.textContent=state.notesShown?"Hide":"Show";if(!state.notesShown){dom.entryModalNotes.value="";return;}try{const detail=await window.vaultAPI.entryDetail(id);if(state.isUnlocked&&epoch===(state.lockEpoch||0)&&state.activeEntryId===id&&state.notesShown&&!dom.entryModal.classList.contains("hidden"))dom.entryModalNotes.value=detail.notes||"";}catch(err){state.notesShown=false;button.textContent="Show";showToast(dom,"Reveal failed",toastFromError(err),"bad");}
  });
  dom.copyEntryNotes.addEventListener("click", async () => {
    const e = getEntryById(state, state.activeEntryId);
    if (!e) return;
    try {await window.vaultAPI.copyEntry(e.id,"notes");showToast(dom,"Copied","Clipboard auto-clears after 15 seconds (best effort).","good");} catch(err){showToast(dom,"Copy blocked",toastFromError(err),"bad");}
  });

  dom.editEntryBtn.addEventListener("click", async () => {
    const e = getEntryById(state, state.activeEntryId);
    if (!e) return;

    const epoch=state.lockEpoch||0;let value,detail;try{value=await window.vaultAPI.revealEntry(e.id);detail=await window.vaultAPI.entryDetail(e.id);}catch(err){showToast(dom,"Edit failed",toastFromError(err),"bad");return;}
    if(!state.isUnlocked||epoch!==(state.lockEpoch||0)||state.activeEntryId!==e.id||dom.entryModal.classList.contains("hidden"))return;
    setEntryEditing(dom, state, true);
    dom.entryModalNotes.value=detail.notes||"";

    dom.entryModalPass.type = "text";
    dom.entryModalPass.value = value;
    state.passShown = true;
    dom.toggleEntryPass.textContent = "Hide";

    showToast(dom, "Edit mode", "You can update username, password, notes, and category.", "info");
    resetIdleTimer(state);
  });

  dom.cancelEditBtn.addEventListener("click", () => {
    const e = getEntryById(state, state.activeEntryId);
    if (!e || !state.snapshot) return;

    showEntryModal(dom, state, state.activeEntryId);
    showToast(dom, "Canceled", "Changes were discarded.", "warn");
    resetIdleTimer(state);
  });

  dom.saveEntryBtn.addEventListener("click", async () => {
    const e = getEntryById(state, state.activeEntryId);
    if (!e) return;

    const nextCategory = dom.entryModalCategory.value || "Other";
    const nextUser = dom.entryModalUser.value.trim();
    const nextPass = dom.entryModalPass.value;
    const nextNotes = dom.entryModalNotes.value.trim();

    if (!e.site) {
      showToast(dom, "Cannot edit", "This entry has no site. Delete it and recreate it.", "bad");
      return;
    }

    if (!nextPass || nextPass.trim().length < 4) {
      showToast(dom, "Password required", "Password must be at least 4 characters.", "warn");
      return;
    }

    try {
      const epoch=state.lockEpoch||0;
      const data=await window.vaultAPI.changeEntry("update",e.id,{site:document.getElementById("entryName").value.trim(),website:document.getElementById("entryWebsite").value.trim(),category:nextCategory,username:nextUser,password:nextPass,notes:nextNotes});
      if(!state.isUnlocked||epoch!==(state.lockEpoch||0))return;
      state.unlockedVault=data;
      setEntryEditing(dom, state, false);
      renderEntries(dom, state);
      dom.entryModalTitle.textContent=document.getElementById("entryName").value;

      state.notesShown=false;dom.entryModalNotes.value="";document.getElementById("toggleEntryNotes").textContent="Show";
      state.passShown = false;
      dom.entryModalPass.value = MASK;
      dom.toggleEntryPass.textContent = "Show";

      showToast(dom, "Saved", "Entry updated.", "good");
      resetIdleTimer(state);
    } catch (err) {
      showToast(dom, "Save failed", toastFromError(err), "bad");
    }
  });

  dom.deleteEntryBtn.addEventListener("click", async () => {
    if (!state.unlockedVault || !state.activeEntryId) return;

    const e = getEntryById(state, state.activeEntryId);
    const label = e?.site ? e.site : "this entry";

    const ok1 = await confirmDialog(dom, state, {
      title: "Delete entry",
      text: `Delete "${label}"? This cannot be undone.`,
    });
    if (!ok1) {
      showToast(dom, "Canceled", "Delete canceled.", "info");
      return;
    }

    const ok2 = await confirmDialog(dom, state, {
      title: "Final confirmation",
      text: `Are you sure you want to permanently delete "${label}"?`,
    });
    if (!ok2) {
      showToast(dom, "Canceled", "Delete canceled.", "info");
      return;
    }

    if (!state.unlockedVault || !state.isUnlocked) return;


    try {
      const epoch=state.lockEpoch||0;const data=await window.vaultAPI.changeEntry("delete",e.id);if(!state.isUnlocked||epoch!==(state.lockEpoch||0))return;state.unlockedVault=data;
      closeModal(dom, dom.entryModal);
      renderEntries(dom, state);
      showToast(dom, "Deleted", `"${label}" removed.`, "good");
      resetIdleTimer(state);
    } catch (err) {
      showToast(dom, "Delete failed", toastFromError(err), "bad");
    }
  });
}
