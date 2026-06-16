import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import { logEvent } from '@/lib/analytics';

function deriveIsAdmin(profile) {
  return profile?.role === 'super_admin';
}

function deriveIsAcademyOwner(profile) {
  return profile?.role === 'academy_owner';
}

function deriveIsPremium(subscription) {
  if (!subscription) return false;
  if (subscription.plan_type === 'free') return false;
  if (subscription.status !== 'active') return false;
  if (
    subscription.expires_at &&
    new Date(subscription.expires_at) <= new Date()
  ) {
    return false;
  }
  return true;
}

export const useAuthStore = create((set, get) => ({
  user: null,
  profile: null,
  session: null,
  subscription: null,
  academy: null,
  loading: true,
  isAdmin: false,
  isAcademyOwner: false,
  isPremium: false,

  signIn: async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      console.error('[auth] signIn failed:', error.message);
      return { error };
    }
    await get().refreshSession();
    logEvent('login', {});
    return { error: null };
  },

  signUp: async (email, password, fullName, classLevel) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName, class_level: classLevel },
      },
    });
    if (error) {
      console.error('[auth] signUp failed:', error.message);
      return { error, needsEmailConfirmation: false };
    }

    const needsEmailConfirmation = !data.session;

    if (data.session && data.user) {
      const { error: profileError } = await supabase.from('users').insert({
        id: data.user.id,
        email: data.user.email,
        full_name: fullName,
        class_level: classLevel,
        role: 'student',
      });
      if (profileError) {
        console.error('[auth] profile creation failed:', profileError.message);
        return { error: profileError, needsEmailConfirmation: false };
      }
      await get().refreshSession();
    }

    return { error: null, needsEmailConfirmation };
  },

  signOut: async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error('[auth] signOut failed:', error.message);
      return { error };
    }
    set({
      user: null,
      profile: null,
      session: null,
      subscription: null,
      academy: null,
      isAdmin: false,
      isAcademyOwner: false,
      isPremium: false,
      loading: false,
    });
    return { error: null };
  },

  refreshSession: async () => {
    set({ loading: true });

    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession();

    if (sessionError) {
      console.error('[auth] refreshSession getSession failed:', sessionError.message);
    }

    if (!session?.user) {
      set({
        user: null,
        profile: null,
        session: null,
        subscription: null,
        academy: null,
        isAdmin: false,
        isAcademyOwner: false,
        isPremium: false,
        loading: false,
      });
      return;
    }

    const [profileRes, subRes] = await Promise.all([
      supabase
        .from('users')
        .select('id, email, full_name, phone, role, avatar_url, class_level, grade, academy_id, academy_class_id, status, approval_status, payment_screenshot_path, approved_at, rejection_reason, created_at, updated_at')
        .eq('id', session.user.id)
        .maybeSingle(),
      supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', session.user.id)
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

    if (profileRes.error) {
      console.error('[auth] refreshSession profile load failed:', profileRes.error.message);
    }
    if (subRes.error) {
      console.error('[auth] refreshSession subscription load failed:', subRes.error.message);
    }

    const profile = profileRes.data ?? null;
    const subscription = subRes.data ?? null;

    // For academy_owners, fetch their academy so routing and suspension checks
    // can read academy.status without a separate query.
    let academy = null;
    if (profile?.role === 'academy_owner' && profile?.academy_id) {
      const { data: academyData, error: academyErr } = await supabase
        .from('academies')
        .select('id, name, status, suspension_reason, suspended_at')
        .eq('id', profile.academy_id)
        .maybeSingle();
      if (academyErr) {
        console.error('[auth] refreshSession academy load failed:', academyErr.message);
      }
      academy = academyData ?? null;
    }

    set({
      user: session.user,
      session,
      profile,
      subscription,
      academy,
      isAdmin: deriveIsAdmin(profile),
      isAcademyOwner: deriveIsAcademyOwner(profile),
      isPremium: deriveIsPremium(subscription),
      loading: false,
    });
  },

  updateProfile: async (updates) => {
    const userId = get().user?.id;
    if (!userId) {
      const error = new Error('Not authenticated');
      console.error('[auth] updateProfile failed:', error.message);
      return { error };
    }

    const allowed = {};
    if ('full_name' in updates) allowed.full_name = updates.full_name;
    if ('avatar_url' in updates) allowed.avatar_url = updates.avatar_url;
    if ('class_level' in updates) allowed.class_level = updates.class_level;

    const { data, error } = await supabase
      .from('users')
      .update(allowed)
      .eq('id', userId)
      .select()
      .single();

    if (error) {
      console.error('[auth] updateProfile failed:', error.message);
      return { error };
    }

    set({
      profile: data,
      isAdmin: deriveIsAdmin(data),
      isAcademyOwner: deriveIsAcademyOwner(data),
      // academy is not updated here — call refreshSession if academy fields change
    });
    return { error: null, data };
  },
}));
