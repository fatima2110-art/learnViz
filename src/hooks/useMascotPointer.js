import { useEffect, useRef, useState } from 'react';

// Tracks the cursor and reports its position in the mascot SVG's own viewBox
// coordinate space, so the parent can feed it straight to <MascotIllustration>.
//
// Why viewBox-space and not client pixels: the SVG scales responsively, so a
// raw clientX/clientY would drift from the drawing. We map the pointer through
// the element's bounding rect into the fixed 0..VIEWBOX range, which stays
// stable regardless of the rendered size.
//
// Updates are throttled with requestAnimationFrame — mousemove fires far more
// often than we need, and one state commit per frame is plenty for the pupils.
const VIEWBOX_W = 280;
const VIEWBOX_H = 340;

export function useMascotPointer(svgRef) {
  const [pointer, setPointer] = useState(null); // { x, y } in viewBox space, or null pre-move
  const frame = useRef(0);
  const latest = useRef(null);

  useEffect(() => {
    function handleMove(e) {
      const svg = svgRef.current;
      if (!svg) return;

      const rect = svg.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const x = ((e.clientX - rect.left) / rect.width) * VIEWBOX_W;
      const y = ((e.clientY - rect.top) / rect.height) * VIEWBOX_H;
      latest.current = { x, y };

      if (frame.current) return; // already scheduled for this frame
      frame.current = requestAnimationFrame(() => {
        frame.current = 0;
        setPointer(latest.current);
      });
    }

    window.addEventListener('mousemove', handleMove);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      if (frame.current) cancelAnimationFrame(frame.current);
    };
  }, [svgRef]);

  return { pointer };
}

export default useMascotPointer;
