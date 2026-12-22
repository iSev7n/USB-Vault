// Native copy/cut is disabled throughout the UI; dedicated copy buttons use the
// main-process clipboard timer. Paste remains available for generated passwords.
export function installClipboardGuard(root = document) {
  const cancel = event => event.preventDefault();
  for (const name of ['copy','cut','dragstart','contextmenu']) root.addEventListener(name,cancel,true);
  root.addEventListener('keydown',event=>{
    const key=event.key.toLowerCase();
    if (((event.ctrlKey||event.metaKey)&&['c','x','insert'].includes(key)) || (event.shiftKey&&key==='delete')) event.preventDefault();
  },true);
}
