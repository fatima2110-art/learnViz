import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

// Generic imperative canvas for simulations. React renders the <canvas>
// element once; everything drawn on it goes through the `draw` prop, invoked
// imperatively by the parent via ref — never through React state.
//
//   draw(ctx, viewport) — viewport = { width, height } in CSS pixels; the
//   context is already scaled for devicePixelRatio, so draw in CSS pixels.
//
// The canvas fills its parent's width and keeps `aspect` (width/height).
// Parent calls ref.current.redraw() whenever the model has stepped.
export const SimulationCanvas = forwardRef(function SimulationCanvas(
  { draw, aspect = 1.5, className = '' },
  ref,
) {
  const canvasRef = useRef(null);
  const drawRef = useRef(draw);
  drawRef.current = draw;

  const redraw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const width = canvas.width / dpr;
    const height = canvas.height / dpr;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    drawRef.current(ctx, { width, height });
    ctx.restore();
  };

  const redrawRef = useRef(redraw);
  redrawRef.current = redraw;

  useImperativeHandle(ref, () => ({ redraw: () => redrawRef.current() }), []);

  // Match the backing store to the element's CSS size × devicePixelRatio so
  // particles stay crisp on retina screens and after container resizes.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const cssWidth = canvas.parentElement.clientWidth;
      const cssHeight = cssWidth / aspect;
      canvas.width = Math.round(cssWidth * dpr);
      canvas.height = Math.round(cssHeight * dpr);
      canvas.style.width = `${cssWidth}px`;
      canvas.style.height = `${cssHeight}px`;
      redrawRef.current();
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas.parentElement);
    return () => observer.disconnect();
  }, [aspect]);

  return <canvas ref={canvasRef} className={className} aria-label="Simulation view" />;
});

export default SimulationCanvas;
