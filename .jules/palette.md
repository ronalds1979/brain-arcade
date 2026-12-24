# Palette UX & Accessibility Journal

## 2026-12-15 - Studio Modal Dialog Semantics, Label Associations, and Focus Lifecycle
**Learning:** While `AccessibilityDrawer` and `AccessibilityStatementModal` implemented `role="dialog"`, `aria-modal="true"`, `Escape` dismissal, and localized close labels (`dict.a11y.closeBtn`), `AiGeneratorModal` lacked dialog semantics, `Escape`/backdrop dismissal, close-button labeling, `htmlFor`/`id` form label associations, `aria-pressed` on mode toggles, and focus management.
**Action:** Ensure every modal/drawer in `src/components/` pairs `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, `Escape`/backdrop dismissal (guarded while async work is pending), localized `aria-label` on icon-only close buttons (`dict.a11y.closeBtn`), and open/close focus restoration.


## 2026-12-24 - Inline Destructive Confirmation Focus & Escape Handling in Dashboard
**Learning:** Replacing the game card's Delete icon button with a lone Confirm button unmounted the focused control, dropped keyboard focus to `document.body`, and left users with no Cancel button or `Escape` shortcut to abort deletion.
**Action:** Pair inline destructive confirmation swaps with a `role="group"` container, a safe `Cancel` button that receives initial focus, `Escape` dismissal, and focus restoration back to the originating Delete button ref.
