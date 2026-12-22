// renderer/app/aboutSettings.js
import { openModal, closeModal } from "./modals.js";
import { applyTheme, getSavedTheme, labelTheme } from "./theme.js";
import { showToast, toastFromError } from "./toast.js";

export function bindAboutSettings(dom, state) {
  const byId=id=>document.getElementById(id);
  let busy=false;
  function action(id,fn){byId(id).addEventListener("click",async()=>{if(busy||!state.isUnlocked)return;busy=true;try{const result=await fn();if(result?.ok)showToast(dom,"Completed","Security operation completed.","good");}catch(err){showToast(dom,"Operation failed",toastFromError(err),"bad");}finally{busy=false;for(const el of document.querySelectorAll("[data-security-secret]"))el.value="";}});}
  setInterval(async()=>{try{const s=await window.vaultAPI.browserStatus();byId('browserState').textContent=!s.paired?'Pairing required · Windows':s.lastContact?'Paired · last lookup '+new Date(s.lastContact).toLocaleTimeString():'Waiting for browser pairing';}catch{}},2000);
  const tabs=[...document.querySelectorAll('[data-settings-tab]')];
  function selectTab(id){for(const t of tabs)t.setAttribute('aria-pressed',String(t.dataset.settingsTab===id));for(const el of document.querySelectorAll('[data-settings-section]'))el.hidden=el.dataset.settingsSection!==id;for(const el of document.querySelectorAll('[data-security-secret]'))el.value='';}
  tabs.forEach(t=>t.addEventListener('click',()=>selectTab(t.dataset.settingsTab)));selectTab('0');
  action("pairQuick",async()=>{await window.vaultAPI.pairBrowser();byId('browserState').textContent='Pairing code copied · paste in USB-Extension';showToast(dom,'Pairing code copied','Paste into USB-Extension within 15 seconds.','good');});
  action("disconnectQuick",async()=>{await window.vaultAPI.disconnectBrowser();byId('browserState').textContent='Pairing required · Windows';return {ok:true};});
  window.vaultAPI.onLocked(()=>{byId('healthResult').textContent='Checks short and reused passwords locally. No breach lookup.';byId('browserState').textContent='Pairing required · Windows';});
  action("rotateIdentity",()=>window.vaultAPI.rotateIdentity(byId("identityPin").value));
  action("checkHealth",async()=>{const h=await window.vaultAPI.passwordHealth();if(state.isUnlocked)byId("healthResult").textContent=`${h.total} passwords · ${h.short} shorter than 12 characters · ${h.reused} reused entries`;});
  action("setupFirefox",async()=>{await window.vaultAPI.setupFirefox();showToast(dom,"Firefox ready","Install or reload USB-Extension in Firefox.","good");});
  action("pairBrowser",async()=>{await window.vaultAPI.pairBrowser();showToast(dom,"Pairing code copied","Paste into USB-Extension within 15 seconds.","good");});
  action("disconnectBrowser",()=>window.vaultAPI.disconnectBrowser());
  action("backupVault",()=>window.vaultAPI.backupVault());
  action("restoreVault",()=>window.vaultAPI.restoreVault(byId("restorePin").value));
  action("rotateMaster",()=>window.vaultAPI.rotatePassword(byId("currentMaster").value,byId("newMaster").value,byId("confirmMaster").value));
  dom.btnAbout?.addEventListener("click", () => openModal(dom, state, dom.aboutModal));
  dom.aboutClose?.addEventListener("click", () => closeModal(dom, dom.aboutModal));

  dom.copyAboutGithub?.addEventListener("click", async () => {
    try { await window.vaultAPI.copyPublicText("github");
    showToast(dom, "Copied", "GitHub link copied.", "info"); } catch (err) { showToast(dom,"Copy failed",toastFromError(err),"bad"); }
  });

  dom.copyAboutEmail?.addEventListener("click", async () => {
    try { await window.vaultAPI.copyPublicText("email");
    showToast(dom, "Copied", "Contact copied.", "info"); } catch (err) { showToast(dom,"Copy failed",toastFromError(err),"bad"); }
  });

  dom.btnSettings?.addEventListener("click", () => {
    if (!state.isUnlocked) return;
    const t = getSavedTheme();
    if (dom.themeSelect) dom.themeSelect.value = t;
    openModal(dom, state, dom.settingsModal);
  });

  dom.settingsClose?.addEventListener("click", () => closeModal(dom, dom.settingsModal));

  dom.themeApply?.addEventListener("click", () => {
    if (!dom.themeSelect) return;
    applyTheme(dom.themeSelect.value);
    showToast(dom, "Theme", `Applied: ${labelTheme(dom.themeSelect.value)}`, "info");
  });

  dom.themeSelect?.addEventListener("change", () => {
    if (!dom.themeSelect) return;
    applyTheme(dom.themeSelect.value);
  });
}