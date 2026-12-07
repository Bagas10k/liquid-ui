import {toOKLab,fromOKLab} from './colorMaterial.js';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const mix=(a,b,t)=>a+(b-a)*t;
const lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
const hex=/^#[0-9a-f]{6}$/i;
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const kinds=['mesh','aurora','prism','fluid','atmosphere','sculptural','halo'];
function bounded(v,lo,hi,name){if(!Number.isFinite(v))throw new TypeError('Invalid '+name);return clamp(v,lo,hi);}
export function resolveGradient(input){const {kind,colors}=input;if(!kinds.includes(kind)||!Array.isArray(colors)||colors.length<3||colors.length>8||!colors.every(v=>typeof v==='string'&&hex.test(v)))throw new Error('Invalid gradient kind/colors');const c={kind,colors:[...colors]};for(const [k,d,a,b] of [['spread',.36,.04,1],['warp',.35,0,1],['angle',-35,-360,360],['grain',.015,0,.12],['seed',27,0,2147483647],['phase',0,-10000,10000],['offsetX',0,-.75,.75],['offsetY',0,-.75,.75]])c[k]=bounded(input[k]??d,a,b,k);c.seed=Math.round(c.seed);return c;}
export function resolveVolume(input){if(typeof input.color!=='string'||!hex.test(input.color))throw Error('Invalid volume color');const c={color:input.color};for(const [k,d,a,b] of [['depth',.72,0,1],['scatter',.32,0,1],['highlight',.62,0,1],['bloom',.22,0,1],['angle',-125,-360,360],['radius',.5,.03,.5],['grain',.012,0,.12]])c[k]=bounded(input[k]??d,a,b,k);return c;}
// Stable per-pixel noise: never flickers between identical renders.
function noise(x,y,seed){let n=Math.imul(x+1,374761393)^Math.imul(y+1,668265263)^Math.imul(seed+1,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295-.5;}
function gauss(d,s){return Math.exp(-.5*(d/s)**2);}
function palette(labs,t){const q=clamp(t)*(labs.length-1),i=Math.min(labs.length-2,Math.floor(q));return lerp(labs[i],labs[i+1],smooth(q-i));}
export function makeGradientSampler(input){const c=resolveGradient(input),labs=c.colors.map(h=>toOKLab(rgb(h))),theta=c.angle*Math.PI/180,cs=Math.cos(theta),sn=Math.sin(theta),phase=c.phase;
 const nodes=labs.map((_,i)=>{const a=i*2.399963+phase*.25+theta;return [.5+Math.cos(a)*.39+c.offsetX,.5+Math.sin(a)*.39+c.offsetY];});
 return (x,y)=>{let u=x-.5-c.offsetX,v=y-.5-c.offsetY;const X=u*cs-v*sn,Y=u*sn+v*cs;let a=X+c.warp*.16*Math.sin(Y*7+phase),b=Y+c.warp*.13*Math.sin(X*8-phase*.6),L;
 if(c.kind==='mesh'||c.kind==='fluid'){const strength=c.kind==='fluid'?1:.25,xx=x+c.warp*.18*strength*Math.sin(y*8+phase),yy=y+c.warp*.13*strength*Math.sin(x*7-phase);const sum=[0,0,0];let total=0;nodes.forEach(([nx,ny],i)=>{const w=Math.max(1e-12,gauss(Math.hypot(xx-nx,yy-ny),c.spread));total+=w;for(let j=0;j<3;j++)sum[j]+=labs[i][j]*w;});L=sum.map(n=>n/total);}
 else if(c.kind==='aurora'){const ridge=b-.18*Math.sin(a*6+phase),w=gauss(ridge,c.spread*.48);L=lerp(labs[0],palette(labs.slice(1),.5+.5*Math.sin(a*4+phase)),w);}
 else if(c.kind==='prism'){const d=b-.22*a*a-.06*Math.sin(a*5+phase),w=gauss(d,c.spread*.58);L=lerp(labs[0],palette(labs.slice(1),.5+d/(c.spread*2)),w);}
 else if(c.kind==='atmosphere'){const fog=gauss(b-.42,c.spread*.74);L=lerp(labs[0],palette(labs.slice(1),smooth(x)),fog);}
 else if(c.kind==='halo'){const r=Math.hypot(a,b),d=r-.28,w=gauss(d,c.spread*.47);L=lerp(labs[0],palette(labs.slice(1),.5+d/(c.spread*1.7)),w);}
 else {const f=.5+.5*Math.cos((b+.23*Math.sin(a*5+phase))*(5+5/c.spread*.32));L=palette(labs,smooth(f));L[0]=clamp(L[0]+.035*Math.sin(a*8+b*3));}
 return fromOKLab(L);};}
// Rounded capsule thickness profile, Beer–Lambert-inspired absorption (not ray tracing).
export function makeVolumeSampler(input,width,height){const c=resolveVolume(input),base=rgb(c.color).map(n=>{n/=255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4;}),angle=c.angle*Math.PI/180,lx=Math.cos(angle),ly=Math.sin(angle),ratio=width/height,r=Math.min(c.radius,ratio/2);
 const encode=x=>255*(x<=.0031308?12.92*x:1.055*Math.pow(x,1/2.4)-.055);
 const sdf=(x,y)=>{const a=Math.abs((x-.5)*ratio)-(ratio/2-r),b=Math.abs(y-.5)-(.5-r);return Math.hypot(Math.max(a,0),Math.max(b,0))+Math.min(Math.max(a,b),0)-r;};
 return (x,y)=>{const d=sdf(x,y),alpha=1-smooth((d+.7/height)/(1.4/height));if(!alpha)return [0,0,0,0];const inside=clamp(-d/.5),thickness=Math.sqrt(inside),nx=(sdf(x+.001,y)-sdf(x-.001,y))/ratio,ny=sdf(x,y+.001)-sdf(x,y-.001),len=Math.max(1e-6,Math.hypot(nx,ny)),light=clamp((nx/len*lx+ny/len*ly+1)/2),rim=Math.exp(-Math.abs(d)*45),inner=Math.exp(-Math.abs(d+.055)*13),surfaceLight=smooth(.5+((x-.5)*lx+(y-.5)*ly)*.8),edgeLight=mix(surfaceLight,light,Math.exp(-Math.abs(d)*32)),direct=c.highlight*rim*(.12+.88*edgeLight**4),scatter=c.scatter*inner*(.28+.72*surfaceLight),bloom=c.bloom*Math.exp(-((d+.025)**2)/.006)*edgeLight;
 const color=base.map(v=>{const absorption=-Math.log(Math.max(.002,v));const trans=Math.exp(-absorption*(.45+c.depth*.85*thickness));const lit=trans*(.75+.25*surfaceLight)+scatter*Math.sqrt(trans)*.32+direct*.60+bloom*.20;return Math.round(clamp(encode(clamp(lit)),0,255));});return [...color,Math.round(alpha*255)];};}
export function renderStylePixels(family,settings,width,height){if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||width*height>600000)throw Error('Invalid pixel budget');const c=family==='gradient'?resolveGradient(settings):family==='volume'?resolveVolume(settings):null;if(!c)throw Error('Unknown procedural family');const sample=family==='gradient'?makeGradientSampler(c):makeVolumeSampler(c,width,height);const out=new Uint8ClampedArray(width*height*4);for(let y=0;y<height;y++)for(let x=0;x<width;x++){const p=sample((x+.5)/width,(y+.5)/height),n=noise(x,y,c.seed??27)*c.grain*255,i=(y*width+x)*4;for(let j=0;j<3;j++)out[i+j]=p[j]+n;out[i+3]=p[3]??255;}return out;}
export function drawProceduralStyle(canvas,family,settings,width,height){const pixels=renderStylePixels(family,settings,width,height);canvas.width=width;canvas.height=height;const ctx=canvas.getContext('2d');const frame=ctx.createImageData(width,height);frame.data.set(pixels);ctx.putImageData(frame,0,0);}
