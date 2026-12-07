---
name: liquid-glass-ui
description: Design, implement, review, and refine production UI inspired by Apple Liquid Glass. Activate for liquid glass, optical glass, floating controls, translucent navigation, glass shaders, or requests to reproduce iOS-style material. Do not substitute generic glassmorphism.
---

# Liquid Glass UI — Design & Engineering Standard

## 1. Mission and precedence
Produce a coherent, readable interface whose floating controls behave like optical material, not transparent cards. Apple native APIs are preferred on supported Apple platforms; elsewhere build an explicitly labeled approximation. Never promise pixel-identical proprietary rendering. Apply existing project architecture, ui-build-standard, and design-token-system first. Existing token files are authoritative; extend them rather than creating a competing system. Preserve existing naming conventions, business behavior and accessibility.

## 2. Mandatory workflow
1. Inspect repository, framework, OS/browser targets, existing tokens, components, theme, navigation and rendering constraints. For design-only work inspect supplied references and identify target viewport.
2. Identify user tasks, information hierarchy, content density and interaction states. Do not redesign unrelated flows.
3. Inventory surfaces: content, structural, floating controls, modal, system overlay. Choose glass only where it communicates separation or context.
4. Analyze reference: silhouette, edge thickness, tint, apparent depth, backdrop frequency, highlight direction, motion and contrast. Separate observable traits from assumptions about Apple's implementation.
5. Choose rendering tier using references/platforms.md. Verify actual backdrop access before selecting shaders. State limitations.
6. Extend existing semantic/component tokens. Build one reusable material primitive and shared interaction state machine. Read references/material.md and references/components.md.
7. Implement a material test scene before rolling out: text, photo, dark/light checker, scrolling content, moving shapes, empty backdrop. Compare clear, regular and opaque variants.
8. Integrate components without changing task semantics. Verify keyboard, touch, focus, screen reader, safe areas and reduced motion.
9. Capture screenshots and motion samples if tooling permits; test on representative hardware. Apply references/qa.md. Iterate based on observed defects, not arbitrary decoration.
10. Report changed files, rendering tier, fallback, test evidence, unverified items and remaining limitations. Never claim a visual test was run without evidence.

## 3. Non-negotiable visual rules
- Content is the hero. Glass is a functional layer above content, not the background of every card.
- Avoid stacked translucent panels, indiscriminate blur, neon glow, rainbow gradients, white outlines around everything, heavy shadows and ornamental floating elements.
- Glass must sample actual content behind it when claiming backdrop rendering. A blurred copy of its own children is incorrect.
- Preserve recognizable backdrop structure where appropriate; refractive edges should be localized, not a uniformly distorted image.
- Highlights follow contour and consistent illumination; do not use a thick constant white stroke as a substitute.
- Keep labels/icons crisp and outside the optical distortion pass. Contrast wins over transparency.
- Use coherent continuous-looking curves, consistent optical padding and generous hit targets. Shape follows function, not universal pill styling.
- Do not copy Apple branding, icons or assets without appropriate rights; use platform-native or project iconography.
- Do not invent unsupported APIs. Consult installed SDK/types or official documentation when uncertain.

## 4. Architecture contract
Content scene -> backdrop provider -> optical renderer -> material surface -> foreground content -> interaction semantics.
The backdrop provider owns capture/coordinate transforms and invalidation. Renderer owns blur, refraction, tint, highlight, mask and shadow. Surface owns shape, bounds and variant. Component owns content and behavior. Theme resolver owns token values and contrast policy. Motion controller owns interaction transitions. No screen-level duplicated shader constants or raw visual values in components.

Conceptual API (adapt names to repository): GlassSurface(shape, variant, interactionState, backdropSource, content). Variants: clear, regular, opaqueFallback. States: idle, hover where supported, pressed, focused, selected, disabled, dragging. Never force a fake backdrop if unavailable.

## 5. Design decisions
Use regular glass for persistent navigation and controls over unpredictable content; clear only over controlled backgrounds with reliable contrast. Use opaque surfaces for dense reading, forms, destructive confirmations or unsupported rendering. Selected controls should have unmistakable state independent of color. Use native navigation conventions unless user requests a different flow. Preserve platform safe areas and keyboard insets. Avoid layout shifts on press. Use responsive width constraints rather than absolute screen coordinates.

## 6. Implementation references
- references/material.md: optical model, tokens, tuning and motion.
- references/platforms.md: native Apple, Android, web, fallback and performance.
- references/components.md: component recipes and layout rules.
- references/qa.md: acceptance criteria, failure diagnosis and delivery.
Read relevant references before implementation. These are starting points, not measured Apple specifications.

## 7. Output contract
For design-only requests: deliver layout, component hierarchy, material map, state descriptions, responsive behavior and visual rationale. For code requests: implement working reusable components, token integration, supported fallbacks and tests where feasible; do not stop at a mockup. For review: list severity, evidence, cause and concrete fix. For image generation: describe visible optical effects, composition and lighting without claiming functional rendering. If platform is unknown and materially affects implementation, ask one question; otherwise infer from repository and disclose assumption.

## Library v0.2 integration
When this kit is present, read `references/optics-motion.md` and the kit README before implementing optical lighting and morphing. Use existing renderer, `createMorph`/`createGlassGroup` (web), `MorphGlassSurface` (Android), native SwiftUI glass container (Apple). Do not generate independent duplicate shaders or token systems. Verify actual backend and disclose untested SDKs.

## Library v0.3 spectral integration
When a requested glass material has rainbow, prismatic, iridescent or chromatic highlights, load `references/spectral-lighting.md`. Use the shipped spectral uniforms/tokens (not an independent CSS gradient), keep the center clear, and recalculate the spectrum with shape morph and light direction. Native Apple uses native glass; inaccessible backdrops and accessibility fallbacks omit spectral effects. Validate pixels and record the backend before completion.

## v0.4 integration
For automated backdrop, adaptive quality, sampled contrast, shared GPU/AGSL morph, and native build gates, read `references/integration-v04.md`. Do not use arbitrary DOM capture or cross-app screenshot workarounds. Never report native or GPU success without strict tests on the relevant SDK/backend.

## Blur & film upgrade (v0.4.1)
Use [blur-film.md](references/blur-film.md). Prefer Gaussian prefilter; keep foreground, specular highlights and lens geometry separate. Respect the existing host tokens and user preset. Native verification remains mandatory.

### Motion and keyframes (v0.4.2)
Read `references/keyframe-motion.md` before creating an animation. Choose physics or authored timeline according to interaction; never invent Apple internal constants. Preserve existing optical and material tokens.


## Scroll Edge Engine (v0.4.3)
When content scrolls beneath pinned controls, read `references/scroll-edge.md`. Prefer native Apple scroll-edge API where supported; elsewhere use library overlay and actual backdrop or declared fallback. Keep controls sharp, use live `update()` and persist selected settings in the existing token source. Do not duplicate blur/optical engines or ship the demo panel. Verify native builds and device performance before production.

## Adaptive color material
When a user requests colored glass, dark compression lift, elegant gradients or size-dependent blur, read `references/color-material.md`. Reuse the new color layer and motion API, do not implement a global brightness filter. Preserve original optical tokens and semantic foreground.

### Style recipe selection (v0.4.5)
When asked to select or create a glass, colored volume or statement gradient style, read `references/style-templates.md` and the chosen JSON recipe in the package's `presets/` folder. Preserve repository token authority. Use the existing renderer appropriate to the family, keep decorative layers separate from semantics, and validate actual pixels, contrast, motion and fallback. Use style-studio.html for calibration; exported JSON is input to integration, not an automatic repository update.
