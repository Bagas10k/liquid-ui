# Style templates — v0.4.5

Use the catalog as optional recipes. Project semantic/component tokens remain authoritative. Never replace existing approved optical values simply because a preset is selected. Use `presets/catalog.json` to discover the 24 recipes and the individual JSON files for exact configuration. Review a chosen recipe and adjust only relevant values; do not load every renderer or preset into every component.

## Selection

- Glass: Crystal Clear and Quiet Toolbar for floating controls; Silk Frost when backdrop readability requires it; Prismatic Lens for small accents, not body text. Prismatic Lens is the existing edge-refraction model, not a full-surface spherical lens.
- Colored glass: Obsidian Morph for dark controls with compression-responsive lightness; Sapphire Action for prominent actions; Emerald/Rose only when semantic colors fit. Preserve foreground backing where required.
- Volume: Midnight Sapphire, Royal Cobalt, Electric Blue, Azure Glow, Glacier Cyan, Pearl Ice. These are independent virtual-volume surfaces, not transparent refracting optics. Use a compatible host semantic accent, not a second color authority. Best for one or two expressive actions.
- Statement gradients: Peach Mesh, Nocturnal Aurora, Prism Beam, Fluid Pop, Atmospheric Fog, Grain Editorial, Sculptural Silk, Solar Halo, Polar Bloom, Neutral Workspace. Use as decorative background, hero, onboarding or brand surfaces, not behind dense tables unless quiet enough. Avoid simultaneous competing focal points.

## API

Install the `web` local npm package. Import existing glass CSS and optional styles CSS. Example:

```js
import {attachVisualStyle, getStyleTemplate} from '@local/liquid-glass/styles';
import '@local/liquid-glass/style.css';
import '@local/liquid-glass/styles.css';
const recipe = getStyleTemplate('obsidian-morph');
const handle = attachVisualStyle(button, recipe, {
  source: appOwnedBackdropCanvas,
  tokens: {highlight: projectHighlight},
  material: {color: projectSecondaryActionColor}
});
// Colored glass: handle.glass.update({tokens:{...}}), handle.update({material:{...}}), handle.applyFrame({...}).
// Uncolored glass: handle.update({tokens:{...}}).
// Dispose on unmount:
handle.destroy();
```

Procedural gradients/volume use `attachVisualStyle(element, 'prism-beam', {gradient:{...}})` or `attachVisualStyle(element, 'royal-cobalt', {volume:{...}})`, then `handle.update({spread:.25})` / `handle.update({depth:.4})`. Do not apply multiple handles to the same element. Provide a host semantic foreground and tested backing (`.lg-procedural-label` is a conservative option), accessible focus, and `--lg-style-fallback` matching the design. Procedural volume and gradient are not actual backdrop refraction. `drawProceduralStyle` also supports an app-owned canvas; if it is actually the visible backdrop, existing glass can sample it. Do not paint into a glass optical canvas itself. For gradient surfaces behind text use scrims/backing and verify actual contrast; do not assume the average color suffices.

Motion metadata gives a suggested motion preset and spring period/bounce. The standalone catalog uses these spring controls for compact/expanded preview; production agent maps the metadata to existing reactive spring or timeline API and verifies reduced motion. Gradient `phase` is a numeric input for existing timeline tracks; no perpetual animation by default. Animate only if justified, throttle and measure. UI preview is standalone, not a repository writer, app inspector or native editor.

## Math

Mesh field: Gaussian radial basis weights `exp(-||p-p_i||²/(2 sigma²))`; normalize weights and mix in OKLab, then gamut-map to sRGB. Fluid modifies coordinates using sinusoidal domain warping. Aurora/prism/halo use analytic ridge/ring distance Gaussian envelopes, atmosphere uses a horizon envelope, sculptural uses continuous periodic shading. Deterministic coordinate hash grain avoids random flicker between identical frames. These are procedural approximations rather than physical simulation; no claim that film thickness is used for statement gradients.

Virtual volume: rounded-box SDF and square-root depth profile; per-channel absorption `alpha = -log(max(.002, linearBase))`, transmission `exp(-alpha * (.45 + .85 * depth * thickness))`; interior directional shading is smooth, edge illumination follows SDF normals with edge weighting; bounded scatter and bloom. No ray tracing, actual internal reflections, or outside halo bloom. Volume is a separate decorative Canvas layer. Its colors are not imported as literal component values if the host has semantic tokens.

## QA and platform

Web: test original refraction, all recipes, switching and cleanup, actual pixel response, contrast, reduced motion, and resource usage. Procedural renderer is CPU Canvas 2D with per-surface pixel budget, not GPU. Full-screen live animation at 60 FPS is not promised. For Android/iOS recipes serve as reference only; new procedural shader/renderer ports are not included. Preserve native material when appropriate. Existing native and WebGL verification gates remain outstanding. See TEST-REPORT.md. Do not publish the lab or package to production without review.
