/* ============ Désignation des rôles (qui est directeur, chef RH, SAF, chef de service, major…) ============ */
const migrateRoles=migrate;migrate=function(db){const r=migrateRoles(db)||db;r.roles=r.roles||[];return r};
const RL_INFO={superadmin:['Toutes les structures','Crée les structures ; accès à tout'],directeur:['Sa structure','Paramétrage de la structure et comptes d\'accès'],rh:['Sa structure','Paramétrage de la structure et comptes d\'accès'],saf:['Les services de sa structure','Paramétrage des services'],chef:['Son service','Paramétrage de son service'],major:['Son service','Paramétrage de son service'],agent:['Son compte','Identité, photo, mot de passe']};
const RL_ORDRE=['superadmin','directeur','rh','saf','chef','major','agent'];
const rlPeut=()=>CL?CL_GESTION.includes(CL.profil.role):['superadmin','directeur','rh','saf'].includes(S.profil.role);
const rlRoles=()=>RL_ORDRE.filter(r=>r!=='superadmin'||(CL?CL.profil.role:S.profil.role)==='superadmin');
/* Titulaires : comptes en ligne, sinon désignations enregistrées + chefs et majors des services */
function rlTitulaires(r){const L=[];
 if(CL){(CL.membres||[]).filter(m=>m.role===r).forEach(m=>{const a=m.agent_id&&ag(m.agent_id);L.push({k:'u:'+m.user_id,nom:a?nomA(a):m.nom,sub:a&&['chef','major'].includes(r)?svc(a.serviceId).nom:m.email||'',actif:m.actif,moi:m.user_id===CL.sess.uid})})}
 else DB.roles.filter(x=>x.role===r).forEach(x=>{const a=x.agentId&&ag(x.agentId);L.push({k:'d:'+x.id,nom:a?nomA(a):x.nom,sub:x.email||'',actif:true})});
 if(r==='chef'||r==='major')DB.services.filter(s=>s[r]&&ag(s[r])).forEach(s=>{const n=nomA(ag(s[r]));const e=L.find(z=>z.nom===n);if(e){if(!String(e.sub).includes(s.nom))e.sub=s.nom}else L.push({k:'s:'+s.id,nom:n,sub:s.nom,actif:true,svcSeul:!CL||!(CL.membres||[]).some(m=>m.agent_id===s[r])})});
 return L}
function rlCarte(){if(CL&&CL.ready&&CL.membres===null){CL.membres=undefined;clMembres()}const p=rlPeut();
 const rows=RL_ORDRE.map(r=>{const T=rlTitulaires(r),n=T.length;const chips=r==='agent'?`<span class="sub">${CL?n+' compte(s) agent':'Tous les agents ayant un compte'}</span>`:n?T.map(t=>`<span class="rlc${t.actif?'':' off'}"><b>${esc(t.nom)}</b>${t.sub?`<small>${esc(t.sub)}</small>`:''}${p&&!t.moi&&(r!=='superadmin'||(CL?CL.profil.role:S.profil.role)==='superadmin')?`<button class="rlx" data-act="rlRetirer" data-k="${esc(t.k)}" data-r="${r}" title="Retirer ce rôle" aria-label="Retirer le rôle de ${esc(t.nom)}">✕</button>`:''}</span>`).join(''):'<span class="pill warn">non désigné</span>';
  return`<tr><td><b>${ROLES[r].nom}</b></td><td>${RL_INFO[r][0]}</td><td>${RL_INFO[r][1]}</td><td><div class="rlw">${chips}</div></td><td>${p&&rlRoles().includes(r)?`<button class="btn g s" data-act="rlDesigner" data-r="${r}">${r==='agent'?'Créer un accès':'Désigner'}</button>`:'—'}</td></tr>`});
 return`<div class="card"><div class="head" style="margin-bottom:10px"><h2>Désignation des rôles</h2><span class="sp"></span>${p?'<button class="btn s" data-act="rlDesigner">+ Désigner une personne</button>':''}</div>
 <div class="sub" style="margin-bottom:10px">Le rôle décide de ce que la personne voit et peut faire. Le chef de service et le major sont rattachés à un service précis. Chaque personne n'appartient qu'à une seule structure ; seul le super administrateur a accès à toutes.</div>
 ${CL&&CL.membres===undefined?'<p class="sub">Chargement…</p>':table(['Rôle','Accès','Paramètres','Titulaire(s)','Action'],rows)}</div>`}
ACT.rlDesigner=d=>{const r=d.r||'directeur',R=rlRoles();
 modal('Désigner une personne',`<div class="form"><label class="field">Rôle<select id="rl_role" data-chg="rlRole">${opt(R,r,x=>[x,ROLES[x].nom])}</select></label>
 <label class="field">Agent${agPick('rl_ag',DB.agents.filter(a=>a.situation!=='sorti des effectifs'),'','data-chg="rlAg"')}</label>
 <label class="field" id="rl_svcf">Service<select id="rl_svc">${opt(DB.services.filter(s=>s.actif!==false),'',s=>[s.id,s.nom])}</select></label>
 <label class="field" id="rl_nomf">Nom et prénom (si la personne n'est pas un agent)<input id="rl_nom"></label>
 ${CL?`<label class="field">Adresse e-mail de connexion<input id="rl_mail" type="email" autocomplete="off"></label><label class="field">Mot de passe (8 caractères min., si nouveau compte)<input id="rl_mdp" type="text" autocomplete="new-password"></label>`:''}</div>
 <div class="sub" id="rl_info" style="margin-top:10px"></div>`,`<button class="btn g" data-act="close">Annuler</button><button class="btn" data-act="rlOk">Désigner</button>`);CHG.rlRole()};
CHG.rlRole=()=>{const r=val('rl_role'),s=document.getElementById('rl_svcf'),n=document.getElementById('rl_nomf'),i=document.getElementById('rl_info');if(!s)return;
 s.style.display=['chef','major'].includes(r)?'':'none';n.style.display=CL_AVEC_AGENT.includes(r)?'none':'';
 i.textContent=r==='chef'?'Le chef de service voit et paramètre uniquement son service ; il est aussi inscrit comme responsable du service.':r==='major'?'Le major gère le pointage, le planning et les absences de son service.':r==='agent'?'L\'agent ne voit que son compte : fiche, bulletins, pointages, demandes et messages.':`Le ${ROLES[r].nom.toLowerCase()} : ${RL_INFO[r][1].toLowerCase()} — accès : ${RL_INFO[r][0].toLowerCase()}.`;CHG.rlAg()};
CHG.rlAg=()=>{const a=ag(pickId('rl_ag'));if(!a)return;const s=document.getElementById('rl_svc');if(s&&!s.dataset.touche)s.value=a.serviceId;const m=document.getElementById('rl_mail');if(m&&!m.value&&a.email)m.value=a.email;const n=document.getElementById('rl_nom');if(n&&!n.value)n.value=nomA(a)};
ACT.rlOk=async()=>{const r=val('rl_role'),agentId=pickId('rl_ag')||'',a=agentId&&ag(agentId),sid=['chef','major'].includes(r)?val('rl_svc'):'',nom=(a?nomA(a):val('rl_nom').trim());
 if(CL_AVEC_AGENT.includes(r)&&!a)return toast('Choisissez l\'agent à désigner.','err');if(!nom)return toast('Indiquez le nom de la personne.','err');if(['chef','major'].includes(r)&&!sid)return toast('Choisissez le service.','err');
 if(CL){const email=val('rl_mail').trim().toLowerCase(),ex=(CL.membres||[]).find(m=>(agentId&&m.agent_id===agentId)||(email&&(m.email||'').toLowerCase()===email));
  try{let res;if(ex){if(ex.user_id===CL.sess.uid)return toast('Vous ne pouvez pas changer votre propre rôle.','err');res=await clFn('modifier',{user_id:ex.user_id,nom,role:r,agent_id:agentId||ex.agent_id||null,actif:true})}
   else{if(!email)return toast('Indiquez l\'adresse e-mail de connexion.','err');if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))return toast('L\'adresse e-mail n\'est pas valide.','err');res=await clFn('creer',{nom,email,password:val('rl_mdp'),role:r,agent_id:agentId||null})}
   if(!res.ok)return toast(res.error,'err')}catch(e){return toast(e.message,'err')}}
 else{DB.roles=DB.roles.filter(x=>!(agentId&&x.agentId===agentId));DB.roles.push({id:uid(),role:r,agentId,nom,t:new Date().toISOString(),par:who()})}
 if(sid){const s=svc(sid);s[r]=agentId;const o=r==='chef'?'major':'chef';if(s[o]===agentId)s[o]=''}
 audit('Rôle désigné',`${nom} — ${ROLES[r].nom}${sid?' — '+svc(sid).nom:''}`);save();closeModal();toast(`${nom} est désigné(e) ${ROLES[r].nom}${sid?' — '+svc(sid).nom:''}.`,'ok');if(CL)clMembres();render()};
ACT.rlRetirer=async d=>{const[t,id]=[d.k.slice(0,1),d.k.slice(2)],r=d.r;
 if(!await new Promise(ok=>{modal('Retirer ce rôle',`<p>La personne perd le rôle « ${ROLES[r].nom} ». ${CL?'Si elle est reliée à une fiche agent, elle garde un accès agent ; sinon son accès est désactivé.':''}</p>`,`<button class="btn g" data-act="close">Annuler</button><button class="btn r" data-act="rlRetOk">Retirer</button>`);ACT.rlRetOk=()=>{closeModal();ok(true)};const c=ACT.close;ACT.close=()=>{ACT.close=c;c();ok(false)}}))return;
 const libere=agentId=>{if(agentId)DB.services.forEach(s=>{if(s[r]===agentId&&['chef','major'].includes(r))s[r]=''})};
 if(t==='s'){const s=svc(id);s[r]='';audit('Rôle retiré',`${ROLES[r].nom} — ${s.nom}`)}
 else if(t==='d'){const x=DB.roles.find(z=>z.id===id);DB.roles=DB.roles.filter(z=>z.id!==id);if(x){libere(x.agentId);audit('Rôle retiré',`${x.nom} — ${ROLES[r].nom}`)}}
 else{const m=(CL.membres||[]).find(z=>z.user_id===id);if(!m)return;try{const res=await clFn('modifier',m.agent_id?{user_id:id,role:'agent',agent_id:m.agent_id}:{user_id:id,actif:false});if(!res.ok)return toast(res.error,'err')}catch(e){return toast(e.message,'err')}libere(m.agent_id);audit('Rôle retiré',`${m.nom} — ${ROLES[r].nom}`);clMembres()}
 save();toast('Rôle retiré.','ok');render()};
/* Profils de démonstration : les personnes désignées apparaissent dans le sélecteur */
if(!CL){const profilsRL=profils;profils=function(){const l=profilsRL();(DB.roles||[]).forEach(x=>{if(x.role==='agent'&&!x.agentId)return;if(!l.some(p=>p.role===x.role&&p.agentId&&p.agentId===x.agentId))l.push({id:'rl'+x.id,role:x.role,agentId:x.agentId||undefined,nom:x.agentId?undefined:x.nom,label:ROLES[x.role].nom+' — '+x.nom})});return l}}
/* La carte remplace le tableau fixe des Structures et s'ajoute à « Ma structure » */
const paramsRL=PAGES.params;
PAGES.params=()=>{let h=paramsRL();if(S.pTab==='structures')h=h.replace(/<div class="card"><h2>Rôles et périmètres<\/h2>[\s\S]*$/,rlCarte());else if(S.pTab==='structure'&&rlPeut()){const i=h.indexOf('<div class="card"><div class="head" style="margin-bottom:12px"><h2>Règles de calcul');h=i<0?h+rlCarte():h.slice(0,i)+rlCarte()+h.slice(i)}return h};
if(typeof document!=='undefined'){const st=document.createElement('style');st.textContent=`.rlw{display:flex;flex-wrap:wrap;gap:6px}.rlc{display:inline-flex;align-items:center;gap:6px;background:var(--bleu-pale);border:1px solid #cfe0fb;border-radius:999px;padding:4px 6px 4px 11px;font-size:13px}.rlc small{color:var(--gris)}.rlc.off{opacity:.55}.rlx{border:0;background:#fff;border-radius:50%;width:22px;height:22px;cursor:pointer;color:var(--crit);font-size:11px;line-height:1}.rlx:hover{background:var(--crit-pale)}`;document.head&&document.head.appendChild(st)}
