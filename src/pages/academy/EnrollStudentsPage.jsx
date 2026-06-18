import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  UserPlus, Users, Upload, Download, FileSpreadsheet, Trash2, Plus,
  CheckCircle2, AlertCircle, Receipt, X,
} from 'lucide-react';
import Papa from 'papaparse';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/toastStore';
import {
  listClassesForBatch,
  uploadBatchPaymentProof,
  enrollStudentsBatch,
} from '@/lib/queries/academyBatch';
import { cn } from '@/lib/cn';

// EnrollStudentsPage
// ──────────────────
// Academy owner enrolls students on their behalf — SINGLE (form) or BULK
// (CSV / Excel upload). One payment screenshot covers the whole batch. On submit
// the batch is created at approval_status='pending_payment'; the super_admin
// approves it and the secret keys are issued for every student at once.
//
// Strings are hardcoded English by design (project t() fallback gotcha).

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TEMPLATE_HEADERS = ['full_name', 'email', 'grade', 'contact_number', 'city'];

const SERVER_ERRORS = {
  unauthorized:   'Please sign in again to enroll students.',
  forbidden:      'Only an academy owner can enroll students.',
  owner_not_active: 'Your academy account is not active yet. Enrollment is paused until approval.',
  invalid_request:'Please check the form and try again.',
  batch_too_large:'Too many students in one batch (max 200). Split into smaller batches.',
  server_error:   'Something went wrong on our end. Please try again.',
};

let ROW_SEQ = 0;
function blankRow(extra = {}) {
  ROW_SEQ += 1;
  return { _id: `r${ROW_SEQ}`, full_name: '', email: '', class_id: '', age: '', city: '', phone: '', ...extra };
}

export default function EnrollStudentsPage() {
  const academy   = useAuthStore((s) => s.academy);
  const profile   = useAuthStore((s) => s.profile);
  const academyId = academy?.id ?? null;
  const ownerId   = profile?.id ?? null;

  const [mode, setMode] = useState('single'); // 'single' | 'bulk'
  const [classes, setClasses] = useState([]);
  const [rows, setRows] = useState([]);            // staged students
  const [single, setSingle] = useState(blankRow());
  const [singleErrors, setSingleErrors] = useState({});
  const [paymentFile, setPaymentFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!academyId) return;
    (async () => {
      const { data, error } = await listClassesForBatch(academyId);
      if (error) toast.error(error.message);
      else setClasses(data);
    })();
  }, [academyId]);

  // Map a grade (from a CSV/Excel row) to a class id — first class of that grade.
  const gradeToClassId = useCallback(
    (grade) => {
      const g = Number(grade);
      const match = classes.find((c) => c.grade === g);
      return match?.id ?? '';
    },
    [classes],
  );

  // Per-row validation. Email uniqueness is checked across the whole staged set.
  const validated = useMemo(() => {
    const emailCounts = new Map();
    for (const r of rows) {
      const e = r.email.trim().toLowerCase();
      if (e) emailCounts.set(e, (emailCounts.get(e) ?? 0) + 1);
    }
    return rows.map((r) => {
      const errs = {};
      const name = r.full_name.trim();
      const email = r.email.trim().toLowerCase();
      if (name.length < 2 || name.length > 80) errs.full_name = 'Name 2–80 chars';
      if (!EMAIL_RE.test(email)) errs.email = 'Invalid email';
      else if (emailCounts.get(email) > 1) errs.email = 'Duplicate email';
      if (!r.class_id) errs.class_id = 'Pick a class';
      if (r.age !== '' && r.age != null) {
        const n = Number(r.age);
        if (!Number.isInteger(n) || n < 5 || n > 120) errs.age = 'Invalid age';
      }
      return { ...r, _errors: errs, _valid: Object.keys(errs).length === 0 };
    });
  }, [rows]);

  const allValid = validated.length > 0 && validated.every((r) => r._valid);

  // ── Single add ──────────────────────────────────────────────────────────────
  function addSingle(e) {
    e?.preventDefault?.();
    const errs = {};
    const name = single.full_name.trim();
    const email = single.email.trim().toLowerCase();
    if (name.length < 2 || name.length > 80) errs.full_name = 'Name must be 2–80 characters';
    if (!EMAIL_RE.test(email)) errs.email = 'Enter a valid email';
    if (!single.class_id) errs.class_id = 'Pick a class';
    if (single.age !== '') {
      const n = Number(single.age);
      if (!Number.isInteger(n) || n < 5 || n > 120) errs.age = 'Enter a valid age';
    }
    if (rows.some((r) => r.email.trim().toLowerCase() === email)) {
      errs.email = 'Already added to this batch';
    }
    if (Object.keys(errs).length) {
      setSingleErrors(errs);
      return;
    }
    setRows((prev) => [...prev, blankRow({ ...single, full_name: name, email })]);
    setSingle(blankRow());
    setSingleErrors({});
  }

  // ── Bulk parse ────────────────────────────────────────────────────────────────
  function mapParsedRows(records) {
    // records: array of objects keyed by the header row.
    const mapped = records
      .map((rec) => {
        const get = (k) => {
          const key = Object.keys(rec).find((h) => h.trim().toLowerCase() === k);
          return key ? String(rec[key] ?? '').trim() : '';
        };
        const full_name = get('full_name') || get('name');
        const email = get('email');
        const grade = get('grade');
        const phone = get('contact_number') || get('contact') || get('phone');
        const city = get('city');
        if (!full_name && !email && !grade) return null; // skip blank lines
        return blankRow({
          full_name,
          email,
          class_id: gradeToClassId(grade),
          phone,
          city,
        });
      })
      .filter(Boolean);

    if (!mapped.length) {
      toast.error('No rows found in the file. Check the columns match the template.');
      return;
    }
    setRows((prev) => [...prev, ...mapped]);
    toast.success(`${mapped.length} row${mapped.length === 1 ? '' : 's'} imported. Review below before submitting.`);
  }

  async function handleFile(file) {
    if (!file) return;
    const name = file.name.toLowerCase();
    try {
      if (name.endsWith('.csv')) {
        Papa.parse(file, {
          header: true,
          skipEmptyLines: true,
          complete: (res) => mapParsedRows(res.data),
          error: () => toast.error('Could not read the CSV file.'),
        });
      } else if (name.endsWith('.xlsx') || name.endsWith('.xls')) {
        const XLSX = await import('xlsx');
        const buf = await file.arrayBuffer();
        const wb = XLSX.read(buf, { type: 'array' });
        const sheet = wb.Sheets[wb.SheetNames[0]];
        const records = XLSX.utils.sheet_to_json(sheet, { defval: '' });
        mapParsedRows(records);
      } else {
        toast.error('Unsupported file. Upload a .csv or .xlsx file.');
      }
    } catch (err) {
      console.error('[enroll] file parse failed:', err);
      toast.error('Could not parse that file.');
    }
  }

  function downloadTemplate() {
    const sample = ['Ayesha Khan', 'ayesha.khan@example.com', '9', '+92 309 3885154', 'Lahore'];
    const csv = `${TEMPLATE_HEADERS.join(',')}\n${sample.join(',')}\n`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'visiolab-enrollment-template.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  function updateRow(id, patch) {
    setRows((prev) => prev.map((r) => (r._id === id ? { ...r, ...patch } : r)));
  }
  function removeRow(id) {
    setRows((prev) => prev.filter((r) => r._id !== id));
  }

  // ── Submit ───────────────────────────────────────────────────────────────────
  async function handleSubmit() {
    if (!allValid) {
      toast.error('Fix the highlighted rows before submitting.');
      return;
    }
    if (!paymentFile) {
      toast.error('Upload one payment screenshot for the batch.');
      return;
    }
    if (!ownerId) {
      toast.error('Please sign in again.');
      return;
    }

    setSubmitting(true);

    const { path, error: upErr } = await uploadBatchPaymentProof(paymentFile, ownerId);
    if (upErr || !path) {
      setSubmitting(false);
      toast.error(upErr?.message || 'Could not upload the payment screenshot.');
      return;
    }

    const payload = validated.map((r) => ({
      full_name: r.full_name.trim(),
      email: r.email.trim().toLowerCase(),
      class_id: r.class_id,
      age: r.age === '' ? null : Number(r.age),
      city: r.city.trim() || null,
      phone: r.phone.trim() || null,
    }));

    const { data, error } = await enrollStudentsBatch(payload, path);
    setSubmitting(false);

    if (error) {
      const body = await readErrorBody(error);
      const code = body?.error ?? 'server_error';
      toast.error(withDetail(SERVER_ERRORS[code] ?? SERVER_ERRORS.server_error, body));
      return;
    }
    if (data?.error) {
      if (data.error === 'validation_failed' && Array.isArray(data.rows)) {
        const fields = data.rows.map((r) => `row ${r.index + 1} (${r.field})`).join(', ');
        toast.error(`Some rows were rejected: ${fields}`);
        return;
      }
      toast.error(withDetail(SERVER_ERRORS[data.error] ?? SERVER_ERRORS.server_error, data));
      return;
    }

    toast.success(
      `Batch submitted for approval (${data.student_count} student${data.student_count === 1 ? '' : 's'}). ` +
        'Keys will be issued once the admin approves.',
    );
    setRows([]);
    setSingle(blankRow());
    setPaymentFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  const noClasses = classes.length === 0;

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center gap-3.5">
        <span
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-white"
          style={{ background: 'linear-gradient(135deg, #0F766E, #14B8A6)' }}
        >
          <UserPlus className="h-5 w-5" />
        </span>
        <div>
          <h1 className="font-display text-[22px] font-bold tracking-tight text-ink">Enroll Students</h1>
          <p className="text-[13px] text-ink-muted mt-0.5">
            Add students to {academy?.name ?? 'your academy'}. One payment covers the whole batch.
          </p>
        </div>
      </div>

      {noClasses && (
        <div className="flex items-center gap-2 rounded-xl border border-accent-warm/30 bg-accent-warm/8 px-4 py-3 text-sm text-accent-warm">
          <AlertCircle className="h-4 w-4 shrink-0" />
          Create at least one class before enrolling students.
        </div>
      )}

      {/* Mode toggle */}
      <div className="inline-flex rounded-xl bg-canvas border border-border p-1 w-fit">
        {[
          { id: 'single', label: 'Add one', icon: Plus },
          { id: 'bulk', label: 'Bulk upload', icon: FileSpreadsheet },
        ].map((m) => {
          const selected = mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-display font-semibold transition-colors',
                selected ? 'bg-surface text-ink shadow-soft' : 'text-ink-muted hover:text-ink',
              )}
            >
              <m.icon className="h-3.5 w-3.5" />
              {m.label}
            </button>
          );
        })}
      </div>

      {/* Input panel */}
      <div className="rounded-2xl border border-border bg-surface p-5 shadow-soft">
        {mode === 'single' ? (
          <form onSubmit={addSingle} className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Full name"
              placeholder="Ayesha Khan"
              value={single.full_name}
              onChange={(v) => setSingle((p) => ({ ...p, full_name: v }))}
              error={singleErrors.full_name}
            />
            <TextField
              label="Email"
              type="email"
              placeholder="ayesha.khan@example.com"
              value={single.email}
              onChange={(v) => setSingle((p) => ({ ...p, email: v }))}
              error={singleErrors.email}
            />
            <div>
              <label className="block text-sm font-medium text-ink mb-1.5">Class</label>
              <select
                value={single.class_id}
                onChange={(e) => setSingle((p) => ({ ...p, class_id: e.target.value }))}
                disabled={noClasses}
                className={cn(
                  'w-full rounded-xl border bg-canvas py-2.5 px-3 text-sm text-ink appearance-none cursor-pointer',
                  'focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition-colors',
                  singleErrors.class_id ? 'border-accent-warm' : 'border-border',
                )}
              >
                <option value="">{noClasses ? 'No classes yet' : 'Pick a class'}</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>Class {c.grade} · {c.name}</option>
                ))}
              </select>
              {singleErrors.class_id && <p className="mt-1 text-xs text-accent-warm">{singleErrors.class_id}</p>}
            </div>
            <TextField
              label={<>Age <span className="font-normal text-ink-muted">(optional)</span></>}
              type="number"
              placeholder="15"
              value={single.age}
              onChange={(v) => setSingle((p) => ({ ...p, age: v }))}
              error={singleErrors.age}
            />
            <TextField
              label={<>City <span className="font-normal text-ink-muted">(optional)</span></>}
              placeholder="Lahore"
              value={single.city}
              onChange={(v) => setSingle((p) => ({ ...p, city: v }))}
            />
            <TextField
              label={<>Contact number <span className="font-normal text-ink-muted">(optional)</span></>}
              placeholder="+92 309 3885154"
              value={single.phone}
              onChange={(v) => setSingle((p) => ({ ...p, phone: v }))}
            />
            <div className="sm:col-span-2 flex justify-end">
              <button
                type="submit"
                disabled={noClasses}
                className="inline-flex items-center gap-1.5 rounded-xl bg-premium px-4 py-2 text-sm font-display font-semibold text-white shadow-soft hover:opacity-90 transition-all disabled:opacity-60"
              >
                <Plus className="h-4 w-4" />
                Add to batch
              </button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={noClasses}
                className="inline-flex items-center gap-2 rounded-xl bg-premium px-4 py-2 text-sm font-display font-semibold text-white shadow-soft hover:opacity-90 transition-all disabled:opacity-60"
              >
                <Upload className="h-4 w-4" />
                Upload CSV / Excel
              </button>
              <button
                type="button"
                onClick={downloadTemplate}
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2 text-sm font-display font-semibold text-ink hover:bg-ink/5 transition-colors"
              >
                <Download className="h-4 w-4" />
                Download template
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.xlsx,.xls"
                className="hidden"
                onChange={(e) => {
                  handleFile(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </div>
            <p className="text-xs text-ink-muted">
              Columns: <span className="font-mono">full_name, email, grade, contact_number, city</span>.
              Each row's <span className="font-mono">grade</span> maps to a class — adjust per row below if you run
              multiple classes in the same grade.
            </p>
          </div>
        )}
      </div>

      {/* Preview / staged rows */}
      {validated.length > 0 && (
        <div className="rounded-2xl border border-border bg-surface shadow-soft overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3 border-b border-border">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-premium" />
              <span className="font-display text-sm font-semibold text-ink">
                {validated.length} staged · {validated.filter((r) => r._valid).length} valid
              </span>
            </div>
            <button
              type="button"
              onClick={() => setRows([])}
              className="text-xs text-ink-muted hover:text-accent-warm transition-colors"
            >
              Clear all
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wide text-ink-muted border-b border-border">
                  <th className="px-4 py-2 font-semibold">Name</th>
                  <th className="px-4 py-2 font-semibold">Email</th>
                  <th className="px-4 py-2 font-semibold">Class</th>
                  <th className="px-4 py-2 font-semibold">Age</th>
                  <th className="px-4 py-2 font-semibold">City</th>
                  <th className="px-4 py-2 font-semibold w-10" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {validated.map((r) => (
                  <tr key={r._id} className={cn(!r._valid && 'bg-accent-warm/5')}>
                    <td className="px-4 py-2 align-top">
                      <CellInput
                        value={r.full_name}
                        onChange={(v) => updateRow(r._id, { full_name: v })}
                        error={r._errors.full_name}
                      />
                    </td>
                    <td className="px-4 py-2 align-top">
                      <CellInput
                        value={r.email}
                        onChange={(v) => updateRow(r._id, { email: v })}
                        error={r._errors.email}
                      />
                    </td>
                    <td className="px-4 py-2 align-top">
                      <select
                        value={r.class_id}
                        onChange={(e) => updateRow(r._id, { class_id: e.target.value })}
                        className={cn(
                          'w-full min-w-[130px] rounded-lg border bg-canvas py-1.5 px-2 text-xs text-ink',
                          'focus:outline-none focus:ring-2 focus:ring-accent/40',
                          r._errors.class_id ? 'border-accent-warm' : 'border-border',
                        )}
                      >
                        <option value="">Pick</option>
                        {classes.map((c) => (
                          <option key={c.id} value={c.id}>Class {c.grade} · {c.name}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-2 align-top">
                      <CellInput
                        value={r.age}
                        onChange={(v) => updateRow(r._id, { age: v })}
                        error={r._errors.age}
                        width="w-16"
                      />
                    </td>
                    <td className="px-4 py-2 align-top">
                      <CellInput value={r.city} onChange={(v) => updateRow(r._id, { city: v })} />
                    </td>
                    <td className="px-4 py-2 align-top">
                      <button
                        type="button"
                        onClick={() => removeRow(r._id)}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-ink-muted hover:text-accent-warm hover:bg-accent-warm/10 transition-colors"
                        aria-label="Remove row"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Payment + submit */}
      {validated.length > 0 && (
        <div className="rounded-2xl border border-border bg-surface p-5 shadow-soft flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <Receipt className="h-4 w-4 text-premium" />
            <span className="font-display text-sm font-semibold text-ink">Batch payment screenshot</span>
          </div>
          <p className="text-xs text-ink-muted -mt-2">
            Upload ONE screenshot covering this batch of {validated.length} student
            {validated.length === 1 ? '' : 's'}.
          </p>

          {paymentFile ? (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-premium/30 bg-premium/5 px-4 py-3">
              <span className="inline-flex items-center gap-2 text-sm text-ink truncate">
                <CheckCircle2 className="h-4 w-4 text-premium shrink-0" />
                {paymentFile.name}
              </span>
              <button
                type="button"
                onClick={() => setPaymentFile(null)}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-ink-muted hover:text-accent-warm hover:bg-accent-warm/10 transition-colors"
                aria-label="Remove screenshot"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-canvas py-6 text-sm text-ink-muted hover:border-premium/50 hover:text-ink transition-colors">
              <Upload className="h-4 w-4" />
              Choose payment screenshot
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setPaymentFile(e.target.files?.[0] ?? null)}
              />
            </label>
          )}

          <div className="flex items-center justify-end gap-3">
            <span className="text-xs text-ink-muted">
              {allValid ? 'Ready to submit' : 'Fix highlighted rows first'}
            </span>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting || !allValid || !paymentFile}
              className="inline-flex items-center gap-2 rounded-xl bg-premium px-5 py-2.5 text-sm font-display font-semibold text-white shadow-soft hover:opacity-90 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              ) : (
                <UserPlus className="h-4 w-4" />
              )}
              {submitting ? 'Submitting…' : `Submit batch (${validated.length})`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── helpers ─────────────────────────────────────────────────────────────────

// Reads the JSON body of a FunctionsHttpError (non-2xx edge-function response)
// so we can show the real { error, stage, detail } instead of a generic message.
async function readErrorBody(error) {
  try {
    const body = await error?.context?.json?.();
    if (body && typeof body === 'object') return body;
  } catch {
    /* not JSON / no body */
  }
  return null;
}

// Appends the server's stage/detail to a friendly message when present.
function withDetail(message, body) {
  if (!body) return message;
  const bits = [body.stage, body.detail].filter(Boolean);
  return bits.length ? `${message} (${bits.join(': ')})` : message;
}

function TextField({ label, type = 'text', placeholder, value, onChange, error }) {
  return (
    <div>
      <label className="block text-sm font-medium text-ink mb-1.5">{label}</label>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          'w-full rounded-xl border bg-canvas py-2.5 px-3.5 text-sm text-ink placeholder:text-ink-muted/60',
          'focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition-colors',
          error ? 'border-accent-warm' : 'border-border',
        )}
      />
      {error && <p className="mt-1 text-xs text-accent-warm">{error}</p>}
    </div>
  );
}

function CellInput({ value, onChange, error, width = 'w-full' }) {
  return (
    <input
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value)}
      title={error || undefined}
      className={cn(
        width, 'rounded-lg border bg-canvas py-1.5 px-2 text-xs text-ink',
        'focus:outline-none focus:ring-2 focus:ring-accent/40',
        error ? 'border-accent-warm' : 'border-border',
      )}
    />
  );
}
