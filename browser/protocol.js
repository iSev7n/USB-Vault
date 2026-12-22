const crypto=require('node:crypto');
function origin(value){if(typeof value!=='string'||value.length>2048)return null;try{const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password||u.pathname!=='/'||u.search||u.hash||value!==u.origin&&value!==u.origin+'/')return null;return u.origin;}catch{return null;}}
function authenticate(value,token){return typeof value==='string'&&/^[a-f0-9]{64}$/.test(value)&&crypto.timingSafeEqual(Buffer.from(value,'hex'),Buffer.from(token,'hex'));}
function validate(request,token){if(!request||!authenticate(request.token,token)||request.version!==1||!['list','fill','status'].includes(request.op)||(request.op!=='status'&&!origin(request.origin)))throw Error('Invalid or unauthorized browser request.');if(request.op==='status')return {op:'status'};if(request.op==='fill'&&(typeof request.id!=='string'||!request.id||request.id.length>256))throw Error('Invalid account.');if(request.stage!==undefined&&!['both','username','password'].includes(request.stage))throw Error('Invalid form stage.');return {op:request.op,origin:origin(request.origin),id:request.id,...(request.stage!==undefined?{stage:request.stage}:{})};}
// User-facing website normalization is separate from strict wire-origin validation.
function normalizeWebsite(value){
 if(typeof value!=='string'||value.length>2048)return null;
 const raw=value.trim();if(!raw||/[\\\s]/.test(raw))return null;
 try{const u=new URL(/^[a-z][a-z0-9+.-]*:/i.test(raw)?raw:'https://'+raw);
 if(u.protocol!=='https:'||u.username||u.password||!u.hostname.includes('.')||u.hostname.endsWith('.'))return null;
 return u.origin;}catch{return null;}
}
// Directional, exact host associations; no wildcard or suffix matching.
const groups=[
 [['google.com','www.google.com','gmail.com','www.gmail.com','mail.google.com','youtube.com','www.youtube.com','accounts.google.com'],['accounts.google.com']],
 [['amazon.com','www.amazon.com'],['www.amazon.com','amazon.com']],
 [['outlook.com','www.outlook.com','hotmail.com','www.hotmail.com','outlook.live.com','live.com','login.live.com'],['login.live.com']]
];
function approvedOrigins(value){const base=normalizeWebsite(value);if(!base)return [];const result=new Set([base]);for(const [sources,targets] of groups)if(sources.some(h=>base==='https://'+h))for(const h of targets)result.add('https://'+h);return [...result];}
function matching(data,site){if(!origin(site))return [];return data.entries.filter(e=>e.password&&approvedOrigins(e.website===undefined?e.site:e.website).includes(site));}
module.exports={origin,validate,matching,normalizeWebsite,approvedOrigins};
