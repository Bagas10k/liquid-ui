# Release status — 0.5.0 Core Preview

Masterplan V3 is normative. This is a partial implementation of B/C and starter D/M work; not a passed 0.5 release gate or stable 1.0.

| Work package | Status | Evidence / remaining |
|---|---|---|
| B01 baseline | Partial | 46 legacy unit tests and seven legacy browser suites passed; legacy source checksum. Full visual regression matrix not established. |
| B02 CI | Source | Added workflow for core + style browser tests. CI service not executed. |
| B03 contracts | Partial | Public TypeScript declarations for new core; all legacy exports retained. Typecheck and normalized handle parity incomplete. |
| B04 GPU/native | Open | No verified GPU or native SDK build. |
| B05 benchmark | Partial | gzip raw module estimates; legacy CPU draw lab sample, no reference hardware benchmark. |
| C01 package | Partial | Local ESM package with lockfile; no multi-workspace distribution yet. |
| C02 tokens/themes | Partial | 4 themes + semantic tokens; DTCG, auto dark and host-token mapper incomplete. |
| C03 utilities | Starter | allowlisted literal classes and md/lg responsive variants; no dynamic class compiler/container query variants. |
| C04 store | Starter tested | global/type/id + undo/redo + validation + roundtrip; mode/state/animation precedence pending. |
| C05 registry | Starter tested | stable IDs, DOM observer and cleanup; no fully typed slots/plugin registry. |
| C06 scheduler | Partial | shared dirty config writes; legacy optical drawing and global resource pool remain unchanged. |
| C07 adapters | Partial | Vanilla mount and Vite/Laravel example instructions; real Blade/React adapters not built. |
| C08 Studio | Starter tested | live app config, optical token update, inspector, undo/redo, JSON import/export, local draft logic; persistence across reload, gradient/timeline editing and source commit pending. |
| C09 elemental | Starter | 16 simple icons, native controls, style classes; icon registry extension and full variants pending. |
| D components | Starter | native forms/date/time/select/checkbox/radio/switch, details disclosure, modal and local data table. No advanced date/calendar, positioning, remote query, virtual grid, validation framework or adapter parity. |
| M01–M03 | Starter | 13 WAAPI recipes; 118 of 131 catalog entries remain planned. Existing legacy morph/keyframes remain separate. No full motion composition or timeline integration. |

## Decisions
- Preserve legacy engine source byte-for-byte and bridge opt-in renderer instead of rewriting it. No changes to user optical preset.
- Start with native semantic controls; no dependency on third-party component libraries yet.
- Development Studio config only, no private data or filesystem write service. Export is explicit commit handoff.
- Preview name v0.5.0 denotes development milestone, not full completion. Legacy version stays v0.4.5.
- No unsupported claims of being faster or better than competing libraries. Full comparison, keyboard/AT review, mobile devices, Firefox/Safari, GPU/SDK builds still needed.
