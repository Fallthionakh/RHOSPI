from playwright.sync_api import sync_playwright
import pathlib
html=pathlib.Path('/home/claude/pointview/index.html').resolve().as_uri()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome');pg=b.new_page(viewport={'width':1280,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(html);pg.wait_for_timeout(800)
    pg.evaluate("S.popPaieVu=true;closeModal();S.profil=profils().find(x=>x.role==='superadmin');S.page='agents';render();ACT.newAgent()");pg.wait_for_timeout(300)
    for k,v in {'#n_mat':'612456J','#n_pre':'ANTA','#n_nom':'DIAKHATE','#n_tel':'775649601','#n_pin':'1234','#n_mail':'anta.diakhate@gmail.com','#n_adr':'Cité Ballabey, Thiès','#n_unom':'Mamadou Diakhaté','#n_utel':'771234567'}.items(): pg.fill(k,v)
    pg.select_option('#n_ulien','Conjoint(e)');pg.screenshot(path='/tmp/ua1.png')
    pg.click('[data-act=agentOk]');pg.wait_for_timeout(400)
    print(pg.evaluate("JSON.stringify((({email,adresse,urgNom,urgLien,urgTel})=>({email,adresse,urgNom,urgLien,urgTel}))(DB.agents.find(a=>a.mat==='612456J')))"))
    pg.evaluate("ACT.agent({id:'612456J'})");pg.wait_for_timeout(300)
    print('fiche:', 'Mamadou Diakhaté' in pg.content());pg.locator('text=Contact d\'urgence').first.scroll_into_view_if_needed();pg.screenshot(path='/tmp/ua2.png')
    print('erreurs',errs);b.close()
