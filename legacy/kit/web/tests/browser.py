from pathlib import Path
import os
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[2]
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader-webgl','--enable-unsafe-swiftshader']);page=browser.new_page(viewport={'width':900,'height':1000},device_scale_factor=1);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content((root/'demo.html').read_text());page.wait_for_function('window.lab && lab.handle.tier === "B"',timeout=20000)
 print('Backend:',page.evaluate('lab.handle.backend'),flush=True)
 def pixels(): return page.evaluate('document.querySelector("#glass canvas").toDataURL()')
 page.evaluate('lab.handle.update({tokens:{iridescence:0,scattering:0}});lab.handle.render()');off=pixels()
 page.evaluate('lab.handle.update({tokens:{iridescence:.26}});lab.handle.render()');on=pixels();assert off!=on,'spectral layer must alter pixels'
 page.evaluate('lab.handle.update({tokens:{filmThickness:480}});lab.handle.render()');assert on!=pixels(),'film thickness must alter pixels'
 page.evaluate('lab.handle.update({tokens:{filmThickness:320,scattering:.08,lightAngle:-125}});lab.handle.render()')
 a=pixels();page.evaluate('lab.handle.update({tokens:{lightAngle:55}});lab.handle.render()');b=pixels();assert a!=b,'direction must alter pixels'
 page.evaluate('lab.handle.update({tokens:{refraction:0}});lab.handle.render()');assert b!=pixels(),'refraction must alter pixels'
 page.click('#glass');page.wait_for_function('lab.m.value.width===395',timeout=20000);assert page.locator('#glass').get_attribute('aria-expanded')=='true'
 page.click('#glass');page.wait_for_function('lab.m.value.width===260',timeout=20000)
 def center(): return page.evaluate('(()=>{const c=document.querySelector("#group");return c.getContext("2d").getImageData(Math.floor(c.width/2),Math.floor(c.height/2),1,1).data[3]})()')
 assert center()==0;page.click('#merge');page.wait_for_function('lab.gm.value.gap===78',timeout=20000);assert center()>200
 page.click('#move');page.wait_for_timeout(150);page.check('#opaque');page.wait_for_function('lab.handle.tier === "D"');page.uncheck('#opaque');page.wait_for_function('lab.handle.tier === "B"');page.emulate_media(reduced_motion='reduce');page.click('#glass');assert page.evaluate('lab.m.value.width')==395;page.click('#glass');page.click('#merge');page.wait_for_timeout(200)
 page.click('#reset');page.wait_for_timeout(300);assert not errors,errors;page.screenshot(path=str(root/'preview.png'),full_page=True);page.click('#dark');page.wait_for_timeout(300);assert page.locator('#dark').get_attribute('aria-pressed')=='true';page.screenshot(path=str(root/'preview-dark.png'),full_page=True);print('PASS: spectral on/off, film thickness, dark scene, directional pixels, refraction, geometry morph, SDF bridge alpha, source update, opaque fallback, reduced motion; no JS errors',flush=True);browser.close()
