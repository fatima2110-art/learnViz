// Secret-key utilities
// ────────────────────
// The 16-character alphanumeric format that the platform issues to academy
// students. Only the EDGE FUNCTION actually generates keys for storage
// (server-side entropy + collision retry) — the client copy of `generateKey`
// exists for tests and local previews.
//
// Format on display: 'ABCDEFGHIJKLMNOP' → 'ABCD-EFGH-IJKL-MNOP'
// Format on submit:  'ABCD-EFGH-IJKL-MNOP' → 'ABCDEFGHIJKLMNOP'

// Crockford-style alphabet — no 0/O, no 1/I/L. Avoids the most common
// transcription errors when students copy a key by hand from a sticker.
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const KEY_LENGTH = 16;

export const KEY_PATTERN = /^[A-Z0-9]{16}$/;

export function generateKey() {
  const arr = new Uint8Array(KEY_LENGTH);
  // crypto.getRandomValues is widely available in modern browsers + Deno.
  // Falls back to Math.random only for jsdom test environments where the API
  // would otherwise be missing.
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(arr);
  } else {
    for (let i = 0; i < KEY_LENGTH; i++) arr[i] = Math.floor(Math.random() * 256);
  }

  let key = '';
  for (let i = 0; i < KEY_LENGTH; i++) {
    key += ALPHABET[arr[i] % ALPHABET.length];
  }
  return key;
}

// Display: 16 raw chars → 4 groups separated by dashes
export function formatKey(raw) {
  if (typeof raw !== 'string') return '';
  return raw.match(/.{1,4}/g)?.join('-') ?? raw;
}

// Strip everything that isn't part of the alphabet, uppercase, truncate to 16
export function cleanKey(value) {
  if (typeof value !== 'string') return '';
  return value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, KEY_LENGTH);
}

// Build a copy-paste message the academy owner can WhatsApp/SMS to a student.
// Keep it short — Pakistani parents often forward these by hand.
export function buildCredentialMessage({ studentName, key, loginUrl, academyName }) {
  const formatted = formatKey(key);
  const greetingName = studentName?.split(' ')[0] ?? 'student';
  const url = loginUrl ?? 'https://visiolab.pk/login';
  return (
`Hi ${greetingName}!

Your VisioLab login is ready${academyName ? ` for ${academyName}` : ''}.

Secret Key: ${formatted}
Login: ${url}

Open the link, paste the key, and you're in. Keep this key private.`
  );
}

// Build a wa.me URL that auto-fills the message.
// Returns null if no usable phone is supplied so the caller can disable the button.
export function buildWhatsAppLink(phone, message) {
  if (!phone) return null;
  // wa.me expects digits only, with a country code. Strip everything else.
  const digits = String(phone).replace(/[^\d]/g, '');
  if (digits.length < 10) return null;
  const text = encodeURIComponent(message);
  return `https://wa.me/${digits}?text=${text}`;
}
