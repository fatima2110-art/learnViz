import { validateModelCode } from './validateModelCode';

// SandboxedModelRunner — main-thread wrapper around modelWorker. Loads a
// generated model class as text into an isolated Web Worker and exposes a
// clean promise-based API across the worker boundary. Reusable: the admin
// preview uses it now; the student runtime will reuse it verbatim later.
//
// Usage:
//   const runner = new SandboxedModelRunner();
//   await runner.init(code, { config });     // throws on validation/init error
//   const snap = await runner.tick(dt);       // { state, readouts, params }
//   runner.setParam('temperature', 7);        // fire-and-forget
//   runner.reset();
//   const { samples } = await runner.runSteps({ n: 300, dt: 1 / 60 });
//   runner.terminate();
//
// The worker message shape carries plain structured-clonable snapshots today.
// If primitive counts grow large, tick/runSteps can move to typed-array
// transferables without changing this public API.
export class SandboxedModelRunner {
  constructor() {
    this.worker = null;
    this.seq = 0;
    this.pending = new Map(); // id -> { resolve, reject }
    this.ready = false;
  }

  #ensureWorker() {
    if (this.worker) return;
    // Vite resolves this URL form to a bundled worker chunk.
    this.worker = new Worker(new URL('./modelWorker.js', import.meta.url), {
      type: 'module',
    });
    this.worker.onmessage = (e) => this.#onMessage(e.data);
    this.worker.onerror = (e) => {
      // A hard worker error rejects every outstanding request.
      const err = new Error(e.message || 'worker error');
      for (const { reject } of this.pending.values()) reject(err);
      this.pending.clear();
    };
  }

  #onMessage(msg) {
    if (!msg || msg.id == null) return;
    const entry = this.pending.get(msg.id);
    if (!entry) return;
    this.pending.delete(msg.id);
    if (msg.type === 'error') entry.reject(new Error(msg.error));
    else entry.resolve(msg);
  }

  #request(payload) {
    this.#ensureWorker();
    const id = ++this.seq;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.worker.postMessage({ id, ...payload });
    });
  }

  // Validate statically, then instantiate in the worker. Rejects with a joined
  // error message if validation fails (so callers get one clear string), or
  // with the worker's error if construction throws.
  async init(code, opts = {}) {
    const check = validateModelCode(code);
    if (!check.ok) {
      const err = new Error(check.errors.join(' '));
      err.validationErrors = check.errors;
      throw err;
    }
    this.#ensureWorker();
    await this.#request({
      type: 'init',
      code,
      className: check.className,
      config: opts.config || {},
    });
    this.ready = true;
    return check;
  }

  async tick(dt) {
    const msg = await this.#request({ type: 'tick', dt });
    return msg.snapshot;
  }

  async runSteps({ n, dt, sampleEvery = 1 }) {
    const msg = await this.#request({ type: 'runSteps', n, dt, sampleEvery });
    return { samples: msg.samples };
  }

  // Fire-and-forget controls — applied before the next tick (messages are
  // ordered, so a setParam posted before a tick is guaranteed to be in effect).
  setParam(key, value) {
    if (!this.worker) return;
    this.worker.postMessage({ type: 'setParam', key, value });
  }

  reset() {
    if (!this.worker) return;
    this.worker.postMessage({ type: 'reset' });
  }

  terminate() {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    for (const { reject } of this.pending.values()) {
      reject(new Error('runner terminated'));
    }
    this.pending.clear();
    this.ready = false;
  }
}

export default SandboxedModelRunner;
