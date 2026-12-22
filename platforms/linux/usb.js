const {execFile}=require('node:child_process');const {promisify}=require('node:util');const run=promisify(execFile);
function parseMounts(raw){const out=[];function visit(d,usb=false){usb=usb||d.tran==='usb';if(usb)for(const m of d.mountpoints||[])if(typeof m==='string'&&/^\/(media|run\/media|mnt)\//.test(m))out.push(m);for(const c of d.children||[])visit(c,usb);}for(const d of JSON.parse(raw).blockdevices||[])visit(d);return [...new Set(out)];}
async function listUsbMounts(){const {stdout}=await run('lsblk',['-J','-o','TRAN,MOUNTPOINTS'],{timeout:6000,maxBuffer:1024*1024});return parseMounts(stdout);}
module.exports={listUsbMounts,parseMounts};
