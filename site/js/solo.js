'use strict';
// Le solo (itération 54) : au spectacle, les trois coups retentissent et la poursuite (le projecteur) s'allume sur la scène.
// On entre dans la lumière : la musique part, et la lumière se promène sur les planches. Il faut danser dedans assez longtemps
// (la jauge se vide doucement quand on en sort) avant que le rideau ne tombe. Dans la lumière, les ratures sont éblouies.
// Le solo réussi : « Bravo ! », la salle applaudit et lance une pluie de roses en papier, qui retombent sur les ratures.

const SOLO = { first: 12, again: 26, fail: 16, R: 125, need: [5, 6.5, 8], speed: [90, 112, 135], limit: 24, drain: 0.25, end: 2.6, startD: 300,
  glare: 26, roses: 24, roseArea: 560, roseR: 70, roseDmg: 90, roseBoss: 170, roseLie: 3 };
const ACTES = ['I', 'II', 'III'];
const soloActe = () => Math.min(ACTES.length - 1, G.solos || 0);

function startSolo() {
  const p = G.p, k = soloActe(), a = rnd(TAU);
  const x = clamp(p.x + Math.cos(a) * SOLO.startD, SCN.x0 + 160, SCN.x1 - 160), y = clamp(p.y + Math.sin(a) * SOLO.startD * 0.7, SCN.y0 + 140, SCN.y1 - 120);
  G.solo = { x, y, tx: x, ty: y, vx: 0, vy: 0, phase: 'attente', k, need: SOLO.need[k], speed: SOLO.speed[k], prog: 0, left: SOLO.limit, t: 0, end: 0, ok: false, inside: false, noteT: 0, glareT: 0 };
  AU.play('soloNew');
  if (!G.soloSeen) { G.soloSeen = true; caption('Toc, toc, toc ! Ton solo : entre dans la lumière, et danses-y jusqu’au bout.', 4, 'green'); }
  else caption('Acte ' + ACTES[k] + ' : la lumière s’allume, à toi de danser !', 2.8, 'green');
}
function soloNextWp(S) {   // la poursuite choisit où aller sur la scène
  for (let i = 0; i < 6; i++) {
    const a = rnd(TAU), r = rnd(220, 480), x = S.x + Math.cos(a) * r, y = S.y + Math.sin(a) * r * 0.75;
    if (x > SCN.x0 + 150 && x < SCN.x1 - 150 && y > SCN.y0 + 130 && y < SCN.y1 - 110) { S.tx = x; S.ty = y; return; }
  }
  S.tx = (SCN.x0 + SCN.x1) / 2 + rnd(-300, 300); S.ty = (SCN.y0 + SCN.y1) / 2 + rnd(-150, 150);
}
function stepSolo(dt) {
  stepRoses(dt);
  if (G.bravoT > 0) G.bravoT -= dt;
  if (!enScene()) return;
  if (!G.solo) { if (G.t >= G.nextSolo && G.state === 'play' && !G.boss) startSolo(); return; }
  const S = G.solo, p = G.p;
  S.t += dt;
  if (S.end) { S.end += dt; if (S.end >= SOLO.end) { G.solo = null; G.nextSolo = G.t + (S.ok ? SOLO.again : SOLO.fail); } return; }
  S.inside = (p.x - S.x) ** 2 + (p.y - S.y) ** 2 < SOLO.R ** 2;
  if (S.phase === 'attente') {
    if (G.state === 'play' && S.inside) { S.phase = 'danse'; AU.play('soloIn'); addText(S.x, S.y - SOLO.R - 30, 'Musique !', SC_INK, 30); soloNextWp(S); }
    return;
  }
  if (G.state !== 'play') return;
  // la poursuite se promène sur la scène
  const dx = S.tx - S.x, dy = S.ty - S.y, d = Math.hypot(dx, dy) || 1;
  if (d < 40) soloNextWp(S);
  S.vx = lerp(S.vx, dx / d * S.speed, Math.min(1, dt * 2.5)); S.vy = lerp(S.vy, dy / d * S.speed, Math.min(1, dt * 2.5));
  S.x = clamp(S.x + S.vx * dt, SCN.x0 + 120, SCN.x1 - 120); S.y = clamp(S.y + S.vy * dt, SCN.y0 + 110, SCN.y1 - 90);
  S.left -= dt;
  if (S.inside) {
    S.prog += dt;
    S.noteT -= dt;
    if (S.noteT <= 0) { S.noteT = 0.22; G.parts.push({ x: p.x + rnd(-14, 14), y: p.y - 20, vx: rnd(-30, 30), vy: -90, life: 0.8, max: 0.8, size: 5, color: pick(['#c9921b', '#e85a7a', '#5a8ad8']), drag: 1 }); }
    S.glareT -= dt;
    if (S.glareT <= 0) {   // la lumière éblouit les ratures qui y entrent
      S.glareT = 0.25;
      query(S.x, S.y, SOLO.R + 40, tmpA);
      for (const e of tmpA) {
        if (e.dead || e.ghost || (e.x - S.x) ** 2 + (e.y - S.y) ** 2 > SOLO.R ** 2) continue;
        hurtEnemy(e, SOLO.glare * 0.25 * G.S.dmg, 'burn');
        if (e.dead) G.soloKills = (G.soloKills || 0) + 1;
      }
    }
  } else S.prog = Math.max(0, S.prog - dt * SOLO.drain);
  if (S.prog >= S.need) { soloWin(S); return; }
  if (S.left <= 0) {   // trop tard : le rideau tombe
    S.end = 0.001; S.ok = false; AU.play('soloRate');
    addText(p.x, p.y - 60, 'Le rideau tombe…', C.red, 26); caption('Le rideau est tombé trop tôt : on répétera le solo tout à l’heure.', 2.8, 'pink');
  }
}
function soloWin(S) {
  const p = G.p;
  S.end = 0.001; S.ok = true; G.solos = (G.solos || 0) + 1;
  G.score += 600 * (S.k + 1); G.xp += 8 + 4 * S.k;
  while (G.xp >= G.xpNext) { G.xp -= G.xpNext; G.level++; G.xpNext = xpFor(G.level); G.pendingLv++; }
  if (p.hp < p.maxHp) { p.hp++; addText(p.x, p.y - 40, '+ un cœur', C.red, 26); }
  G.bravoT = 3.4; G.cam.shake = Math.max(G.cam.shake, 6);
  AU.play('soloBravo'); addText(p.x, p.y - 110, 'BRAVO !', SC_INK, 46);
  caption('Acte ' + ACTES[S.k] + ' : bravo ! La salle te lance des roses en papier… sur les ratures !', 3.4, 'green');
  for (let i = 0; i < SOLO.roses; i++) {   // les roses : lancées depuis la salle, elles retombent sur la scène autour de la goutte
    const a = rnd(TAU), r = rnd(60, SOLO.roseArea);
    G.roses.push({ sx: clamp(p.x + rnd(-500, 500), 80, WORLD.w - 80), sy: WORLD.h - 60, x: clamp(p.x + Math.cos(a) * r, 60, WORLD.w - 60), y: clamp(p.y + Math.sin(a) * r * 0.8, 60, WORLD.h - 60),
      t: -i * 0.045, dur: rnd(0.75, 1.05), landed: false, lie: 0, rot: rnd(TAU), c: i % 3 });
  }
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; G.items.push({ x: p.x, y: p.y, vx: Math.cos(a) * 220, vy: Math.sin(a) * 220, ch: pick(LETTER_POOL), value: 7, rare: true, need: false, t: rnd(TAU), pull: false, rot: rnd(-0.4, 0.4) }); }
  if (G.v && typeof voisinSay === 'function') voisinSay('scene');
}
function stepRoses(dt) {
  if (!G.roses || !G.roses.length) return;
  for (const R of G.roses) {
    R.t += dt;
    if (!R.landed && R.t >= R.dur) {
      R.landed = true;
      query(R.x, R.y, SOLO.roseR + 100, tmpA);
      for (const e of tmpA) {
        if (e.dead || e.ghost || (e.x - R.x) ** 2 + (e.y - R.y) ** 2 > (SOLO.roseR + e.r) ** 2) continue;
        hurtEnemy(e, (e.isBoss ? SOLO.roseBoss : SOLO.roseDmg) * G.S.dmg, 'solo');
        if (e.dead) { G.rosesKills = (G.rosesKills || 0) + 1; if (G.rosesKills % 3 === 1) addText(e.x, e.y - 24, pick(['quel tonnerre d’applaudissements !', 'une fleur pour toi !', 'bis ! bis !']), SC_INK, 18); }
      }
      for (let i = 0; i < 5; i++) { const a = rnd(TAU), s = rnd(40, 140); G.parts.push({ x: R.x, y: R.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 30, life: 0.6, max: 0.6, size: rnd(3, 5), color: ROSE_COLS[R.c], drag: 3 }); }
      AU.play('roseTombe');
    }
    if (R.landed) R.lie += dt;
  }
  G.roses = G.roses.filter(R => !R.landed || R.lie < SOLO.roseLie);
}
const ROSE_COLS = ['#e8486a', '#f48aa8', '#f6c84a'];

/* ----- le pilote : la lumière, et on y reste (en visant un peu devant elle) ----- */
function soloTarget() {
  const S = G.solo;
  if (!S || S.end || !enScene()) return null;
  return { x: S.x + S.vx * 0.3, y: S.y + S.vy * 0.3, solo: true, step: true };
}
function soloGoing() {
  const X = soloTarget();
  if (!X) return false;
  return G.solo.phase === 'danse' || Math.hypot(X.x - G.p.x, X.y - G.p.y) < 600;
}

/* ----- dessin ----- */
function drawSolo() {   // sous les ratures : le faisceau du projecteur et la flaque de lumière
  const S = G.solo;
  if (!S || !enScene()) return;
  const a = (S.end ? clamp(1 - S.end / SOLO.end, 0, 1) : 1) * ease(clamp(S.t / 0.5, 0, 1));
  if (a <= 0) return;
  const sx = WORLD.w / 2 + (S.x - WORLD.w / 2) * 0.35, sy = 40, ang = Math.atan2(S.y - sy, S.x - sx), px = Math.cos(ang + Math.PI / 2), py = Math.sin(ang + Math.PI / 2);
  ctx.save();
  ctx.globalAlpha = a * 0.12; ctx.fillStyle = '#fff2b0';   // le faisceau
  ctx.beginPath(); ctx.moveTo(sx - px * 16, sy - py * 16); ctx.lineTo(sx + px * 16, sy + py * 16); ctx.lineTo(S.x + px * SOLO.R, S.y + py * SOLO.R); ctx.lineTo(S.x - px * SOLO.R, S.y - py * SOLO.R); ctx.closePath(); ctx.fill();
  const g = ctx.createRadialGradient(S.x, S.y, 10, S.x, S.y, SOLO.R);
  g.addColorStop(0, 'rgba(255,246,200,0.9)'); g.addColorStop(0.7, 'rgba(255,236,160,0.55)'); g.addColorStop(1, 'rgba(255,230,140,0)');
  ctx.globalAlpha = a * (S.phase === 'attente' ? 0.7 + 0.3 * Math.sin(G.time * 5) : 1); ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(S.x, S.y, SOLO.R, 0, TAU); ctx.fill();
  ctx.globalAlpha = a * 0.75; ctx.strokeStyle = C.gold; ctx.lineWidth = 3; ctx.setLineDash([12, 10]); ctx.lineDashOffset = -G.time * 30;
  ctx.beginPath(); ctx.arc(S.x, S.y, SOLO.R, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  if (S.phase === 'danse' && !S.end) {   // la jauge du solo, en arc doré autour de la lumière
    ctx.globalAlpha = a; ctx.strokeStyle = S.inside ? C.gold : C.red; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(S.x, S.y, SOLO.R + 14, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(S.prog / S.need, 0, 1)); ctx.stroke();
  }
  ctx.globalAlpha = a; ctx.fillStyle = C.graphite;   // le projecteur, accroché en haut de la scène
  ctx.save(); ctx.translate(sx, sy); ctx.rotate(ang); ctx.beginPath(); roundRect(-26, -16, 44, 32, 6); ctx.fill(); ctx.fillStyle = '#fff2b0'; ctx.beginPath(); ctx.arc(18, 0, 13, 0, TAU); ctx.fill(); ctx.restore();
  ctx.restore();
  if (S.phase === 'attente' && !S.end) txt('ENTRE DANS LA LUMIÈRE !', S.x, S.y - SOLO.R - 34, 24, { color: SC_INK, alpha: a });
}
function drawRosePapier(x, y, rot, c, s) {   // une rose en papier : une spirale de pétales et une tige
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineCap = 'round';
  ctx.strokeStyle = '#4a8a3a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(0, 30); ctx.moveTo(0, 18); ctx.quadraticCurveTo(8, 14, 12, 18); ctx.stroke();
  ctx.fillStyle = ROSE_COLS[c]; ctx.strokeStyle = 'rgba(120,30,50,0.6)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(0, 0, 10, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.beginPath(); for (let i = 0; i < 14; i++) { const a = i * 0.9, r = 1 + i * 0.6; if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.stroke();
  ctx.restore();
}
function drawRoses() {   // les roses en l'air (en cloche depuis la salle), puis posées sur les planches
  if (!G.roses || !G.roses.length) return;
  for (const R of G.roses) {
    if (R.t < 0) continue;
    if (R.landed) { ctx.save(); ctx.globalAlpha = clamp(1 - (R.lie - SOLO.roseLie + 0.8) / 0.8, 0, 1); drawRosePapier(R.x, R.y, R.rot + 1.4, R.c, 1.1); ctx.restore(); continue; }
    const k = clamp(R.t / R.dur, 0, 1), x = lerp(R.sx, R.x, k), y = lerp(R.sy, R.y, k) - Math.sin(k * Math.PI) * 320;
    if (k > 0.6) { ctx.save(); ctx.globalAlpha = 0.3; ctx.strokeStyle = C.red; ctx.setLineDash([6, 6]); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(R.x, R.y, SOLO.roseR * (1.4 - k * 0.4), 0, TAU); ctx.stroke(); ctx.restore(); }
    drawRosePapier(x, y, R.rot + G.time * 8, R.c, 1.2);
  }
}
function drawEtoileSpectacle(x, y, s) {   // une étoile dorée en papier, collée pour chaque solo applaudi
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#f6c83a'; ctx.strokeStyle = '#a8762a'; ctx.lineWidth = 2; ctx.lineJoin = 'round';
  ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 8 : 19; if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}
function drawSoloHUD() {   // en haut à gauche : l'acte, la jauge du solo et le temps avant le rideau
  if (!enScene() || G.state !== 'play') return;
  const s = U, x = SAFE.l + 22 * s, y = SAFE.t + 92 * s;
  for (let i = 0; i < (G.solos || 0) && i < 8; i++) drawEtoileSpectacle(x + 18 * s + i * 40 * s, y + (G.solo ? 106 : 18) * s, s * 0.85);
  const S = G.solo;
  if (!S) return;
  txt(S.end ? (S.ok ? 'Bravo !' : 'Rideau…') : 'Le solo · acte ' + ACTES[S.k], x, y, 22 * s, { align: 'left', color: SC_INK, hl: S.end && S.ok ? C.hl : undefined });
  const bw = 180 * s, bh = 14 * s, by = y + 28 * s, k = clamp(S.prog / S.need, 0, 1);
  ctx.save(); ctx.strokeStyle = C.pencil; ctx.lineWidth = 2 * s; ctx.beginPath(); roundRect(x, by, bw, bh, 6 * s); ctx.stroke();
  ctx.fillStyle = S.inside || S.end ? 'rgba(201,146,27,0.75)' : 'rgba(200,66,74,0.6)'; ctx.beginPath(); roundRect(x + 2 * s, by + 2 * s, Math.max(0, (bw - 4 * s) * (S.end && S.ok ? 1 : k)), bh - 4 * s, 4 * s); ctx.fill(); ctx.restore();
  const left = Math.max(0, S.left);
  const msg = S.end ? (S.ok ? 'une pluie de roses sur les ratures !' : 'on répétera tout à l’heure')
    : S.phase === 'attente' ? 'entre dans la lumière pour commencer'
    : !S.inside ? 'reviens dans la lumière ! · ' + left.toFixed(1).replace('.', ',') + ' s' : 'danse dans la lumière · ' + left.toFixed(1).replace('.', ',') + ' s';
  txt(msg, x, y + 64 * s, 17 * s, { align: 'left', color: !S.end && S.phase === 'danse' && (!S.inside || left < 5) ? C.red : C.pencil, weight: 400 });
}
function drawSoloArrow() {
  if (G.state !== 'play' || !enScene() || !G.solo || G.solo.end) return;
  edgeArrow(G.solo.x, G.solo.y);
}

/* ----- les sons du solo ----- */
Object.assign(AU.extra, {
  soloNew() { for (let i = 0; i < 3; i++) { this.noise(0.1, { f: 240, q: 0.8, vol: 0.16, type: 'lowpass', when: i * 0.5 }); this.tone(82.41, 0.15, { vol: 0.12, when: i * 0.5 }); } },   // les trois coups
  soloIn() { [587.33, 739.99, 880, 1174.66].forEach((f, i) => this.tone(f, 0.3, { type: 'sine', vol: 0.05, when: i * 0.07 })); },
  soloBravo() {   // des applaudissements, et un accord joyeux
    for (let i = 0; i < 40; i++) this.noise(0.03, { f: 1800 + Math.random() * 1600, q: 1.2, vol: 0.05 + Math.random() * 0.04, when: Math.random() * 2.2 });
    [587.33, 739.99, 880, 1174.66].forEach((f, i) => this.tone(f, 0.6, { type: 'triangle', vol: 0.06, when: i * 0.08 }));
  },
  soloRate() { [440, 392, 329.63, 293.66].forEach((f, i) => this.tone(f, 0.25, { type: 'triangle', vol: 0.05, when: i * 0.16 })); },
  roseTombe() { if (this.throttle('roseTombe', 70)) this.tone(900 + Math.random() * 600, 0.08, { type: 'sine', vol: 0.025, slide: 0.7 }); }
});
