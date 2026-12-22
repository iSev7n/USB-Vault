const crypto = require('node:crypto');
const fs = require('node:fs');
const SCRYPT = Object.freeze({name:'scrypt', N:131072, r:8, p:1, maxmem:512*1024*1024});
function requirePin(pin) {
  if (typeof pin !== 'string' || pin.length < 10 || pin.length > 1024) throw new Error('Use a password of 10–1024 characters (a long passphrase is recommended).');
  return pin;
}
function readKeyfileBytes(file) {
  const stat = fs.lstatSync(file);
  if (!stat.isFile() || stat.size < 32 || stat.size > 4096) throw new Error('Invalid identity.key.');
  return fs.readFileSync(file);
}
function deriveKey({pin,keyfileBytes,salt}) {
  const input = Buffer.concat([Buffer.from(requirePin(pin),'utf8'),Buffer.from([0]),keyfileBytes]);
  try { return crypto.scryptSync(input,salt,32,SCRYPT); } finally { input.fill(0); }
}
async function deriveKeyAsync({pin,keyfileBytes,salt}) {
 const input=Buffer.concat([Buffer.from(requirePin(pin),"utf8"),Buffer.from([0]),keyfileBytes]);
 try{return await new Promise((resolve,reject)=>crypto.scrypt(input,salt,32,SCRYPT,(err,key)=>err?reject(err):resolve(key)));}finally{input.fill(0);}
}
module.exports={deriveKeyAsync,SCRYPT,requirePin,readKeyfileBytes,deriveKey};
