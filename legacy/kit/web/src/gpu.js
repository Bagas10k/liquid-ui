import {createBlurPrefilter} from './blur.js';
import {vertex,fragment} from './shader.js';
import {lightVector} from './optics.js';
export function createRenderer(canvas){
  const gl=canvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false,depth:false,stencil:false});
  if(!gl) throw Error('WebGL unavailable');
  const shaders=[]; let program,buffer,texture,filteredTexture,prefilter;let lastFiltered=null;
  const dispose=()=>{if(texture)gl.deleteTexture(texture);if(filteredTexture)gl.deleteTexture(filteredTexture);prefilter?.dispose();if(buffer)gl.deleteBuffer(buffer);if(program)gl.deleteProgram(program);shaders.forEach(s=>gl.deleteShader(s));};
  try {
    for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const s=gl.createShader(type); shaders.push(s); gl.shaderSource(s,src);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
    }
    program=gl.createProgram();shaders.forEach(s=>gl.attachShader(program,s));gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    const a=gl.getAttribLocation(program,'a_pos');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
    function makeTexture(unit){gl.activeTexture(unit);const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return tex;}
    texture=makeTexture(gl.TEXTURE0);filteredTexture=makeTexture(gl.TEXTURE1);prefilter=createBlurPrefilter();
    const names=['source','filtered','filmRoughness','filmSaturation','edgeClarity','size','pixels','sourceSize','origin','radius','refract','edge','blur','tint','highlight','color','light','ior','curvature','dispersion','shininess','fresnel','rimWidth','shade','environment','iridescence','filmThickness','filmVariation','filmIor','spectralWidth','scattering','count','merge','shape0','shape1','shape2','shape3','radii'];
    const u=Object.fromEntries(names.map(n=>[n,gl.getUniformLocation(program,'u_'+n)]));gl.uniform1i(u.source,0);gl.uniform1i(u.filtered,1);
    return {dispose, draw(source,s,t,token,dark,dpr,{shapes=null,merge=0,sourceVersion=null,pixelBudget=260000}={}){
      const scale=Math.min(dpr,Math.sqrt(pixelBudget/(t.width*t.height))); const w=Math.max(1,Math.floor(t.width*scale)),h=Math.max(1,Math.floor(t.height*scale));
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
      gl.viewport(0,0,w,h);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
      const prep=prefilter.prepare(source,s,sourceVersion,token.blur);
      function upload(unit,tex,image){gl.activeTexture(unit);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);if(gl.getError()!==gl.NO_ERROR)throw Error('Backdrop upload failed');}
      if(prep.changed)upload(gl.TEXTURE0,texture,prep.raw);
      if(prep.blurChanged||prep.filtered!==lastFiltered)upload(gl.TEXTURE1,filteredTexture,prep.filtered);
      lastFiltered=prep.filtered;
      gl.uniform2f(u.size,t.width,t.height);gl.uniform2f(u.pixels,w,h);gl.uniform2f(u.sourceSize,s.width,s.height);gl.uniform2f(u.origin,t.left-s.left,t.top-s.top);
      for(const [name,key] of [['radius','radius'],['refract','refraction'],['edge','edge'],['blur','blur'],['tint','tint'],['highlight','highlight']])gl.uniform1f(u[name],token[key]);
      for(const key of ['ior','curvature','dispersion','shininess','fresnel','rimWidth','shade','environment','iridescence','filmThickness','filmVariation','filmIor','spectralWidth','scattering','filmRoughness','filmSaturation','edgeClarity'])gl.uniform1f(u[key],token[key]);
      gl.uniform1i(u.count,shapes?.length??0);gl.uniform1f(u.merge,merge);
      const radii=[0,0,0,0];for(let i=0;i<4;i++){const q=shapes?.[i];if(q){gl.uniform4f(u['shape'+i],q.x,q.y,q.width/2,q.height/2);radii[i]=q.radius;}else gl.uniform4f(u['shape'+i],0,0,0,0);}gl.uniform4f(u.radii,...radii);
      gl.uniform3f(u.light,...lightVector(token.lightAngle,token.lightElevation));
      gl.uniform3f(u.color,...(dark?[.10,.12,.15]:[.98,.99,1.]));gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      if(gl.getError()!==gl.NO_ERROR)throw Error('Optical draw failed');
    }};
  }catch(e){dispose();throw e;}
}
