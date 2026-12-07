import {attachGlass,attachColoredGlass} from './index.js';
import {getStyleTemplate} from './stylePresets.js';
import {drawProceduralStyle,resolveGradient,resolveVolume} from './statementGradient.js';
export {styleTemplates,getStyleTemplate,listStyleTemplates} from './stylePresets.js';
export {drawProceduralStyle,renderStylePixels,makeGradientSampler,makeVolumeSampler,resolveGradient,resolveVolume} from './statementGradient.js';
/** Glass uses the existing optical engine; procedural styles are independent decorative layers. */
export function attachVisualStyle(target,template,options={}){
 let p=typeof template==='string'?getStyleTemplate(template):JSON.parse(JSON.stringify(template));
 if(p.family==='glass'){const {tokens={},material={},...rest}=options;const o={...rest,variant:p.variant,tokens:{...p.tokens,...tokens}};return p.style?attachColoredGlass(target,{...o,style:p.style,material:{...p.material,...material}}):attachGlass(target,o);}
 if(!['gradient','volume'].includes(p.family))throw Error('Unknown template family');
 const family=p.family,resolve=family==='gradient'?resolveGradient:resolveVolume;let c=resolve({...p[family],...options[family]});const canvas=target.ownerDocument.createElement('canvas');canvas.setAttribute('aria-hidden','true');canvas.className='lg-procedural-layer';const had=target.classList.contains('lg-procedural');target.classList.add('lg-procedural');target.prepend(canvas);let raf=0,dead=false;const media=matchMedia('(forced-colors: active), (prefers-contrast: more), (prefers-reduced-transparency: reduce)');let metrics={};
 function render(){if(dead)return;canvas.hidden=media.matches; if(canvas.hidden)return;const r=target.getBoundingClientRect();if(r.width<1||r.height<1)return;const scale=Math.min(1,Math.sqrt(50000/(r.width*r.height))),start=performance.now();drawProceduralStyle(canvas,family,c,Math.max(1,Math.round(r.width*scale)),Math.max(1,Math.round(r.height*scale)));metrics={drawMs:performance.now()-start,width:canvas.width,height:canvas.height};}
 function invalidate(){if(!dead&&!raf)raf=requestAnimationFrame(()=>{raf=0;render();});}const ro=new ResizeObserver(invalidate);ro.observe(target);media.addEventListener('change',invalidate);render();return {get settings(){return JSON.parse(JSON.stringify(c));},get metrics(){return {...metrics};},update(patch){if(dead)return;c=resolve({...c,...patch});invalidate();},render,destroy(){if(dead)return;dead=true;cancelAnimationFrame(raf);ro.disconnect();media.removeEventListener('change',invalidate);canvas.remove();if(!had)target.classList.remove('lg-procedural');}};
}
