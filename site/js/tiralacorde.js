'use strict';
// Le tir à la corde (itération 49) : sur toutes les pages, une grosse corde de chanvre se pose par terre, un ruban rouge noué
// au milieu, trois traits de craie en travers. On prend le bout de la corde, et les ratures accourent pour tirer à l'autre bout.
// « Oh… hisse ! » : on tire en arrière, et on fait un pâté pile sur chaque « hisse » pour donner un grand coup.
// Le ruban passe ta ligne de craie : toute l'équipe des ratures tombe à la renverse, l'une après l'autre, et voit des étoiles.
// Une mécanique neuve : le rythme (et la force qu'on y met). Chaque « hisse » réussi repousse aussi les ratures qui approchent.
// Les noms commencent par `tac` / `TAC` (« tir à la corde ») : `corde` est déjà la rature de la récré.

const TAC = { first: 115, firstPouce: 35, again: 65, wait: 40, d0: 380, d1: 520, grab: 48,
  D: 180, L: 130, t0: 110, gap: 62, n: 4, minTeam: 3, callR: 1100, appel: 1.5, time: 30,
  beat: 1.0, beatEnd: 0.82, win: 0.17, hisse: 0.24, hold: 0.03, slip: 0.04, slipCd: 0.25, impRate: 0.9,
  pull: 0.03, pullMax: 0.1, surgeEvery: 4.2, surgeFirst: 3.5, surgeT: 0.8, surgeMul: 2.5, hitSlip: 0.05, letGo: 0.7,
  pushR: 120, pushV: 420, pushDmg: 4, chute: 0.16, fallDmg: 30, dizzy: 3, fast: 12, pts: 40, away: 1.4 };
const TAC_PHASES = ['pose', 'appel', 'tire', 'chute', 'fin'];
VOISIN_SAYS.tac = ['Oh… hisse ! Oh… hisse !', 'Tire en arrière, et un pâté sur « hisse » !', 'Je tiens le bout derrière toi !', 'Attention, ils tirent fort !'];

// la corde s'étend de la goutte (−D − L) jusqu'au bout de l'équipe (tacFar), mesuré depuis le ruban
const tacFar = () => TAC.t0 + (TAC.n - 1) * TAC.gap + 60 + TAC.L;
const tacOff = S => S.r * TAC.L;
const tacSlot = (S, i) => ({ x: S.cx + S.dx * (TAC.t0 + i * TAC.gap + tacOff(S)), y: S.cy + (i % 2 ? 5 : -5) });

// la corde se pose par terre, assez loin, couchée de gauche à droite (l'équipe des ratures du côté du milieu de la page)
// r0 : où le ruban commence (montage) ; near : distance du bout de la corde
function startTac(r0, near) {
  const p = G.p, m = 200, dx = p.x < WORLD.w / 2 ? 1 : -1;
  let cx = p.x, cy = p.y;
  for (let k = 0; k < 30; k++) {
    const a = rnd(TAU), d = near || rnd(TAC.d0, TAC.d1);
    cx = p.x + Math.cos(a) * d + dx * TAC.D; cy = clamp(p.y + Math.sin(a) * d, 180, WORLD.h - 180);
    const ends = [cx - dx * (TAC.D + TAC.L + 40), cx + dx * tacFar()], lo = Math.min(...ends), hi = Math.max(...ends);
    if (lo < m) cx += m - lo; if (hi > WORLD.w - m) cx -= hi - (WORLD.w - m);
    if (Math.hypot(cx - dx * TAC.D - p.x, cy - p.y) > 200) break;
  }
  G.tacN = (G.tacN || 0) + 1;
  G.tac = { phase: 'pose', pt: 0, t: 0, n: G.tacN, cx, cy, dx, dy: 0, r: clamp(r0 || 0, -0.8, 0.8), imp: 0, team: [], h: { x: cx - dx * TAC.D, y: cy },
    bt: 0, P: TAC.beat, beatN: 0, used: 0, ohSaid: false, call: null, callT: 9, slipCd: 0, surge: 0, surgeIn: TAC.surgeFirst,
    hold: false, goT: 0, press: false, hp0: p.hp, hits: 0, hisses: 0, slips: 0, win: false, endT: 0, fallI: 0, wob: rnd(TAU), dur: 0 };
  AU.play('tacNew');
  if (!G.tacSeen) { G.tacSeen = true; caption('Une corde, un ruban rouge, trois traits de craie : tir à la corde !', 3.2, 'hl'); caption('Prends le bout de la corde…', 2.6, 'hl'); }
  else caption('La corde est revenue : on fait un tir à la corde ?', 2.4, 'hl');
}

// pendant une autre partie (ou un patron), la corde attend par terre
function tacOthers() {
  return (G.colo && !G.colo.end) || (G.cerf && G.cerf.phase !== 'pose') || (G.scoub && G.scoub.phase === 'tresse') || (G.coc && G.coc.phase !== 'pose') || (G.cache && G.cache.phase !== 'fin') || (G.bil && G.bil.phase !== 'fin') || jacPlaying() || chzPlaying() || chpPlaying() || frtPlaying() || chfPlaying();
}
const tacBusy = () => G.boss || tacOthers();
const tacPlaying = () => !!G.tac && G.tac.phase !== 'pose' && G.tac.phase !== 'fin';
const tacHolding = () => !!G.tac && (G.tac.phase === 'appel' || G.tac.phase === 'tire');
const tacAnchored = () => tacHolding() || (!!G.tac && G.tac.phase === 'chute');   // pendant la chute, on garde la corde en main pour regarder

function stepTac(dt) {
  if (G.nextTac == null) G.nextTac = devoirHas('hisse') ? TAC.firstPouce : TAC.first;
  const S = G.tac;
  if (!S) {
    if (G.t >= G.nextTac && G.state === 'play') { if (tacBusy()) G.nextTac = G.t + 6; else startTac(); }
    return;
  }
  S.t += dt; S.pt += dt;
  if (S.phase === 'fin') { S.endT += dt; if (S.endT >= TAC.away) G.tac = null; return; }
  if (G.boss && S.phase !== 'chute') { tacLeave(S, S.phase === 'pose' ? 'Le patron arrive : la corde est rangée.' : 'Le patron arrive : tout le monde lâche la corde !'); return; }
  if (S.phase === 'pose') {
    S.h.x = S.cx - S.dx * TAC.D; S.h.y = S.cy;
    const p = G.p;
    if (Math.hypot(p.x - S.h.x, p.y - S.h.y) < TAC.grab && !tacOthers()) tacGrab(S);
    else if (S.pt >= TAC.wait) tacLeave(S, 'Personne n’a pris la corde : on la range.');
    return;
  }
  if (S.phase !== 'chute' && S.goT >= TAC.letGo) { tacLose(S, 'Tu lâches la corde…'); return; }
  if (S.phase === 'appel') {
    tacHoldTeam(S, ease(S.pt / TAC.appel));
    if (S.pt >= TAC.appel) {
      Object.assign(S, { phase: 'tire', pt: 0, bt: 0, beatN: 0, used: 0 });
      if (!G.tacPullSeen) { G.tacPullSeen = true; caption('Tire en arrière… et fais un pâté pile sur chaque « hisse » !', 3.4, 'green'); }
    }
    return;
  }
  if (S.phase === 'tire') { tacPull(S, dt); return; }
  if (S.phase === 'chute') { tacFalls(S); if (S.pt >= S.team.length * TAC.chute + 0.9) Object.assign(S, { phase: 'fin', endT: 0 }); }
}

// on prend la corde : les ratures les plus proches du bout accourent (et, s'il en manque, d'autres arrivent en courant)
function tacGrab(S) {
  const far = tacSlot(S, TAC.n - 1), R2 = TAC.callR * TAC.callR;
  const list = G.enemies.filter(e => !e.dead && !e.isBoss && !e.ghost && !ERRANTES.has(e.type) && !(e.pin > 0) && !(e.fall > 0) && (e.x - S.cx) ** 2 + (e.y - S.cy) ** 2 < R2)
    .sort((a, b) => ((a.x - far.x) ** 2 + (a.y - far.y) ** 2) - ((b.x - far.x) ** 2 + (b.y - far.y) ** 2)).slice(0, TAC.n);
  for (let k = 0; list.length < TAC.minTeam && k < TAC.n; k++) {
    let type = CH().pick(G.t, rand());
    if (!ETYPES[type] || ETYPES[type].boss || ERRANTES.has(type)) type = 'gribouillis';
    const x = clamp(far.x + S.dx * (220 + k * 50), 40, WORLD.w - 40), y = clamp(S.cy + (k % 2 ? 70 : -70), 40, WORLD.h - 40);
    list.push(spawnEnemy(type, x, y));
  }
  S.team = list.map((e, i) => ({ e, i, fx: e.x, fy: e.y, f: clamp(e.r / 18, 0.7, 1.6) }));
  for (const m of S.team) { m.e.tacTeam = true; m.e.tacFall = 0; m.e.tacSide = S.dx; m.e.vx = 0; m.e.vy = 0; m.e.pin = Math.max(m.e.pin || 0, 0.6); m.e.tacUntil = G.t + 0.6; }
  Object.assign(S, { phase: 'appel', pt: 0, hp0: G.p.hp });
  AU.play('tacSurge');
  caption('Les ratures prennent l’autre bout de la corde !', 2.4, 'pink');
}

// l'équipe tient la corde : chacune à sa place, penchée en arrière (k : de leur place de départ à la corde)
function tacHoldTeam(S, k) {
  S.team = S.team.filter(m => !m.e.dead);
  const lean = 0.16 + (S.surge > 0 ? 0.2 : 0);
  for (const m of S.team) {
    const e = m.e, s = tacSlot(S, m.i), wob = S.phase === 'tire' ? Math.sin(G.t * 6 + m.i * 1.7) * 2 : 0;
    e.x = lerp(m.fx, s.x + wob * S.dx, k); e.y = lerp(m.fy, s.y, k);
    e.vx = 0; e.vy = 0; e.pin = Math.max(e.pin || 0, 0.5); e.tacUntil = G.t + 0.5; e.tacLean = S.dx * lean * k;
  }
}

// le rythme, les « hisse », la force de l'équipe, et le ruban qui bouge
function tacPull(S, dt) {
  const p = G.p;
  S.bt += dt; S.callT += dt; S.slipCd -= dt;
  if (S.bt >= S.P / 2 && !S.ohSaid) { S.ohSaid = true; S.call = 'oh'; S.callT = 0; AU.play('tacOh'); }
  if (S.bt >= S.P) {
    S.bt -= S.P; S.beatN++; S.ohSaid = false; S.call = 'hisse'; S.callT = 0; AU.play('tacHisse');
    S.P = lerp(TAC.beat, TAC.beatEnd, clamp(S.pt / TAC.time, 0, 1));   // ça s'accélère un peu
  }
  if (S.press) { S.press = false; tacPress(S); }
  S.surgeIn -= dt;
  if (S.surgeIn <= 0) {
    S.surge = TAC.surgeT; S.surgeIn = TAC.surgeEvery; AU.play('tacSurge');
    addText(S.cx + S.dx * tacOff(S), S.cy - 40, 'Ils tirent fort !', C.red, 22);
  }
  S.surge = Math.max(0, S.surge - dt);
  let team = 0;
  for (const m of S.team) team += TAC.pull * m.f;
  team = Math.min(team, TAC.pullMax);   // une grosse équipe ne tire pas plus fort que ça
  if (S.surge > 0) team *= TAC.surgeMul;
  let dr = team * dt;
  if (S.hold) dr -= TAC.hold * dt;
  if (S.imp) { const s = Math.sign(S.imp) * Math.min(Math.abs(S.imp), TAC.impRate * dt); S.imp -= s; dr += s; }
  if (p.hp < S.hp0) {   // touchée : la corde glisse
    dr += TAC.hitSlip; S.hits++;
    if (!G.tacHitSeen) { G.tacHitSeen = true; caption('Aïe ! Touchée, la corde te glisse des mains…', 2.4, 'pink'); }
  }
  S.hp0 = p.hp;
  S.r += dr;
  tacHoldTeam(S, 1);
  if (!S.team.length) { caption('Plus personne au bout de la corde !', 2.2, 'green'); tacWin(S); return; }
  if (S.r <= -1) tacWin(S);
  else if (S.r >= 1) tacLose(S, 'Le ruban a passé leur ligne : perdu !');
  else if (S.pt >= TAC.time) { if (S.r < 0) tacWin(S); else tacLose(S, 'La cloche sonne : le ruban est de leur côté.'); }
}

// un pâté : pile sur « hisse », un grand coup (et une onde qui repousse les ratures) ; à contretemps, ça glisse
function tacPress(S) {
  const p = G.p, since = S.bt, until = S.P - S.bt, id = since <= until ? S.beatN : S.beatN + 1, d = Math.min(since, until);
  if (d <= TAC.win) {
    if (id === S.used) return;   // déjà tiré sur ce « hisse »
    S.used = id; S.imp -= TAC.hisse; S.hisses++; G.score += TAC.pts;
    AU.play('tacBien', S.hisses);
    G.rings.push({ x: p.x, y: p.y, t: 0, dur: 0.35, r: TAC.pushR, color: '#c9a25e' });
    for (const e of G.enemies) {
      if (e.dead || e.tacTeam || e.ghost) continue;
      const ex = e.x - p.x, ey = e.y - p.y, ed = Math.hypot(ex, ey) || 1;
      if (ed > TAC.pushR + e.r) continue;
      hurtEnemy(e, TAC.pushDmg * G.S.dmg, 'tac');
      if (!e.isBoss && !(e.pin > 0)) { e.vx += ex / ed * TAC.pushV; e.vy += ey / ed * TAC.pushV; }
    }
    G.cam.shake = Math.max(G.cam.shake, 3);
  } else if (S.slipCd <= 0) {
    S.slipCd = TAC.slipCd; S.imp += TAC.slip; S.slips++;
    AU.play('tacGlisse'); addText(p.x, p.y - 52, 'ça glisse !', C.red, 20);
  }
}

function tacXp(n) {
  G.xp += n;
  while (G.xp >= G.xpNext) { G.xp -= G.xpNext; G.level++; G.xpNext = xpFor(G.level); G.pendingLv++; }
}
// le ruban a passé ta ligne : un cœur, et l'équipe tombe à la renverse
function tacWin(S) {
  const p = G.p, dur = S.pt;
  G.tacs = (G.tacs || 0) + 1; G.score += 600; tacXp(14);
  if (p.hp < p.maxHp) { p.hp++; addText(p.x, p.y - 60, '+ un cœur', C.red, 26); }
  AU.play('tacWin');
  caption('Gagné ! Toute l’équipe des ratures tombe à la renverse !', 3, 'green');
  if (dur <= TAC.fast) {   // gagné vite : cinq lettrines d'or
    caption('Quelle force ! Cinq lettrines d’or', 2.6, 'green');
    const rx = S.cx + S.dx * tacOff(S);
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; G.items.push({ x: rx, y: S.cy, vx: Math.cos(a) * 220, vy: Math.sin(a) * 220, ch: pick(LETTER_POOL), value: 7, rare: true, need: false, t: rnd(TAU), pull: false, rot: rnd(-0.4, 0.4) }); }
  }
  Object.assign(S, { phase: 'chute', pt: 0, win: true, fallI: 0, dur, r: Math.min(S.r, -1) });
  G.nextTac = G.t + (devoirHas('hisse') ? TAC.again / 2 : TAC.again);
  G.tacFxEnd = G.t + S.team.length * TAC.chute + TAC.dizzy + 0.5;
  voisinSay('tac');
}
// la chute en dominos, de la plus proche du ruban à la plus loin
function tacFalls(S) {
  while (S.fallI < S.team.length && S.pt >= S.fallI * TAC.chute) {
    const e = S.team[S.fallI++].e;
    if (e.dead) continue;
    e.tacTeam = false; e.tacFall = G.t; e.tacLean = 0; e.vx = 0; e.vy = 0;
    e.pin = TAC.dizzy; e.tacUntil = G.t + TAC.dizzy; e.x += S.dx * 18;
    hurtEnemy(e, TAC.fallDmg * G.S.dmg, 'tac');
    splat(e.x, e.y + e.r * 0.5, 12, C.pencil, 0.08, 4); addText(e.x, e.y - e.r - 14, 'boum !', C.pencil, 22);
    AU.play('tacBoum', S.fallI);
    G.cam.shake = Math.max(G.cam.shake, 4);
    if (e.dead) G.tacKills = (G.tacKills || 0) + 1;
  }
  for (const m of S.team.slice(S.fallI)) if (!m.e.dead) { const s = tacSlot(S, m.i); m.e.x = s.x; m.e.y = s.y; m.e.pin = Math.max(m.e.pin, 0.3); m.e.tacUntil = G.t + 0.3; }
}
// l'équipe lâche la corde (pin : combien de temps elles restent plantées là)
function tacRelease(S, pin) {
  for (const m of S.team) {
    const e = m.e; if (e.dead || !e.tacTeam) continue;
    e.tacTeam = false; e.tacLean = 0; e.pin = pin; e.tacUntil = G.t + pin;
  }
}
function tacLose(S, msg) {
  const p = G.p;
  AU.play('tacRate');
  caption(msg + ' On rejouera tout à l’heure !', 2.8, 'pink');
  if (S.phase === 'tire') p.vx += S.dx * 520;   // la corde t'entraîne d'un pas
  tacRelease(S, 0.6);
  Object.assign(S, { phase: 'fin', endT: 0, win: false });
  G.nextTac = G.t + (devoirHas('hisse') ? TAC.again / 2 : TAC.again);
}
function tacLeave(S, msg) {
  if (msg) caption(msg, 2.4, 'pink');
  tacRelease(S, 0.2);
  Object.assign(S, { phase: 'fin', endT: 0, win: false });
  G.nextTac = G.t + (devoirHas('hisse') ? TAC.again / 2 : TAC.again);
}

/* ----- la goutte au bout de la corde ----- */
// les entrées : tirer en arrière (on tient), un pâté (on tire), courir vers la corde (on lâche) ; la goutte ne se déplace plus
function tacInput(inp, dt) {
  const S = G.tac; if (!S || !tacAnchored()) return inp;
  if (S.phase === 'chute') return { x: 0, y: 0, dash: false };
  const back = -(inp.x * S.dx + inp.y * S.dy);
  S.hold = back > 0.35;
  S.goT = back < -0.6 ? S.goT + dt : Math.max(0, S.goT - dt * 2);
  if (inp.dash && S.phase === 'tire') S.press = true;
  return { x: 0, y: 0, dash: false };
}
// la goutte reste au bout de la corde, qui avance ou recule avec le ruban
function tacAnchor(p, dt) {
  const S = G.tac; if (!S || !tacAnchored()) return;
  const hx = S.cx + S.dx * (-TAC.D + tacOff(S)), hy = S.cy, k = 1 - Math.exp(-dt * 16);
  p.x = lerp(p.x, hx, k); p.y = lerp(p.y, hy, k); p.vx = 0; p.vy = 0;
  p.face = Math.atan2(S.dy, S.dx);
}

/* ----- le pilote : il va prendre la corde, tire en arrière et fait un pâté sur chaque « hisse » ----- */
// aux parties impaires, il rate les cinq premiers « hisse » (et ne tient même plus) : on voit le ruban filer de l'autre côté, puis revenir
function tacBot() {
  const S = G.tac; if (!S || !tacAnchored()) return null;
  const lazy = S.n % 2 === 1 && S.beatN <= 5;
  if (lazy && S.phase === 'tire') return { x: 0, y: 0, dash: false };   // distrait : il ne tire même plus
  const dash = S.phase === 'tire' && S.used !== S.beatN && S.bt < 0.06;
  return { x: -S.dx, y: -S.dy, dash };
}
const tacTarget = () => G.tac && G.tac.phase === 'pose' && !tacOthers() ? G.tac.h : null;
const tacGoing = () => { const X = tacTarget(); return !!X && Math.hypot(X.x - G.p.x, X.y - G.p.y) < 240; };
const tacPulls = rn => !!G.tac && rn === G.tac.h;

/* ----- dessin ----- */
// la corde de chanvre : un contour sombre, le chanvre, et la torsade qui glisse quand la corde bouge
function tacRope(S, ax, ay, bx, by, sag) {
  const n = 24, px = -(by - ay), py = bx - ax, pl = Math.hypot(px, py) || 1, nx = px / pl, ny = py / pl;
  ctx.beginPath();
  for (let i = 0; i <= n; i++) {
    const t = i / n, w = sag(t), x = lerp(ax, bx, t) + nx * w, y = lerp(ay, by, t) + ny * w;
    if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
  }
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = '#6e5028'; ctx.lineWidth = 10; ctx.stroke();
  ctx.strokeStyle = '#d4b075'; ctx.lineWidth = 6.5; ctx.stroke();
  ctx.strokeStyle = '#9c7743'; ctx.lineWidth = 6.5; ctx.setLineDash([3, 7]); ctx.lineDashOffset = -tacOff(S) * S.dx; ctx.stroke();
  ctx.restore();
}
// le ruban rouge noué au milieu, ses deux pans qui flottent
function tacRibbon(x, y) {
  const f = Math.sin(G.time * 7), g = Math.sin(G.time * 5.3 + 1);
  ctx.save(); ctx.fillStyle = '#d9342b'; ctx.strokeStyle = '#7a1510'; ctx.lineWidth = 1.4;
  for (const [s, w] of [[-1, f], [1, g]]) {
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + s * 10 + w * 4, y + 16, x + s * 6 + w * 7, y + 30);
    ctx.lineTo(x + s * 13 + w * 7, y + 27);
    ctx.quadraticCurveTo(x + s * 15 + w * 4, y + 13, x, y);
    ctx.fill(); ctx.stroke();
  }
  ctx.beginPath(); ctx.ellipse(x, y, 8, 6, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.restore();
}
// par terre : les trois traits de craie, la corde et le ruban
function drawTacGround() {
  const S = G.tac; if (!S) return;
  const v = viewRect(), m = 700;
  if (S.cx < v.x0 - m || S.cx > v.x1 + m || S.cy < v.y0 - m || S.cy > v.y1 + m) return;
  const a = S.phase === 'fin' ? clamp(1 - S.endT / TAC.away, 0, 1) : S.phase === 'pose' ? Math.min(1, S.pt * 3) : 1;
  ctx.save(); ctx.globalAlpha = a;
  ctx.lineCap = 'round'; ctx.lineWidth = 4;
  for (const [o, col, dash] of [[-TAC.L, '#2f9a52', []], [0, C.pencil, [6, 8]], [TAC.L, C.red, []]]) {   // ta ligne, le milieu, leur ligne
    const x = S.cx + S.dx * o;
    ctx.strokeStyle = col; ctx.globalAlpha = a * 0.7; ctx.setLineDash(dash);
    ctx.beginPath(); ctx.moveTo(x, S.cy - 58); ctx.lineTo(x, S.cy + 58); ctx.stroke();
  }
  ctx.setLineDash([]); ctx.globalAlpha = a;
  for (const m of S.team) {   // l'équipe des ratures : un rond rouge à leurs pieds, comme un dossard
    const e = m.e; if (e.dead || !e.tacTeam) continue;
    ctx.fillStyle = 'rgba(217,52,43,0.16)'; ctx.strokeStyle = 'rgba(217,52,43,0.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(e.x, e.y + e.r * 0.55, e.r + 10, (e.r + 10) * 0.42, 0, 0, TAU); ctx.fill(); ctx.stroke();
  }
  const off = tacOff(S), held = tacAnchored();
  const ax = held ? G.p.x : S.cx + S.dx * (-TAC.D + off), ay = held ? G.p.y : S.cy;
  const bx = S.cx + S.dx * (tacFar() - TAC.L + off), by = S.cy;
  const shake = S.surge > 0 ? 2.5 : 0, slack = S.phase === 'pose' ? 9 : S.phase === 'fin' || (S.phase === 'chute' && S.fallI >= S.team.length) ? 12 : 0;
  tacRope(S, ax, ay, bx, by, t => slack * Math.sin(t * Math.PI * 4 + S.wob) + shake * Math.sin(t * Math.PI) * Math.sin(G.time * 45));
  ctx.fillStyle = '#b58c52'; ctx.strokeStyle = '#6e5028'; ctx.lineWidth = 1.6;   // les nœuds au bout
  ctx.beginPath(); ctx.arc(bx, by, 8, 0, TAU); ctx.fill(); ctx.stroke();
  if (!held) { ctx.beginPath(); ctx.arc(ax, ay, 8, 0, TAU); ctx.fill(); ctx.stroke(); }
  tacRibbon(S.cx + S.dx * off, S.cy);
  if (S.phase === 'pose') {   // un rond doré : prends ce bout-là
    ctx.strokeStyle = C.gold; ctx.globalAlpha = a * (0.45 + 0.3 * Math.sin(G.time * 5)); ctx.lineWidth = 3; ctx.setLineDash([6, 6]);
    ctx.beginPath(); ctx.arc(S.h.x, S.h.y, 42, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.restore();
}
// au-dessus : le rond qui se resserre jusqu'au « hisse », le « Oh… » et le « HISSE ! », la jauge du ruban et le temps
function drawTac() {
  drawTacStars();
  const S = G.tac; if (!S) return;
  if (S.phase === 'tire' || S.phase === 'chute' || (S.phase === 'appel' && S.pt > TAC.appel * 0.7)) drawTacHands(S);
  if (S.phase !== 'tire') return;
  const p = G.p, u = clamp(S.bt / S.P, 0, 1);
  ctx.save();
  ctx.strokeStyle = C.gold; ctx.lineWidth = 3; ctx.globalAlpha = 0.25 + 0.6 * u;
  ctx.beginPath(); ctx.arc(p.x, p.y, 20 + 74 * (1 - u), 0, TAU); ctx.stroke();
  if (S.callT < 0.2 && S.call === 'hisse') { ctx.globalAlpha = 1 - S.callT / 0.2; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(p.x, p.y, 20, 0, TAU); ctx.stroke(); }
  ctx.restore();
  if (S.call && S.callT < 0.55) {
    const k = S.callT / 0.55, al = 1 - k * k;
    if (S.call === 'hisse') txt('HISSE !', p.x, p.y - 74 - k * 10, 34 * (1 + 0.25 * Math.max(0, 1 - S.callT * 8)), { color: C.ink, hl: C.hl, alpha: al });
    else txt('Oh…', p.x, p.y - 70, 26, { color: C.pencil, alpha: al });
  }
  const gx = p.x, gy = p.y + 50, half = 62;   // la jauge : ta ligne (verte) du côté de la goutte, la leur (rouge) de l'autre
  ctx.save(); ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(109,109,116,0.45)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(gx - half, gy); ctx.lineTo(gx + half, gy); ctx.stroke();
  for (const [o, col] of [[-half, '#2f9a52'], [0, C.pencil], [half, C.red]]) { ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(gx + o * S.dx, gy - 7); ctx.lineTo(gx + o * S.dx, gy + 7); ctx.stroke(); }
  ctx.fillStyle = '#d9342b'; ctx.beginPath(); ctx.arc(gx + clamp(S.r, -1, 1) * half * S.dx, gy, 6, 0, TAU); ctx.fill();
  const left = clamp(1 - S.pt / TAC.time, 0, 1);
  ctx.strokeStyle = left < 0.25 ? C.red : C.gold; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(gx - 34, gy + 16); ctx.lineTo(gx - 34 + 68 * left, gy + 16); ctx.stroke();
  ctx.restore();
}
// deux petites mains de papier serrées sur la corde, devant chaque rature de l'équipe (et des traits d'effort quand elles tirent fort)
function drawTacHands(S) {
  ctx.save(); ctx.fillStyle = '#f6dcc0'; ctx.strokeStyle = C.graphite; ctx.lineWidth = 1.4;
  for (const m of S.team) {
    const e = m.e; if (e.dead || !e.tacTeam) continue;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(e.x + s * (e.r * 0.55 + 5), S.cy, 6, 0, TAU); ctx.fill(); ctx.stroke(); }
    if (S.surge > 0) {
      ctx.save(); ctx.strokeStyle = C.red; ctx.lineWidth = 2; ctx.lineCap = 'round';
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(e.x + S.dx * (e.r + 4), e.y + s * 7); ctx.lineTo(e.x + S.dx * (e.r + 14), e.y + s * 12); ctx.stroke(); }
      ctx.restore();
    }
  }
  ctx.restore();
}
// les ratures tombées voient trente-six chandelles : trois étoiles qui tournent au-dessus
function drawTacStars() {
  if (!(G.tacFxEnd > G.t)) return;
  ctx.save(); ctx.fillStyle = C.gold; ctx.strokeStyle = '#8a6410'; ctx.lineWidth = 1;
  for (const e of G.enemies) {
    if (e.dead || !e.tacFall || !(e.tacUntil > G.t)) continue;
    for (let i = 0; i < 3; i++) {
      const a = G.time * 4 + i / 3 * TAU, x = e.x + Math.cos(a) * (e.r + 6), y = e.y - e.r - 12 + Math.sin(a) * 5;
      ctx.beginPath();
      for (let j = 0; j < 10; j++) { const rr = j % 2 ? 2.4 : 5.5, b = j / 10 * TAU - Math.PI / 2; ctx.lineTo(x + Math.cos(b) * rr, y + Math.sin(b) * rr); }
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }
  ctx.restore();
}
// penchée en arrière sur la corde, ou tombée à la renverse (lu par drawEnemy)
function tacTilt(e) {
  if (e.tacFall && e.tacUntil > G.t) return (e.tacSide || 1) * 1.25 * ease((G.t - e.tacFall) / 0.22);
  return e.tacTeam && e.tacUntil > G.t ? e.tacLean || 0 : 0;
}
function drawTacArrow() {
  if (G.state !== 'play') return;
  const S = G.tac; if (S && S.phase === 'pose') edgeArrow(S.h.x, S.h.y);
}
