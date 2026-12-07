# Liquid Glass Kit — Agent integration contract
Read this first, then README.md and agent/liquid-glass-ui/SKILL.md. Use the included code, not a fresh imitation. This is v0.4.2, an original approximate renderer, not Apple proprietary code.

## Workflow
1. Inspect the repository: framework, target SDK, theme, tokens, UI patterns, backdrop source and accessibility settings. Preserve behavior and existing authoritative tokens. Do not copy this package's Gradle versions into an existing build blindly.
2. Decide which controls actually need glass: floating toolbar, navigation, bubble, small contextual controls. Keep lists/forms/content surfaces ordinary. Do not glass every card.
3. Select backend: native Apple on supported OS; Android API 33+ with same-root backdrop frame; web with a visible, aligned image/canvas/video; otherwise use translucent CSS or opaque fallback. A CSS blur is not optical rendering. Never capture other apps to fabricate glass. Do not use synthetic wallpaper if the real scene is different.
4. Map existing design tokens to GlassTokens / resolveTokens and CSS semantic variables. Reuse one surface and existing native components. Keep text/icons outside the optical pass; choose opaque label backing or prove contrast (4.5:1 normal text; 3:1 large text and relevant UI graphics).
5. Implement a small lab first. Compare with source scene (high-frequency lines, dark/light, changing backdrop). Verify refraction changes pixels near the contour, coordinate alignment, focus, hit targets, no stale source, reduced motion and force-opaque behavior. No claims of parity with Apple.
6. Attach handles once, invalidate only on relevant scene/geometry changes, destroy on unmount. For animated sources opt in to explicit invalidation and profile; prefer GPU, use CSS fallback for high-frequency scenes if CPU cost is excessive. Avoid many simultaneous GPU contexts. For Android use immutable backdrop frames, do not recycle while in use. Pass actual root pixel bounds; no transformed ancestor support in v0.2.
7. Run repository tests/build and browser/device tests. Include screenshots and actual tier/backend. If unverified, report it. Never publish automatically. 

## Entry points
- Web: web/src/index.js + glass.css; web/demo/index.html; API `attachGlass`, `resolveTokens`, `createMorph`, `bindGlassLight`, `setGlassTilt`, `createGlassGroup`.
- Android: android/glass; `GlassSurface`, `GlassButton`, `GlassBackdrop`, `GlassTokens`, `MorphGlassSurface`.
- Apple: apple/GlassSurface.swift; prefer platform standard controls and `GlassEffectContainer` for grouped native glass.
- Design rules: agent/liquid-glass-ui/ (original skill, not a second token authority).

## Do not invent
Registered DOM and Compose capture, Android shared-shape source, and optional contrast estimation are provided with limitations; arbitrary compositor capture, cross-app refraction and verified 60 FPS remain unsupported. Native builds and GPU runtime remain unverified. Use the host's semantics, navigation, animations, and screenshot tools rather than generating misleading mockups. For Android floating quick capture over other apps, use forceOpaque unless a lawful, supported app-owned backdrop exists.

## v0.2 optical and motion gates
Read `agent/liquid-glass-ui/references/optics-motion.md`. Test contrasting light angles, IOR=1, refraction=0, actual changing source, merge/separate and interruption mid-spring. Use `createMorph` rather than scaling a screenshot. For group use a decorative canvas and independent accessible controls. `setGlassTilt` only accepts caller-authorized normalized inputs; never auto-request sensors. Android includes single-surface morph and shared-shape AGSL source (unverified); iOS uses native container. Report actual render tier and measured results, never call CPU group GPU-accelerated or guarantee 60fps. Preserve host token authority.

## v0.3 spectral gate (mandatory for colored glass)
Read `agent/liquid-glass-ui/references/spectral-lighting.md`. Reuse CPU/GLSL/AGSL spectral implementation. Use restrained defaults, preserve host token authority and foreground contrast. Verify that turning off iridescence/scattering removes the spectral overlay, changing film thickness changes pixels, and that the contour—not elapsed time—determines the spectrum. Do not add a rainbow gradient to native Apple material. Report target SDK build and actual renderer. See TEST-REPORT.md.

## v0.4 mandatory checks
Read `agent/liquid-glass-ui/references/integration-v04.md` before implementation. Prefer registered background capture and `quality:'adaptive'`. If GPU is required run strict WebGL test; do not label fallback as GPU. Native source and CI are provided but not validated on SDKs here. Inspect `TEST-REPORT.md` and run the missing build/device gates. Preserve original design token authority.

## v0.4.1 blur and film gate
Read `agent/liquid-glass-ui/references/blur-film.md`. Do not change opticalField, lens displacement, Fresnel, specular or existing user tokens to compensate for a blur problem. Use cached Gaussian backdrop prefilter on web, leave foreground sharp. Integrate the three new tokens into the authoritative host token system. Demo defaults reflect the supplied screenshot; do not overwrite an existing project preset. Test blur zero, high blur, high-frequency backdrop, dark/light, film roughness/saturation, and morphing. Do not describe the standalone lab as app-wide Studio. Report real backend and native validation status.

## v0.4.2 motion gate
Read `agent/liquid-glass-ui/references/keyframe-motion.md`. Choose reactive spring for gestures and keyframe timeline for authored transitions. Preserve semantic controls, stable identities and actual bounds; never scale a screenshot as optical morphing. Use exported tracks with validated schema; material multipliers apply to the existing token baseline, not cumulative values. Respect reduced motion; cancel old controllers when switching ownership or unmounting. No claim of native API parity or verified FPS.


## Scroll Edge Engine (v0.4.3)
When content scrolls beneath pinned controls, read `agent/liquid-glass-ui/references/scroll-edge.md`. Prefer native Apple scroll-edge API where supported; elsewhere use library overlay and actual backdrop or declared fallback. Keep controls sharp, use live `update()` and persist selected settings in the existing token source. Do not duplicate blur/optical engines or ship the demo panel. Verify native builds and device performance before production.

## v0.4.4 Color & Material gate
Read `agent/liquid-glass-ui/references/color-material.md`. Use `attachColoredGlass` for explicitly colored surfaces only; keep original glass for existing materials. Use host semantic colors. Apply compression lightness based on actual geometry and noncumulative keyframes; keep blur and gradient below the foreground. Preserve original optical settings, constrain gamut, verify contrast and expose live controls. Respect user presets. No automatic shared-group color integration or app-wide Studio. Native SDK/device and GPU remain verification gates.

## v0.4.5 Style Templates
Read `agent/liquid-glass-ui/references/style-templates.md`. Choose a recipe by intent from `presets/catalog.json`, not by random appearance. `@local/liquid-glass/styles` exposes `getStyleTemplate`, `listStyleTemplates`, and `attachVisualStyle`. Map approved host tokens as overrides. Do not replace the original glass engine or use a decorative gradient as evidence of refraction. Procedural recipes are web Canvas 2D only; native ports, WebGL, full-surface lens distortion, and app-wide Studio remain unverified or unimplemented. Preserve labels and contrast. Test before production.
