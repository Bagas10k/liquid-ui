# Liquid UI 0.5.0 — Core Preview

Web-first, open-source library under the MIT license. Core Preview; not yet published to npm. This is the first implemented framework slice from Masterplan V3, not a finished Bootstrap/Tailwind replacement. It preserves the complete Liquid Glass Kit 0.4.5 as `legacy/kit/` (source checksums in docs). The new core has no external npm runtime dependency.

## Pengembangan repo

Mulai dari [CONTRIBUTING.md](CONTRIBUTING.md) untuk setup dan alur kontribusi. Lihat [peta source dan milestone](docs/DEVELOPMENT.md), [status lokal](.onefreq/CURRENT_STATE.md), serta [hasil verifikasi penyiapan repo](docs/REPOSITORY-VERIFICATION.md). Dokumen masterplan dan evidence bawaan tetap dipertahankan; fitur yang direncanakan bukan fitur yang sudah selesai.

## Try now
1. Open `studio-demo.html` in a modern Chromium browser (standalone; no server required where local HTML scripts are permitted). Or `npm run dev`, visit `http://localhost:5173/demo/`.
2. Select a theme, then All components / Type / Instance. Click Inspect and click a registered UI element. Change sliders; the actual component updates. For optical controls, select `glass-action`, expand Optics, set refraction/blur/film/light etc. Only explicitly attached glass surfaces receive optical tokens. `radius` and `optics.radius` are separate geometry controls at this stage.
3. Save local stores a draft in browser storage (may be unavailable on restricted file origins). Export JSON is portable; import validates the schema. Save does not write source files. Replace your project's config explicitly with exported JSON when approved.
4. Existing optical style/motion/scroll-edge labs are in `legacy/kit/*.html`. The old 24 presets remain unchanged; Studio v0.5 is not yet a unified editor for those procedural styles and timelines.

## Install in host project
Extract into `libs/liquid-ui`; run `npm install ./libs/liquid-ui`. For Laravel/Vite, put the following in your JS entry. For plain HTML you can import the ESM source using a local server. Existing project tokens stay authoritative: map semantic values to `VisualPatch` or author a host CSS layer above framework variables. There is no automated DTCG migration yet.

```js
import '@local/liquid-ui/style.css';
import {mount} from '@local/liquid-ui';
import config from './liquid.config.json'; // Vite JSON import
const app = mount(document.querySelector('#app'), config);
if (import.meta.env.DEV) {
  const {mountStudio} = await import('@local/liquid-ui/studio');
  await import('@local/liquid-ui/studio.css');
  mountStudio(app, document.querySelector('#dev-studio'));
}
```

```html
<div id="app" class="lu-root">
  <button type="button" class="lu-button lu-press" data-variant="primary"
          data-lu-id="save-order" data-lu-component="button">Simpan</button>
  <label class="lu-check"><input type="checkbox" name="verified">Verified</label>
  <input type="date" class="lu-input" aria-label="Tanggal" name="date">
</div>
```

```js
app.updateConfig('component:button',{radius:20});
app.updateConfig('id:save-order',{material:'volume',accent:'#1951fc'});
```

`solid/frost/tint/volume` here are CSS recipes, not physical optical effects. Optics is explicitly separate:

```js
import '@local/liquid-ui/optics.css';
const glass = await app.attachOptical('save-order', {
  source: backdropCanvas, variant:'clear', backendPreference:'auto'
});
app.updateConfig('id:save-order',{'optics.refraction':15,'optics.iridescence':.26});
```

Source must actually cover the component. CSS/solid fallback is not full optical rendering. For procedural styles use `@local/liquid-ui/styles` and `@local/liquid-ui/styles.css`; old API `attachVisualStyle(element, 'royal-cobalt')` still works. This adapter does not yet bind procedural styles to Studio. For legacy exact same package install `legacy/kit/web`.

## Build / verify
- `npm test`: new unit/contract tests plus 46 legacy tests. `npm run build`: production directory `dist/` excludes Studio and demo; retains opt-in optical source files. `node bin/build.mjs demo/index.html` extracts allowlisted literal utilities from listed source files; dynamic classes require explicit listing or full utilities mode. No general Tailwind parser yet.
- `node bin/liquid.mjs init` creates starter config without overwriting; `doctor` and `validate file.json` available.
- `python bin/standalone.py` builds self-contained demo; `python tests/browser.py` tests with Playwright + Chromium. Browser test uses Storage shim due environment restrictions; test real reload/localStorage on host. Python only needed for demo generation/testing, not runtime.
- `npm run dev` uses Python local server. `dist` can be installed as a separate package for production. In Vite the DEV branch must be tree-shaken; verify actual host bundle before release. See `docs/STATUS.md` and `TEST-REPORT.md`.

## Scope precedence
Default → theme → global override → component type → stable instance ID. Values expose provenance. Current API supports 4 themes, semantic CSS variables, opt-in optical token updates, 16 original icons and 13 starter WAAPI presets. No arbitrary JS/CSS in JSON, no private input values. Store supports undo/redo and bounded history. Studio selection is based on stable IDs. Runtime scheduler batches config writes, not yet all optical draw loops. `dispose()` tears down attached handles, listeners, observer and style overrides. Use SSR-safe imports, mount only in browser. More complete theme modes, interaction state and transient motion precedence are planned.

## License / publishing
Licensed under [MIT](LICENSE), with publication authorized by the project owner. The source repository is public; `private: true` prevents accidental npm publication and does not restrict use under MIT. The package name remains `@local/liquid-ui` for local installation. New icon paths are simple original geometry. No proprietary Apple assets are shipped by this package.

Historical reports and legacy documentation describe pre-open-source development status; the root LICENSE governs this repository. No Apple affiliation or pixel-perfect parity is claimed.
