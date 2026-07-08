// validateModelCode — STATIC validation of a generated model class, run BEFORE
// the code is ever instantiated (even in the worker). Two jobs:
//   1. Structural: the code must define `class <Name>` exposing the full
//      universal interface (constructor, params, setParam, step, reset,
//      getReadouts, getState).
//   2. Safety: reject anything that reaches outside pure computation — imports,
//      DOM/network globals, dynamic code eval, worker/host escapes.
//
// This is defense-in-depth + instant author feedback. The Web Worker is the
// real isolation boundary; the RUNTIME shape of getState() is enforced
// separately by drawSpec.validateDrawState(). Never throws — returns
// { ok, errors[], className }.

const REQUIRED_METHODS = ['setParam', 'step', 'reset', 'getReadouts', 'getState'];

// Identifiers/patterns that must not appear in a pure model. Each is matched on
// the comment/string-stripped source so prose can mention them freely.
const FORBIDDEN = [
  { re: /\bimport\b/, msg: 'imports are not allowed' },
  { re: /\brequire\s*\(/, msg: 'require() is not allowed' },
  { re: /\bexport\b/, msg: 'export statements are not allowed (return a bare class)' },
  { re: /\beval\s*\(/, msg: 'eval() is not allowed' },
  { re: /\bFunction\s*\(/, msg: 'the Function constructor is not allowed' },
  { re: /\.\s*constructor\b/, msg: 'accessing .constructor is not allowed' },
  { re: /\bwindow\b/, msg: 'window is not allowed' },
  { re: /\bdocument\b/, msg: 'document is not allowed' },
  { re: /\bglobalThis\b/, msg: 'globalThis is not allowed' },
  { re: /\bself\b/, msg: 'self (worker global) is not allowed' },
  { re: /\bfetch\s*\(/, msg: 'fetch() is not allowed' },
  { re: /\bXMLHttpRequest\b/, msg: 'XMLHttpRequest is not allowed' },
  { re: /\bWebSocket\b/, msg: 'WebSocket is not allowed' },
  { re: /\bimportScripts\b/, msg: 'importScripts is not allowed' },
  { re: /\bpostMessage\b/, msg: 'postMessage is not allowed' },
  { re: /\blocalStorage\b/, msg: 'localStorage is not allowed' },
  { re: /\bindexedDB\b/, msg: 'indexedDB is not allowed' },
  { re: /\bsetTimeout\b/, msg: 'setTimeout is not allowed' },
  { re: /\bsetInterval\b/, msg: 'setInterval is not allowed' },
  { re: /\bDeno\b/, msg: 'Deno is not allowed' },
  { re: /\bprocess\b/, msg: 'process is not allowed' },
];

// Remove line comments, block comments, and string/template literals so the
// forbidden-token scan can't false-positive on prose or example text. Replaces
// stripped spans with spaces to preserve offsets/word boundaries.
function stripCommentsAndStrings(src) {
  let out = '';
  let i = 0;
  const n = src.length;
  while (i < n) {
    const c = src[i];
    const next = src[i + 1];
    // line comment
    if (c === '/' && next === '/') {
      while (i < n && src[i] !== '\n') { out += ' '; i++; }
      continue;
    }
    // block comment
    if (c === '/' && next === '*') {
      out += '  '; i += 2;
      while (i < n && !(src[i] === '*' && src[i + 1] === '/')) { out += ' '; i++; }
      out += '  '; i += 2;
      continue;
    }
    // string / template literals
    if (c === '"' || c === "'" || c === '`') {
      const quote = c;
      out += ' '; i++;
      while (i < n && src[i] !== quote) {
        if (src[i] === '\\') { out += '  '; i += 2; continue; }
        out += ' '; i++;
      }
      out += ' '; i++;
      continue;
    }
    out += c; i++;
  }
  return out;
}

export function validateModelCode(rawCode) {
  const errors = [];

  if (typeof rawCode !== 'string' || rawCode.trim().length === 0) {
    return { ok: false, errors: ['No model code provided.'], className: null };
  }
  if (rawCode.length > 100000) {
    errors.push('Model code is unreasonably large (> 100 KB).');
  }

  const scrubbed = stripCommentsAndStrings(rawCode);

  // 1. Must declare a class; capture its name so the worker can instantiate it.
  const classMatch = scrubbed.match(/\bclass\s+([A-Za-z_$][\w$]*)/);
  if (!classMatch) {
    errors.push('Code must declare a class (e.g. `class Model { ... }`).');
  }
  const className = classMatch ? classMatch[1] : null;

  // 2. Required interface methods must be defined.
  for (const m of REQUIRED_METHODS) {
    // method definition inside a class body: `name(` not preceded by a dot
    // (so it's a definition, not a call like `this.step(`).
    const defRe = new RegExp(`(?<![.\\w])${m}\\s*\\(`);
    if (!defRe.test(scrubbed)) {
      errors.push(`Missing required method: ${m}().`);
    }
  }
  // constructor + params surface
  if (!/(?<![.\w])constructor\s*\(/.test(scrubbed)) {
    errors.push('Missing constructor.');
  }
  if (!/this\s*\.\s*params\b/.test(scrubbed)) {
    errors.push('Model must expose a `this.params` object.');
  }

  // 3. Safety blocklist.
  for (const { re, msg } of FORBIDDEN) {
    if (re.test(scrubbed)) errors.push(`Forbidden: ${msg}.`);
  }

  return { ok: errors.length === 0, errors, className };
}

export default validateModelCode;
