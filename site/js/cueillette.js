'use strict';
// La cueillette (itération 48) : au verger, un grand pommier attend qu'on le secoue. Touche son tronc : les pommes se
// détachent une à une, et leur ombre grandit sur l'herbe là où elles vont tomber. Mets-toi dessous pour les attraper !
// C'est la première mécanique où l'on rattrape ce qui tombe du ciel. Une pomme ratée se tale dans l'herbe (et les guêpes
// adorent ça) ; une pie peut voler une pomme du panier. Le panier plein : on en fait de la confiture, et les ratures y collent.

const CUEIL = { first: 12, again: 22, need0: 5, needMax: 8, gap: 0.85, gapMin: 0.6, fall: 1.35, catchR: 50, trunkR: 50, dmin: 110, dmax: 250,
  crownY: 250, talee: 14, wasp: 0.34, end: 3, confR: 430, confDur: 6, confSlow: 0.2, confBoss: 0.6, confTick: 0.5, confDmg: 6, botSpeed: 250 };

function startCueil(pris) {
  const p = G.p, need = Math.min(CUEIL.needMax, CUEIL.need0 + (G.cueillettes || 0));
  let x = 0, y = 0;
  for (let i = 0; i < 40; i++) {
    const a = rnd(TAU), d = rnd(460, 620);
    x = p.x + Math.cos(a) * d; y = p.y + Math.sin(a) * d;
    if (x > 380 && x < WORLD.w - 380 && y > 480 && y < WORLD.h - 320) break;
  }
  x = clamp(x, 380, WORLD.w - 380); y = clamp(y, 480, WORLD.h - 320);
  const n = clamp(pris | 0, 0, need - 1);
  G.cueil = { x, y, t: 0, phase: n > 0 ? 'chute' : 'secoue', need, pris: n, falls: [], next: 0.4, end: 0, shake: 0, tombees: 0 };
  AU.play('cueilNew');
  if (!G.cueilSeen) { G.cueilSeen = true; caption('Un pommier à secouer ! Touche son tronc : les pommes vont tomber.', 3.6, 'green'); }
  else caption('Un nouveau pommier : ' + need + ' pommes pour remplir le panier !', 2.6, 'green');
}
function cueilSecoue(C2) {
  C2.phase = 'chute'; C2.shake = 0.7; C2.next = 0.35;
  AU.play('secoue'); addText(C2.x, C2.y - CUEIL.crownY - 150, 'secoue, secoue !', VERG_INK, 26);
  if (!G.chuteSeen) { G.chuteSeen = true; caption('Les pommes tombent ! Mets-toi sous leur ombre pour les attraper.', 3.4, 'green'); }
}
function cueilSpot(C2) {   // là où la prochaine pomme va tomber : autour du tronc, sur l'herbe
  const a = rnd(TAU), d = rnd(CUEIL.dmin, CUEIL.dmax);
  return { x: clamp(C2.x + Math.cos(a) * d, 30, WORLD.w - 30), y: clamp(C2.y + 30 + Math.sin(a) * d * 0.62, 30, WORLD.h - 30) };
}
function stepCueil(dt) {
  stepConfiture(dt);
  for (const t of G.talees || []) t.t += dt;
  if (G.talees && G.talees.length) G.talees = G.talees.filter(t => t.t < CUEIL.talee);
  if (!enVerger()) return;
  if (!G.cueil) { if (G.t >= G.nextCueil && G.state === 'play') startCueil(0); return; }
  const C2 = G.cueil, p = G.p;
  C2.t += dt; C2.shake = Math.max(0, C2.shake - dt);
  if (C2.end) { C2.end += dt; if (C2.end >= CUEIL.end) { G.cueil = null; G.nextCueil = G.t + CUEIL.again; } return; }
  if (C2.phase === 'secoue') {
    if (G.state === 'play' && (p.x - C2.x) ** 2 + (p.y - C2.y) ** 2 < (CUEIL.trunkR + p.r) ** 2) cueilSecoue(C2);
    return;
  }
  C2.next -= dt;
  if (C2.next <= 0 && C2.falls.length < 3) {   // une pomme se détache
    const s = cueilSpot(C2);
    C2.falls.push({ x: s.x, y: s.y, t: 0, sx: C2.x + rnd(-120, 120), sy: C2.y - CUEIL.crownY + rnd(-60, 40) });
    C2.next = Math.max(CUEIL.gapMin, CUEIL.gap - 0.05 * C2.pris); C2.shake = Math.max(C2.shake, 0.2); C2.tombees++;
    AU.play('pommeTombe');
  }
  for (const f of C2.falls) {
    f.t += dt;
    if (f.t < CUEIL.fall) continue;
    f.done = true;
    if (G.state === 'play' && (p.x - f.x) ** 2 + (p.y - f.y) ** 2 < (CUEIL.catchR + p.r) ** 2) {   // attrapée !
      C2.pris++; G.score += 50; G.pommesPrises = (G.pommesPrises || 0) + 1;
      AU.play('pommePrise', C2.pris); addText(f.x, f.y - 40, pick(['attrapée !', 'dans le panier !', 'hop !', 'quelle belle pomme !']), VERG_INK, 22);
      if (C2.pris >= C2.need) { cueilWin(C2); return; }
    } else {   // ratée : elle se tale dans l'herbe… et une guêpe en sort parfois
      G.talees.push({ x: f.x, y: f.y, t: 0, rot: rnd(-0.5, 0.5) }); if (G.talees.length > 12) G.talees.shift();
      AU.play('pommeTalee'); addText(f.x, f.y - 30, pick(['pouf… talée !', 'raté !', 'ploc !']), C.pencil, 20);
      if (!G.boss && G.state === 'play' && rand() < CUEIL.wasp && countType('guepe') < 8) {
        const g = spawnEnemy('guepe', f.x, f.y - 10); g.cd = 1.5;
        addText(f.x, f.y - 56, 'une guêpe sort de la pomme !', '#a8741a', 18);
      }
    }
  }
  C2.falls = C2.falls.filter(f => !f.done);
}
function cueilRend(e) {   // la pie biffée rend sa pomme au panier
  const C2 = G.cueil; C2.pris++;
  addText(e.x, e.y - 50, 'la pomme revient au panier !', VERG_INK, 20);
  if (C2.pris >= C2.need && C2.phase === 'chute') cueilWin(C2);
}
function cueilWin(C2) {
  const p = G.p;
  C2.end = 0.001; C2.falls = []; G.cueillettes = (G.cueillettes || 0) + 1;
  G.score += 150 * C2.need; G.xp += 6 + 2 * C2.need;
  while (G.xp >= G.xpNext) { G.xp -= G.xpNext; G.level++; G.xpNext = xpFor(G.level); G.pendingLv++; }
  if (p.hp < p.maxHp) { p.hp++; addText(p.x, p.y - 40, '+ un cœur', C.red, 26); }
  AU.play('cueilWin'); G.cam.shake = Math.max(G.cam.shake, 6);
  addText(p.x, p.y - 80, 'Le panier est plein !', VERG_INK, 44);
  caption('Le panier est plein : on en fait de la confiture… et les ratures y restent collées !', 3.6, 'green');
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; G.items.push({ x: p.x, y: p.y, vx: Math.cos(a) * 220, vy: Math.sin(a) * 220, ch: pick(LETTER_POOL), value: 7, rare: true, need: false, t: rnd(TAU), pull: false, rot: rnd(-0.4, 0.4) }); }
  G.confiture = { x: p.x, y: p.y, t: 0, tick: 0 };
  if (G.v && typeof voisinSay === 'function') voisinSay('verger');
}
// la confiture : un grand rond de confiture où les ratures restent collées (et s'abîment)
function confSlow(e) {
  const F = G.confiture;
  if (!F || F.t > CUEIL.confDur || (e.x - F.x) ** 2 + (e.y - F.y) ** 2 > CUEIL.confR * CUEIL.confR) return 1;
  return e.isBoss ? CUEIL.confBoss : CUEIL.confSlow;
}
function stepConfiture(dt) {
  const F = G.confiture;
  if (!F) return;
  F.t += dt; F.tick -= dt;
  if (F.tick <= 0 && F.t < CUEIL.confDur) {
    F.tick = CUEIL.confTick;
    query(F.x, F.y, CUEIL.confR, tmpA);
    for (const e of tmpA) {
      if (e.dead || e.ghost || (e.x - F.x) ** 2 + (e.y - F.y) ** 2 > CUEIL.confR * CUEIL.confR) continue;
      e.colle = 0.6; hurtEnemy(e, CUEIL.confDmg * G.S.dmg, 'puddle');
      if (e.dead) { G.confKills = (G.confKills || 0) + 1; addText(e.x, e.y - 24, pick(['collée !', 'miam, de la confiture…', 'gluant !']), '#a8203a', 18); }
    }
  }
  for (const e of G.enemies) if (e.colle > 0) e.colle -= dt;
  if (F.t > CUEIL.confDur + 1) G.confiture = null;
}

/* ----- le pilote : il secoue le tronc, puis court sous les ombres ----- */
function cueilTarget() {
  const C2 = G.cueil;
  if (!enVerger() || !C2 || C2.end) return null;
  if (C2.phase === 'secoue') return { x: C2.x, y: C2.y, cueil: true, step: true };
  const p = G.p;
  let best = null, bt = -1;
  for (const f of C2.falls) {   // la pomme qui tombe le plus tôt et qu'on peut encore rattraper
    const left = CUEIL.fall - f.t, d = Math.hypot(f.x - p.x, f.y - p.y) - CUEIL.catchR;
    if (d / CUEIL.botSpeed < left + 0.1 && f.t > bt) { bt = f.t; best = f; }
  }
  if (best) return { x: best.x, y: best.y, cueil: true, step: true };
  return { x: C2.x, y: C2.y + 60, cueil: true };
}
function cueilGoing() {
  const X = cueilTarget();
  return !!X && X.step && Math.hypot(X.x - G.p.x, X.y - G.p.y) < 420;
}

/* ----- dessin ----- */
function drawCueillette() {   // les pommes talées, la confiture, et le grand pommier avec les ombres des pommes qui tombent
  if (G.talees) for (const t of G.talees) {
    const a = Math.min(1, t.t * 4) * clamp((CUEIL.talee - t.t) / 1.5, 0, 1);
    ctx.save(); ctx.globalAlpha = a; ctx.translate(t.x, t.y); ctx.rotate(t.rot); ctx.scale(1, 0.75);
    drawPomme(0, 0, 1, '#a8563a'); ctx.fillStyle = 'rgba(90,40,20,0.5)'; ctx.beginPath(); ctx.arc(4, 4, 5, 0, TAU); ctx.fill();
    ctx.restore();
  }
  drawConfiture();
  const C2 = G.cueil;
  if (!C2 || !enVerger()) return;
  const out = C2.end ? clamp((C2.end - CUEIL.end + 0.8) / 0.8, 0, 1) : 0, a = (1 - out) * ease(clamp(C2.t / 0.6, 0, 1));
  if (a <= 0) return;
  for (const f of C2.falls) {   // l'ombre qui grandit, et le rond doré où se placer
    const k = clamp(f.t / CUEIL.fall, 0, 1);
    ctx.save(); ctx.globalAlpha = a * (0.2 + 0.5 * k); ctx.fillStyle = 'rgba(46,46,51,0.6)';
    ctx.beginPath(); ctx.ellipse(f.x, f.y, 10 + 18 * k, 5 + 9 * k, 0, 0, TAU); ctx.fill();
    ctx.globalAlpha = a * (0.55 + 0.35 * Math.sin(G.time * 12)); ctx.strokeStyle = C.gold; ctx.lineWidth = 3; ctx.setLineDash([7, 6]);
    ctx.beginPath(); ctx.arc(f.x, f.y, CUEIL.catchR, 0, TAU); ctx.stroke(); ctx.restore();
  }
  drawPommier(C2, a);
}
function drawPommier(C2, a) {
  const x = C2.x, y = C2.y, sh = C2.shake > 0 ? Math.sin(G.time * 45) * 7 * Math.min(1, C2.shake * 2) : 0;
  ctx.save(); ctx.globalAlpha = a; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.fillStyle = 'rgba(46,46,51,0.12)'; ctx.beginPath(); ctx.ellipse(x, y + 26, 230, 70, 0, 0, TAU); ctx.fill();   // l'ombre de l'arbre
  ctx.fillStyle = '#7a5230'; ctx.strokeStyle = '#4a2e14'; ctx.lineWidth = 4;   // le tronc
  ctx.beginPath(); ctx.moveTo(x - 26, y + 20); ctx.quadraticCurveTo(x - 14, y - 80, x - 18 + sh * 0.3, y - CUEIL.crownY + 70); ctx.lineTo(x + 18 + sh * 0.3, y - CUEIL.crownY + 70); ctx.quadraticCurveTo(x + 14, y - 80, x + 28, y + 20); ctx.closePath(); ctx.fill(); ctx.stroke();
  if (C2.phase === 'secoue') {   // un rond doré autour du tronc : c'est là qu'on secoue
    ctx.save(); ctx.globalAlpha = a * (0.6 + 0.3 * Math.sin(G.time * 5)); ctx.strokeStyle = C.gold; ctx.lineWidth = 4; ctx.setLineDash([9, 7]);
    ctx.beginPath(); ctx.arc(x, y, CUEIL.trunkR + 10, 0, TAU); ctx.stroke(); ctx.restore();
  }
  ctx.globalAlpha = a * 0.62;   // la couronne de feuilles, un peu transparente pour qu'on voie dessous
  ctx.fillStyle = '#5f9a3a'; ctx.strokeStyle = '#3f6a1a'; ctx.lineWidth = 3;
  const cy = y - CUEIL.crownY;
  for (const [dx, dy, r] of [[-120, 10, 90], [110, 0, 95], [0, -60, 110], [-60, 60, 80], [70, 70, 80], [0, 30, 100]]) { ctx.beginPath(); ctx.arc(x + dx + sh, cy + dy, r, 0, TAU); ctx.fill(); ctx.stroke(); }
  ctx.globalAlpha = a;
  const left = C2.phase === 'secoue' ? C2.need + 3 : Math.max(2, C2.need + 3 - C2.tombees);
  for (let i = 0; i < Math.min(12, left); i++) { const an = i * 2.4, rr = 40 + (i * 37) % 120; drawPomme(x + Math.cos(an) * rr + sh, cy + 10 + Math.sin(an) * rr * 0.6, 1.1); }
  ctx.restore();
  txt(C2.phase === 'secoue' ? 'LE POMMIER À SECOUER' : 'LA CUEILLETTE', x, cy - 150, 24, { color: VERG_INK, alpha: a * 0.8 });
}
function drawCueilTop() {   // la pomme qui tombe, de la couronne jusqu'à l'herbe (par-dessus la goutte)
  const C2 = G.cueil;
  if (!C2 || !enVerger()) return;
  for (const f of C2.falls) { const k = clamp(f.t / CUEIL.fall, 0, 1); drawPomme(lerp(f.sx, f.x, k), lerp(f.sy, f.y - 14, k * k), 1.15); }
}
function drawConfiture() {
  const F = G.confiture;
  if (!F) return;
  const grow = ease(clamp(F.t / 0.5, 0, 1)), a = clamp((CUEIL.confDur + 1 - F.t) / 1, 0, 1), R = CUEIL.confR * grow;
  ctx.save(); ctx.globalAlpha = 0.32 * a; ctx.fillStyle = '#c8304a';
  ctx.beginPath(); for (let i = 0; i <= 28; i++) { const an = i / 28 * TAU, r = R * (0.93 + 0.07 * Math.sin(an * 5 + F.x)); if (i) ctx.lineTo(F.x + Math.cos(an) * r, F.y + Math.sin(an) * r); else ctx.moveTo(F.x + Math.cos(an) * r, F.y + Math.sin(an) * r); } ctx.fill();
  ctx.globalAlpha = 0.35 * a; ctx.fillStyle = '#ffd0d8'; for (let i = 0; i < 5; i++) { const an = i * 1.3 + F.x; ctx.beginPath(); ctx.ellipse(F.x + Math.cos(an) * R * 0.55, F.y + Math.sin(an) * R * 0.55, 26, 7, an, 0, TAU); ctx.fill(); }
  // le pot de confiture renversé, et son couvercle à carreaux rouges et blancs
  ctx.globalAlpha = a; ctx.translate(F.x, F.y - 20); ctx.rotate(-0.5 * grow);
  ctx.fillStyle = 'rgba(240,220,220,0.85)'; ctx.strokeStyle = '#6a3a3a'; ctx.lineWidth = 3; ctx.beginPath(); roundRect(-30, -26, 60, 62, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#b8203a'; ctx.beginPath(); roundRect(-26, -6, 52, 38, 8); ctx.fill();
  ctx.fillStyle = '#fffdf4'; ctx.fillRect(-20, 2, 40, 16);
  ctx.fillStyle = '#e8303a'; for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) ctx.fillRect(-34 + i * 17, -40 + j * 8, 17, 8);
  ctx.strokeStyle = '#6a3a3a'; ctx.lineWidth = 2; ctx.strokeRect(-34, -40, 68, 16);
  ctx.restore();
  txt('pommes', F.x + Math.sin(-0.5 * grow) * -10, F.y - 10, 13, { color: '#6a2a2a', alpha: a, rot: -0.5 * grow });
  // les ratures collées : des gouttes de confiture qui coulent
  ctx.save(); ctx.fillStyle = '#c8304a'; ctx.globalAlpha = 0.7 * a;
  for (const e of G.enemies) if (e.colle > 0 && !e.dead) { ctx.beginPath(); ctx.ellipse(e.x, e.y + e.r * 0.8, e.r * 0.8, 6, 0, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function drawCueilHUD() {   // en haut à gauche : le panier
  if (!enVerger() || G.state !== 'play' || !G.cueil) return;
  const C2 = G.cueil, s = U, x = SAFE.l + 22 * s, y = SAFE.t + 92 * s;
  txt(C2.end ? 'Le panier est plein !' : 'La cueillette', x, y, 22 * s, { align: 'left', color: VERG_INK, hl: C2.end ? C.hl : undefined });
  for (let i = 0; i < C2.need; i++) {
    const cx = x + 18 * s + i * 32 * s, cy = y + 36 * s;
    ctx.save(); ctx.globalAlpha = i < C2.pris ? 1 : 0.25; drawPomme(cx, cy, s * 0.9); ctx.restore();
  }
  const msg = C2.end ? 'de la confiture pour les ratures !' : C2.phase === 'secoue' ? 'secoue le pommier : touche son tronc'
    : C2.pris + ' / ' + C2.need + ' · mets-toi sous l’ombre des pommes qui tombent';
  txt(msg, x, y + 70 * s, 17 * s, { align: 'left', color: C.pencil, weight: 400 });
}
function drawCueilArrow() {
  if (G.state !== 'play' || !enVerger() || !G.cueil || G.cueil.end) return;
  const X = cueilTarget();
  if (X && X.step) edgeArrow(X.x, X.y);
  else edgeArrow(G.cueil.x, G.cueil.y);
}
