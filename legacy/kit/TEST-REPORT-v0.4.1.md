# Test report — v0.4.1
## Executed here
- Node v22: 20/20 passed (16 existing + 4 new: blur variance calibration, roughness attenuation, film saturation/luminance, bounds and unchanged optical field).
- Chromium Canvas2D browser regression: PASS, spectral on/off, thickness, directional light, refraction, geometry morph, SDF merge, backdrop refresh, opaque fallback, reduced motion, dark/light, no JS errors.
- Blur/film browser: PASS, impulse spread monotonic on sampled row (peak 8/255 at blur 18), flat color and opaque alpha at outer corners with blur 48, cache reuse, blur zero and restore; four slider pixel-change checks and preset JSON export. This is a targeted test, not proof of no artifacts on all images.
- Browser integration: PASS, backdrop mutation/failure/recovery/cleanup. 40 synchronous CPU draw measurements: median 17.1 ms, p95 40.3 ms, adaptive output budget 6000. Previous v0.4 report 19.1 / 48.2 ms, not a controlled benchmark comparison; no guaranteed improvement or 60 FPS. See benchmark.json.
## Pending
- WebGL context unavailable; two-texture GLSL runtime and GPU performance unverified. Android SDK/Gradle and Xcode builds not run; updated AGSL, API 31 halo and native performance unverified. CI supplied, not executed. iOS native glass unchanged and does not expose custom film/blur controls. No cross-app backdrop or general compositor readback. Standalone demo only, no app-wide Studio. No Apple renderer parity or production readiness claim.
