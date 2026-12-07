from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image, ImageChops
import io,json,os
root=Path(__file__).resolve().parents[2]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox']);page=b.new_page(viewport={'width':1060,'height':920},accept_downloads=True);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content((root/'color-material-demo.html').read_text());page.wait_for_function('window.colorLab && colorLab.handle.glass.tier === "B"');page.wait_for_timeout(100)
 def shot():return Image.open(io.BytesIO(page.locator('#surface').screenshot())).convert('RGB')
 def setrange(k,v):page.locator('#'+k).evaluate('(e,v)=>{e.value=v;e.dispatchEvent(new Event("input"))}',v);page.wait_for_timeout(100)
 assert page.evaluate('getComputedStyle(document.querySelector(".lg-color-coat")).backgroundImage')!='none'
 before=shot();setrange('compressionLight',0);setrange('seek',460);base=shot();setrange('compressionLight',.12);lift=shot();assert ImageChops.difference(base,lift).getbbox();assert page.evaluate('colorLab.handle.frame.lift')>.08
 # away from centered white text: luminance increases with compression setting
 assert sum(lift.getpixel((38,18)))>sum(base.getpixel((38,18)))
 assert page.evaluate('colorLab.handle.frame.blur')<6.5
 setrange('seek',0);assert page.evaluate('colorLab.handle.frame.blur')>=9
 page.click('[data-style=prominent]');page.wait_for_timeout(100);blue=shot();assert ImageChops.difference(before,blue).getbbox();assert page.evaluate('colorLab.handle.frame.stops[1].rgb[2]')>page.evaluate('colorLab.handle.frame.stops[1].rgb[0]')
 page.click('[data-style=clear]');assert page.locator('#surface').get_attribute('data-lg-color-backing')=='true';assert page.evaluate('getComputedStyle(document.querySelector(".lg-color-label"),"::before").backgroundColor') in ['rgb(0, 0, 0)','rgb(255, 255, 255)']
 page.click('[data-style=obsidian]');page.click('#play');page.wait_for_function('colorLab.player.time===460');page.click('#reverse');page.wait_for_function('colorLab.player.time===0')
 page.emulate_media(forced_colors='active');page.wait_for_timeout(100);assert page.evaluate('getComputedStyle(document.querySelector(".lg-color-coat")).display')=='none';page.emulate_media(forced_colors='none');page.wait_for_timeout(100)
 with page.expect_download() as d:page.click('#export')
 assert json.loads(Path(d.value.path()).read_text())['style']=='obsidian'
 page.screenshot(path=str(root/'color-material-preview.png'));page.evaluate('colorLab.handle.destroy()');assert page.locator('.lg-color-coat').count()==0;assert not errors,errors;print('PASS: actual tint and shrink lightness pixels, adaptive blur, label backing, timeline, forced colors, export, cleanup');b.close()
