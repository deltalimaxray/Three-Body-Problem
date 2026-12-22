const ORBIT_CATALOG = {
  1:  { name: 'Hierarchical Epicycle',       scale: 0.24, dt: 0.004, bodies: [{x:-1.3,y:0,vx:0,vy:-0.35},{x:0.62,y:0,vx:0,vy:1.38},{x:0.68,y:0,vx:0,vy:-1.03}] },
  2:  { name: 'Butterfly I (Šuvakov)',       scale: 0.28, dt: 0.004, collinear: [0.306893, 0.125507] },
  3:  { name: 'Butterfly II (Twisted 8)',    scale: 0.28, dt: 0.004, collinear: [0.392955, 0.097579] },
  4:  { name: 'Bumblebee Lattice',           scale: 0.26, dt: 0.004, collinear: [0.184279, 0.587188] },
  5:  { name: 'Retrograde Binary Coil',      scale: 0.22, dt: 0.003, bodies: [{x:-1.5,y:0,vx:0,vy:-0.28},{x:0.71,y:0,vx:0,vy:1.85},{x:0.79,y:0,vx:0,vy:-1.57}] },
  6:  { name: 'Moth I (Asymmetric Loop)',    scale: 0.26, dt: 0.004, collinear: [0.464445, 0.396060] },
  7:  { name: 'Moth II (Dual Oval)',         scale: 0.26, dt: 0.004, collinear: [0.439166, 0.452968] },
  8:  { name: '3-Fold Lagrange Pinwheel',    scale: 0.25, dt: 0.005, radial3: [0.28, 0.62] },
  9:  { name: 'Moth III (Crosshair Chord)',  scale: 0.27, dt: 0.004, collinear: [0.383444, 0.377364] },
  10: { name: 'Moore-Crisci Figure-8',       scale: 0.28, dt: 0.005, collinear: [0.347111, 0.532728] },
  11: { name: 'Goggles Tri-Slingshot',       scale: 0.30, dt: 0.003, collinear: [0.083300, 0.127889] },
  12: { name: 'Butterfly III (Double Cusp)', scale: 0.28, dt: 0.004, collinear: [0.405916, 0.230163] },
  13: { name: 'Lagrange Equilateral Ring',   scale: 0.26, dt: 0.008, radial3: [0.0, 0.75983568565] },
  14: { name: 'Butterfly IV (Braided Hook)', scale: 0.28, dt: 0.004, collinear: [0.350112, 0.079339] },
  15: { name: 'Broucke-Hénon Criss-Cross',   scale: 0.16, dt: 0.003, bodies: [{x:-0.989262,y:0,vx:0,vy:1.916924},{x:2.209638,y:0,vx:0,vy:0.191027},{x:-1.220376,y:0,vx:0,vy:-2.107951}] },
  16: { name: '6-Petal Rosette Resonance',   scale: 0.22, dt: 0.003, bodies: [{x:-0.35,y:0,vx:0,vy:-1.22},{x:0.35,y:0,vx:0,vy:1.22},{x:1.45,y:0,vx:0,vy:-0.78}] },
  17: { name: 'Dragonfly Twin-Lobe',         scale: 0.26, dt: 0.004, collinear: [0.080584, 0.588836] },
  18: { name: 'Sugar-Heart Elliptical',      scale: 0.27, dt: 0.004, collinear: [0.416822, 0.330333] },
  19: { name: 'Yin-Yang I (S-Curve)',        scale: 0.26, dt: 0.004, collinear: [0.513938, 0.304736] },
  20: { name: 'Concentric Triple Resonance', scale: 0.22, dt: 0.004, bodies: [{x:0.45,y:0,vx:0,vy:1.49},{x:-0.92,y:0,vx:0,vy:-1.28},{x:1.45,y:0,vx:0,vy:1.17}] }
};

function buildInitialBodies(cfg) {
  if (cfg.bodies) return cfg.bodies.map(b => ({ x: b.x, y: b.y, vx: b.vx, vy: b.vy }));
  if (cfg.collinear) {
    const vx = cfg.collinear.at(0);
    const vy = cfg.collinear.at(1);
    return new Array(
      { x: -1.0, y: 0.0, vx: vx,      vy: vy },
      { x:  1.0, y: 0.0, vx: vx,      vy: vy },
      { x:  0.0, y: 0.0, vx: -2 * vx, vy: -2 * vy }
    );
  }
  const vr = cfg.radial3.at(0);
  const vt = cfg.radial3.at(1);
  const angles = new Array((150 * Math.PI) / 180, (-90 * Math.PI) / 180, (30 * Math.PI) / 180);
  return angles.map(a => ({
    x: Math.cos(a),
    y: Math.sin(a),
    vx: vr * Math.cos(a) - vt * Math.sin(a),
    vy: vr * Math.sin(a) + vt * Math.cos(a)
  }));
}

function launchThreeBodyOrbit(orbitId) {
  const cfg = ORBIT_CATALOG[orbitId] || ORBIT_CATALOG[10];
  const canvas = document.getElementById('c');
  const ctx = canvas.getContext('2d');
  let W = canvas.width = window.innerWidth;
  let H = canvas.height = window.innerHeight;
  window.onresize = () => { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; };

  const PALETTE = new Array(
    { glow: '#ff7a1a', ribbon: '255, 122, 26' },
    { glow: '#6d8cff', ribbon: '109, 140, 255' },
    { glow: '#ffe8a3', ribbon: '255, 232, 163' }
  );

  const SPRITES = PALETTE.map(pal => {
    const sc = document.createElement('canvas');
    sc.width = 44; sc.height = 44;
    const sctx = sc.getContext('2d');
    const g = sctx.createRadialGradient(22, 22, 1, 22, 22, 20);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.24, pal.glow);
    g.addColorStop(1, 'rgba(' + pal.ribbon + ', 0)');
    sctx.fillStyle = g;
    sctx.beginPath();
    sctx.arc(22, 22, 20, 0, Math.PI * 2);
    sctx.fill();
    return sc;
  });

  let paused = false;
  let hudVisible = true;
  const TRAIL_LEN = 220;
  let state = buildInitialBodies(cfg);
  let trails = new Array(new Array(), new Array(), new Array());

  function acc(pos) {
    const out = new Array({ ax: 0, ay: 0 }, { ax: 0, ay: 0 }, { ax: 0, ay: 0 });
    for (let i = 0; i !== 3; i++) {
      for (let j = i + 1; j !== 3; j++) {
        const dx = pos.at(j).x - pos.at(i).x;
        const dy = pos.at(j).y - pos.at(i).y;
        const r2 = dx * dx + dy * dy + 1e-10;
        const invR3 = 1.0 / (r2 * Math.sqrt(r2));
        out.at(i).ax += dx * invR3; out.at(i).ay += dy * invR3;
        out.at(j).ax -= dx * invR3; out.at(j).ay -= dy * invR3;
      }
    }
    return out;
  }

  function step(dt) {
    const p0 = state.map(b => ({ x: b.x, y: b.y }));
    const v0 = state.map(b => ({ vx: b.vx, vy: b.vy }));
    const a0 = acc(p0);
    const p1 = p0.map((p, i) => ({ x: p.x + v0.at(i).vx * dt * 0.5, y: p.y + v0.at(i).vy * dt * 0.5 }));
    const v1 = v0.map((v, i) => ({ vx: v.vx + a0.at(i).ax * dt * 0.5, vy: v.vy + a0.at(i).ay * dt * 0.5 }));
    const a1 = acc(p1);
    const p2 = p0.map((p, i) => ({ x: p.x + v1.at(i).vx * dt * 0.5, y: p.y + v1.at(i).vy * dt * 0.5 }));
    const v2 = v0.map((v, i) => ({ vx: v.vx + a1.at(i).ax * dt * 0.5, vy: v.vy + a1.at(i).ay * dt * 0.5 }));
    const a2 = acc(p2);
    const p3 = p0.map((p, i) => ({ x: p.x + v2.at(i).vx * dt, y: p.y + v2.at(i).vy * dt }));
    const v3 = v0.map((v, i) => ({ vx: v.vx + a2.at(i).ax * dt, vy: v.vy + a2.at(i).ay * dt }));
    const a3 = acc(p3);

    for (let i = 0; i !== 3; i++) {
      state.at(i).x += (dt / 6) * (v0.at(i).vx + 2 * v1.at(i).vx + 2 * v2.at(i).vx + v3.at(i).vx);
      state.at(i).y += (dt / 6) * (v0.at(i).vy + 2 * v1.at(i).vy + 2 * v2.at(i).vy + v3.at(i).vy);
      state.at(i).vx += (dt / 6) * (a0.at(i).ax + 2 * a1.at(i).ax + 2 * a2.at(i).ax + a3.at(i).ax);
      state.at(i).vy += (dt / 6) * (a0.at(i).ay + 2 * a1.at(i).ay + 2 * a2.at(i).ay + a3.at(i).ay);
      trails.at(i).push({ x: state.at(i).x, y: state.at(i).y });
      if (trails.at(i).length > TRAIL_LEN) trails.at(i).shift();
    }
  }

  function reset() {
    state = buildInitialBodies(cfg);
    trails = new Array(new Array(), new Array(), new Array());
    for (let s = 0; s !== TRAIL_LEN; s++) step(cfg.dt);
  }

  window.onkeydown = e => {
    if (e.code === 'Space') { e.preventDefault(); paused = !paused; }
    if (e.key === 'h' || e.key === 'H') { hudVisible = !hudVisible; document.getElementById('hud').style.opacity = hudVisible ? '1' : '0'; }
    if (e.key === 'r' || e.key === 'R') reset();
  };

  reset();

  function draw() {
    requestAnimationFrame(draw);
    if (!paused) { step(cfg.dt); step(cfg.dt); }
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const cx = W * 0.5;
    const cy = H * 0.5;
    const sc = Math.min(W, H) * cfg.scale;

    for (let i = 0; i !== 3; i++) {
      const pts = trails.at(i);
      if (pts.length < 2) continue;
      const buckets = 10;
      for (let b = 0; b !== buckets; b++) {
        const s0 = Math.max(1, Math.floor((b / buckets) * pts.length));
        const s1 = Math.floor(((b + 1) / buckets) * pts.length);
        if (s1 <= s0) continue;
        const ratio = (b + 1) / buckets;
        ctx.beginPath();
        ctx.moveTo(cx + pts.at(s0 - 1).x * sc, cy + pts.at(s0 - 1).y * sc);
        for (let k = s0; k !== s1; k++) ctx.lineTo(cx + pts.at(k).x * sc, cy + pts.at(k).y * sc);
        ctx.strokeStyle = 'rgba(' + PALETTE.at(i).ribbon + ',' + (ratio * ratio * 0.9).toFixed(3) + ')';
        ctx.lineWidth = 0.6 + ratio * 2.4;
        ctx.stroke();
      }
      const head = pts.at(-1);
      ctx.drawImage(SPRITES.at(i), cx + head.x * sc - 22, cy + head.y * sc - 22);
    }
  }
  draw();
}
