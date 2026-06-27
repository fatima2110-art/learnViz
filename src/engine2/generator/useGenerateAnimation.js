// ============================================================================
// engine2 / generator / useGenerateAnimation.js
// ----------------------------------------------------------------------------
// Thin React hook wrapping generateAndStoreAnimation() for the (next-phase)
// admin Studio UI. Tracks loading/error/result so a component can wire a
// "Generate" button without re-implementing the flow.
// ============================================================================

import { useCallback, useState } from 'react';
import { generateAndStoreAnimation } from './generateAndStore';

export function useGenerateAnimation() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const generate = useCallback(async (topicId, opts = {}) => {
    setLoading(true);
    setError(null);
    setResult(null);

    const res = await generateAndStoreAnimation(topicId, opts);

    setLoading(false);
    if (res.error) {
      setError(res);
      return res;
    }
    setResult(res);
    return res;
  }, []);

  const reset = useCallback(() => {
    setError(null);
    setResult(null);
    setLoading(false);
  }, []);

  return { generate, reset, loading, error, result };
}

export default useGenerateAnimation;
