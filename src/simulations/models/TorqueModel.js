// TorqueModel — pure physics, zero React. Universal interface (see DiffusionModel).
//
// A lever pivoted at a point. A force F is applied at the end of a moment arm of
// length d. The turning effect (torque) is τ = F × d, and the lever ROTATES with
// an angular speed proportional to that torque — so more force OR a longer arm
// visibly makes it turn faster. This is the whole point: motion emerges from the
// values, live, every frame.

const DEFAULTS = {
  width: 600,
  height: 400,
  pivotX: 300,
  pivotY: 200,
  spinFactor: 0.02, // rad/sec per unit torque — tuned for a clear, calm spin
  debug: false,
};

export class TorqueModel {
  constructor(config = {}) {
    this.config = { ...DEFAULTS, ...config };

    this.params = {
      force: { value: 50, min: 1, max: 100, step: 1, label: 'Force (N)' },
      momentArm: { value: 2, min: 0.5, max: 3, step: 0.1, label: 'Moment arm (m)' },
    };

    this.angle = 0; // radians; beam orientation
    this.reset();
  }

  setParam(key, value) {
    const p = this.params[key];
    if (!p) return;
    p.value = Math.min(p.max, Math.max(p.min, value));
  }

  reset() {
    this.angle = 0;
  }

  step(dt) {
    if (dt > 0.05) dt = 0.05;
    const torque = this.params.force.value * this.params.momentArm.value;
    const omega = torque * this.config.spinFactor; // angular speed ∝ torque
    this.angle += omega * dt;
    // Keep the angle bounded so it never grows without limit.
    if (this.angle > Math.PI * 2) this.angle -= Math.PI * 2;

    if (this.config.debug) {
      console.assert(Number.isFinite(this.angle), 'TorqueModel: angle went non-finite');
    }
  }

  getReadouts() {
    const torque = this.params.force.value * this.params.momentArm.value;
    // ω in rad/s → revolutions per minute, for an intuitive "how fast it turns".
    const rpm = (torque * this.config.spinFactor) * (60 / (2 * Math.PI));
    return [
      { key: 'torque', label: 'Torque', value: `${torque.toFixed(1)} N·m` },
      { key: 'speed', label: 'Turn speed', value: `${rpm.toFixed(1)} rpm` },
    ];
  }

  getState() {
    // Beam length grows with the moment arm so a longer arm looks longer.
    const beamLen = 45 + this.params.momentArm.value * 55;
    return {
      width: this.config.width,
      height: this.config.height,
      pivotX: this.config.pivotX,
      pivotY: this.config.pivotY,
      angle: this.angle,
      beamLen,
      force: this.params.force.value,
    };
  }
}

export default TorqueModel;
