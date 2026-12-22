// Universal 3-Body Newtonian RK4 Base Engine (Equal Masses m1 = m2 = m3 = 1, G = 1)
function computeAccelerations(bodies) {
  const acc = [
    { ax: 0, ay: 0 },
    { ax: 0, ay: 0 },
    { ax: 0, ay: 0 }
  ];
  for (let i = 0; i < 3; i++) {
    for (let j = i + 1; j < 3; j++) {
      const dx = bodies[j].x - bodies[i].x;
      const dy = bodies[j].y - bodies[i].y;
      const r2 = dx * dx + dy * dy + 1e-12;
      const invR3 = 1.0 / (r2 * Math.sqrt(r2));
      const fx = dx * invR3;
      const fy = dy * invR3;
      acc[i].ax += fx; acc[i].ay += fy;
      acc[j].ax -= fx; acc[j].ay -= fy;
    }
  }
  return acc;
}

function stepRK4(bodies, dt) {
  const p0 = bodies.map(b => ({ x: b.x, y: b.y }));
  const v0 = bodies.map(b => ({ vx: b.vx, vy: b.vy }));
  const a0 = computeAccelerations(p0);

  const p1 = p0.map((p, i) => ({ x: p.x + v0[i].vx * dt * 0.5, y: p.y + v0[i].vy * dt * 0.5 }));
  const v1 = v0.map((v, i) => ({ vx: v.vx + a0[i].ax * dt * 0.5, vy: v.vy + a0[i].ay * dt * 0.5 }));
  const a1 = computeAccelerations(p1);

  const p2 = p0.map((p, i) => ({ x: p.x + v1[i].vx * dt * 0.5, y: p.y + v1[i].vy * dt * 0.5 }));
  const v2 = v0.map((v, i) => ({ vx: v.vx + a1[i].ax * dt * 0.5, vy: v.vy + a1[i].ay * dt * 0.5 }));
  const a2 = computeAccelerations(p2);

  const p3 = p0.map((p, i) => ({ x: p.x + v2[i].vx * dt, y: p.y + v2[i].vy * dt }));
  const v3 = v0.map((v, i) => ({ vx: v.vx + a2[i].ax * dt, vy: v.vy + a2[i].ay * dt }));
  const a3 = computeAccelerations(p3);

  for (let i = 0; i < 3; i++) {
    bodies[i].x  += (dt / 6) * (v0[i].vx + 2 * v1[i].vx + 2 * v2[i].vx + v3[i].vx);
    bodies[i].y  += (dt / 6) * (v0[i].vy + 2 * v1[i].vy + 2 * v2[i].vy + v3[i].vy);
    bodies[i].vx += (dt / 6) * (a0[i].ax + 2 * a1[i].ax + 2 * a2[i].ax + a3[i].ax);
    bodies[i].vy += (dt / 6) * (a0[i].ay + 2 * a1[i].ay + 2 * a2[i].ay + a3[i].ay);
  }
}
