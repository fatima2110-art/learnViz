import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  User as UserIcon,
  Sliders,
  ClipboardList,
  Check,
  CheckCircle2,
  XCircle,
  Clock,
} from 'lucide-react';
import { cn } from '@/lib/cn';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/toastStore';
import { supabase } from '@/lib/supabase';
import { useLanguage } from '@/i18n/LanguageProvider';

const TABS = [
  { id: 'profile', key: 'settings.tab.account', Icon: UserIcon },
  { id: 'preferences', key: 'settings.tab.preferences', Icon: Sliders },
];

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

function ProfileTab() {
  const user = useAuthStore((s) => s.user);
  const profile = useAuthStore((s) => s.profile);
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const { t } = useLanguage();
  const isAdmin = profile?.role === 'admin';

  const [form, setForm] = useState({
    full_name: profile?.full_name ?? '',
    email: profile?.email ?? '',
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Password change
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwSaving, setPwSaving] = useState(false);

  // Grade change request
  const [showGradeRequest, setShowGradeRequest] = useState(false);
  const [requestedGrade, setRequestedGrade] = useState(10);
  const [gradeReason, setGradeReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [existingRequest, setExistingRequest] = useState(null);

  useEffect(() => {
    if (!user || isAdmin) return;
    let cancelled = false;
    async function fetchRequest() {
      const { data, error } = await supabase
        .from('grade_change_requests')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (cancelled) return;
      if (error) {
        // Table may not exist yet — silently ignore so the page still renders.
        console.warn('[settings] grade request fetch:', error.message);
        return;
      }
      setExistingRequest(data);
    }
    fetchRequest();
    return () => {
      cancelled = true;
    };
  }, [user, isAdmin]);

  // Default the "requested grade" dropdown to a value that's actually selectable.
  useEffect(() => {
    const current = profile?.class_level ?? 9;
    const fallback = [9, 10, 11, 12].find((g) => g !== current);
    if (fallback && requestedGrade === current) {
      setRequestedGrade(fallback);
    }
  }, [profile?.class_level, requestedGrade]);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    const { error } = await updateProfile({ full_name: form.full_name });
    setSaving(false);
    if (error) {
      toast.error(error.message ?? "Couldn't save profile");
      return;
    }
    setSaved(true);
    toast.success('Profile updated');
    setTimeout(() => setSaved(false), 2000);
  }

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
    toast.success('Password updated');
    setNewPassword('');
    setConfirmPassword('');
  }

  async function submitGradeRequest() {
    if (existingRequest?.status === 'pending') {
      toast.error('You already have a pending grade change request.');
      return;
    }
    if (!profile?.class_level) {
      toast.error('Missing current class level.');
      return;
    }
    if (requestedGrade === profile.class_level) {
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
        reason: gradeReason.trim() || null,
      })
      .select()
      .single();
    setSubmitting(false);
    if (error) {
      toast.error(error.message ?? "Couldn't submit request");
      return;
    }
    toast.success('Request submitted! Admin will review it.');
    setShowGradeRequest(false);
    setGradeReason('');
    setExistingRequest(data);
  }

  const initial = form.full_name?.charAt(0)?.toUpperCase() ?? '?';

  const pendingExists = existingRequest?.status === 'pending';

  return (
    <div style={{ padding: '24px', maxWidth: '520px' }}>
      <form onSubmit={handleSave}>
        <h3
          style={{
            fontWeight: 700,
            fontSize: '16px',
            color: '#2D2B55',
            marginBottom: '20px',
          }}
        >
          {t('settings.editProfile')}
        </h3>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            marginBottom: '20px',
          }}
        >
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #A78BFA, #C4B5FD)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontWeight: 800,
              fontSize: '26px',
              flexShrink: 0,
            }}
          >
            {initial}
          </div>
          {isAdmin && (
            <span
              style={{
                fontSize: '11px',
                color: '#7B5EA7',
                fontWeight: 700,
                background: '#F0EDFF',
                padding: '4px 12px',
                borderRadius: '999px',
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
              }}
            >
              {t('settings.adminLabel')}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label
              style={{
                fontSize: '12px',
                fontWeight: 600,
                color: '#6B7280',
                display: 'block',
                marginBottom: '6px',
              }}
            >
              {t('profile.fullName')}
            </label>
            <input
              value={form.full_name}
              onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))}
              style={INPUT_STYLE}
              placeholder={t('profile.fullNamePlaceholder')}
            />
          </div>

          <div>
            <label
              style={{
                fontSize: '12px',
                fontWeight: 600,
                color: '#6B7280',
                display: 'block',
                marginBottom: '6px',
              }}
            >
              {t('settings.emailReadOnly')}
            </label>
            <input value={form.email} readOnly style={READONLY_INPUT_STYLE} />
          </div>

          {!isAdmin && (
            <div>
              <label
                style={{
                  fontSize: '12px',
                  fontWeight: 600,
                  color: '#6B7280',
                  display: 'block',
                  marginBottom: '6px',
                }}
              >
                {t('settings.currentClassLevel')}
              </label>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  background: '#F9FAFB',
                  border: '1.5px solid #EDEDF5',
                  borderRadius: '10px',
                }}
              >
                <span style={{ fontSize: '14px', color: '#1A1A2E', fontWeight: 600 }}>
                  {t('dashboard.classLevel', { n: profile?.class_level ?? 9 })}
                </span>
                <button
                  type="button"
                  onClick={() => setShowGradeRequest((v) => !v)}
                  disabled={pendingExists}
                  style={{
                    background: pendingExists ? '#F3F4F6' : '#F0EDFF',
                    color: pendingExists ? '#9CA3AF' : '#7B5EA7',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '5px 12px',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: pendingExists ? 'not-allowed' : 'pointer',
                  }}
                >
                  {pendingExists ? t('settings.pendingReview') : t('settings.requestChange')}
                </button>
              </div>
            </div>
          )}

          {/* Existing request status banner */}
          {!isAdmin && existingRequest && (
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
              }}
            >
              <div
                style={{
                  fontWeight: 600,
                  fontSize: '13px',
                  marginBottom: '4px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                {existingRequest.status === 'pending' ? (
                  <>
                    <Clock size={14} /> {t('profile.requestPending')}
                  </>
                ) : existingRequest.status === 'approved' ? (
                  <>
                    <CheckCircle2 size={14} color="#16A34A" /> {t('profile.requestApproved')}
                  </>
                ) : (
                  <>
                    <XCircle size={14} color="#DC2626" /> {t('profile.requestRejected')}
                  </>
                )}
              </div>
              <div style={{ fontSize: '12px', color: '#6B7280' }}>
                {t('dashboard.classLevel', { n: existingRequest.current_grade })} → {t('dashboard.classLevel', { n: existingRequest.requested_grade })}
                {existingRequest.admin_note &&
                  ` · ${t('profile.adminNote', { note: existingRequest.admin_note })}`}
              </div>
            </div>
          )}

          {/* Grade change request form */}
          {!isAdmin && showGradeRequest && !pendingExists && (
            <div
              style={{
                background: '#FFFBEE',
                border: '1.5px solid #FFE9A0',
                borderRadius: '14px',
                padding: '16px 18px',
              }}
            >
              <div
                style={{
                  fontWeight: 700,
                  color: '#92400E',
                  marginBottom: '8px',
                  fontSize: '14px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <ClipboardList size={14} /> {t('settings.requestGradeChange')}
              </div>
              <p
                style={{
                  fontSize: '12px',
                  color: '#92400E',
                  marginBottom: '12px',
                  lineHeight: 1.5,
                }}
              >
                {t('settings.gradeRequestIntro')}
              </p>

              <select
                value={requestedGrade}
                onChange={(e) => setRequestedGrade(Number(e.target.value))}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1.5px solid #FFE9A0',
                  borderRadius: '8px',
                  fontSize: '13px',
                  marginBottom: '10px',
                  background: 'white',
                }}
              >
                {[9, 10, 11, 12]
                  .filter((g) => g !== profile?.class_level)
                  .map((g) => (
                    <option key={g} value={g}>
                      {t('dashboard.classLevel', { n: g })}
                    </option>
                  ))}
              </select>

              <textarea
                placeholder={t('settings.gradeReasonPlaceholder')}
                value={gradeReason}
                onChange={(e) => setGradeReason(e.target.value)}
                rows={2}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1.5px solid #FFE9A0',
                  borderRadius: '8px',
                  fontSize: '13px',
                  resize: 'none',
                  marginBottom: '10px',
                  fontFamily: 'inherit',
                }}
              />

              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  onClick={submitGradeRequest}
                  disabled={submitting}
                  style={{
                    ...PRIMARY_BUTTON_STYLE,
                    padding: '8px 16px',
                    opacity: submitting ? 0.7 : 1,
                    cursor: submitting ? 'wait' : 'pointer',
                  }}
                >
                  {submitting ? t('profile.submitting') : t('profile.submitRequest')}
                </button>
                <button
                  type="button"
                  onClick={() => setShowGradeRequest(false)}
                  style={{
                    background: '#F3F4F6',
                    color: '#6B7280',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '8px 16px',
                    fontSize: '13px',
                    cursor: 'pointer',
                  }}
                >
                  {t('settings.cancel')}
                </button>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            style={{
              ...PRIMARY_BUTTON_STYLE,
              background: saved ? '#3A9E6E' : '#7B5EA7',
              alignSelf: 'flex-start',
              cursor: saving ? 'wait' : 'pointer',
              opacity: saving ? 0.7 : 1,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            {saving ? (
              t('profile.saving')
            ) : saved ? (
              <>
                <Check size={14} strokeWidth={3} /> {t('settings.saved')}
              </>
            ) : (
              t('profile.saveChanges')
            )}
          </button>
        </div>
      </form>

      {/* Change password */}
      <form
        onSubmit={handleChangePassword}
        style={{
          borderTop: '1.5px solid #EDEDF5',
          marginTop: '28px',
          paddingTop: '24px',
        }}
      >
        <h4 style={{ fontWeight: 700, color: '#2D2B55', marginBottom: '12px' }}>
          {t('profile.changePassword')}
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <input
            type="password"
            placeholder={t('profile.newPasswordPlaceholder')}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            style={INPUT_STYLE}
            autoComplete="new-password"
          />
          <input
            type="password"
            placeholder={t('profile.confirmPasswordPlaceholder')}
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
            {pwSaving ? t('profile.updating') : t('profile.updatePassword')}
          </button>
        </div>
      </form>
    </div>
  );
}

const DEFAULT_PREFS = {
  emailReminders: true,
  animationAutoplay: true,
  showUrduTitles: true,
  defaultSpeed: 1,
};

function loadPrefs() {
  try {
    const saved = localStorage.getItem('ptb_prefs');
    if (!saved) return DEFAULT_PREFS;
    return { ...DEFAULT_PREFS, ...JSON.parse(saved) };
  } catch {
    return DEFAULT_PREFS;
  }
}

function ToggleRow({ label, desc, value, onChange }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '14px 0',
        borderBottom: '1px solid #F3F4F6',
        gap: '16px',
      }}
    >
      <div>
        <div style={{ fontWeight: 600, color: '#1A1A2E', fontSize: '14px' }}>
          {label}
        </div>
        <div style={{ fontSize: '12px', color: '#9CA3AF', marginTop: '2px' }}>
          {desc}
        </div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={value}
        onClick={onChange}
        style={{
          width: '44px',
          height: '24px',
          borderRadius: '999px',
          background: value ? '#7B5EA7' : '#E5E7EB',
          position: 'relative',
          cursor: 'pointer',
          transition: 'background 0.2s ease',
          flexShrink: 0,
          border: 'none',
          padding: 0,
        }}
      >
        <span
          style={{
            position: 'absolute',
            top: '3px',
            left: value ? '22px' : '3px',
            width: '18px',
            height: '18px',
            borderRadius: '50%',
            background: 'white',
            boxShadow: '0 1px 4px rgba(0,0,0,0.15)',
            transition: 'left 0.2s ease',
            display: 'block',
          }}
        />
      </button>
    </div>
  );
}

function PreferencesTab() {
  const [prefs, setPrefs] = useState(loadPrefs);
  const { t } = useLanguage();

  function updatePref(key, value) {
    const updated = { ...prefs, [key]: value };
    setPrefs(updated);
    try {
      localStorage.setItem('ptb_prefs', JSON.stringify(updated));
    } catch {
      /* localStorage quota or disabled — ignore */
    }
  }

  const toggles = [
    {
      key: 'emailReminders',
      label: t('settings.emailReminders'),
      desc: t('settings.emailRemindersDesc'),
    },
    {
      key: 'animationAutoplay',
      label: t('settings.autoplay'),
      desc: t('settings.autoplayDesc'),
    },
    {
      key: 'showUrduTitles',
      label: t('settings.showUrdu'),
      desc: t('settings.showUrduDesc'),
    },
  ];

  return (
    <div style={{ padding: '24px', maxWidth: '520px' }}>
      <h3
        style={{
          fontWeight: 700,
          fontSize: '16px',
          color: '#2D2B55',
          marginBottom: '8px',
        }}
      >
        {t('settings.preferences')}
      </h3>
      <p style={{ fontSize: '13px', color: '#9CA3AF', marginBottom: '12px' }}>
        {t('settings.prefsNote')}
      </p>

      {toggles.map((t) => (
        <ToggleRow
          key={t.key}
          label={t.label}
          desc={t.desc}
          value={!!prefs[t.key]}
          onChange={() => updatePref(t.key, !prefs[t.key])}
        />
      ))}

      <div style={{ padding: '14px 0', borderBottom: '1px solid #F3F4F6' }}>
        <div style={{ fontWeight: 600, color: '#1A1A2E', marginBottom: '8px' }}>
          {t('settings.defaultSpeed')}
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          {[0.5, 1, 1.5, 2].map((s) => {
            const active = prefs.defaultSpeed === s;
            return (
              <button
                key={s}
                type="button"
                onClick={() => updatePref('defaultSpeed', s)}
                style={{
                  background: active ? '#7B5EA7' : '#F3F4F6',
                  color: active ? 'white' : '#6B7280',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '6px 14px',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'background 0.15s, color 0.15s',
                }}
              >
                {s}×
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function Settings() {
  const [active, setActive] = useState('profile');
  const { t } = useLanguage();

  return (
    <div>
      <header className="mb-8">
        <p className="text-xs uppercase tracking-[0.18em] text-accent font-medium">
          {t('settings.eyebrow')}
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          {t('settings.title')}
        </h1>
        <p className="mt-2 text-base text-ink-muted">
          {t('settings.subtitle')}
        </p>
      </header>

      <div className="rounded-3xl border border-border bg-surface overflow-hidden">
        <div role="tablist" className="flex border-b border-border overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active === tab.id}
              onClick={() => setActive(tab.id)}
              className={cn(
                'relative inline-flex items-center gap-2 px-5 py-4 text-sm font-medium transition-colors whitespace-nowrap',
                'focus-visible:outline-none focus-visible:bg-canvas',
                active === tab.id ? 'text-ink' : 'text-ink-muted hover:text-ink',
              )}
            >
              <tab.Icon className="h-4 w-4" />
              {t(tab.key)}
              {active === tab.id && (
                <motion.span
                  layoutId="settings-active-tab"
                  aria-hidden="true"
                  className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-accent"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                />
              )}
            </button>
          ))}
        </div>

        {active === 'profile' ? <ProfileTab /> : <PreferencesTab />}
      </div>
    </div>
  );
}
