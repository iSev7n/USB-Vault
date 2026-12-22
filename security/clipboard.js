// Main-process ownership and expiration. Windows never falls back to unprotected text.
function createClipboard(clipboard, {protectedClipboard=null, schedule=setTimeout, cancel=clearTimeout, onError=()=>{}}={}) {
  let timer=null, owned=null;
  function report() { try { onError(); } catch {} }
  function clear() {
    cancel(timer); timer=null;
    if(owned===null) return true;
    try {
      if(protectedClipboard) protectedClipboard.clear(owned);
      else if(clipboard.readText()===owned) clipboard.clear();
      owned=null;
      return true;
    } catch {
      report();
      // Retain ownership for retry; lock must still complete.
      timer=schedule(clear,1000);
      return false;
    }
  }
  function copy(text) {
    if(!clear()) throw new Error('Previous clipboard cleanup failed. Try again.');
    if(!text) return;
    if(protectedClipboard) {
      owned=protectedClipboard.newToken();
      try { protectedClipboard.write(text,owned); }
      catch { clear(); throw new Error('Protected clipboard copy failed. No insecure fallback was used.'); }
    } else {
      clipboard.writeText(text); owned=text;
    }
    timer=schedule(clear,15000);
  }
  return {copy,clear};
}
module.exports={createClipboard};
