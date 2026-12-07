import test from 'node:test';import assert from 'node:assert/strict';
import {resolveTokens} from '../src/tokens.js';
import {opticalField,lightVector,spectralField,spectralComposite,dispersionFactors,shapeField} from '../src/optics.js';
const t=resolveTokens('clear');
function evaluate(d,nx,ny,angle,token=t){const L=lightVector(angle,35);return spectralField(opticalField(d,nx,ny,token,L),nx,ny,token,L);}
test('spectral token validation and fallback off',()=>{assert.equal(resolveTokens('opaque').iridescence,0);assert.equal(resolveTokens('opaque').scattering,0);assert.equal(resolveTokens('clear',{iridescence:3}).iridescence,.65);assert.throws(()=>resolveTokens('clear',{filmIor:NaN}));});
test('disabled spectral mode preserves original channel exactly',()=>{const s=evaluate(-.5,1,0,0,{...t,iridescence:0,scattering:0});for(let c=0;c<3;c++)assert.equal(spectralComposite(123,c,s),123);});
test('only edges colored, center remains unchanged',()=>{assert.equal(evaluate(-60,1,0,0).amount,0);assert.equal(evaluate(-60,1,0,0).scatter,0);assert.ok(evaluate(-.5,1,0,0).amount>0);assert.equal(evaluate(-.5,1,0,0,{...t,edge:0}).amount,0);});
test('direction changes spectral strength and hue; film thickness changes hue',()=>{const a=evaluate(-.5,1,0,0),b=evaluate(-.5,1,0,180);assert.ok(a.amount>b.amount);assert.notDeepEqual(a.rgb,b.rgb);assert.notDeepEqual(a.rgb,evaluate(-.5,1,0,0,{...t,filmThickness:440}).rgb);});
test('bounded output across light angles and normals',()=>{for(let angle=-180;angle<=180;angle+=15)for(let n=0;n<360;n+=15){const s=evaluate(-1,Math.cos(n*Math.PI/180),Math.sin(n*Math.PI/180),angle);for(let c=0;c<3;c++){const v=spectralComposite(180,c,s);assert.ok(Number.isFinite(v)&&v>=0&&v<=255);}}assert.ok(dispersionFactors[2]>dispersionFactors[1]&&dispersionFactors[1]>dispersionFactors[0]);});
test('morph field recomputes spectral edge as shapes merge',()=>{const shapes=g=>[{x:-g/2,y:0,width:40,height:40,radius:20},{x:g/2,y:0,width:40,height:40,radius:20}];const f=shapeField(shapes(48),20),g=shapeField(shapes(20),20);const d1=f(0,0),d2=g(0,0);assert.ok(d2<d1);assert.ok(evaluate(d1,1,0,0).amount>evaluate(d2,1,0,0).amount);});
