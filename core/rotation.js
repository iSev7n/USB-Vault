const fs=require('node:fs');const path=require('node:path');const crypto=require('node:crypto');const vault=require('./vault');const {fingerprint}=require('./authentication');
// Keep the old identity and encrypted recovery copy; never overwrite a destination key.
async function rotateIdentity({file,oldKey,target,pin,sessionKey,check}){
 const dest=path.join(target,'identity.key'),stage=path.join(target,'.usb-vault-'+crypto.randomUUID()+'.pending');
 if(fs.existsSync(dest))throw new Error('Destination already contains an identity key.');
 const oldId=fingerprint(oldKey),verified=await vault.unlockAsync(file,pin,oldKey);let fd;
 try{await check(oldId,target);const bytes=crypto.randomBytes(32);try{fd=fs.openSync(stage,'wx',0o600);fs.writeFileSync(fd,bytes.toString('hex'));fs.fsyncSync(fd);fs.closeSync(fd);fd=undefined;}finally{bytes.fill(0);}
 const newId=fingerprint(stage);const env=await vault.prepareRotation(verified.data,pin,pin,stage);await check(oldId,target);if(fingerprint(stage)!==newId)throw new Error('New key changed.');
 const backup=file+'.'+crypto.randomUUID()+'.pre-identity-change.enc';vault.backup(file,backup,sessionKey);
 // Publish new identity first. A crash before vault replacement leaves old vault usable.
 fs.copyFileSync(stage,dest,fs.constants.COPYFILE_EXCL);fd=fs.openSync(dest,'r+');fs.fsyncSync(fd);fs.closeSync(fd);fd=undefined;if(fingerprint(dest)!==newId)throw new Error('New identity verification failed.');
 vault.restore(file,env);return {backup};
 }finally{verified.sessionKey.fill(0);if(fd!==undefined)fs.closeSync(fd);try{fs.unlinkSync(stage);}catch{}}
}
module.exports={rotateIdentity};
