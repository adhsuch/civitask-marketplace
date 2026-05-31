---
name: CIVITASK
colors:
  surface: '#f7f9fb'
  surface-dim: '#d8dadc'
  surface-bright: '#f7f9fb'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f4f6'
  surface-container: '#eceef0'
  surface-container-high: '#e6e8ea'
  surface-container-highest: '#e0e3e5'
  on-surface: '#191c1e'
  on-surface-variant: '#424654'
  inverse-surface: '#2d3133'
  inverse-on-surface: '#eff1f3'
  outline: '#737785'
  outline-variant: '#c3c6d6'
  surface-tint: '#0056d2'
  primary: '#0040a1'
  on-primary: '#ffffff'
  primary-container: '#0056d2'
  on-primary-container: '#ccd8ff'
  inverse-primary: '#b2c5ff'
  secondary: '#515b8e'
  on-secondary: '#ffffff'
  secondary-container: '#bcc6ff'
  on-secondary-container: '#475183'
  tertiary: '#004d67'
  on-tertiary: '#ffffff'
  tertiary-container: '#006688'
  on-tertiary-container: '#aae0ff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dae2ff'
  primary-fixed-dim: '#b2c5ff'
  on-primary-fixed: '#001847'
  on-primary-fixed-variant: '#0040a1'
  secondary-fixed: '#dde1ff'
  secondary-fixed-dim: '#b9c4fd'
  on-secondary-fixed: '#0a1747'
  on-secondary-fixed-variant: '#394475'
  tertiary-fixed: '#c2e8ff'
  tertiary-fixed-dim: '#75d1ff'
  on-tertiary-fixed: '#001e2b'
  on-tertiary-fixed-variant: '#004d67'
  background: '#f7f9fb'
  on-background: '#191c1e'
  surface-variant: '#e0e3e5'
typography:
  display-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 40px
  max-width: 1280px
---

## Brand & Style

The design system for CIVITASK is built on a foundation of professional modernism, balancing the efficiency of a productivity tool with the approachability of a collaborative platform. The aesthetic is clean, airy, and high-performance, utilizing a "white-label" base that allows the vibrant blue palette to guide the user's eye and define key interactions.

The brand personality is **reliable, forward-thinking, and precise.** By employing a Corporate Modern style with a focus on generous whitespace and subtle tonal depth, the interface minimizes cognitive load while maintaining a premium, tech-forward feel. The target audience—ranging from government officials to community organizers—will experience a UI that feels both institutional in its stability and modern in its execution.

## Colors

The palette is derived directly from the brand’s visual identity, anchored by a "Digital Blue" spectrum.

*   **Primary (#0056D2):** A high-contrast, energetic blue used for primary actions, progress indicators, and active states. It ensures high legibility against white backgrounds.
*   **Secondary (#000B3D):** A deep midnight navy used for structural elements, typography, and navigation headers, providing the necessary weight to the "clean and white" base.
*   **Tertiary (#00C2FF):** A vibrant cyan used sparingly for data visualization, accents, and high-energy highlights.
*   **Neutral:** A range of cool grays (slate/zinc) is used to maintain the clean aesthetic. Surfaces primarily utilize white (#FFFFFF) with subtle off-white (#F8FAFC) backgrounds for section differentiation.

## Typography

This design system uses **Plus Jakarta Sans** exclusively to maintain a contemporary and welcoming feel. The typeface’s open apertures and geometric foundations ensure excellent readability at all scales.

Hierarchies are established through weight and color rather than just size. Headlines utilize the deep Secondary Navy to anchor the page, while body text uses a slightly desaturated charcoal for comfortable long-form reading. Labels and captions use medium to semi-bold weights to remain distinct even at small sizes.

## Layout & Spacing

The design system utilizes a **12-column fluid grid** for desktop and a **4-column fluid grid** for mobile. The system is built on an 8px rhythmic scale to ensure consistent alignment across all components.

*   **Desktop:** 12 columns, 24px gutters, and 40px outer margins. Content is contained within a 1280px max-width wrapper.
*   **Tablet:** 8 columns, 16px gutters, and 24px margins.
*   **Mobile:** 4 columns, 16px gutters, and 16px margins.

Spacing between functional blocks should be generous (e.g., 48px or 64px) to reinforce the clean, open-air feeling of the product. Internal component padding follows the 8px increments strictly.

## Elevation & Depth

To maintain the requested clean and white aesthetic, depth is created primarily through **Tonal Layers** and **Soft Ambient Shadows**.

1.  **Level 0 (Background):** Solid white or very light gray (#F8FAFC).
2.  **Level 1 (Cards/Containers):** White surfaces with a 1px border (#E2E8F0) and a very soft, diffused shadow (0px 4px 20px rgba(0, 11, 61, 0.05)).
3.  **Level 2 (Modals/Popovers):** Higher contrast shadows (0px 12px 32px rgba(0, 11, 61, 0.12)) to indicate temporary interaction layers.

Avoid heavy dark shadows; instead, use the secondary navy at extremely low opacities (3-8%) to tint the shadows, keeping them "cool" and integrated with the brand colors.

## Shapes

The "Rounded-Eight" style is the cornerstone of the shape language. A consistent 0.5rem (8px) corner radius is applied to almost all UI elements to strike a balance between professional geometry and friendly approachability.

*   **Standard (0.5rem):** Buttons, Input Fields, Cards.
*   **Large (1rem):** Modals, large surface containers.
*   **Full (Pill):** Selection chips, status tags, and search bars.

## Components

*   **Buttons:** Primary buttons use the Primary Blue with white text and 8px rounding. Secondary buttons use a transparent background with a 1px Primary Blue border. Hover states should involve a slight darkening of the blue or a faint background fill.
*   **Input Fields:** Ghost-style inputs with a 1px light gray border that transitions to a Primary Blue border on focus. Labels should sit above the field in `label-md` weight.
*   **Chips & Tags:** Use pill-shapes. Status tags should use the Primary or Tertiary blue at 10% opacity for the background with full-saturation text.
*   **Cards:** Pure white backgrounds with an 8px radius and a subtle Level 1 shadow. Content within cards should have a minimum of 24px internal padding.
*   **Lists:** High-density lists should use thin horizontal dividers (#F1F5F9) rather than individual cards to maintain a clean, organized appearance.
*   **Navigation:** A clean top-bar or side-bar utilizing the Secondary Navy for icons and text to provide a clear frame for the white content area.