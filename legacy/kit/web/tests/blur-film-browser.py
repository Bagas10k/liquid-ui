from pathlib import Path
from playwright.sync_api import sync_playwright
import os, json
root=Path(__file__).resolve().parents[2]
html=(root/'demo.html').read_text().replace('window.lab={handle,m,gm,','window.prefilter=mod_blur;window.lab={handle,m,gm,')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader-webgl','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':900,'height':1000},accept_downloads=True);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content(html);page.wait_for_function('window.prefilter && lab.handle.tier === "B"')
 result=page.evaluate('''()=>{const c=document.createElement('canvas');c.width=161;c.height=65;const ctx=c.getContext('2d');const rect={width:161,height:65};const f=prefilter.createBlurPrefilter();ctx.fillStyle='black';ctx.fillRect(0,0,161,65);ctx.fillStyle='white';ctx.fillRect(80,0,1,65);
 let q=f.prepare(c,rect,1,18);const row=Array.from({length:161},(_,i)=>q.filtered.getContext('2d').getImageData(i,32,1,1).data[0]);if(row[80]<=0||row[80]>=255)throw Error('Impulse not blurred');for(let i=81;i<161;i++)if(row[i]>row[i-1]+1)throw Error('Ghost peak');
 q=f.prepare(c,rect,1,18);if(q.changed||q.blurChanged)throw Error('Cache not reused');q=f.prepare(c,rect,1,0);if(q.filtered!==q.raw||q.raw.getContext('2d').getImageData(80,32,1,1).data[0]!==255)throw Error('Zero blur');q=f.prepare(c,rect,1,18);if(q.filtered===q.raw||q.filtered.getContext('2d').getImageData(80,32,1,1).data[0]!==row[80])throw Error('Blur restore');
 ctx.fillStyle='rgb(60,120,180)';ctx.fillRect(0,0,161,65);q=f.prepare(c,rect,2,48);for(const [x,y] of [[0,0],[160,64],[80,32]]){const a=q.filtered.getContext('2d').getImageData(x,y,1,1).data;if(a[3]!==255||Math.abs(a[0]-60)>2||Math.abs(a[1]-120)>2||Math.abs(a[2]-180)>2)throw Error('Edge halo changed flat color '+a);}
 f.dispose();return {impulsePeak:row[80],monotonic:true,cache:true,zeroBlur:true,edgeClamp:true};}''')
 def pixels():return page.evaluate('document.querySelector("#glass canvas").toDataURL()')
 # Keep pixel budget fixed during comparisons by comparing only renders at same size when possible.
 for control, value in [('blur',22),('edgeClarity',.9),('filmRoughness',80),('filmSaturation',0)]:
  before=pixels();page.locator('#'+control).evaluate('(el,v)=>{el.value=v;el.dispatchEvent(new Event("input",{bubbles:true}));}',value);page.wait_for_timeout(220);assert before!=pixels(),control
 with page.expect_download() as d:page.click('#export')
 preset=json.loads(Path(d.value.path()).read_text());assert preset['tokens']['blur']==22 and preset['tokens']['filmRoughness']==80 and preset['tokens']['filmSaturation']==0
 assert not errors,errors
 print(json.dumps(result));print('PASS: four live controls and JSON preset export; no JS errors')
 b.close()
