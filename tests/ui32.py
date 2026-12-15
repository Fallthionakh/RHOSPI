from playwright.sync_api import sync_playwright
import pathlib
html=pathlib.Path('/home/claude/pointview/index.html').resolve().as_uri()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome');pg=b.new_page(viewport={'width':1280,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(html);pg.wait_for_timeout(800)
    for r in ['superadmin','directeur','rh','saf','chef','major','agent']:
        out=pg.evaluate(f"(()=>{{S.popPaieVu=true;closeModal();S.pTab=undefined;S.pSvc=undefined;S.profil=profils().find(x=>x.role==='{r}');S.page='params';render();const tabs=[...document.querySelectorAll('[data-act=prTab]')].map(e=>e.textContent);const res={{}};(tabs.length?[...document.querySelectorAll('[data-act=prTab]')].map(e=>e.dataset.t):[S.pTab]).forEach(t=>{{S.pTab=t;render();res[t]=[...document.querySelectorAll('#main .card h2')].map(e=>e.textContent.trim().slice(0,28)).join(' | ')+' || svc:'+[...document.querySelectorAll('#psvc option')].length}});return [tabs,res]}})()")
        print('##',r,out[0]);[print('   ',k,':',v) for k,v in out[1].items()]
    pg.evaluate("S.profil=profils().find(x=>x.role==='agent');S.pTab='compte';render()")
    pg.fill('#mc_adresse','Médina Fall, Thiès');pg.fill('#mc_urgNom','Awa Ndiaye');pg.click('[data-act=monProfilOk]');pg.wait_for_timeout(300)
    print(pg.evaluate("(a=>[a.adresse,a.urgNom])(ag(S.profil.agentId))"));pg.screenshot(path='/tmp/pr_agent.png')
    pg.evaluate("S.profil=profils().find(x=>x.role==='directeur');S.pTab='structure';render()");pg.screenshot(path='/tmp/pr_dir.png')
    pg.evaluate("S.profil=profils().find(x=>x.role==='superadmin');S.pTab='structures';render()");pg.screenshot(path='/tmp/pr_sa.png')
    pg.set_viewport_size({'width':390,'height':844});pg.evaluate("S.profil=profils().find(x=>x.role==='chef');S.pTab=undefined;render()");pg.screenshot(path='/tmp/pr_chef.png')
    print('erreurs',errs);b.close()
