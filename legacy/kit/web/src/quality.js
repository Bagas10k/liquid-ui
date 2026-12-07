/** Adaptive output pixel budget; records CPU-side draw time, not GPU completion or FPS. */
export function createQualityController({mode='adaptive',targetMs=12}={}){
 if(!['adaptive','high','balanced','low'].includes(mode)||!Number.isFinite(targetMs)||targetMs<=0)throw Error('Invalid quality policy');
 const caps={webgl:260000,canvas2d:85000},factor={high:1,balanced:.65,low:.3,adaptive:1};
 const state={};function slot(b){return state[b]??=( {budget:Math.round(caps[b]*factor[mode]),ema:0,count:0,slow:0,fast:0} );}
 return {budget(b){return slot(b).budget;},record(ms,b){if(!Number.isFinite(ms)||ms<0)return;const s=slot(b);s.count++;s.ema=s.count===1?ms:s.ema*.8+ms*.2;if(mode!=='adaptive')return;if(s.ema>targetMs){s.slow++;s.fast=0;}else if(s.ema<targetMs*.55){s.fast++;s.slow=0;}else{s.slow=0;s.fast=0;}if(s.slow>=3){s.budget=Math.max(6000,Math.round(s.budget*.7));s.slow=0;}if(s.fast>=30){s.budget=Math.min(caps[b],Math.round(s.budget*1.15));s.fast=0;}},snapshot(){return JSON.parse(JSON.stringify(state));}};
}
