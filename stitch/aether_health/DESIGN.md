# Design System Specification: High-End Healthcare SaaS

## 1. Overview & Creative North Star: "The Clinical Sanctuary"
The Creative North Star for this design system is **"The Clinical Sanctuary."** In the high-stakes world of healthcare SaaS, we move beyond the cold, sterile grids of legacy software. We aim for a "Digital Curator" aesthetic—an experience that feels as much like a high-end editorial journal as it does a clinical tool.

The system breaks the "standard template" look through **intentional asymmetry and tonal depth**. We prioritize breathing room over information density, using white space as a functional tool to reduce cognitive load for practitioners. By overlapping glass surfaces and utilizing extreme typographic scale contrasts, we create an environment that is both high-tech and deeply calming.

---

## 2. Color Philosophy: Depth Over Definition
Our palette is rooted in the trustworthiness of Deep Blue and the life-affirming energy of Primary Teal. However, the sophistication lies in how these colors are layered, not just applied.

### The "No-Line" Rule
**Explicit Instruction:** Designers are prohibited from using 1px solid borders to section content. Boundaries must be defined solely through:
- **Background Color Shifts:** A `surface-container-low` section sitting on a `surface` background.
- **Tonal Transitions:** Using subtle gradients to suggest a change in context.
- **Negative Space:** Allowing the `layout-grid` to dictate separation without visual "fences."

### Surface Hierarchy & Nesting
Treat the UI as a physical stack of semi-transparent materials.
- **Base Layer:** `surface` (#f7f9fb)
- **Content Blocks:** `surface-container-low` (#f2f4f6) for primary workspace areas.
- **Interactive Elements:** `surface-container-lowest` (#ffffff) for cards and high-priority modules to create a "pop-out" effect.
- **The Glass & Gradient Rule:** For modals and floating navigation, use Glassmorphism. Apply `surface-variant` at 60% opacity with a `24px` backdrop-blur. 

### Signature Textures
CTAs and Hero states must use a linear gradient: `primary` (#00685f) to `primary-container` (#008378) at a 135-degree angle. This provides a "soulful" depth that flat hex codes cannot replicate.

---

## 3. Typography: Editorial Authority
We utilize a dual-font strategy to balance technical precision with human-centric warmth.

| Category | Font Family | Token | Intent |
| :--- | :--- | :--- | :--- |
| **Display** | Manrope | `display-lg` (3.5rem) | Hero metrics and bold statements. |
| **Headline** | Manrope | `headline-md` (1.75rem) | Section headers with high-contrast weight. |
| **Title** | Inter | `title-lg` (1.375rem) | Modular titles and card headings. |
| **Body** | Inter | `body-md` (0.875rem) | Patient data and general interface text. |
| **Label** | Inter | `label-sm` (0.6875rem) | Micro-copy and status indicators. |

**The Hierarchy Rule:** Always pair a `display-lg` metric with a `label-md` descriptor to create a sophisticated, high-contrast "data-as-art" moment.

---

## 4. Elevation & Depth: Tonal Layering
Traditional drop shadows are too "dirty" for a premium healthcare environment. We use **Ambient Elevation**.

*   **The Layering Principle:** Avoid `elevation-1` through `5`. Instead, place a `surface-container-lowest` object on a `surface-container-low` background. This "soft lift" mimics natural light.
*   **Ambient Shadows:** For floating modals, use a multi-layered shadow: 
    *   *Shadow 1:* 0px 4px 12px (on-surface @ 4%)
    *   *Shadow 2:* 0px 16px 48px (on-surface @ 6%)
*   **The "Ghost Border" Fallback:** If a container requires definition against a complex background, use the `outline-variant` (#bcc9c6) at **15% opacity**. Never use a 100% opaque border.
*   **Glassmorphism:** Use for persistent sidebars or floating action toolbars. It integrates the UI into the background, preventing the "pasted-on" look of traditional SaaS layouts.

---

## 5. Components: Fluidity & Precision

### Buttons
- **Primary:** Gradient fill (`primary` to `primary-container`), `16px+` (2xl) rounded corners. Text is `on-primary`.
- **Secondary:** Transparent with a "Ghost Border" and `surface-container-high` hover state.
- **Tertiary:** No container. Uses `primary` text weight `600` with a subtle `2px` underline on hover.

### Cards & Lists
- **Rule:** Absolute prohibition of divider lines. 
- Use `1.5rem` (md) to `2rem` (lg) vertical spacing to separate list items. 
- Alternate backgrounds between `surface-container-lowest` and `surface-container-low` for large data sets.

### Input Fields
- **State:** Resting inputs should use `surface-container-highest` background with no border. 
- **Focus:** Transition background to `surface-container-lowest` and apply a `2px` "Ghost Border" using the `primary` token at 40% opacity.

### Additional Signature Components
- **The Metric Prism:** A glassmorphic card using a subtle `primary` glow (10% opacity) behind a central health metric.
- **The Status Halo:** Instead of a simple "Green Dot" for status, use a `tertiary_fixed` (#6ffbbe) soft glow effect behind the status text to indicate "Active" or "Healthy."

---

## 6. Do’s and Don’ts

### Do
- **Do** use intentional asymmetry. Align a headline to the left but float the action button in a bespoke glass container to the right.
- **Do** prioritize the `manrope` display face for all numerical data to emphasize a "futuristic lab" aesthetic.
- **Do** use `2xl` (16px) corner radius as the minimum for all primary containers to maintain a soft, approachable feel.

### Don't
- **Don't** use pure black (#000000) for text. Always use `on-surface` (#191c1e) to maintain a premium, low-contrast ink feel.
- **Don't** use standard "Material Design" shadows. If it looks like a shadow from 2014, it is too heavy.
- **Don't** cram information. If a screen feels full, move 20% of the content to a "Details" glass drawer.