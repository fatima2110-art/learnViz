// OsmosisModel — pure physics, zero React. Same universal interface as
// DiffusionModel: constructor(config) · params · setParam · step(dt) ·
// reset() · getReadouts() · getState().
//
// A vertical semi-permeable membrane splits the box. Two particle types:
//   water  — small, fast, may cross the membrane through pores
//   solute — large, slower, NEVER crosses (confined to its own half)
//
// Osmosis emerges from one local rule: solute obstructs pores from its own
// side, so a water particle's chance of passing through a pore falls with
// the solute count on its ORIGIN side. High-solute side exports less water
// → net water flow toward the solute — never scripted, only emergent.

const DEFAULTS = {
  width: 600,
  height: 400,
  waterCount: 160,
  baseSpeed: 70, // water units/sec at temperature 5
  soluteSpeedFactor: 0.4, // solute is heavier, moves slower
  poreCount: 4,
  poreHeight: 40,
  // Pass probability = 1 / (1 + osmoticResistance × soluteOnOriginSide)
  osmoticResistance: 0.15,
  maxSolutePerSide: 40,
  debug: false,
};

export class OsmosisModel {
  constructor(config = {}) {
    this.config = { ...DEFAULTS, ...config };

    this.params = {
      temperature: { value: 5, min: 1, max: 10, step: 1, label: 'Temperature' },
      soluteLeft: { value: 0, min: 0, max: 40, step: 1, label: 'Solute (left)' },
      soluteRight: { value: 30, min: 0, max: 40, step: 1, label: 'Solute (right)' },
    };

    const { waterCount, maxSolutePerSide, height, poreCount, poreHeight } =
      this.config;

    this.wx = new Float64Array(waterCount);
    this.wy = new Float64Array(waterCount);
    this.wvx = new Float64Array(waterCount);
    this.wvy = new Float64Array(waterCount);

    // Solute lives in two fixed blocks so re-seeding one side never touches
    // the other: left at [0, leftCount), right at [maxSolutePerSide, +rightCount).
    const cap = maxSolutePerSide * 2;
    this.sx = new Float64Array(cap);
    this.sy = new Float64Array(cap);
    this.svx = new Float64Array(cap);
    this.svy = new Float64Array(cap);

    // Pore intervals as flat [y0, y1, y0, y1, ...], evenly spaced.
    this.poreYs = new Float64Array(poreCount * 2);
    for (let i = 0; i < poreCount; i++) {
      const center = (height * (i + 1)) / (poreCount + 1);
      this.poreYs[i * 2] = center - poreHeight / 2;
      this.poreYs[i * 2 + 1] = center + poreHeight / 2;
    }

    // Exponentially decayed tally of signed pore crossings (+1 = L→R).
    this.flowEma = 0;

    this.reset();
  }

  setParam(key, value) {
    const p = this.params[key];
    if (!p) return;
    p.value = Math.min(p.max, Math.max(p.min, value));
    // Solute count changes take effect immediately on that side only.
    if (key === 'soluteLeft') this.#seedSolute('left');
    if (key === 'soluteRight') this.#seedSolute('right');
  }

  reset() {
    const { width, height, waterCount } = this.config;
    // Water starts evenly spread — exactly half per side for a clean 50/50.
    const mid = width / 2;
    for (let i = 0; i < waterCount; i++) {
      const left = i < waterCount / 2;
      this.wx[i] = (left ? 4 : mid + 4) + Math.random() * (mid - 8);
      this.wy[i] = 4 + Math.random() * (height - 8);
      const angle = Math.random() * Math.PI * 2;
      this.wvx[i] = Math.cos(angle);
      this.wvy[i] = Math.sin(angle);
    }
    this.#seedSolute('left');
    this.#seedSolute('right');
    this.flowEma = 0;
  }

  #seedSolute(side) {
    const { width, height, maxSolutePerSide } = this.config;
    const mid = width / 2;
    const left = side === 'left';
    const count = left ? this.params.soluteLeft.value : this.params.soluteRight.value;
    const start = left ? 0 : maxSolutePerSide;
    const xMin = left ? 8 : mid + 8;
    for (let i = start; i < start + count; i++) {
      this.sx[i] = xMin + Math.random() * (mid - 16);
      this.sy[i] = 8 + Math.random() * (height - 16);
      const angle = Math.random() * Math.PI * 2;
      this.svx[i] = Math.cos(angle);
      this.svy[i] = Math.sin(angle);
    }
  }

  #inPore(y) {
    for (let p = 0; p < this.poreYs.length; p += 2) {
      if (y >= this.poreYs[p] && y <= this.poreYs[p + 1]) return true;
    }
    return false;
  }

  step(dt) {
    if (dt > 0.05) dt = 0.05;

    const { width, height, waterCount, baseSpeed, soluteSpeedFactor,
      osmoticResistance, maxSolutePerSide } = this.config;
    const mid = width / 2;
    const tempScale = this.params.temperature.value / 5;
    const waterDist = baseSpeed * tempScale * dt;

    this.flowEma *= Math.exp(-0.5 * dt);

    // ── Water: box walls + semi-permeable membrane ──
    for (let i = 0; i < waterCount; i++) {
      const oldX = this.wx[i];
      let px = oldX + this.wvx[i] * waterDist;
      let py = this.wy[i] + this.wvy[i] * waterDist;

      // Membrane first (per-frame travel is small, so a same-frame
      // wall+membrane double event is negligible).
      if ((oldX - mid) * (px - mid) < 0) {
        const t = (mid - oldX) / (px - oldX);
        const yCross = this.wy[i] + (py - this.wy[i]) * t;
        const fromLeft = oldX < mid;
        const soluteOnOrigin = fromLeft
          ? this.params.soluteLeft.value
          : this.params.soluteRight.value;
        const passProb = 1 / (1 + osmoticResistance * soluteOnOrigin);
        if (this.#inPore(yCross) && Math.random() < passProb) {
          this.flowEma += fromLeft ? 1 : -1;
        } else {
          px = 2 * mid - px;
          this.wvx[i] = -this.wvx[i];
        }
      }

      if (px < 0) { px = -px; this.wvx[i] = -this.wvx[i]; }
      else if (px > width) { px = 2 * width - px; this.wvx[i] = -this.wvx[i]; }
      if (py < 0) { py = -py; this.wvy[i] = -this.wvy[i]; }
      else if (py > height) { py = 2 * height - py; this.wvy[i] = -this.wvy[i]; }

      this.wx[i] = Math.min(width, Math.max(0, px));
      this.wy[i] = Math.min(height, Math.max(0, py));
    }

    // ── Solute: confined to its own half; membrane acts as a solid wall ──
    const soluteDist = baseSpeed * soluteSpeedFactor * tempScale * dt;
    const leftCount = this.params.soluteLeft.value;
    const rightCount = this.params.soluteRight.value;
    this.#stepSoluteBlock(0, leftCount, 0, mid, height, soluteDist);
    this.#stepSoluteBlock(maxSolutePerSide, rightCount, mid, width, height, soluteDist);

    if (this.config.debug) this.#assertInvariants();
  }

  #stepSoluteBlock(start, count, xMin, xMax, height, dist) {
    for (let i = start; i < start + count; i++) {
      let px = this.sx[i] + this.svx[i] * dist;
      let py = this.sy[i] + this.svy[i] * dist;
      if (px < xMin) { px = 2 * xMin - px; this.svx[i] = -this.svx[i]; }
      else if (px > xMax) { px = 2 * xMax - px; this.svx[i] = -this.svx[i]; }
      if (py < 0) { py = -py; this.svy[i] = -this.svy[i]; }
      else if (py > height) { py = 2 * height - py; this.svy[i] = -this.svy[i]; }
      this.sx[i] = Math.min(xMax, Math.max(xMin, px));
      this.sy[i] = Math.min(height, Math.max(0, py));
    }
  }

  getReadouts() {
    const { width, waterCount } = this.config;
    const mid = width / 2;
    let left = 0;
    for (let i = 0; i < waterCount; i++) {
      if (this.wx[i] < mid) left++;
    }
    const leftPct = Math.round((left / waterCount) * 100);

    let flow = 'Balanced';
    if (this.flowEma > 1.2) flow = '→ Right';
    else if (this.flowEma < -1.2) flow = '← Left';

    return [
      { key: 'waterLeft', label: 'Water left', value: `${leftPct}%` },
      { key: 'waterRight', label: 'Water right', value: `${100 - leftPct}%` },
      { key: 'flow', label: 'Net water flow', value: flow },
    ];
  }

  getState() {
    return {
      width: this.config.width,
      height: this.config.height,
      poreYs: this.poreYs,
      water: { x: this.wx, y: this.wy, count: this.config.waterCount },
      solute: {
        x: this.sx,
        y: this.sy,
        blocks: [
          { start: 0, count: this.params.soluteLeft.value },
          { start: this.config.maxSolutePerSide, count: this.params.soluteRight.value },
        ],
      },
    };
  }

  #assertInvariants() {
    const { width, height, waterCount, maxSolutePerSide } = this.config;
    const mid = width / 2;
    console.assert(this.wx.length === waterCount, 'OsmosisModel: water count changed');
    for (let i = 0; i < waterCount; i++) {
      console.assert(
        this.wx[i] >= 0 && this.wx[i] <= width && this.wy[i] >= 0 && this.wy[i] <= height,
        `OsmosisModel: water ${i} escaped the box`,
      );
    }
    for (let i = 0; i < this.params.soluteLeft.value; i++) {
      console.assert(this.sx[i] <= mid, `OsmosisModel: left solute ${i} crossed the membrane`);
    }
    for (let i = maxSolutePerSide; i < maxSolutePerSide + this.params.soluteRight.value; i++) {
      console.assert(this.sx[i] >= mid, `OsmosisModel: right solute ${i} crossed the membrane`);
    }
  }
}

export default OsmosisModel;
