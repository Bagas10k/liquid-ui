# v0.4.4 — Verification report

## Executed
- Node.js 22: 40/40 tests pass (32 existing + 8 color material tests).
- Chromium Canvas 2D: color-material-browser.py PASS. Verified actual painted gradient, pixel brightness increase at same compact geometry when compressionLight changes, adaptive blur value, prominent blue, label backing, play/reverse, forced-colors, JSON export, cleanup.
- Chromium: scroll-edge-browser.py PASS (actual blur and sharp exterior, activation, controls, export, cleanup).
- Chromium: motion-browser.py PASS (canvas, timeline, group gap, editing, keyframe add, export, reduced motion).
- Standalone Kotlin/JVM: pure ColorMaterialMath compiled and smoke test passed (OKLab roundtrip, compression, lift, blur). Reproduce via `kotlinc android/glass/src/main/java/dev/liquidglass/ColorMaterialMath.kt android/tests/ColorMaterialMathSmoke.kt -include-runtime -d /tmp/material-math.jar && java -jar /tmp/material-math.jar`.
- The original optics, shader, CPU/GPU, Gaussian blur, film, motion, keyframes and scroll-edge JS modules are unchanged versus v0.4.3. Index exports and CSS additions are intentional.

## Not verified / limitations
- WebGL runtime; Android Compose and iOS native SDK build; native rendering/visual comparison; performance on real devices, including 60/120 FPS. No native pixel parity claim.
- The color coat is a separate compositing layer, not a change to the physical refraction equations. Very high opacity intentionally obscures some optics; web rimReveal allows original edge optics to show. Native source lacks this web-specific parameter.
- Foreground contrast bound assumes opaque backdrop and sRGB compositing in the covered interior, not edge pixels. Use `.lg-color-label` or tested opaque text backing for variable environments; verify rendered contrast and focus. Android source uses analogous stop estimates; SwiftUI manages native treatment.
- Standalone editor: no app-wide inspector or automatic persistence to repository. Export JSON; integrate values into the project token authority. Existing web group renderer has no automatic color coat integration; per-surface API is implemented. Do not apply multiple coats to overlapping merged geometry.
- Blur token uses legacy v0.4.1 calibration (sigma = blur × sqrt(.48)); not a claim of actual Apple constants.
