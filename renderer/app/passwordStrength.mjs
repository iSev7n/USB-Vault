// Offline, deliberately conservative heuristic; not an entropy estimate.
export function passwordStrength(value) {
  const p = typeof value === 'string' ? value : '';
  if (!p) return {level:0, label:'Not entered', acceptable:false};
  const s=p.toLowerCase().trim();
  const compact=s.replace(/[^a-z0-9]/g,'');
  const repeated = /^(.{1,12})\1+$/su.test(s) || /^(.)\1+$/su.test(s);
  const common = /^(?:password|passw0rd|qwerty|letmein|welcome|admin|iloveyou|changeme|usbvault)(?:[\d\W]*)$/i.test(s);
  const sequential = compact.length>=4 && ['012345678901234567890123456789','987654321098765432109876543210','abcdefghijklmnopqrstuvwxyz','zyxwvutsrqponmlkjihgfedcba','qwertyuiopasdfghjklzxcvbnm'].some(seq=>seq.includes(compact));
  const weak = /^\d+$/.test(s) || repeated || common || sequential || new Set(s).size<4;
  if (p.length<12 || !s) return {level:1,label:'Too short — 12 minimum',acceptable:false};
  if (weak) return {level:1,label:'Weak — avoid predictable patterns',acceptable:false};
  if (p.length>1024) return {level:1,label:'Too long — 1024 maximum',acceptable:false};
  return {level:p.length>=24?4:p.length>=16?3:2,label:p.length>=24?'Long passphrase':p.length>=16?'Good length':'Minimum length met',acceptable:true};
}
