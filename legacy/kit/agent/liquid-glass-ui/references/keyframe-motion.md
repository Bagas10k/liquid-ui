# Motion standard — v0.4.2

## Design intent
Apple's public SwiftUI documentation describes shared glass containers, stable glass identities, spring animation and keyframe tracks. Reference: https://developer.apple.com/documentation/swiftui/applying-liquid-glass-to-custom-views and https://developer.apple.com/documentation/swiftui/controlling-the-timing-and-movements-of-your-animations . The library's numbers and formulas are independent, not reverse engineered Apple internals.

Choose motion according to task: reactive spring for press, drag, interrupted navigation and rapid open/close; authored keyframes for choreographed entrance, content reveal, menu sequence and demos. Preserve stable semantic control identity, keyboard focus, hit area, original material baseline. Do not animate every parameter at once. Keep content legible, avoid looping decoration and excessive bounce. Reduced motion must snap to final valid state, while preserving the action and layout. Do not blur foreground text or icons. Recompute contour and sample original backdrop when geometry changes.

## Web API
```js
import {createMorph,compileTimeline,createTimelinePlayer,motionPreset,legalGeometry,springFromDuration} from '@local/liquid-glass';
const morph=createMorph({width:56,height:56,radius:28}, v=>{
  const g=legalGeometry(v);
  element.style.width=`${g.width}px`;
  element.style.height=`${g.height}px`;
  glass.update({tokens:{radius:g.radius}});
});
morph.to({width:220,height:64,radius:32}); // retarget retains velocity
// On unmount: morph.destroy();
```
Authored timeline:
```js
const baseline=glass.tokens; // snapshot from host's authoritative token system
const timeline=compileTimeline(motionPreset('expand'),{spring:springFromDuration(.42,.12)});
const player=createTimelinePlayer(timeline,v=>{
  const g=legalGeometry(v,{maxWidth:container.clientWidth});
  element.style.width=`${g.width}px`;
  element.style.height=`${g.height}px`;
  glass.update({tokens:{radius:g.radius,lightAngle:(baseline.lightAngle+v.lightOffset)%360,
    highlight:baseline.highlight*v.highlightMultiplier,refraction:baseline.refraction*v.refractionMultiplier}});
  // Map x/y to host layout, contentOpacity to foreground, gap to shared SDF positions if needed.
});
player.play(); // 1 forward, -1 reverse
// player.seek(210); player.pause(); player.setRate(.5); player.destroy();
```
Use one animation owner per property. Do not run `createMorph`, timeline and CSS transition on the same dimensions simultaneously. To switch a spring to a timeline, stop it; `morph.sync` resets position and velocity without callback. For reactive reversal use `to` instead of reversing a timeline (which flips velocity). Timeline updates should be frame-coalesced; group renderer is synchronous, only update changed shapes. Profile actual device; skip decorative optical motion if frame budget fails. Geometry clamp may alter intended overshoot when there is no room. The sample player uses wall-clock elapsed time, so slow frames may skip intermediate samples.

## Track schema
JSON export: `{version:1,units:'ms',tracks:{width:[{t:0,value:56},{t:200,value:220,mode:'spring'}]},spring:{stiffness:240,damping:30,mass:1}}`. Pass `tracks` and `spring` to compileTimeline; do not execute imported code. Each track starts at 0, has >=2 finite keys, strictly increasing times. A mode on a key controls the segment arriving at that key. Optional velocity is units/sec. Linear/hold can intentionally break velocity continuity; cubic uses sign-aware tangents; spring segments are endpoint-corrected to meet the authored key and tangent, not unmodified physical trajectories. `springFromDuration` maps a virtual oscillation period in seconds and bounce to oscillator parameters; it is not the SwiftUI duration/bounce algorithm. Short segments can alter spring character. Inspect curves rather than assuming exact Apple timing.

Default presets: expand/collapse 460 ms, merge/split 460 ms, press/release 320 ms, travel/indicator 460 ms. Reverse retraces the timeline. In expand, content fades independently; material light and refraction briefly modulate existing tokens, returning to baseline. Merge modifies group gap; group optical field recalculates SDF. Track editor allows key insertion/removal, timing/value/mode edits, Apply, play/pause/reverse, scrub, speed, spring period/bounce, export. No full app-wide inspector or auto-write to source files. Import JSON by passing data to compileTimeline in host code. No custom path/SVG morph or gesture recorder in this release.

## Native
SwiftUI uses `GlassEffectContainer`, stable IDs, `.spring` and `keyframeAnimator` with independent native tracks. Preserve system-controlled glass; do not map private optical coefficients to Apple. Android `KeyframedGlassSurface` demonstrates a shared playhead and legal geometry/material tokens; `GlassTrack` supports hold, linear, smoothstep only. `MorphGlassSurface` remains native spring option. No SDK builds or native runtime tests performed here. Do not claim JSON parity, native editor or native spring timeline parity.

## Gates
Check keyframe exactness, continuity where intended, 30/60/120 Hz math, interrupted reactive spring, legal dimensions, reverse/pause/scrub, reduced motion, original material values after motion, group contour, keyboard and focus, resource disposal, frame times. Run npm test and web/tests/motion-browser.py with Chromium. Use native SDK/real device tests before release.
