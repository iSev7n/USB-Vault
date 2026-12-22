const {passwordStrength}=require("../renderer/app/passwordStrength.mjs");
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const {SCRYPT,deriveKey,deriveKeyAsync,readKeyfileBytes}=require('./keyDerivation');
const {encryptJson,decryptJson,decode}=require('./encryption');
const MAX=32*1024*1024;
function validate(data) {
  if(!data || typeof data!=='object' || !Array.isArray(data.entries)) throw new Error('Invalid vault data.');
  for(const e of data.entries) {
    if(!e || typeof e.id!=='string' || !e.id || ['site','username','password','notes','category','website','totpSecret'].some(k=>e[k]!==undefined && typeof e[k]!=='string')) throw new Error('Invalid entry.');
  }
  if(new Set(data.entries.map(e=>e.id)).size!==data.entries.length) throw new Error('Duplicate entry IDs.');
  return data;
}
function readEnvelope(file) {
  if(fs.statSync(file).size>MAX) throw new Error('Vault exceeds size limit.');
  const e=JSON.parse(fs.readFileSync(file,'utf8'));
  if(e.magic!=='USBVAULT'||e.version!==1||e.kdf?.name!=='scrypt'||['N','r','p'].some(k=>e.kdf[k]!==SCRYPT[k])) throw new Error('Unsupported vault format or KDF.');
  decode(e.salt_b64,16);decode(e.iv_b64,12);decode(e.tag_b64,16);decode(e.ct_b64);
  return e;
}
function atomicWrite(file,env,create=false) {
  const content=JSON.stringify(env,null,2);
  if(Buffer.byteLength(content)>MAX) throw new Error('Vault exceeds size limit.');
  fs.mkdirSync(path.dirname(file),{recursive:true,mode:0o700});
  const temp=file+'.'+crypto.randomUUID()+'.tmp';
  let fd;
  try {
    fd=fs.openSync(temp,'wx',0o600);fs.writeFileSync(fd,content);fs.fsyncSync(fd);fs.closeSync(fd);fd=undefined;
    if(create) fs.linkSync(temp,file); else fs.renameSync(temp,file);
    // Directory flush is best effort; Windows does not support this via Node.
    if(process.platform!=='win32') {let dir;try {dir=fs.openSync(path.dirname(file),'r');fs.fsyncSync(dir);}catch{}finally{if(dir!==undefined)fs.closeSync(dir);}}
  } finally {if(fd!==undefined)fs.closeSync(fd);try{fs.unlinkSync(temp);}catch{}}
}
function keyFor(pin,keyfilePath,salt) {const bytes=readKeyfileBytes(keyfilePath);try{return deriveKey({pin,keyfileBytes:bytes,salt});}finally{bytes.fill(0);}}
function validateNewPassword(pin,confirmation) {
  if(typeof pin!=='string'||pin.length<12||pin.length>1024||!pin.trim())throw new Error('Use a password of 12–1024 characters.');
  if(pin!==confirmation)throw new Error('Passwords do not match.');
  if(!passwordStrength(pin).acceptable)throw new Error('Choose a less predictable master password.');
}
function createVault(file,pin,keyfilePath,confirmation) {
  validateNewPassword(pin,confirmation);
  if(fs.existsSync(file)) throw new Error('Vault already exists.');
  const salt=crypto.randomBytes(16),key=keyFor(pin,keyfilePath,salt),now=new Date().toISOString();
  try {atomicWrite(file,{magic:'USBVAULT',version:1,kdf:{name:'scrypt',N:SCRYPT.N,r:SCRYPT.r,p:SCRYPT.p},salt_b64:salt.toString('base64'),...encryptJson(key,{createdAt:now,updatedAt:now,entries:[]})},true);}finally{key.fill(0);}
}
function unlockVault(file,pin,keyfilePath) {
  const env=readEnvelope(file),key=keyFor(pin,keyfilePath,decode(env.salt_b64,16));
  try{return {data:validate(decryptJson(key,env)),sessionKey:key};}catch{key.fill(0);throw new Error('Unlock failed: incorrect password, identity key or damaged vault.');}
}
function saveVault(file,data,key) {
  validate(data);const env=readEnvelope(file);
  validate(decryptJson(key,env)); // never overwrite an unrelated or corrupt vault
  atomicWrite(file,{...env,...encryptJson(key,{...data,updatedAt:new Date().toISOString()})});
}
async function keyForAsync(pin,keyfilePath,salt){const bytes=readKeyfileBytes(keyfilePath);try{return await deriveKeyAsync({pin,keyfileBytes:bytes,salt});}finally{bytes.fill(0);}}
async function unlockAsync(file,pin,keyfilePath){const env=readEnvelope(file),key=await keyForAsync(pin,keyfilePath,decode(env.salt_b64,16));try{return {data:validate(decryptJson(key,env)),sessionKey:key};}catch{key.fill(0);throw new Error('Unlock failed: incorrect password, identity key or damaged vault.');}}
async function prepareRotation(data,pin,confirmation,keyfilePath){validateNewPassword(pin,confirmation);const salt=crypto.randomBytes(16),key=await keyForAsync(pin,keyfilePath,salt);try{return {magic:'USBVAULT',version:1,kdf:{name:'scrypt',N:SCRYPT.N,r:SCRYPT.r,p:SCRYPT.p},salt_b64:salt.toString('base64'),...encryptJson(key,validate(data))};}finally{key.fill(0);}}
function backup(file,target,key){const env=readEnvelope(file);validate(decryptJson(key,env));atomicWrite(target,env,true);}
function restore(file,env){atomicWrite(file,env);}
module.exports={unlockAsync,prepareRotation,backup,restore,createVault,unlockVault,saveVault,readEnvelope,validate,validateNewPassword};
