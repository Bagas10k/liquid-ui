from pathlib import Path
from playwright.sync_api import sync_playwright
import os,json,io
from PIL import Image,ImageChops
root=Path(__file__).resolve().parents[2]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox']);page=b.new_page(viewport={'width':1040,'height':850},accept_downloads=True);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content((root/'scroll-edge-demo.html').read_text());page.wait_for_function('window.edgeLab');assert page.evaluate('edgeLab.handles.top.backend')=='backdrop';
 def shot():return Image.open(io.BytesIO(page.locator('#viewport').screenshot())).convert('RGB')
 def setrange(k,v):page.locator('#'+k).evaluate('(e,v)=>{e.value=v;e.dispatchEvent(new Event("input"))}',v);page.wait_for_timeout(100)
 setrange('tint',0);setrange('length',160);setrange('blur',0);sharp=shot();setrange('blur',36);blur=shot();diff=ImageChops.difference(sharp,blur);assert diff.crop((0,75,400,150)).getbbox(), 'blur must change actual pixels';assert not diff.crop((100,220,330,340)).getbbox(), 'content away from edge must remain identical'
 page.select_option('#edge','both');page.wait_for_timeout(100);assert page.locator('.lg-scroll-edge').count()==2;page.select_option('#activation','scroll');page.locator('#scroller').evaluate('e=>e.scrollTop=0');page.wait_for_timeout(100);assert page.locator('[data-edge=top]').is_hidden();page.click('#scroll');page.wait_for_timeout(100);assert page.locator('[data-edge=top]').is_visible();page.click('#more');assert 'interaktif' in page.locator('#status').inner_text()
 page.emulate_media(forced_colors='active');page.wait_for_timeout(100);assert page.evaluate('edgeLab.handles.top.backend')=='opaque';page.emulate_media(forced_colors='none');page.click('#reset');page.wait_for_timeout(100);assert page.locator('.lg-scroll-edge').count()==1
 with page.expect_download() as d:page.click('#export')
 assert json.loads(Path(d.value.path()).read_text())['scrollEdge']['blur']==24
 page.locator('#scroller').evaluate('e=>e.scrollTop=48');page.wait_for_timeout(100);page.screenshot(path=str(root/'scroll-edge-preview.png'));page.evaluate('edgeLab.handles.top.destroy()');assert page.locator('.lg-scroll-edge').count()==0;assert not errors,errors;print('PASS: actual pixel blur, sharp outside, both edges, activation, clickable toolbar, forced colors, export, cleanup');b.close()
