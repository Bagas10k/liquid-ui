# Adaptive color and material v0.4.4

## Design rules
- Use clear/regular original surfaces for most controls, frosted when busy content requires separation, tinted for meaningful emphasis, prominent for primary actions, obsidian for intentional dark controls, solid for contrast/accessibility. Destructive red is a semantic host token, not a default palette for every action.
- Color is a coat over existing optics. Keep light and tint separate. Avoid multi-hue decorative gradients, excessive saturation, permanent pulsing or global brightness filters. Foreground icons/text must remain sharp and outside optical/coat layers.
- Use the project's semantic palette, do not duplicate color tokens. If the user has a saved visual preset, preserve existing optical values and add only material tokens for selected components. Use original `attachGlass` for unchanged materials.

## Math (independent approximation, not Apple's internal algorithms)
1. Compression `c = clamp(1 - sqrt(A/A_ref), 0, 1)`; use actual untransformed layout area. `A_ref` is expanded reference area (same units). Keep it stable through morphing; recalibrate when layout breakpoint changes.
2. Smoothstep `S(t)=3t²-2t³` after clamping; `u=S((c-start)/(end-start))`. Zero slope at thresholds avoids abrupt changes. Dark emphasis `w=1-S((L-0.32)/0.38)`.
3. OKLab lightness `L'=clamp(L + u*compressionLight*w + brightnessOffset,0,1)`. Dark colors brighten when contracting; bright colors receive little/no automatic lift. `brightnessOffset` is a separate bounded keyframe track (-.12..+.12) for temporary pulses. No cumulative updates.
4. Three stops: `L'+g`, `L'+.15g`, `L'-.72g`; same chromatic axes before gamut mapping. Convert from OKLab to sRGB; reduce chroma by bisection if outside gamut. Stops interpolate in sRGB for predictable blending; not a full OKLab gradient interpolation. Direction follows the shortest angular difference from authored light direction; use gradientFollow=1 for continuous rotation through a full turn.
5. Blur `B = Bmin + (Bmax-Bmin)(1-u)*blurAdapt`. Use the existing Gaussian backdrop prefilter, preserve edgeClarity and specular. This size-based policy is optional; set blurAdapt=0 and equal min/max for fixed blur. Web fallback CSS blur uses its own units. No foreground blur. For accessibility solid use zero blur.
6. Contrast `(max(Y1,Y2)+.05)/(min(Y1,Y2)+.05)` in linear relative luminance. Conservative bound over all gradient stops and black/white backdrop extrema; if neither foreground achieves 4.5:1, provide opaque backing behind label. With rimReveal, keep label away from exposed rim. Test actual rendering with real content.
7. Rim reveal (web only) lightly insets/feathers the color coat so existing optical rim remains visible. No separate neon border. Very opaque tint deliberately reduces transmission.

## Integration (web)
```js
import {attachColoredGlass, compileTimeline, createTimelinePlayer, legalGeometry} from '@local/liquid-glass';
import '@local/liquid-glass/style.css';
const c=attachColoredGlass(button,{source:backdropCanvas,style:'obsidian',variant:'clear',referenceArea:30000,
  material:{color:'#20242c',compressionLight:.08,gradient:.055,blurMin:4,blurMax:10,rimReveal:2},tokens:existingOpticalTokens});
// Within existing spring or timeline onFrame, after writing actual width/height:
function onFrame(v){
  const g=legalGeometry(v);button.style.width=g.width+'px';button.style.height=g.height+'px';
  c.glass.update({tokens:{radius:g.radius}});
  c.applyFrame({brightnessOffset:v.brightnessOffset??0});
}
// Optional live editing; call c.update({material:{gradient:.04}}).
// Use <span class="lg-color-label">Label</span> as direct child for conservative backing.
// For programmatic state, pass compression:0..1, or omit it for automatic actual area.
// Unmount: c.destroy(). Do not attach original attachGlass again to same target.
```
- `colorMaterialPresets` includes clear, frosted, tinted, prominent, obsidian, solid. `style` separate from optical `variant`. Change style resets the material preset; explicit overrides win. `update` is live, no reload. Existing optical handle available at `.glass`. `referenceArea` can be updated when layout changes.
- `color-material-demo.html` uses actual canvas renderer. Export JSON includes style, material values, lightAngle and keyframe tracks. Apply through `update`/`compileTimeline`, not by overwriting the full host token system. Original optical and scroll-edge labs remain available. Full global Studio remains future work.
- Morphing: actual layout size drives compression; use spring for direct interactions and authored keyframes for deterministic sequences. Apply geometry and material state from same frame callback. Temporary pulse should return to zero; compression lift persists at compact state and reverses when expanding. Respect reduced motion.
- Color coat is per-surface. Shared SDF group has no automatic color-coat support yet. Use independent surfaces or implement/test unified contour before applying a group tint; never overlay multiple tinted borders at interior seams.

## Native
Android `ColorMaterialMath` mirrors core OKLab math; `ColoredGlassSurface` is a source adapter with caller-supplied compression, foreground LocalContentColor and backing; actual layout/motion and semantic clickability supplied by caller. Use `forceOpaque` for accessibility and cross-app overlay. Rim reveal is web-only. Compile and verify SDK/device before release.
iOS `NativeTintedGlassButton` uses native `.glassProminent` or `.glass`, `.tint` and standard accessible fallback. Caller may animate tint via native spring/keyframe. No custom access to Apple private blur/optical parameters. SDK verification required.

## QA
- Test black material at identical compact geometry with lift enabled/disabled, both expansion directions, zero lift, bright palette and dark/light backdrop.
- Verify contrast using actual foreground/geometry, forced colors, reduced motion/transparency, focus and keyboard.
- Inspect actual blur pixels, gradient direction, visible natural optical rim, no seams or excessive rainbow. Verify all affected components at target sizes.
- Read TEST-REPORT.md; report actual backend and native build/device results. Do not claim app-wide live Studio or exact Apple rendering.

References: Apple HIG Color https://developer.apple.com/design/human-interface-guidelines/color ; Materials https://developer.apple.com/design/human-interface-guidelines/materials ; Meet Liquid Glass https://developer.apple.com/videos/play/wwdc2025/219/ . The mathematical policy and values here are independent design choices.
