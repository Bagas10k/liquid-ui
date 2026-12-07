/** Gaussian backdrop prefilter in source pixel coordinates. Browser-native convolution;
 * opaque edge extension avoids transparent/dark fringes. No foreground pixels are blurred.
 * The source must be readable and opaque, as required by the existing backdrop contract. */
export function blurSigma(legacyBlur){return legacyBlur*Math.sqrt(.48);}
export function createBlurPrefilter(){
 const raw=document.createElement('canvas'),pad=document.createElement('canvas'),filtered=document.createElement('canvas');
 const rc=raw.getContext('2d',{willReadFrequently:true}),pc=pad.getContext('2d'),fc=filtered.getContext('2d',{willReadFrequently:true});
 if(!rc||!pc||!fc||!('filter' in fc))throw Error('Gaussian canvas filter unavailable');
 let key=null,blurKey=null;
 function prepare(source,s,version,blur){
  const scale=Math.min(1,1024/Math.max(s.width,s.height)),w=Math.max(1,Math.round(s.width*scale)),h=Math.max(1,Math.round(s.height*scale));
  const changed=version===null||!key||key.source!==source||key.version!==version||key.w!==w||key.h!==h;
  if(changed){raw.width=w;raw.height=h;rc.drawImage(source,0,0,w,h);key={source,version,w,h};blurKey=null;}
  const sigma=blurSigma(blur)*Math.sqrt(w/s.width*h/s.height);
  if(sigma<.01)return {raw,filtered:raw,changed,blurChanged:changed||blurKey!==0};
  const blurChanged=changed||blurKey!==sigma;
  if(blurChanged){
   const m=Math.ceil(sigma*4)+2;pad.width=w+2*m;pad.height=h+2*m;
   pc.imageSmoothingEnabled=false;
   // Stretch only the outermost texels into the halo, including all four corners.
   const xs=[[0,1,0,m],[0,w,m,w],[w-1,1,m+w,m]],ys=[[0,1,0,m],[0,h,m,h],[h-1,1,m+h,m]];
   for(const [sx,sw,dx,dw] of xs)for(const [sy,sh,dy,dh] of ys)pc.drawImage(raw,sx,sy,sw,sh,dx,dy,dw,dh);
   filtered.width=w;filtered.height=h;fc.filter=`blur(${sigma}px)`;fc.drawImage(pad,-m,-m);fc.filter='none';blurKey=sigma;
  }
  return {raw,filtered,changed,blurChanged};
 }
 return {prepare,dispose(){raw.width=pad.width=filtered.width=1;raw.height=pad.height=filtered.height=1;key=null;blurKey=null;}};
}
