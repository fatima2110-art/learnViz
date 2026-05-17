import { useRef, useCallback, useEffect, useState } from 'react';

export function useTilt(maxTilt = 6) {
  const ref = useRef(null);
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(hover: none)').matches) {
      setIsTouch(true);
    }
  }, []);

  const onMouseMove = useCallback((e) => {
    if (isTouch) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;

    // Reduce tilt on tablet-sized screens
    const isMedium = window.innerWidth >= 768 && window.innerWidth <= 1024;
    const tilt = isMedium ? Math.min(maxTilt, 3) : maxTilt;

    el.style.transform =
      `perspective(800px) rotateY(${x * tilt * 2}deg) rotateX(${-y * tilt}deg) translateZ(6px)`;
    el.style.boxShadow =
      `${-x * 12}px ${y * 12}px 32px rgba(123,94,167,0.12), 0 8px 16px rgba(0,0,0,0.05)`;
  }, [maxTilt, isTouch]);

  const onMouseLeave = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.transform = '';
    el.style.boxShadow = '';
  }, []);

  return { ref, onMouseMove, onMouseLeave };
}
