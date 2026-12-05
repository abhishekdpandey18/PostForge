(() => {
  'use strict';
  window.PostForge = window.PostForge || {};
  /* ======================================================================
     2. RESTRAINED UNICODE FORMATTING ENGINE
     ====================================================================== */
  const UNICODE_STYLES = {
    bold: {
      upperStart: 0x1D5D4,
      lowerStart: 0x1D5EE,
      digitStart: 0x1D7EC
    },
    italic: {
      upperStart: 0x1D608,
      lowerStart: 0x1D622,
      digitStart: null
    },
    boldItalic: {
      upperStart: 0x1D63C,
      lowerStart: 0x1D656,
      digitStart: null
    },
    mono: {
      upperStart: 0x1D670,
      lowerStart: 0x1D68A,
      digitStart: 0x1D7F6
    }
  };

  const REVERSE_UNICODE_MAP = new Map();
  const CHAR_STYLE_MAP = new Map();

  Object.entries(UNICODE_STYLES).forEach(([styleName, cfg]) => {
    for (let i = 0; i < 26; i++) {
      const up = String.fromCodePoint(cfg.upperStart + i);
      const lo = String.fromCodePoint(cfg.lowerStart + i);
      REVERSE_UNICODE_MAP.set(up, String.fromCharCode(65 + i));
      REVERSE_UNICODE_MAP.set(lo, String.fromCharCode(97 + i));
      CHAR_STYLE_MAP.set(up, styleName);
      CHAR_STYLE_MAP.set(lo, styleName);
    }
    if (cfg.digitStart !== null) {
      for (let d = 0; d < 10; d++) {
        const dg = String.fromCodePoint(cfg.digitStart + d);
        REVERSE_UNICODE_MAP.set(dg, String.fromCharCode(48 + d));
        CHAR_STYLE_MAP.set(dg, styleName);
      }
    }
  });

  function stripUnicodeToAscii(str) {
    let out = '';
    for (const ch of str) {
      out += REVERSE_UNICODE_MAP.get(ch) ?? ch;
    }
    return out;
  }

  function applyUnicodeStyle(str, styleName) {
    const cfg = UNICODE_STYLES[styleName];
    if (!cfg) return str;
    const ascii = stripUnicodeToAscii(str);
    let out = '';
    for (const ch of ascii) {
      const code = ch.charCodeAt(0);
      if (code >= 65 && code <= 90) {
        out += String.fromCodePoint(cfg.upperStart + (code - 65));
      } else if (code >= 97 && code <= 122) {
        out += String.fromCodePoint(cfg.lowerStart + (code - 97));
      } else if (code >= 48 && code <= 57 && cfg.digitStart !== null) {
        out += String.fromCodePoint(cfg.digitStart + (code - 48));
      } else {
        out += ch;
      }
    }
    return out;
  }

  function detectDominantStyle(str) {
    const counts = { bold: 0, italic: 0, boldItalic: 0, mono: 0 };
    let styledTotal = 0;
    let alphaNumTotal = 0;
    for (const ch of str) {
      const style = CHAR_STYLE_MAP.get(ch);
      if (style) {
        counts[style]++;
        styledTotal++;
        alphaNumTotal++;
      } else if (/[A-Za-z0-9]/.test(ch)) {
        alphaNumTotal++;
      }
    }
    if (styledTotal === 0 || alphaNumTotal === 0) return null;
    for (const [k, v] of Object.entries(counts)) {
      if (v === styledTotal && v > 0) return k;
    }
    return null;
  }


  window.PostForge.CHAR_STYLE_MAP = CHAR_STYLE_MAP;
  window.PostForge.stripUnicodeToAscii = stripUnicodeToAscii;
  window.PostForge.applyUnicodeStyle = applyUnicodeStyle;
  window.PostForge.detectDominantStyle = detectDominantStyle;
})();
