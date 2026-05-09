import { useCallback, useEffect, useRef, useState } from 'react';
import {
  getTopicsByChapter,
  getTopicById,
  getRelatedTopics,
  getProgressForTopic,
} from '@/lib/queries/topics';

/** Loads the topic list for a chapter. Stale-while-revalidate. */
export function useTopicsByChapter(chapterId) {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const lastIdRef = useRef(null);

  useEffect(() => {
    if (!chapterId) {
      setLoading(false);
      setTopics([]);
      return undefined;
    }
    if (lastIdRef.current !== chapterId) {
      lastIdRef.current = chapterId;
      setLoading(true);
    }
    let cancelled = false;
    setError(null);

    getTopicsByChapter(chapterId).then(({ data, error: err }) => {
      if (cancelled) return;
      if (err) {
        setError(err);
        setTopics([]);
      } else {
        setTopics(data ?? []);
      }
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [chapterId]);

  return { topics, loading, error };
}

/** Loads a single topic with its chapter+subject join. */
export function useTopic(topicId) {
  const [topic, setTopic] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!topicId) {
      setLoading(false);
      setTopic(null);
      return undefined;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);

    getTopicById(topicId).then(({ data, error: err }) => {
      if (cancelled) return;
      if (err) {
        setError(err);
        setTopic(null);
      } else {
        setTopic(data);
      }
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [topicId]);

  return { topic, loading, error };
}

/** Loads sibling topics for the "Related Topics" rail. */
export function useRelatedTopics(chapterId, excludeTopicId, limit = 4) {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!chapterId || !excludeTopicId) {
      setLoading(false);
      setTopics([]);
      return undefined;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);

    getRelatedTopics(chapterId, excludeTopicId, limit).then(({ data, error: err }) => {
      if (cancelled) return;
      if (err) {
        setError(err);
        setTopics([]);
      } else {
        setTopics(data ?? []);
      }
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [chapterId, excludeTopicId, limit]);

  return { topics, loading, error };
}

/**
 * Loads the user_progress row for a single topic, exposing a `refresh()`
 * caller can invoke after marking the topic complete to update the UI.
 */
export function useTopicProgress(userId, topicId) {
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(() => {
    if (!userId || !topicId) {
      setLoading(false);
      setProgress(null);
      return Promise.resolve();
    }
    setLoading(true);
    return getProgressForTopic(userId, topicId).then(({ data }) => {
      setProgress(data ?? null);
      setLoading(false);
    });
  }, [userId, topicId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { progress, loading, refresh };
}
