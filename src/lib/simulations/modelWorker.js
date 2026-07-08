// modelWorker — runs a generated model class in an isolated Web Worker.
//
// This is the ONLY place generated physics code executes. A Worker has no DOM,
// no window, and its own thread, so a runaway or misbehaving model cannot touch
// the page or block the UI. The model code has already passed static validation
// (validateModelCode) before it is ever posted here.
//
// Message protocol (see SandboxedModelRunner for the typed wrapper):
//   ← { id, type:'init', code, className, config }
//   → { id, type:'ready' } | { id, type:'error', error }
//   ← { id, type:'tick', dt }              →  { id, type:'result', snapshot }
//   ← { id, type:'runSteps', n, dt, sampleEvery } → { id, type:'result', samples }
//   ← { type:'setParam', key, value }      (fire-and-forget)
//   ← { type:'reset' }                     (fire-and-forget)
//
// A "snapshot" is { state, readouts, params } — plain structured-clonable data.

let model = null;

function snapshot() {
  return {
    state: model.getState(),
    readouts: model.getReadouts(),
    // Clone params to a plain object so live model internals never leak by ref.
    params: JSON.parse(JSON.stringify(model.params ?? {})),
  };
}

self.onmessage = (e) => {
  const msg = e.data || {};
  try {
    switch (msg.type) {
      case 'init': {
        // The Worker is the sandbox, so constructing the class from text here is
        // intentional and contained. "use strict" blocks implicit globals.
        const factory = new Function(
          `"use strict";\n${msg.code}\n; return ${msg.className};`,
        );
        const ModelClass = factory();
        if (typeof ModelClass !== 'function') {
          throw new Error(`class ${msg.className} was not found in the code`);
        }
        model = new ModelClass(msg.config || {});
        // Fail fast if the interface isn't actually callable.
        for (const m of ['setParam', 'step', 'reset', 'getReadouts', 'getState']) {
          if (typeof model[m] !== 'function') {
            throw new Error(`model.${m} is not a function`);
          }
        }
        self.postMessage({ id: msg.id, type: 'ready' });
        break;
      }

      case 'tick': {
        model.step(msg.dt);
        self.postMessage({ id: msg.id, type: 'result', snapshot: snapshot() });
        break;
      }

      case 'runSteps': {
        // Advance n steps, sampling a snapshot every `sampleEvery` steps. Used
        // by the invariant runner — one round trip instead of n.
        const { n, dt, sampleEvery = 1 } = msg;
        const samples = [];
        for (let i = 1; i <= n; i++) {
          model.step(dt);
          if (i % sampleEvery === 0 || i === n) {
            samples.push({ step: i, ...snapshot() });
          }
        }
        self.postMessage({ id: msg.id, type: 'result', samples });
        break;
      }

      case 'setParam': {
        model.setParam(msg.key, msg.value);
        break;
      }

      case 'reset': {
        model.reset();
        break;
      }

      default:
        // Unknown message — ignore.
        break;
    }
  } catch (err) {
    self.postMessage({
      id: msg.id,
      type: 'error',
      error: String((err && err.message) || err),
    });
  }
};
