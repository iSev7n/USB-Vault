const crypto = require('node:crypto');
function encryptJson(key, data) {
  const iv=crypto.randomBytes(12), cipher=crypto.createCipheriv('aes-256-gcm',key,iv);
  const pt=Buffer.from(JSON.stringify(data),'utf8');
  try { const ct=Buffer.concat([cipher.update(pt),cipher.final()]); return {iv_b64:iv.toString('base64'),ct_b64:ct.toString('base64'),tag_b64:cipher.getAuthTag().toString('base64')}; } finally {pt.fill(0);}
}
function decode(value,length) {
  if(typeof value!=='string') throw new Error('Invalid vault encoding.');
  const b=Buffer.from(value,'base64');
  if(b.toString('base64')!==value || (length!==undefined && b.length!==length)) throw new Error('Invalid vault encoding.');
  return b;
}
function decryptJson(key,env) {
  const decipher=crypto.createDecipheriv('aes-256-gcm',key,decode(env.iv_b64,12));
  decipher.setAuthTag(decode(env.tag_b64,16));
  const first=decipher.update(decode(env.ct_b64));
  let last,pt;
  try {last=decipher.final();pt=Buffer.concat([first,last]);return JSON.parse(pt.toString('utf8'));}
  finally {first.fill(0);last?.fill(0);pt?.fill(0);}
}
module.exports={encryptJson,decryptJson,decode};
