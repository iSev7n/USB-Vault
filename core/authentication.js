const fs=require('node:fs');const path=require('node:path');const crypto=require('node:crypto');const {readKeyfileBytes}=require('./keyDerivation');
function fingerprint(file){const b=readKeyfileBytes(file);try{return crypto.createHash('sha256').update(b).digest('hex');}finally{b.fill(0);}}
function chooseMount(mounts){const keys=[];for(const mount of mounts){const file=path.join(mount,'identity.key');try{fingerprint(file);keys.push(file);}catch(e){if(e.code!=='ENOENT')throw new Error('Unreadable or invalid USB identity key.');}}
  if(keys.length>1)throw new Error('Multiple identity keys detected. Leave only the intended USB connected.');
  return {mounts:[...mounts],usbPresent:mounts.length>0,usbMountPath:keys.length?path.dirname(keys[0]):mounts.length===1?mounts[0]:null,keyPresent:keys.length===1,keyfilePath:keys[0]||null,ambiguous:!keys.length&&mounts.length>1};}
function createIdentityKey(mount){const file=path.join(mount,'identity.key');const b=crypto.randomBytes(32);try{fs.writeFileSync(file,b.toString('hex'),{flag:'wx',mode:0o600});}finally{b.fill(0);}return file;}
function selectCreationMount(status,mount){
  if(status.keyPresent||!status.mounts.includes(mount))throw new Error('Select a currently connected USB drive without an identity key.');
  return mount;
}
module.exports={fingerprint,chooseMount,createIdentityKey,selectCreationMount};
