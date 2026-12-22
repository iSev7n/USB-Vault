import { showToast, toastFromError } from "./toast.js";
import { resetIdleTimer } from "./idle.js";

export async function copyText(dom, state, text) {
  try {
    await window.vaultAPI.copyToClipboard(String(text ?? ""));
    resetIdleTimer(state);
    showToast(dom, "Copied", "Clipboard auto-clears after 15 seconds (best effort).", "good");
  } catch (err) {
    showToast(dom, "Copy blocked", toastFromError(err), "bad");
  }
}
