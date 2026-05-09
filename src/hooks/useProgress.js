import { useCallback, useEffect, useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import {
  getProgressByUser,
  markTopicWatched,
  markTopicRead,
} from '@/lib/queries/progress';
import { logEvent } from '@/lib/analytics';
import { toast } from '@/store/toastStore';

/**
 * Loads all user_progress rows for the current user and exposes three action functions.
 *
 * progressMap: { [topicId]: { watched, read, watch_count, completed_at, ... } }
 *
 * markAsWatched(topicId) — upserts watched=true, increments watch_count, fires analytics
 * markAsRead(topicId)    — upserts read=true, used by ExplanationPanel IntersectionObserver
 * getProgressByTopic(topicId) — synchronous lookup into progressMap
 */
export function useProgress() {
  const userId = useAuthStore((s) => s.user?.id);
  const [progressMap, setProgressMap] = useState({});
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!userId) {
      setProgressMap({});
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data } = await getProgressByUser(userId);
    const map = {};
    (data ?? []).forEach((row) => {
      map[row.topic_id] = row;
    });
    setProgressMap(map);
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  const markAsWatched = useCallback(
    async (topicId) => {
      if (!userId) return;
      const { error } = await markTopicWatched(userId, topicId);
      if (error) {
        toast.error("Couldn't save progress. Please try again.");
        return;
      }
      logEvent('animation_completed', { topic_id: topicId });
      setProgressMap((prev) => ({
        ...prev,
        [topicId]: {
          ...(prev[topicId] ?? {}),
          topic_id: topicId,
          watched: true,
          watch_count: (prev[topicId]?.watch_count ?? 0) + 1,
          completed_at: new Date().toISOString(),
        },
      }));
    },
    [userId],
  );

  const markAsRead = useCallback(
    async (topicId) => {
      if (!userId) return;
      const { error } = await markTopicRead(userId, topicId);
      if (error) return;
      setProgressMap((prev) => ({
        ...prev,
        [topicId]: { ...(prev[topicId] ?? {}), topic_id: topicId, read: true },
      }));
    },
    [userId],
  );

  const getProgressByTopic = useCallback(
    (topicId) => progressMap[topicId] ?? null,
    [progressMap],
  );

  return {
    progressMap,
    loading,
    markAsWatched,
    markAsRead,
    getProgressByTopic,
    reload: load,
  };
}
