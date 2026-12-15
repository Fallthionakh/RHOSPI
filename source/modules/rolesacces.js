/* ============ Après une désignation : fiche d'accès pour ouvrir le compte ============ */
const RA_SITE=()=>typeof location!=='undefined'&&/^https?:$/.test(location.protocol)&&!/claude|localhost|usercontent/.test(location.hostname)?location.origin:'https://rhospi.wommatsn.workers.dev';
const raMdp=()=>{const c='ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789',v=new Uint32Array(10);(crypto||window.crypto).getRandomValues(v);return[...v].map(x=>c[x%c.length]).join('').replace(/^(.{4})(.{3})/,'$1-$2')};
let RA=null;
function raTexte(x){return`Bonjour ${x.nom},\n\nVous êtes désigné(e) ${x.role}${x.svc?' — '+x.svc:''} dans SENHOP RH (${DB.etab}).\n\nPour ouvrir votre compte :\n• Adresse : ${x.site}\n• Identifiant : ${x.email}\n• Mot de passe : ${x.mdp||'votre mot de passe actuel'}\n\n${x.mdp?'À la première connexion, changez ce mot de passe dans Paramètres → Mon compte.':''}`}
function raOuvrir(x){x.site=RA_SITE();RA=x;const lig=(k,v,c)=>`<div class="ra-l"><span>${k}</span><b${c?' class="ra-c"':''}>${esc(v)}</b></div>`;
 modal(`Accès de ${x.nom}`,`<div class="ra"><div class="ra-t">🔑 Ouvrir son compte</div>${lig('Rôle',x.role+(x.svc?' — '+x.svc:''))}${lig('Adresse du site',x.site)}${lig('Identifiant (e-mail)',x.email||'—',1)}${lig('Mot de passe',x.mdp||(x.existant?'son mot de passe actuel (compte déjà existant)':'—'),1)}</div>
 ${x.demo?'<div class="sub" style="margin-top:8px">Version de démonstration : le compte réel est créé sur la version en ligne. Cette fiche montre ce que la personne recevra.</div>':x.mdp?'<div class="sub" style="margin-top:8px">Ce mot de passe n\'est affiché qu\'une fois. Transmettez-le maintenant ; la personne pourra le changer dans Paramètres → Mon compte.</div>':''}
 <div class="row" style="gap:8px;margin-top:14px;flex-wrap:wrap"><button class="btn g" data-act="raCopier">📋 Copier</button><button class="btn g" data-act="raMail">✉️ E-mail</button><button class="btn g" data-act="raWa">💬 WhatsApp</button><button class="btn g" data-act="raSms">📱 SMS</button><button class="btn g" data-act="raPdf">🖨️ Fiche PDF</button></div>`,
 `${CL&&x.userId&&!x.mdp?`<button class="btn g" data-act="raReinit">Générer un nouveau mot de passe</button>`:''}<button class="btn" data-act="close">Terminé</button>`)}
ACT.raCopier=async()=>{try{await navigator.clipboard.writeText(raTexte(RA));toast('Accès copiés : collez-les dans un message.','ok')}catch(e){toast('Copie impossible : sélectionnez le texte à la main.','err')}};
ACT.raMail=()=>{window.open(`mailto:${encodeURIComponent(RA.email||'')}?subject=${encodeURIComponent('Vos accès à SENHOP RH')}&body=${encodeURIComponent(raTexte(RA))}`,'_blank')};
const raTel=()=>{let t=String(RA.tel||'').replace(/\D/g,'');if(t.length===9)t='221'+t;return t};
ACT.raWa=()=>{window.open(`https://wa.me/${raTel()}?text=${encodeURIComponent(raTexte(RA))}`,'_blank')};
ACT.raSms=()=>{window.open(`sms:${raTel()?'+'+raTel():''}?body=${encodeURIComponent(raTexte(RA))}`,'_blank')};
ACT.raPdf=()=>sortirPDF(lib=>pdfOfficiel(lib,{date:today(),titre:'FICHE D\'ACCÈS',sousTitre:'à l\'application SENHOP RH — '+DB.etab,signLabel:'Le responsable des accès',signNom:who(),
 paras:[`Nom et prénom : ${RA.nom}`,`Rôle : ${RA.role}${RA.svc?' — '+RA.svc:''}`,`Adresse du site : ${RA.site}`,`Identifiant (e-mail) : ${RA.email||'—'}`,`Mot de passe : ${RA.mdp||'mot de passe actuel'}`,{t:'Document confidentiel, remis en main propre. À la première connexion, changez le mot de passe dans Paramètres → Mon compte.',gap:4}]}),`Acces_SENHOP_${RA.nom}.pdf`);
ACT.raReinit=async()=>{const m=raMdp();try{const r=await clFn('motdepasse',{user_id:RA.userId,password:m});if(!r.ok)return toast(r.error,'err')}catch(e){return toast(e.message,'err')}audit('Mot de passe réinitialisé',RA.nom);save();closeModal();raOuvrir({...RA,mdp:m,existant:false})};
/* Formulaire de désignation : mot de passe proposé automatiquement, e-mail aussi en démonstration */
ACT.rlDesigner=(f=>function(){f.apply(this,arguments);const fm=document.querySelector('#layer .form');if(!fm)return;
 if(!CL)fm.insertAdjacentHTML('beforeend','<label class="field">Adresse e-mail de connexion<input id="rl_mail" type="email" autocomplete="off"></label><label class="field">Mot de passe provisoire<input id="rl_mdp" type="text" autocomplete="new-password"></label>');
 const p=document.getElementById('rl_mdp');if(p){p.value=raMdp();p.closest('label').insertAdjacentHTML('beforeend','<button type="button" class="btn g s" style="margin-top:6px" data-act="raGen">↻ Générer un autre</button>')}})(ACT.rlDesigner);
ACT.raGen=()=>{const p=document.getElementById('rl_mdp');if(p)p.value=raMdp()};
ACT.rlOk=(f=>async function(){const g=id=>(document.getElementById(id)||{}).value||'',r=g('rl_role'),agentId=pickId('rl_ag')||'',a=agentId&&ag(agentId),email=g('rl_mail').trim().toLowerCase(),mdp=g('rl_mdp'),sid=['chef','major'].includes(r)?g('rl_svc'):'',nomS=a?nomA(a):g('rl_nom').trim();
 if(!CL){if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))return toast('L\'adresse e-mail n\'est pas valide.','err')}
 const ex=CL&&(CL.membres||[]).find(m=>(agentId&&m.agent_id===agentId)||(email&&(m.email||'').toLowerCase()===email));
 const n0=JSON.stringify(DB.audit[0]||null);await f.apply(this,arguments);if(JSON.stringify(DB.audit[0]||null)===n0)return;
 if(!CL&&email){const x=DB.roles[DB.roles.length-1];if(x){x.email=email;save()}}
 let uidN=ex&&ex.user_id;if(CL&&!ex){await clMembres();const m=(CL.membres||[]).find(z=>(z.email||'').toLowerCase()===email);uidN=m&&m.user_id}
 raOuvrir({nom:nomS,role:ROLES[r].nom,svc:sid?svc(sid).nom:'',email:email||(ex&&ex.email)||(a&&a.email)||'',mdp:ex?'':mdp,existant:!!ex,userId:uidN,tel:a&&a.tel,demo:!CL})})(ACT.rlOk);
/* Bouton 🔑 sur chaque titulaire pour retrouver ses accès */
const rlCarteRA=rlCarte;rlCarte=function(){return rlCarteRA().replace(/<button class="rlx" data-act="rlRetirer" data-k="([^"]+)" data-r="([^"]+)"/g,'<button class="rlx rlk" data-act="raVoir" data-k="$1" data-r="$2" title="Voir ses accès" aria-label="Voir ses accès">🔑</button>$&')};
ACT.raVoir=d=>{const t=d.k.slice(0,1),id=d.k.slice(2),r=d.r;let x={role:ROLES[r].nom,demo:!CL};
 if(t==='u'){const m=(CL.membres||[]).find(z=>z.user_id===id);if(!m)return;const a=m.agent_id&&ag(m.agent_id);Object.assign(x,{nom:a?nomA(a):m.nom,email:m.email,userId:id,existant:true,tel:a&&a.tel,svc:a&&['chef','major'].includes(r)?svc(a.serviceId).nom:''})}
 else if(t==='d'){const z=DB.roles.find(y=>y.id===id);if(!z)return;const a=z.agentId&&ag(z.agentId);Object.assign(x,{nom:z.nom,email:z.email||(a&&a.email)||'',tel:a&&a.tel,existant:true})}
 else{const s=svc(id),a=ag(s[r]);const m=CL&&(CL.membres||[]).find(z=>z.agent_id===a.id);Object.assign(x,{nom:nomA(a),svc:s.nom,email:(m&&m.email)||a.email||'',userId:m&&m.user_id,existant:!!m,tel:a.tel});if(CL&&!m){toast('Cette personne n\'a pas encore de compte : désignez-la avec son e-mail pour le créer.','err');return}}
 raOuvrir(x)};
if(typeof document!=='undefined'){const st=document.createElement('style');st.textContent=`.ra{border:1px solid #cfe0fb;background:linear-gradient(180deg,#f5f9ff,#fff);border-radius:14px;padding:14px 16px;display:flex;flex-direction:column;gap:8px}.ra-t{font-weight:700;color:var(--bleu-fonce)}.ra-l{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;border-top:1px dashed #dbe6f5;padding-top:7px}.ra-l span{color:var(--gris)}.ra-c{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:15px;letter-spacing:.3px;user-select:all}.rlk{color:var(--bleu)!important}`;document.head&&document.head.appendChild(st)}
