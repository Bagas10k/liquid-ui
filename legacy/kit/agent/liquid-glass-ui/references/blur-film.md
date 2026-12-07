# Blur and film refinement — v0.4.1
## Pipeline
Capture real app-owned backdrop → raw frame / edge-extended Gaussian frame → same refraction coordinates and chromatic offsets → blend raw back near edge with edgeClarity → tint, environmental reflection, unchanged Fresnel/specular → thin-film overlay → sharp foreground.
Web prefilter uses native Canvas2D filter and clamps the source edges by padding four sigma; GPU uses two textures; CPU uses bilinear sampling of both frames. It is not linear-light convolution or a full optical ray tracer. Source cap 1024 px; no arbitrary DOM compositor readback. Cache is valid only for matching source identity/revision/size/sigma. Unversioned sources must refresh per draw.
## Numeric controls
| Token | Range | Default | Notes |
|---|---|---|---|
| blur | 0–48 | 1.8 clear / 4 regular | CSS px calibrated to old kernel variance; sigma ≈ blur × .693 |
| edgeClarity | 0–1 | .15 | raw refracted sample mix near lens rim; not sharpening filter |
| filmRoughness | 0–100 nm | 18 | Gaussian virtual thickness variation; reduces interference amplitude |
| filmSaturation | 0–1 | .85 | 0 is achromatic, not an off switch |
| filmThickness | 80–800 nm | 320 | color phase, not blur amount |
| filmVariation | 0–250 nm | 110 | variation over current shape and light direction |
| filmIor | 1.1–2 | 1.38 | virtual film index |
| iridescence | 0–.65 | .26 clear / .12 regular | overall spectral overlay amplitude |
To turn off spectral overlay completely, set iridescence and scattering to 0. Roughness models variation in film thickness rather than surface microfacet scattering; film remains an approximation. Film thickness and color phase are separate from bulk refraction.
## Calibration starting points (not official Apple values)
Clear lens: blur 1.8–4, edgeClarity .15–.30, roughness 12–22, saturation .75–.9.
Soft glass: blur 8–16, edgeClarity .10–.20, roughness 24–40, saturation .55–.8.
Frosted panel: blur 20–40, edgeClarity 0–.10, roughness 35–60, saturation .3–.6; check readability and performance.
Avoid setting all parameters high. Set blur first, then clarity, then film roughness and saturation. Preserve existing lens, direction and motion tokens. Use screenshot optical preset from demo if explicitly desired, not as universal production defaults.
## Platform
Web Canvas2D validated, GLSL source not runtime verified here. Android API 33 shader uses a bounded 5×5 approximate Gaussian instead of continuous prefilter, particularly high blur may show sampling artifacts; benchmark dispersion cost (up to 75 samples per pixel). Android 31/32 blur source uses RenderEffect and padded node. Neither compiled/tested on native SDK. Native Apple adapter uses OS glass without custom spectral or blur sliders; don't fake custom values. CSS fallback has its own existing semantic CSS blur/tint.
## QA
Run npm --prefix web test; python build-demo.py; python web/tests/browser.py; python web/tests/blur-film-browser.py; python web/tests/integration.py. Test constant-color border, impulse spread, zero blur, cache restore, live slider changes, export. Compare with same lens tokens before/after. On app/device profile full-frame timings, not only CPU call duration. Full developer Studio remains separate future work.
