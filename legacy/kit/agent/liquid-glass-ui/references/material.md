# Optical material specification

## Render pipeline
Use a padded backdrop region in screen coordinates. Exclude the glass itself and foreground to prevent recursive feedback. Capture only permitted content. Expand capture bounds for blur/displacement and clamp safely at scene edges. Keep sampling aligned while scrolling, resizing and animating. Use a shared source for nearby surfaces where practical.

1. Compute signed distance d to rounded shape (negative inside), antialiased mask, inward edge distance e = max(-d,0), outward normal n = normalize(gradient(d)). Use consistent pixel units after density conversion.
2. Define edge weight w = 1 - smoothstep(0, edgeWidth, e). For a stylized optical approximation, sample backdrop at p + n * displacement * w^2. Tune sign against visual reference; this is not a physically exact refraction model. Use bounded displacement and avoid discontinuities at corners. Optional subtle interior magnification around center; avoid obvious fish-eye distortion.
3. Filter backdrop with a normalized blur kernel or platform blur. Preserve more detail in clear variant; regular uses stronger diffusion. Sample a padded region; do not smear clipped boundaries. Where possible use separable blur and downsample only the blur pass. Refraction may sample the filtered scene; optionally blend a sharper edge sample for lens-like detail.
4. Composite a restrained theme-aware tint over sampled backdrop. Use correct alpha/premultiplication and color-space handling for the renderer. Do not multiply opacity of the entire component.
5. Derive directional highlight from normal and light vector: h = pow(max(dot(n,L),0), shininess) * w. Add subtle opposite rim and inner shading if useful. Keep highlights localized and continuous; avoid full white borders. This is an artistic approximation, not Apple's shader.
6. Apply shape mask with antialiasing; render ambient shadow outside mask in a separate pass. Composite sharp foreground last. Ensure no halo or seam at rounded corners.

## Token contract
Primitive values live in the existing token source; semantic and component tokens are the only values used by UI. Example names below are conceptual, adapt to repository. Do not create duplicate tokens for identical roles. All values are proposed tuning ranges in dp/pt/CSS px as appropriate, not Apple constants.

| Semantic role | Clear start | Regular start |
|---|---:|---:|
| glass.blur | 4–12 | 16–28 |
| glass.edgeWidth | 5–12 | 6–14 |
| glass.displacement | 2–6 | 2–8 |
| glass.tintOpacity.light | 0.06–0.16 | 0.18–0.36 |
| glass.tintOpacity.dark | 0.10–0.24 | 0.22–0.46 |
| glass.highlightOpacity | 0.18–0.45 | 0.15–0.35 |
| glass.rimWidth | 0.5–1.5 | 0.5–1.5 |
| glass.shadowOpacity | 0.08–0.18 | 0.10–0.22 |
| glass.shadowBlur | 12–24 | 12–24 |
| glass.shadowOffsetY | 3–8 | 3–8 |

Additional roles: tintColor, foregroundColor, selectedFill, focusRing, opaqueFallback, edgeShade, lightDirection, highlightExponent, samplingPadding, blurScale, motionDuration, springDamping, springStiffness, pressedScale, minimumHitArea, safeAreaGap. Map light/dark/high contrast variants explicitly. Do not treat numeric ranges as required if reference or readability demands other values. Tune blur convention per API (radius and sigma differ).

## Adaptive contrast
Prefer stable theme-aware foreground and tint. If sampling is permitted, estimate luminance over the label's local backdrop after material compositing, not entire screen average. Use conservative worst-case checks and hysteresis to prevent flicker. WCAG target 4.5:1 for normal text, 3:1 for large text and relevant non-text controls. Increase tint/diffusion or switch opaque when necessary. Never rely on shadow alone. Respect reduce transparency/high contrast settings where exposed; provide an app setting otherwise.

## Motion
Motion must communicate continuity and state, not spectacle. Use platform spring or damped animation, interruptible and velocity-aware. Starting targets: press scale 0.97–0.99, response 80–140 ms, release 180–300 ms, shape transition 200–350 ms. Prefer transform over relayout. Selected indicator moves continuously between tabs, not teleporting. Morph only between related shapes; interpolate bounds/radius or use native matched geometry. Keep hit target stable. For dragging, track pointer smoothly, settle with bounded spring, persist valid position. Avoid endless idle shimmer, exaggerated bounce, cursor-tracking light on touch devices. Reduced motion: remove deformation and spatial travel, use immediate state or brief opacity transition. Reduced transparency: opaque material, preserve hierarchy.

## Tuning order
First silhouette and spacing; second backdrop alignment; third contrast/tint; fourth blur; fifth edge displacement; sixth highlights/shadow; seventh motion. Change one variable at a time. Compare against plain opaque control and simple blur control. If the result looks like plastic, reduce uniform highlights and restore backdrop detail; if muddy, reduce blur/tint; if noisy, increase diffusion or use opaque. On flat backgrounds, genuine refraction may be barely visible; do not add artificial decoration to compensate.
