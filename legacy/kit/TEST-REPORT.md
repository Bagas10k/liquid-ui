# v0.4.5 — Style catalog verification

Executed in this environment:
- Node 22: 46/46 tests (40 existing and 6 new). All 24 presets validate; independent clones, JSON consistency, varied procedural pixels, deterministic grain, gradient phase change, capsule alpha, depth/light/color response, invalid inputs and pixel budget.
- Chromium Canvas 2D: `python web/tests/style-browser.py` PASS. Catalog 24 items, real optical Tier B, Obsidian compact lightness, volume and gradient pixel changes from sliders, JSON export, reset, category filtering, forced colors fallback, resource cleanup. Screenshot visually inspected; initial hard medial-axis shading in volume was corrected and tests rerun.
- Earlier source modules, native code, existing demos preserved byte-for-byte versus v0.4.4. The new style subpath is isolated from the existing main entry point. No dependency added.

Reproduce: `cd web && npm test`; from package root `python build-style-studio.py` and `python web/tests/style-browser.py` (Python Playwright + Chromium installed).

Limitations: new procedural style layer is CPU Canvas 2D, not physically accurate 3D ray tracing, not real volumetric refraction. Prismatic Lens uses the original edge refraction model; full radial lens refraction remains absent. No GPU procedural shader, no Android/iOS ports of new styles, no verified real-device FPS, and no application-wide Studio. Spring settings affect the demo morph; gradient phase is manually controlled, not autoplay. Existing WebGL/native SDK gates remain from v0.4.4. Native builds and device performance not verified in this release. Existing source file and test preservation does not substitute for full device verification. Preview HTML is a standalone development lab; export JSON and integrate into project design tokens deliberately.
