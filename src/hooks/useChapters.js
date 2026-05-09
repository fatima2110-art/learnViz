import { useEffect, useRef, useState } from 'react';
import { getChaptersBySubject, getChapterById } from '@/lib/queries/chapters';

/**
 * Loads chapters for a given subject. Stale-while-revalidate: keeps the
 * previous result visible while a new fetch is in flight.
 */
export function useChaptersBySubject(subjectId) {
  const [chapters, setChapters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const lastIdRef = useRef(null);

  useEffect(() => {
    if (!subjectId) {
      setLoading(false);
      setChapters([]);
      return undefined;
    }
    if (lastIdRef.current !== subjectId) {
      lastIdRef.current = subjectId;
      setLoading(true);
    }
    let cancelled = false;
    setError(null);

    getChaptersBySubject(subjectId).then(({ data, error: err }) => {
      if (cancelled) return;
      if (err) {
        setError(err);
        setChapters([]);
      } else {
        setChapters(data ?? []);
      }
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [subjectId]);

  return { chapters, loading, error };
}

/** Loads a single chapter (with subject join). */
export function useChapter(chapterId) {
  const [chapter, setChapter] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!chapterId) {
      setLoading(false);
      setChapter(null);
      return undefined;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);

    getChapterById(chapterId).then(({ data, error: err }) => {
      if (cancelled) return;
      if (err) {
        setError(err);
        setChapter(null);
      } else {
        setChapter(data);
      }
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [chapterId]);

  return { chapter, loading, error };
}
