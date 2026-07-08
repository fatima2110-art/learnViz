// DiffusionModel — pure physics, zero React. Implements the universal
// simulation interface every VisioLab model follows:
//   constructor(config) · params · setParam(key, value) · step(dt)
//   reset() · getReadouts() · getState()
//
// N particles start in the left half of a box with random headings.
// Wall bounces + temperature-scaled speed produce emergent diffusion.
// Particle-particle collisions are intentionally omitted in v1.

const DEFAULTS = {
  width: 600, // model units — renderer maps these to pixels
  height: 400,
  particleCount: 120,
  baseSpeed: 70, // units/sec at temperature 5 (the default)
  debug: false, // when true, step() asserts the invariants
};

export class DiffusionModel {
  constructor(config = {}) {
    this.config = { ...DEFAULTS, ...config };

    this.params = {
      temperature: { value: 5, min: 1, max: 10, step: 1, label: 'Temperature' },
    };

    const n = this.config.particleCount;
    // Flat typed arrays: cache-friendly iteration, no per-frame allocations.
    this.x = new Float64Array(n);
    this.y = new Float64Array(n);
    // vx/vy hold a unit direction; speed is applied from temperature at step
    // time so slider changes take effect instantly without re-normalizing.
    this.vx = new Float64Array(n);
    this.vy = new Float64Array(n);

    this.reset();
  }

  setParam(key, value) {
    const p = this.params[key];
    if (!p) return;
    p.value = Math.min(p.max, Math.max(p.min, value));
  }

  reset() {
    const { width, height, particleCount } = this.config;
    for (let i = 0; i < particleCount; i++) {
      // Seed uniformly in the left half, kept slightly off the walls.
      this.x[i] = 4 + Math.random() * (width / 2 - 8);
      this.y[i] = 4 + Math.random() * (height - 8);
      const angle = Math.random() * Math.PI * 2;
      this.vx[i] = Math.cos(angle);
      this.vy[i] = Math.sin(angle);
    }
  }

  // Advance the simulation by dt seconds. All governing rules live here.
  step(dt) {
    // Clamp dt so a backgrounded tab doesn't teleport particles on return.
    if (dt > 0.05) dt = 0.05;

    const { width, height, particleCount, baseSpeed } = this.config;
    const speed = baseSpeed * (this.params.temperature.value / 5);
    const dist = speed * dt;

    for (let i = 0; i < particleCount; i++) {
      let px = this.x[i] + this.vx[i] * dist;
      let py = this.y[i] + this.vy[i] * dist;

      // Elastic wall bounce: invert the velocity component and clamp inside.
      if (px < 0) {
        px = -px;
        this.vx[i] = -this.vx[i];
      } else if (px > width) {
        px = 2 * width - px;
        this.vx[i] = -this.vx[i];
      }
      if (py < 0) {
        py = -py;
        this.vy[i] = -this.vy[i];
      } else if (py > height) {
        py = 2 * height - py;
        this.vy[i] = -this.vy[i];
      }

      // A very large dt could reflect past the far wall — final hard clamp.
      this.x[i] = Math.min(width, Math.max(0, px));
      this.y[i] = Math.min(height, Math.max(0, py));
    }

    if (this.config.debug) this.#assertInvariants();
  }

  // Derived numbers for display, recomputed on demand each frame.
  getReadouts() {
    const { width, particleCount } = this.config;
    const mid = width / 2;
    let left = 0;
    for (let i = 0; i < particleCount; i++) {
      if (this.x[i] < mid) left++;
    }
    const right = particleCount - left;
    const leftPct = Math.round((left / particleCount) * 100);
    // 0% = fully separated (all on one side), 100% = perfect 50/50 mix.
    const mixedness = Math.round(
      (1 - Math.abs(left - right) / particleCount) * 100,
    );
    return [
      { key: 'left', label: 'Left half', value: `${leftPct}%` },
      { key: 'right', label: 'Right half', value: `${100 - leftPct}%` },
      { key: 'mixedness', label: 'Mixedness', value: `${mixedness}%` },
    ];
  }

  // Raw state the renderer needs to draw. Returns live references — the
  // renderer must read, never mutate.
  getState() {
    return {
      width: this.config.width,
      height: this.config.height,
      count: this.config.particleCount,
      x: this.x,
      y: this.y,
    };
  }

  #assertInvariants() {
    const { width, height, particleCount } = this.config;
    console.assert(
      this.x.length === particleCount,
      'DiffusionModel: particle count changed',
    );
    for (let i = 0; i < particleCount; i++) {
      console.assert(
        this.x[i] >= 0 && this.x[i] <= width && this.y[i] >= 0 && this.y[i] <= height,
        `DiffusionModel: particle ${i} escaped the box`,
      );
    }
  }
}

export default DiffusionModel;
