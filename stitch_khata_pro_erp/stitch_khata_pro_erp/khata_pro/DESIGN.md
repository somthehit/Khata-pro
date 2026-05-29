---
name: Khata Pro
colors:
  surface: '#f8f9ff'
  surface-dim: '#cbdbf5'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e5eeff'
  surface-container-high: '#dce9ff'
  surface-container-highest: '#d3e4fe'
  on-surface: '#0b1c30'
  on-surface-variant: '#43474e'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#73777f'
  outline-variant: '#c3c6cf'
  surface-tint: '#416084'
  primary: '#002645'
  on-primary: '#ffffff'
  primary-container: '#1a3c5e'
  on-primary-container: '#87a7ce'
  inverse-primary: '#a9c9f2'
  secondary: '#006397'
  on-secondary: '#ffffff'
  secondary-container: '#71c0fe'
  on-secondary-container: '#004d77'
  tertiary: '#352100'
  on-tertiary: '#ffffff'
  tertiary-container: '#513500'
  on-tertiary-container: '#c79e60'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d1e4ff'
  primary-fixed-dim: '#a9c9f2'
  on-primary-fixed: '#001d36'
  on-primary-fixed-variant: '#28496b'
  secondary-fixed: '#cce5ff'
  secondary-fixed-dim: '#92ccff'
  on-secondary-fixed: '#001d31'
  on-secondary-fixed-variant: '#004b73'
  tertiary-fixed: '#ffddb0'
  tertiary-fixed-dim: '#ecbf7e'
  on-tertiary-fixed: '#281800'
  on-tertiary-fixed-variant: '#5f410b'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  display-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
  data-number:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
  label-devanagari:
    fontFamily: notoSans
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 22px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  unit: 4px
  gutter: 24px
  margin-desktop: 40px
  margin-mobile: 16px
  container-max: 1440px
---

## Brand & Style
The design system is anchored in the principles of **Financial Integrity, Regulatory Compliance, and Administrative Efficiency**. The brand personality is professional and secure, functioning as an authoritative tool for businesses navigating the complexities of the Nepal Inland Revenue Department (IRD) requirements.

The visual style follows a **Modern Corporate** approach. It prioritizes high information density without sacrificing clarity. The interface utilizes a structured grid, systematic typography, and a "Flat-Plus" aesthetic—where depth is used sparingly to indicate interactivity or modal priority, ensuring the user remains focused on data accuracy and financial workflows.

## Colors
The palette is designed for high functional contrast and professional sobriety.
- **Primary (Deep Navy):** Reserved for global navigation, headers, and structural elements. It evokes the stability of a financial institution.
- **Accent (Sky Blue):** Used for primary actions, links, and active states. It provides a clear path for the user's eye to follow through complex workflows.
- **Semantic Colors:** Success (Forest Green) and Danger (Deep Red) are used strictly for financial health indicators (e.g., paid invoices vs. overdue liabilities) and IRD compliance statuses.
- **Neutral:** A range of cool grays is used for borders, secondary text, and backgrounds to reduce eye strain during prolonged accounting sessions.

## Typography
This design system employs a dual-font strategy to ensure bilingual clarity and data precision.
- **Inter** is the primary typeface for all Latin text and numerals. It is specifically configured with `tabular numbers` to ensure that financial figures align perfectly in tables and reports.
- **Noto Sans Devanagari** is utilized for all Nepali text, ensuring legibility for official IRD documentation and local business names.
- **Hierarchy:** Use `display-md` for page headers and `data-number` for all currency-related figures. All labels should maintain high contrast against backgrounds to meet accessibility standards.

## Layout & Spacing
The layout follows a **Fixed-Fluid Hybrid** model. Dashboards and reports conform to a 12-column grid with a maximum width of 1440px to ensure readability on large monitors, while data tables are allowed to scroll horizontally within their containers.

- **Spacing Rhythm:** Based on a 4px baseline grid. Use 8px (2 units) for tight component internal spacing and 24px (6 units) for section margins.
- **Responsive Behavior:** 
  - **Desktop:** 12 columns, 24px gutters.
  - **Tablet:** 8 columns, 16px gutters. Side navigation collapses into a rail.
  - **Mobile:** 4 columns, 16px gutters. Multi-tenant switcher moves to a top-level drawer.

## Elevation & Depth
Elevation is used to communicate the hierarchy of "Information vs. Action."
- **Tonal Layers:** The primary background is off-white (#F8FAFC). Content areas use white cards with 1px borders (#E2E8F0).
- **Subtle Shadows:** Use low-opacity, "tight" shadows for interactive elements like dropdowns and date-pickers (e.g., `box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1)`).
- **Z-Index Priority:**
  - `Level 0`: Background.
  - `Level 1`: Content Cards / Data Tables.
  - `Level 2`: Sticky Headers / Navigation.
  - `Level 3`: Modals / Dual Date Pickers.

## Shapes
The design system utilizes **Soft** roundedness (4px) to maintain a professional, rigorous appearance while feeling modern.
- **Components:** Buttons, Input fields, and Checkboxes use a 4px border radius.
- **Containers:** Dashboard KPI cards and Data table containers use an 8px (rounded-lg) radius to softly frame large amounts of information.
- **Interactive States:** Hover states should be indicated by a subtle fill change rather than a shape change to maintain structural integrity.

## Components
Consistent implementation of these core components ensures the design system remains cohesive across the SaaS platform:

- **Data Tables:** High-density rows (40px height). Use zebra striping (alternate row colors) for row tracking. Columns containing currency must be right-aligned.
- **KPI Cards:** Display a label, a large `data-number` value, and a small "trend" indicator (Success/Danger text) to show financial movement.
- **Dual Date-Picker:** A segmented control at the top of the picker allows users to toggle between **BS (Bikram Sambat)** and **AD (Anno Domini)**. The active calendar view must clearly label the current era.
- **Organization Switcher:** Located in the top-left of the primary navigation. It must display the organization's name and its IRD PAN (Permanent Account Number) for quick verification.
- **Bilingual Toggle:** A persistent utility in the top-right or profile menu to switch the global UI between English and Nepali.
- **Input Fields:** Use 1px #CBD5E1 borders. On focus, the border transitions to #2E86C1 (Sky Blue) with a 2px outer glow. Labels are always visible above the field (not as floating placeholders) for accessibility.