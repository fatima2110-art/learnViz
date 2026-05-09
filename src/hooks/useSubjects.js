import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/toastStore';
import { getSubjectsByClass } from '@/lib/queries/subjects';

export function useSubjects() {
  const classLevel = useAuthStore((s) => s.profile?.class_level ?? null);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (classLevel == null) {
      setLoading(false);
      setSubjects([]);
      return undefined;
    }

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
