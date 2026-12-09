const crypto = require('node:crypto');
const URL_GAS = 'https://script.google.com/macros/s/AKfycbw-uPm7S2QY4BMBcHLKzfo6YGVyuUahFoamt6JGtYT--tshiAh2dt_mhCVtPlW5Fvn1Ng/exec';
const METHODS = Object.freeze({"authentifierAssocieV14G": 2, "obtenirDonneesPortailV14G": 1, "deconnecterPortailV14G": 1, "ecamFinincAnnivCartesSessionV54": 1, "obtenirActivitesCefPortail": 0, "enregistrerPreuvePaiementEcamV1": 2, "genererRelevePortailV14G": 2, "telechargerPreuvePaiementEcamV1": 2, "ecamFinincCartesCirconstanceSessionV5420": 1, "ecamHealthV548": 0, "ecamTouchV548": 1});
const LIMIT=4200000;
const reply=(statusCode,data)=>({statusCode,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'},body:JSON.stringify(data)});
exports.handler=async(event)=>{
  const reject=(status,error)=>reply(status,{ok:false,error});
  if(event.httpMethod!=='POST')return reject(405,'Méthode non autorisée.');
  const h=event.headers||{}, content=String(h['content-type']||'');
  if(!content.startsWith('application/json')||h['sec-fetch-site']==='cross-site')return reject(403,'Requête non autorisée.');
  const secret=process.env.ECAM_API_SECRET;
  if(!/^[a-f0-9]{64}$/.test(secret||''))return reject(503,'API Netlify non configurée (clé serveur absente).');
  let req;
  try{const raw=event.isBase64Encoded?Buffer.from(event.body||'','base64').toString('utf8'):event.body||'';if(Buffer.byteLength(raw)>LIMIT)return reject(413,'Document trop volumineux.');req=JSON.parse(raw);}catch(_){return reject(400,'Requête invalide.');}
  if(!req||typeof req.method!=='string'||!Object.hasOwn(METHODS,req.method)||!Array.isArray(req.args)||req.args.length!==METHODS[req.method])return reject(400,'Appel non autorisé.');
  const payload=JSON.stringify({method:req.method,args:req.args}),ts=String(Date.now()),nonce=crypto.randomBytes(24).toString('hex');
  const sig=crypto.createHmac('sha256',secret).update(ts+'\n'+nonce+'\n'+payload).digest('hex');
  try{
    let r=await fetch(URL_GAS,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({payload,ts,nonce,sig}),redirect:'manual',signal:AbortSignal.timeout(26000)});
    if([301,302,303].includes(r.status)){
      const target=new URL(r.headers.get('location')||'',URL_GAS);
      if(target.origin!=='https://script.googleusercontent.com')return reject(502,'Apps Script inaccessible sans connexion Google. Vérifiez le déploiement.');
      r=await fetch(target,{redirect:'error',signal:AbortSignal.timeout(26000)});
    }
    if(!r.ok||!String(r.headers.get('content-type')||'').includes('application/json'))return reject(502,'Apps Script ne renvoie pas de JSON. Vérifiez le déploiement et la fonction doPost.');
    const data=await r.json();if(!data||typeof data.ok!=='boolean')return reject(502,'Réponse serveur invalide.');
    if(Buffer.byteLength(JSON.stringify(data))>4500000)return reject(413,'Document trop volumineux. Utilisez le portail Apps Script habituel.');
    return reply(200,data);
  }catch(_){return reject(502,'Réponse Apps Script non confirmée. Consultez votre compte avant de répéter une opération.');}
};
