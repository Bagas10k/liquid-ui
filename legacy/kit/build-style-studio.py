from pathlib import Path
import re
root=Path(__file__).resolve().parent/'web'
html=(root/'demo/style-studio.html').read_text().replace('<link rel="stylesheet" href="../src/glass.css">','<style>'+(root/'src/glass.css').read_text()+'</style>')
html=html.replace('<link rel="stylesheet" href="../src/styles.css">','<style>'+(root/'src/styles.css').read_text()+'</style>')
# Scope modules with a tiny explicit bundle; avoid symbol collision and preserve ES module isolation.
order=['tokens','film','blur','optics','shader','cpu','gpu','quality','backdrop','contrast','keyframes','motion','scrollEdge','colorMaterial','coloredSurface','index','stylePresets','statementGradient','styleTemplates']; bundle=[]
for name in order:
 s=(root/'src'/f'{name}.js').read_text(); imports=[]
 def imp(m):
  imports.append('const '+m[1]+' = '+m[2]+';');return ''
 s=re.sub(r"^import\s+(\{[^}]+\})\s+from\s+'\./(\w+)\.js';",imp,s,flags=re.M)
 exports=[]
 def reexp(m):
  exports.extend(f'{k.strip()}: {m[2]}.{k.strip()}' for k in m[1].split(','));return ''
 s=re.sub(r"^export\s+\{([^}]+)\}\s+from\s+'\./(\w+)\.js';",reexp,s,flags=re.M)
 def exp(m): exports.extend(k.strip() for k in m[1].split(','));return ''
 s=re.sub(r'^export\s+\{([^}]+)\};',exp,s,flags=re.M)
 exports+=re.findall(r'^export\s+(?:const|function|class)\s+(\w+)',s,flags=re.M)
 s=re.sub(r'^export\s+','',s,flags=re.M)
 # rename module bindings to avoid collisions within import declarations, e.g. tokens
 imports=[re.sub(r' = (\w+);$',r' = mod_\1;',i) for i in imports];exports=[re.sub(r': (\w+)\.',r': mod_\1.',i) for i in exports]
 bundle.append('const mod_'+name+'=(()=>{\n'+'\n'.join(imports)+'\n'+s+'\nreturn {'+','.join(exports)+'};})();')

html=html.replace("import {styleTemplates,getStyleTemplate,attachVisualStyle,drawProceduralStyle} from '../src/styleTemplates.js';",'\n'.join(bundle)+'\nconst {styleTemplates,getStyleTemplate,attachVisualStyle,drawProceduralStyle}=mod_styleTemplates;')
html=html.replace("import {resolveTokens,resolveColorMaterial,evaluateColorMaterial,createMorph,springFromDuration} from '../src/index.js';","const {resolveTokens,resolveColorMaterial,evaluateColorMaterial,createMorph,springFromDuration}=mod_index;")
html=html.replace("import {createCpuRenderer} from '../src/cpu.js';","const {createCpuRenderer}=mod_cpu;")
(root.parent/'style-studio.html').write_text(html)
