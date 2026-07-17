// ============================================================================
// components/simulation/SimulationFrame.jsx
// ----------------------------------------------------------------------------
// Renders an AI-generated self-contained HTML `code_payload` inside a sandboxed
// <iframe> via srcDoc — rendered EXACTLY as produced, raw, with no injected
// wrapper script (no auto-scale-to-fit, no runtime error banner). Matches
// aminesci's SimulationViewer behaviour: if the generated simulation throws a
// runtime JS error, the iframe just shows whatever rendered before the crash
// (silently) instead of surfacing a visible error banner.
//
// `fill` = true makes the iframe fill its parent (admin big-preview); otherwise it
// uses a sensible default height (student topic page).
// ============================================================================

export function SimulationFrame({ code, title, fill = false }) {
  const srcDoc = code;

  const style = fill
    ? { width: '100%', height: '100%', border: 'none', display: 'block', background: '#fff' }
    : {
        width: '100%',
        height: '70vh',
        minHeight: '420px',
        maxHeight: '760px',
        border: '1.5px solid #EDEDF5',
        borderRadius: '16px',
        display: 'block',
        background: '#fff',
      };

  return (
    <iframe
      srcDoc={srcDoc}
      sandbox="allow-scripts allow-same-origin"
      title={title || 'Simulation'}
      loading="lazy"
      style={style}
    />
  );
}

export default SimulationFrame;