from pathlib import Path
root=Path(__file__).resolve().parent
html=(root/'web/demo/scroll-edge.html').read_text()
html=html.replace('<link rel="stylesheet" href="../src/glass.css">','<style>'+(root/'web/src/glass.css').read_text()+'</style>')
js=(root/'web/src/scrollEdge.js').read_text().replace('export const ','const ').replace('export function ','function ')
html=html.replace("import {attachScrollEdge,scrollEdgeDefaults} from '../src/scrollEdge.js';",js)
(root/'scroll-edge-demo.html').write_text(html)
