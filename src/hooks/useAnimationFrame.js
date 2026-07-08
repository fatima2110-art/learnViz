import { useEffect, useRef } from 'react';

// Generic requestAnimationFrame loop. While `running` is true, calls
// `callback(dt)` once per frame with the elapsed time in SECONDS.
//
// The callback is kept in a ref, so parents can pass a fresh closure every
// render without tearing down and restarting the loop. Pausing cancels the
// frame entirely (zero CPU while paused); resuming restarts the clock so
// there is no dt spike after a pause.
export function useAnimationFrame(running, callback) {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  useEffect(() => {
    if (!running) return undefined;

    let frameId;
    let lastTime = performance.now();

    const loop = (now) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      callbackRef.current(dt);
      frameId = requestAnimationFrame(loop);
    };

    frameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frameId);
  }, [running]);
}

export default useAnimationFrame;
