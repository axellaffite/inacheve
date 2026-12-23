'use strict';
// Le scoubidou (itération 37) : sur toutes les pages, un paquet de fils en plastique tombe à côté de la goutte.
// Ramasse-le : derrière toi se tresse un long fil de deux couleurs. Quand le fil se recroise, la boucle se ferme
// et serre tout ce qu'elle entoure : les ratures prises dans le nœud sont ficelées (elles ne bougent plus un moment)
// et prennent d'autant plus cher qu'elles sont nombreuses. Trois nœuds pleins, et le scoubidou est fini.

const SCOUB = { first: 65, firstFils: 15, again: 55, wait: 40, d0: 300, d1: 560, take: 44,
  step: 14, len: 1500, gap: 9, close: 30, minArea: 9000, need: 3, life: 45,
  dmg: 16, per: 5, bossDmg: 70, tie: 2.6, cutKeep: 48, cutT: 6, brush: 14, lasso: 60, knotT: 0.7,
  winR: 470, winT: 0.7, winDmg: 42, winBoss: 120, away: 1.6, orbit: 150 };
// les paires de fils, comme dans la trousse : [couleur A, couleur B, contour]
const SCOUB_FILS = [
  ['#ff5fa2', '#ffd83d', '#a3285e'],
  ['#3fb6e8', '#7ad957', '#1f5f7a'],
  ['#ff8a2a', '#9b6bdc', '#6b3a12'],
  ['#e8414a', '#f4f1e6', '#7a1f24']
];
VOISIN_SAYS.scoub = ['Tu m’en fais un aussi ?', 'Le point boîte, c’est le plus dur !', 'Un porte-clés pour mon cartable !', 'Serre plus fort !'];

// le paquet de fils tombe à quelques pas de la goutte (near : à cette distance exacte, pour le montage)
function startScoub(knots, near) {
  const p = G.p;
  let x = p.x, y = p.y;
  for (let i = 0; i < 30; i++) {
    const a = rnd(TAU), d = near || rnd(SCOUB.d0, SCOUB.d1);
    x = clamp(p.x + Math.cos(a) * d, 140, WORLD.w - 140); y = clamp(p.y + Math.sin(a) * d, 140, WORLD.h - 140);
    if (Math.hypot(x - p.x, y - p.y) > (near || SCOUB.d0) * 0.75) break;
  }
  G.scoubN = (G.scoubN || 0) + 1;
  G.scoub = { phase: 'pose', x, y, t: 0, wait: 0, endT: 0, n: G.scoubN, pal: SCOUB_FILS[(G.scoubN - 1) % SCOUB_FILS.length],
    rot: rnd(TAU), pts: [], knots: clamp(knots | 0, 0, SCOUB.need - 1), timer: SCOUB.life, hp: p.hp, oc: null, ocUntil: 0, orb: { x: 0, y: 0 }, dir: rand() < 0.5 ? 1 : -1 };
  AU.play('scoubNew');
  if (!G.scoubSeen) { G.scoubSeen = true; caption('Un scoubidou est tombé sur la page !', 3, 'hl'); caption('Ramasse les fils : ils se tressent derrière toi.', 3.4, 'hl'); }
  else caption('Des fils de scoubidou t’attendent !', 2.4, 'hl');
}

function stepScoub(dt) {
  if (G.nextScoub == null) G.nextScoub = devoirHas('fils') ? SCOUB.firstFils : SCOUB.first;
  stepScoubFx(dt);
  const S = G.scoub;
  if (!S) {
    if (G.t >= G.nextScoub && G.state === 'play') {
      const busy = G.boss || (G.colo && !G.colo.end) || (G.cerf && G.cerf.phase !== 'pose') || (G.coc && G.coc.phase !== 'pose') || (G.cache && G.cache.phase !== 'fin') || (G.bil && G.bil.phase !== 'fin') || jacPlaying() || tacPlaying() || chzPlaying() || chpPlaying() || frtPlaying() || chfPlaying();
      if (busy) G.nextScoub = G.t + 6; else startScoub();
    }
    return;
  }
  S.t += dt;
  const p = G.p;
  if (S.phase === 'pose') {
    S.wait += dt;
    if ((p.x - S.x) ** 2 + (p.y - S.y) ** 2 < (p.r + SCOUB.take) ** 2) scoubTake(S);
    else if (S.wait > SCOUB.wait) { scoubAway(S); caption('Les fils de scoubidou ont roulé sous un meuble…', 2.4, 'pink'); }
    return;
  }
  if (S.phase !== 'tresse') {   // fini ou défait : le fil s'efface
    S.endT += dt;
    if (S.endT >= SCOUB.away) G.scoub = null;
    return;
  }
  S.timer -= dt;
  if (p.hp < S.hp) scoubCut(S);
  S.hp = p.hp;
  const last = S.pts[S.pts.length - 1];
  if (!last || (p.x - last.x) ** 2 + (p.y - last.y) ** 2 >= SCOUB.step ** 2) {
    S.pts.push({ x: p.x, y: p.y });
    const max = Math.round(SCOUB.len / SCOUB.step);
    if (S.pts.length > max) S.pts.splice(0, S.pts.length - max);
    scoubLoopCheck(S);
  }
  if (S.knots >= SCOUB.need) { scoubWin(S); return; }
  if (S.timer <= 0) { scoubUndo(S); caption('Le scoubidou se défait… il en viendra un autre.', 2.6, 'pink'); }
}
function scoubTake(S) {
  Object.assign(S, { phase: 'tresse', pts: [{ x: G.p.x, y: G.p.y }], timer: SCOUB.life, hp: G.p.hp });
  AU.play('scoubTake');
  if (!G.scoubLoopSeen) { G.scoubLoopSeen = true; caption('Fais une boucle autour des ratures : quand le fil se recroise, il serre !', 3.8, 'green'); }
}
// une rature t'a touché : le fil s'emmêle. Il perd du temps et son vieux bout casse, mais on garde assez de fil pour finir la boucle
function scoubCut(S) {
  if (S.pts.length > SCOUB.cutKeep) {
    G.scoubBits.push({ pts: S.pts.slice(0, S.pts.length - SCOUB.cutKeep + 1), t: 0, pal: S.pal });
    S.pts = S.pts.slice(-SCOUB.cutKeep);
  }
  S.timer = Math.max(0.5, S.timer - SCOUB.cutT);
  addText(G.p.x, G.p.y - 46, 'le fil s’emmêle !', C.red, 22);
  AU.play('scoubCut');
}
function scoubAway(S) { S.phase = 'end'; S.endT = 0; G.nextScoub = G.t + (devoirHas('fils') ? SCOUB.again / 2 : SCOUB.again); }
function scoubUndo(S) { G.scoubBits.push({ pts: S.pts, t: 0, pal: S.pal }); S.pts = []; scoubAway(S); AU.play('scoubCut'); }

// le fil se recroise-t-il ? on cherche, parmi les points anciens, un point tout près de la tête
function scoubLoopCheck(S) {
  const P = S.pts, n = P.length - 1, h = P[n];
  for (let i = 0; i < n - SCOUB.gap; i++) {
    const q = P[i];
    if ((q.x - h.x) ** 2 + (q.y - h.y) ** 2 > SCOUB.close ** 2) continue;
    const poly = P.slice(i);
    if (Math.abs(scoubArea(poly)) < SCOUB.minArea) continue;
    scoubKnot(S, poly);
    S.pts = P.slice(0, i + 1);   // la boucle part dans le nœud ; on garde le fil d'avant
    return;
  }
}
function scoubArea(P) { let a = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) a += (P[j].x + P[i].x) * (P[j].y - P[i].y); return a / 2; }
function scoubInside(P, x, y) {
  let ins = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const a = P[i], b = P[j];
    if ((a.y > y) !== (b.y > y) && x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x) ins = !ins;
  }
  return ins;
}
// la boucle se ferme : elle serre tout ce qu'elle entoure
function scoubKnot(S, poly) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, cx = 0, cy = 0;
  for (const q of poly) { x0 = Math.min(x0, q.x); y0 = Math.min(y0, q.y); x1 = Math.max(x1, q.x); y1 = Math.max(y1, q.y); cx += q.x; cy += q.y; }
  cx /= poly.length; cy /= poly.length;
  let mr = 0; for (const q of poly) mr += Math.hypot(q.x - cx, q.y - cy); mr /= poly.length;
  const caught = [], mg = SCOUB.lasso + 40, lr = mr + SCOUB.lasso;
  for (const e of G.enemies) {   // dedans, prise dans le fil au passage, ou ramassée tout autour par le lasso
    if (e.dead || e.ghost || e.x < x0 - mg || e.x > x1 + mg || e.y < y0 - mg || e.y > y1 + mg) continue;
    if (scoubInside(poly, e.x, e.y) || (e.x - cx) ** 2 + (e.y - cy) ** 2 < lr * lr) { caught.push(e); continue; }
    const rr = (e.r + SCOUB.brush) ** 2;
    for (const q of poly) if ((q.x - e.x) ** 2 + (q.y - e.y) ** 2 < rr) { caught.push(e); break; }
  }
  for (const b of G.ebul) if (b.x > x0 && b.x < x1 && b.y > y0 && b.y < y1 && scoubInside(poly, b.x, b.y)) b.life = 0;   // les coups pris dans la boucle tombent
  G.scoubLoops.push({ pts: poly, cx, cy, t: 0, pal: S.pal, n: caught.length });
  const n = caught.length;
  if (!n) { addText(cx, cy, 'rien dedans !', C.pencil, 22); AU.play('scoubVide'); return; }
  for (const e of caught) {
    hurtEnemy(e, (e.isBoss ? SCOUB.bossDmg : SCOUB.dmg + SCOUB.per * Math.min(n, 12)) * G.S.dmg, 'scoub');
    if (e.dead) { G.scoubKills = (G.scoubKills || 0) + 1; continue; }
    if (!e.isBoss && !ERRANTES.has(e.type)) { e.x = lerp(e.x, cx, 0.45); e.y = lerp(e.y, cy, 0.45); e.pin = Math.max(e.pin || 0, SCOUB.tie); e.vx = 0; e.vy = 0; e.tieUntil = G.t + SCOUB.tie; e.tiePal = S.pal; }
  }
  S.knots++; S.oc = null;
  G.scoubTied = (G.scoubTied || 0) + n;
  G.score += 60 * n; G.xp += Math.min(10, 2 + n);
  while (G.xp >= G.xpNext) { G.xp -= G.xpNext; G.level++; G.xpNext = xpFor(G.level); G.pendingLv++; }
  AU.play('scoubNoeud', Math.min(4, S.knots)); G.cam.shake = Math.max(G.cam.shake, 3 + Math.min(5, n));
  addText(cx, cy - 20, n === 1 ? 'une rature ficelée !' : n + ' ratures ficelées !', S.pal[2], 24 + Math.min(10, n));
  if (n >= 6) caption('Quel nœud ! ' + n + ' ratures dans la même boucle !', 2.4, 'hl');
  if (S.knots < SCOUB.need) addText(G.p.x, G.p.y - 52, 'nœud ' + S.knots + ' / ' + SCOUB.need, C.ink, 22);
}
// trois nœuds : le scoubidou est fini, il claque comme un fouet tout autour de la goutte
function scoubWin(S) {
  const p = G.p;
  G.scoubBits.push({ pts: S.pts, t: 0, pal: S.pal });
  S.pts = []; S.phase = 'fin'; S.endT = 0;
  G.nextScoub = G.t + (devoirHas('fils') ? SCOUB.again / 2 : SCOUB.again);
  G.scoubs = (G.scoubs || 0) + 1;
  G.scoubWave = { x: p.x, y: p.y, t: 0, n: G.scoubs, pal: S.pal };
  G.score += 600; G.xp += 16; p.hp = Math.min(p.maxHp, p.hp + 1);
  while (G.xp >= G.xpNext) { G.xp -= G.xpNext; G.level++; G.xpNext = xpFor(G.level); G.pendingLv++; }
  AU.play('scoubWin'); G.cam.shake = Math.max(G.cam.shake, 7);
  caption('Le scoubidou est fini ! Il claque tout autour de toi… et un cœur !', 3, 'hl');
  voisinSay('scoub');
}
// les nœuds qui serrent, les bouts de fil cassés, et le grand claquement de la fin
function stepScoubFx(dt) {
  for (const L of G.scoubLoops) L.t += dt;
  G.scoubLoops = G.scoubLoops.filter(L => L.t < SCOUB.knotT);
  for (const b of G.scoubBits) b.t += dt;
  G.scoubBits = G.scoubBits.filter(b => b.t < 1);
  const W2 = G.scoubWave; if (!W2) return;
  W2.t += dt;
  const R = SCOUB.winR * ease(Math.min(1, W2.t / SCOUB.winT));
  query(W2.x, W2.y, R + 60, tmpA);
  for (const e of tmpA) {
    if (e.dead || e.ghost || e.scoubWave === W2.n || (e.x - W2.x) ** 2 + (e.y - W2.y) ** 2 > (R + e.r) ** 2) continue;
    e.scoubWave = W2.n;
    hurtEnemy(e, (e.isBoss ? SCOUB.winBoss : SCOUB.winDmg) * G.S.dmg, 'scoub');
    if (e.dead) G.scoubKills = (G.scoubKills || 0) + 1;
    else if (!e.isBoss) { const d = Math.hypot(e.x - W2.x, e.y - W2.y) || 1; e.vx += (e.x - W2.x) / d * 380; e.vy += (e.y - W2.y) / d * 380; }
  }
  for (const b of G.ebul) if ((b.x - W2.x) ** 2 + (b.y - W2.y) ** 2 < R * R) b.life = 0;
  if (W2.t >= SCOUB.winT + 0.4) G.scoubWave = null;
}

// le pilote : va chercher les fils, puis court en rond autour d'un point fixe ; les ratures qui le poursuivent coupent
// par le milieu et se retrouvent dans la boucle (c'est aussi la bonne façon d'y jouer)
function scoubTarget() {
  const S = G.scoub; if (!S) return null;
  if (S.phase === 'pose') return S;
  if (S.phase !== 'tresse') return null;
  const p = G.p, R = SCOUB.orbit, m = R + 120;
  if (!S.oc || G.t > S.ocUntil || S.ocK !== S.knots) {   // un nouveau rond, à côté de la goutte, du côté où elle tourne déjà
    const sp = Math.hypot(p.vx, p.vy), ux = sp > 30 ? p.vx / sp : Math.cos(p.face), uy = sp > 30 ? p.vy / sp : Math.sin(p.face);
    S.oc = { x: clamp(p.x - uy * R * S.dir, m, WORLD.w - m), y: clamp(p.y + ux * R * S.dir, m, WORLD.h - m) };
    S.ocUntil = G.t + 5; S.ocK = S.knots;
  }
  const a = Math.atan2(p.y - S.oc.y, p.x - S.oc.x) + 1.1 * S.dir;
  S.orb.x = S.oc.x + Math.cos(a) * R; S.orb.y = S.oc.y + Math.sin(a) * R;
  return S.orb;
}
// le fil tressé ne dure pas : tant qu'on le tient, il passe avant tout le reste
const scoubRun = () => G.scoub && G.scoub.phase === 'tresse' ? scoubTarget() : null;
const scoubPulls = rn => !!G.scoub && (rn === G.scoub || rn === G.scoub.orb);

/* ----- dessin ----- */
// un fil tressé : un contour sombre, la couleur A, puis la couleur B en tirets décalés (le point « boîte »)
function scoubLace(P, pal, w, alpha, close) {
  if (P.length < 2) return;
  ctx.save(); ctx.globalAlpha = alpha; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); P.forEach((q, i) => i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)); if (close) ctx.closePath();
  ctx.strokeStyle = pal[2]; ctx.lineWidth = w + 3; ctx.stroke();
  ctx.strokeStyle = pal[0]; ctx.lineWidth = w; ctx.stroke();
  ctx.strokeStyle = pal[1]; ctx.lineCap = 'butt'; ctx.setLineDash([w * 1.2, w * 1.2]); ctx.lineDashOffset = -G.time * 6; ctx.stroke();
  ctx.setLineDash([]); ctx.restore();
}
function drawScoubBundle(x, y, rot, pal, a) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(46,46,51,0.12)'; ctx.beginPath(); ctx.ellipse(4, 8, 34, 12, 0, 0, TAU); ctx.fill();
  ctx.lineCap = 'round';
  for (let k = 0; k < 4; k++) {   // quatre fils en plastique, en boucles lâches
    const c = pal[k % 2], o = (k - 1.5) * 4;
    ctx.strokeStyle = pal[2]; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.moveTo(-34, o); ctx.bezierCurveTo(-10, o - 26 + k * 4, 10, o + 26 - k * 5, 34, o + Math.sin(k) * 6); ctx.stroke();
    ctx.strokeStyle = c; ctx.lineWidth = 3.5; ctx.stroke();
  }
  ctx.fillStyle = pal[0]; ctx.strokeStyle = pal[2]; ctx.lineWidth = 1.5;   // le petit nœud qui tient le paquet
  ctx.beginPath(); ctx.arc(0, 0, 6, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.restore();
}
// le nœud en croix autour d'une rature ficelée
function drawScoubTie(e) {
  const pal = e.tiePal || SCOUB_FILS[0], k = Math.min(1, (e.tieUntil - G.t) * 3), r = e.r + 6;
  ctx.save(); ctx.globalAlpha = k; ctx.lineCap = 'round';
  for (const [c, w] of [[pal[2], 6], [pal[0], 3.6]]) {
    ctx.strokeStyle = c; ctx.lineWidth = w;
    ctx.beginPath(); ctx.ellipse(e.x, e.y, r, r * 0.42, 0.5, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(e.x, e.y, r * 0.42, r, 0.5, 0, TAU); ctx.stroke();
  }
  ctx.strokeStyle = pal[1]; ctx.lineWidth = 3.6; ctx.setLineDash([4, 4]);
  ctx.beginPath(); ctx.ellipse(e.x, e.y, r, r * 0.42, 0.5, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  const bx = e.x + Math.cos(-1.1) * r * 0.8, by = e.y + Math.sin(-1.1) * r * 0.8;   // la boucle du nœud
  ctx.fillStyle = pal[0]; ctx.strokeStyle = pal[2]; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.ellipse(bx - 6, by, 6, 3.5, -0.4, 0, TAU); ctx.ellipse(bx + 6, by, 6, 3.5, 0.4, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.restore();
}
const scoubTied = e => e.tieUntil > G.t && e.pin > 0;
function drawScoub() {
  if (!G.scoubLoops) return;
  for (const e of G.enemies) if (scoubTied(e)) drawScoubTie(e);
  for (const b of G.scoubBits) {   // les bouts cassés tombent et pâlissent
    ctx.save(); ctx.translate(0, b.t * 30); scoubLace(b.pts, b.pal, 4, 1 - b.t, false); ctx.restore();
  }
  for (const L of G.scoubLoops) {   // la boucle se resserre sur son centre
    const q = ease(Math.min(1, L.t / SCOUB.knotT)), s = 1 - 0.55 * q;
    ctx.save(); ctx.translate(L.cx, L.cy); ctx.scale(s, s); ctx.translate(-L.cx, -L.cy);
    if (L.n) { ctx.fillStyle = L.pal[1]; ctx.globalAlpha = 0.22 * (1 - q); ctx.beginPath(); L.pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath(); ctx.fill(); }
    scoubLace(L.pts, L.pal, 5 / s, 1 - q * q, true);
    ctx.restore();
  }
  const W2 = G.scoubWave;
  if (W2) {   // le grand claquement : deux anneaux tressés qui s'éloignent
    const R = SCOUB.winR * ease(Math.min(1, W2.t / SCOUB.winT)), a = clamp(1 - (W2.t - SCOUB.winT) / 0.4, 0, 1);
    for (const [rr, w] of [[R, 8], [R * 0.72, 5]]) {
      const ring = []; for (let i = 0; i <= 48; i++) { const t = i / 48 * TAU; ring.push({ x: W2.x + Math.cos(t) * rr, y: W2.y + Math.sin(t) * rr }); }
      scoubLace(ring, W2.pal, w, a, true);
    }
  }
  const S = G.scoub; if (!S) return;
  const v = viewRect(), m = 420;
  if (S.phase === 'pose') {
    if (S.x < v.x0 - m || S.x > v.x1 + m || S.y < v.y0 - m || S.y > v.y1 + m) return;
    const fade = S.wait > SCOUB.wait - 5 ? 0.5 + 0.5 * Math.abs(Math.sin(S.t * 6)) : 1;
    drawScoubBundle(S.x, S.y, S.rot, S.pal, fade);
    ctx.save(); ctx.strokeStyle = C.gold; ctx.globalAlpha = fade * (0.4 + 0.3 * Math.sin(G.time * 5)); ctx.lineWidth = 3; ctx.setLineDash([6, 6]);
    ctx.beginPath(); ctx.arc(S.x, S.y, 60, 0, TAU); ctx.stroke(); ctx.restore();
    if (S.knots) txt('nœud ' + S.knots + ' / ' + SCOUB.need, S.x, S.y - 70, 20, { color: C.pencil, alpha: fade, weight: 400 });
    return;
  }
  if (S.phase !== 'tresse') return;
  const a = S.timer < 6 ? 0.55 + 0.45 * Math.abs(Math.sin(S.t * 8)) : 1, P = S.pts;
  scoubLace(P, S.pal, 5, a, false);
  if (P.length) {   // le bout de départ, avec son petit pompon de fils
    const q = P[0];
    ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round';
    for (let k = 0; k < 4; k++) { const an = S.rot + k * 0.5 - 0.75; ctx.strokeStyle = S.pal[k % 2]; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x + Math.cos(an) * 12, q.y + Math.sin(an) * 12); ctx.stroke(); }
    ctx.restore();
  }
  // au-dessus de la goutte : les nœuds faits et le fil qui reste
  const p = G.p, x = p.x, y = p.y - 50;
  for (let k = 0; k < SCOUB.need; k++) {
    const kx = x + (k - 1) * 20, done = k < S.knots;
    ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = done ? S.pal[k % 2] : 'rgba(255,255,255,0.7)'; ctx.strokeStyle = done ? S.pal[2] : 'rgba(109,109,116,0.6)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.rect(kx - 6, y - 6, 12, 12); ctx.fill(); ctx.stroke();
    if (done) { ctx.strokeStyle = S.pal[(k + 1) % 2]; ctx.beginPath(); ctx.moveTo(kx - 6, y); ctx.lineTo(kx + 6, y); ctx.moveTo(kx, y - 6); ctx.lineTo(kx, y + 6); ctx.stroke(); }
    ctx.restore();
  }
  ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(109,109,116,0.3)'; ctx.beginPath(); ctx.moveTo(x - 30, y + 13); ctx.lineTo(x + 30, y + 13); ctx.stroke();
  ctx.strokeStyle = S.pal[0]; ctx.beginPath(); ctx.moveTo(x - 30, y + 13); ctx.lineTo(x - 30 + 60 * clamp(S.timer / SCOUB.life, 0, 1), y + 13); ctx.stroke();
  ctx.restore();
}
function drawScoubArrow() {
  if (G.state !== 'play') return;
  const S = G.scoub; if (S && S.phase === 'pose') edgeArrow(S.x, S.y);
}
