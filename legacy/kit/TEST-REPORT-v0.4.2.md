# Test report — v0.4.2 Motion & Keyframe Engine

## Executed in this environment
- Node v22: 29/29 passed (20 regression + 9 motion tests). Exact spring under/critical/overdamped, different time subdivision, position/velocity preservation at retarget, timeline keyframe exactness for four presets, cubic/spring tangent continuity, hold/linear, invalid times/values, geometry bounds, player seek/reverse/pause/reduced motion and spring parameter validation.
- Chromium Canvas2D motion browser: PASS. Actual rendered pixels and layout bounds change on scrub; forward/reverse and pause work; gap changes on merge; editable key value updates width; add frame and JSON export work; reduced motion snaps. No JS errors. Test uses embedded self-contained HTML via page.set_content because environment blocks file:// navigation.
- Chromium Canvas2D previous browser regressions: PASS. Spectral on/off, film thickness, dark scene, directional pixels, refraction, geometry morph, SDF bridge alpha, source update, opaque fallback, reduced motion. Blur/film impulse, edge clamp, cache, zero blur, four live controls and JSON export passed.
- Backdrop capture integration rerun: see benchmark.json for actual results; synchronous draw measurements are not animation FPS measurements.
- Optical, blur, film, GPU and CPU rendering modules retained byte-for-byte from v0.4.1. Motion can modulate existing tokens during an authored sequence but does not replace optical equations.

## Pending / limitations
- WebGL unavailable in this Chromium environment; GPU runtime and real-device 60/120 FPS unverified. No Android or Xcode SDK builds performed here. Native SwiftUI keyframe example and Android track component are source reference, not feature-equivalent to web timeline. CI configured, not executed here.
- Editor is standalone web lab, not full app-wide Studio or persistent source-file writer. JSON export and programmatic consumption; no graphical import, drag handles on graph, custom arbitrary-path morph, keyframe gesture recorder or automatic cross-app backdrop.
- Reverse retraces timeline, not velocity-preserving interactive spring reversal. Endpoint-corrected timeline spring and duration/bounce mapping are independent approximations, not Apple algorithms. Extreme custom track values may cause clamping or fallback; host must validate bounds and accessibility. No claim of production readiness.
