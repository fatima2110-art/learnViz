import { useEffect, useRef, useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/toastStore';
import { getSubjectsByClass } from '@/lib/queries/subjects';

/**
 * Loads the active subjects for the current user's class_level.
 * Auto-binds to profile.class_level — re-fetches if it changes.
 */
export function useSubjects() {
  const classLevel = useAuthStore((s) => s.profile?.class_level ?? null);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const lastClassRef = useRef(null);

  useEffect(() => {
    if (classLevel == null) {
      setLoading(false);
      setSubjects([]);
      return undefined;
    }
    if (lastClassRef.current === classLevel) return undefined;
    lastClassRef.current = classLevel;

    let cancelled = false;
    setLoading(true);
    setError(null);

    getSubjectsByClass(classLevel).then(({ data, error: err }) => {
      if (cancelled) return;
      if (err) {
        setError(err);
        setSubjects([]);
        toast.error("Couldn't load your subjects. Please refresh.");
      } else {
        setSubjects(data ?? []);
      }
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [classLevel]);

  return { subjects, loading, error, classLevel };
}

export default useSubjects;
