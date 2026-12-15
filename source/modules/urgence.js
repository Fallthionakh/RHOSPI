/* ============ Fiche agent : e-mail, adresse et contact d'urgence ============ */
const URG_LIENS=['Conjoint(e)','Père','Mère','Fils','Fille','Frère','Sœur','Oncle','Tante','Ami(e)','Autre'];
const mailOk=v=>!v||/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
ACT.newAgent=(f=>function(){f.apply(this,arguments);const pin=document.getElementById('n_pin');if(!pin)return;const lab=pin.closest('label');
 lab.insertAdjacentHTML('beforebegin',`<label class="field">Adresse électronique<input id="n_mail" type="email" inputmode="email" placeholder="exemple@gmail.com"></label><label class="field">Adresse de résidence<input id="n_adr" placeholder="Quartier, ville"></label>`);
 lab.insertAdjacentHTML('afterend',`<div class="field" style="grid-column:1/-1;margin-top:4px"><b>Personne à contacter en cas d'urgence</b></div><label class="field">Prénom et nom<input id="n_unom"></label><label class="field">Lien avec l'agent<select id="n_ulien"><option value="">—</option>${URG_LIENS.map(x=>`<option>${x}</option>`).join('')}</select></label><label class="field">Téléphone<input id="n_utel" inputmode="tel"></label>`)})(ACT.newAgent);
ACT.agentOk=(f=>function(){const g=id=>{const e=document.getElementById(id);return e?e.value.trim():''},x={email:g('n_mail'),adresse:g('n_adr'),urgNom:g('n_unom'),urgLien:g('n_ulien'),urgTel:g('n_utel')},mat=g('n_mat');
 if(!mailOk(x.email))return toast('L\'adresse électronique n\'est pas valide.','err');const n0=DB.agents.length;f.apply(this,arguments);
 if(DB.agents.length>n0){const a=DB.agents.find(z=>z.mat===mat);if(a){Object.keys(x).forEach(k=>{if(x[k])a[k]=x[k]});save();render()}}})(ACT.agentOk);
const agFURG=EDIT.agent.f,agCURG=EDIT.agent.check;
EDIT.agent.f=x=>{const f=agFURG(x),i=f.findIndex(z=>z[0]==='adresse');f.splice(i<0?f.length:i+1,0,['urgNom','Contact d\'urgence : prénom et nom','text'],['urgLien','Contact d\'urgence : lien avec l\'agent','select',[['','—'],...URG_LIENS.map(z=>[z,z])]],['urgTel','Contact d\'urgence : téléphone','text']);return f};
EDIT.agent.check=v=>mailOk((v.email||'').trim())?agCURG(v):'L\'adresse électronique n\'est pas valide.';
IX_F.push(['adresse','Adresse de résidence',/^(adresse|adresse de residence|domicile|residence)$/],['urgNom','Contact d\'urgence (nom)',/^(contact d urgence|personne a contacter|personne a prevenir|contact urgence|nom contact d urgence)$/],['urgTel','Contact d\'urgence (téléphone)',/^(telephone d urgence|tel urgence|telephone contact d urgence|tel contact d urgence|numero d urgence)$/],['urgLien','Contact d\'urgence (lien)',/^(lien|lien de parente|lien avec l agent)$/]);
IX_AG.push(['email','Adresse électronique',a=>a.email||''],['adresse','Adresse de résidence',a=>a.adresse||''],['urg','Contact d\'urgence',a=>[a.urgNom,a.urgLien,a.urgTel].filter(Boolean).join(' · ')]);
Object.assign(SV_CH,{adresse:'Adresse de résidence',urgNom:'Contact d\'urgence',urgLien:'Lien du contact d\'urgence',urgTel:'Téléphone du contact d\'urgence'});
