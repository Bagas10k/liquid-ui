from pathlib import Path
import re, json, base64
root=Path(__file__).resolve().parents[1]
modules={}
# Use bare import-map specifiers for every local module (including dynamic imports).
pattern=re.compile(r'([\'\"])(\.{1,2}/[^\'\"\n]+\.js)\1')
def add(file):
 file=file.resolve(); name='liquid-local/'+file.relative_to(root).as_posix()
 if name in modules:return name
 modules[name]=''
 def replace(m):return m[1]+add(file.parent/m[2])+m[1]
 text=pattern.sub(replace,file.read_text())
 modules[name]='data:text/javascript;base64,'+base64.b64encode(text.encode()).decode()
 return name
entry=add(root/'demo/main.js')
html=(root/'demo/index.html').read_text()
def css(m):
 f=(root/'demo'/m[1]).resolve();s=f.read_text()
 s=re.sub(r'@import url\(["\']?\./utilities\.css["\']?\);',lambda _: (f.parent/'utilities.css').read_text(),s)
 return '<style>'+s+'</style>'
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',css,html)
html=html.replace('<script type="module" src="./main.js"></script>','<script type="importmap">'+json.dumps({'imports':modules})+'</script><script type="module">import "'+entry+'";</script>')
(root/'studio-demo.html').write_text(html)
print('Standalone HTML:',len(html),'characters;',len(modules),'modules')
