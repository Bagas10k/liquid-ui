export const vertex=`attribute vec2 a_pos; void main(){gl_Position=vec4(a_pos,0.,1.);}`;
export const fragment=`precision highp float;
uniform sampler2D u_source,u_filtered;
uniform vec2 u_size,u_pixels,u_sourceSize,u_origin;
uniform float u_radius,u_refract,u_edge,u_blur,u_tint,u_highlight,u_ior,u_curvature,u_dispersion,u_shininess,u_fresnel,u_rimWidth,u_shade,u_environment;
uniform vec3 u_color,u_light;
uniform int u_count;
uniform float u_merge;
uniform vec4 u_shape0,u_shape1,u_shape2,u_shape3,u_radii;
uniform float u_iridescence,u_filmThickness,u_filmVariation,u_filmIor,u_spectralWidth,u_scattering,u_filmRoughness,u_filmSaturation,u_edgeClarity;
float sd(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float unite(float a,float b){if(u_merge<=0.)return min(a,b);float k=max(u_merge,.001),h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float one(vec2 p,vec4 q,float r){return sd(p-q.xy,q.zw,min(r,min(q.z,q.w)));}
float field(vec2 p){if(u_count==0)return sd(p-u_size*.5,u_size*.5,min(u_radius,min(u_size.x,u_size.y)*.5));float d=one(p,u_shape0,u_radii.x);if(u_count>1)d=unite(d,one(p,u_shape1,u_radii.y));if(u_count>2)d=unite(d,one(p,u_shape2,u_radii.z));if(u_count>3)d=unite(d,one(p,u_shape3,u_radii.w));return d;}
vec3 sampleAt(vec2 p){return texture2D(u_source,clamp((p+u_origin)/u_sourceSize,0.,1.)).rgb;}
vec3 blurred(vec2 s,float e){vec2 uv=clamp((s+u_origin)/u_sourceSize,0.,1.);return mix(texture2D(u_filtered,uv).rgb,texture2D(u_source,uv).rgb,u_edgeClarity*e);}
vec3 filmBand(float opd,float spread,vec3 w){vec3 p=6.283185307/w;return .5-.5*cos(p*opd)*exp(-.5*p*p*spread*spread);}
void main(){vec2 p=vec2(gl_FragCoord.x/u_pixels.x,1.-gl_FragCoord.y/u_pixels.y)*u_size,c=p-u_size*.5,h=u_size*.5;float r=min(u_radius,min(h.x,h.y));float d=field(p),depth=max(-d,0.);float aa=.75*max(u_size.x/u_pixels.x,u_size.y/u_pixels.y);float alpha=u_count==0?1.:1.-smoothstep(-aa,aa,d);if(alpha<=0.){gl_FragColor=vec4(0.);return;}float e=1.-clamp(depth/max(u_edge,.001),0.,1.);vec2 n=vec2(field(p+vec2(.5,0.))-field(p-vec2(.5,0.)),field(p+vec2(0.,.5))-field(p-vec2(0.,.5)));n/=max(length(n),.001);
float tilt=u_edge>0.?sin(e*1.5707963)*u_curvature:0.;vec3 N=normalize(vec3(n*tilt,1.));float eta=1./u_ior;float ct=sqrt(max(0.,1.-eta*eta*(1.-N.z*N.z)));vec2 delta=-n*u_refract*max(0.,ct-eta*N.z)*tilt*2.;vec2 s=p+delta;vec3 col=blurred(s,e);if(u_dispersion>0.){col.r=blurred(s-delta*u_dispersion*e*.65,e).r;col.b=blurred(s+delta*u_dispersion*e,e).b;}
float f0=pow((u_ior-1.)/(u_ior+1.),2.);float fres=f0+(1.-f0)*pow(1.-N.z,5.);float spec=pow(max(0.,dot(N,normalize(u_light+vec3(0.,0.,1.)))),u_shininess);float rim=(1.-smoothstep(0.,u_rimWidth,depth))*max(0.,dot(n,u_light.xy));float shine=clamp(u_highlight*(spec*e*.65+rim*.85)+fres*u_fresnel*e,0.,.85);vec3 env=sampleAt(p+n*u_edge*.85);col=mix(col,u_color,u_tint);col=mix(col,env,u_environment*e*fres);col=mix(col,vec3(1.),shine);col*=1.-u_shade*e*max(0.,-dot(n,u_light.xy));if(u_edge>0. && e>0. && (u_iridescence>0. || u_scattering>0.)){
 float facing=clamp(dot(N,u_light),0.,1.),cosT=sqrt(max(0.,1.-(1.-facing*facing)/(u_filmIor*u_filmIor)));
 float direction=clamp(.5+.5*dot(n,u_light.xy),0.,1.);
 float thickness=u_filmThickness+u_filmVariation*(.65*direction+.35*(1.-e));
 float opd=2.*u_filmIor*thickness*cosT;
 float spread=2.*u_filmIor*cosT*u_filmRoughness;vec3 spectral=.25*filmBand(opd,spread,vec3(580.,515.,430.))+.5*filmBand(opd,spread,vec3(610.,545.,460.))+.25*filmBand(opd,spread,vec3(640.,575.,490.));spectral=mix(vec3(dot(spectral,vec3(.2126,.7152,.0722))),spectral,u_filmSaturation);
 float amount=u_iridescence*(1.-smoothstep(0.,u_spectralWidth,depth))*(.18+.82*direction)*(.45+.55*e);
 float scatter=u_scattering*(1.-smoothstep(0.,u_spectralWidth*2.5,depth))*direction*e;
 col=mix(col,vec3(1.),scatter);col=mix(col,vec3(.48)+.52*spectral,amount);
 }gl_FragColor=vec4(col,alpha);}`;
