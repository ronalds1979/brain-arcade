# Palette UX & Accessibility Journal

## 2026-12-15 - Studio Modal Dialog Semantics, Label Associations, and Focus Lifecycle
**Learning:** While `AccessibilityDrawer` and `AccessibilityStatementModal` implemented `role="dialog"`, `aria-modal="true"`, `Escape` dismissal, and localized close labels (`dict.a11y.closeBtn`), `AiGeneratorModal` lacked dialog semantics, `Escape`/backdrop dismissal, close-button labeling, `htmlFor`/`id` form label associations, `aria-pressed` on mode toggles, and focus management.
**Action:** Ensure every modal/drawer in `src/components/` pairs `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, `Escape`/backdrop dismissal (guarded while async work is pending), localized `aria-label` on icon-only close buttons (`dict.a11y.closeBtn`), and open/close focus restoration.
