# Spectral Lighting / v0.3
## Agent contract
Use the existing renderer; do not add animated rainbow borders or hue-rotation. This is a three-band artistic optical approximation, not Apple's internal implementation, not full wavelength integration and not thin-film colorimetry. Native iOS must retain native GlassEffectContainer and glassEffect without fake rainbow overlays. Android AGSL and WebGL require target build/device verification.

## Rendering
1. Derive the signed distance and current surface normal from the actual shape (including smooth union during web group morph).
2. Sample the true backdrop with base refraction. Relative Cauchy-like channel factors R=-.65, G=0, B=1 modify the displacement by dispersion*edge. Blue bends more than green, red less. No RGB shift if refraction=0 or dispersion=0.
3. Compute ordinary specular, Fresnel, tint and nearby environment sample as in v0.2.
4. Compute incidence from N dot light (clamp 0..1), film transmitted cosine via Snell, effective thickness from local direction and depth, and path difference 2*nFilm*t*cosT. Sample 610,545,460 nm with 0.5-0.5*cos(2*pi*OPD/lambda), modeling one phase reversal. RGB is illustrative, not a measured spectrum.
5. Apply bounded pastel reflective mix within the inner contour (smooth edge mask); softly mix white for scattering, no external glow. Blend into the existing material before presenting foreground. No clock-driven color shift. Direction, shape, film and light inputs drive changes. All colors use display-channel approximation rather than calibrated linear-light optics.
6. CPU group derives the spectrum from the shared SDF; merged interiors lose their old edge. Spring motion updates current geometry; no stretched screenshot, no gradient animation. Android supports single shape morph only.

## Tokens
| Token | Clear | Regular | Bounds |
|---|---:|---:|---:|
| iridescence | .26 | .12 | 0.. .65 |
| filmThickness (nm) | 320 | 320 | 80..800 |
| filmVariation (nm) | 110 | 110 | 0..250 |
| filmIor | 1.38 | 1.38 | 1.1..2 |
| spectralWidth (CSS px / Android dp) | 5 | 5 | .5..18 |
| scattering | .08 | .04 | 0.. .2 |
Default opaque spectral strengths zero; CSS/solid fallback never simulates a rainbow. To disable all chromatic effects set dispersion, iridescence and scattering to 0. The existing host design tokens remain authoritative. For dense UI start at iridescence .08–.12; use clear .26 for selected floating controls, not all surfaces. Stronger values are for visual calibration only.

## Acceptance
Test light and dark real backdrops, spectrum on/off, film thickness shifts, no spectral mix in the center, no halo outside the silhouette, directional asymmetry, merge/split and reduced motion. Keep semantic foreground high contrast. Never claim Apple parity, real electromagnetic simulation, GPU validation or performance without evidence. Test actual device frame times before rollout. Native iOS uses Apple-managed optics; no public film-thickness control supplied by this kit.

## Sources
- Apple WWDC25 Platforms State of the Union: https://developer.apple.com/videos/play/wwdc2025/102/
- Apple SwiftUI new design: https://developer.apple.com/videos/play/wwdc2025/323/
- Thin-film optical path explanation: https://mochizuki-tus.github.io/UnivPhys_Textbook_EN/ch16_interference.html
