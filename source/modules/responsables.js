/* ============ Responsables de la structure (Directeur, SAF, AC, CG, RH…) et chargement de la liste des agents ============ */
const RP_DEF=[{t:'Directeur',role:'directeur'},{t:'Chef du Service administratif et financier (SAF)',role:'saf'},{t:'Agent comptable (AC)',role:'saf'},{t:'Contrôleur de gestion (CG)',role:'saf'},{t:'Chef du Service des ressources humaines',role:'rh'}];
const RP_COURT={directeur:'Direction',saf:'Responsable',rh:'Ressources humaines',superadmin:'Super administrateur'};
const RP_NIV={directeur:'Direction (toute la structure)',saf:'Responsable (gestion de la structure)',rh:'Ressources humaines (gestion de la structure)'};
const migrateRP=migrate;migrate=function(db){const r=migrateRP(db)||db;r.params=r.params||{};if(!Array.isArray(r.params.titresResp))r.params.titresResp=RP_DEF.map(x=>({...x}));return r};
/* Habilitations des responsables : créer les services, enregistrer les agents, affecter, définir rôles et postes */
['directeur','saf'].forEach(r=>{['agents','config','svc'].forEach(k=>{if(CAN[k]&&!CAN[k].includes(r))CAN[k].push(r)});['agents','mouvements','services','postes'].forEach(m=>{if(!ROLES[r].menu.includes(m))ROLES[r].menu.splice(Math.max(1,ROLES[r].menu.indexOf('services')),0,m)});ROLES[r].menu=[...new Set(ROLES[r].menu)]});
if(!CL_GESTION.includes('saf'))CL_GESTION.push('saf');
const rpTitres=()=>DB.params.titresResp||RP_DEF;
const rpPeutTitre=x=>x.role!=='directeur'||['superadmin','directeur'].includes(CL?CL.profil.role:S.profil.role);
function rpSvcDirection(){let s=DB.services.find(x=>/^dir/i.test(x.code||'')||/^direction/i.test(x.nom||''));if(!s){s={id:'DIR',code:'DIR',nom:'Direction',type:'administratif',pole:'Administration',theorique:0,min:0,actif:true};if(DB.services.some(x=>x.id==='DIR'))s.id='DIR'+uid().slice(0,3);DB.services.push(s)}return s}
function rpFonction(t){let f=DB.fonctions.find(x=>kNorm(x.nom)===kNorm(t));if(!f){f={id:'F'+uid(),nom:t};DB.fonctions.push(f)}return f}
const rpListe=()=>DB.agents.filter(a=>a.resp&&a.situation!=='sorti des effectifs');
function rpCarte(){const p=rlPeut(),L=rpListe();
 return`<div class="card"><div class="head" style="margin-bottom:8px"><h2>Responsables de la structure</h2><span class="sp"></span>${p?`<button class="btn" data-act="rpNouveau">+ Créer un responsable</button>`:''}</div>
 <div class="sub" style="margin-bottom:12px">Directeur, Chef SAF, Agent comptable, Contrôleur de gestion, Chef RH… Chaque responsable reçoit son compte et peut <b>créer les services</b>, <b>enregistrer les agents</b>, <b>les affecter par service</b> et <b>définir leurs rôles et postes</b>.</div>
 ${L.length?table(['Matricule','Prénom et nom','Fonction','Accès','Contact',''],L.map(a=>{const m=CL&&(CL.membres||[]).find(z=>z.agent_id===a.id),d=!CL&&DB.roles.find(z=>z.agentId===a.id);
  return`<tr><td>${esc(a.mat)}</td><td><b>${esc(nomA(a))}</b></td><td>${esc(a.resp)}</td><td>${m?`<span class="pill ${m.actif?'ok':'warn'}">${esc(RP_COURT[m.role]||ROLES[m.role].nom)}${m.actif?'':' · désactivé'}</span>`:d?`<span class="pill ok">${esc(RP_COURT[d.role]||ROLES[d.role].nom)}</span>`:'<span class="pill warn">pas de compte</span>'}</td><td>${esc([a.tel,a.email].filter(Boolean).join(' · ')||'—')}</td>
  <td class="row" style="gap:6px;flex-wrap:nowrap">${p&&(m||d)?`<button class="btn g s" data-act="raVoir" data-k="${m?'u:'+m.user_id:'d:'+d.id}" data-r="${m?m.role:d.role}" title="Voir ses accès">🔑</button>`:''}<button class="btn g s" data-act="agent" data-id="${esc(a.id)}" title="Ouvrir sa fiche">Fiche</button></td></tr>`})):'<div class="empty">Aucun responsable enregistré. Commencez par créer le Directeur.</div>'}
 <h3 style="margin:18px 0 6px">Charger la liste des agents</h3><div class="sub" style="margin-bottom:8px">Fichier Excel (ou CSV) avec une ligne par agent : matricule, prénom, nom, service, catégorie, poste, statut, contrat, téléphone… et, si besoin, le rôle dans le service (chef de service, major). Les services, catégories et postes absents sont créés automatiquement ; vous vérifiez les colonnes avant l'import.</div>
 <div class="row">${p?`<label class="btn">📥 Charger un fichier d'agents<input type="file" accept=".xlsx,.xls,.csv,.ods" hidden data-chg="ixFile" data-src="agents"></label>`:''}<button class="btn g" data-act="rpModele">Télécharger le modèle Excel</button></div></div>`}
ACT.rpNouveau=()=>{const T=rpTitres().filter(rpPeutTitre);
 modal('Créer un responsable',`<div class="form"><label class="field">Prénom<input id="rp_pre"></label><label class="field">Nom<input id="rp_nom"></label><label class="field">Matricule<input id="rp_mat"></label>
 <label class="field">Rôle / fonction<select id="rp_t" data-chg="rpT">${T.map((x,i)=>`<option value="${i}">${esc(x.t)}</option>`).join('')}<option value="__add__">+ Autre fonction…</option></select></label>
 <label class="field" id="rp_af" style="display:none">Intitulé de la fonction<input id="rp_at" placeholder="ex. Chef du service technique"></label>
 <label class="field" id="rp_an" style="display:none">Niveau d'accès<select id="rp_niv">${Object.entries(RP_NIV).filter(([k])=>rpPeutTitre({role:k})).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label>
 <label class="field">Téléphone<input id="rp_tel" inputmode="tel"></label><label class="field">Adresse e-mail de connexion<input id="rp_mail" type="email" autocomplete="off"></label>
 <label class="field">Mot de passe provisoire<input id="rp_mdp" type="text" autocomplete="new-password" value="${raMdp()}"><button type="button" class="btn g s" style="margin-top:6px" data-act="rpGen">↻ Générer un autre</button></label></div>
 <div class="sub" style="margin-top:10px">Une fiche agent est créée (service Direction) et le compte d'accès est ouvert avec ce rôle. Une personne n'appartient qu'à une seule structure.</div>`,`<button class="btn g" data-act="close">Annuler</button><button class="btn" data-act="rpOk">Créer le responsable</button>`)};
CHG.rpT=()=>{const a=val('rp_t')==='__add__';document.getElementById('rp_af').style.display=a?'':'none';document.getElementById('rp_an').style.display=a?'':'none'};
ACT.rpGen=()=>{const p=document.getElementById('rp_mdp');if(p)p.value=raMdp()};
ACT.rpOk=async()=>{const g=id=>(document.getElementById(id)||{}).value||'',pre=g('rp_pre').trim(),nom=g('rp_nom').trim(),mat=g('rp_mat').trim(),tel=g('rp_tel').trim(),email=g('rp_mail').trim().toLowerCase(),mdp=g('rp_mdp');
 if(!pre||!nom||!mat)return toast('Prénom, nom et matricule sont obligatoires.','err');
 let T;if(g('rp_t')==='__add__'){const t=g('rp_at').trim();if(!t)return toast('Indiquez l\'intitulé de la fonction.','err');T={t,role:g('rp_niv')}}else T=rpTitres().filter(rpPeutTitre)[+g('rp_t')];
 if(!T)return toast('Choisissez la fonction.','err');if(!rpPeutTitre(T))return toast('Seul le super administrateur peut créer le Directeur.','err');
 if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))return toast('L\'adresse e-mail n\'est pas valide.','err');if(CL&&!email)return toast('Indiquez l\'adresse e-mail de connexion.','err');if(CL&&mdp.length<8)return toast('Le mot de passe doit comporter au moins 8 caractères.','err');
 let a=DB.agents.find(x=>x.mat===mat);if(a&&kNorm(a.nom)!==kNorm(nom))return toast(`Le matricule ${mat} appartient déjà à ${nomA(a)}.`,'err');
 const btn=document.querySelector('#layer [data-act=rpOk]');if(btn){btn.disabled=true;btn.textContent='Création…'}
 const s=rpSvcDirection(),f=rpFonction(T.t);
 if(!a){a={id:mat,mat,prenom:pre,nom,sexe:'',tel,email,corps:'',grade:'',statut:(DB.listes.statuts||[''])[0],entree:today(),serviceId:s.id,posteId:(DB.postes.find(p=>/admin/i.test(p.nom))||DB.postes[0]).id,fonctionId:f.id,situation:'en activité',pin:String(1000+Math.floor(Math.random()*9000))};a.corps=(poste(a.posteId)||{}).corps||'';DB.agents.push(a);DB.affectations.push({id:uid(),agentId:a.id,serviceId:a.serviceId,posteId:a.posteId,fonctionId:a.fonctionId,debut:a.entree,fin:null,motif:'Nomination : '+T.t,ref:'',par:who()})}
 else{if(tel)a.tel=tel;if(email)a.email=email;a.fonctionId=f.id}
 a.resp=T.t;if(!rpTitres().some(x=>x.t===T.t))DB.params.titresResp.push({t:T.t,role:T.role});save();
 let userId,existant=false;
 if(CL){try{const r=await clFn('creer',{nom:pre+' '+nom,email,password:mdp,role:T.role,agent_id:a.id});if(!r.ok){if(btn){btn.disabled=false;btn.textContent='Créer le responsable'}return toast(r.error,'err')}userId=r.user_id;existant=!!r.existant}catch(e){if(btn){btn.disabled=false;btn.textContent='Créer le responsable'}return toast(e.message,'err')}clMembres()}
 else{DB.roles=DB.roles.filter(x=>x.agentId!==a.id);DB.roles.push({id:uid(),role:T.role,agentId:a.id,nom:nomA(a),email,titre:T.t,t:new Date().toISOString(),par:who()})}
 audit('Responsable créé',`${nomA(a)} — ${T.t} (${ROLES[T.role].nom})`);save();closeModal();render();toast(`${nomA(a)} est créé(e) : ${T.t}.`,'ok');
 raOuvrir({nom:nomA(a),role:T.t,email,mdp:existant?'':mdp,existant,userId,tel:a.tel,demo:!CL})};
ACT.rpModele=()=>txSortir('xlsx','Liste des agents',['Matricule','Prénom','Nom','Sexe','Téléphone','Adresse électronique','Service','Catégorie socio-professionnelle','Poste','Statut','Type de contrat','Date d\'entrée','Rôle dans le service'],[['610500','Awa','Ndiaye','F','771234567','awa.ndiaye@exemple.sn',(DB.services[0]||{}).nom||'Urgences',(DB.postes[0]||{}).nom||'Infirmier',(DB.fonctions[0]||{}).nom||'Agent de service','Contractuel','CDI','01/02/2024','Major']],'Modele_liste_agents');
/* Import : colonne « Rôle dans le service » (chef de service, major) */
IX_F.push(['roleSvc','Rôle dans le service (chef de service, major)',/^(role|role dans le service|responsabilite|fonction dans le service)$/]);
const ixValeurRP=ixValeur;ixValeur=function(a,k,v,cree){if(k==='roleSvc'){const s=kNorm(String(v??''));a._roleSvc=/chef/.test(s)?'chef':/major|surveillant/.test(s)?'major':'';return}return ixValeurRP.apply(this,arguments)};
ACT.ixOk=(f=>function(){const r=f.apply(this,arguments);let n=0;DB.agents.forEach(a=>{if(a._roleSvc){const s=svc(a.serviceId);if(s&&s.id){s[a._roleSvc]=a.id;n++}}if('_roleSvc'in a)delete a._roleSvc});if(n){audit('Import : rôles dans les services',n+' chef(s) ou major(s) désigné(s)');save();toast(n+' chef(s) de service ou major(s) désigné(s) d\'après le fichier.','ok')}return r})(ACT.ixOk);
/* Place la carte juste après l'identité de la structure */
const paramsRP=PAGES.params;
PAGES.params=()=>{let h=paramsRP();if(S.pTab==='structure'&&rlPeut()){const i=h.indexOf('<div class="card"><div class="head" style="margin-bottom:10px"><h2>Désignation des rôles');h=i<0?h+rpCarte():h.slice(0,i)+rpCarte()+h.slice(i)}return h};
/* Libellé des profils de démonstration avec la fonction */
const profilsRP=profils;profils=function(){return profilsRP().map(p=>{if(!String(p.id).startsWith('rl'))return p;const x=(DB.roles||[]).find(z=>'rl'+z.id===p.id);return x&&x.titre?{...p,label:x.titre+' — '+x.nom}:p})};
