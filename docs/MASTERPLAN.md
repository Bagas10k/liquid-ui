# LIQUID UI — Masterplan Engineering & Upscaling (Revision 3)
**Revision 3:** Retains Revision 2 in full and adds a universal web motion/effects architecture, structured preset registry, implementation and quality gates. Sections 24–32 extend the motion contract and take precedence on motion-specific details.

**Status:** Proposed architecture, 7 December 2026. Baseline: Liquid Glass Kit v0.4.5. This document is a build specification, not a claim of completed implementation. Web-first; native adapters are separate release tracks.

## 1. Product contract
Liquid UI is a universal web UI framework: semantic components + utility CSS + design tokens + optional visual/motion engines + live developer Studio + machine-readable agent contracts. It must work for dense enterprise software, consumer apps, and expressive branding without requiring all surfaces to be glass. Power is measured by useful capability, accessibility, runtime cost, and developer workflow, not total feature count. Do not claim superiority until comparative tests are available.

Non-goals: replace business logic, recreate all mature third-party libraries, require WebGL for normal controls, imitate proprietary Apple internals, or make Studio part of production. Native Compose/SwiftUI parity is not required for the first web release. No Apple proprietary assets or fonts bundled without rights.

## 2. Baseline audit
Inspected `/mnt/data/liquid-glass-kit-v0.4.5.zip` (package.json, index.js, styleTemplates.js, quality.js, verify.yml, TEST-REPORT.md, source listing). Re-ran `npm test` inside extracted `web/`: 46 passed, zero failed. No browser/native test re-run in this planning pass. The bundled report states Chromium Canvas 2D passed; WebGL, device FPS, native builds remain unverified. Keep all 24 presets and existing named exports. Current package `@local/liquid-glass` is private ESM, four export subpaths, no utility compiler, no general component system. Current attachGlass creates a canvas and per-surface RAF invalidation and observers; createQualityController budgets pixels per controller, not per page; attachVisualStyle returns family-specific handles. CI exists but the current verify.yml does not build/run the new style catalog browser test. These are P0 tasks, not reasons to rewrite the optics math.

## 3. Architecture & boundaries
```
apps/             docs, studio, benchmark, example-laravel, example-react
packages/
  contracts/      schema, diagnostics, stable public types
  tokens/         primitive -> semantic -> component; DTCG import/export
  core/           config store, component registry, lifecycle, policies
  runtime/        shared scheduler, backdrop broker, resource budgets
  utilities/      CSS layers, responsive classes, build manifest
  geometry/       SDF, continuous corners, clipping, shape paths
  optics/         legacy engine wrapper; opt-in shader backend
  materials/      neutral, tinted, frosted, volume, absorption
  gradients/      mesh, spectral, grain, fluid, palette
  motion/         spring, keyframes, timeline, effect registry, layout, gesture
  effects/        scroll, text, hover, background, media, feedback recipes
  icons/          semantic icon registry, licensed icon adapters, symbol motion
  forms/          field contract, validation adapters, locale-aware value handling
  overlays/       positioning, dismissal stack, focus return
  data/           table/grid query and selection contracts, optional integrations
  datetime/       calendar/date/time UI and date-value adapters
  primitives/     behavior/focus/keyboard/ARIA contracts
  components/     styled recipes and semantic HTML
  patterns/       reusable sections and application shells
  themes/         theme recipes and preset registry
  adapters/       vanilla, Laravel Blade/Vite, React; then Vue/Svelte
  studio/         development-only inspector and editors
  compiler/       static CSS extraction, token compiler, manifests
  cli/            init, add, doctor, validate, migrate, benchmark
  agent/          skill, registry, task schemas, journal, change gates
legacy/           vendored v0.4.5 until migration parity
```
Dependency direction: contracts -> foundational modules -> runtime/engines -> primitives/recipes -> adapters/apps. Studio reads public registry and configuration APIs only. No dependency from runtime to Studio, from optics to components, or from theme to application business logic. Optional engines use dynamic imports; CSS-only components do not import canvas/shader modules. SSR imports must not access window/document until mounted. Use TypeScript for new public contracts, preserve current JS internally until justified. Monorepo workspace + one lockfile. Namespace `lu-`/`--lu-`; maintain `lg-*` compatibility during migration. Public package scope is provisional; verify registry availability and license before publishing.

## 4. Configuration and API proposal (not existing)
- Three token layers: primitive (never used directly by components), semantic, component-specific. Existing project token file is authoritative: adapt it rather than create a competing source. Import/export DTCG 2025.10 where appropriate; custom material/motion data in versioned extension schemas. Validate unknown keys, ranges, units, references and cycles.
- Resolve settings in a defined order: framework defaults -> theme -> theme mode -> preset -> component type -> instance -> interaction state -> transient animation frame. Accessibility and device capability constraints take precedence over unsafe visual requests. All resolved values expose provenance. Studio drafts do not overwrite source until explicit commit. No arbitrary executable code in JSON.
- Public lifecycle: `mount(root, config)`, `registerComponent(id, descriptor)`, `updateConfig(scope, patch)`, `subscribe(scope, listener)`, `dispose()`; engine handles normalize `update`, `invalidate`, `metrics`, `destroy`. Stable IDs required for individual overrides and shared morph. Idempotent cleanup; errors are typed and visible.
- Target CSS: `<button class="lu-button lu-material-sapphire lu-motion-press" data-lu-id="save-order">Simpan</button>`. Utilities use semantic tokens; variants for responsive/container, hover/focus-visible/disabled, RTL, reduced motion. Explicit opt-in e.g. `data-lu-optical` to mount heavy engine, not every button.
- Example scoped config: `{ "schemaVersion": 1, "theme": "enterprise", "overrides": { "component:button": { "material": "solid" }, "id:save-order": { "material": "sapphire-action", "motion": "press" } } }`. Store only diffs, preserve user values across upgrades, deterministic export. Motion writes transient visual values, not saved tokens. State conditions and allowlisted track names validated.
- Use CSS cascade layers `reset, tokens, base, components, utilities, overrides`; reset is opt-in for legacy apps. Generate typed recipe variants; disallow unrestricted arbitrary CSS in imported presets. Avoid clobbering existing CSS/DOM/ARIA.

## 5. Engines and quality policies
| Engine | Next capabilities | Required test |
|---|---|---|
| Runtime | Shared RAF scheduler, measure/compute/write passes, invalidation graph, viewport suspension, texture pool, global pixel budget | 1/10/50 surfaces, hidden and idle no continuous work, mount/destroy stress |
| Optics | Full-surface lens profile with bounded radial sampling, thickness, reflection, backend recovery, shared contours | Black/white grid target, CPU/GPU tolerance, context loss and fallback |
| Material | Beer–Lambert-inspired absorption, virtual internal scattering, adaptive thickness, colored contact shadows, layer blending, gamut-safe gradients | Same preset on light/dark/mixed backdrop; compact/expanded and motion reversal |
| Gradient | Multi-point fields, editable palette/stops, mesh/aurora/prism/fluid/atmospheric/sculptural, animated phase, dithering, optional GPU | Deterministic seed, seamless or intentionally bounded loop, no color-band regressions |
| Geometry | Superellipse, nested radii, capsule, speech bubble/tail, blob, SVG paths and path interpolation | Shape validity, clipping, resize, merge/split and hit targets |
| Motion | Spring continuity, layout/shared element, presence, stagger, scroll-linked, inertia, snap, gesture cancellation | 60/120Hz sampling, retarget, reverse, reduced motion, keyboard |
| Accessibility | Foreground/backing policies, reduced transparency, contrast, focus, forced colors, non-motion alternatives | WCAG 2.2 AA applicable checks, manual screen reader, keyboard, zoom |

Keep optics formulas and v0.4.5 presets frozen until regression baselines exist. Add geometry/color effects as optional profiles. Use perceptual color interpolation in OKLab/OKLCH, linear light for energy-like blending, clamp/gamut-map at output. Use smoothstep or quintic smootherstep for stable transitions, spring with velocity conservation for interruptible interactions, exponential drag for inertia, bounded sampling for lens; use physical approximations honestly. Do not double-apply compression lightness through both automatic and keyframe terms unless intentionally defined as an additive offset. Keep material pixels separate from text and icons. No constant decorative motion by default. Optical tier: native where supported (separate track), shader or CPU with real app-owned source, CSS translucent, opaque accessible. Browser capture cannot sample arbitrary compositor/foreign cross-origin pixels; canvas/video/DOM adapters must be explicit, permission-safe and failure-aware. CSS-only fallback is not optical refraction.

## 6. Component architecture and catalog
Every component is behavior -> semantic DOM -> slots/recipe -> tokens -> optional material -> optional motion. No duplicated business logic per theme. Native HTML first. Public controlled/uncontrolled state, focus policy, keyboard map, events, cleanup and SSR behavior documented. Slots are customizable. Every release includes states (default/hover/focus/active/disabled/loading/error), mobile and RTL as applicable. Use a state machine for complex interactions, not for simple static elements.

**Foundation (P1):** Box, Stack, Inline, Grid, Container, Text, Heading, Icon, Divider, Spacer, Surface, Image, AspectRatio, ScrollArea; breakpoint, safe area, container query, dense/comfortable/spacious.
**Core (P2):** Button, IconButton, ButtonGroup, SplitButton, FAB, Badge, Chip, Avatar, Card, Alert, Spinner, Skeleton, Progress, Tooltip, Tabs, Accordion, Breadcrumb, Pagination, Navbar, Sidebar, BottomNav, Dialog, Drawer, Sheet, Popover, DropdownMenu, ContextMenu, Toast.
**Forms (P2):** Field, Input, Textarea, Number, Password, Search, Checkbox, Radio, Switch, Select, MultiSelect, Combobox, Slider, RangeSlider, Stepper, Date/Time, FileUpload, Dropzone, FormGroup, ValidationSummary. Correct labels/errors/autofill/IME and native form semantics.
**Data (P3):** Table/DataGrid, virtual List, Tree/TreeTable, filters, sorting, pagination, column resizing/pinning/reorder, selection, editable cells, server query adapters, export hooks, chart host, KPI, Timeline, Kanban. Preserve finance formatting, empty/partial/loading/error states; don't mix data fetching or accounting into core.
**Spatial/creative (P3):** resizable split panels, drag/drop, dock, carousel, gallery/masonry, chat/message composer, speech bubble, floating island, command palette, morph menu, expandable search, adaptive navigation, shared element transition. Gesture features have keyboard alternatives. Rich-text/code editors and maps integrate external packages only.
**Recipes:** app shell, authentication, settings, ERP, analytics, e-commerce, AI chat, portfolio, landing, docs, mobile web, onboarding. All recipes built on same component contracts. Test real flows not only isolated screenshots.

## 7. Theme system
Ship independently: Enterprise (dense/neutral), Minimal (quiet), iOS-inspired Glass, Obsidian, Chromatic Soft (playful gradient speech bubbles), Soft Volume, Atmospheric, Prismatic, Editorial, Bento composition recipes. A layout style such as Bento is not a color/material theme: keep composition orthogonal. Each theme includes roles for background, surfaces, text, border, accent, danger, success, warning, focus; typography/spacing/radius/elevation/density/material/motion; light and dark variants and contrast policy. Preserve the 24 existing material presets; add new ones using structured recipes, not bespoke engine forks. Use theme builder from brand color with contrast checks and semantic roles. Never use color alone for status. Prefer one expressive focal region over effects on all controls. Enterprise tables and text fields default to plain surfaces.

## 8. Studio — differentiator
Build MVP alongside Core (not after all components). Dev-only module registered through explicit dev entry. Use actual app instances with stable IDs, component tree, on-page inspector, global/theme/type/instance/state scopes. Live slider and typed input for every supported setting; report capabilities/read-only/unavailable when backend cannot change a field. Panels: layout, typography, tokens, shape, material, gradients with point editor, lighting, motion timeline (tracks, scrub, play, pause, reverse, easing, add/remove keyframes), accessibility, frame telemetry. Theme comparison, viewport presets, undo/redo, drafts, preset import/export. Preserve previously chosen optics values; preview real rendering rather than mocked SVG. Export canonical JSON; explicit Save to project via dev server plugin with allowlisted paths, local authentication or loopback, size/schema checks, atomic write, conflict detection and backup. Static demo exports file instead of claiming filesystem write. Production build excludes Studio JS/CSS/routes/config write APIs; scan bundle and verify server endpoint absent. User values marked locked; agent cannot silently overwrite. Device profiles may constrain render quality but preserve style intent.

## 9. AI agent contract and JDAD interoperability
Provide `AGENTS.md`, `SKILL.md`, `llms.txt`, compact registry/index and per-component manifests with dependencies, inputs, variants, token requirements, state transitions, examples, capability flags, tests and fallback rules. Machine-readable task plan includes task ID, affected paths, dependency graph, risk and test scope. `liquid doctor` discovers framework, token sources, conflicts, supported backend, migration readiness. `liquid plan --json` returns proposed files/dependencies and no writes; `liquid add` explicit execution; `liquid validate` reports violations; `liquid migrate --dry-run` shows diff; `liquid benchmark` exports environment and metrics. No hidden AI calls, no telemetry by default, no untrusted preset code execution. Maintain decision log, change journal, versioned schema migration, test reports. Integrate with external code graph/JDAD through optional manifest output rather than binding runtime to agent tooling. Agent workflow: analyze existing project -> select theme/component/engine -> reuse -> implement small change -> test -> report -> persist approved config. Avoid reading entire repository when registry is enough; measure tokens/task vs baseline.

## 10. Build vs integrate strategy
Own: token/config contract, material/optical/gradient engines, core runtime, shape/motion-material coupling, style registry, recipe system, Studio, agent/CLI. Use platform HTML/CSS/WAAPI/View Transitions where adequate; no own JS for simple CSS transitions. Evaluate mature libraries for advanced data grid (TanStack Table + optional Virtual), behavior/accessibility (Radix or React Aria for React adapter), positioning, calendar, drag/drop, charts, rich text. Adapter optional, license/dependency checks, avoid public API lock-in; compare alternatives before pinning. Do not implement a date library, chart renderer, or generic rich-text engine in P0. Universal vanilla/Blade core first, React adapter next; add Vue/Svelte only after public contracts are stable. Native ports separate.

## 11. Delivery sequence and gates
| Milestone | Work packages | Release exit |
|---|---|---|
| 0.4.6 Baseline hardening | B01 snapshot/compat tests; B02 CI style test; B03 API/types; B04 shader capability matrix; B05 benchmark harness | All 46 legacy tests plus contract tests; explicit support matrix; no unreported fallback; baseline screenshot and perf artifacts |
| 0.5 Core + Studio MVP | C01 workspace; C02 tokens/theme; C03 utilities compiler; C04 reactive scoped store; C05 registry; C06 shared runtime; C07 vanilla/Blade adapter; C08 live inspector/save/export; C09 icon registry + elemental recipes; M01–M03 motion contracts and starter recipes | One sample app changes scoped tokens without reload; CSS-only app imports zero optical modules; JSON roundtrip; build excludes Studio; compatibility migration tested |
| 0.6 Components | D01 primitives/a11y; D02 foundational components; D03 forms; D04 overlays/navigation; D05 docs/stories; D06 React adapter; D07 date/selection packs; D08 table baseline; M04–M06 functional motion, scroll and text | Core component matrix; keyboard/focus/manual AT pass; server rendering/hydration verified; reference app end-to-end workflows |
| 0.7 Visual & spatial | V01 lens/thickness; V02 material layers/gradient GPU; V03 geometry; V04 gesture/shared transitions; V05 motion timeline; V06 advanced controls; M07–M10 procedural background, gesture, layout and material motion | Calibrated image-reference tests, CPU/GPU parity, no regression of old profiles; documented fallback; measured frame budgets on target devices |
| 0.8 Ecosystem + Studio full | S01 editor gradient points; S02 timeline editor; S03 performance/a11y tools; S04 advanced data integrations (virtualized grid, server query, bulk actions); S05 themes/patterns; S06 agent registry; M11–M12 Studio timeline and motion QA | 3 complete reference apps (ERP, creative, mobile); Studio scopes/undo/persistence/conflict tests; component selection and agent benchmark |
| 0.9 Distribution | R01 CLI/migrations; R02 package build/tree shake; R03 docs; R04 plugin SDK; R05 security/license; R06 beta onboarding | Clean install in fresh repos, reproducible build, bundle budgets, semver strategy, plugin boundaries, signed/verified package provenance where supported |
| 1.0 Stable Web | P01 cross-browser/device tests; P02 accessibility audit; P03 perf field pilot; P04 API freeze; P05 support/release docs | All mandatory gates pass; no high severity unresolved issue; measured claims only; native releases labelled separately |

No calendar ETA assumed; prioritize exit gates. Parallelize independent tasks after shared contracts; limit work in progress to two major tracks for a small team. A failing native or optional GPU gate blocks that support claim, not CSS-only package experiments. For web 1.0 define and meet the promised backend support matrix; unsupported devices are documented and graceful. Never change optics, runtime and components in one unreviewable commit. Every milestone requires migration notes, tests, before/after evidence, and rollback path.

## 12. Performance & benchmarking
Proposed internal budgets (not measured): CSS-only minimal example <= 25 KiB gzip CSS and <= 15 KiB gzip framework JS, excluding application/assets/host framework; optical chunks opt-in and reported separately. Idle decorative rendering zero scheduled frames after settle. Active animation target p95 full frame <= 16.7 ms on named reference 60 Hz devices for declared scenes; 8.3 ms stretch target at 120 Hz, not universal guarantee. CPU submit time is not GPU frame completion. Profile full frame intervals, dropped frames, long tasks, memory, GPU where supported, teardown. Benchmark low/mid/high hardware, Chrome/Edge/Firefox/Safari, mobile Safari/Chrome, DPR 1/2/3; cold/warm cache, 1/10/50 active surfaces, scroll 10k virtual rows, resize/morph, context loss and slow device. Use same content and interactions for alternatives; report exact version, device, OS, browser, resolution, backend, quality, data count, runs and dispersion; record median and p95. Adaptive quality budgets global resources, prioritize visible/interacting surfaces, reduce sampling/resolution before effect downgrade, hysteresis to avoid flicker. Core Web Vitals targets LCP <=2.5s, INP <=200ms, CLS <=0.1 at field p75 per device class on reference deployed sites; framework alone cannot guarantee them. Publish lab separately from field measurements.

## 13. Definition of done (each work package)
- Contract and dependency changes reviewed; typed public API and migration if changed; no duplicate token system; no unapproved user preset changes.
- Unit + integration tests; negative input, cancellation, cleanup, SSR where relevant. Visual baselines for supported theme/state/viewport; screenshot diffs require review and calibrated tolerance. Browser smoke includes actual renderer path and fallback path.
- WCAG 2.2 AA relevant criteria: normal text 4.5:1, large text 3:1, required non-text contrast 3:1, target size minimum 24 CSS px or applicable exceptions; aim 44 px touch where practical; focus not obscured, keyboard navigation, screen reader, zoom/reflow, RTL, reduced motion and forced colors. Dynamic backgrounds require actual rendered contrast and backing fallback; automated tests alone insufficient.
- Security: validate JSON, limits on points/keyframes/pixels, prototype-pollution/XSS guards, CSP-compatible runtime, no arbitrary code from presets, dependency and license review, no secret or private project data in exported diagnostics by default.
- Runtime reports backend and fallback reason, perf metrics, compatibility. No leak on repeated mounting/unmounting; production Studio absent. Evidence includes commands, versions, pass/fail, blockers. Untested stays unverified. Quality gate failure is not marked complete.

## 14. Competitive evaluation plan
Benchmark tasks: build responsive form + dialog; 10k-row virtualized table; 3 themes; shared element expand; textured animated gradient; app-wide material edit; agent installs component in existing Laravel. Compare against representative stacks (Bootstrap, Tailwind + headless, Motion + chosen UI stack) using equivalent outcomes and required accessibility. Score 0–5 per criterion with evidence, weighted: accessibility/functionality 25%, performance 25%, visual capability 20%, developer effort 15%, agent workflow 10%, maintainability 5%. Do not claim wins where competitor lacks intended optical feature: mark not applicable and compare equivalent output where feasible. Metrics include bytes, render p95, task time, files touched, user prompt/token use, failed cases, configuration reproducibility. Publish raw methodology and limitations. Target differentiation: fewer manual steps and richer visual editing without regressions in core behavior.

## 15. Immediate execution order (next agent)
1. Extract v0.4.5 unchanged, record checksum and 46-test baseline. Commit separate legacy snapshot. Run all existing browser tests on supported environment; fix CI to include style build and style-browser.py. Record GPU/native blockers instead of silently skipping.
2. Write ADRs for package boundaries, namespace, config precedence, optional effects, accessibility and Studio security. Scaffold workspace and public TypeScript contracts; keep old exports working.
3. Build tokens + scoped store and test resolution/transactions/undo/roundtrip; integrate one existing glass handle and one neutral button with registry. Create Vite/Blade minimal demo.
4. Build shared runtime and budget scheduler as opt-in path, compare baseline; implement Studio MVP for global/type/instance controls, export and explicit safe save; prove no Studio in production.
5. Finish CSS utilities + elemental recipes, semantic icon registry and basic button/field recipes. Stabilize before complex component packs. Use sections 17–23 as normative component requirements and release gates; sections 24–32 define motion and effect requirements. First motion slice in 0.5 must show CSS hover, scroll reveal and reduced-motion-safe background without importing optics; do not wait for 0.7 to start basic motion.

## 16. Primary reference documentation
- Tailwind theme and responsive: https://tailwindcss.com/docs/theme ; https://tailwindcss.com/docs/responsive-design ; https://tailwindcss.com/docs/detecting-classes-in-source-files
- Bootstrap approach: https://getbootstrap.com/docs/6.0/getting-started/approach/ (version 6 development line; do not assume stable release)
- Radix primitives: https://www.radix-ui.com/primitives/docs/overview/introduction
- Motion: https://motion.dev/docs/react ; https://motion.dev/docs/react-layout-animations
- Storybook testing: https://storybook.js.org/docs/writing-tests/
- TanStack: https://tanstack.com/table/latest/docs/overview ; https://tanstack.com/virtual/latest/docs/introduction
- DTCG stable format: https://www.designtokens.org/tr/2025.10/format/
- WCAG 2.2: https://www.w3.org/TR/WCAG22/
- Core Web Vitals: https://web.dev/articles/vitals


## 17. Elemental foundation (normative expansion)
Elemental means visual primitives and interaction building blocks, not an extra rendering layer. Every component must consume semantic tokens or approved component tokens. Preserve native semantics and user project token authority. No optical renderer needed for ordinary controls. All sizes below are proposed design defaults in CSS px, not Apple constants.

| Family | Inventory | Contract |
|---|---|---|
| Layout | Box, Flex, Stack, Inline, Grid, Container, Spacer, Center, AspectRatio, ScrollArea, Separator, SplitPane | logical properties, breakpoints, container queries, min-width/overflow, RTL |
| Text | Text, Heading, Label, Caption, Link, Code, NumericText, Truncate, VisuallyHidden | semantic heading levels, fluid sizing, tabular numerals, wrapping, zoom/reflow |
| Visual | Surface, MaterialSurface, GradientSurface, Image, Avatar, Icon, IconBadge, Swatch, Divider, Skeleton, Spinner | optional engine, explicit fallback, media dimensions, accessible names |
| Status | Badge, Chip, Tag, Dot, Progress, Meter, StatusText, EmptyState, ErrorState | color plus text/icon, meaningful status, correct live region only as needed |
| Interaction | Pressable, FocusRing, FocusScope, RovingFocus, DismissableLayer, Portal, Anchor, VisuallyHidden | keyboard, touch, pointer cancellation, focus return, cleanup, SSR-safe |

Proposed shared size scale: xs 24, sm 32, md 40, lg 48, xl 56; touch profile aims at 44+ target where practical; visual icon can be smaller than its hit area. Compact density is not permission to remove accessible targets. Use a common 4 px spacing basis with semantic aliases; do not hardcode values in recipes. Component anatomy: root, leading, label/content, trailing, indicator, helper, error, overlay where applicable. Respect logical start/end in RTL. Use component-local CSS variables only for actual local overrides. Stable component IDs enable Studio edits; avoid capturing input values or private data in inspector exports.

### 17.1 Icon and symbol system
- `IconRegistry` maps semantic names (search, save, close, filter, calendar, sortAscending, check, mixed, warning) to licensed SVG assets. Adapter can use Lucide or another audited icon set; do not bundle Apple proprietary assets. Use per-icon imports, consistent viewBox, currentColor, stroke widths and optical alignment. Provisional size grid 12/16/20/24/32 and stroke weights from theme tokens. Support outline, filled, duotone where asset permits; no fake fill conversion.
- Support custom app icons via validated SVG paths or vetted component modules; strip scripts, event handlers, external references and unsafe markup. No arbitrary imported SVG/HTML injection. Document source/license/attribution. Avoid duplicate semantic names or silent swaps.
- Decorative icons hidden from AT; meaningful standalone icons have accessible name; icon-only buttons require accessible label and focus ring. Do not infer button action from icon shape alone. Mirror only directional icons in RTL. Preserve checkmark/error meaning without color.
- Symbol motion recipes: check draw, chevron rotate, loading spin, bell pulse, favorite toggle, expand/collapse; no infinite decorative motion, reduced-motion alternatives, stable bounds. Do not promise arbitrary path morphs without compatible path geometry. Icon never reflows adjacent text during state changes.
- Studio: change family, size, weight, color role, motion recipe, alignment; export references, not duplicated assets. Tests: snapshot matrix at sizes/DPR; keyboard and accessible names, RTL, missing icon fallback, license manifest and tree-shaking.

## 18. Functional controls and common API
All interactive recipes expose native or equivalent accessible semantics, a controlled/uncontrolled value contract where applicable, a stable ID, slots, size, density, variant, material, state, events, focus policy, and cleanup. Separate value state from visual state; Studio edits appearance, never real form data. Typical proposed adapter API: `value`, `defaultValue`, `onValueChange(value, meta)`, `disabled`, `readOnly`, `required`, `invalid`, `name`, `id`, `size`, `variant`, `material`, `motion`. Only expose relevant properties; distinguish input/change/commit, cancellation and async pending. Document event ordering and prevent duplicate dispatch. Native controls should still work in form submission with JS disabled when feasible. For complex widgets follow WAI APG pattern and test with assistive technology, not merely ARIA attributes.

| Pack | Components | Non-negotiable behavior |
|---|---|---|
| Actions | Button, IconButton, FAB, SplitButton, ButtonGroup, ToggleButton, SegmentedControl | correct button type, pending/disabled, repeat activation guard where needed, keyboard, no accidental submit |
| Text/number | Field, TextInput, Textarea, Password, Search, Email, Tel, Number, Currency, Percent, OTP, MaskedInput | label/help/error, IME, paste, selection/caret, locale, autofill, validation |
| Selection | Checkbox, CheckboxGroup, RadioGroup, Switch, Select, MultiSelect, Listbox, Combobox, Autocomplete, TreeSelect, Cascader | stable option IDs, single/multiple/mixed, keyboard/typeahead, clear, disabled, async races |
| Range | Slider, RangeSlider, Stepper, Rating, ColorPicker | min/max/step, keyboard alternatives, value text, pointer capture/cancel, touch |
| Forms | FormGroup, Fieldset, ValidationSummary, Wizard/Stepper, FilePicker, Dropzone | native submit/reset, server error mapping, async pending/cancel, dirty state, upload progress/errors |
| Overlay | Tooltip, Popover, DropdownMenu, ContextMenu, Dialog, AlertDialog, Drawer, Sheet, CommandPalette | anchor, collision, focus, Escape, outside press, nesting, modal/non-modal distinction |
| Navigation | Tabs, Accordion, Breadcrumb, Pagination, Navbar, Sidebar, BottomNav, Dock, StepNav | active/selected semantics, routing adapter, keyboard and responsive overflow |
| Feedback | Toast, Snackbar, Alert, Banner, Progress, Skeleton, EmptyState, ErrorState | priority, announcements, dismiss/pause policy, recovery, no focus theft |
| Media | AvatarGroup, Gallery, Carousel, ImageGrid, Lightbox, VideoControls | labels, dimensions, lazy loading, keyboard, pause, alternative text |
| Advanced | SortableList, ResizablePanel, DragDropZone, Kanban, TreeView, Timeline, ChatBubble, MessageComposer | stable IDs, cancellation/undo, keyboard equivalents, virtualization as needed |

### 18.1 Selection and popup specifics
Checkbox supports checked, unchecked and indeterminate; mixed is derived from child selection and not treated as checked in native submission. Radio is exclusive; Switch toggles settings, not arbitrary form semantics. Select chooses values; Menu invokes actions; Combobox filters suggestions. Do not conflate their focus and keyboard models. Dropdown supports placement, flip/shift, max height, nested menus where appropriate, typeahead, search, groups, option disabled reasons, empty/no-result/loading/error, async cancellation and stale-response rejection, multi-select removable chips, mobile sheet alternative. Focus returns on dismissal where appropriate; portaled overlay follows anchor and respects scrolling, clipping, safe areas and nested modal boundaries. Evaluate Floating UI positioning adapter; use shared overlay manager. Animation must not delay action availability, steal focus or make option targets move during selection.

### 18.2 Form and value correctness
Validation modes configurable: on blur, change after touched, submit; server remains authority. Separate localized display from canonical data. Never convert monetary amounts through imprecise floating arithmetic where exact values are required: use decimal strings/integer minor units or host decimal adapter. Currency and number formatting via Intl with explicit locale/currency; preserve caret and incomplete edit states. Support error summary links, field errors associated with controls, reset/dirty tracking, pending submit and failure recovery. No password or financial values in diagnostic exports; visual presets never contain form values. File uploads: accept constraints are UX only; server must validate content and permissions. No hidden network actions.

## 19. Date, time and calendar pack
| Component | Capabilities |
|---|---|
| DateField / DatePicker | typed or calendar selection, min/max, unavailable dates, clear, required, month/year jump, keyboard navigation |
| DateRangePicker | start/end, inclusive date labels, presets, hover preview, invalid/reversed range policy, open-ended range only if explicit |
| TimeField / TimePicker | 12/24-hour, step, minute precision, optional seconds, typed input and accessible wheel alternative |
| DateTimePicker | combine date/time with explicit zone policy; handle DST ambiguous/nonexistent times where applicable |
| MonthPicker / YearPicker / QuarterPicker | accounting/reporting periods, configurable fiscal year |
| Calendar / Schedule view | week/month, locale first day, event indicators, range highlights, disabled days, keyboard accessible navigation |
| PeriodFilter | today, last 7 days, this month, custom; injected clock and configured timezone; explicit boundary semantics |

Data contract: date-only `YYYY-MM-DD` (no implicit conversion to UTC midnight); time-only separate; instant ISO timestamp with offset/UTC; business zone IANA identifier explicit when needed. Default locale configurable (example id-ID), example business zone Asia/Jakarta, not hardwired. Date range server filtering: for date-only inclusive end, convert via business zone to half-open interval [start, next-day-start), not 23:59:59.999; account for DST. Do not calculate timezone offsets manually. Evaluate existing date value/calendar adapters (e.g. React Aria/@internationalized/date for React), use native controls if suitable. Preserve server timezone and cutoff rules, do not embed finance logic in picker. Test leap years, month boundaries, invalid date strings, empty/partial range, locale, timezone, DST gaps/folds, keyboard, mobile, focus return and screen reader. Theme and material only decorate control, not alter dates. Studio may edit visual calendar layout and tokens, not selected date or business rules.

## 20. Table and DataGrid pack (enterprise priority)
Choose the simplest useful component. `Table` = semantic HTML table for read-only tabular data; `DataTable` = sorting/filtering/pagination/selection over native table; `DataGrid` = interactive cell navigation/editing with grid keyboard semantics; `TreeGrid` = hierarchical rows; `VirtualList` = large non-tabular content. Do not add role=grid to every table. Evaluate TanStack Table and Virtual as optional adapters, not mandatory base dependencies. The host owns data, authorization, calculations and persistence.

| Capability | Requirements |
|---|---|
| Column model | stable IDs, typed accessors, headers, alignment, min/max sizes, resize/reorder/pin/hide, grouped headers |
| Display | density, sticky headers/footer, zebra optional, wrapping/truncation, numeric tabular alignment, responsive overflow, detail view |
| Query | sorting single/multi, typed filters, search, pagination offset/cursor, remote/local declared explicitly, query reset rules |
| Selection | checkbox mixed state, stable row ID, page/all-matching scope explicit, exclusions, bulk selection count, clear |
| Editing | cell/row editing, validation, commit/cancel, optimistic update only with rollback, pending/error, conflict/version handling |
| Data states | initial load, background refresh, stale, empty, no results, partial error, retry, unknown total count |
| Scale | server query adapter, virtualization optional for rows/columns, keyboard focus retained when virtual items unmount, overscan budget |
| Persistence | versioned user column preferences and saved views; never persist sensitive rows by default |
| Export | hooks for CSV/XLSX/print; explicit current page/all matching scope, server authorization, formula injection mitigation |
| Accessibility | table captions/headers, grid keyboard when interactive, announce sorting/selection/loading, screen reader, zoom, touch |

Query contract proposed: `{ mode, pageSize, cursor, sort, filters, search }` with validated field IDs/operators; backend uses allowlists, never raw SQL from browser. Request cancellation/latest-response guard. For cursor pagination, no fake page count if unavailable. Server-side sorting/filtering/pagination must use same dataset; local sorting of one remote page is not global sort. Virtualization is a rendering optimization, not database optimization. Row selection across remote pages must use explicit query snapshot/selection semantics and server revalidation, not array index. Financial totals from authoritative backend or clearly identified complete local dataset; page subtotal distinguished from grand total; never sum a partial virtual view as full total. Currency, dates and status use canonical values with localized renderers. No heavy glass effect per cell/row; optional material only in floating toolbar/filter panel. Test 10k virtual rows and realistic remote datasets on named hardware, sticky/pinned layout, selection persistence, race conditions, edit rollback, long labels, RTL, keyboard, screen reader, export escaping. Reference app: Laravel finance transaction list with filters, date ranges, status, bulk actions, server paging and reconciliation-safe totals.

## 21. Component style recipes and Studio
For each component publish a recipe matrix, not a copied implementation: semantic variant (primary/secondary/quiet/destructive etc. as appropriate), size/density, theme, material, geometry, interaction state, motion, responsive behavior. Default business controls use solid/neutral surfaces. Glass/frost/volume/statement gradients are opt-in where legibility permits. State priority: disabled/pending constraints, invalid/required semantics, focus-visible always visible, press/hover as decorative; focus and invalid can coexist. Reduced motion disables decorative morph, not functionality; reduced transparency/forced colors use readable fallback. State transitions must preserve logical state and hit targets. Component registry includes anatomy, token schema, capabilities, controlled events, dependencies, accessibility pattern, visual variants and tests. Studio exposes global/theme/type/instance/state scopes, icon/geometry/spacing/material controls, state preview (isolated fixture, not mutating real app), responsive preview, theme contrast, undo/redo, export, provenance and explicit save. No Studio in production. Agent reads compact manifest first and chooses functional component by task, never recreates an existing implementation just to change its style.

## 22. Expanded execution backlog and release gates
| ID | Stage | Deliverable | Acceptance |
|---|---|---|---|
| E01 | 0.5 | Elemental tokens, sizes, layout primitives | all token-driven, SSR, responsive/RTL, no optical imports |
| E02 | 0.5 | Icon registry + basic icon recipes | license manifest, accessible names, missing icon, tree-shaking |
| E03 | 0.5 | Component contract + Studio binding | stable IDs, per-type/instance overrides, JSON roundtrip, no prod Studio |
| E04 | 0.6 | Actions, field primitives, common controls | native submit/reset, state/keyboard, touch, error/IME tests |
| E05 | 0.6 | Overlay manager + selections | focus, Escape, collision, nested overlays, async races, mixed checkbox |
| E06 | 0.6 | Date/time/period controls | leap/DST/locale/range/keyboard tests and canonical values |
| E07 | 0.6 | Table and DataTable baseline | native semantics, sort/filter/page/selection, server adapter demo |
| E08 | 0.6 | Navigation/feedback/media basic packs | keyboard, routing boundaries, status announcements, responsive |
| E09 | 0.7 | Advanced geometry and motion recipes | no focus/target regressions, reduced motion, material opt-in |
| E10 | 0.8 | DataGrid/TreeGrid + virtual/remote/edit/export | realistic server/virtual benchmarks, rollback, permissions boundary |
| E11 | 0.8 | Advanced UX patterns + Studio full | ERP + consumer + creative reference apps, inspector/presets, accessible flows |
| E12 | 0.9–1.0 | Distribution and full matrix | docs/CLI, browser/AT audit, regression/perf/security gates |

E01–E12 refine existing roadmap; they do not replace baseline stabilization 0.4.6. No milestone may claim component complete merely from a screenshot. Use test matrices across light/dark, neutral/expressive, compact/touch, keyboard/mouse/touch, normal/reduced motion, forced colors, zoom and RTL; test relevant combinations with pairwise matrix plus high-risk exhaustive cases. Reference flows: date-range filtered finance table, page vs all matching selection, editable form with server error, nested dropdown and mobile sheet, keyboard-only date picking, destructive confirmation, accessible icon-only toolbar, theme switch without losing application state. All new packs remain proposed until implemented and tested.

## 23. Additional references and implementation choices
- WAI APG patterns: https://www.w3.org/WAI/ARIA/apg/patterns/ ; grid https://www.w3.org/WAI/ARIA/apg/patterns/grid/ ; date picker https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/ . Examples guide behavior; manual AT testing remains required.
- TanStack Table overview: https://tanstack.com/table/latest/docs/overview ; virtualization https://tanstack.com/table/latest/docs/framework/react/guide/virtualization . Evaluate pinned stable release and compatibility before adopting; do not assume latest docs match installed version.
- Floating UI: https://floating-ui.com/docs/flip ; https://floating-ui.com/docs/autoupdate . Candidate positioning adapter, not a complete accessibility layer.
- React Aria DatePicker: https://react-aria.adobe.com/DatePicker (documentation entry; verify package version during implementation). Candidate for React, not mandatory Vanilla/Blade dependency.
- Component and icon choices remain proposed; audit license and API compatibility during implementation. No new source code or test execution in this revision.


## 24. Universal motion and effects: product contract
Motion is a first-class framework capability, not an optical add-on. Support ordinary HTML, solid enterprise controls, text, icons, media, background, charts and route transitions independently of glass. The objective is useful movement: orient, reveal, explain state, maintain continuity, or selectively establish brand character. A visually elaborate effect is optional, never a substitute for layout/UX correctness. All effects must use the same registry, token/config scopes and cleanup contract. Ship CSS-only recipes first, then load advanced motion or visual backends only for explicitly registered elements.

Reference capabilities: native CSS scroll/view timelines and Web Animations API; Motion for scroll, layout, sequences, stagger and text splitting; GSAP ScrollTrigger/SplitText as optional advanced adapters; View Transition API for supported route or view transitions. They are candidates, not mandatory dependencies. Verify support, package versions, licensing, bundle cost and semantics during implementation. Own the motion schema, policy, material coupling, shared scheduler, Studio and presets; do not clone mature engines just to increase feature count. No proprietary Apple animation constants or claims of exact compositor reproduction.

### 24.1 Motion profiles and decision rules
| Profile | Suitable context | Defaults |
|---|---|---|
| Off | Accessibility preference or deliberately static | No decorative motion; instantaneous logical state |
| Quiet | ERP, data grids, forms, finance | 100–180 ms feedback, no parallax, no autoplay, no row-wide stagger on filtering |
| Normal | Consumer app, dashboard, everyday UI | 120–220 ms feedback; 200–360 ms disclosure; modest spring |
| Expressive | Landing, portfolio, onboarding, selected focal regions | 300–650 ms reveal; bounded depth; explicit long ambient effect |
| Cinematic | Opt-in storytelling/editorial experience | Authored timeline; scroll and media controls; static/linear accessible alternative |

Durations are initial design targets, not empirical laws. A specific theme may be quieter, but cannot override accessibility or functional correctness. Select by purpose, reading task, input device, context, visual hierarchy, viewport, device tier and user preference. No animated decoration inside large table cells by default. Do not add hover-only actions, forced scroll hijacking, autoplay carousels, distracting endless text scramble, or decorative effects on every button. Prefer one focal motion region per viewport in ordinary apps. Explicit user-enabled decorative loops must be pausable and suspend offscreen. True loading indicators may run only while actual work is pending. No fake progress.

## 25. Motion preset registry and public API
The companion `Liquid-UI-Motion-Catalog-v3.json` is a machine-readable PLANNED catalog of **131 unique recipes** in 10 families. It intentionally contains metadata rather than arbitrary executable JS or fabricated finished keyframes. Each implementation must add versioned executable recipe, validated property tracks, semantic target slots, timing tokens, fallback, sample story, tests and capability flags. An ID can be resolved only if the implementation registry marks it supported for the backend. Unknown or unimplemented recipes produce a diagnostic and stable static state, not silent fake motion.

Proposed usage (not available in v0.4.5):
```html
<section class="lu-grid lu-gap-6" data-lu-motion="reveal-stagger" data-lu-id="feature-grid">
  <article data-lu-motion-slot="item">...</article>
</section>
<button class="lu-button lu-motion-press" data-lu-motion="press-spring">Save</button>
<h1 data-lu-motion="text-word-stagger">Design with clarity.</h1>
<div data-lu-motion="bg-aurora-wave" aria-hidden="true"></div>
```
```ts
const handle = motion.mount(element, { preset: 'expand-morph', targetId: 'quick-capture' });
handle.play(); handle.pause(); handle.seek(0.5); // normalized 0..1
handle.setTarget({ state: 'expanded' }); // interruptible physics where applicable
handle.update({ durationMs: 320 }); handle.cancel(); handle.dispose();
```
Proposed descriptor: `{schemaVersion, id, group, targetSlots, trigger, playback, tracks, durationMs, delayMs, repeat, easing, spring, reducedMotion, fallback, costTier, dependencies, supportedBackends, constraints}`. Track entries include `property`, `unit`, `keyframes`, `composition`, `priority`, `interpolation`; times monotonic and in range; property names allowlisted; finite numbers only. Preserve authored/semantic value separately from transient motion value. No script/eval/HTML or arbitrary selectors in JSON. Stable component and slot IDs from registry, not generated positional selectors. Scope order defined in section 4. Multiple triggers require explicit event policy, not double animation on hover + focus + state.

### 25.1 Catalog of planned effects

**scroll-triggered (10 recipes)**

| Preset ID | Purpose | Preferred backend | Reduced-motion behavior |
|---|---|---|---|
| `reveal-fade` | Reveal section | css-waapi | visible |
| `reveal-rise` | Reveal card with small vertical travel | css-waapi | visible |
| `reveal-slide` | Reveal section horizontally | css-waapi | visible |
| `reveal-scale` | Reveal illustration with subtle scale | css-waapi | visible |
| `reveal-clip` | Unmask an image or headline | waapi | visible |
| `reveal-blur` | Sharpen decorative image on entry | waapi | visible |
| `reveal-stagger` | Reveal collection in order | timeline | visible |
| `reveal-grid` | Reveal bento or gallery by row | timeline | visible |
| `reveal-exit` | Hide nonessential decorative layer on exit | waapi | static |
| `reveal-directional` | Choose entry based on scroll direction | timeline | visible |

**scroll-linked (14 recipes)**

| Preset ID | Purpose | Preferred backend | Reduced-motion behavior |
|---|---|---|---|
| `scroll-progress` | Reading progress indicator | scroll-native | instant-progress |
| `parallax-background` | Background depth | scroll-native | static |
| `parallax-foreground` | Decorative foreground depth | scroll-native | static |
| `scroll-scale` | Controlled image zoom | scroll-native | static |
| `scroll-opacity` | Decorative layer fade | scroll-native | static |
| `scroll-mask` | Progressive image reveal | scroll-native | visible |
| `scroll-text-color` | Highlight text by reading progress | scroll-native | plain-text |
| `scroll-gradient-shift` | Move gradient points with scroll | visual | static |
| `scroll-header-compact` | Shrink sticky header without obscuring content | timeline | instant-state |
| `scroll-nav-indicator` | Track current section | scroll-native | instant-state |
| `scroll-sticky-story` | Progress through sticky visual narrative | timeline | linear-content |
| `scroll-horizontal-story` | Horizontal visual story with vertical alternative | timeline | linear-content |
| `scroll-edge-soft` | Progressive soft edge at fixed toolbar | visual | solid-edge |
| `scroll-edge-hard` | Higher separation edge at toolbar | visual | solid-edge |

**text (15 recipes)**

| Preset ID | Purpose | Preferred backend | Reduced-motion behavior |
|---|---|---|---|
| `text-fade` | Swap labels with opacity | css-waapi | instant-text |
| `text-slide` | Slide label into place | waapi | instant-text |
| `text-word-stagger` | Reveal words in sequence | timeline | plain-text |
| `text-grapheme-stagger` | Reveal user-perceived characters | timeline | plain-text |
| `text-line-reveal` | Mask reveal measured lines | timeline | plain-text |
| `text-typewriter` | Present short decorative headline | timeline | instant-text |
| `text-scramble` | Decorative short headline effect | timeline | instant-text |
| `text-rolling-label` | Rotate between optional labels | timeline | instant-text |
| `text-number-count` | Animate displayed numeric value | timeline | exact-value |
| `text-number-roll` | Rolling digits with stable dimensions | timeline | exact-value |
| `text-gradient-sweep` | Move subtle gradient over heading | visual | plain-text |
| `text-variable-weight` | Animate variable-font weight on emphasis | waapi | plain-text |
| `text-underline-draw` | Indicate link or selected heading | css-waapi | instant-state |
| `text-highlight-reveal` | Reveal background highlight behind text | waapi | instant-state |
| `text-crossfade` | Swap text without changing semantic value late | waapi | instant-text |

**background (14 recipes)**

| Preset ID | Purpose | Preferred backend | Reduced-motion behavior |
|---|---|---|---|
| `bg-mesh-drift` | Animate Gaussian mesh points | visual | static |
| `bg-aurora-wave` | Flowing aurora color field | visual | static |
| `bg-fluid-field` | Organic field motion | visual | static |
| `bg-prism-beam` | Refractive spectral beam | visual | static |
| `bg-atmospheric-drift` | Soft atmosphere and light | visual | static |
| `bg-halo-expand` | Light halo grows behind focal object | visual | static |
| `bg-gradient-pan` | Shift background gradient position | css-waapi | static |
| `bg-gradient-crossfade` | Transition between palettes | visual | static |
| `bg-spotlight-pointer` | Soft light follows pointer with bounds | visual | static |
| `bg-grain-static` | Deterministic static grain texture | visual | static |
| `bg-noise-flow` | Continuous seeded procedural field when explicitly enabled | visual | static |
| `bg-sculptural-light` | Move light across virtual folds | visual | static |
| `bg-theme-transition` | Transition decorative background between themes | waapi | instant-state |
| `bg-radial-pulse` | Finite soft light pulse | visual | static |

**hover-press (17 recipes)**

| Preset ID | Purpose | Preferred backend | Reduced-motion behavior |
|---|---|---|---|
| `hover-tone` | Semantic color change | css-waapi | instant-state |
| `hover-lift` | Small elevation shift | css-waapi | instant-state |
| `hover-shadow` | Subtle shadow change | css-waapi | instant-state |
| `hover-outline` | Emphasize boundary | css-waapi | instant-state |
| `hover-underline` | Link underline transition | css-waapi | instant-state |
| `hover-icon-shift` | Small decorative icon shift | css-waapi | instant-state |
| `hover-image-zoom` | Contained image zoom | css-waapi | static |
| `hover-tilt` | Bounded decorative perspective tilt | physics | static |
| `hover-magnetic` | Small inner decoration follows pointer | physics | static |
| `hover-spotlight` | Light follows local pointer | visual | static |
| `hover-border-light` | Directional light around surface | visual | instant-state |
| `press-compress` | Compress material geometry | physics | instant-state |
| `press-spring` | Press and settle with spring | physics | instant-state |
| `press-ripple` | Contained finite response from press origin | waapi | instant-state |
| `focus-ring` | Visible keyboard focus transition | css-waapi | instant-state |
| `switch-thumb` | Move selection thumb | physics | instant-state |
| `check-draw` | Draw checked symbol | waapi | instant-state |

**presence-layout (16 recipes)**

| Preset ID | Purpose | Preferred backend | Reduced-motion behavior |
|---|---|---|---|
| `enter-fade` | Entrance of popover or card | css-waapi | visible |
| `enter-scale` | Entrance of anchored overlay | waapi | visible |
| `exit-fade` | Exit of decorative overlay after semantic close | waapi | hidden |
| `collapse-height` | Accordion disclosure with layout measured | timeline | instant-state |
| `expand-morph` | Button expands to panel with actual contour | physics | instant-state |
| `merge-split` | Shared contour joins or separates | visual | instant-state |
| `layout-reflow` | FLIP or measured layout transition | layout | instant-state |
| `layout-reorder` | List item reorders with stable IDs | layout | instant-state |
| `shared-element` | Move shared visual between two locations | layout | instant-state |
| `stagger-enter` | Collection entrance sequence | timeline | visible |
| `stagger-exit` | Collection exit sequence | timeline | hidden |
| `nav-indicator` | Move active tab indicator | physics | instant-state |
| `page-crossfade` | Router-controlled page swap | view-transition | instant-state |
| `page-slide` | Optional directional route transition | view-transition | instant-state |
| `modal-sheet` | Anchored or sheet entrance and dismissal | physics | instant-state |
| `popover-anchor-morph` | Source control morphs to overlay | layout | instant-state |

**gesture-physics (11 recipes)**

| Preset ID | Purpose | Preferred backend | Reduced-motion behavior |
|---|---|---|---|
| `drag-follow` | Track pointer with stable hit region | physics | direct-input |
| `drag-snap` | Snap to explicit destination | physics | direct-input |
| `drag-inertia` | Release momentum with bounded travel | physics | instant-state |
| `drag-rubber-band` | Resist overshoot and return | physics | direct-input |
| `swipe-dismiss` | Dismiss via optional gesture | physics | direct-input |
| `swipe-reveal` | Reveal explicit row actions | physics | direct-input |
| `pinch-zoom` | Zoom media or canvas with keyboard alternative | physics | direct-input |
| `pan-zoom` | Move media within constrained bounds | physics | direct-input |
| `resize-panel` | Resize split panel with keyboard equivalent | physics | direct-input |
| `carousel-snap` | Native scrolling or optional physics snap | physics | instant-state |
| `dock-magnify` | Decorative icon emphasis within stable layout | physics | static |

**feedback-data (14 recipes)**

| Preset ID | Purpose | Preferred backend | Reduced-motion behavior |
|---|---|---|---|
| `loading-spin` | Actual pending feedback | css-waapi | static-status |
| `skeleton-shimmer` | Optional loading placeholder sweep | css-waapi | static-status |
| `progress-fill` | Visual progress follows actual value | css-waapi | instant-progress |
| `success-check` | Finite success confirmation | waapi | instant-state |
| `error-emphasis` | Brief non-displacing invalid feedback | css-waapi | instant-state |
| `toast-in-out` | Toast presence without stealing focus | waapi | instant-state |
| `notification-dot` | State change emphasis | css-waapi | instant-state |
| `badge-update` | Update status badge | waapi | instant-state |
| `cell-value-flash` | Subtle non-color-only changed-cell highlight | css-waapi | instant-state |
| `row-insert` | Insert row with stable ID | layout | instant-state |
| `row-remove` | Remove row with correct focus return | layout | instant-state |
| `chart-reveal` | Decorative series reveal using chart adapter | timeline | exact-value |
| `chart-update` | Transition series preserving labels and values | timeline | exact-value |
| `empty-state-reveal` | Present empty state | waapi | visible |

**media-svg (10 recipes)**

| Preset ID | Purpose | Preferred backend | Reduced-motion behavior |
|---|---|---|---|
| `image-mask` | Reveal media through mask | waapi | visible |
| `image-crossfade` | Swap loaded images | waapi | visible |
| `image-zoom-shared` | Open media using shared visual identity | layout | instant-state |
| `image-ken-burns` | Optional bounded decorative pan and zoom | waapi | static |
| `svg-stroke-draw` | Draw decorative vector path | waapi | visible |
| `svg-path-morph` | Morph validated compatible paths | timeline | instant-state |
| `symbol-rotate` | Rotate expand/collapse or direction symbol | css-waapi | instant-state |
| `symbol-state-morph` | Transition compatible icon state geometry | timeline | instant-state |
| `symbol-pulse` | Finite semantic feedback pulse | waapi | instant-state |
| `media-wipe` | Reveal image with clipping path | waapi | visible |

**material-motion (10 recipes)**

| Preset ID | Purpose | Preferred backend | Reduced-motion behavior |
|---|---|---|---|
| `materialize-glass` | Form glass by increasing optical strength | visual | instant-state |
| `dematerialize-glass` | Remove glass through bounded optical transition | visual | instant-state |
| `material-compression-light` | Increase dark surface lightness on shrink | visual | instant-state |
| `material-adaptive-blur` | Change blur with measured geometry | visual | instant-state |
| `material-spectral-shift` | Update thin-film highlight with light direction | visual | instant-state |
| `material-thickness` | Change virtual depth with shape | visual | instant-state |
| `material-gradient-morph` | Interpolate gradient points and colors | visual | instant-state |
| `material-light-sweep` | Finite directional highlight response | visual | instant-state |
| `material-contact-shadow` | Update colored shadow with depth | visual | instant-state |
| `material-tint-transition` | Perceptual tint transition | visual | instant-state |

## 26. Runtime, composition, mathematics and triggers
### 26.1 Backend routing
1. CSS for simple state transitions, opacity, transform and native animations. No JS on ordinary hover/focus where not required. Respect `hover` and `pointer` queries; focus-visible/keyboard is independent.
2. WAAPI for controllable time animations, seek, reverse, cancellation; native scroll/view timeline when supported; fallback IntersectionObserver for enter/exit and passive scroll listener + shared RAF for progress. Never replace scroll-linked progress with a one-shot reveal without declaring fallback.
3. Optional Motion/GSAP adapter for complex sequences, stagger, layout or text; one owner per animated property. No duplicated animation engines for same operation, no global adapter initialization on unused pages.
4. Own analytic spring, geometry/material and visual renderer when needed. GPU path optional, CPU bounded, CSS/static fallback. Use View Transitions when available and safe; router remains responsible for navigation, data, focus and history. Feature-detect APIs at runtime; unsupported features never block interaction.

`MotionRegistry -> TriggerBroker -> Clock/Progress -> TrackEvaluator -> Composer -> DOM/Visual Adapter`. Shared scheduler owns dirty sets, visibility, frame budget and monotonic time. Batch layout reads before writes; avoid layout thrashing. A geometry track writes shape state once, then optics/blur/film/light consume it. One writer per property; separate wrapper slots for positional transform and decorative transform. Priority: accessibility/disabled constraints > direct gesture > semantic state transition > authored timeline > ambient decoration. Interrupt/cancel lower-priority owners, read current value and velocity if compatible, explicitly hand over. Use replace by default; additive composition only for compatible units and documented offsets. No silent additive brightness twice. Pause when hidden; policy defines resume from current state or jump to latest logical state; never replay stale interactions. Cleanup restores owned properties, observers, RAFs, media listeners, inline styles and capture; does not undo newer user state. `will-change` temporary only. No persistent global scroll handlers per element.

### 26.2 Mathematical contracts
- Time progress `u = clamp((now - start - delay) / duration, 0, 1)`; duration zero resolves immediately. Scroll progress `p=clamp((s-start)/(end-start),0,1)`; define zero-length range as explicit step. Recompute geometry after resize/fonts/images and nested scroller changes, without jumping if anchors remain valid.
- Easing: `smoothstep(u)=3u²-2u³`, `smootherstep(u)=6u⁵-15u⁴+10u³`; cubic Bézier solve x(t)=u before evaluating y(t), not directly substituting u for t. Linear, step/hold, cubic and spring are separate segment modes. Clamp only properties that require bounds (opacity, blur, radius); do not discard legitimate position overshoot.
- Reactive physics: `m*x''+c*x'+k*(x-target)=0`; `omega=sqrt(k/m)`, `zeta=c/(2*sqrt(k*m))`. Analytic or stable substep implementation, retarget preserves x and velocity, test irregular intervals and long frame gaps. Stop after position and velocity tolerances hold, snap to exact endpoint. A scrubbed timeline is deterministic and time-addressable; it must not accumulate state by integrating previous scrub frames.
- Velocity from timestamped pointer deltas, smooth with `alpha=1-exp(-dt/tau)`; use coalesced events where useful and clamp outliers. Inertia `v(t)=v0*exp(-lambda*t)`; position integrates velocity. Rubber band overshoot `f(d)=sign(d)*L*(1-exp(-abs(d)/L))`; limits explicit, never move actual hit region magnetically away from pointer. Snapping uses documented nearest/velocity-biased rules; offer keyboard and non-drag alternative.
- Layout transition FLIP: measure first/last rectangles after committed layout, invert visual transform and play to identity. This is appropriate for ordinary visual continuity; actual glass morph uses interpolated geometry and rerenders optics. Handle zero size, nesting, scroll offsets, transforms, unmount, and route cancellation. No snapshots of private data in exports.
- Color transitions interpolate in OKLab/OKLCH with hue path explicit and gamut mapping. Keep gradient field points in normalized coordinates; topology changes use matched IDs or crossfade. Energy-like light blending uses linear RGB. Animate seeded noise via continuous phase, never random per frame. For decorative background source i, `wi=exp(-||p-pi(t)||²/(2*sigma_i²))`; normalize weights with epsilon guard. Avoid banding via stable subtle dithering. Tone-map and clamp at output. No claims that approximations are physically identical to iOS.
- Stagger delay `di = clamp(base + rank(i)*step,0,maxDelay)`; preserve DOM reading order, use stable IDs, limit total reveal duration (proposed <= 700 ms for ordinary collection). For numeric count, semantic value updates immediately and display interpolation finishes at exact host value; never use animated numbers for transactions or validation.

## 27. Specialized engine requirements
### 27.1 Scroll engine
Separate `scroll-triggered` (enter/leave events, threshold, once/replay, direction, dwell/hysteresis) from `scroll-linked` (progress, start/end offsets, axis, scrub, clamp, progress mapping). Native scrolling is default. Respect nested scrollers, RTL logical axis, mobile viewport, safe areas, sticky positioning and scroll restoration. Avoid intercepting wheel/touch by default; optional sticky storytelling uses CSS sticky with reachable document content and skip link; horizontal storytelling provides linear alternate layout and keyboard/AT reachability. Keep critical content visible if JS fails, no opacity-zero initial SSR state without fallback. No layout shifts from scroll effects. Progress bar uses actual scroll range, handles zero range. Existing Scroll Edge Engine remains separate from scroll narrative; preserve foreground sharpness, pointer events, and readable solid fallback. Test reverse scroll, fast scroll, resize, font load, anchor links, nested containers, restoration/back, keyboard and reduced motion.

### 27.2 Text, number and symbol engine
Split by locale-aware grapheme clusters (Intl.Segmenter or audited fallback); respect words/lines, ligatures, emoji, combining marks, bidi/RTL, line wrapping, fonts and viewport. Keep original semantic text once; decorative split spans aria-hidden, use separate accessible semantic text where needed. Do not split live input, selected/editable text, links or complex rich text by default. Preserve copy/search/selection and layout; reflow resplits only if needed, cancels prior animation, restores original DOM on dispose. No untrusted `innerHTML`; insert via text nodes. Typewriter/scramble reserved for short decorative text, not important instructions or data. Exact values remain authoritative; animate presentation only, no screen-reader announcements per frame, stable tabular-width or measured number slots. Icon animation preserves meaningful names and target geometry. Test locale id-ID, RTL, CJK, emoji sequences, font loading, narrow layout, zoom, clipboard, reduced motion and disabled JS.

### 27.3 Background, gradients and light engine
Use existing style families; animate normalized source positions, spreads, hue/lightness, phase, noise and optical coupling rather than replacing canvas every frame. Optional gradient layers (mesh, aurora, prism, fluid, atmospheric, grain, sculptural) consume one preset contract. All effects independent from glass. Static default; opt-in animated backgrounds have explicit pause controls if sustained, visibility suspension, capped FPS/pixel budget, stable seed, no flicker; use static image/CSS fallback when GPU unsupported. Protect text with contrast-aware backing; contrast validated across sampled timeline frames, worst-case extrema and representative backdrops, not only start/end. Do not animate backgrounds underneath dense data areas by default. Support solid theme change and no forced transparency. Test seamless loops if authored, DPR and resizing, gamut, texture cache, background tab, CPU load, screenshot determinism.

### 27.4 Hover, press, focus, gesture and cursor engine
Hover embellishment only when pointer supports it; touch uses press/cancel semantics, keyboard uses focus-visible and native activation. Never suppress focus ring for aesthetics. Button remains actionable even before animation settles; loading prevents duplicate submissions only per documented logic. Decorative magnetic/tilt/cursor effects target inner layer, not actual control or hit box; no replacement of native cursor on important controls; no pointer-following overlays that intercept input. Pointer capture and cancellation release; support ESC and pointercancel. For drag/swipe/pinch provide buttons/keyboard/non-gesture alternatives, preserve scroll and zoom. Never use animation state to authorize business action. Test multiple input types, interruption, lost pointer capture, fast toggles, disabled state, target size and reduced motion.

### 27.5 Presence, navigation, layout and advanced effects
Presence controls visual retention while semantic state changes promptly; exiting hidden content inert and not focusable, modal focus return remains immediate/appropriate, only visual snapshot persists. Route transitions coordinate with host router and pending navigation, never delay real data or block browser back; restore focus and scroll correctly. Shared element uses unique stable IDs, handles duplicates as explicit diagnostic, avoids exposing private UI or including overlay snapshots unexpectedly. Layout reorder preserves form state/selection/focus. Support sequences, stagger, media masks, chart updates, symbol animation, state feedback. SVG path morph requires compatible topology or normalized path resampling with bounded complexity and validated paths; fallback crossfade. No arbitrary remote SVG or video asset loading from imported presets. Rive/Lottie-style assets or chart/video adapters can be evaluated later, with license, reduced motion, controls and package size checks. Do not create their runtimes from scratch in P0.

## 28. Studio motion workspace and live configuration
Extend Studio MVP to show real mounted app instances, not isolated simulations only. Inspector includes: selected target/slot, trigger, motion profile, duration, delay, repeat, direction, easing curve, spring k/c/m or mapped period/damping, actual backend, fallback, per-scope provenance, performance cost. Advanced workspace: timeline tracks for geometry/color/light/blur/gradient/opacity/transform; zoom timeline, play/pause/reverse/seek, markers, add/move/delete keyframe, per-segment interpolation, curve editor, multi-select, duplicate, snapping, undo/redo, compare before/after, preview at 0.25/0.5/1/2x, deterministic export. Show unsupported properties read-only with explanation. Scroll editor selects scroller and target, previews start/end markers and progress, supports reverse and responsive ranges. Text editor chooses splitting granularity without editing business content. Gradient editor exposes point positions, palette, spread, phase, loop and grain. Interaction preview triggers hover/press/focus only in isolated fixture; never auto-submit a live form or perform route/financial action to preview motion. Studio reads actual runtime diagnostics, never invents FPS or backend. Production excludes all dev editor code and write endpoints; only validated config and needed recipes remain.

Save draft locally, explicit Save writes canonical project config through the secure dev integration in section 8, or exports JSON for standalone lab. Global, theme, type, instance and state overrides; design-token source of truth remains authoritative. Record version, scope, backend support, user locks and changed keys. No live preview mutation of business state. Provide keyboard-accessible numeric inputs alternative to sliders/timeline drag. Export only visual config, no text/financial data or full DOM snapshots. Motion config is orthogonal to material and theme; changing theme must not reset selected motion unless explicit policy says so.

## 29. Performance, accessibility and regression gates for motion
- WCAG 2.2 AA relevant gates from section 13 remain mandatory. Apply pause/stop/hide where required (automatically started movement lasting over 5s alongside content), and avoid flashing hazards (no rapid flashing presets; apply WCAG three-flashes threshold). Additionally target WCAG 2.3.3 Animation from Interactions (AAA) for non-essential motion: allow disable. Respect `prefers-reduced-motion`, listen to changes during session; do not merely reduce duration on parallax, zoom or large motion; remove or replace. Prefer static, instant or small opacity transition where safe. Never hide critical content, alter business data, or trap focus. Test screen reader announcements and keyboard with normal/reduced motion, high contrast, mobile touch and zoom.
- Performance: transforms/opacity preferred for simple visuals; paint/compositing cost measured, not assumed. Expensive blur/filter, layout and canvas/shader work opt-in. One active shared scheduler per app context; zero continuous decorative frame requests after idle, offscreen or hidden. Global adaptive budget with priority and hysteresis; degrade resolution/frequency/particles before dropping nonessential effect, never reduce functional hit targets or legibility. Limit simultaneous active effects by measured scene/device, not fixed universal count. Reuse textures, avoid capturing same backdrop repeatedly, avoid allocation per pixel/frame. Report frame interval p50/p95/p99, dropped frames, CPU/GPU as available, long tasks, layout shift, memory and bundle bytes.
- Reference benchmarks: 30/100 revealed items; 300/1000 graphemes (stress only, not recommended); 1/5 full-viewport background surfaces; 50 ordinary controls with hover; 1/10/50 optical surfaces; virtual table scroll with no per-cell decoration; nested sticky content; rapid route transitions; 100 mount/cancel/dispose cycles. Measure actual named browser/hardware, DPR, refresh rate, effect profile, backend, sample count, cold/warm. Compare CSS-only and optional adapters for same output. Preserve v0.4.5 tests and screenshots. Report unsupported backend explicitly.
- Unit tests: progress endpoints/reverse, zero duration, monotonic time, spring retarget/velocity, stagger bounds, property conflicts, gradient point interpolation, grapheme splitting, malformed input, cancellation, deterministic seek. Browser: no-JS final content, reduced motion, keyboard, focus, touch, hover, scrolling, resize, SSR/hydration, route cancellation, hidden tab, memory cleanup, actual pixels for visual effects. Visual snapshots at authored time 0/25/50/75/100%, plus reverse and interrupted state. Test stable time/seed in CI. Manual UX evaluation for visual naturalness, readability, clarity, and motion sickness risk. Do not use screenshot-only pass as proof of runtime behavior.

## 30. Extended work packages and dependencies
| ID | Milestone | Deliverable | Gate |
|---|---|---|---|
| M01 | 0.5 | Motion contracts, registry, semantic timing/profile tokens | Validated metadata, unknown recipe safe fallback, no optics dependency |
| M02 | 0.5 | Shared clock, CSS/WAAPI backend, property ownership | No idle RAF, cancel/dispose, native hover and reduced-motion test |
| M03 | 0.5 | Starter effects: fade/rise, hover/press, basic background, Studio scoped binding | Actual app live changes; export roundtrip; no prod Studio |
| M04 | 0.6 | Functional motion recipes for form, overlay, navigation, feedback | Keyboard/AT/focus/submit correctness; pending loop stops |
| M05 | 0.6 | Scroll trigger/progress, native and fallback paths | Nested scrolling, fast reverse, resize, no-JS, reduced motion |
| M06 | 0.6 | Text/number/symbol recipes and locale adapter | Graphemes, RTL, accessible text once, exact numeric endpoint |
| M07 | 0.7 | Animated gradients/backgrounds and material coupling | Pixel evidence, deterministic phase, contrast, adaptive budget |
| M08 | 0.7 | Gesture, inertia, rubber band, snap | Interrupt, velocity, bounds, alternatives, cancellation |
| M09 | 0.7 | Layout/shared element/route transition adapters | Stable IDs, focus/state/history, fallback, rapid route cancel |
| M10 | 0.7 | Multi-track timeline and advanced geometry/material choreography | Deterministic seek/reverse, smooth retarget, old optics regression |
| M11 | 0.8 | Studio full scroll/text/gradient/motion timeline editor | Live actual app, undo/redo, persistence/conflict, no business mutations |
| M12 | 0.8–1.0 | Full catalog implementation, benchmark, docs, dependency audit | Supported preset matrix with real tests; unimplemented IDs explicitly reported |

Dependencies: B01–B05 before migration; C02/C04/C05/C06 before M01/M02 and Studio bind; E01/E03 before M03; functional primitives before M04; M02 before M05/M06/M07/M08; component stable IDs and router adapter before M09; motion ownership and visual geometry contract before M10; all supported tracks before M11; publish only verified recipes in M12. Parallelize independent recipes after contracts. Keep v0.4.5 defaults unchanged. V1.0 gates apply to declared stable support set, not every experimental effect; catalog must distinguish stable, beta, planned and unavailable. No calendar promises or feature count substitutes for quality.

## 31. Agent execution contract and reference apps
Agent selects animation by declared purpose, interaction type, profile, target slot, existing tokens and capability matrix. Read compact registry first; never load full engine source for a trivial hover. Propose effect IDs and reason, required backend and cost, reduced-motion behavior and test plan; reuse existing code. If user chooses an exact style, preserve its config; if not, use minimal suitable profile. Do not install multiple competing animation libraries blindly. No arbitrary executable animation in presets. For existing projects use scoped opt-in adoption with no global reset or changes to business flow. Journal planned/actual changes, impact and test status using section 9.

Reference app coverage:
- Enterprise ERP: date range, dropdown, checkboxes, table filtering/paging, form errors, toast, collapsible sidebar, quiet hover/press and optional soft scroll edge. No flashy row animation or animated financial values by default.
- Consumer mobile web: floating nav, expanded search, chat bubble shape, swipe/drag with alternate controls, shared image, modal sheet, native scrolling, reduced motion.
- Creative landing: multi-point gradient hero, clipped heading reveal, responsive stagger, scroll progress, restrained parallax, sticky story with linear alternative, media wipe, finite micro-interactions. Static content fallback; no scroll hijacking. Compare visual quality and performance with representative Motion/GSAP implementations using pinned versions and equivalent content.

Acceptance: each app supports theme switch without losing user state, profile switch live without reload where supported, config roundtrip, accessible interaction, no unneeded backend chunks, production Studio excluded. Measure AI tasks: add scroll reveal, replace hero gradient, configure hover, tune motion timeline, implement accessible data table with filters; compare time, files, dependency bytes, prompt tokens and correct outcomes. Do not claim superiority from feature checklist alone.

## 32. Additional motion references and revision status
- MDN CSS scroll-driven animation: https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll-driven_animations ; WAAPI: https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API ; View Transition API: https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API ; reduced motion: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/%40media/prefers-reduced-motion . Verify browser support in target matrix.
- Motion scroll: https://motion.dev/docs/scroll ; layout: https://motion.dev/docs/layout-animations ; text: https://motion.dev/docs/split-text ; timeline: https://motion.dev/docs/animate ; stagger: https://motion.dev/docs/stagger .
- GSAP ScrollTrigger: https://gsap.com/docs/v3/Plugins/ScrollTrigger/ ; SplitText: https://gsap.com/docs/v3/Plugins/SplitText/ . Optional candidates; verify version/license/adapter scope before use.
- WCAG 2.2: https://www.w3.org/TR/WCAG22/ (2.2.2, 2.3.1, 2.3.3 and relevant AA criteria).

Revision 3 preserves Revision 2 elemental, icon, table, date, form, geometry, theme, runtime and agent requirements and expands motion as a full framework subsystem. The new catalog is a design backlog, not working runtime code. No library source changes, browser or native build verification performed in this revision. The previously recorded 46-test baseline remains historical evidence from the original audit, not a new execution. All new durations, API signatures and milestones are proposed. Source document and catalog were checked for section completeness and unique preset IDs. Before implementation, pin dependencies and resolve API/platform support through B01–B05 and M01 gates.
