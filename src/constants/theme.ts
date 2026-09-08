/* ==========================================================================
   THEME CONSTANTS
   The SCSS tokens in `styles/core/_variables.scss` cannot reach JS, so any
   colour handed to a library (lucide's `color` prop, Chart.js datasets) was
   written as a raw hex literal. These mirror the SCSS tokens — keep the two
   in sync when a brand colour changes.
   ========================================================================== */

export const BRAND = {
  primary: '#7b4dff',
  primaryDark: '#6d4bff',
  primaryLight: '#9756ff',
} as const;

export default BRAND;
