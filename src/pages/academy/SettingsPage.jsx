import { useEffect, useState } from 'react';
import { Settings, User, Building2, Lock, Check, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/toastStore';
import { useLanguage } from '@/i18n/LanguageProvider';
import { cn } from '@/lib/cn';

// SettingsPage (Academy owner)
// ────────────────────────────
// Two cards:
//   1. Profile — safe, owner-editable fields only: users.full_name / phone /
//      city and academies.name / contact_email / contact_phone. role,
//      approval_status, academy_id are NEVER touched (RLS + omission).
//   2. Password — verify current password via re-auth, then auth.updateUser.

export default function SettingsPage() {
  const { t } = useLanguage();
  const profile       = useAuthStore((s) => s.profile);
  const academy       = useAuthStore((s) => s.academy);
  const refreshSession = useAuthStore((s) => s.refreshSession);
  const academyId     = academy?.id ?? null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div className="flex items-center gap-3.5">
        <span
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-white"
          style={{ background: 'linear-gradient(135deg, #4A90C4, #60A5FA)' }}
        >
          <Settings className="h-5 w-5" />
        </span>
        <div>
          <h1
            style={{
              fontFamily: 'Space Grotesk, sans-serif',
              fontSize: '22px',
              fontWeight: 700,
              letterSpacing: '-0.02em',
              color: '#1A1A2E',
            }}
          >
            {t('settings.title')}
          </h1>
          <p className="text-[13px] text-ink-muted mt-0.5">{t('settings.subtitle')}</p>
        </div>
      </div>

      <ProfileCard t={t} profile={profile} academyId={academyId} refreshSession={refreshSession} />
      <PasswordCard t={t} email={profile?.email} />
    </div>
  );
}

// ── Profile card ──────────────────────────────────────────────────────────────

function ProfileCard({ t, profile, academyId, refreshSession }) {
  const [fields, setFields] = useState({
    full_name: '', phone: '', city: '',
    academy_name: '', contact_email: '', contact_phone: '',
  });
  const [loaded, setLoaded]   = useState(false);
  const [saving, setSaving]   = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      let academyRow = null;
      if (academyId) {
        const { data } = await supabase
          .from('academies')
          .select('name, contact_email, contact_phone')
          .eq('id', academyId)
          .maybeSingle();
        academyRow = data;
      }
      if (cancelled) return;
      setFields({
        full_name:     profile?.full_name ?? '',
        phone:         profile?.phone ?? '',
        city:          profile?.city ?? '',
        academy_name:  academyRow?.name ?? '',
        contact_email: academyRow?.contact_email ?? '',
        contact_phone: academyRow?.contact_phone ?? '',
      });
      setLoaded(true);
    }
    load();
    return () => { cancelled = true; };
  }, [profile, academyId]);

  function set(name, value) {
    setFields((p) => ({ ...p, [name]: value }));
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!profile?.id) return;
    if (fields.full_name.trim().length < 2) {
      toast.error(t('settings.nameTooShort'));
      return;
    }
    setSaving(true);

    // 1. users — only safe, owner-editable fields. NEVER role/approval_status/academy_id.
    const { error: userErr } = await supabase
      .from('users')
      .update({
        full_name: fields.full_name.trim(),
        phone:     fields.phone.trim() || null,
        city:      fields.city.trim() || null,
      })
      .eq('id', profile.id);

    if (userErr) {
      setSaving(false);
      toast.error(userErr.message);
      return;
    }

    // 2. academies — name + contact only (approval_status omitted by design).
    if (academyId) {
      const { error: acadErr } = await supabase
        .from('academies')
        .update({
          name:          fields.academy_name.trim(),
          contact_email: fields.contact_email.trim() || null,
          contact_phone: fields.contact_phone.trim() || null,
        })
        .eq('id', academyId);
      if (acadErr) {
        setSaving(false);
        toast.error(acadErr.message);
        return;
      }
    }

    await refreshSession();
    setSaving(false);
    toast.success(t('settings.profileSaved'));
  }

  return (
    <Card icon={User} title={t('settings.profileTitle')} desc={t('settings.profileDesc')}>
      {!loaded ? (
        <div className="h-24 animate-pulse rounded-xl bg-border/40" />
      ) : (
        <form onSubmit={handleSave} className="grid gap-4 sm:grid-cols-2">
          <TextField label={t('settings.fullName')} value={fields.full_name} onChange={(v) => set('full_name', v)} />
          <TextField label={t('settings.phone')} value={fields.phone} onChange={(v) => set('phone', v)} placeholder="+92 309 3885154" />
          <TextField label={t('settings.city')} value={fields.city} onChange={(v) => set('city', v)} placeholder="Lahore" />

          <div className="sm:col-span-2 mt-1 flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
            <Building2 className="h-3.5 w-3.5" /> {t('settings.academySection')}
          </div>

          <TextField label={t('settings.academyName')} value={fields.academy_name} onChange={(v) => set('academy_name', v)} />
          <TextField label={t('settings.contactEmail')} type="email" value={fields.contact_email} onChange={(v) => set('contact_email', v)} />
          <TextField label={t('settings.contactPhone')} value={fields.contact_phone} onChange={(v) => set('contact_phone', v)} />

          <div className="sm:col-span-2 flex justify-end">
            <SaveButton saving={saving} label={t('settings.saveProfile')} t={t} />
          </div>
        </form>
      )}
    </Card>
  );
}

// ── Password card ───────────────────────────────────────────────────────────

function PasswordCard({ t, email }) {
  const [current, setCurrent] = useState('');
  const [next, setNext]       = useState('');
  const [confirm, setConfirm] = useState('');
  const [saving, setSaving]   = useState(false);

  async function handleSave(e) {
    e.preventDefault();
    if (!email) return;
    if (next.length < 8) {
      toast.error(t('settings.pwTooShort'));
      return;
    }
    if (next !== confirm) {
      toast.error(t('settings.pwMismatch'));
      return;
    }
    setSaving(true);

    // 1. Verify the current password by re-authenticating (Supabase's
    //    updateUser doesn't require it, so we check it ourselves).
    const { error: reauthErr } = await supabase.auth.signInWithPassword({
      email,
      password: current,
    });
    if (reauthErr) {
      setSaving(false);
      toast.error(t('settings.pwCurrentWrong'));
      return;
    }

    // 2. Set the new password.
    const { error: updErr } = await supabase.auth.updateUser({ password: next });
    setSaving(false);
    if (updErr) {
      toast.error(updErr.message);
      return;
    }
    setCurrent(''); setNext(''); setConfirm('');
    toast.success(t('settings.pwSaved'));
  }

  return (
    <Card icon={Lock} title={t('settings.pwTitle')} desc={t('settings.pwDesc')}>
      <form onSubmit={handleSave} className="grid gap-4 sm:grid-cols-2">
        <TextField label={t('settings.currentPw')} type="password" value={current} onChange={setCurrent} autoComplete="current-password" />
        <div className="hidden sm:block" />
        <TextField label={t('settings.newPw')} type="password" value={next} onChange={setNext} autoComplete="new-password" />
        <TextField label={t('settings.confirmPw')} type="password" value={confirm} onChange={setConfirm} autoComplete="new-password" />
        <div className="sm:col-span-2 flex justify-end">
          <SaveButton saving={saving} label={t('settings.changePw')} t={t} />
        </div>
      </form>
    </Card>
  );
}

// ── shared bits ───────────────────────────────────────────────────────────────

function Card({ icon: Icon, title, desc, children }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5 shadow-soft">
      <div className="flex items-center gap-2.5 mb-4">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent/10 text-accent">
          <Icon className="h-4 w-4" />
        </span>
        <div>
          <p className="font-display text-sm font-semibold text-ink">{title}</p>
          <p className="text-xs text-ink-muted">{desc}</p>
        </div>
      </div>
      {children}
    </div>
  );
}

function TextField({ label, type = 'text', value, onChange, placeholder, autoComplete }) {
  return (
    <div>
      <label className="block text-sm font-medium text-ink mb-1.5">{label}</label>
      <input
        type={type}
        value={value}
        autoComplete={autoComplete}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-border bg-canvas py-2.5 px-3.5 text-sm text-ink placeholder:text-ink-muted/60 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition-colors"
      />
    </div>
  );
}

function SaveButton({ saving, label, t }) {
  return (
    <button
      type="submit"
      disabled={saving}
      className={cn(
        'inline-flex items-center gap-2 rounded-xl bg-premium px-5 py-2.5 text-sm font-display font-semibold text-white shadow-soft hover:opacity-90 transition-all',
        'disabled:opacity-60 disabled:cursor-not-allowed',
      )}
    >
      {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
      {saving ? t('settings.saving') : label}
    </button>
  );
}
