# v0.4.3 Scroll Edge — verification
- 32/32 Node unit tests pass (29 existing + 3 new).
- Chromium browser scroll-edge integration PASS: actual pixel difference with blur enabled and tint zero; unchanged pixels outside area; both edges, activation, toolbar pointer interaction, forced colors fallback, JSON export, cleanup.
- Existing motion browser regression PASS (Canvas 2D, actual canvas, scrub, reverse, pause, merging gap, editor, export, reduced motion).
- Nine existing web optical/material/motion modules byte-identical to v0.4.2: optics, blur, film, shader, cpu, gpu, motion, keyframes, tokens.
- Web uses three masked backdrop blur bands; approximates progressive blur, not continuous spatial Gaussian or native iOS compositor. Test covers Chromium only; horizontal LTR implemented but browser test covers top/bottom. No FPS benchmark, no Safari/Firefox verification.
- Android Compose bitmap blur/gradient source and SwiftUI native adapter added; not compiled or device-tested. Android capture can lag scrolling; use scrim if source stale. iOS does not expose custom native blur parameters. Previous GPU/SDK verification gaps remain. Full app-wide Studio is not implemented.
- Standalone `scroll-edge-demo.html` can be opened locally; `demo.html` preserves previous optical/motion lab. CSS and JS require app integration for live editing in own app.
