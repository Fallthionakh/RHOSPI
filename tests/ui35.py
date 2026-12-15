from playwright.sync_api import sync_playwright
import pathlib
html=pathlib.Path('/home/claude/pointview/index.html').resolve().as_uri()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome');pg=b.new_page(viewport={'width':1366,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(html);pg.wait_for_timeout(800);pg.evaluate("S.popPaieVu=true;closeModal();render()")
    pg.screenshot(path='/tmp/au1.png',clip={'x':0,'y':560,'width':260,'height':340})
    pg.click('#side [data-act=auDeco]');pg.wait_for_timeout(200);pg.screenshot(path='/tmp/au2.png')
    pg.locator('.au-p',has_text='Chef de service').first.click();pg.wait_for_timeout(200)
    print('profil:',pg.evaluate("S.profil.label"),'boutons:',pg.locator('#side .au-b').count())
    pg.set_viewport_size({'width':390,'height':844});pg.evaluate("render()");pg.wait_for_timeout(200);pg.screenshot(path='/tmp/au3.png',clip={'x':0,'y':0,'width':390,'height':120})
    print('erreurs',errs);b.close()
