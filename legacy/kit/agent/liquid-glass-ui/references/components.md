# Component and layout recipes

## Material map
Content layer: solid or native background, text, lists, images, ordinary cards. Floating layer: navigation, compact toolbars, contextual controls, quick actions. Modal layer: prioritize readable surface and clear dismissal. System overlay: fallback based on actual platform capability. Do not glassify all layers.

## Floating navigation
Use one coherent glass container, not a glass card for every tab. Suggested initial height 56–72 logical units, outer margin 12–20, radius based on height for capsule form. Respect bottom safe area and reserve content inset so last list item remains reachable. Use consistent icon size 20–24 and readable labels where needed. Active indicator has distinct tint/shape and accessible selected state. Keep touch targets at least 48dp Android, 44pt Apple; web aim for 44 CSS px and meet applicable WCAG minimum. Adapt to narrow width and large text; do not truncate essential labels. Desktop may use rail/sidebar rather than mobile capsule.

## Toolbar and search
Group related actions within a shared surface; separate destructive or unrelated actions. Compact search uses clear icon, input, placeholder and cancel affordance. Expand to focused input with keyboard-safe layout. Keep text selection, IME and focus working. Persistent toolbar may adapt tint when content scrolls beneath it. Avoid overlapping title and status bar.

## Floating action button
Use a circle for icon-only action or capsule for icon plus label. Suggested size 52–60 logical units, minimum hit target per platform. Keep strong foreground contrast. One primary action per region. Avoid decorative glow; use modest elevation and edge lighting. Show pressed/focus/disabled states; do not animate layout.

## Quick capture bubble (Android example)
Collapsed: compact draggable circle, clear task-add glyph, stable hit target. Expanded: owned panel with task input, save, dismiss and optional reminder controls; use opaque/regular material for input readability. Preserve unsaved text on accidental collapse where appropriate; explicit discard for destructive loss. Anchor within safe screen bounds, avoid keyboard and system gestures, support orientation changes. Snap to nearest valid edge with bounded spring, provide accessible alternative to drag. Permission denied: offer in-app capture or notification action if available. Cross-app background must use platform-safe fallback described in platforms.md. Do not claim real refraction over other apps without lawful supported source.

## Menus, sheets and dialogs
Use one material shell, solid/controlled row surfaces, distinct separators only where needed. Contextual menus anchor to trigger, stay within viewport, support escape/back/outside dismissal where appropriate. Dialogs need predictable contrast and focus management; opaque is acceptable. Destructive actions need clear label, not red tint alone. Do not blur modal text.

## Content, typography and responsive behavior
Use project type scale, spacing and icon system. Prefer restrained hierarchy: one primary heading, secondary metadata, consistent alignment. Avoid excessive pills, oversized rounded cards and redundant labels. Use content-driven layout, safe-area insets, scroll padding, keyboard avoidance and RTL mirroring. Verify long Indonesian labels, localization, large font scale and landscape. Use semantic roles, accessible names, focus order and visible focus. Disabled states remain identifiable. Empty/loading/error states preserve structure and offer useful next action. Skeletons need not use glass.

## Reference analysis template
Record viewport/platform, content layer, glass locations, silhouette, apparent blur, edge distortion, tint, highlight direction, foreground contrast, selected state, motion and unknowns. Reproduce relationships rather than copying screenshot coordinates. Compare on matching backdrop and viewport before tuning.
