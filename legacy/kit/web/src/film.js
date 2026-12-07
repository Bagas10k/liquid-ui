// Artist-calibrated broad RGB response bands; not CIE colorimetry or Apple's shader.
export const filmBands=Object.freeze([[580,610,640],[515,545,575],[430,460,490]].map(Object.freeze));
export function filmSpectrum(opd,roughness,ior,cosT,saturation){
 const spread=2*ior*cosT*roughness;
 const band=w=>{const phase=2*Math.PI/w;return .5-.5*Math.cos(phase*opd)*Math.exp(-.5*(phase*spread)**2);};
 const rgb=filmBands.map(([a,b,c])=>.25*band(a)+.5*band(b)+.25*band(c));
 const gray=.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
 return rgb.map(v=>gray+(v-gray)*saturation);
}
