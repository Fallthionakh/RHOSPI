from playwright.sync_api import sync_playwright
import pathlib
html=pathlib.Path('/home/claude/pointview/index.html').resolve().as_uri()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome');ctx=b.new_context(viewport={'width':1366,'height':900});pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(html);pg.wait_for_timeout(800)
    pg.evaluate("S.popPaieVu=true;closeModal();S.profil=profils().find(x=>x.role==='superadmin');S.page='params';S.pTab='structures';render()")
    pg.click('[data-act=rlDesigner][data-r=directeur]');pg.wait_for_timeout(200)
    print('mdp proposé:',pg.eval_on_selector('#rl_mdp','e=>e.value'))
    pg.fill('#rl_nom','Cheikh Diop');pg.fill('#rl_mail','directeur.chrt@gmail.com');pg.screenshot(path='/tmp/ra0.png')
    pg.click('[data-act=rlOk]');pg.wait_for_timeout(400)
    print('fiche:',pg.locator('.ra').inner_text().replace('\n',' | '));pg.screenshot(path='/tmp/ra1.png')
    pg.click('#layer [data-act=close]');pg.wait_for_timeout(200)
    pg.locator('.rlc',has_text='Cheikh Diop').locator('.rlk').click();pg.wait_for_timeout(200);print('revoir:',pg.locator('.ra').inner_text().replace('\n',' | '))
    print('erreurs',errs);b.close()
