/** Scroll edge treatment for a positioned viewport containing a scroller and pinned controls.
 * The overlay samples actual browser backdrop; it is not an optical glass surface. */
export const scrollEdgeDefaults=Object.freeze({style:'soft',edge:'top',length:160,blur:24,tint:.65,color:'#e9eff2',softness:.78,activation:'always',activationDistance:32,inset:0});
const enums={style:['soft','hard','none'],edge:['top','bottom','left','right'],activation:['always','scroll']};
const ranges={length:[0,400],blur:[0,48],tint:[0,1],softness:[.1,1],activationDistance:[1,300],inset:[0,400]};
export function resolveScrollEdge(patch={}){
 const c={...scrollEdgeDefaults,...patch};
 for(const [k,allowed] of Object.entries(enums))if(!allowed.includes(c[k]))throw new RangeError(`Invalid ${k}`);
 for(const [k,[min,max]] of Object.entries(ranges)){if(!Number.isFinite(c[k]))throw new TypeError(`Invalid ${k}`);c[k]=Math.max(min,Math.min(max,c[k]));}
 if(typeof c.color!=='string'||!/^#[0-9a-f]{6}$/i.test(c.color))throw new TypeError('Use a six-digit hex color');
 return Object.fromEntries(Object.keys(scrollEdgeDefaults).map(k=>[k,c[k]]));
}
export function edgeStrength(c,distance){return c.style==='none'||c.length===0?0:c.activation==='always'?1:Math.max(0,Math.min(1,distance/c.activationDistance));}
export function edgeProfile(c){
 if(c.style==='none')return [];
 if(c.style==='hard')return [{radius:c.blur,extent:1,plateau:1}];
 // Full-radius nested fades approximate spatially varying blur without copying DOM.
 return [{radius:c.blur*.28,extent:1,plateau:0},{radius:c.blur*.54,extent:.74,plateau:.12},{radius:c.blur*.82,extent:.48,plateau:.24}];
}
const attached=new WeakMap();
export function attachScrollEdge(viewport,scroller,options={}){
 if(!viewport.contains(scroller)||viewport===scroller)throw new Error('Use a positioned viewport containing the scroller');
 if(getComputedStyle(viewport).position==='static')throw new Error('Set viewport position: relative');
 let c=resolveScrollEdge(options),dead=false,raf=0;
 const doc=viewport.ownerDocument,win=doc.defaultView,existing=attached.get(viewport)||new Set();
 if(existing.has(c.edge))throw new Error('Only one effect per edge');
 let currentEdge=c.edge;existing.add(currentEdge);attached.set(viewport,existing);
 const root=doc.createElement('div');root.className='lg-scroll-edge';root.setAttribute('aria-hidden','true');
 const layers=Array.from({length:3},()=>doc.createElement('div')),scrim=doc.createElement('div');root.append(...layers,scrim);viewport.append(root);
 const media=win.matchMedia('(forced-colors: active), (prefers-reduced-transparency: reduce), (prefers-contrast: more)');
 const supported=win.CSS.supports('backdrop-filter','blur(1px)')&&win.CSS.supports('mask-image','linear-gradient(black, transparent)');
 const dirs={top:'to bottom',bottom:'to top',left:'to right',right:'to left'};
 function distance(){switch(c.edge){case 'top':return scroller.scrollTop;case 'bottom':return scroller.scrollHeight-scroller.clientHeight-scroller.scrollTop;case 'left':return scroller.scrollLeft;case 'right':return scroller.scrollWidth-scroller.clientWidth-scroller.scrollLeft;}}
 function paint(){raf=0;if(dead)return;const a=edgeStrength(c,distance()),horizontal=['left','right'].includes(c.edge),len=Math.min(c.length,horizontal?viewport.clientWidth:viewport.clientHeight),dir=dirs[c.edge];
 root.hidden=a===0||len===0;root.dataset.edge=c.edge;root.dataset.backend=media.matches?'opaque':supported?'backdrop':'scrim';
 Object.assign(root.style,{top:'auto',bottom:'auto',left:'auto',right:'auto',width:horizontal?`${len}px`:'100%',height:horizontal?'100%':`${len}px`});root.style[c.edge]=`${c.inset}px`;root.style[horizontal?'top':'left']='0';
 const mask=(extent,plateau,alpha)=>`linear-gradient(${dir}, rgba(0,0,0,${alpha}) 0%, rgba(0,0,0,${alpha}) ${plateau*extent*100}%, transparent ${Math.max(.01,extent*100)}%, transparent 100%)`;
 const profiles=edgeProfile(c);layers.forEach((el,i)=>{const p=profiles[i];el.hidden=!p||!supported||media.matches||c.blur===0;if(el.hidden)return;el.style.backdropFilter=`blur(${p.radius}px)`;el.style.maskImage=c.style==='hard'?`linear-gradient(${dir},rgba(0,0,0,${a}),rgba(0,0,0,${a}))`:mask(p.extent,Math.min(.95,p.plateau+(1-c.softness)*.5),a);});
 scrim.style.background=media.matches?'Canvas':c.color;scrim.style.maskImage=media.matches||c.style==='hard'?'none':mask(1,1-c.softness,a);scrim.style.opacity=String(media.matches?1:c.tint*(c.style==='hard'?a:1));
 }
 function schedule(){if(!dead&&!raf)raf=win.requestAnimationFrame(paint);}
 scroller.addEventListener('scroll',schedule,{passive:true});media.addEventListener('change',schedule);
 const ro=new win.ResizeObserver(schedule);ro.observe(viewport);ro.observe(scroller);
 const mo=new win.MutationObserver(schedule);mo.observe(scroller,{childList:true,subtree:true,characterData:true});
 paint();return {get config(){return {...c}},get backend(){return root.dataset.backend},update(patch){if(dead)return;const next=resolveScrollEdge({...c,...patch});if(next.edge!==currentEdge){if(existing.has(next.edge))throw new Error('Edge already attached');existing.delete(currentEdge);existing.add(next.edge);currentEdge=next.edge;}c=next;schedule();},refresh:schedule,destroy(){if(dead)return;dead=true;if(raf)win.cancelAnimationFrame(raf);ro.disconnect();mo.disconnect();media.removeEventListener('change',schedule);scroller.removeEventListener('scroll',schedule);root.remove();existing.delete(currentEdge);}};
}
