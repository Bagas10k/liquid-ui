# Quality gates and delivery

## Mandatory acceptance checks
Mark each PASS, FAIL, NOT TESTED or NOT APPLICABLE with evidence. A design mockup cannot pass runtime gates. Never fabricate screenshot, benchmark or accessibility results.

| Gate | Acceptance |
|---|---|
| Hierarchy | Glass reserved for functional floating/control layer; content readable |
| Backdrop | Actual eligible background moves correctly under stationary glass; no self-blur or recursion |
| Optics | Tier B shows bounded contour-localized distortion on a patterned backdrop; no seam, tearing or excessive chromatic effect |
| Lighting | Contour highlight is subtle, coherent and not a uniform thick border |
| Foreground | Text/icons remain sharp; contrast verified across worst-case backgrounds |
| Tokens | Existing source extended; no duplicated roles or raw visual values in components |
| Interaction | Press, focus, selected, disabled, drag and dismissal behave correctly where applicable |
| Layout | No clipping/overlap at supported sizes, font scales, keyboard and safe areas |
| Accessibility | Screen reader, keyboard, touch target, contrast, reduced motion/transparency tested as applicable |
| Compatibility | Unsupported API/browser and disabled effects produce usable fallback |
| Performance | Representative hardware profiled; no unbounded allocation or capture loop |
| Privacy | No unauthorized cross-app capture or unnecessary permissions |

## Test scene matrix
Light, dark, monochrome, high-frequency text, saturated photo, moving checker, empty scene; scroll both directions, resize, rotate, change theme, open keyboard, rapid tap, interrupted animation, drag, background/foreground lifecycle. Test supported OS boundaries and lower-end device. For web test supported browser engines and fallback. For overlay test permission denied/revoked, system blur disabled, screen edge and app switching. Compare same content with glass disabled, tier C and tier B when available.

## Failure diagnosis
- Looks like frosted card: inspect actual backdrop and edge displacement; reduce excessive uniform blur/tint.
- Looks like neon/plastic: reduce border/highlight strength, remove ornamental gradients, use consistent light direction.
- Text blurry: move foreground out of optical pass.
- Background swims or jumps: fix coordinate transforms and capture invalidation; inspect density and scroll offset.
- Dark/light flicker: stabilize contrast resolver with hysteresis or use opaque fallback.
- Black fringe: inspect premultiplied alpha, color space, sampling padding and mask.
- Slow scroll: profile GPU/CPU, eliminate repeated captures, reduce sampled region/resolution, degrade tier.
- Looks unlike reference despite optics: compare silhouette, spacing, typography, content hierarchy and component placement before increasing effects.

## Delivery report
State target platform/versions, chosen tier per surface, token changes, component files, rendering pipeline, fallback and why, visual comparisons, test evidence, performance measurements if available, accessibility checks, known gaps and decisions made without explicit guidance. For a new implementation include reproducible commands appropriate to the repository. For review include severity and concrete corrective action. Do not present an approximation as Apple's proprietary renderer.

## Reference starting points
Apple Human Interface Guidelines: https://developer.apple.com/design/human-interface-guidelines/
Apple SwiftUI documentation: https://developer.apple.com/documentation/swiftui/
Android RuntimeShader: https://developer.android.com/reference/android/graphics/RuntimeShader
Android RenderEffect: https://developer.android.com/reference/android/graphics/RenderEffect
MDN backdrop-filter: https://developer.mozilla.org/en-US/docs/Web/CSS/backdrop-filter
WCAG 2.2: https://www.w3.org/TR/WCAG22/
Consult current platform documentation before implementing version-sensitive APIs. Links are reference entry points, not evidence of live verification.
