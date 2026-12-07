/** Independent motion math, inspired by SwiftUI track-based motion; units: seconds internally, ms in timelines. */
export function exactSpring(x,v,target,dt,{stiffness=240,damping=30,mass=1}={}) {
 if(![x,v,target,dt,stiffness,damping,mass].every(Number.isFinite)||dt<0||stiffness<=0||damping<0||mass<=0)throw Error('Invalid spring');
 const y=x-target,a=damping/(2*mass),w2=stiffness/mass,delta=w2-a*a;let p,q;
 if(Math.abs(delta)<1e-7*w2){const b=v+a*y,e=Math.exp(-a*dt);p=e*(y+b*dt);q=e*(b-a*(y+b*dt));}
 else if(delta>0){const w=Math.sqrt(delta),b=(v+a*y)/w,e=Math.exp(-a*dt),c=Math.cos(w*dt),s=Math.sin(w*dt);p=e*(y*c+b*s);q=e*(-a*(y*c+b*s)+w*(-y*s+b*c));}
 else {const d=Math.sqrt(-delta),r1=-w2/(a+d),r2=-a-d,b=(v-r2*y)/(r1-r2),c=y-b,e1=Math.exp(r1*dt),e2=Math.exp(r2*dt);p=b*e1+c*e2;q=r1*b*e1+r2*c*e2;}
 return [target+p,q];
}
export function springFromDuration(duration=.42,bounce=.12){if(!Number.isFinite(duration)||duration<=0||!Number.isFinite(bounce)||bounce<-.5||bounce>.8)throw Error('Invalid spring controls');const z=bounce>=0?1-bounce:1/(1+bounce);const w=2*Math.PI/duration;return {stiffness:w*w,damping:2*z*w,mass:1};}
const modes=new Set(['linear','hold','cubic','spring']);
export function compileTimeline(tracks,{spring={stiffness:240,damping:30,mass:1}}={}){
 if(!tracks||!Object.keys(tracks).length)throw Error('Empty timeline');exactSpring(0,0,1,0,spring);
 const built={};let duration=0;
 for(const [name,frames] of Object.entries(tracks)){
  if(!Array.isArray(frames)||frames.length<2||frames[0].t!==0)throw Error('Track must start at zero and contain two frames');
  const f=frames.map((k,i)=>{const mode=k.mode??'cubic';if(!Number.isFinite(k.t)||!Number.isFinite(k.value)||!modes.has(mode)||(i&&k.t<=frames[i-1].t)||k.t<0||(k.velocity!==undefined&&!Number.isFinite(k.velocity)))throw Error('Invalid keyframe '+name);return {...k,mode};});
  // Tangents in units/sec. Monotonic cubic interpolation; flat at reversals and holds.
  const slope=i=>(f[i+1].value-f[i].value)/((f[i+1].t-f[i].t)/1000);
  const tangents=f.map((k,i)=>{if(k.velocity!==undefined)return k.velocity;if(i===0||i===f.length-1)return 0;const a=slope(i-1),b=slope(i);if(a*b<=0||k.mode==='hold'||f[i+1].mode==='hold')return 0;return 2*a*b/(a+b);});
  built[name]={f,tangents};duration=Math.max(duration,f.at(-1).t);
 }
 function sample(time){if(!Number.isFinite(time))throw Error('Invalid time');const result={};for(const [name,{f,tangents}] of Object.entries(built)){
  if(time<=0){result[name]=f[0].value;continue;}if(time>=f.at(-1).t){result[name]=f.at(-1).value;continue;}
  const j=f.findIndex(k=>k.t>time),a=f[j-1],b=f[j],dt=(b.t-a.t)/1000,u=(time-a.t)/(b.t-a.t),d=b.value-a.value;
  if(b.mode==='hold')result[name]=a.value;else if(b.mode==='linear')result[name]=a.value+d*u;
  else if(b.mode==='spring') { // Endpoint-corrected spring: exact at authored keyframes, carries cubic tangent into/out of segment.
    const [p]=exactSpring(a.value,tangents[j-1],b.value,u*dt,spring),[end,endV]=exactSpring(a.value,tangents[j-1],b.value,dt,spring);const h=u*u*(3-2*u),h11=u*u*(u-1);result[name]=p+(b.value-end)*h+(tangents[j]-endV)*dt*h11;
  }else {const u2=u*u,u3=u2*u;result[name]=(2*u3-3*u2+1)*a.value+(u3-2*u2+u)*dt*tangents[j-1]+(-2*u3+3*u2)*b.value+(u3-u2)*dt*tangents[j];}
 }return result;}
 return {duration,sample};
}
export function createTimelinePlayer(timeline,onFrame,{reducedMotion=()=>globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false,request=cb=>requestAnimationFrame(cb),cancel=id=>cancelAnimationFrame(id),onState=()=>{}}={}){
 let t=0,rate=1,direction=1,raf=null,last=null,playing=false,dead=false;
 function emit(){onFrame(timeline.sample(t),t);onState({time:t,playing,direction,rate,duration:timeline.duration});}
 function stop(){playing=false;if(raf!==null)cancel(raf);raf=null;last=null;}
 function tick(now){raf=null;if(!playing||dead)return;if(reducedMotion())t=direction>0?timeline.duration:0;else if(last!==null)t=Math.max(0,Math.min(timeline.duration,t+(now-last)*rate*direction));last=now;if((direction>0&&t>=timeline.duration)||(direction<0&&t<=0))stop();emit();if(playing&&!dead)raf=request(tick);}
 return {play(dir=1){if(dead)return;if(dir!==1&&dir!==-1)throw Error('Invalid direction');stop();direction=dir;if(reducedMotion()){t=dir>0?timeline.duration:0;emit();return;}if(dir>0&&t>=timeline.duration)t=0;if(dir<0&&t<=0)t=timeline.duration;playing=true;emit();raf=request(tick);},pause(){if(dead)return;stop();emit();},seek(ms){if(dead)return;if(!Number.isFinite(ms))throw Error('Invalid seek');stop();t=Math.max(0,Math.min(timeline.duration,ms));emit();},setRate(n){if(!Number.isFinite(n)||n<=0||n>8)throw Error('Invalid rate');rate=n;last=null;},replace(next){if(dead)return;stop();timeline=next;t=Math.min(t,next.duration);emit();},destroy(){stop();dead=true;},get time(){return t;},get playing(){return playing;}};
}
/** Keep physical dimensions legal even during overshoot. Coordinates are host-local. */
export function legalGeometry(v,{maxWidth=Infinity,maxHeight=Infinity}={}){const width=Math.max(1,Math.min(maxWidth,v.width)),height=Math.max(1,Math.min(maxHeight,v.height));return {...v,width,height,radius:Math.max(0,Math.min(v.radius,width/2,height/2,160))};}
export function motionPreset(name='expand'){
 const track=(a,b,c,d,t=460)=>[{t:0,value:a},{t:Math.round(t*.16),value:b,mode:'cubic'},{t:Math.round(t*.70),value:c,mode:'spring'},{t,value:d,mode:'cubic'}];
 const base={width:track(260,248,399,395),height:track(78,73,119,116),radius:track(39,36,30,32),x:track(0,0,0,0),y:track(0,2,-3,0),contentOpacity:[{t:0,value:1},{t:100,value:0},{t:210,value:0},{t:360,value:1},{t:460,value:1}],lightOffset:track(0,-4,8,0),highlightMultiplier:track(1,1.12,1.15,1),refractionMultiplier:track(1,1.08,1.10,1),gap:track(132,132,132,132)};
 if(name==='expand')return base;
 if(name==='merge')return {...base,width:track(260,260,260,260),height:track(78,78,78,78),radius:track(39,39,39,39),y:track(0,0,0,0),contentOpacity:track(1,1,1,1),gap:track(132,140,74,78)};
 if(name==='press')return {...base,width:track(260,249,264,260,320),height:track(78,72,80,78,320),radius:track(39,36,40,39,320),y:track(0,3,-1,0,320),contentOpacity:track(1,1,1,1,320),lightOffset:track(0,5,-3,0,320),highlightMultiplier:track(1,1.2,1.05,1,320),refractionMultiplier:track(1,1.12,1.03,1,320),gap:track(132,132,132,132,320),x:track(0,0,0,0,320)};
 if(name==='travel')return {...base,width:track(260,250,264,260),height:track(78,74,80,78),radius:track(39,37,40,39),x:track(-60,-64,65,60),y:track(0,2,-2,0),contentOpacity:track(1,1,1,1)};
 throw Error('Unknown motion preset');
}
