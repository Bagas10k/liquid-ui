import {createBlurPrefilter} from './blur.js';
import {clamp,smooth,shapeField,lightVector,opticalField,spectralField,dispersionFactors,spectralComposite} from './optics.js';
export function createCpuRenderer(canvas){
 const ctx=canvas.getContext('2d');if(!ctx)throw Error('Canvas 2D unavailable');
 const prefilter=createBlurPrefilter();let rawPixels=null,filteredPixels=null,lastFiltered=null;
 return {dispose(){prefilter.dispose();rawPixels=filteredPixels=lastFiltered=null;},draw(source,s,t,token,dark,dpr,{shapes=null,merge=0,sourceVersion=null,pixelBudget=85000}={}){
  const prep=prefilter.prepare(source,s,sourceVersion,token.blur),sw=prep.raw.width,sh=prep.raw.height;
  if(!rawPixels||prep.changed)rawPixels=prep.raw.getContext('2d').getImageData(0,0,sw,sh).data;
  if(prep.filtered===prep.raw)filteredPixels=rawPixels;
  else if(!filteredPixels||prep.blurChanged||lastFiltered!==prep.filtered)filteredPixels=prep.filtered.getContext('2d').getImageData(0,0,sw,sh).data;
  lastFiltered=prep.filtered;
  const scale=Math.min(dpr,Math.sqrt(pixelBudget/(t.width*t.height))),w=Math.max(1,Math.floor(t.width*scale)),h=Math.max(1,Math.floor(t.height*scale));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
  const frame=ctx.createImageData(w,h),out=frame.data,ox=t.left-s.left,oy=t.top-s.top,field=shapeField(shapes??[{x:t.width/2,y:t.height/2,width:t.width,height:t.height,radius:token.radius}],merge),L=lightVector(token.lightAngle,token.lightElevation),base=dark?[25.5,30.6,38.25]:[249.9,252.45,255];
  function sample(x,y,c,input){const fx=clamp((x+ox)*sw/s.width-.5,0,sw-1),fy=clamp((y+oy)*sh/s.height-.5,0,sh-1),ix=Math.floor(fx),iy=Math.floor(fy),jx=Math.min(ix+1,sw-1),jy=Math.min(iy+1,sh-1),a=fx-ix,b=fy-iy;return (input[(iy*sw+ix)*4+c]*(1-a)+input[(iy*sw+jx)*4+c]*a)*(1-b)+(input[(jy*sw+ix)*4+c]*(1-a)+input[(jy*sw+jx)*4+c]*a)*b;}
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=(i+.5)*t.width/w,y=(j+.5)*t.height/h,d=field(x,y),k=(j*w+i)*4;const alpha=shapes?1-smooth(-.75/scale,.75/scale,d):1;if(alpha<=0)continue;let nx=field(x+.5,y)-field(x-.5,y),ny=field(x,y+.5)-field(x,y-.5);const len=Math.max(Math.hypot(nx,ny),.001);nx/=len;ny/=len;const f=opticalField(d,nx,ny,token,L),spectral=spectralField(f,nx,ny,token,L);
   for(let c=0;c<3;c++){const disp=dispersionFactors[c]*token.dispersion;const sx=x+f.dx*(1+disp*f.edge),sy=y+f.dy*(1+disp*f.edge);let v=sample(sx,sy,c,filteredPixels);const clarity=token.edgeClarity*f.edge;if(clarity>0&&filteredPixels!==rawPixels)v+=(sample(sx,sy,c,rawPixels)-v)*clarity;v=v*(1-token.tint)+base[c]*token.tint;const env=token.environment*f.edge*f.fresnel;v=v*(1-env)+sample(x+nx*token.edge*.85,y+ny*token.edge*.85,c,rawPixels)*env;out[k+c]=spectralComposite((v*(1-f.shine)+255*f.shine)*f.shade,c,spectral);}out[k+3]=alpha*255;
  }ctx.putImageData(frame,0,0);
 }};
}
