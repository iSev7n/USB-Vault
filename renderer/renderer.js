// renderer/renderer.js
import { installClipboardGuard } from "./app/clipboardGuard.mjs";
import { cacheDom } from "./app/dom.js";
import { createState } from "./app/state.js";
import { applyTheme, getSavedTheme } from "./app/theme.js";
import { showToast } from "./app/toast.js";
import { closeAllModals } from "./app/modals.js";
import { refreshStatus } from "./app/status.js";
import { bindEvents, lockNow } from "./app/events.js";
import { registerIdleListeners, stopIdleTimer } from "./app/idle.js";

document.addEventListener("DOMContentLoaded", () => {
  const dom = cacheDom();
  const state = createState();

  applyTheme(getSavedTheme());
  window.vaultAPI.appVersion().then(v=>{document.getElementById("appVersion").textContent=v;}).catch(()=>{});

  // Clear legacy inline message areas (you’re using toast now)
  dom.msg && (dom.msg.textContent = "");
  dom.addMsg && (dom.addMsg.textContent = "");
  dom.entryMsg && (dom.entryMsg.textContent = "");
  dom.reauthMsg && (dom.reauthMsg.textContent = "");
  dom.genMsg && (dom.genMsg.textContent = "");

  installClipboardGuard();
  bindEvents(dom, state);

  registerIdleListeners(state);

  let refreshing = false;
  async function refresh() {
    if (refreshing || state.authBusy) return;
    refreshing = true;
    try { await refreshStatus(dom, state); } catch { if (state.isUnlocked) await lockNow(dom, state, "Status unavailable."); else { state.authStage=null; dom.passwordSetup.classList.add("hidden"); dom.usbSetup.classList.add("hidden"); dom.authTitle.textContent="Status unavailable"; dom.authHint.textContent="Reconnect your USB and try again."; } }
    finally { refreshing = false; }
  }
  void refresh();
  setInterval(refresh, 2000);
  window.vaultAPI.onLocked(reason => { void lockNow(dom, state, reason); });
  window.addEventListener("usbvault:key-removed", () => { void lockNow(dom, state, "USB removed."); });
  window.addEventListener("usbvault:idle-timeout", () => { void lockNow(dom, state, "Auto-locked after 10 minutes."); });
});
