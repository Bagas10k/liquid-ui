# Scroll Edge Engine (v0.4.3)
Use for scrollable content that passes beneath pinned controls. Keep the toolbar, icons and accessibility tree independent of the treatment. Do not blur the scroll container itself. Apple reference: https://developer.apple.com/design/human-interface-guidelines/scroll-views and https://developer.apple.com/documentation/swiftui/scrolledgeeffectstyle.

## Web
Import `attachScrollEdge` from `@local/liquid-glass` and `@local/liquid-glass/style.css`. The viewport must be positioned, containing the scroll element and pinned controls as siblings. Put scroller at default z-index (or 0), overlay at 1, controls at 2 or above. Keep the viewport clipped if needed. Avoid filter/opacity/mask on parent containers that isolate the backdrop; browser backdrop roots may limit sampling. Do not put overlay over interactive content that must remain readable. One handle per edge; top and bottom may coexist; avoid excessive overlap. CSS horizontal activation assumes LTR scrollLeft; RTL requires caller-specific adaptation. Use `inset` to position within viewport, not for safe area automatically.

```js
const edge = attachScrollEdge(viewport, scroller, {
  style: 'soft', edge: 'top', length: 160, blur: 24,
  tint: .65, color: '#e9eff2', softness: .78,
  activation: 'always', activationDistance: 32, inset: 0
});
edge.update({blur: 28, length: 180}); // no rebuild; scheduled next frame
// save edge.config to your project's authoritative token config
edge.destroy(); // call on unmount
```

`style`: soft (masked multi-band blur), hard (constant blur with abrupt boundary), none. `edge`: top/bottom/left/right. `length`: 0–400 CSS px, `blur`: 0–48 CSS px (nominal control, soft uses multiple smaller blur radii), `tint`: 0–1, `color`: #RRGGBB from project token, `softness`: .1–1, `activation`: always or scroll (strength ramps from scroll offset / activationDistance at the relevant edge), `activationDistance`: 1–300 CSS px, `inset`: 0–400 CSS px. CSS fallback is a tint scrim; forced colors/reduced transparency/contrast-more use opaque separation. `backend` reports selected path, not frame-rate or visual verification. Update changes on next animation frame; `refresh()` manually schedules recalculation; `destroy()` releases observers and event listeners. No DOM capture or extra dependency. Browser layer compositing is an approximation, not a true continuous spatial Gaussian or Apple renderer. Use scoped tokens, never duplicate the optical material engine.

## Android source (not compiled here)
Use `GlassScrollEdgeOverlay` in a Compose Box, after scrolling content and before pinned toolbar. Supply a matching app-owned ImageBitmap excluding toolbar when available (e.g. a correctly mapped `GlassBackdropHost` capture); API 31+ uses Compose blur and an alpha mask, not web multi-band blur. API 29–30/no source: gradient tint fallback. Pass `strength` from actual scroll state and `reduceTransparency` from app policy. Avoid stale captured frames while scrolling; fallback to gradient if capture is too slow. Bitmap must represent the exact viewport. For bottom edge pass `edge = GlassScrollEdge.Bottom`. Large viewport blur can be expensive; measure on device. Horizontal edges not implemented in native adapter.

## Apple native source (not compiled here)
Use `.glassScrollEdge(.soft, for: .top)` on scroll view hierarchy with iOS 26 SDK, and `.hard`, `.automatic`, `.none` as needed. Native system owns blur strength, geometry and timing; web slider values cannot be passed to Apple's native effect. Older iOS retains its original behavior. Custom blur is not implied.

## QA
Verify that foreground controls remain legible and hit-testable, blur changes pixels only near the boundary, no duplicate effects, no hard edges for soft, dynamic resizing, scroll activation, light/dark, accessibility fallback, lifecycle cleanup. Native SDK build and real scrolling performance are required before production. Standalone `scroll-edge-demo.html` supports live controls and JSON export; not the app-wide Studio. Do not include developer demo in production bundles.
