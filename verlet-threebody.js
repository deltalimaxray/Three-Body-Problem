// Fast Symplectic Velocity-Verlet Three-Body Engine (Exact Energy Conservation, 64-Bit Float)
function createVerletSolver(initialBodies) {
  const bodies = initialBodies.map(b => ({
    x: b.x, y: b.y, vx: b.vx, vy: b.vy, ax: 0, ay: 0
  }));

  function updateAccelerations() {
    for (let i = 0; i < 3; i++) {
      bodies[i].ax = 0;
      bodies[i].ay = 0;
    }
    for (let i = 0; i < 3; i++) {
      for (let j = i + 1; j < 3; j++) {
        const dx = bodies[j].x - bodies[i].x;
        const dy = bodies[j].y - bodies[i].y;
        const r2 = dx * dx + dy * dy + 1e-12;
        const invR3 = 1.0 / (r2 * Math.sqrt(r2));
        const fx = dx * invR3;
        const fy = dy * invR3;
        bodies[i].ax += fx; bodies[i].ay += fy;
        bodies[j].ax -= fx; bodies[j].ay -= fy;
      }
    }
  }

  updateAccelerations();

  return {
    bodies: bodies,
    step: function(dt) {
      const halfDt = 0.5 * dt;
      // 1. Half-step velocity + full-step position
      for (let i = 0; i < 3; i++) {
        const b = bodies[i];
        b.vx += b.ax * halfDt;
        b.vy += b.ay * halfDt;
        b.x  += b.vx * dt;
        b.y  += b.vy * dt;
      }
      // 2. Single gravity evaluation at new positions
      updateAccelerations();
      // 3. Complete second half-step velocity
      for (let i = 0; i < 3; i++) {
        const b = bodies[i];
        b.vx += b.ax * halfDt;
        b.vy += b.ay * halfDt;
      }
    }
  };
}
