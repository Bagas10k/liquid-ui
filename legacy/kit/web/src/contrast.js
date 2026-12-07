const linear=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;};
export function relativeLuminance(rgb){return .2126*linear(rgb[0])+.7152*linear(rgb[1])+.0722*linear(rgb[2]);}
export function contrastRatio(a,b){const x=relativeLuminance(a),y=relativeLuminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
/** Samples are an estimate, never proof of contrast over every text pixel. */
export function chooseForeground(samples,{minimum=4.5,dark=[19,27,39],light=[247,248,250]}={}){
 if(!samples.length)return {foreground:'dark',backing:true,ratio:null};
 const d=Math.min(...samples.map(s=>contrastRatio(dark,s))),l=Math.min(...samples.map(s=>contrastRatio(light,s)));return {foreground:d>=l?'dark':'light',backing:Math.max(d,l)<minimum,ratio:Math.max(d,l)};
}
export function estimateBackdrop(frame,rect){if(!frame)return chooseForeground([]);try{const c=document.createElement('canvas');c.width=c.height=8;const ctx=c.getContext('2d',{willReadFrequently:true}),s=frame.rect,im=frame.image,w=im.videoWidth||im.naturalWidth||im.width,h=im.videoHeight||im.naturalHeight||im.height;ctx.drawImage(im,(rect.left-s.left)*w/s.width,(rect.top-s.top)*h/s.height,rect.width*w/s.width,rect.height*h/s.height,0,0,8,8);const a=ctx.getImageData(0,0,8,8).data,samples=[];for(let i=0;i<a.length;i+=4){if(a[i+3]!==255)return chooseForeground([]);samples.push([a[i],a[i+1],a[i+2]]);}return chooseForeground(samples);}catch{return chooseForeground([]);}}
