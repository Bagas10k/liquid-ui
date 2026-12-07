# Optical and morph implementation (v0.2)
## Material calibration order
1. Align an opaque real backdrop in root/CSS coordinates. Use fine lines and moving content to reveal misalignment; no fake backdrop for arbitrary DOM or foreign apps.
2. Tune radius and edge width before optics. Choose refract 10–18px, curvature 1.2–1.7, IOR 1.4–1.5 as initial values for clear controls. Keep centers comparatively stable and edges smoothly refractive. IOR=1 or refraction=0 should remove displacement. These are artistic model defaults, not Apple values.
3. Tune light angle/elevation, highlight, rimWidth, shininess. Direction follows contour normal. Upper-left default; rotate light by 180° to inspect opposite rim. Fresnel boosts grazing angle reflection; environment samples nearby backdrop color. No neon, constant white outlines, rainbow borders or artificial sweeping loops.
4. Add minimal dispersion (0–.015), optional; test text separately. Blur/tint should improve legibility, not hide lens behavior. Use solid label backing unless contrast is demonstrated. User reduced transparency/forced colors -> solid control.
5. Motion: spring geometry not CSS scale. Keep stable control identity and focus. Animate width/height/radius/position together, preserve velocity on reversal, stop at rest; reduced motion snaps. Match foreground transitions to task state. Use group smooth union for related surfaces only, never unrelated content. Android AGSL group source is provided but not built; native Apple group uses GlassEffectContainer with IDs. Web group prefers GPU and falls back to CPU; max four shapes, registered or explicitly invalidated sources. No overlapping optical passes sampling each other.
6. Profile actual device. Use pixel budgets, one group rather than multiple contexts, stop rendering when idle, fallback for slow frames. Do not claim real-time parity without measured data.
## QA checklist
- Directional rim shifts on angle change; source pixels displace near edge; foreground remains crisp.
- Stable/reversible transition, focus preserved, target hits >=44 CSS px on web; use host platform guidelines.
- Shape bridge visible only when close; transparent space outside union; no disconnected fake blur blob.
- Test current target SDK, API 29–32 fallback, API 33+ real AGSL, iOS 26+ native, dark/light scenes, reduced motion, forced colors. Report per-platform unverified checks.
## API references
See README v0.2 section and tests. Official inspiration: Apple WWDC25 Meet Liquid Glass, Applying Liquid Glass to custom views, GlassEffectContainer. No Apple shader code or assets used.
