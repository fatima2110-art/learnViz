// ============================================================================
// components/simulation/SimulationFrame.jsx
// ----------------------------------------------------------------------------
// Renders an AI-generated self-contained HTML `code_payload` inside a sandboxed
// <iframe>. Before rendering, it injects (a) a minimal reset so the sim fills the
// frame and (b) a runtime JS error catcher that surfaces errors as a small banner
// INSIDE the iframe. The iframe auto-sizes its height to fit its content within a
// sensible clamp, so it fits the existing container without page-level scroll.
//
// This is a display helper only — it does not change any surrounding screen UI.
// ============================================================================

import { useEffect, useMemo, useRef, useState } from 'react';

const MIN_H = 360;
const MAX_H = 900;

// Injected once at the top of the document: error banner + minimal reset.
const INJECT = `
<script>
(function () {
  function banner(msg) {
    try {
      var b = document.getElementById('__visiolab_err__');
      if (!b) {
        b = document.createElement('div');
        b.id = '__visiolab_err__';
        b.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:2147483647;' +
          'background:#FEE2E2;color:#991B1B;border:1px solid #FCA5A5;border-radius:10px;' +
          'padding:8px 12px;font:12px/1.4 system-ui,-apple-system,sans-serif;' +
          'box-shadow:0 2px 8px rgba(0,0,0,.12);max-height:40%;overflow:auto';
        (document.body || document.documentElement).appendChild(b);
      }
      b.textContent = 'Simulation error: ' + msg;
    } catch (_) {}
  }
  window.addEventListener('error', function (e) { banner((e && e.message) || 'script error'); });
  window.addEventListener('unhandledrejection', function (e) {
    banner((e && e.reason && e.reason.message) || String(e && e.reason) || 'promise rejection');
  });
})();
</script>
<style>html,body{margin:0;padding:0;background:#fff}</style>
`;

/**
 * Inject the error-catcher + reset into the raw code_payload HTML, right after
 * <head> (or <html>, or at the very start as a fallback).
 * @param {string} html
 * @returns {string}
 */
export function processPayload(html) {
  const s = String(html || '');
  if (/<head[^>]*>/i.test(s)) return s.replace(/<head[^>]*>/i, (m) => m + INJECT);
  if (/<html[^>]*>/i.test(s)) return s.replace(/<html[^>]*>/i, (m) => m + INJECT);
  return INJECT + s;
}

/**
 * Best-effort extraction of the <div id="visiolab-description"> inner HTML.
 * The DB stores `description` separately, so this is only a fallback.
 * @param {string} html
 * @returns {string}
 */
export function extractDescription(html) {
  const m = /<div[^>]*id=['"]visiolab-description['"][^>]*>([\s\S]*?)<\/div>/i.exec(String(html || ''));
  return m ? m[1].trim() : '';
}

export function SimulationFrame({ code, title }) {
  const ref = useRef(null);
  const srcDoc = useMemo(() => processPayload(code), [code]);
  const [height, setHeight] = useState(520);

  useEffect(() => {
    const iframe = ref.current;
    if (!iframe) return undefined;

    function fit() {
      try {
        const doc = iframe.contentDocument;
        if (!doc || !doc.body) return;
        const measured = Math.max(
          doc.body.scrollHeight,
          doc.documentElement ? doc.documentElement.scrollHeight : 0,
        );
        if (!measured) return;
        const next = Math.min(MAX_H, Math.max(MIN_H, measured));
        setHeight((prev) => (Math.abs(prev - next) > 4 ? next : prev));
      } catch (_) {
        /* cross-origin / not ready — keep current height */
      }
    }

    iframe.addEventListener('load', fit);
    const id = setInterval(fit, 800); // catch late layout from canvas/CDN libs
    return () => {
      iframe.removeEventListener('load', fit);
      clearInterval(id);
    };
  }, [srcDoc]);

  return (
    <iframe
      ref={ref}
      srcDoc={srcDoc}
      sandbox="allow-scripts allow-same-origin"
      title={title || 'Simulation'}
      loading="lazy"
      style={{
        width: '100%',
        height: `${height}px`,
        border: '1.5px solid #EDEDF5',
        borderRadius: '16px',
        background: 'white',
        display: 'block',
      }}
    />
  );
}

export default SimulationFrame;
