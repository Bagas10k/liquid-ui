# Verification — Liquid UI 0.5.0 Core Preview

Environment: Node 22.16.0, Chromium 144.0.7559.96, Debian Linux, Playwright. Local web tests use Canvas 2D. No native SDK or WebGL verification.

## Executed
- `npm test`: 11 new unit/contract tests + 46 legacy tests = 57/57, no failures.
- `python tests/browser.py`: PASS. Standalone app loaded with page.set_content because browser navigation is blocked. Tests exercise actual optical pixel change, global/type/instance binding (scope resolution plus type/instance browser checks), direct selection, undo/redo, draft save/load with in-memory Storage shim, download JSON, rejected invalid import, table filter/sort/pagination/selection, native form and dialog Escape/focus, reduced motion, 390px viewport overflow, cleanup. Real localStorage persistence across reload is NOT verified. Screenshot artifacts included.
- Seven legacy browser scripts all exited 0: browser, integration, blur-film, motion, scroll-edge, color-material, style. Logs under docs/evidence. Integration GPU = UNAVAILABLE; CPU group path. This is not a GPU pass. Current CPU draw sample median 17.6ms, p95 32.1ms (40 calls; not full frame timing, not controlled hardware). 60/120Hz not established.
- `npm run build`: PASS. `dist` excludes Studio. Sum of gzip sizes of individual unminified core JS modules: 8027 bytes; CSS (all utility classes, per-file gzip sum): 3721 bytes. Not an application bundle or tree-shaking benchmark. Optional optics, assets and host excluded from these figures; copied to separate optional source path in dist.
- `sha256sum -c docs/legacy-source.sha256`: all source files unchanged (web, Android, Apple); test-generated benchmark and screenshots may differ. Archive hash records baseline zip.

## Open gates
No full accessibility audit/manual AT, cross-browser, real device, SDK, GPU, true app bundle test, verified CI run, full theme parity, global optical scheduler, full component library, or unified timeline and gradient editor. Studio is a starter implementation of live scoped configuration. Native inputs retain browser-provided calendar/time UI, and dropdown is simple disclosure; table is local only. 13 of 131 new universal motion presets implemented; legacy optical motion remains separate. No comparative superiority claim. See docs/STATUS.md for work-package status.
