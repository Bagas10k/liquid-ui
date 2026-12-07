from pathlib import Path
from playwright.sync_api import sync_playwright
import json, os
root=Path(__file__).resolve().parents[2]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader-webgl','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':950,'height':1100},accept_downloads=True);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content((root/'demo.html').read_text());page.wait_for_function('window.lab?.motion && lab.handle.tier === "B"');
 def width():return page.locator('#glass').evaluate('e=>e.getBoundingClientRect().width')
 def seek(n):page.locator('#motionSeek').evaluate('(e,v)=>{e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}))}',n);page.wait_for_timeout(150)
 seek(0);assert abs(width()-260)<1;before=page.locator('#glass canvas').evaluate('e=>e.toDataURL()');seek(460);assert abs(width()-395)<1;assert before!=page.locator('#glass canvas').evaluate('e=>e.toDataURL()');
 page.click('#motionReverse');page.wait_for_function('lab.motion.player.time === 0 && !lab.motion.player.playing');assert abs(width()-260)<1
 page.click('#motionPlay');page.wait_for_function('lab.motion.player.time > 20');page.click('#motionPause');t=page.evaluate('lab.motion.player.time');page.wait_for_timeout(100);assert t==page.evaluate('lab.motion.player.time')
 page.select_option('#motionPreset','merge');seek(460);assert abs(page.locator('#right').evaluate('e=>parseFloat(e.style.left)')-page.locator('#left').evaluate('e=>parseFloat(e.style.left)')-78)<1
 page.select_option('#motionPreset','expand');page.select_option('#motionTrack','width');page.locator('#motionRows tr').last.locator('input').nth(1).fill('350');page.click('#motionApply');seek(460);assert abs(width()-350)<1
 page.click('#motionAdd');assert page.locator('#motionRows tr').count()==5
 with page.expect_download() as d:page.click('#motionExport')
 result=json.loads(Path(d.value.path()).read_text());assert result['tracks']['width'][-1]['value']==350
 page.emulate_media(reduced_motion='reduce');page.click('#motionReset');page.click('#motionPlay');assert page.evaluate('lab.motion.player.time')==460;assert not page.evaluate('lab.motion.player.playing')
 page.emulate_media(reduced_motion='no-preference');page.click('#motionReset');page.locator('#motionlab').scroll_into_view_if_needed();page.screenshot(path=str(root/'motion-preview.png'),full_page=True)
 assert not errors,errors;print('PASS: actual canvas, scrub, reverse, pause, group gap, editing, add keyframe, export, reduced motion. Backend:',page.evaluate('lab.handle.backend'));b.close()
