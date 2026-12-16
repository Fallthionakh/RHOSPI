from playwright.sync_api import sync_playwright
import pathlib
html=pathlib.Path('/home/claude/pointview/index.html').resolve().as_uri()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome');pg=b.new_page(viewport={'width':1366,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(html);pg.wait_for_timeout(800)
    pg.evaluate("S.popPaieVu=true;closeModal();S.profil=profils().find(x=>x.role==='superadmin');S.page='params';S.pTab='structure';render()")
    print('carte:',pg.locator('h2',has_text='Responsables de la structure').count())
    pg.click('[data-act=rpNouveau]');pg.fill('#rp_pre','Ousmane');pg.fill('#rp_nom','DIOUF');pg.fill('#rp_mat','500001');pg.fill('#rp_tel','770009089');pg.fill('#rp_mail','dir.chtest@gmail.com')
    pg.screenshot(path='/tmp/rp1.png');pg.click('[data-act=rpOk]');pg.wait_for_timeout(400)
    print('fiche accès:',pg.locator('.ra').inner_text().replace('\n',' | '));pg.click('#layer [data-act=close]')
    pg.click('[data-act=rpNouveau]');pg.fill('#rp_pre','Aminata');pg.fill('#rp_nom','FALL');pg.fill('#rp_mat','500002');pg.select_option('#rp_t','2');pg.fill('#rp_mail','ac.chtest@gmail.com');pg.click('[data-act=rpOk]');pg.wait_for_timeout(300);pg.click('#layer [data-act=close]')
    pg.click('[data-act=rpNouveau]');pg.fill('#rp_pre','Ibou');pg.fill('#rp_nom','SY');pg.fill('#rp_mat','500003');pg.select_option('#rp_t','__add__');pg.fill('#rp_at','Chef du service technique');pg.select_option('#rp_niv','saf');pg.click('[data-act=rpOk]');pg.wait_for_timeout(300);pg.click('#layer [data-act=close]')
    pg.locator('h2',has_text='Responsables de la structure').scroll_into_view_if_needed();pg.wait_for_timeout(200)
    pg.locator('.card',has=pg.locator('h2',has_text='Responsables de la structure')).screenshot(path='/tmp/rp2.png')
    print('direction:',pg.evaluate("svc(ag('500001').serviceId).nom"),'| profils:',pg.evaluate("profils().filter(p=>String(p.id).startsWith('rl')).map(p=>p.label)"))
    pg.evaluate("S.profil=profils().find(p=>/Agent comptable/.test(p.label));S.page='agents';render()")
    print('AC menu:',pg.evaluate("ROLES[S.profil.role].menu.join(',')"),'| peut créer agent:',pg.evaluate("can('agents')"),'| bouton import:',pg.locator('input[data-src=agents]').count())
    print('erreurs',errs);b.close()
