import {createColoredSurface} from './coloredSurface.js';
export {colorMaterialPresets,resolveColorMaterial,evaluateColorMaterial,compressionRatio,colorGradient,gradientContrast,toOKLab,fromOKLab} from './colorMaterial.js';
export function attachColoredGlass(target,options){return createColoredSurface(attachGlass,target,options);}
export {attachScrollEdge,resolveScrollEdge,edgeProfile,edgeStrength,scrollEdgeDefaults} from './scrollEdge.js';
export {exactSpring,springFromDuration,compileTimeline,createTimelinePlayer,legalGeometry,motionPreset} from './keyframes.js';
import { resolveTokens, covers, presets } from './tokens.js';
import {createRenderer} from './gpu.js';
import {createQualityController} from './quality.js';
import {sourceFrame,observeBackdrop} from './backdrop.js';
import {estimateBackdrop} from './contrast.js';
export {chooseForeground,contrastRatio} from './contrast.js';
import {createCpuRenderer} from './cpu.js';
export {createBackdropProvider,observeBackdrop} from './backdrop.js';
export {createQualityController} from './quality.js';
export {resolveTokens,presets};
export {createMorph,bindGlassLight,createGlassGroup,setGlassTilt} from './motion.js';
const active=new WeakSet();
/** target: semantic HTML element. source: visible, untransformed canvas/image/video containing the actual backdrop. */
export function attachGlass(target,{source=null,variant='regular',tokens={},theme='light',maxDpr=1.5,onError=()=>{},backendPreference='auto',quality='adaptive',adaptiveContrast=false}={}){
  if(active.has(target))throw Error('Glass already attached');
  if(!['auto','webgl','canvas2d'].includes(backendPreference))throw Error('Invalid backend preference');
  const performanceState=createQualityController({mode:quality});
  let token=resolveTokens(variant,tokens), renderer=null,failed=false,dead=false,raf=0, backend='none';
  if(!Number.isFinite(maxDpr)||maxDpr<=0)throw Error('Invalid maxDpr');
  let canvas=document.createElement('canvas');canvas.className='lg-optics';canvas.setAttribute('aria-hidden','true');
  const contrast=matchMedia('(forced-colors: active), (prefers-contrast: more), (prefers-reduced-transparency: reduce)');
  const hadClass=target.classList.contains('lg-surface');
  const oldData={foreground:target.getAttribute('data-lg-foreground'),backing:target.getAttribute('data-lg-backing'),tier:target.getAttribute('data-lg-tier'),theme:target.getAttribute('data-lg-theme')};
  const oldRadius=target.style.getPropertyValue('--lg-radius'),oldPriority=target.style.getPropertyPriority('--lg-radius');
  target.classList.add('lg-surface');target.prepend(canvas);active.add(target);
  function apply(){target.style.setProperty('--lg-radius',`${token.radius}px`);target.dataset.lgTheme=theme;}
  function tier(value){target.dataset.lgTier=value;if(adaptiveContrast){const a=value==='B'?estimateBackdrop(sourceFrame(source),target.getBoundingClientRect()):{foreground:theme==='dark'?'light':'dark',backing:true};target.dataset.lgForeground=a.foreground;target.dataset.lgBacking=String(a.backing);}return value;}
  function render(){if(dead)return;const frame=sourceFrame(source),rect=target.getBoundingClientRect(); if(variant==='opaque'||contrast.matches)return tier('D');
    if(!frame||failed||!covers(frame.rect,rect))return tier(CSS.supports('backdrop-filter','blur(1px)')?'C':'D');
    try{if(!renderer){try{if(backendPreference==='canvas2d')throw Error('CPU selected');renderer=createRenderer(canvas);backend='webgl';}catch(e){if(backendPreference==='webgl')throw e;replaceCanvas();renderer=createCpuRenderer(canvas);backend='canvas2d';}}
      const start=performance.now();const budget=performanceState.budget(backend);try{renderer.draw(frame.image,frame.rect,rect,token,theme==='dark',Math.min(devicePixelRatio||1,maxDpr),{sourceVersion:frame.version,pixelBudget:budget});}catch(e){if(backend!=='webgl'||backendPreference==='webgl')throw e;renderer.dispose();replaceCanvas();renderer=createCpuRenderer(canvas);backend='canvas2d';renderer.draw(frame.image,frame.rect,rect,token,theme==='dark',Math.min(devicePixelRatio||1,maxDpr),{sourceVersion:frame.version,pixelBudget:performanceState.budget(backend)});}performanceState.record(performance.now()-start,backend);return tier('B');}
    catch(e){failed=true;backend='none';onError(e);return tier(CSS.supports('backdrop-filter','blur(1px)')?'C':'D');}
  }
  function invalidate(){if(!dead&&!raf)raf=requestAnimationFrame(()=>{raf=0;render();});}
  function replaceCanvas(){const next=canvas.cloneNode();canvas.removeEventListener('webglcontextlost',lost);canvas.removeEventListener('webglcontextrestored',restored);canvas.replaceWith(next);canvas=next;canvas.addEventListener('webglcontextlost',lost);canvas.addEventListener('webglcontextrestored',restored);}
  function lost(e){e.preventDefault();if(dead)return;renderer?.dispose();renderer=null;if(backendPreference==='webgl'){failed=true;}else{replaceCanvas();renderer=createCpuRenderer(canvas);backend='canvas2d';}invalidate();}
  function restored(){renderer?.dispose();renderer=null;failed=false;invalidate();}
  canvas.addEventListener('webglcontextlost',lost);canvas.addEventListener('webglcontextrestored',restored);
  const observer=new ResizeObserver(invalidate);observer.observe(target);const stopSource=observeBackdrop(source,()=>{failed=false;invalidate();});
  window.addEventListener('scroll',invalidate,true);window.addEventListener('resize',invalidate);contrast.addEventListener('change',invalidate);
  apply();render();
  return {render,invalidate,retry(){failed=false;invalidate();},get metrics(){return performanceState.snapshot();},get tier(){return target.dataset.lgTier;},get backend(){return target.dataset.lgTier==='B'?backend:'none';}, get tokens(){return {...token};}, update(opts={}){if(dead)return;const v=opts.variant??variant;const next=resolveTokens(v,opts.tokens?{...tokens,...opts.tokens}:tokens);variant=v;tokens=opts.tokens?{...tokens,...opts.tokens}:tokens;token=next;theme=opts.theme??theme;apply();invalidate();},destroy(){if(dead)return;dead=true;cancelAnimationFrame(raf);observer.disconnect();stopSource();window.removeEventListener('scroll',invalidate,true);window.removeEventListener('resize',invalidate);contrast.removeEventListener('change',invalidate);renderer?.dispose();canvas.remove();active.delete(target);if(!hadClass)target.classList.remove('lg-surface');for(const [k,v] of Object.entries(oldData)){if(v===null)target.removeAttribute('data-lg-'+k);else target.setAttribute('data-lg-'+k,v);}if(oldRadius)target.style.setProperty('--lg-radius',oldRadius,oldPriority);else target.style.removeProperty('--lg-radius');}};
}
