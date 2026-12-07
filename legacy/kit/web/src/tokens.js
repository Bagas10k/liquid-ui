const optics={ior:1.46,curvature:1.65,dispersion:0.015,lightAngle:-125,lightElevation:35,shininess:24,fresnel:.65,rimWidth:2.1,shade:.13,environment:.16,iridescence:.26,filmThickness:320,filmVariation:110,filmIor:1.38,spectralWidth:5,scattering:.08,filmRoughness:18,filmSaturation:.85,edgeClarity:.15};
export const presets = Object.freeze({
  clear: Object.freeze({ ...optics, radius: 32, refraction: 15, edge: 18, blur: 1.8, tint: 0.12, highlight: 0.36 }),
  regular: Object.freeze({ ...optics, radius: 28, refraction: 11, edge: 16, blur: 4, tint: 0.26, highlight: 0.29, iridescence:.12, scattering:.04 }),
  opaque: Object.freeze({ ...optics, radius: 24, refraction: 0, edge: 0, blur: 0, tint: 1, highlight: 0, dispersion:0, fresnel:0, shade:0, environment:0, iridescence:0, scattering:0 })
});
const limits = {radius:[0,160],refraction:[0,40],edge:[0,80],blur:[0,48],tint:[0,1],highlight:[0,1],ior:[1,2],curvature:[0,4],dispersion:[0,.08],lightAngle:[-360,360],lightElevation:[5,85],shininess:[2,128],fresnel:[0,1],rimWidth:[.25,10],shade:[0,.5],environment:[0,.6],iridescence:[0,.65],filmThickness:[80,800],filmVariation:[0,250],filmIor:[1.1,2],spectralWidth:[.5,18],scattering:[0,.2],filmRoughness:[0,100],filmSaturation:[0,1],edgeClarity:[0,1]};
export function resolveTokens(variant='regular', overrides={}) {
  if (!Object.hasOwn(presets,variant)) throw new RangeError('Unknown glass variant');
  const result={...presets[variant]};
  for(const [k,v] of Object.entries(overrides)) {
    if(!Object.hasOwn(limits,k)||!Number.isFinite(v)) throw new TypeError(`Invalid glass token: ${k}`);
    const [lo,hi]=limits[k]; result[k]=Math.max(lo,Math.min(hi,v));
  }
  return result;
}
export function covers(source, target) {
  return source.width>0 && source.height>0 && target.width>0 && target.height>0 && target.left>=source.left-.5 && target.top>=source.top-.5 && target.right<=source.right+.5 && target.bottom<=source.bottom+.5;
}
