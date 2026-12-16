(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.ContrastChecker = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /**
   * Normalize a 3- or 6-digit hex color string to lowercase #rrggbb.
   * Returns null if invalid.
   */
  function normalizeHex(input) {
    if (typeof input !== 'string') return null;
    const cleaned = input.trim().replace(/^#/, '');
    if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
      const expanded = cleaned
        .split('')
        .map((ch) => ch + ch)
        .join('')
        .toLowerCase();
      return '#' + expanded;
    }
    if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
      return '#' + cleaned.toLowerCase();
    }
    return null;
  }

  function hexToRgb(hex) {
    const norm = normalizeHex(hex);
    if (!norm) return null;
    const num = parseInt(norm.slice(1), 16);
    return {
      r: (num >> 16) & 255,
      g: (num >> 8) & 255,
      b: num & 255,
    };
  }

  function rgbToHex(r, g, b) {
    const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
    const toHex = (v) => clamp(v).toString(16).padStart(2, '0');
    return '#' + toHex(r) + toHex(g) + toHex(b);
  }

  /**
   * WCAG 2.1 relative luminance for sRGB.
   */
  function relativeLuminance(rgb) {
    const linearize = (channel) => {
      const c = channel / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    };
    const r = linearize(rgb.r);
    const g = linearize(rgb.g);
    const b = linearize(rgb.b);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  /**
   * WCAG 2.1 contrast ratio between two hex colors (1 to 21).
   */
  function contrastRatio(fgHex, bgHex) {
    const fg = hexToRgb(fgHex);
    const bg = hexToRgb(bgHex);
    if (!fg || !bg) return null;
    const l1 = relativeLuminance(fg);
    const l2 = relativeLuminance(bg);
    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);
    return (lighter + 0.05) / (darker + 0.05);
  }

  /**
   * Evaluate a contrast ratio and return plain-English guidance.
   */
  function evaluateContrast(ratio) {
    const aaNormal = ratio >= 4.5;
    const aaLarge = ratio >= 3.0;
    const aaaNormal = ratio >= 7.0;
    const aaaLarge = ratio >= 4.5;

    let grade = 'Fail';
    let summary = 'Hard to read for many people.';
    let advice =
      'Try making the text darker (if the background is light) or lighter (if the background is dark) until you reach at least 4.5:1.';

    if (aaaNormal) {
      grade = 'AAA';
      summary = 'Super crisp! Easy to read almost anywhere.';
      advice =
        'This pair passes the strictest accessibility standard. It will hold up well on dim phones, bright sunlight, and printed handouts.';
    } else if (aaNormal) {
      grade = 'AA';
      summary = 'Good to go for everyday body text and headings.';
      advice =
        'This meets the standard accessibility bar (4.5:1) for normal text. For extra-small footnotes, bumping it to 7:1 makes it even easier on tired eyes.';
    } else if (aaLarge) {
      grade = 'AA Large Only';
      summary = 'Okay for big headings, but too faint for normal paragraphs.';
      advice =
        'Large text (18pt+ or 14pt+ bold) passes at 3:1, but regular body text needs at least 4.5:1. Use this only for big titles, or nudge the text color slightly.';
    }

    return {
      ratio,
      ratioText: ratio.toFixed(2) + ' : 1',
      aaNormal,
      aaLarge,
      aaaNormal,
      aaaLarge,
      grade,
      summary,
      advice,
    };
  }

  /**
   * Nudge the foreground color darker or lighter (mixing toward black or white)
   * to reach targetRatio against bgHex while keeping the original hue.
   * Returns a normalized #rrggbb string, or null if invalid.
   */
  function nudgeColorForContrast(fgHex, bgHex, targetRatio) {
    const fg = hexToRgb(fgHex);
    const bg = hexToRgb(bgHex);
    if (!fg || !bg) return null;

    const current = contrastRatio(fgHex, bgHex);
    if (current >= targetRatio) return normalizeHex(fgHex);

    const bgLum = relativeLuminance(bg);
    // Decide whether to push foreground toward black (0) or white (255).
    const targetRgb = bgLum > 0.179 ? { r: 0, g: 0, b: 0 } : { r: 255, g: 255, b: 255 };

    let low = 0;
    let high = 1;
    let bestHex = null;

    for (let i = 0; i < 24; i++) {
      const mid = (low + high) / 2;
      const cand = {
        r: fg.r + (targetRgb.r - fg.r) * mid,
        g: fg.g + (targetRgb.g - fg.g) * mid,
        b: fg.b + (targetRgb.b - fg.b) * mid,
      };
      const candHex = rgbToHex(cand.r, cand.g, cand.b);
      const ratio = contrastRatio(candHex, bgHex);
      if (ratio >= targetRatio) {
        bestHex = candHex;
        high = mid;
      } else {
        low = mid;
      }
    }

    return bestHex;
  }

  return {
    normalizeHex,
    hexToRgb,
    rgbToHex,
    relativeLuminance,
    contrastRatio,
    evaluateContrast,
    nudgeColorForContrast,
  };
}));
