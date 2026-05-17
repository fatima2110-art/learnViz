import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  UserIcon,
  ShieldCheck,
  GraduationCap,
  Activity as ActivityIcon,
  Inbox,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/toastStore';
import { supabase } from '@/lib/supabase';
import { cn } from '@/lib/cn';

const INPUT_STYLE = {
  width: '100%',
  padding: '10px 14px',
  border: '1.5px solid #EDEDF5',
  borderRadius: '10px',
  fontSize: '14px',
  color: '#1A1A2E',
  outline: 'none',
  background: 'white',
};

const READONLY_INPUT_STYLE = {
  ...INPUT_STYLE,
  border: '1.5px solid #F3F4F6',
  color: '#9CA3AF',
  background: '#F9FAFB',
};

const PRIMARY_BUTTON_STYLE = {
  background: '#7B5EA7',
  color: 'white',
  border: 'none',
  borderRadius: '10px',
  padding: '10px 22px',
  fontSize: '13px',
  fontWeight: 700,
  cursor: 'pointer',
  transition: 'background 0.2s',
};

const CARD_STYLE = {
  background: 'white',
  border: '1.5px solid #EDEDF5',
  borderRadius: '16px',
  padding: '24px',
};

const SECTION_HEADING_STYLE = {
  fontWeight: 700,
  color: '#2D2B55',
  marginBottom: '20px',
  fontSize: '16px',
};

const FIELD_LABEL_STYLE = {
  fontSize: '12px',
  fontWeight: 600,
  color: '#6B7280',
  display: 'block',
  marginBottom: '6px',
};

/* ────────────────────────────────────────────────────────────
 * Sidebar — profile card
 * ──────────────────────────────────────────────────────────── */

function SidebarCard({ user, profile, completedCount, activeSubjects }) {
  const initial = profile?.full_name?.charAt(0)?.toUpperCase() ?? '?';
  const isAdmin = profile?.role === 'admin';

  const memberSince = useMemo(() => {
    const raw = profile?.created_at ?? user?.created_at;
    if (!raw) return null;
    const date = new Date(raw);
    if (Number.isNaN(date.getTime())) return null;
    return date.toLocaleDateString('en-PK', { month: 'long', year: 'numeric' });
  }, [profile?.created_at, user?.created_at]);

  return (
    <div
      style={{
        background: 'white',
        border: '1.5px solid #EDEDF5',
        borderRadius: '20px',
        padding: '28px 24px',
        textAlign: 'center',
      }}
      className="lg:sticky lg:top-20"
    >
      <div
        style={{
          width: '80px',
          height: '80px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #A78BFA, #C4B5FD)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontWeight: 800,
          fontSize: '32px',
          margin: '0 auto 16px',
        }}
      >
        {initial}
      </div>

      <div
        style={{
          fontWeight: 800,
          fontSize: '18px',
          color: '#1E1A3C',
          marginBottom: '4px',
          wordBreak: 'break-word',
        }}
      >
        {profile?.full_name ?? 'Student'}
      </div>
      <div
        style={{
          fontSize: '13px',
          color: '#9CA3AF',
          marginBottom: '12px',
          wordBreak: 'break-all',
        }}
      >
        {user?.email}
      </div>

      <span
        style={{
          background: isAdmin ? '#FFF0C8' : '#F0EDFF',
          color: isAdmin ? '#92400E' : '#7B5EA7',
          fontSize: '12px',
          fontWeight: 700,
          padding: '4px 14px',
          borderRadius: '999px',
          display: 'inline-block',
          marginBottom: '16px',
        }}
      >
        {isAdmin
          ? '🛡️ Admin'
          : `📚 Class ${profile?.class_level ?? 9} Student`}
      </span>

      {memberSince && (
        <div
          style={{
            fontSize: '12px',
            color: '#9CA3AF',
            borderTop: '1px solid #F3F4F6',
            paddingTop: '14px',
            marginTop: '4px',
          }}
        >
          Member since {memberSince}
        </div>
      )}

      {!isAdmin && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '8px',
            marginTop: '16px',
          }}
        >
          {[
            {
              label: 'Completed',
              value: completedCount,
              bg: '#F0EDFF',
              color: '#7B5EA7',
            },
            {
              label: 'Subjects',
              value: activeSubjects,
              bg: '#E8F8F0',
              color: '#276649',
            },
          ].map((s) => (
            <div
              key={s.label}
              style={{
                background: s.bg,
                borderRadius: '12px',
                padding: '10px 8px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontWeight: 800, fontSize: '18px', color: s.color }}>
                {s.value}
              </div>
              <div style={{ fontSize: '10px', color: '#9CA3AF' }}>{s.label}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────
 * Tab 1 — Edit Profile
 * ──────────────────────────────────────────────────────────── */

function EditProfileTab() {
  const profile = useAuthStore((s) => s.profile);
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const isAdmin = profile?.role === 'admin';

  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [saving, setSaving] = useState(false);

  async function handleSave(e) {
    e.preventDefault();
    if (!fullName.trim()) {
      toast.error('Name cannot be empty.');
      return;
    }
    setSaving(true);
    const { error } = await updateProfile({ full_name: fullName.trim() });
    setSaving(false);
    if (error) {
      toast.error(error.message ?? "Couldn't save profile");
      return;
    }
    toast.success('Profile updated!');
  }

  return (
    <form onSubmit={handleSave} style={CARD_STYLE}>
      <h3 style={SECTION_HEADING_STYLE}>Personal Information</h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div>
          <label style={FIELD_LABEL_STYLE}>Full Name</label>
          <input
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            style={INPUT_STYLE}
            placeholder="Your full name"
          />
        </div>

        <div>
          <label style={FIELD_LABEL_STYLE}>Email</label>
          <input value={profile?.email ?? ''} readOnly style={READONLY_INPUT_STYLE} />
          <p
            style={{
              fontSize: '11px',
              color: '#9CA3AF',
              marginTop: '6px',
            }}
          >
            Email is locked to keep your sign-in stable. Contact support to change it.
          </p>
        </div>

        {!isAdmin && (
          <div>
            <label style={FIELD_LABEL_STYLE}>Class Level</label>
            <input
              value={`Class ${profile?.class_level ?? 9}`}
              readOnly
              style={READONLY_INPUT_STYLE}
            />
            <p
              style={{
                fontSize: '11px',
                color: '#9CA3AF',
                marginTop: '6px',
              }}
            >
              Use the <strong style={{ color: '#7B5EA7' }}>Grade Request</strong> tab
              to ask an admin to change your class.
            </p>
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={saving}
        style={{
          ...PRIMARY_BUTTON_STYLE,
          marginTop: '20px',
          opacity: saving ? 0.7 : 1,
          cursor: saving ? 'wait' : 'pointer',
        }}
      >
        {saving ? 'Saving…' : 'Save Changes'}
      </button>
    </form>
  );
}

/* ────────────────────────────────────────────────────────────
 * Tab 2 — Security (password + danger zone)
 * ──────────────────────────────────────────────────────────── */

function SecurityTab() {
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);
  const navigate = useNavigate();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwSaving, setPwSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleChangePassword(e) {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast.error('Password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }
    setPwSaving(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setPwSaving(false);
    if (error) {
      toast.error(error.message ?? "Couldn't update password");
      return;
    }
    toast.success('Password updated.');
    setNewPassword('');
    setConfirmPassword('');
  }

  async function handleDeleteAccount() {
    if (!user?.id) return;
    setDeleting(true);
    // Deleting public.users cascades to user_progress, subscriptions, and
    // grade_change_requests via ON DELETE CASCADE. The auth.users row will
    // be cleaned up by an admin (no client-side privilege to drop it).
    const { error } = await supabase.from('users').delete().eq('id', user.id);
    if (error) {
      setDeleting(false);
      toast.error(error.message ?? "Couldn't delete account");
      return;
    }
    await signOut();
    toast.success('Your data has been removed. Sign-in record will be cleaned up by support.');
    navigate('/');
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <form onSubmit={handleChangePassword} style={CARD_STYLE}>
        <h3 style={SECTION_HEADING_STYLE}>Change Password</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <input
            type="password"
            placeholder="New password (min 8 chars)"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            style={INPUT_STYLE}
            autoComplete="new-password"
          />
          <input
            type="password"
            placeholder="Confirm new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            style={INPUT_STYLE}
            autoComplete="new-password"
          />
          <button
            type="submit"
            disabled={pwSaving || !newPassword || !confirmPassword}
            style={{
              ...PRIMARY_BUTTON_STYLE,
              alignSelf: 'flex-start',
              opacity: pwSaving || !newPassword || !confirmPassword ? 0.5 : 1,
              cursor: pwSaving ? 'wait' : 'pointer',
            }}
          >
            {pwSaving ? 'Updating…' : 'Update Password'}
          </button>
        </div>
      </form>

      <div
        style={{
          background: '#FFF0F0',
          border: '1.5px solid #FFD0D0',
          borderRadius: '16px',
          padding: '24px',
        }}
      >
        <h3
          style={{
            fontWeight: 700,
            color: '#C04040',
            marginBottom: '8px',
            fontSize: '16px',
          }}
        >
          Danger Zone
        </h3>
        <p style={{ fontSize: '13px', color: '#6B7280', marginBottom: '14px' }}>
          Deleting your account removes your profile, progress, and subscriptions.
          This cannot be undone.
        </p>
        <button
          type="button"
          disabled={deleting}
          onClick={() => {
            // eslint-disable-next-line no-alert
            if (window.confirm('Are you sure? This cannot be undone.')) {
              handleDeleteAccount();
            }
          }}
          style={{
            background: 'transparent',
            color: '#C04040',
            border: '1.5px solid #FFD0D0',
            borderRadius: '8px',
            padding: '8px 16px',
            fontSize: '12px',
            fontWeight: 700,
            cursor: deleting ? 'wait' : 'pointer',
            opacity: deleting ? 0.6 : 1,
          }}
        >
          {deleting ? 'Deleting…' : 'Delete my account'}
        </button>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────
 * Tab 3 — Grade request (students only)
 * ──────────────────────────────────────────────────────────── */

function GradeRequestTab() {
  const user = useAuthStore((s) => s.user);
  const profile = useAuthStore((s) => s.profile);

  const [existingRequest, setExistingRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [requestedGrade, setRequestedGrade] = useState(() => {
    const current = profile?.class_level ?? 9;
    return [9, 10, 11, 12].find((g) => g !== current) ?? 10;
  });
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchRequest = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('grade_change_requests')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) {
      console.warn('[profile] grade request fetch:', error.message);
    } else {
      setExistingRequest(data);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchRequest();
  }, [fetchRequest]);

  async function submitRequest() {
    if (existingRequest?.status === 'pending') {
      toast.error('You already have a pending grade change request.');
      return;
    }
    if (requestedGrade === profile?.class_level) {
      toast.error('Choose a different grade than your current one.');
      return;
    }
    setSubmitting(true);
    const { data, error } = await supabase
      .from('grade_change_requests')
      .insert({
        user_id: user.id,
        current_grade: profile.class_level,
        requested_grade: requestedGrade,
        reason: reason.trim() || null,
      })
      .select()
      .single();
    setSubmitting(false);
    if (error) {
      toast.error(error.message ?? "Couldn't submit request");
      return;
    }
    toast.success('Request submitted! Admin will review it.');
    setReason('');
    setExistingRequest(data);
  }

  const pending = existingRequest?.status === 'pending';

  return (
    <div style={CARD_STYLE}>
      <h3 style={SECTION_HEADING_STYLE}>Request a Grade Change</h3>

      <p
        style={{
          fontSize: '13px',
          color: '#6B7280',
          marginBottom: '16px',
          lineHeight: 1.5,
        }}
      >
        Your current class is <strong style={{ color: '#1A1A2E' }}>Class {profile?.class_level ?? 9}</strong>.
        Grade changes require admin approval. Your current class stays active until the
        request is approved.
      </p>

      {!loading && existingRequest && (
        <div
          style={{
            background:
              existingRequest.status === 'pending'
                ? '#FFF8E8'
                : existingRequest.status === 'approved'
                ? '#EDFFF5'
                : '#FFF0F0',
            border: `1.5px solid ${
              existingRequest.status === 'pending'
                ? '#FFE9A0'
                : existingRequest.status === 'approved'
                ? '#B8EDCF'
                : '#FFD0D0'
            }`,
            borderRadius: '12px',
            padding: '12px 16px',
            marginBottom: '16px',
          }}
        >
          <div style={{ fontWeight: 700, fontSize: '13px', marginBottom: '4px' }}>
            {existingRequest.status === 'pending'
              ? '⏳ Request pending admin review'
              : existingRequest.status === 'approved'
              ? '✅ Request approved'
              : '❌ Request rejected'}
          </div>
          <div style={{ fontSize: '12px', color: '#6B7280' }}>
            Class {existingRequest.current_grade} → Class {existingRequest.requested_grade}
            {existingRequest.admin_note && ` · Admin note: ${existingRequest.admin_note}`}
          </div>
        </div>
      )}

      {pending ? (
        <p style={{ fontSize: '12px', color: '#9CA3AF' }}>
          You can submit a new request once the current one is resolved.
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div>
            <label style={FIELD_LABEL_STYLE}>Requested Class</label>
            <select
              value={requestedGrade}
              onChange={(e) => setRequestedGrade(Number(e.target.value))}
              style={INPUT_STYLE}
            >
              {[9, 10, 11, 12]
                .filter((g) => g !== profile?.class_level)
                .map((g) => (
                  <option key={g} value={g}>
                    Class {g}
                  </option>
                ))}
            </select>
          </div>

          <div>
            <label style={FIELD_LABEL_STYLE}>Reason (optional)</label>
            <textarea
              placeholder="Why do you want to change your class?"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              style={{
                ...INPUT_STYLE,
                resize: 'vertical',
                fontFamily: 'inherit',
                minHeight: '72px',
              }}
            />
          </div>

          <button
            type="button"
            onClick={submitRequest}
            disabled={submitting}
            style={{
              ...PRIMARY_BUTTON_STYLE,
              alignSelf: 'flex-start',
              opacity: submitting ? 0.7 : 1,
              cursor: submitting ? 'wait' : 'pointer',
            }}
          >
            {submitting ? 'Submitting…' : 'Submit Request'}
          </button>
        </div>
      )}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────
 * Tab 4 — Activity (timeline)
 * ──────────────────────────────────────────────────────────── */

function ActivityTab() {
  const user = useAuthStore((s) => s.user);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    async function fetchActivity() {
      setLoading(true);
      const { data, error } = await supabase
        .from('user_progress')
        .select(
          'id, completed_at, created_at, topics(title, chapters(title, subjects(name)))',
        )
        .eq('user_id', user.id)
        .eq('watched', true)
        .order('created_at', { ascending: false })
        .limit(10);
      if (cancelled) return;
      if (error) {
        console.error('[profile] activity fetch:', error.message);
      }
      setItems(data ?? []);
      setLoading(false);
    }
    fetchActivity();
    return () => {
      cancelled = true;
    };
  }, [user]);

  return (
    <div style={CARD_STYLE}>
      <h3 style={SECTION_HEADING_STYLE}>Recent Activity</h3>
      {loading ? (
        <p style={{ color: '#9CA3AF', fontSize: '13px' }}>Loading recent activity…</p>
      ) : items.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '24px 0' }}>
          <Inbox className="h-8 w-8 mx-auto text-ink-muted/40" />
          <p style={{ color: '#9CA3AF', fontSize: '13px', marginTop: '8px' }}>
            No completed topics yet. Watch a topic to get started.
          </p>
        </div>
      ) : (
        <div>
          {items.map((item, i) => {
            const isLast = i === items.length - 1;
            return (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  gap: '14px',
                  alignItems: 'flex-start',
                  paddingBottom: '14px',
                  borderLeft: isLast ? '2px solid transparent' : '2px solid #F0EDFF',
                  marginLeft: '8px',
                  paddingLeft: '20px',
                  position: 'relative',
                }}
              >
                <div
                  style={{
                    width: '12px',
                    height: '12px',
                    borderRadius: '50%',
                    background: '#A78BFA',
                    position: 'absolute',
                    left: '-7px',
                    top: '3px',
                    border: '2px solid white',
                    boxShadow: '0 0 0 2px #A78BFA',
                  }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontWeight: 600,
                      color: '#1A1A2E',
                      fontSize: '13px',
                    }}
                  >
                    {item.topics?.title ?? 'Topic'}
                  </div>
                  <div
                    style={{
                      fontSize: '11px',
                      color: '#9CA3AF',
                      marginTop: '2px',
                    }}
                  >
                    {item.topics?.chapters?.subjects?.name ?? 'Subject'} ·{' '}
                    {item.topics?.chapters?.title ?? 'Chapter'}
                  </div>
                  <div
                    style={{
                      fontSize: '11px',
                      color: '#C4B5FD',
                      marginTop: '2px',
                    }}
                  >
                    {new Date(item.created_at).toLocaleDateString('en-PK', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────
 * Page
 * ──────────────────────────────────────────────────────────── */

export default function Profile() {
  const user = useAuthStore((s) => s.user);
  const profile = useAuthStore((s) => s.profile);
  const isAdmin = profile?.role === 'admin';

  const tabs = useMemo(
    () =>
      [
        { id: 'profile',  label: 'Edit Profile',   Icon: UserIcon },
        { id: 'security', label: 'Security',       Icon: ShieldCheck },
        !isAdmin && { id: 'grade',    label: 'Grade Request', Icon: GraduationCap },
        !isAdmin && { id: 'activity', label: 'Activity',      Icon: ActivityIcon },
      ].filter(Boolean),
    [isAdmin],
  );

  const [active, setActive] = useState('profile');
  const [completedCount, setCompletedCount] = useState(0);
  const [activeSubjects, setActiveSubjects] = useState(0);

  useEffect(() => {
    if (!user || isAdmin) return;
    let cancelled = false;

    async function fetchStats() {
      const countRes = await supabase
        .from('user_progress')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('watched', true);

      if (!cancelled && !countRes.error) {
        setCompletedCount(countRes.count ?? 0);
      }

      const subjectsRes = await supabase
        .from('user_progress')
        .select('topics(chapters(subjects(name)))')
        .eq('user_id', user.id)
        .eq('watched', true);

      if (!cancelled && !subjectsRes.error) {
        const names = new Set(
          (subjectsRes.data ?? [])
            .map((d) => d.topics?.chapters?.subjects?.name)
            .filter(Boolean),
        );
        setActiveSubjects(names.size);
      }
    }

    fetchStats();
    return () => {
      cancelled = true;
    };
  }, [user, isAdmin]);

  return (
    <div style={{ minHeight: '100vh', background: '#F8F7FF', padding: '32px 20px' }}>
      <div
        className="profile-grid"
        style={{
          maxWidth: '960px',
          margin: '0 auto',
          display: 'grid',
          gap: '20px',
          alignItems: 'start',
        }}
      >
        <style>{`
          .profile-grid { grid-template-columns: 1fr; }
          @media (min-width: 768px) {
            .profile-grid { grid-template-columns: 260px 1fr; }
          }
        `}</style>

        <SidebarCard
          user={user}
          profile={profile}
          completedCount={completedCount}
          activeSubjects={activeSubjects}
        />

        <div>
          <div
            role="tablist"
            style={{
              background: 'white',
              border: '1.5px solid #EDEDF5',
              borderRadius: '16px',
              padding: '6px',
              display: 'flex',
              gap: '4px',
              overflowX: 'auto',
              marginBottom: '16px',
            }}
          >
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active === tab.id}
                onClick={() => setActive(tab.id)}
                className={cn(
                  'relative inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors',
                  active === tab.id ? 'text-white' : 'text-ink-muted hover:text-ink',
                )}
                style={{
                  background: active === tab.id ? '#7B5EA7' : 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                <tab.Icon className="h-4 w-4" />
                {tab.label}
              </button>
            ))}
          </div>

          <motion.div
            key={active}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            {active === 'profile'  && <EditProfileTab />}
            {active === 'security' && <SecurityTab />}
            {active === 'grade'    && !isAdmin && <GradeRequestTab />}
            {active === 'activity' && !isAdmin && <ActivityTab />}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
