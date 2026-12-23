'use strict';
// Les chaises musicales (itération 51) : sur toutes les pages, un tourne-disque géant se pose par terre, et quatre chaises
// d'école sont posées sur le disque, le dossier vers le milieu. On s'approche, et des ratures mettent leur chapeau de fête pour jouer.
// Tant que la musique joue, tout le monde tourne autour du disque (on ne peut pas monter dessus). La musique s'arrête pour de vrai
// (celle de la page se tait aussi) : vite, une chaise ! Celle qui reste debout est éliminée, et on retire une chaise.
// La dernière chaise gagnée, le disque s'envole comme un frisbee et fait trois grandes boucles à travers les ratures.
// Une mécanique neuve : guetter un signal qu'on ne peut pas prévoir (le silence), puis la course. Les noms commencent par `chz` / `CHZ`.

const CHZ = { first: 125, firstPouce: 40, again: 70, wait: 40, d0: 400, d1: 540, edge: 380, join: 64,
  RR: 118, RS: 74, RW: 170, fence: 16, n: 4, minTeam: 3, callR: 1100, appel: 1.6, approach: 700, back: 380,
  spin: 0.55, walk: 0.8, musique: [3.4, 6.8], musique1: [4.8, 7.4], react: [0.26, 0.48], run: 320, seat: 30, stopMax: 6,
  assis: 1.5, away: 1.4, lost: 520, lostT: 1.6, push: 520, pts: 150, botReact: 0.24,
  disqueT: 3.4, disqueR: 430, disqueSize: 52, disqueHit: 40, disqueBoss: 120, disqueCd: 0.45 };
const CHZ_PHASES = ['pose', 'appel', 'musique', 'stop', 'assis', 'fin'];
const CHZ_COULEURS = [['#d9342b', '#8e1d17'], ['#2f6fd0', '#1b3f7a'], ['#2f9a52', '#1a5a2f'], ['#e2a21b', '#8a6410']];   // les chaises d'école : le siège, et le tube de métal
const CHZ_CHAPEAUX = [['#ff7eb6', '#fff27a'], ['#7ec8ff', '#ff9a52'], ['#a6f07e', '#c48bff'], ['#ffd34e', '#ff6b6b']];
const CHZ_BASSES = [130.81, 130.81, 98, 98, 130.81, 174.61, 98, 130.81];
VOISIN_SAYS.chz = ['Tourne, tourne… et attention au silence !', 'Vite, une chaise !', 'Garde-moi une place !', 'La musique va s’arrêter, je le sens…'];

// l'air des chaises musicales (un air original en do majeur, une ritournelle de goûter d'anniversaire), un temps par case,
// une ou deux croches ; 0 = silence. Il se coupe au milieu d'une phrase, comme pour de vrai.
AU.CHAISES = [[659.25, 587.33], [523.25], [587.33, 659.25], [698.46], [783.99], [783.99], [659.25], 0,
  [698.46, 659.25], [587.33], [659.25, 587.33], [523.25], [587.33], [392], [587.33], 0,
  [659.25, 587.33], [523.25], [587.33, 659.25], [698.46], [783.99], [880], [783.99, 698.46], [659.25],
  [698.46], [587.33], [493.88], [587.33], [523.25], [659.25], [523.25], 0];
AU.chzBeat = function (when, s) {
  const beat = this.BEAT, i = s % 32, root = CHZ_BASSES[Math.floor(i / 4)];
  if (i % 2 === 0) this.tone(root, beat * 0.8, { type: 'triangle', vol: 0.16, when, dest: this.mus, attack: 0.005 });
  else [2, 2.52, 3].forEach((m, j) => this.tone(root * m, beat * 0.35, { type: 'square', vol: 0.014, when: when + j * 0.01, dest: this.mus, attack: 0.002 }));
  this.tone(1760, 0.03, { type: 'sine', vol: 0.012, when, dest: this.mus, attack: 0.001 });   // le tic-tac du tourne-disque
  const n = this.CHAISES[i];
  if (n) n.forEach((f, j) => this.tone(f, beat * (n.length > 1 ? 0.45 : 0.85), { type: 'triangle', vol: 0.09, when: when + j * beat / 2, dest: this.mus, attack: 0.004 }));
};

const chzWrap = a => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };
const chzSeat = (S, c) => { const a = S.rot + c.a; return { x: S.cx + Math.cos(a) * CHZ.RS, y: S.cy + Math.sin(a) * CHZ.RS, a }; };
const chzFree = S => S.chairs.filter(c => !c.who);
const chzPlaying = () => !!G.chz && G.chz.phase !== 'pose' && G.chz.phase !== 'fin';
const chzSeated = () => !!G.chz && !!G.chz.pSeat && (G.chz.phase === 'stop' || G.chz.phase === 'assis');
function chzOthers() {
  return (G.colo && !G.colo.end) || (G.cerf && G.cerf.phase !== 'pose') || (G.scoub && G.scoub.phase === 'tresse') || (G.coc && G.coc.phase !== 'pose') || (G.cache && G.cache.phase !== 'fin') || (G.bil && G.bil.phase !== 'fin') || jacPlaying() || tacPlaying() || chpPlaying() || frtPlaying() || chfPlaying();
}
const chzBusy = () => G.boss || chzOthers();
// la musique de la page : l'air des chaises tant qu'on tourne, et le silence quand il s'arrête (lu par musicChapter)
function chzMusic() {
  const S = G.chz; if (!S || (G.state !== 'play' && G.state !== 'levelup')) return null;
  if (S.phase === 'appel' || S.phase === 'musique') return 'chz';
  if (S.phase === 'stop' || S.phase === 'assis') return 'stop';
  return null;
}

// le tourne-disque se pose par terre, assez loin, à l'écart des bords (near : distance imposée, pour le montage)
function startChz(near) {
  const p = G.p, m = CHZ.edge;
  let cx = p.x, cy = p.y;
  for (let k = 0; k < 30; k++) {
    const a = rnd(TAU), d = near || rnd(CHZ.d0, CHZ.d1);
    cx = clamp(p.x + Math.cos(a) * d, m, WORLD.w - m); cy = clamp(p.y + Math.sin(a) * d, m, WORLD.h - m);
    if (Math.hypot(cx - p.x, cy - p.y) > CHZ.RR + CHZ.join + 40) break;
  }
  G.chzN = (G.chzN || 0) + 1;
  G.chz = { phase: 'pose', pt: 0, n: G.chzN, cx, cy, rot: rnd(TAU), walkA: 0, round: 0, musT: 0, firsts: 0, rounds: 0,
    chairs: [0, 1, 2, 3].map(k => ({ a: k / 4 * TAU, aT: k / 4 * TAU, col: k, who: null })), team: [], gone: [],
    pSeat: null, ppx: p.x, ppy: p.y, lostT: 0, fenceSaid: false, arm: 0, win: false, endT: 0, goal: { x: cx, y: cy }, stopT: -9 };
  AU.play('chzNew');
  if (!G.chzSeen) { G.chzSeen = true; caption('Un tourne-disque géant, quatre chaises d’école : les chaises musicales !', 3.2, 'hl'); caption('Approche-toi du disque…', 2.6, 'hl'); }
  else caption('Le tourne-disque est revenu : on rejoue aux chaises musicales ?', 2.4, 'hl');
}

function stepChz(dt) {
  if (G.nextChz == null) G.nextChz = devoirHas('chaises') ? CHZ.firstPouce : CHZ.first;
  stepChzDisque(dt);
  const S = G.chz;
  if (!S) {
    if (G.t >= G.nextChz && G.state === 'play') { if (chzBusy()) G.nextChz = G.t + 6; else startChz(); }
    return;
  }
  S.pt += dt;
  for (const g of S.gone) g.t += dt;
  S.gone = S.gone.filter(g => g.t < 0.6);
  for (const c of S.chairs) c.a += chzWrap(c.aT - c.a) * Math.min(1, dt * 4);
  S.arm = clamp(S.arm + (S.phase === 'musique' || S.phase === 'appel' ? -dt : dt) * 3, 0, 1);   // le bras du tourne-disque se lève quand la musique s'arrête
  if (S.phase === 'fin') { S.endT += dt; if (S.endT >= CHZ.away) G.chz = null; return; }
  if (G.boss) { chzLeave(S, S.phase === 'pose' ? 'Le patron arrive : on range le tourne-disque.' : 'Le patron arrive : tout le monde se lève !'); return; }
  S.team = S.team.filter(m => !m.e.dead);
  if (S.phase === 'pose') {
    const p = G.p;
    if (Math.hypot(p.x - S.cx, p.y - S.cy) < CHZ.RR + CHZ.join && !chzOthers()) chzJoin(S);
    else if (S.pt >= CHZ.wait) chzLeave(S, 'Personne ne veut danser : on range le tourne-disque.');
    return;
  }
  if (S.phase === 'appel' || S.phase === 'musique') {
    const p = G.p, d = Math.hypot(p.x - S.cx, p.y - S.cy);
    S.lostT = d > CHZ.RR + CHZ.lost ? S.lostT + dt : 0;
    if (S.lostT >= CHZ.lostT) { chzLose(S, 'Tu as quitté la ronde…'); return; }
    S.rot += CHZ.spin * dt * (S.phase === 'musique' ? 1 : 0.4); S.walkA += CHZ.walk * dt;
    chzDance(S, dt, S.phase === 'appel' ? CHZ.approach : CHZ.back);
    if (S.phase === 'appel' && S.pt >= CHZ.appel) chzRound(S);
    else if (S.phase === 'musique' && S.pt >= S.musT) chzStop(S);
    return;
  }
  if (S.phase === 'stop') { chzRush(S, dt); return; }
  if (S.phase === 'assis') {
    chzSit(S);
    if (S.pt >= CHZ.assis) { if (!S.team.length) chzWin(S); else chzNext(S); }
  }
}

// on s'approche : jusqu'à quatre ratures mettent leur chapeau de fête et viennent danser (s'il en manque, d'autres accourent)
function chzJoin(S) {
  const R2 = CHZ.callR * CHZ.callR;
  const list = G.enemies.filter(e => !e.dead && !e.isBoss && !e.ghost && !ERRANTES.has(e.type) && !(e.pin > 0) && !(e.fall > 0) && (e.x - S.cx) ** 2 + (e.y - S.cy) ** 2 < R2)
    .sort((a, b) => ((a.x - S.cx) ** 2 + (a.y - S.cy) ** 2) - ((b.x - S.cx) ** 2 + (b.y - S.cy) ** 2)).slice(0, CHZ.n);
  for (let k = 0; list.length < CHZ.minTeam && k < CHZ.n; k++) {
    let type = CH().pick(G.t, rand());
    if (!ETYPES[type] || ETYPES[type].boss || ERRANTES.has(type)) type = 'gribouillis';
    const a = rnd(TAU), x = clamp(S.cx + Math.cos(a) * 620, 40, WORLD.w - 40), y = clamp(S.cy + Math.sin(a) * 620, 40, WORLD.h - 40);
    list.push(spawnEnemy(type, x, y));
  }
  S.team = list.map((e, i) => ({ e, i, a: Math.atan2(e.y - S.cy, e.x - S.cx), chair: null, react: 0, spd: 1, hat: (S.n + i) % CHZ_CHAPEAUX.length }));
  for (const m of S.team) { m.e.chzTeam = true; m.e.vx = 0; m.e.vy = 0; m.e.pin = Math.max(m.e.pin || 0, 0.6); m.e.chzUntil = G.t + 0.6; }
  while (S.chairs.length > S.team.length) S.chairs.pop();
  chzSpread(S);
  Object.assign(S, { phase: 'appel', pt: 0, round: 0 });
  AU.play('chzJoin'); voisinSay('chz');
  caption('Les ratures mettent leur chapeau de fête : on joue !', 2.4, 'pink');
}
function chzSpread(S) { S.chairs.forEach((c, k) => { c.aT = c.a + chzWrap(k / S.chairs.length * TAU - c.a); }); }
function chzHold(e, s) { e.vx = 0; e.vy = 0; e.pin = Math.max(e.pin || 0, s); e.chzUntil = G.t + s; }
// tant que la musique joue : les ratures tournent autour du disque, à la queue leu leu
function chzDance(S, dt, speed) {
  const n = S.team.length;
  S.team.forEach((m, i) => {
    const e = m.e, want = S.walkA + i / Math.max(1, n) * TAU;
    m.a += chzWrap(want - m.a) * Math.min(1, dt * 2.5);
    const tx = S.cx + Math.cos(m.a) * CHZ.RW, ty = S.cy + Math.sin(m.a) * CHZ.RW, dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy);
    const step = Math.min(d, speed * dt);
    if (d > 0.01) { e.x += dx / d * step; e.y += dy / d * step; }
    chzHold(e, 0.5);
  });
}
// une nouvelle manche : la musique repart, les chaises se resserrent
function chzRound(S) {
  S.round++; S.rounds++;
  const r = S.round === 1 ? CHZ.musique1 : CHZ.musique;
  Object.assign(S, { phase: 'musique', pt: 0, musT: rnd(r[0], r[1]), fenceSaid: false, pSeat: null });
  for (const c of S.chairs) c.who = null;
  for (const m of S.team) m.chair = null;
  if (S.round === 1) caption('Tant que la musique joue, on tourne autour des chaises…', 3, 'green');
  else caption(`${S.chairs.length === 1 ? 'Plus qu’une chaise' : 'Encore ' + S.chairs.length + ' chaises'} : la musique repart !`, 2.4, 'hl');
}
// la musique s'arrête (pour de vrai) : chacune va réagir, plus ou moins vite
function chzStop(S) {
  Object.assign(S, { phase: 'stop', pt: 0, stopT: G.t, firstSeat: null, ppx: G.p.x, ppy: G.p.y });
  for (const m of S.team) { m.react = rnd(CHZ.react[0], CHZ.react[1]); m.spd = clamp(rnd(0.88, 1.12) * 18 / Math.max(12, m.e.r), 0.75, 1.2); m.tgt = null; }
  AU.play('chzStop');
  G.cam.shake = Math.max(G.cam.shake, 4);
  if (!G.chzStopSeen) { G.chzStopSeen = true; caption('Silence ! Vite, assieds-toi sur une chaise libre !', 2.6, 'pink'); }
}
// la course aux chaises
function chzRush(S, dt) {
  const p = G.p;
  if (!S.pSeat) {
    for (const c of chzFree(S)) {
      const s = chzSeat(S, c);
      if (segDist(s.x, s.y, S.ppx, S.ppy, p.x, p.y) < CHZ.seat) { chzSitDown(S, c); break; }
    }
  }
  S.ppx = p.x; S.ppy = p.y;
  for (const m of S.team) {
    const e = m.e;
    if (m.chair) { const s = chzSeat(S, m.chair); e.x = s.x; e.y = s.y; chzHold(e, 0.5); continue; }
    chzHold(e, 0.5);
    if (S.pt < m.react) continue;
    if (!m.tgt || m.tgt.who) {   // la chaise visée est prise : on en cherche une autre
      let best = null, bd = 1e9;
      for (const c of chzFree(S)) { const s = chzSeat(S, c), d = Math.hypot(s.x - e.x, s.y - e.y); if (d < bd) { bd = d; best = c; } }
      m.tgt = best;
      if (!best) continue;
    }
    const s = chzSeat(S, m.tgt), dx = s.x - e.x, dy = s.y - e.y, d = Math.hypot(dx, dy), step = CHZ.run * m.spd * dt;
    if (d <= step + 4) {
      e.x = s.x; e.y = s.y; m.tgt.who = m; m.chair = m.tgt;
      AU.play('chzPrise', S.chairs.length);
      if (!S.firstSeat) S.firstSeat = m;
    } else { e.x += dx / d * step; e.y += dy / d * step; }
  }
  if (S.chairs.every(c => c.who) || S.pt >= CHZ.stopMax) chzResolve(S);
}
function chzSitDown(S, c) {
  const p = G.p;
  c.who = 'p'; S.pSeat = c;
  if (!S.firstSeat) { S.firstSeat = 'p'; S.firsts++; }
  p.vx = 0; p.vy = 0;
  AU.play('chzAssis');
  addText(p.x, p.y - 50, S.firstSeat === 'p' ? 'la première !' : 'assise !', C.ink, 24);
}
// tout le monde est assis : celle qui reste debout est éliminée (ou c'est toi…)
function chzResolve(S) {
  const p = G.p;
  if (!S.pSeat) { chzLose(S, 'Plus de chaise pour toi : tu restes debout !'); return; }
  G.score += CHZ.pts;
  for (const m of S.team.filter(t => !t.chair)) {
    const e = m.e;
    e.chzTeam = false; e.chzUntil = 0; e.pin = 0;
    hurtEnemy(e, e.hp + 9999, 'chz');
    if (e.dead) G.chzKills = (G.chzKills || 0) + 1;
    G.chzOut = (G.chzOut || 0) + 1;
    splat(e.x, e.y, 18, C.red, 0.1, 6); addText(e.x, e.y - e.r - 16, 'éliminée !', C.red, 24);
    AU.play('chzOut');
  }
  S.team = S.team.filter(m => m.chair && !m.e.dead);
  addText(p.x, p.y - 74, `+ ${CHZ.pts}`, C.gold, 20);
  Object.assign(S, { phase: 'assis', pt: 0 });
}
// assis : on garde sa place jusqu'à la manche suivante
function chzSit(S) {
  for (const m of S.team) { if (m.chair) { const s = chzSeat(S, m.chair); m.e.x = s.x; m.e.y = s.y; } chzHold(m.e, 0.5); }
}
// on retire une chaise, tout le monde se lève, et la musique repart
function chzNext(S) {
  while (S.chairs.length > S.team.length && S.chairs.length > 1) {
    const k = Math.floor(rand() * S.chairs.length), c = S.chairs[k], s = chzSeat(S, c);
    S.gone.push({ x: s.x, y: s.y, a: s.a, col: c.col, t: 0 });
    S.chairs.splice(k, 1);
    AU.play('chzChaise');
  }
  for (const m of S.team) m.a = Math.atan2(m.e.y - S.cy, m.e.x - S.cx);
  chzSpread(S);
  chzRound(S);
}

function chzXp(n) {
  G.xp += n;
  while (G.xp >= G.xpNext) { G.xp -= G.xpNext; G.level++; G.xpNext = xpFor(G.level); G.pendingLv++; }
}
// la dernière chaise : un cœur, et le disque s'envole comme un frisbee
function chzWin(S) {
  const p = G.p;
  G.chzs = (G.chzs || 0) + 1; G.score += 600; chzXp(14);
  if (p.hp < p.maxHp) { p.hp++; addText(p.x, p.y - 60, '+ un cœur', C.red, 26); }
  AU.play('chzWin');
  caption('Tu as la dernière chaise ! Le disque s’envole…', 3, 'green');
  if (S.firsts >= S.rounds && S.rounds >= 3) {   // la première assise à chaque manche : cinq lettrines d'or
    caption('La plus rapide à chaque manche ! Cinq lettrines d’or', 2.6, 'green');
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; G.items.push({ x: S.cx, y: S.cy, vx: Math.cos(a) * 220, vy: Math.sin(a) * 220, ch: pick(LETTER_POOL), value: 7, rare: true, need: false, t: rnd(TAU), pull: false, rot: rnd(-0.4, 0.4) }); }
  }
  G.chzDisque = { t: 0, sx: S.cx, sy: S.cy, a0: rnd(TAU), rot: S.rot, kills: 0 };
  Object.assign(S, { phase: 'fin', endT: 0, win: true, pSeat: null });
  G.nextChz = G.t + (devoirHas('chaises') ? CHZ.again / 2 : CHZ.again);
  voisinSay('chz');
}
// les ratures se lèvent (pin : combien de temps elles restent plantées là, sans rien sentir)
function chzRelease(S, pin) {
  for (const m of S.team) { const e = m.e; if (e.dead) continue; e.chzTeam = false; e.pin = pin; e.chzUntil = G.t + pin; }
  S.team = [];
}
function chzLose(S, msg) {
  AU.play('chzRate');
  caption(msg + ' On rejouera tout à l’heure !', 2.8, 'pink');
  chzRelease(S, 0.6);
  Object.assign(S, { phase: 'fin', endT: 0, win: false, pSeat: null });
  G.nextChz = G.t + (devoirHas('chaises') ? CHZ.again / 2 : CHZ.again);
}
function chzLeave(S, msg) {
  if (msg) caption(msg, 2.4, 'pink');
  chzRelease(S, 0.2);
  Object.assign(S, { phase: 'fin', endT: 0, win: false, pSeat: null });
  G.nextChz = G.t + (devoirHas('chaises') ? CHZ.again / 2 : CHZ.again);
}

// le disque-frisbee : trois grandes boucles (une rose à trois pétales) autour de la goutte, qui frappent tout ce qu'elles croisent
function chzDisquePos(D) {
  const p = G.p, u = clamp(D.t / CHZ.disqueT, 0, 1), th = Math.PI * u, r = CHZ.disqueR * Math.sin(3 * th);
  const x = p.x + Math.cos(th + D.a0) * r, y = p.y + Math.sin(th + D.a0) * r, k = ease(D.t / 0.3);
  return { x: lerp(D.sx, x, k), y: lerp(D.sy, y, k) };
}
function stepChzDisque(dt) {
  const D = G.chzDisque; if (!D) return;
  D.t += dt; D.rot += dt * 14;
  if (D.t >= CHZ.disqueT) { G.chzDisque = null; return; }
  const q = chzDisquePos(D), R = CHZ.disqueSize + 6;
  if (Math.floor((D.t - dt) / 0.5) !== Math.floor(D.t / 0.5)) AU.play('chzDisque');
  for (const e of G.enemies) {
    if (e.dead || e.ghost || e.chzHitT > G.t) continue;
    if ((e.x - q.x) ** 2 + (e.y - q.y) ** 2 > (R + e.r) ** 2) continue;
    e.chzHitT = G.t + CHZ.disqueCd;
    hurtEnemy(e, (e.isBoss ? CHZ.disqueBoss : CHZ.disqueHit) * G.S.dmg, 'chz');
    AU.play('chzHit', D.kills);
    if (e.dead) { D.kills++; G.chzKills = (G.chzKills || 0) + 1; }
  }
  for (const b of G.ebul) if ((b.x - q.x) ** 2 + (b.y - q.y) ** 2 < R * R) b.life = 0;   // le disque avale les coups ennemis
}

/* ----- la goutte autour du disque ----- */
// assise : on ne bouge plus ; pendant la musique, on ne peut pas monter sur le disque
function chzInput(inp) {
  const S = G.chz; if (!S) return inp;
  if (chzSeated()) return { x: 0, y: 0, dash: false };
  if (S.phase === 'musique' && !S.fenceSaid) {
    const p = G.p, dx = S.cx - p.x, dy = S.cy - p.y, d = Math.hypot(dx, dy) || 1;
    if (d < CHZ.RR + CHZ.fence + p.r + 6 && (inp.x * dx + inp.y * dy) / d > 0.6) {
      S.fenceSaid = true; AU.play('chzFence');
      addText(p.x, p.y - 56, 'pas avant le silence !', C.red, 20);
    }
  }
  return inp;
}
function chzAnchor(p, dt) {
  const S = G.chz; if (!S) return;
  if (chzSeated()) {
    const s = chzSeat(S, S.pSeat), k = 1 - Math.exp(-dt * 18);
    p.x = lerp(p.x, s.x, k); p.y = lerp(p.y, s.y, k); p.vx = 0; p.vy = 0; p.face = s.a;
    return;
  }
  if (S.phase !== 'appel' && S.phase !== 'musique') return;
  const dx = p.x - S.cx, dy = p.y - S.cy, d = Math.hypot(dx, dy), min = CHZ.RR + CHZ.fence + p.r;
  if (d >= min) return;
  const nx = d > 1 ? dx / d : 1, ny = d > 1 ? dy / d : 0, out = Math.min(min - d, CHZ.push * dt + Math.max(0, min - 30 - d));
  p.x += nx * out; p.y += ny * out;
  const vn = p.vx * nx + p.vy * ny; if (vn < 0) { p.vx -= vn * nx; p.vy -= vn * ny; }
}

/* ----- le pilote : il tourne autour du disque en esquivant, puis fonce sur la chaise libre la plus proche (un pâté s'il le faut) ----- */
function chzBot() {
  const S = G.chz; if (!S) return null;
  if (chzSeated()) return { x: 0, y: 0, dash: false };
  if (S.phase !== 'stop' || S.pt < CHZ.botReact) return null;
  const c = chzBotChair(S); if (!c) return null;
  const p = G.p, s = chzSeat(S, c), dx = s.x - p.x, dy = s.y - p.y, d = Math.hypot(dx, dy) || 1;
  return { x: dx / d, y: dy / d, dash: d > 80 && p.dashCd <= 0 };
}
function chzBotChair(S) {
  const p = G.p;
  const list = chzFree(S).map(c => { const s = chzSeat(S, c); return { c, d: Math.hypot(s.x - p.x, s.y - p.y), s }; }).sort((a, b) => a.d - b.d);
  for (const o of list) {
    const rival = S.team.some(m => !m.chair && m.tgt === o.c && S.pt >= m.react && Math.hypot(m.e.x - o.s.x, m.e.y - o.s.y) < o.d * 0.8);
    if (!rival) return o.c;
  }
  return list.length ? list[0].c : null;
}
// le but : le disque à rejoindre, puis un point de la ronde, un peu devant soi
function chzTarget() {
  const S = G.chz; if (!S) return null;
  if (S.phase === 'pose') { if (chzOthers()) return null; S.goal.x = S.cx; S.goal.y = S.cy; return S.goal; }
  if (S.phase !== 'appel' && S.phase !== 'musique') return null;
  // il suit la chaise la plus proche, qui tourne avec le disque (il faut marcher pour rester à côté)
  const p = G.p, pa = Math.atan2(p.y - S.cy, p.x - S.cx), R = CHZ.RR + CHZ.fence + p.r + 12;
  let a = pa + 0.5, bd = 9;
  for (const c of S.chairs) { const d = Math.abs(chzWrap(S.rot + c.a - pa)); if (d < bd) { bd = d; a = S.rot + c.a + 0.12; } }
  if (Math.abs(chzWrap(a - pa)) > 0.5) a = pa + 0.5 * Math.sign(chzWrap(a - pa));
  S.goal.x = S.cx + Math.cos(a) * R; S.goal.y = S.cy + Math.sin(a) * R;
  return S.goal;
}
const chzGoing = () => !!G.chz && G.chz.phase === 'pose' && !chzOthers() && Math.hypot(G.chz.cx - G.p.x, G.chz.cy - G.p.y) < 340;
const chzPulls = rn => !!G.chz && rn === G.chz.goal;
// les danseuses ne mordent pas, et la plume ne les vise pas
const chzSafe = e => e.chzUntil > G.t;
// elles sautillent en dansant (lu par drawEnemy)
function chzHopY(e) {
  const S = G.chz; if (!S || !e.chzTeam || !(e.chzUntil > G.t) || (S.phase !== 'musique' && S.phase !== 'appel')) return 0;
  return Math.abs(Math.sin(G.time * 7 + e.id * 1.3)) * 7;
}

/* ----- dessin ----- */
// une chaise d'école vue de dessus : quatre pieds, le siège de couleur, le dossier tourné vers le milieu du disque
function chzChair(x, y, a, col, k = 1, alpha = 1) {
  const [seat, tube] = CHZ_COULEURS[col % CHZ_COULEURS.length];
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(k * 1.2, k * 1.2); ctx.globalAlpha *= alpha;
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(-15, -13, 32, 32);
  ctx.fillStyle = tube; for (const [lx, ly] of [[-14, -14], [-14, 14], [14, -14], [14, 14]]) { ctx.beginPath(); ctx.arc(lx, ly, 3.2, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#c99a5e'; ctx.strokeStyle = '#7d5a2c'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.roundRect(-13, -14, 27, 28, 5); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(125,90,44,0.45)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-6, -11); ctx.lineTo(-6, 11); ctx.moveTo(3, -11); ctx.lineTo(3, 11); ctx.stroke();
  ctx.fillStyle = seat; ctx.strokeStyle = tube; ctx.lineWidth = 1.6;   // le dossier, côté disque
  ctx.beginPath(); ctx.roundRect(-22, -16, 8, 32, 3); ctx.fill(); ctx.stroke();
  ctx.restore();
}
// le disque noir et ses sillons, l'étiquette rouge qui tourne, le reflet
function chzRecord(S, a) {
  const { cx, cy } = S, R = CHZ.RR;
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.beginPath(); ctx.ellipse(cx + 5, cy + 8, R, R * 0.96, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#202027'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.07)'; ctx.lineWidth = 1;
  for (let r = 40; r < R - 4; r += 9) { ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,255,255,0.13)'; ctx.lineWidth = 18;
  for (const o of [0.5, 0.5 + Math.PI]) { ctx.beginPath(); ctx.arc(cx, cy, 78, o - 0.9, o - 0.45); ctx.stroke(); }
  ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(cx, cy, 30, 0, TAU); ctx.fill();
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(S.rot);
  ctx.fillStyle = '#fdf3d0'; ctx.font = `700 9px ${FONT_MAIN}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('Chaises', 0, -11); ctx.fillText('musicales', 0, 12);
  ctx.restore();
  ctx.fillStyle = '#e8e8ec'; ctx.beginPath(); ctx.arc(cx, cy, 3.5, 0, TAU); ctx.fill();
  ctx.restore();
}
// le bras du tourne-disque : posé sur le disque quand la musique joue, levé et écarté quand elle s'arrête
function chzArm(S, a) {
  const bx = S.cx + CHZ.RR + 30, by = S.cy - CHZ.RR + 4, u = ease(S.arm);
  const ang = lerp(-0.35, -0.95, u), nr = lerp(98, CHZ.RR + 22, u), nx = S.cx + Math.cos(ang) * nr, ny = S.cy + Math.sin(ang) * nr - u * 8;
  ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round';
  ctx.fillStyle = '#6d6d74'; ctx.beginPath(); ctx.arc(bx, by, 14, 0, TAU); ctx.fill();
  ctx.fillStyle = '#b9b9c2'; ctx.beginPath(); ctx.arc(bx, by, 8, 0, TAU); ctx.fill();
  if (u > 0) { ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(bx + 4, by + 8); ctx.lineTo(nx + 4, ny + 8 + u * 8); ctx.stroke(); }
  ctx.strokeStyle = '#4a4a52'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(nx, ny); ctx.stroke();
  ctx.strokeStyle = '#d6d6dc'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(nx, ny); ctx.stroke();
  ctx.fillStyle = '#3a3a40'; ctx.save(); ctx.translate(nx, ny); ctx.rotate(Math.atan2(ny - by, nx - bx)); ctx.fillRect(-6, -6, 14, 12); ctx.restore();
  ctx.restore();
  return { x: nx, y: ny };
}
// par terre : le cercle de craie qu'on ne franchit pas pendant la musique, le disque, les chaises, le bras
function drawChzGround() {
  const S = G.chz; if (!S) return;
  const v = viewRect(), m = 400;
  if (S.cx < v.x0 - m || S.cx > v.x1 + m || S.cy < v.y0 - m || S.cy > v.y1 + m) return;
  const a = S.phase === 'fin' ? clamp(1 - S.endT / CHZ.away, 0, 1) : S.phase === 'pose' ? Math.min(1, S.pt * 3) : 1;
  ctx.save();
  if (S.phase === 'appel' || S.phase === 'musique') {   // le cercle de craie : on ne monte pas sur le disque avant le silence
    ctx.globalAlpha = 0.55; ctx.strokeStyle = C.pencil; ctx.lineWidth = 3; ctx.setLineDash([10, 9]); ctx.lineDashOffset = -G.time * 20;
    ctx.beginPath(); ctx.arc(S.cx, S.cy, CHZ.RR + CHZ.fence, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.globalAlpha = 1;
  if (!(S.phase === 'fin' && S.win)) chzRecord(S, a);   // gagné : le disque s'est envolé
  ctx.globalAlpha = a;
  for (const c of S.chairs) { const s = chzSeat(S, c); chzChair(s.x, s.y, s.a, c.col); }
  for (const g of S.gone) { const k = g.t / 0.6; chzChair(g.x, g.y - k * 30, g.a + k * 4, g.col, 1 - k * 0.7, 1 - k); }
  if (S.phase === 'stop') for (const c of chzFree(S)) {   // les chaises encore libres brillent
    const s = chzSeat(S, c);
    ctx.strokeStyle = C.gold; ctx.globalAlpha = a * (0.5 + 0.4 * Math.sin(G.time * 14)); ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(s.x, s.y, 25, 0, TAU); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  if (!(S.phase === 'fin' && S.win)) S.needle = chzArm(S, a);
  if (S.phase === 'pose') {   // un rond doré : approche-toi
    ctx.strokeStyle = C.gold; ctx.globalAlpha = a * (0.45 + 0.3 * Math.sin(G.time * 5)); ctx.lineWidth = 3; ctx.setLineDash([8, 7]);
    ctx.beginPath(); ctx.arc(S.cx, S.cy, CHZ.RR + CHZ.join - 10, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.restore();
}
// un chapeau de fête pointu, rayé, avec son pompon
function chzHat(x, y, cols, tilt) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
  ctx.fillStyle = cols[0]; ctx.strokeStyle = C.graphite; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(0, -24); ctx.lineTo(10, 0); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.clip(); ctx.strokeStyle = cols[1]; ctx.lineWidth = 3.5;
  for (const k of [-16, -8]) { ctx.beginPath(); ctx.moveTo(-12, k + 6); ctx.lineTo(12, k - 2); ctx.stroke(); }
  ctx.restore();
  ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(0, -24); ctx.lineTo(10, 0); ctx.closePath(); ctx.stroke();
  ctx.fillStyle = cols[1]; ctx.beginPath(); ctx.arc(0, -25, 4, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.restore();
}
// au-dessus : les chapeaux, les notes qui s'envolent du bras, le « STOP ! », la manche en cours ; et le disque-frisbee
function drawChz() {
  drawChzDisque();
  const S = G.chz; if (!S) return;
  for (const m of S.team) {
    const e = m.e; if (e.dead || !e.chzTeam) continue;
    chzHat(e.x + e.r * 0.15, e.y - e.r * 0.75 - chzHopY(e), CHZ_CHAPEAUX[m.hat], 0.18 + Math.sin(G.time * 5 + e.id) * 0.12);
  }
  if ((S.phase === 'musique' || S.phase === 'appel') && S.needle) {   // les notes de musique
    for (let k = 0; k < 4; k++) {
      const u = (G.time * 0.6 + k / 4) % 1, x = S.needle.x + Math.sin(u * 6 + k * 2) * 18 + u * 20, y = S.needle.y - 16 - u * 90;
      txt(k % 2 ? '♫' : '♪', x, y, 24, { color: C.ink, alpha: 1 - u });
    }
  }
  if (S.phase === 'stop' && S.pt < 1.1) {
    const k = S.pt / 1.1, pop = 1 + 0.35 * Math.max(0, 1 - S.pt * 6);
    txt('STOP !', S.cx, S.cy - CHZ.RR - 46, 46 * pop, { color: C.red, hl: C.hl, alpha: 1 - k * k });
  }
  if (S.phase === 'appel' || S.phase === 'musique' || S.phase === 'stop') {
    const n = S.chairs.length, j = S.team.length + 1, label = `${n} chaise${n > 1 ? 's' : ''} pour ${j} joueur${j > 1 ? 's' : ''}`;
    txt(label, S.cx, S.cy + CHZ.RR + CHZ.fence + 30, 22, { color: C.pencil });
  }
}
function drawChzDisque() {
  const D = G.chzDisque; if (!D) return;
  const q = chzDisquePos(D), R = CHZ.disqueSize * lerp(CHZ.RR / CHZ.disqueSize, 1, ease(D.t / 0.35)), lift = 14 * Math.min(1, D.t / 0.3);
  const fade = clamp((CHZ.disqueT - D.t) / 0.25, 0, 1);
  ctx.save(); ctx.globalAlpha = fade;
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.ellipse(q.x + lift * 0.5, q.y + lift, R, R * 0.9, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#202027'; ctx.beginPath(); ctx.arc(q.x, q.y, R, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.09)'; ctx.lineWidth = 1;
  for (let r = R * 0.35; r < R - 3; r += 6) { ctx.beginPath(); ctx.arc(q.x, q.y, r, 0, TAU); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = R * 0.14;
  ctx.beginPath(); ctx.arc(q.x, q.y, R * 0.66, D.rot, D.rot + 0.6); ctx.stroke();
  ctx.beginPath(); ctx.arc(q.x, q.y, R * 0.66, D.rot + Math.PI, D.rot + Math.PI + 0.6); ctx.stroke();
  ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(q.x, q.y, R * 0.26, 0, TAU); ctx.fill();
  ctx.restore();
}
function drawChzArrow() {
  if (G.state !== 'play') return;
  const S = G.chz; if (S && S.phase === 'pose') edgeArrow(S.cx, S.cy);
}
