from pathlib import Path
from playwright.sync_api import sync_playwright
import json,os
root=Path(__file__).resolve().parents[2]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox']); page=b.new_page(viewport={'width':1250,'height':1000},accept_downloads=True); errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content((root/'style-studio.html').read_text(),timeout=60000);page.wait_for_function('window.styleLab');assert page.locator('.tile').count()==24
 assert page.evaluate('styleLab.handle.tier')=='B';assert page.evaluate('styleLab.handle.backend')=='canvas2d'
 page.locator('[data-id=obsidian-morph]').click();page.locator('#morph').click();page.wait_for_function('document.querySelector("#surface").offsetWidth < 80');assert page.evaluate('styleLab.handle.frame.lift')>0
 page.locator('[data-id=royal-cobalt]').click();a=page.locator('#surface canvas').evaluate('c=>c.toDataURL()');page.locator('#control-1').evaluate('(e)=>{e.value=.15;e.dispatchEvent(new Event("input"))}');page.wait_for_function('styleLab.handle.settings.depth===.15');assert a!=page.locator('#surface canvas').evaluate('c=>c.toDataURL()')
 page.locator('[data-id=prism-beam]').click();a=page.locator('#surface canvas').evaluate('c=>c.toDataURL()');page.locator('#control-6').evaluate('(e)=>{e.value=.35;e.dispatchEvent(new Event("input"))}');page.wait_for_function('styleLab.handle.settings.spread===.35');assert a!=page.locator('#surface canvas').evaluate('c=>c.toDataURL()')
 with page.expect_download() as d: page.locator('#export').click()
 result=json.loads(Path(d.value.path()).read_text());assert result['gradient']['spread']==.35;assert result['id']=='prism-beam'
 page.locator('#reset').click();assert page.evaluate('styleLab.selected.gradient.spread')==.16
 page.locator('[data-filter=volume]').click();assert page.locator('.tile:visible').count()==6;page.locator('[data-filter=all]').click();assert page.locator('.tile:visible').count()==24
 page.emulate_media(forced_colors='active');page.wait_for_function('document.querySelector("#surface canvas").hidden');page.emulate_media(forced_colors='none');page.wait_for_function('!document.querySelector("#surface canvas").hidden');assert not errors,errors
 page.locator('[data-id=royal-cobalt]').click();page.screenshot(path=str(root/'style-preview.png'),full_page=True);page.evaluate('styleLab.handle.destroy()');assert page.locator('#surface canvas').count()==0;print('PASS: 24 catalog entries, optical renderer, color morph, live volume/gradient pixels, export/reset/filter, forced colors, cleanup');b.close()
