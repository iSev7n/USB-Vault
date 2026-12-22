function health(data){const counts=new Map();let weak=0,total=0;for(const e of data.entries){if(!e.password)continue;total++;if(e.password.length<12)weak++;counts.set(e.password,(counts.get(e.password)||0)+1);}return {total,short:weak,reused:[...counts.values()].filter(n=>n>1).reduce((a,b)=>a+b,0)};}
module.exports={health};
