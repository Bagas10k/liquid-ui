# Test report — v0.4.0

## Executed locally
- Node v22: 16/16 unit tests passed, including previous 13 optics/motion/spectral tests plus adaptive budget, fixed quality/backend separation and luminance/contrast heuristic.
- Chromium/Canvas 2D browser smoke: PASS. Actual pixel changes (spectral on/off, film thickness, light direction, refraction), expand/collapse, SDF bridge alpha, dark/light, redraw, opaque fallback and reduced motion; no JavaScript errors.
- Browser integration: PASS. Registered DOM-region provider using a deterministic capture adapter that rasterizes the actual solid background color, mutation refresh, failure fallback, recovery, destruction cleanup. The optional external html2canvas adapter is documented but not tested.
- 40 sequential synchronous CPU-side draw timings, 900×1000 viewport, DPR 1, container Chromium: median 19.1 ms; p95 48.2 ms; adaptive pixel budget reached 6,000. See benchmark.json. This is not display FPS or a real-device benchmark; 60 FPS is not established. Earlier run yielded 18.1 / 44.9 ms, demonstrating environment variance.
- Swift source syntax parse and SwiftPM manifest dump: PASS on Linux Swift. No SwiftUI typechecking/build or simulator run.

## Not passed / blocked
- WebGL context unavailable on this Chromium environment for three tested ANGLE settings (swiftshader-webgl, swiftshader, gl). No physical GPU present. GPU code and strict pixel/merge test provided, but GPU shader compilation, context-loss test and runtime verification remain pending. Do not mark GPU PASS. CI `REQUIRE_WEBGL=1` fails rather than skipping if unavailable.
- Android SDK/Gradle absent: no Android module compilation, lint, AGSL validation, emulator or device test. API 31 blur, Compose capture, group shader are source candidates only. GraphicsLayer readback may be slow/stale; benchmark and validate before deployment.
- iOS SDK/Xcode absent: no native compilation or device test; Linux parse is not an iOS build.
- GitHub workflow provided but not executed; check runner availability/toolchain and adapt to host repository.
- Cross-app backdrop capture is intentionally not implemented. No general compositor readback; controlled sources only. Contrast sampling is heuristic, not certification. No guaranteed 60 FPS, production readiness, or Apple shader parity.
