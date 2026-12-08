'use strict';
// Les moutons à rentrer (itération 44) : à la classe verte, des moutons se sont échappés dans le pré. Ils ont peur de la
// goutte et s'écartent quand elle approche : il faut les pousser, par-derrière, jusqu'à l'enclos, et les faire passer
// par la barrière. Tous rentrés : « Bêêê ! », une onde de laine qui emmitoufle les ratures alentour (elles traînent).
// C'est la première mécanique où l'on déplace quelque chose sans le toucher : on le pousse en lui faisant peur.

const TROUP = { first: 12, again: 22, n0: 4, nMax: 6, penR: 150, gap: 0.62, sheepR: 20, fleeR: 210, fleeMin: 60, fleeMax: 205,
  graze: 18, wall: 140, sep: 48, end: 3, waveR: 600, waveT: 0.85, laine: 4, laineSlow: 0.45, push: 78 };
const angDiff = (a, b) => { let d = a - b; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return d; };

function startTroupeau(prog) {
  const p = G.p, R = TROUP.penR, n = Math.min(TROUP.nMax, TROUP.n0 + (G.troupeaux || 0));
  let cx = 0, cy = 0;
  for (let i = 0; i < 40; i++) {
    const a = rnd(TAU), d = rnd(520, 700);
    cx = p.x + Math.cos(a) * d; cy = p.y + Math.sin(a) * d;
    if (cx > 330 && cx < WORLD.w - 330 && cy > 330 && cy < WORLD.h - 330) break;
  }
  cx = clamp(cx, 330, WORLD.w - 330); cy = clamp(cy, 330, WORLD.h - 330);
  const T = { cx, cy, g: Math.atan2(p.y - cy, p.x - cx), sheep: [], t: 0, end: 0, n };
  for (let i = 0; i < n; i++) {
    const s = { x: 0, y: 0, vx: 0, vy: 0, in: false, face: 1, wob: rnd(TAU), gx: 0, gy: 0, gt: rnd(1, 3), flee: false, step: 0 };
    if (i < (prog | 0)) { const a = rnd(TAU), d = rnd(0, R - 50); s.x = cx + Math.cos(a) * d; s.y = cy + Math.sin(a) * d; s.in = true; }
    else for (let k = 0; k < 40; k++) {
      const a = rnd(TAU), d = rnd(300, 720);
      s.x = clamp(p.x + Math.cos(a) * d, 120, WORLD.w - 120); s.y = clamp(p.y + Math.sin(a) * d, 120, WORLD.h - 120);
      if (Math.hypot(s.x - cx, s.y - cy) > R + 170 && T.sheep.every(o => Math.hypot(o.x - s.x, o.y - s.y) > 80)) break;
    }
    s.gx = s.x; s.gy = s.y; T.sheep.push(s);
  }
  G.troup = T;
  AU.play('troupNew');
  if (!G.troupSeen) { G.troupSeen = true; caption('Les moutons se sont échappés ! Pousse-les par-derrière jusqu’à l’enclos : ils ont peur de toi.', 4.2, 'green'); }
  else caption('Encore des moutons dans le pré : ' + n + ' à rentrer !', 2.8, 'green');
}
const troupIn = T => T.sheep.filter(s => s.in).length;
function stepTroupeau(dt) {
  if (!enFerme()) return;
  if (!G.troup) { if (G.t >= G.nextTroup && G.state === 'play') startTroupeau(0); return; }
  const T = G.troup, p = G.p, R = TROUP.penR, SR = TROUP.sheepR;
  T.t += dt;
  if (T.end) { T.end += dt; if (T.end >= TROUP.end) { G.troup = null; G.nextTroup = G.t + TROUP.again; } }
  let hx = 0, hy = 0, ho = 0;
  for (const s of T.sheep) if (!s.in) { hx += s.x; hy += s.y; ho++; }
  if (ho) { hx /= ho; hy /= ho; }
  for (const s of T.sheep) {
    let tx = 0, ty = 0;
    s.gt -= dt;
    if (s.in) {   // dans l'enclos : il broute tranquillement
      if (s.gt <= 0) { const a = rnd(TAU), d = rnd(0, R - 50); s.gx = T.cx + Math.cos(a) * d; s.gy = T.cy + Math.sin(a) * d; s.gt = rnd(2, 4); }
      const gx = s.gx - s.x, gy = s.gy - s.y, gd = Math.hypot(gx, gy);
      if (gd > 8) { tx = gx / gd * 26; ty = gy / gd * 26; }
      s.flee = false;
    } else {
      const dpx = s.x - p.x, dpy = s.y - p.y, dp = Math.hypot(dpx, dpy) || 1;
      if (dp < TROUP.fleeR && G.state === 'play') {   // la goutte approche : il s'écarte, d'autant plus vite qu'elle est près
        const v = lerp(TROUP.fleeMin, TROUP.fleeMax, 1 - dp / TROUP.fleeR);
        tx = dpx / dp * v; ty = dpy / dp * v;
        if (!s.flee) { s.flee = true; AU.play('bee', 0); }
      } else {
        s.flee = false;
        if (s.gt <= 0) { s.gx = clamp(s.x + rnd(-90, 90), 80, WORLD.w - 80); s.gy = clamp(s.y + rnd(-90, 90), 80, WORLD.h - 80); s.gt = rnd(2, 4.5); }
        const gx = s.gx - s.x, gy = s.gy - s.y, gd = Math.hypot(gx, gy);
        if (gd > 8) { tx = gx / gd * TROUP.graze; ty = gy / gd * TROUP.graze; }
        const cx = hx - s.x, cy = hy - s.y, cd = Math.hypot(cx, cy);
        if (ho > 1 && cd > 170) { tx += cx / cd * 16; ty += cy / cd * 16; }   // il cherche le reste du troupeau
      }
      // il n'aime pas les bords de la page
      if (s.x < TROUP.wall) tx += (TROUP.wall - s.x) * 1.2; if (s.x > WORLD.w - TROUP.wall) tx -= (s.x - WORLD.w + TROUP.wall) * 1.2;
      if (s.y < TROUP.wall) ty += (TROUP.wall - s.y) * 1.2; if (s.y > WORLD.h - TROUP.wall) ty -= (s.y - WORLD.h + TROUP.wall) * 1.2;
    }
    for (const o of T.sheep) {   // les moutons ne se marchent pas dessus
      if (o === s) continue;
      const ox = s.x - o.x, oy = s.y - o.y, od = Math.hypot(ox, oy);
      if (od < TROUP.sep && od > 0.01) { tx += ox / od * 140 * (1 - od / TROUP.sep); ty += oy / od * 140 * (1 - od / TROUP.sep); }
    }
    const k = 1 - Math.exp(-dt * 5);
    s.vx = lerp(s.vx, tx, k); s.vy = lerp(s.vy, ty, k);
    s.x = clamp(s.x + s.vx * dt, 30, WORLD.w - 30); s.y = clamp(s.y + s.vy * dt, 30, WORLD.h - 30);
    if (Math.abs(s.vx) > 6) s.face = s.vx < 0 ? -1 : 1;
    s.step += Math.hypot(s.vx, s.vy) * dt * 0.08;
    // la clôture : on ne passe que par la barrière
    const rx = s.x - T.cx, ry = s.y - T.cy, rc = Math.hypot(rx, ry) || 1, ang = Math.atan2(ry, rx), open = !T.end && Math.abs(angDiff(ang, T.g)) <= TROUP.gap;
    if (!open && rc > R - SR && rc < R + SR) {
      const toR = rc < R ? R - SR : R + SR, nx = rx / rc, ny = ry / rc, vr = s.vx * nx + s.vy * ny;
      s.x = T.cx + nx * toR; s.y = T.cy + ny * toR;
      if ((rc < R && vr > 0) || (rc >= R && vr < 0)) { s.vx -= vr * nx; s.vy -= vr * ny; }
    }
    if (s.in && rc > R - SR) { s.x = T.cx + rx / rc * (R - SR); s.y = T.cy + ry / rc * (R - SR); }
    if (!s.in && !T.end && rc < R - SR - 6) {   // il est rentré !
      s.in = true; s.gt = 0; G.score += 100;
      AU.play('troupIn', troupIn(T)); addText(s.x, s.y - 36, pick(['bêê !', 'rentré !', 'bêêê…']), FERME_INK, 24);
      if (T.sheep.every(o => o.in)) troupWin(T);
    }
  }
}
function troupWin(T) {
  const p = G.p, n = T.sheep.length;
  T.end = 0.001; G.troupeaux = (G.troupeaux || 0) + 1;
  G.score += 200 * n; G.xp += 6 + 2 * n;
  while (G.xp >= G.xpNext) { G.xp -= G.xpNext; G.level++; G.xpNext = xpFor(G.level); G.pendingLv++; }
  if (p.hp < p.maxHp) { p.hp++; addText(p.x, p.y - 40, '+ un cœur', C.red, 26); }
  AU.play('troupWin'); G.cam.shake = Math.max(G.cam.shake, 6);
  addText(T.cx, T.cy - TROUP.penR - 60, 'Bêêêê !', FERME_INK, 48);
  caption('Tous à l’enclos ! Une onde de laine emmitoufle les ratures : elles traînent la patte.', 3.2, 'green');
  G.laineWave = { x: T.cx, y: T.cy, t: 0, n: (G.laineWave ? G.laineWave.n : 0) + 1, sheep: n };
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; G.items.push({ x: T.cx, y: T.cy, vx: Math.cos(a) * 220, vy: Math.sin(a) * 220, ch: pick(LETTER_POOL), value: 7, rare: true, need: false, t: rnd(TAU), pull: false, rot: rnd(-0.4, 0.4) }); }
  if (G.v && typeof voisinSay === 'function') voisinSay('ferme');
}
function stepTroupFx(dt) {
  const W2 = G.laineWave;
  if (!W2) return;
  W2.t += dt;
  const R = TROUP.waveR * ease(Math.min(1, W2.t / TROUP.waveT));
  if (W2.t <= TROUP.waveT) {
    query(W2.x, W2.y, R + 60, tmpA);
    for (const e of tmpA) {
      if (e.dead || e.ghost || e.laineWave === W2.n || (e.x - W2.x) ** 2 + (e.y - W2.y) ** 2 > (R + e.r) ** 2) continue;
      e.laineWave = W2.n;
      hurtEnemy(e, (e.isBoss ? 95 : 24 + 4 * W2.sheep) * G.S.dmg, 'laine');
      if (e.dead) { G.laineKills = (G.laineKills || 0) + 1; continue; }
      if (!e.isBoss) { e.laine = G.t + TROUP.laine; const dx = e.x - W2.x, dy = e.y - W2.y, d = Math.hypot(dx, dy) || 1; e.vx += dx / d * 300; e.vy += dy / d * 300; G.laineees = (G.laineees || 0) + 1; }
    }
    for (const b of G.ebul) if ((b.x - W2.x) ** 2 + (b.y - W2.y) ** 2 < R * R) b.life = 0;
  }
  if (W2.t > TROUP.waveT + 0.5) G.laineWave = null;
}
const laineSlow = e => e.laine > G.t ? TROUP.laineSlow : 1;

/* ----- le pilote : il passe derrière le mouton, du côté opposé à la barrière, et le pousse ----- */
function troupGoal(T, s) {   // là où ce mouton doit aller : la barrière, ou le tour de l'enclos pour y arriver
  const R = TROUP.penR, ang = Math.atan2(s.y - T.cy, s.x - T.cx), da = angDiff(ang, T.g), rc = Math.hypot(s.x - T.cx, s.y - T.cy);
  if (Math.abs(da) > TROUP.gap + 0.12) { const na = ang - Math.sign(da) * Math.min(Math.abs(da) - TROUP.gap * 0.4, 0.8); return { x: T.cx + Math.cos(na) * (R + 120), y: T.cy + Math.sin(na) * (R + 120) }; }
  if (Math.abs(da) > TROUP.gap - 0.15 && rc > R + 30) return { x: T.cx + Math.cos(T.g) * (R + 50), y: T.cy + Math.sin(T.g) * (R + 50) };
  return { x: T.cx, y: T.cy };
}
function troupTarget() {
  const T = G.troup;
  if (!enFerme() || !T || T.end) return null;
  const p = G.p, ex = T.cx + Math.cos(T.g) * TROUP.penR, ey = T.cy + Math.sin(T.g) * TROUP.penR;
  let s = null, bd = 1e9;
  for (const o of T.sheep) { if (o.in) continue; const d = Math.hypot(o.x - p.x, o.y - p.y) + 0.6 * Math.hypot(o.x - ex, o.y - ey); if (d < bd) { bd = d; s = o; } }
  if (!s) return null;
  const g = troupGoal(T, s), gx = g.x - s.x, gy = g.y - s.y, gl = Math.hypot(gx, gy) || 1, dx = gx / gl, dy = gy / gl;
  const px = p.x - s.x, py = p.y - s.y;
  if (px * dx + py * dy > -30 && Math.hypot(px, py) < 420) {   // on est devant lui : on fait le tour sans le pousser du mauvais côté
    const side = px * -dy + py * dx >= 0 ? 1 : -1;
    return { x: clamp(s.x - dy * side * 170 - dx * 70, 20, WORLD.w - 20), y: clamp(s.y + dx * side * 170 - dy * 70, 20, WORLD.h - 20), troup: true, sheep: s };
  }
  return { x: clamp(s.x - dx * TROUP.push, 20, WORLD.w - 20), y: clamp(s.y - dy * TROUP.push, 20, WORLD.h - 20), troup: true, sheep: s };
}
function troupGoing() {   // tout près du point de poussée : on y va droit, sans détour
  const X = troupTarget();
  return !!X && Math.hypot(X.x - G.p.x, X.y - G.p.y) < 240;
}

/* ----- dessin ----- */
function drawMouton(x, y, face, step, grazing, fl, a = 1) {   // un mouton tout en laine, la tête noire, une clochette
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= a; ctx.scale(face, 1);
  ctx.fillStyle = 'rgba(46,46,51,0.13)'; ctx.beginPath(); ctx.ellipse(0, 22, 26, 6, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = C.graphite; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.beginPath();
  for (const [lx, ph] of [[-14, 0], [-6, Math.PI], [6, 0], [14, Math.PI]]) { const sw = Math.sin(step + ph) * 4; ctx.moveTo(lx, 8); ctx.lineTo(lx + sw, 21); }
  ctx.stroke();
  ctx.fillStyle = fl ? '#ffd0d0' : '#fbfaf4'; ctx.strokeStyle = '#9a9a9a'; ctx.lineWidth = 1.8;
  for (const [cx, cy, r] of [[-14, 0, 11], [-4, -7, 12], [8, -5, 11], [14, 3, 10], [0, 5, 13], [-12, 8, 9]]) { ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0, 0, 13, 0, TAU); ctx.fill();
  const hx = 22, hy = grazing ? 10 : -4;
  ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.ellipse(hx, hy, 8, 10, grazing ? 0.6 : 0.2, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(hx - 6, hy - 6, 6, 3, -0.6, 0, TAU); ctx.fill();   // l'oreille
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(hx + 3, hy - 2, 2.2, 0, TAU); ctx.fill();
  ctx.fillStyle = '#fbfaf4'; ctx.beginPath(); ctx.arc(hx - 2, hy - 10, 5, 0, TAU); ctx.fill();   // la houppette
  ctx.fillStyle = '#e8b84a'; ctx.strokeStyle = '#8a6010'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(12, 10, 4, 0, TAU); ctx.fill(); ctx.stroke();   // la clochette
  ctx.restore();
}
function drawTroupeau() {
  const T = G.troup;
  if (!T || !enFerme()) return;
  const R = TROUP.penR, out = T.end ? clamp((T.end - TROUP.end + 0.8) / 0.8, 0, 1) : 0, inK = ease(clamp(T.t / 0.6, 0, 1)), a = (1 - out) * inK;
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(140,200,100,0.35)'; ctx.beginPath(); ctx.arc(T.cx, T.cy, R, 0, TAU); ctx.fill();   // l'herbe de l'enclos
  // la clôture : des piquets et deux traverses, sauf à la barrière
  const g0 = T.g + TROUP.gap, span = TAU - 2 * TROUP.gap;
  ctx.strokeStyle = '#8a5a30'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (const rr of [R - 4, R + 4]) { ctx.beginPath(); ctx.arc(T.cx, T.cy, rr, g0, g0 + span); ctx.stroke(); }
  ctx.fillStyle = C.wood; ctx.strokeStyle = '#6a4224'; ctx.lineWidth = 2.5;
  const nP = 18;
  for (let i = 0; i <= nP; i++) { const an = g0 + span * i / nP, x = T.cx + Math.cos(an) * R, y = T.cy + Math.sin(an) * R; ctx.beginPath(); roundRect(x - 6, y - 16, 12, 26, 3); ctx.fill(); ctx.stroke(); }
  // la barrière : ouverte vers l'extérieur, fermée quand tout le monde est rentré
  const gx = T.cx + Math.cos(T.g + TROUP.gap) * R, gy = T.cy + Math.sin(T.g + TROUP.gap) * R;
  const closed = T.end ? Math.min(1, T.end / 0.5) : 0, swing = lerp(T.g + TROUP.gap + 0.2, T.g - Math.PI / 2, closed);
  const L = 2 * R * Math.sin(TROUP.gap);
  ctx.save(); ctx.translate(gx, gy); ctx.rotate(swing);
  ctx.strokeStyle = '#8a5a30'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(L, -6); ctx.moveTo(0, 6); ctx.lineTo(L, 6); ctx.moveTo(0, 6); ctx.lineTo(L, -6); ctx.stroke();
  ctx.restore();
  ctx.restore();
  if (!T.end) {   // « entrée » : une flèche dorée qui montre la barrière
    const ex = T.cx + Math.cos(T.g) * (R + 70), ey = T.cy + Math.sin(T.g) * (R + 70);
    ctx.save(); ctx.globalAlpha = a * (0.55 + 0.3 * Math.sin(G.time * 4)); ctx.strokeStyle = C.gold; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); ctx.lineCap = 'round';
    const ix = T.cx + Math.cos(T.g) * (R - 30), iy = T.cy + Math.sin(T.g) * (R - 30);
    ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ix, iy); ctx.stroke(); ctx.setLineDash([]);
    const c = -Math.cos(T.g), s = -Math.sin(T.g);
    ctx.beginPath(); ctx.moveTo(ix, iy); ctx.lineTo(ix - c * 18 - s * 12, iy - s * 18 + c * 12); ctx.moveTo(ix, iy); ctx.lineTo(ix - c * 18 + s * 12, iy - s * 18 - c * 12); ctx.stroke();
    ctx.restore();
    txt('entrée', T.cx + Math.cos(T.g) * (R + 104), T.cy + Math.sin(T.g) * (R + 104), 24, { color: C.gold, alpha: a });
  }
  txt('ENCLOS', T.cx, T.cy - R - 34, 26, { color: '#6a4224', alpha: a * 0.8 });
  for (const s of T.sheep) drawMouton(s.x, s.y + (s.in ? 0 : -Math.abs(Math.sin(s.step * 2)) * (s.flee ? 4 : 0)), s.face, s.step * 3, s.in && Math.sin(T.t + s.wob) > 0, false, 1 - out);
}
function drawTroupFx() {   // l'onde de laine, et les ratures emmitouflées
  const W2 = G.laineWave;
  if (W2) {
    const k = Math.min(1, W2.t / TROUP.waveT), R = TROUP.waveR * ease(k);
    ctx.save(); ctx.globalAlpha = Math.max(0, 1 - W2.t / (TROUP.waveT + 0.5)); ctx.fillStyle = '#fbfaf4'; ctx.strokeStyle = '#b8b8b0'; ctx.lineWidth = 2;
    const n = 40;
    for (let i = 0; i < n; i++) { const an = i / n * TAU + W2.t, r = 16 + 6 * Math.sin(i * 1.7); ctx.beginPath(); ctx.arc(W2.x + Math.cos(an) * R, W2.y + Math.sin(an) * R, r, 0, TAU); ctx.fill(); ctx.stroke(); }
    ctx.restore();
  }
  for (const e of G.enemies) {
    if (!(e.laine > G.t) || e.dead) continue;
    const a = clamp((e.laine - G.t) / 0.6, 0, 1);
    ctx.save(); ctx.globalAlpha = 0.85 * a; ctx.fillStyle = '#fbfaf4'; ctx.strokeStyle = '#b8b8b0'; ctx.lineWidth = 1.5;
    for (let i = 0; i < 7; i++) { const an = i / 7 * TAU + e.id; ctx.beginPath(); ctx.arc(e.x + Math.cos(an) * e.r * 0.85, e.y + Math.sin(an) * e.r * 0.85, Math.max(6, e.r * 0.42), 0, TAU); ctx.fill(); ctx.stroke(); }
    ctx.restore();
  }
}
// en haut à gauche : les moutons à rentrer
function drawTroupHUD() {
  if (!enFerme() || G.state !== 'play' || !G.troup) return;
  const T = G.troup, s = U, x = SAFE.l + 22 * s, y = SAFE.t + 92 * s, nIn = troupIn(T);
  txt(T.end ? 'Tous à l’enclos !' : 'Les moutons à rentrer', x, y, 22 * s, { align: 'left', color: FERME_INK, hl: T.end ? C.hl : undefined });
  T.sheep.forEach((sh, i) => {
    const cx = x + 22 * s + i * 40 * s, cy = y + 36 * s;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s * 0.7, s * 0.7);
    if (!sh.in) { ctx.globalAlpha = 0.35; }
    drawMouton(0, 0, 1, 0, false, false);
    ctx.restore();
  });
  txt(T.end ? 'bêêê ! la laine emmitoufle les ratures' : nIn + ' / ' + T.sheep.length + ' · pousse-les par-derrière, par la barrière', x, y + 72 * s, 17 * s, { align: 'left', color: C.pencil, weight: 400 });
}
function drawTroupArrow() {
  if (G.state !== 'play' || !enFerme() || !G.troup || G.troup.end) return;
  const T = G.troup, p = G.p;
  let s = null, bd = 1e9;
  for (const o of T.sheep) { if (o.in) continue; const d = Math.hypot(o.x - p.x, o.y - p.y); if (d < bd) { bd = d; s = o; } }
  if (s) edgeArrow(s.x, s.y);
}
