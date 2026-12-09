/* V54.8 : interface compatible google.script.run, sans iframe. */
(()=>{'use strict';if(window.google?.script?.run)return;
const methods=Object.freeze({"authentifierAssocieV14G": 2, "obtenirDonneesPortailV14G": 1, "deconnecterPortailV14G": 1, "ecamFinincAnnivCartesSessionV54": 1, "obtenirActivitesCefPortail": 0, "enregistrerPreuvePaiementEcamV1": 2, "genererRelevePortailV14G": 2, "telechargerPreuvePaiementEcamV1": 2, "ecamFinincCartesCirconstanceSessionV5420": 1, "ecamHealthV548": 0, "ecamTouchV548": 1});let token='',lastTouch=0;
async function request(method,args){
  const res=await fetch('/.netlify/functions/ecam-api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({method,args}),cache:'no-store',credentials:'same-origin'});
  let data;try{data=await res.json();}catch(_){throw new Error('API Netlify indisponible. Vérifiez le déploiement.');}
  if(!res.ok||!data.ok)throw new Error(data.error||'Service indisponible.');return data.value;
}
function runner(success=()=>{},failure=()=>{}){
 const r={withSuccessHandler:f=>runner(typeof f==='function'?f:()=>{},failure),withFailureHandler:f=>runner(success,typeof f==='function'?f:()=>{})};
 for(const method of Object.keys(methods))r[method]=(...args)=>{
  if(args.length!==methods[method]){failure(new Error('Appel non autorisé.'));return;}
  if(method==='deconnecterPortailV14G'){token='';lastTouch=0;}
  request(method,args).then(value=>{if(method==='authentifierAssocieV14G'){token=value?.sessionToken||'';lastTouch=Date.now();}success(value);},failure);
 };
 return Object.freeze(r);
}
window.google=window.google||{};window.google.script=window.google.script||{};window.google.script.run=runner();
function activity(e){if(!e.isTrusted||document.hidden||!token||Date.now()-lastTouch<15000)return;lastTouch=Date.now();const t=token;request('ecamTouchV548',[t]).catch(()=>{});}
// En phase de propagation (après le contrôle local d'expiration dans le document).
['pointerdown','keydown','touchstart','wheel','input','click'].forEach(e=>window.addEventListener(e,activity,{passive:true}));
})();
