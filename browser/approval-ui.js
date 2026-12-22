'use strict';document.getElementById('deny').onclick=()=>window.approvalDecision.deny();document.getElementById('approve').onclick=()=>window.approvalDecision.approve();

setInterval(()=>{const el=document.getElementById("countdown");const end=Number(el.dataset.deadline);if(end){const left=Math.max(0,Math.ceil((end-Date.now())/1000));el.textContent=`${left} seconds remaining`;if(!left)document.getElementById("approve").disabled=true;}},200);
