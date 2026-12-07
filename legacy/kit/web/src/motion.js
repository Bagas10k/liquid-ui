import {resolveTokens,covers} from './tokens.js';
import {createCpuRenderer} from './cpu.js';
import {createRenderer} from './gpu.js';
import {sourceFrame,observeBackdrop} from './backdrop.js';
import {createQualityController} from './quality.js';
import {exactSpring} from './keyframes.js';
export function springStep(x,v,target,dt,options={}){return exactSpring(x,v,target,dt,options);}
export function createMorph(initial,onFrame,{stiffness=240,damping=30,mass=1,reducedMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches}={}){
 if(!Object.values(initial).every(Number.isFinite)||![stiffness,damping,mass].every(v=>Number.isFinite(v)&&v>0))throw Error('Invalid spring');
 let value={...initial},target={...initial},velocity=Object.fromEntries(Object.keys(initial).map(k=>[k,0])),raf=0,last=0,dead=false;
 function tick(now){raf=0;const dt=last?Math.min((now-last)/1000,.064):1/60;last=now;let moving=false;for(const k of Object.keys(value)){[value[k],velocity[k]]=springStep(value[k],velocity[k],target[k],dt,{stiffness,damping,mass});if(Math.abs(value[k]-target[k])>.08||Math.abs(velocity[k])>.08)moving=true;}
 if(!moving||reducedMotion()){value={...target};for(const k in velocity)velocity[k]=0;moving=false;}onFrame({...value});if(moving&&!dead)raf=requestAnimationFrame(tick);else last=0;}
 return {to(next){if(dead)return;for(const [k,v] of Object.entries(next)){if(!(k in value)||!Number.isFinite(v))throw Error('Invalid morph property');}Object.assign(target,next);if(reducedMotion()){cancelAnimationFrame(raf);raf=0;last=0;value={...target};for(const k in velocity)velocity[k]=0;onFrame({...value});}else if(!raf)raf=requestAnimationFrame(tick);},sync(next){if(dead)return;for(const [k,v] of Object.entries(next)){if(!(k in value)||!Number.isFinite(v))throw Error('Invalid morph property');}cancelAnimationFrame(raf);raf=0;last=0;Object.assign(value,next);target={...value};for(const k in velocity)velocity[k]=0;},get value(){return {...value};},destroy(){dead=true;cancelAnimationFrame(raf);raf=0;}};
}
// Local pointer is an optional light cue, not a device sensor or an OS-wide light measurement.
export function bindGlassLight(element,glass,{baseAngle=-125,baseElevation=35,follow=.65}={}){const spring=createMorph({x:Math.cos(baseAngle*Math.PI/180),y:Math.sin(baseAngle*Math.PI/180),elevation:baseElevation},v=>glass.update({tokens:{lightAngle:Math.atan2(v.y,v.x)*180/Math.PI,lightElevation:v.elevation}}));const move=e=>{const r=element.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/Math.max(r.width/2,1),y=(e.clientY-r.top-r.height/2)/Math.max(r.height/2,1),a=baseAngle*Math.PI/180;spring.to({x:Math.cos(a)*(1-follow)+x*follow,y:Math.sin(a)*(1-follow)+y*follow,elevation:baseElevation+15*(1-Math.min(1,Math.hypot(x,y)))});};const leave=()=>spring.to({x:Math.cos(baseAngle*Math.PI/180),y:Math.sin(baseAngle*Math.PI/180),elevation:baseElevation});element.addEventListener('pointermove',move);element.addEventListener('pointerleave',leave);return ()=>{element.removeEventListener('pointermove',move);element.removeEventListener('pointerleave',leave);spring.destroy();};}
// Shared optical field for up to 4 glass shapes. Canvas is decorative; keep semantic controls separately.
export function createGlassGroup(canvas,{source,variant='clear',tokens={},theme='light',merge=24,pixelBudget=45000,backendPreference='auto',quality='adaptive'}={}){
 const context=canvas.getContext('2d');if(!context)throw Error('Group output canvas requires 2D context');
 if(!['auto','webgl','canvas2d'].includes(backendPreference))throw Error('Invalid backend preference');
 let gpuCanvas=document.createElement('canvas'),renderer=null,backend='none',shapes=[],revision=0,dead=false,raf=0;
 const stats=createQualityController({mode:quality});const contrast=matchMedia('(forced-colors: active), (prefers-contrast: more), (prefers-reduced-transparency: reduce)');
 function cpu(){renderer?.dispose();renderer=createCpuRenderer(canvas);backend='canvas2d';}
 function init(){try{if(backendPreference==='canvas2d')throw Error('CPU selected');renderer=createRenderer(gpuCanvas);backend='webgl';}catch(e){if(backendPreference==='webgl')throw e;cpu();}}
 function render(){if(dead)return false;const frame=sourceFrame(source),t=canvas.getBoundingClientRect();if(contrast.matches||!frame||!covers(frame.rect,t)||!shapes.length||variant==='opaque'){canvas.style.visibility='hidden';return false;}
  try{if(!renderer)init();const start=performance.now(),token=resolveTokens(variant,tokens);const draw=()=>renderer.draw(frame.image,frame.rect,t,token,theme==='dark',1,{shapes,merge,sourceVersion:frame.version??revision,pixelBudget:Math.min(backend==='canvas2d'?pixelBudget:260000,stats.budget(backend))});
   try{draw();}catch(e){if(backend!=='webgl'||backendPreference==='webgl')throw e;cpu();draw();}
   if(backend==='webgl'){if(canvas.width!==gpuCanvas.width||canvas.height!==gpuCanvas.height){canvas.width=gpuCanvas.width;canvas.height=gpuCanvas.height;}context.clearRect(0,0,canvas.width,canvas.height);context.drawImage(gpuCanvas,0,0);}
   stats.record(performance.now()-start,backend);canvas.style.visibility='visible';return true;
  }catch{canvas.style.visibility='hidden';return false;}}
 function queue(){if(!dead&&!raf)raf=requestAnimationFrame(()=>{raf=0;render();});}
 function lost(e){e.preventDefault();if(dead)return;if(backendPreference==='webgl'){renderer?.dispose();renderer=null;backend='none';}else cpu();queue();}
 gpuCanvas.addEventListener('webglcontextlost',lost);const stopSource=observeBackdrop(source,()=>{revision++;queue();});const ro=new ResizeObserver(queue);ro.observe(canvas);window.addEventListener('scroll',queue,true);contrast.addEventListener('change',queue);
 return {get backend(){return canvas.style.visibility==='hidden'?'none':backend;},get metrics(){return stats.snapshot();},setShapes(next){if(next.length>4||next.some(s=>!['x','y','width','height','radius'].every(k=>Number.isFinite(s[k]))||s.width<=0||s.height<=0||s.radius<0))throw Error('Invalid group shapes');shapes=next.map(s=>({...s}));return render();},invalidate(){revision++;return render();},render,destroy(){if(dead)return;dead=true;cancelAnimationFrame(raf);stopSource();ro.disconnect();window.removeEventListener('scroll',queue,true);contrast.removeEventListener('change',queue);gpuCanvas.removeEventListener('webglcontextlost',lost);renderer?.dispose();context.clearRect(0,0,canvas.width,canvas.height);canvas.style.visibility='hidden';}};
}

// Feed authorized, host-normalized tilt input (-1..1); never subscribes to sensors or requests permission.
export function setGlassTilt(glass,x,y,{baseAngle=-125,baseElevation=35,strength=.65}={}){if(![x,y,baseAngle,baseElevation,strength].every(Number.isFinite))throw Error('Invalid tilt');x=Math.max(-1,Math.min(1,x));y=Math.max(-1,Math.min(1,y));strength=Math.max(0,Math.min(1,strength));const a=baseAngle*Math.PI/180;const lx=Math.cos(a)*(1-strength)+x*strength,ly=Math.sin(a)*(1-strength)+y*strength;glass.update({tokens:{lightAngle:Math.atan2(ly,lx)*180/Math.PI,lightElevation:baseElevation+10*(1-Math.min(1,Math.hypot(x,y)))}});}
