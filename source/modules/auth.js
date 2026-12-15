/* ============ Boutons Connexion / Déconnexion bien visibles (ordinateur et mobile) ============ */
const AU_SITE='https://rhospi.wommatsn.workers.dev';
const AU_ICO='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4M10 17l5-5-5-5M15 12H3"/></svg>';
const AU_OUT='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/></svg>';
function auBoutons(){const w=typeof document!=='undefined'&&document.querySelector('#side .who');if(!w||w.querySelector('.au-b'))return;
 if(CL){const b=w.querySelector('[data-act=clLogout]');if(b){b.className='au-b au-out';b.removeAttribute('style');b.innerHTML=AU_OUT+'<span>Se déconnecter</span>'}return}
 w.insertAdjacentHTML('beforeend',`<div class="au-row"><button class="au-b au-out" data-act="auDeco" title="Se déconnecter">${AU_OUT}<span>Se déconnecter</span></button><a class="au-b au-in" href="${AU_SITE}" target="_blank" rel="noopener" title="Se connecter à la version en ligne">${AU_ICO}<span>Connexion en ligne</span></a></div>`)}
const renderAU=render;render=function(){renderAU.apply(this,arguments);try{auBoutons()}catch(e){}};
if(CL){const clWhoAU=clWho;clWho=function(){clWhoAU.apply(this,arguments);try{auBoutons()}catch(e){}}}
/* Démonstration : écran de connexion avec choix du profil */
ACT.auDeco=()=>{S.deco=true;audit('Déconnexion',who());auEcran()};
function auEcran(){const P=profils();$('#layer').innerHTML=`<div class="cl-ecran"><div class="card cl-box" style="max-width:460px"><div class="row" style="gap:10px;margin-bottom:14px"><div style="width:38px;height:38px;border-radius:10px;background:var(--vert);display:grid;place-items:center"><svg width="20" height="20" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.2 4L19 7"/></svg></div><div><b style="color:var(--bleu-fonce)">SENHOP RH</b><div class="sub">${esc(DB.etab)}</div></div></div>
 <h2 style="margin-bottom:6px">Vous êtes déconnecté</h2><div class="sub" style="margin-bottom:14px">Version de démonstration : choisissez un profil pour vous reconnecter.</div>
 <div class="au-list">${P.map(p=>`<button class="au-p" data-act="auCo" data-id="${esc(p.id)}"><b>${esc(ROLES[p.role].nom)}</b>${(t=>t?`<small>${esc(t)}</small>`:'')(p.label.replace(ROLES[p.role].nom,'').replace(/^\s*—\s*/,''))}</button>`).join('')}</div>
 <a class="btn" style="margin-top:14px;display:flex;justify-content:center;gap:8px;text-decoration:none" href="${AU_SITE}" target="_blank" rel="noopener">${AU_ICO} Se connecter à la version en ligne</a></div></div>`}
ACT.auCo=d=>{const p=profils().find(x=>x.id===d.id);if(!p)return;S.deco=false;$('#layer').innerHTML='';S.profil=p;S.page=ROLES[p.role].menu[0];S.msgF='chat';S.fil=null;S.pTab=undefined;audit('Connexion',who());render();toast(`Connecté : ${p.label}.`,'ok')};
if(typeof document!=='undefined'){const st=document.createElement('style');st.textContent=`
.au-row{display:flex;flex-direction:column;gap:6px;margin-top:8px}
.au-b{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;box-sizing:border-box;border-radius:10px;padding:9px 12px;font:inherit;font-size:13.5px;font-weight:600;cursor:pointer;text-decoration:none;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.06);color:#fff;margin-top:6px}
.au-b:hover{background:rgba(255,255,255,.14)}.au-out{border-color:rgba(255,120,110,.55);color:#ffd9d5}.au-out:hover{background:rgba(220,60,50,.25);color:#fff}
.au-list{display:flex;flex-direction:column;gap:8px;max-height:52vh;overflow:auto}.au-p{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;border:1px solid var(--bord);background:#fff;border-radius:12px;padding:10px 14px;font:inherit;cursor:pointer;color:var(--encre)}.au-p:hover{border-color:var(--bleu);background:var(--bleu-pale)}.au-p small{color:var(--gris)}
@media(max-width:900px){#side .who .au-row{flex-direction:row;margin-top:0}#side .who .au-b{margin-top:0;padding:7px 9px;width:auto}#side .who .au-b span{display:none}#side .who .au-in{display:none}}`;document.head&&document.head.appendChild(st)}
