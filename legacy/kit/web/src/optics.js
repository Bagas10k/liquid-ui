import {filmSpectrum} from './film.js';
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export function smooth(a,b,x){const t=clamp((x-a)/Math.max(b-a,1e-6));return t*t*(3-2*t);}
export function roundedDistance(x,y,w,h,r){r=clamp(r,0,Math.min(w,h)/2);const a=Math.abs(x)-w/2+r,b=Math.abs(y)-h/2+r;return Math.hypot(Math.max(a,0),Math.max(b,0))+Math.min(Math.max(a,b),0)-r;}
export function smoothUnion(a,b,k){if(k<=0)return Math.min(a,b);const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25;}
export function shapeField(shapes,k=0){return (x,y)=>{let d=Infinity;for(const s of shapes){const v=roundedDistance(x-s.x,y-s.y,s.width,s.height,s.radius);d=Number.isFinite(d)?smoothUnion(d,v,k):v;}return d;};}
export function lightVector(angle,elevation){const a=angle*Math.PI/180,e=elevation*Math.PI/180;return [Math.cos(a)*Math.cos(e),Math.sin(a)*Math.cos(e),Math.sin(e)];}
// Beveled lens: normal derived from a smooth quarter-sine height profile. Snell-inspired direction, artist-controlled travel distance.
export function opticalField(d,nx,ny,t,L){const depth=Math.max(0,-d),edge=1-clamp(depth/Math.max(t.edge,.001));const tilt=t.edge>0?Math.sin(edge*Math.PI/2)*t.curvature:0;const nz=1/Math.hypot(tilt,1),sx=nx*tilt*nz,sy=ny*tilt*nz;const eta=1/t.ior,cosI=nz,cosT=Math.sqrt(Math.max(0,1-eta*eta*(1-cosI*cosI)));const bend=Math.max(0,cosT-eta*cosI);const offset=t.refraction*bend*tilt*2;const f0=((t.ior-1)/(t.ior+1))**2;const fresnel=f0+(1-f0)*(1-nz)**5;const hl=Math.hypot(L[0],L[1],L[2]+1);const spec=Math.max(0,(sx*L[0]+sy*L[1]+nz*(L[2]+1))/hl)**t.shininess;const rim=(1-smooth(0,t.rimWidth,depth))*Math.max(0,nx*L[0]+ny*L[1]);const shine=clamp(t.highlight*(spec*edge*.65+rim*.85)+fresnel*t.fresnel*edge,0,.85);const shade=1-t.shade*edge*Math.max(0,-nx*L[0]-ny*L[1]);return {dx:-nx*offset,dy:-ny*offset,shine,shade,edge,fresnel,nz,sx,sy,depth};}

// Broad-band thin-film approximation with Gaussian thickness variation.
// One phase reversal; all quantities are local to the current contour, never time-driven.
export function spectralField(f,nx,ny,t,L){
 const width=t.spectralWidth, depth=f.depth;
 if(t.edge<=0||f.edge<=0||(t.iridescence===0&&t.scattering===0))return {rgb:[1,1,1],amount:0,scatter:0};
 const facing=clamp((f.sx*L[0]+f.sy*L[1]+f.nz*L[2]));
 const cosT=Math.sqrt(Math.max(0,1-(1-facing*facing)/(t.filmIor*t.filmIor)));
 const direction=clamp(.5+.5*(nx*L[0]+ny*L[1]));
 const thickness=t.filmThickness+t.filmVariation*(.65*direction+.35*(1-f.edge));
 const opd=2*t.filmIor*thickness*cosT;
 const rgb=filmSpectrum(opd,t.filmRoughness,t.filmIor,cosT,t.filmSaturation);
 const mask=1-smooth(0,width,depth);
 const amount=t.iridescence*mask*(.18+.82*direction)*( .45+.55*f.edge);
 const scatter=t.scattering*(1-smooth(0,width*2.5,depth))*direction*f.edge;
 return {rgb,amount,scatter};
}
// Relative Cauchy-like wavelength dependence; blue bends more, green is reference.
export const dispersionFactors=Object.freeze([-0.65,0,1]);
export function spectralComposite(v,c,s){const scattered=v+(255-v)*s.scatter;const target=255*(.48+.52*s.rgb[c]);return scattered+(target-scattered)*s.amount;}
