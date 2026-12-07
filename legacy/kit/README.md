# Liquid Glass Kit v0.4.4 — Adaptive Color & Material Engine
Library source + AI agent skill for Apple-inspired optical UI. Local/private package, not published to npm/Maven. Original approximation; no Apple assets or proprietary renderer. This kit implements actual pixel sampling of controlled backdrops, not merely blur.

## v0.4.4: color, compression and adaptive gradient
- `attachColoredGlass` wraps the original optical renderer with optional color coat. Six material presets, OKLab lightness and gamut-safe stops, geometry-driven dark lift, gradient direction, adaptive blur, optical rim reveal and conservative foreground backing.
- `color-material-demo.html`: choose material, pick color, tune 13 controls, scrub/play/reverse shrink timeline, export JSON. Existing optics, blur, film, motion and Scroll Edge labs are preserved. No app-wide Studio yet.
- Native: Kotlin pure math smoke tested; Compose source adapter and SwiftUI native tinted button added, native SDK builds not verified. See `agent/liquid-glass-ui/references/color-material.md` for formulas, integration and QA.
- `npm --prefix web test` and `python web/tests/color-material-browser.py` verify web. `python build-color-material.py` regenerates standalone demo. Original optical math unchanged.

## v0.4.3: scroll edge upgrade
- New independent `attachScrollEdge(viewport, scroller, options)` module with real backdrop blur, soft/hard/none, four edges (web LTR for horizontal), activation, live updates, cleanup and accessibility fallback.
- Open `scroll-edge-demo.html` for real scrolling, sliders, light/dark and JSON export. Existing `demo.html` still contains optical and motion lab.
- Native source: Android `GlassScrollEdgeOverlay` with app-owned bitmap crossfade or tint fallback; SwiftUI `glassScrollEdge` native API. Neither compiled here.
- See `agent/liquid-glass-ui/references/scroll-edge.md` for usage, constraints and QA. The developer panels remain standalone, not global Studio.

## v0.4.2: motion upgrade
- Exact closed-form damped spring (under/critical/overdamped) replaces numerical stepping, preserving the `createMorph` API and reactive velocity on retarget. Existing 64 ms delta cap avoids huge jumps on tab resume; this is not an Apple timing clone.
- `compileTimeline`, `createTimelinePlayer`, `motionPreset`, `legalGeometry`, `springFromDuration`: independent tracks, cubic tangents, endpoint-corrected spring, linear and hold interpolation, seek/pause/reverse/speed, reduced motion. Track times are milliseconds, velocities per second. Direction reversal retraces positions but reverses velocity; use reactive spring for gestures.
- Demo: editable keyframe table, curve, playhead, four presets, live spring controls and JSON export. It uses the original optical renderer, not a preview illustration. It is a standalone web lab, not the proposed app-wide Studio.
- Native reference sources: SwiftUI `NativeGlassKeyframeExample` and Android `KeyframedGlassSurface`. Native versions are not feature-equivalent to the web timeline; not compiled here. See `agent/liquid-glass-ui/references/keyframe-motion.md` and `TEST-REPORT.md`.

## v0.4.1: focused material upgrade
- Web: continuous browser Gaussian prefilter with replicated edge halo; raw and blurred textures remain separate. Blur affects backdrop only, not foreground or contour highlights. Cached by source revision and radius. For unversioned inputs re-filter each draw. `blur` retains the approximate variance calibration of the original 9-tap kernel, with Gaussian sigma = blur × √0.48 in CSS px; range 0–48.
- Film: nine wavelength samples across three broad RGB response bands, Gaussian thickness-variation damping (`filmRoughness`, nm) and achromatic-to-colored mixing (`filmSaturation`). Independent artist model, not physically complete thin-film simulation. Original lens, directional highlight and Fresnel equations unchanged.
- `edgeClarity` (0–1) blends the original refracted sample back near the contour without changing its displacement. Set 0 for uniformly frosted glass. Defaults: 0.15, film roughness 18 nm, saturation 0.85.
- Demo starts with the user's screenshot values for the existing optical controls. Includes live sliders and JSON preset export. It is a standalone material lab, not the proposed application-wide Studio.
- Android source: 5×5 approximate Gaussian AGSL kernel and matching film controls; API 31/32 RenderEffect fallback includes halo and zero-blur bypass. Large native blur still needs device testing; no web/native pixel parity guarantee. Apple remains native; custom parameters cannot be passed to Apple's private renderer.
- For app integration: `glass.update({tokens:{blur:12,edgeClarity:.2,filmRoughness:24,filmSaturation:.7}})`. Persist exported tokens in the project's authoritative design token system. CSS fallback and native iOS are not custom optical renderers.

## Capabilities
- Web: GPU GLSL renderer + bounded CPU Canvas 2D optical renderer; CSS translucent and solid fallback. Rounded-rectangle signed distance field, contour-dependent displacement, cached Gaussian backdrop prefilter with edge clarity, beveled lens normal, Snell-inspired bending, Schlick-style Fresnel, directional specular, tint, subtle chromatic separation and environmental color sampling. Foreground remains ordinary DOM. Clear/regular/opaque presets; explicit light/dark theme. CSS press/focus/reduced-motion styles.
- Android: source Gradle module, AGSL RuntimeShader on API 33+, explicit bitmap provider contract, actual bitmap blur fallback on API 31–32, solid Material3 fallback on API 29–30 or unavailable/uncovered backdrop. Compose surface and button. Not a compiled AAR.
- iOS: SwiftUI reference adapter using Apple's native APIs on iOS 26+, material fallback, and reduced-transparency handling. No custom Apple renderer.
- Agent: AGENTS.md, previous skill and references; token integration instructions and QA gates.

## Web quick start (vanilla JS, Laravel/Vite, React, Vue)
Copy `web/` into e.g. `libs/liquid-glass` and use your existing bundler. Or install locally with `npm install ./libs/liquid-glass` (run from consuming project). No runtime npm dependencies.

```html
<!-- Source and target are in the same visible, untransformed scene. -->
<div class="scene" style="position:relative">
  <canvas id="background" style="display:block;width:100%;height:320px"></canvas>
  <nav id="toolbar" style="position:absolute;left:16px;right:16px;bottom:16px;padding:16px">
    <button class="lg-label lg-control">Home</button>
    <button class="lg-label lg-control">Search</button>
  </nav>
</div>
```
```js
import { attachGlass } from '@local/liquid-glass';
import '@local/liquid-glass/style.css';
// Draw the real scene into the source canvas before mounting the glass.
const source = document.querySelector('#background');
const glass = attachGlass(document.querySelector('#toolbar'), {
  source, variant: 'regular', theme: 'light',
  tokens: {refraction: 12, blur: 3}, onError: console.warn
});
// After drawing a new scene frame, or moving the target via app layout:
glass.invalidate();
// On theme changes:
glass.update({theme: 'dark'});
// On component unmount:
// glass.destroy();
```
If `source` is null, CSS blur (C) or opaque (D) is selected. This is the correct path for arbitrary DOM backgrounds such as a Laravel table. Never pass an unrelated canvas just to get tier B. The source must be opaque, CORS-readable, fully cover the target, fill its display rect (no object-fit cropping), and depict the actual visible underlying content. No transformed ancestors or borders/padding on target that change the renderer coordinate origin; put border/padding on inner content where appropriate (padding inside a borderless target is supported). Images and video frames are observed where available; canvas drawing and arbitrary target movement require explicit invalidation unless supplied via a registered provider. `render()` is synchronous; `invalidate()` coalesces requests in one animation frame. `tier` is B/C/D and `backend` is webgl/canvas2d/none. CSS fallback colors, shadows, focus and motion can be overridden by your authoritative tokens. Optical numeric overrides are validated/clamped.

React/Vue: call `attachGlass` after DOM mount, use a ref for target/source and return `destroy()` from cleanup. For ordinary DOM content use `source:null`. Do not attach the same target twice. For many controls, prefer one shared glass toolbar around semantic buttons. `onError` should not throw. CSS forced colors / high contrast / reduced transparency (when browser supports it) choose opaque. For explicit user accessibility toggles use variant opaque. Optional `adaptiveContrast:true` estimates foreground from sampled backdrop; use `.lg-label` or host solid backing for reliable contrast.

### Demo and tests
`demo.html` is a self-contained local lab; open it in a desktop browser. Alternatively from web/ run `python -m http.server 8000` and open `/demo/`. `npm test` runs Node unit tests. Optional `python tests/browser.py` needs Playwright + Chromium (default executable `/usr/bin/chromium`). The smoke test inlines modules for sandbox compatibility. GPU smoke test requires a WebGL-capable browser. It exercises actual rendered pixels, source invalidation and fallbacks, not Apple visual parity.

## Android quick start
Copy `android/glass` into your existing Android project as module `:glass`, use the host's AGP/Kotlin/Compose BOM conventions instead of duplicating version declarations, `include(":glass")` in settings and `implementation(project(":glass"))` in app dependencies. Standalone module project requires Gradle 8.9, JDK 17, Android SDK 35 and internet for Maven dependencies; run `gradle :glass:assembleDebug` from `android/`. No Gradle wrapper or AAR included. The host may use a newer compile SDK/target SDK.

```kotlin
import dev.liquidglass.*
// `frame` is an opaque Bitmap of the ACTUAL app-owned backdrop, already rendered separately.
// `rootBounds` is androidx.compose.ui.geometry.Rect in root physical pixels.
val source = GlassBackdrop(frame, rootBounds, revision = frameVersion)
GlassSurface(backdrop = source, variant = GlassVariant.Clear, dark = isDarkTheme,
    forceOpaque = userPrefersOpaque) {
    // Put existing native Compose controls here; keep foreground contrast safe.
}
```
When the app has no correct frame, pass `backdrop=null`, and the library draws a solid fallback. The app can supply a bitmap directly or opt in to `GlassBackdropHost` for registered Compose background capture. Do not read other applications, do not perform screen recording without explicit user authorization, and don't attempt cross-app refraction in an overlay. Root bounds must represent the exact destination rect of the bitmap, no rotation or clipping discrepancies. Use immutable frames and throttle updates; creating new shaders/bitmap uploads each frame may be costly. Reuse static frames where possible. This module has not been compiled against Android SDK in this environment. Test API 29, 32, 33 and current target devices, hardware acceleration and actual contrast before deployment.

## Apple
Copy apple/GlassSurface.swift into an iOS app using Xcode with the iOS 26 SDK or later. Prefer native system toolbars and tabs; adapter is for small custom controls. Use Apple's `GlassEffectContainer` for related native effects where appropriate. Swift source has not been compiled here.

## Known limits / decisions
- Not a pixel-perfect Apple clone. Web shared GPU/CPU contour and Android AGSL source support up to four shapes; Android group source is not compiled here. Registered backdrop capture and optional sampled luminance estimation are available; general compositor capture is not. Lighting is an artistic optical approximation, not physical ray tracing. Blur is 9-tap rather than a full Gaussian. Web source pixels are treated as opaque.
- CPU path is limited to ~85k output pixels (default shared group 45k) and 1024px source edge, suitable for static/sparsely updated controls, not guaranteed real-time. GPU per-surface contexts still require device profiling; registered sources cache by revision. No GPU timing claim. If GPU initialization fails, a fresh Canvas 2D is created; CSS fallback remains available if CPU rendering fails.
- Existing token authority wins. Presets are tuning defaults, not official Apple constants. Public distribution, licensing choices, CI configuration and a browser CPU benchmark are provided; native execution and real device benchmarking are left to the project owner.

## Official API references
- https://developer.android.com/reference/android/graphics/RuntimeShader
- https://developer.android.com/develop/ui/compose/graphics/draw/brush
- https://developer.apple.com/documentation/swiftui/applying-liquid-glass-to-custom-views

## v0.2 — directional optical material and morph API
The optical normal is derived from the bevel profile and SDF gradient. IOR controls Snell-inspired direction; travel is artistic, not a full optical volume. Fresnel is a Schlick approximation. Specular uses a half vector, light angle/elevation and shininess. Ambient color is a nearby backdrop sample, not an HDR environment map. Subtle dispersion is optional and off is preferable for text-heavy scenes. GPU and CPU share the same intent but may differ in sampling and precision. Direction uses screen coordinates: 0° right, 90° down, -90° up. Values are independently designed, not Apple constants.

```js
import {attachGlass, createMorph, bindGlassLight, setGlassTilt, createGlassGroup} from '@local/liquid-glass';
const g=attachGlass(surface,{source:backdrop,variant:'clear',tokens:{ior:1.46,curvature:1.65,lightAngle:-125,lightElevation:35,highlight:.58,dispersion:.015}});
const morph=createMorph({width:56,height:56,radius:28}, v=>{
  surface.style.width=`${Math.max(1,v.width)}px`;
  surface.style.height=`${Math.max(1,v.height)}px`;
  g.update({tokens:{radius:v.radius}}); // partial token update; redraw from the actual new geometry
});
morph.to({width:280,height:112,radius:30});
const stopLight=bindGlassLight(surface,g); // optional pointer follow, no sensor permission
// Alternatively setGlassTilt(g, normalizedX, normalizedY) using host-authorized sensor input.
// Do not run both light controllers simultaneously.
// On unmount: stopLight(); morph.destroy(); g.destroy();
```
`createMorph` is a numeric spring controller, not an automatic FLIP/layout library. It preserves velocity when redirected, coalesces into RAF, stops at rest, snaps on reduced-motion, and must be destroyed. Use layout dimensions, not CSS scale, to keep the optical contour aligned. Keep focus stable and content semantic; fade secondary content only when necessary; no animated looping by default. Defaults: stiffness 240, damping 30, mass 1 (custom stable settings only).

### Shared glass contour (web CPU)
```js
const group = createGlassGroup(decorativeCanvas, {source:backdrop,merge:24,pixelBudget:45000});
group.setShapes([{x:65,y:40,width:70,height:70,radius:35},{x:142,y:40,width:70,height:70,radius:35}]);
// x/y are centers in the decorative canvas CSS pixels. Width/height are CSS px.
// Call setShapes() from createMorph's frame callback to animate fusion/separation.
// Call group.invalidate() when the backdrop pixels change; call group.destroy() on teardown.
```
A polynomial smooth minimum makes a single field and shared normal, so the bridge also refracts actual pixels. Up to four shapes. Canvas must be visible, aligned and fully inside source rect. Its DOM size must be specified in CSS independently from intrinsic pixels. `setShapes`/`render` return false on unsupported geometry or accessibility fallback: keep native controls legible independently of canvas, which hides in fallback. Use `aria-hidden=true` for decorative canvas. The group caches source pixels until invalidate; keep the host responsible for source revision. No general GPU group backend yet. Avoid many simultaneously animated groups; measure and choose static/solid fallback for low-end devices.

Android `MorphGlassSurface(width,height,radius,backdrop,tokens,reduceMotion=...)` animates dimensions and shape with Compose spring. Pass `GlassTokens.copy(lightAngle=..., lightElevation=...)` from normalized app-owned input as appropriate. Native iOS `NativeGlassMorphExample` demonstrates `GlassEffectContainer`, stable `glassEffectID` and native interactive material. Android group merging, sensor wiring and platform-native builds remain unverified/unimplemented as noted in TEST-REPORT.

Reference design: https://developer.apple.com/videos/play/wwdc2025/219/ ; https://developer.apple.com/documentation/swiftui/applying-liquid-glass-to-custom-views ; https://developer.apple.com/documentation/swiftui/glasseffectcontainer . Build standalone lab with `python build-demo.py`.

## v0.3 — Spectral Lighting Engine
New edge-masked thin-film approximation using three wavelength bands, direction-sensitive reflection, geometry-dependent film thickness, soft bounded scattering, and revised wavelength-dependent backdrop sampling. It reuses existing morph/merge contours rather than animating a decorative rainbow border. The spectral blend uses display RGB, not a calibrated physical color model. No Apple internal algorithms or parameters are asserted. See `agent/liquid-glass-ui/references/spectral-lighting.md` for full model, token table and agent acceptance rules.

```js
glass.update({tokens:{iridescence:.26,filmThickness:320,filmVariation:110,
  filmIor:1.38,spectralWidth:5,scattering:.08,lightAngle:55}});
// Turn off all colored optical effects:
// glass.update({tokens:{iridescence:0,dispersion:0,scattering:0}});
```
Android: `GlassTokens.of(GlassVariant.Clear).copy(iridescence=.26f, filmThickness=320f, lightAngle=55f)` (AGSL source, not device-verified). SwiftUI adapter remains native, deliberately no custom rainbow overlay. CSS and solid fallback omit spectrum. `demo.html` starts with 26% strength and 55° light; try the dark backdrop toggle, then film thickness and merge/split. The material preset itself retains v0.2 default light direction for compatibility. Build demo with `python build-demo.py`, run `cd web && npm test`, and run `python web/tests/browser.py` with Playwright and Chromium available. See test report for actual coverage.

## v0.4 — automatic backdrop, adaptive quality, GPU contour and native integration

See `agent/liquid-glass-ui/references/integration-v04.md` for the exact agent workflow. Prior API remains compatible. New Web options: `backendPreference: 'auto' | 'webgl' | 'canvas2d'`, `quality: 'adaptive' | 'high' | 'balanced' | 'low'`, `adaptiveContrast: true` (opt-in). `glass.metrics` returns per-backend draw timing EMA, sample count and current pixel budget; it is CPU-side timing, not GPU completion nor measured FPS. `glass.retry()` retries a failed draw. Group `backend` and `metrics` expose the same diagnostics. GPU smooth-union masks up to four shapes; automatic CPU fallback on GPU errors/context loss. With a forced `webgl` backend, failure must not be silently reported as GPU success.

### Web: registered DOM backdrop capture
Install an optional host-owned capture adapter, e.g. `npm install html2canvas`, if your region needs DOM rasterization. The kit itself does not bundle this dependency and the external adapter was not tested here. Capture only a bounded opaque, untransformed region **excluding all glass surfaces and controls**. DOM rasterization is approximate, may omit unsupported CSS/video/iframes and may fail on cross-origin images. Avoid sensitive screens and do not persist capture data.

```js
import html2canvas from 'html2canvas';
import { attachGlass, createBackdropProvider } from '@local/liquid-glass';
const provider = createBackdropProvider(document.querySelector('#background-only'), {
  capture: el => html2canvas(el, {scale: 1, useCORS: true, allowTaint: false}),
  minInterval: 180, onError: console.warn
});
const glass = attachGlass(document.querySelector('#floating-toolbar'), {
  source: provider, variant: 'regular', quality: 'adaptive', adaptiveContrast: true
});
// For animations, custom canvas updates or content changes not observed: provider.invalidate();
// At unmount: glass.destroy(); provider.destroy();
```
The provider observes mutations, size, scroll, images and fonts; throttles/coalesces async capture; discards frames invalidated during capture and falls back until fresh pixels arrive. Use direct canvas/image/video for animated backgrounds. No generic compositor pixel access or screen recording. Sampled foreground estimation is based on a small original-backdrop sample, not final refracted pixels or all glyph locations. Use solid labels for critical text and test actual contrast; do not treat the estimate as WCAG certification.

### Android: controlled background capture and group
```kotlin
GlassBackdropHost(modifier = Modifier.fillMaxSize(), minIntervalMs = 150,
    background = { /* full, opaque app-owned content; no glass here */ },
    foreground = { frame ->
        GlassSurface(backdrop = frame, variant = GlassVariant.Clear) { /* controls */ }
    })
```
Use a sized host and opaque background; no rotation/transforms/clipped root mismatch. `enabled=false` prevents capture. This uses Compose GraphicsLayer recording/readback (Compose 1.7+), which is asynchronous and not guaranteed current every frame. Do not use with private or secure content. API 31–32 uses RenderNode blur when a frame is available; 29–30 uses solid fallback. For shared contour morphing use `GlassGroupSurface(shapes = listOf(GlassShape(50.dp,50.dp,80.dp,60.dp,30.dp), ...), modifier = Modifier.size(220.dp,100.dp), backdrop = frame)` and animate dp values via Compose springs. The group is decorative; position accessible controls separately. API 33+ AGSL uses shared SDF; older or failed paths show independent opaque shapes. This native source is uncompiled locally; do not ship without SDK builds and actual device tests.

### iOS: local Swift Package
Add the `apple/` directory as a local package in Xcode with iOS 26 SDK or newer. Use `LiquidGlassKit` module, `GlassSurface`, `LiquidGlassButton` and `NativeGlassMorphExample`. Native system controls take priority; no invented spectral uniforms for Apple's API. Source parsed successfully with Swift compiler on Linux, not typechecked against SwiftUI. Use Xcode to build and test.

### Verification and release gates
Run `npm --prefix web test`, `python build-demo.py`, `python web/tests/browser.py`, `python web/tests/integration.py`. Set `REQUIRE_WEBGL=1` for a strict GPU gate; set `CHROMIUM` to a WebGL-capable executable. SwiftShader flags are for isolated test environments only, never production recommendations. See `.github/workflows/verify.yml` for proposed GitHub Actions builds. CI has not been executed here. `benchmark.json` captures CPU draw timings (not FPS); run sustained device benchmarks on low/mid/high hardware before release. Native build requires SDKs and device tests: Android API 29/31/33+, iOS 15 fallback and iOS 26 native.

Additional references: https://developer.android.com/develop/ui/compose/graphics/draw/modifiers ; https://developer.apple.com/documentation/swiftui/applying-liquid-glass-to-custom-views ; https://github.com/chromium/chromium/blob/main/docs/gpu/swiftshader.md

## v0.4.5 — 24 reusable visual styles
Open `style-studio.html` directly in a browser to preview real web rendering and tune/export recipes. `presets/catalog.json` lists 8 optical/colored glass, 6 blue virtual-volume materials, and 10 statement gradients. No new external dependencies. The local npm package exposes `@local/liquid-glass/styles` and `@local/liquid-glass/styles.css`. Use `getStyleTemplate(id)` and `attachVisualStyle(element, recipe, options)`. See `agent/liquid-glass-ui/references/style-templates.md` for code, math, limitations and selection guidance. Previous demos and source modules are retained. New procedural rendering is web-only; native ports are not implemented.
