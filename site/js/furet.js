'use strict';
// Le furet du bois joli (itération 55) : sur toutes les pages, une boucle de laine rouge attend par terre, avec un anneau doré
// enfilé dessus : le furet. On va se mettre au milieu, et des ratures font la ronde autour de toi en tenant la laine à deux mains.
// Tant que la chanson joue, la ronde tourne et le furet court de main en main : on le voit filer sur la laine, puis il disparaît
// dans des poings fermés… et ressort, ou repart en arrière. La chanson s'arrête : « Où est le furet ? » Va toucher la rature qui
// le cache. Trois manches, de plus en plus vite ; deux furets trouvés gagnent la partie, et un vrai petit furet s'échappe de
// l'anneau pour chatouiller les ratures de toute la page.
// Une mécanique neuve : suivre des yeux, et se souvenir (jusqu'ici, il fallait viser, courir ou écouter). Les noms commencent par `frt` / `FRT`.

const FRT = { first: 145, firstPouce: 50, again: 70, wait: 40, d0: 380, d1: 520, edge: 460, take: 46,
  R: 200, RH: 168, n: 6, minTeam: 4, callR: 1100, appel: 1.8, keep: 24, shield: 34,
  spin: [0.32, 0.46, 0.62], speed: [1.35, 1.85, 2.4], mus: [[6.5, 8.5], [7.5, 9.5], [8.5, 10.5]],
  dwell: [[0.4, 1.1], [0.3, 0.95], [0.2, 0.8]], quick: [0.2, 0.35, 0.45], rev: [0.18, 0.32, 0.45], feint: [[1.8, 3.2], [1.1, 2.3], [0.6, 1.5]],
  hand: 0.12, jig: 0.35, devine: 6, montre: 1.9, biff: 1.0, touch: 12, rounds: 3, need: 2, pts: 150, botReact: 0.55,
  runV: 640, runHops: 12, runR: 900, runT: 8, runPause: 0.22, runHit: 40, runBoss: 120 };
const FRT_PHASES = ['pose', 'appel', 'tourne', 'devine', 'montre', 'fin'];
// les paroles (traditionnelles) défilent au-dessus de la ronde pendant que la chanson joue
const FRT_PAROLES = ['Il court, il court, le furet…', '… le furet du bois, mesdames !', 'Il est passé par ici…', '… il repassera par là !'];
VOISIN_SAYS.frt = ['Ne le quitte pas des yeux !', 'Il est passé par ici…', '… il repassera par là !', 'Je crois qu’il est à gauche !'];

// l'air du furet (un air original en sol majeur, une ronde de cour de récré), un temps par case, une ou deux croches ; 0 = silence
AU.FURET = [[392, 440], [493.88], [493.88, 440], [392], [587.33], [587.33], [493.88], 0,
  [523.25, 493.88], [440], [493.88, 440], [392], [440], [293.66], [440], 0,
  [392, 440], [493.88], [493.88, 523.25], [587.33], [659.25], [587.33], [493.88, 440], [392],
  [440], [493.88], [440, 369.99], [293.66], [392], [493.88], [392], 0];
const FRT_BASSES = [98, 98, 130.81, 146.83, 98, 130.81, 146.83, 98];
AU.beats.frt = function (when, s) {
  const beat = this.BEAT, i = s % 32, root = FRT_BASSES[Math.floor(i / 4)];
  if (i % 2 === 0) this.tone(root, beat * 0.8, { type: 'triangle', vol: 0.15, when, dest: this.mus, attack: 0.005 });
  else { [2, 2.52, 3].forEach((m, j) => this.tone(root * m, beat * 0.3, { type: 'triangle', vol: 0.02, when: when + j * 0.012, dest: this.mus, attack: 0.002 })); this.noise(0.04, { f: 7000, q: 2, vol: 0.025, when }); }   // le tambourin
  const n = this.FURET[i];
  if (n) n.forEach((f, j) => { const w = when + j * beat / 2, d = beat * (n.length > 1 ? 0.45 : 0.85);
    this.tone(f * 2, d, { type: 'sine', vol: 0.06, when: w, dest: this.mus, attack: 0.012 }); this.tone(f * 4, d * 0.5, { type: 'sine', vol: 0.008, when: w, dest: this.mus, attack: 0.01 }); });   // le pipeau
};

const frtWrap = a => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };
const frtMod = a => ((a % TAU) + TAU) % TAU;
const frtPlaying = () => !!G.frt && G.frt.phase !== 'pose' && G.frt.phase !== 'fin';
function frtOthers() {
  return (G.colo && !G.colo.end) || (G.cerf && G.cerf.phase !== 'pose') || (G.scoub && G.scoub.phase === 'tresse') || (G.coc && G.coc.phase !== 'pose') || (G.cache && G.cache.phase !== 'fin') || (G.bil && G.bil.phase !== 'fin') || jacPlaying() || tacPlaying() || chzPlaying() || chpPlaying() || chfPlaying();
}
const frtBusy = () => G.boss || frtOthers();
// les ratures de la ronde ne mordent pas, rien ne leur fait mal, et la plume ne les vise pas
const frtSafe = e => e.frtUntil > G.t;
// la musique de la page : l'air du furet tant que la ronde tourne, puis le silence (lu par musicChapter)
function frtMusic() {
  const S = G.frt; if (!S || (G.state !== 'play' && G.state !== 'levelup')) return null;
  if (S.phase === 'appel' || S.phase === 'tourne') return 'frt';
  if (S.phase === 'devine' || S.phase === 'montre') return 'stop';
  return null;
}
// une rature de la ronde : sa place sur le cercle, et ses deux poings sur la laine
const frtPos = (S, m, r = FRT.R) => { const a = S.rot + m.a; return { x: S.cx + Math.cos(a) * r, y: S.cy + Math.sin(a) * r, a }; };
function frtRing(S) {   // où est l'anneau (dans le monde), et se voit-il ?
  const R = S.ring, a = S.rot + R.a;
  let hidden = R.dwell > 0;
  if (!hidden) for (const m of S.team) if (Math.abs(frtWrap(m.a - R.a)) < FRT.hand) { hidden = true; break; }
  return { x: S.cx + Math.cos(a) * FRT.RH, y: S.cy + Math.sin(a) * FRT.RH, a, hidden };
}

// la boucle de laine se pose par terre, assez loin, à l'écart des bords (near : distance imposée, pour le montage)
function startFrt(near, misses) {
  const p = G.p, m = FRT.edge;
  let cx = p.x, cy = p.y;
  for (let k = 0; k < 30; k++) {
    const a = rnd(TAU), d = near || rnd(FRT.d0, FRT.d1);
    cx = clamp(p.x + Math.cos(a) * d, m, WORLD.w - m); cy = clamp(p.y + Math.sin(a) * d, m, WORLD.h - m);
    if (Math.hypot(cx - p.x, cy - p.y) > FRT.R + 60) break;
  }
  G.frtN = (G.frtN || 0) + 1;
  G.frt = { phase: 'pose', pt: 0, n: G.frtN, cx, cy, rot: rnd(TAU), dir: rand() < 0.5 ? 1 : -1, spin: 0, team: [], round: 0, found: 0, miss: 0, marks: [],
    ring: { a: -Math.PI / 2, v: 0, dwell: 0, holder: null }, musT: 0, guess: null, botPick: null, misses: misses || null, win: false, endT: 0, goal: { x: cx, y: cy } };
  AU.play('frtNew');
  if (!G.frtSeen) { G.frtSeen = true; caption('Une boucle de laine rouge et un anneau doré : on joue au furet ?', 3.2, 'hl'); caption('Va te mettre au milieu…', 2.4, 'hl'); }
  else caption('Le furet est revenu : on refait la ronde ?', 2.4, 'hl');
}

function stepFrt(dt) {
  if (G.nextFrt == null) G.nextFrt = devoirHas('furet') ? FRT.firstPouce : FRT.first;
  stepFrtRun(dt);
  const S = G.frt;
  if (!S) {
    if (G.t >= G.nextFrt && G.state === 'play') { if (frtBusy()) G.nextFrt = G.t + 6; else startFrt(); }
    return;
  }
  S.pt += dt;
  if (S.phase === 'fin') { S.endT += dt; if (S.endT >= 1.4) G.frt = null; return; }
  if (G.boss) { frtLeave(S, S.phase === 'pose' ? 'Le patron arrive : on range la laine.' : 'Le patron arrive : la ronde se défait !'); return; }
  S.team = S.team.filter(m => !m.e.dead);
  if (S.phase === 'pose') {
    if (Math.hypot(G.p.x - S.cx, G.p.y - S.cy) < FRT.take && !frtOthers()) frtJoin(S);
    else if (S.pt >= FRT.wait) frtLeave(S, 'Personne ne veut faire la ronde : on range la laine.');
    return;
  }
  if (S.team.length < 2) { frtLeave(S, 'La ronde s’est défaite…'); return; }
  frtKeep(S);
  frtSpread(S, dt);
  for (const m of S.team) { m.jig = Math.max(0, m.jig - dt); m.open = Math.max(0, m.open - dt); frtHold(m.e); }
  if (S.phase === 'appel') {
    frtGather(S, dt);
    if (S.pt >= FRT.appel) frtRound(S);
    return;
  }
  if (S.phase === 'tourne') {
    S.rot += S.spin * S.dir * dt;
    frtPlace(S);
    frtFeints(S, dt);
    frtRun(S, dt);
    if (S.pt >= S.musT && S.ring.dwell > 0.1) frtStop(S);
    return;
  }
  frtPlace(S);
  if (S.phase === 'devine') {
    const p = G.p;
    for (const m of S.team) {
      const e = m.e;
      if ((e.x - p.x) ** 2 + (e.y - p.y) ** 2 < (e.r + p.r + FRT.touch) ** 2) { frtGuess(S, m); return; }
    }
    if (S.pt >= FRT.devine) frtGuess(S, null);
    return;
  }
  if (S.phase === 'montre') {
    const g = S.guess;
    if (g.ok && !g.biffed && S.pt >= FRT.biff) frtBiff(S, g.m);
    if (S.pt >= FRT.montre) {
      if (S.round >= FRT.rounds || S.team.length < 2) { if (S.found >= FRT.need) frtWin(S); else frtLose(S, S.found ? 'Un seul furet trouvé… il a filé !' : 'Le furet a filé…'); }
      else frtRound(S);
    }
  }
}

// on se met au milieu : jusqu'à six ratures prennent la laine et font la ronde (s'il en manque, d'autres accourent)
function frtJoin(S) {
  const R2 = FRT.callR * FRT.callR;
  const list = G.enemies.filter(e => !e.dead && !e.isBoss && !e.ghost && !ERRANTES.has(e.type) && !(e.pin > 0) && !(e.fall > 0) && !e.chpTeam && !e.chzTeam && !e.tacTeam && !e.chfTeam && (e.x - S.cx) ** 2 + (e.y - S.cy) ** 2 < R2)
    .sort((a, b) => ((a.x - S.cx) ** 2 + (a.y - S.cy) ** 2) - ((b.x - S.cx) ** 2 + (b.y - S.cy) ** 2)).slice(0, FRT.n);
  for (let k = 0; list.length < FRT.minTeam && k < FRT.n; k++) {
    let type = CH().pick(G.t, rand());
    if (!ETYPES[type] || ETYPES[type].boss || ERRANTES.has(type)) type = 'gribouillis';
    const a = rnd(TAU), x = clamp(S.cx + Math.cos(a) * 640, 40, WORLD.w - 40), y = clamp(S.cy + Math.sin(a) * 640, 40, WORLD.h - 40);
    list.push(spawnEnemy(type, x, y));
  }
  // chacune prend la place libre la plus proche d'elle sur le cercle
  const n = list.length;
  const slots = list.map(e => frtMod(Math.atan2(e.y - S.cy, e.x - S.cx) - S.rot)).map((a, i) => ({ a, i })).sort((u, v) => u.a - v.a);
  S.team = slots.map((s, k) => ({ e: list[s.i], a: k / n * TAU, jig: 0, jigT: rnd(0.5, 2), open: 0 }));
  for (const m of S.team) { m.e.frtTeam = true; frtHold(m.e, 0.6); }
  Object.assign(S.ring, { holder: null, a: S.team[0].a + Math.PI / n, dwell: 0, v: 0 });   // l'anneau attend sur la laine, entre deux ratures
  Object.assign(S, { phase: 'appel', pt: 0, round: 0, found: 0, miss: 0, marks: [] });
  AU.play('frtJoin'); voisinSay('frt');
  caption('Les ratures prennent la laine à deux mains : la ronde commence !', 2.6, 'pink');
}
function frtHold(e, s = 0.5) { e.vx = 0; e.vy = 0; e.pin = Math.max(e.pin || 0, s); e.frtUntil = G.t + s; }
// l'appel : chacune court à sa place dans la ronde
function frtGather(S, dt) {
  for (const m of S.team) {
    const e = m.e, q = frtPos(S, m), dx = q.x - e.x, dy = q.y - e.y, d = Math.hypot(dx, dy), step = Math.min(d, 460 * dt);
    if (d > 0.01) { e.x += dx / d * step; e.y += dy / d * step; }
  }
}
// pendant la ronde : chacune reste à sa place (et les places se resserrent quand une rature s'en va)
function frtPlace(S) { for (const m of S.team) { const q = frtPos(S, m); m.e.x = q.x; m.e.y = q.y; } }
function frtSpread(S, dt) {
  const n = S.team.length, base = S.team[0].a, k = Math.min(1, dt * 3);
  S.team.forEach((m, i) => { m.a += frtWrap(base + i / n * TAU - m.a) * (i ? k : 0); });
  if (S.ring.holder && S.ring.dwell > 0) S.ring.a = S.ring.holder.a;
}
// la goutte reste au milieu de la ronde ; les autres ratures restent dehors, et la laine arrête leurs coups
function frtKeep(S) {
  const p = G.p, dx = p.x - S.cx, dy = p.y - S.cy, d = Math.hypot(dx, dy), lim = FRT.R - FRT.keep;
  if (d > lim) { p.x = S.cx + dx / d * lim; p.y = S.cy + dy / d * lim; }
  for (const e of G.enemies) {
    if (e.dead || e.frtTeam || e.isBoss) continue;
    const ex = e.x - S.cx, ey = e.y - S.cy, ed = Math.hypot(ex, ey) || 1, out = FRT.R + FRT.shield + e.r;
    if (ed < out) { e.x = S.cx + ex / ed * out; e.y = S.cy + ey / ed * out; }
  }
  for (const b of G.ebul) if ((b.x - S.cx) ** 2 + (b.y - S.cy) ** 2 < (FRT.R + 10) ** 2) b.life = 0;
}

// une nouvelle manche : la chanson repart, la ronde tourne (dans l'autre sens), et le furet court
function frtRound(S) {
  const r = S.round;
  S.round++;
  const h = r ? S.team[Math.floor(rand() * S.team.length)] : S.team[0], v = FRT.speed[r] * (rand() < 0.5 ? 1 : -1);
  Object.assign(S, { phase: 'tourne', pt: 0, dir: -S.dir, spin: FRT.spin[r], musT: rnd(FRT.mus[r][0], FRT.mus[r][1]), guess: null, botPick: null });
  Object.assign(S.ring, { holder: null, a: frtMod(h.a + Math.sign(v) * Math.PI / S.team.length), dwell: 0, v });   // il repart de la laine, bien en vue
  if (S.round === 1) caption('Suis l’anneau des yeux : il court de main en main…', 3, 'green');
  else caption(S.round === FRT.rounds ? 'Dernière manche : plus vite !' : 'Deuxième manche : la ronde tourne dans l’autre sens !', 2.4, 'hl');
}
// le furet court sur la laine, se cache dans des poings fermés, ressort, ou repart en arrière
function frtRun(S, dt) {
  const R = S.ring, r = S.round - 1;
  if (R.dwell > 0) {
    R.a = R.holder.a; R.dwell -= dt;
    if (R.dwell <= 0) { R.dwell = 0; if (rand() < FRT.rev[r]) R.v = -R.v; R.a += Math.sign(R.v) * 0.001; }
    return;
  }
  const sg = Math.sign(R.v) || 1, stepA = Math.abs(R.v) * dt;
  let best = null, bd = 1e9;
  for (const m of S.team) { const fd = frtMod((m.a - R.a) * sg); if (fd > 0.0005 && fd < bd) { bd = fd; best = m; } }
  if (best && bd <= stepA) {   // il arrive dans les mains de la suivante
    R.holder = best; R.a = best.a;
    R.dwell = rand() < FRT.quick[r] ? rnd(0.1, 0.18) : rnd(FRT.dwell[r][0], FRT.dwell[r][1]);
    best.jig = FRT.jig; AU.play('frtPasse');
  } else R.a = frtMod(R.a + R.v * dt);
}
// les fausses passes : des poings qui s'agitent comme s'ils recevaient le furet
function frtFeints(S, dt) {
  const f = FRT.feint[S.round - 1];
  for (const m of S.team) {
    m.jigT -= dt;
    if (m.jigT <= 0) { m.jigT = rnd(f[0], f[1]); if (m !== S.ring.holder) { m.jig = FRT.jig; AU.play('frtPasse'); } }
  }
}
// la chanson s'arrête (pour de vrai) : « Où est le furet ? »
function frtStop(S) {
  Object.assign(S, { phase: 'devine', pt: 0 });
  for (const m of S.team) m.jig = FRT.jig;   // tout le monde agite les poings une dernière fois
  const h = S.ring.holder, hi = S.team.indexOf(h), n = S.team.length;
  const wrong = S.misses ? S.misses.includes(S.round - 1) : rand() < (S.round === FRT.rounds ? 0.22 : 0.12);
  S.botPick = wrong ? S.team[(hi + (rand() < 0.5 ? 1 : n - 1)) % n] : h;
  AU.play('frtStop');
  G.cam.shake = Math.max(G.cam.shake, 3);
  if (!G.frtStopSeen) { G.frtStopSeen = true; caption('Silence ! Où est le furet ? Va toucher la rature qui le cache', 2.8, 'pink'); }
}
// on touche une rature : elle ouvre les mains
function frtGuess(S, m) {
  const ok = !!m && m === S.ring.holder;
  S.guess = { m, h: S.ring.holder, ok, biffed: false };
  Object.assign(S, { phase: 'montre', pt: 0 });
  S.marks.push(ok);
  S.ring.holder.open = FRT.montre + 0.3;
  if (m) m.open = FRT.montre + 0.3;
  const e = (m || S.ring.holder).e;
  if (ok) {
    S.found++; G.frtFound = (G.frtFound || 0) + 1; G.score += FRT.pts;
    AU.play('frtOui', S.found);
    addText(e.x, e.y - e.r - 22, 'Le voilà !', C.gold, 30);
    addText(G.p.x, G.p.y - 64, `+ ${FRT.pts}`, C.gold, 20);
  } else {
    S.miss++;
    AU.play('frtNon');
    if (m) addText(e.x, e.y - e.r - 22, 'Pas ici !', C.red, 26);
    else addText(G.p.x, G.p.y - 60, 'trop tard !', C.red, 24);
    const h = S.ring.holder.e; addText(h.x, h.y - h.r - 46, 'il était là !', C.ink, 22);
  }
}
// celle qui cachait le furet quitte la ronde (biffée), et les autres se resserrent
function frtBiff(S, m) {
  S.guess.biffed = true;
  const e = m.e;
  S.team = S.team.filter(o => o !== m);
  e.frtTeam = false; e.frtUntil = 0; e.pin = 0;
  hurtEnemy(e, e.hp + 9999, 'frt');
  if (e.dead) G.frtKills = (G.frtKills || 0) + 1;
  splat(e.x, e.y, 16, C.ink, 0.1, 6);
  G.cam.shake = Math.max(G.cam.shake, 4);
}

function frtXp(n) {
  G.xp += n;
  while (G.xp >= G.xpNext) { G.xp -= G.xpNext; G.level++; G.xpNext = xpFor(G.level); G.pendingLv++; }
}
// deux furets trouvés (ou trois) : un cœur, et un vrai petit furet s'échappe pour chatouiller les ratures
function frtWin(S) {
  const p = G.p;
  G.frts = (G.frts || 0) + 1; G.score += 600; frtXp(14);
  if (p.hp < p.maxHp) { p.hp++; addText(p.x, p.y - 60, '+ un cœur', C.red, 26); }
  AU.play('frtWin');
  caption('Gagné ! Et le furet du bois joli s’échappe… pour chatouiller les ratures !', 3.2, 'green');
  if (S.found >= FRT.rounds) {   // les trois furets trouvés : cinq lettrines d'or
    caption('Trois furets sur trois ! Cinq lettrines d’or', 2.6, 'green');
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; G.items.push({ x: p.x, y: p.y, vx: Math.cos(a) * 220, vy: Math.sin(a) * 220, ch: pick(LETTER_POOL), value: 7, rare: true, need: false, t: rnd(TAU), pull: false, rot: rnd(-0.4, 0.4) }); }
  }
  const q = frtRing(S);
  G.frtRun = { x: q.x, y: q.y, vx: 0, vy: 0, t: 0, hops: 0, tgt: null, hit: new Set(), flee: null, step: 0, pause: 0.4 };
  frtRelease(S, 0.6);
  Object.assign(S, { phase: 'fin', endT: 0, win: true });
  G.nextFrt = G.t + (devoirHas('furet') ? FRT.again / 2 : FRT.again);
  voisinSay('frt');
}
// la ronde se défait (pin : combien de temps elles restent plantées là, sans rien sentir)
function frtRelease(S, pin) {
  for (const m of S.team) { const e = m.e; if (e.dead) continue; e.frtTeam = false; e.pin = pin; e.frtUntil = G.t + pin; }
  S.team = [];
}
function frtLose(S, msg) {
  AU.play('frtRate');
  caption(msg + ' On rejouera tout à l’heure !', 2.8, 'pink');
  frtRelease(S, 0.6);
  Object.assign(S, { phase: 'fin', endT: 0, win: false });
  G.nextFrt = G.t + (devoirHas('furet') ? FRT.again / 2 : FRT.again);
}
function frtLeave(S, msg) {
  if (msg) caption(msg, 2.4, 'pink');
  frtRelease(S, 0.2);
  Object.assign(S, { phase: 'fin', endT: 0, win: false });
  G.nextFrt = G.t + (devoirHas('furet') ? FRT.again / 2 : FRT.again);
}

// le petit furet : il bondit de rature en rature, les chatouille, puis file hors de la page
function stepFrtRun(dt) {
  const F = G.frtRun; if (!F) return;
  F.t += dt;
  if (F.t >= FRT.runT) { G.frtRun = null; return; }
  if (F.pause > 0) { F.pause -= dt; F.vx *= 0.8; F.vy *= 0.8; return; }   // il chatouille : un petit arrêt sur place
  F.step += dt;
  if (F.tgt && (F.tgt.dead || F.tgt.ghost)) F.tgt = null;
  if (!F.tgt && !F.flee) {
    let best = null, bd = FRT.runR * FRT.runR;
    if (F.hops < FRT.runHops) for (const e of G.enemies) {
      if (e.dead || e.ghost || F.hit.has(e.id)) continue;
      const d = (e.x - F.x) ** 2 + (e.y - F.y) ** 2; if (d < bd) { bd = d; best = e; }
    }
    if (best) F.tgt = best;
    else {   // plus personne à chatouiller : il file vers le bord le plus proche
      const ex = F.x < WORLD.w - F.x ? -80 : WORLD.w + 80, ey = F.y < WORLD.h - F.y ? -80 : WORLD.h + 80;
      F.flee = Math.min(F.x, WORLD.w - F.x) < Math.min(F.y, WORLD.h - F.y) ? { x: ex, y: F.y } : { x: F.x, y: ey };
    }
  }
  const T = F.tgt || F.flee, dx = T.x - F.x, dy = T.y - F.y, d = Math.hypot(dx, dy) || 1;
  const k = 1 - Math.exp(-dt * 9);
  F.vx = lerp(F.vx, dx / d * FRT.runV, k); F.vy = lerp(F.vy, dy / d * FRT.runV, k);
  F.x += F.vx * dt; F.y += F.vy * dt;
  if (F.tgt && d < F.tgt.r + 16) {
    const e = F.tgt;
    F.hit.add(e.id); F.hops++; F.tgt = null; F.pause = FRT.runPause;
    hurtEnemy(e, (e.isBoss ? FRT.runBoss : FRT.runHit) * G.S.dmg, 'frt');
    if (e.dead) G.frtKills = (G.frtKills || 0) + 1;
    AU.play('frtHit', F.hops);
    if (F.hops % 3 === 1) addText(e.x, e.y - e.r - 16, 'guili-guili !', C.gold, 20);
    for (let i = 0; i < 6; i++) G.parts.push({ x: e.x, y: e.y, vx: rnd(-140, 140), vy: rnd(-160, 40), life: 0.5, max: 0.5, size: rnd(2, 4), color: C.gold, drag: 2 });
  } else if (F.flee && d < 40) G.frtRun = null;
  for (const b of G.ebul) if ((b.x - F.x) ** 2 + (b.y - F.y) ** 2 < 28 * 28) b.life = 0;   // il attrape les coups au vol
}

/* ----- le pilote : il va au milieu, reste au milieu, puis touche la rature qu'il a vue cacher le furet ----- */
function frtBot() {
  const S = G.frt; if (!S) return null;
  const p = G.p;
  if (S.phase === 'appel' || S.phase === 'tourne' || S.phase === 'montre' || (S.phase === 'devine' && S.pt < FRT.botReact)) return { x: (S.cx - p.x) / 90, y: (S.cy - p.y) / 90, dash: false };
  if (S.phase !== 'devine' || !S.botPick) return null;
  const e = S.botPick.e, dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy) || 1;
  return { x: dx / d, y: dy / d, dash: false };
}
function frtTarget() {
  const S = G.frt; if (!S) return null;
  if (S.phase === 'pose') { if (frtOthers()) return null; S.goal.x = S.cx; S.goal.y = S.cy; return S.goal; }
  if (S.phase === 'fin') return null;
  if (S.phase === 'devine' && S.botPick) { S.goal.x = S.botPick.e.x; S.goal.y = S.botPick.e.y; return S.goal; }
  S.goal.x = S.cx; S.goal.y = S.cy; return S.goal;
}
const frtGoing = () => !!G.frt && G.frt.phase === 'pose' && !frtOthers() && Math.hypot(G.frt.cx - G.p.x, G.frt.cy - G.p.y) < 340;
const frtPulls = rn => !!G.frt && rn === G.frt.goal;

/* ----- dessin ----- */
// l'anneau doré (le furet de la ronde)
function frtAnneau(x, y, k = 1, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.scale(k, k);
  ctx.strokeStyle = '#8a6410'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(0, 0, 9, 7, 0, 0, TAU); ctx.stroke();
  ctx.strokeStyle = '#f2c84b'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.ellipse(0, 0, 9, 7, 0, 0, TAU); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(0, 0, 9, 7, 0, Math.PI * 1.1, Math.PI * 1.5); ctx.stroke();
  ctx.restore();
}
// la laine rouge : un cercle qui tremble un peu
function frtLaine(S, alpha) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = '#b8323a'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
  ctx.beginPath();
  for (let k = 0; k <= 96; k++) {
    const a = k / 96 * TAU, r = FRT.RH + Math.sin(a * 7 + S.n) * 1.6 + Math.sin(a * 13 + G.time * 2) * 1.1;
    const x = S.cx + Math.cos(a) * r, y = S.cy + Math.sin(a) * r;
    if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,190,190,0.5)'; ctx.lineWidth = 1; ctx.setLineDash([3, 5]); ctx.stroke(); ctx.setLineDash([]);
  ctx.restore();
}
// par terre : le rond de craie de la ronde, la laine, le rond du milieu (et l'anneau posé, avant de jouer)
function drawFrtGround() {
  const S = G.frt; if (!S) return;
  const v = viewRect(), mg = FRT.R + 100;
  if (S.cx < v.x0 - mg || S.cx > v.x1 + mg || S.cy < v.y0 - mg || S.cy > v.y1 + mg) return;
  const a = S.phase === 'fin' ? clamp(1 - S.endT / 1.4, 0, 1) : S.phase === 'pose' ? Math.min(1, S.pt * 3) : 1;
  ctx.save();
  ctx.globalAlpha = a * 0.45; ctx.strokeStyle = C.pencil; ctx.lineWidth = 3; ctx.setLineDash([14, 10]);
  ctx.beginPath(); ctx.arc(S.cx, S.cy, FRT.R + 26, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  ctx.globalAlpha = a; ctx.strokeStyle = C.pencil; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(S.cx, S.cy, FRT.take + 6, 0, TAU); ctx.stroke();   // le rond du milieu
  ctx.restore();
  frtLaine(S, a);
  if (S.phase === 'pose') {
    frtAnneau(S.cx + Math.cos(-Math.PI / 2) * FRT.RH, S.cy - FRT.RH + Math.sin(G.time * 4) * 2, 1.3, a);
    txt('le furet', S.cx, S.cy + FRT.take + 28, 24, { color: C.pencil, alpha: a });
    ctx.save(); ctx.strokeStyle = C.gold; ctx.globalAlpha = a * (0.45 + 0.3 * Math.sin(G.time * 5)); ctx.lineWidth = 3; ctx.setLineDash([8, 7]);
    ctx.beginPath(); ctx.arc(S.cx, S.cy, FRT.take + 20, 0, TAU); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
  }
}
// un poing fermé (ou une main ouverte, paume en l'air)
function frtPoing(x, y, a, open, big) {
  const r = big ? 8 : 6.5;
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.fillStyle = '#fbf4e4'; ctx.strokeStyle = C.graphite; ctx.lineWidth = 1.6;
  if (open) {   // une main ouverte : la paume et quatre doigts écartés
    ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.85, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.lineCap = 'round'; ctx.lineWidth = 3.4; ctx.strokeStyle = C.graphite;
    for (const f of [-0.75, -0.25, 0.25, 0.75]) { ctx.beginPath(); ctx.moveTo(-Math.cos(f) * r * 0.9, Math.sin(f) * r * 0.9); ctx.lineTo(-Math.cos(f) * r * 1.7, Math.sin(f) * r * 1.7); ctx.stroke(); }
    ctx.lineWidth = 2; ctx.strokeStyle = '#fbf4e4';
    for (const f of [-0.75, -0.25, 0.25, 0.75]) { ctx.beginPath(); ctx.moveTo(-Math.cos(f) * r * 0.9, Math.sin(f) * r * 0.9); ctx.lineTo(-Math.cos(f) * r * 1.65, Math.sin(f) * r * 1.65); ctx.stroke(); }
  } else {
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 1; for (const k of [-0.5, 0, 0.5]) { ctx.beginPath(); ctx.moveTo(-r * 0.75, k * r * 0.9); ctx.lineTo(-r * 0.2, k * r * 0.9); ctx.stroke(); }   // les doigts repliés
  }
  ctx.restore();
}
// au-dessus : les bras et les poings de la ronde, l'anneau qui court, le « ? », les paroles, les manches ; et le petit furet
function drawFrt() {
  drawFrtRun();
  const S = G.frt; if (!S || S.phase === 'pose' || S.phase === 'fin') return;
  const ring = frtRing(S), devine = S.phase === 'devine', montre = S.phase === 'montre';
  for (const m of S.team) {
    const e = m.e, q = frtPos(S, m, FRT.RH), j = m.jig > 0 ? Math.sin(m.jig * 50) * 4 : 0, open = m.open > 0 && montre;
    const tx = -Math.sin(q.a), ty = Math.cos(q.a);   // le long de la laine
    for (const s of [-1, 1]) {
      const hx = q.x + tx * s * 11 + Math.cos(q.a) * j, hy = q.y + ty * s * 11 + Math.sin(q.a) * j;
      ctx.save(); ctx.strokeStyle = C.graphite; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(e.x + tx * s * e.r * 0.5, e.y + ty * s * e.r * 0.5); ctx.quadraticCurveTo((e.x + hx) / 2 + tx * s * 8, (e.y + hy) / 2 + ty * s * 8, hx, hy); ctx.stroke(); ctx.restore();
      frtPoing(hx, hy, q.a, open, devine);
    }
    if (devine) txt('?', e.x, e.y - e.r - 24 + Math.sin(G.time * 6 + m.a * 3) * 4, 30, { color: C.ink, hl: C.hl });
  }
  // l'anneau : on le voit filer sur la laine entre deux poings ; à la fin, il sort des mains ouvertes
  if (S.phase === 'tourne' || S.phase === 'appel') { if (!ring.hidden) frtAnneau(ring.x, ring.y, 1.35); }
  else if (montre && S.pt > (S.guess.ok ? 0 : 0.45)) {
    const u = clamp(S.pt / 0.5, 0, 1), h = S.guess.h, q = frtPos(S, h, FRT.RH - 26 * u);
    frtAnneau(q.x, q.y - 26 * u, 1.35 + 0.6 * u * (S.guess.ok ? 1 : 0));
  }
  // les paroles, au-dessus de la ronde, tant que la chanson joue
  if (S.phase === 'tourne') {
    const i = Math.floor(S.pt / 2.3) % FRT_PAROLES.length, u = (S.pt / 2.3) % 1;
    txt(FRT_PAROLES[i], S.cx, S.cy - FRT.R - 64, 26, { color: C.ink, alpha: Math.min(1, u * 5, (1 - u) * 5), weight: 400 });
  }
  if (devine) {
    txt('Où est le furet ?', S.cx, S.cy - FRT.R - 64, 34 * (1 + 0.25 * Math.max(0, 1 - S.pt * 4)), { color: C.red, hl: C.hl });
    const p = G.p, left = Math.max(0, FRT.devine - S.pt), w = 80, y = p.y + p.r + 26;   // le temps qui reste
    ctx.save(); ctx.fillStyle = 'rgba(46,46,51,0.18)'; ctx.fillRect(p.x - w / 2, y, w, 6);
    ctx.fillStyle = left < 2 ? C.red : C.ink; ctx.fillRect(p.x - w / 2, y, w * left / FRT.devine, 6); ctx.restore();
  }
  // les trois manches, sous la ronde : un anneau doré par furet trouvé, une croix rouge par furet manqué
  for (let k = 0; k < FRT.rounds; k++) {
    const x = S.cx + (k - 1) * 30, y = S.cy + FRT.R + 52, mk = S.marks[k];
    if (mk === true) frtAnneau(x, y, 1);
    else if (mk === false) { ctx.save(); ctx.strokeStyle = C.red; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 7, y - 7); ctx.lineTo(x + 7, y + 7); ctx.moveTo(x + 7, y - 7); ctx.lineTo(x - 7, y + 7); ctx.stroke(); ctx.restore(); }
    else { ctx.save(); ctx.strokeStyle = C.pencil; ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.ellipse(x, y, 9, 7, 0, 0, TAU); ctx.stroke(); ctx.restore(); }
  }
}
// le petit furet du bois joli : un long corps qui ondule en bondissant, un masque, une queue en panache
function drawFrtRun() {
  const F = G.frtRun; if (!F) return;
  const a = Math.atan2(F.vy, F.vx), hop = Math.abs(Math.sin(F.step * 16)) * 6, fade = clamp((FRT.runT - F.t) / 0.4, 0, 1);
  ctx.save(); ctx.globalAlpha = fade;
  ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.beginPath(); ctx.ellipse(F.x + 6, F.y + 12, 36, 10, a, 0, TAU); ctx.fill();
  ctx.translate(F.x, F.y - hop); ctx.rotate(a);
  const flip = Math.cos(a) < 0 ? -1 : 1; ctx.scale(1.5, 1.5 * flip);
  const arch = Math.sin(F.step * 16) * 4;
  ctx.strokeStyle = '#5c3a1a'; ctx.lineWidth = 1.6;
  ctx.fillStyle = '#7a4f28'; ctx.beginPath(); ctx.moveTo(-18, -2); ctx.quadraticCurveTo(-34, -6 - arch, -42, 2); ctx.quadraticCurveTo(-32, 4, -18, 4); ctx.closePath(); ctx.fill(); ctx.stroke();   // la queue
  ctx.fillStyle = '#e8c48e'; ctx.beginPath(); ctx.moveTo(-20, 0); ctx.quadraticCurveTo(-4, -12 - arch, 14, -3); ctx.quadraticCurveTo(4, 9, -20, 5); ctx.closePath(); ctx.fill(); ctx.stroke();   // le corps
  ctx.fillStyle = '#9c6a3a'; ctx.beginPath(); ctx.moveTo(-16, -2); ctx.quadraticCurveTo(-4, -11 - arch, 10, -4); ctx.quadraticCurveTo(-2, -5 - arch * 0.5, -16, 1); ctx.closePath(); ctx.fill();   // le dos plus sombre
  ctx.strokeStyle = '#5c3a1a'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  const leg = Math.sin(F.step * 16) * 5;
  for (const [lx, s] of [[-12, 1], [6, -1]]) { ctx.beginPath(); ctx.moveTo(lx, 3); ctx.lineTo(lx + leg * s, 10); ctx.stroke(); }
  ctx.fillStyle = '#f2dcb4'; ctx.strokeStyle = '#5c3a1a'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.ellipse(18, -4, 9, 7, 0.15, 0, TAU); ctx.fill(); ctx.stroke();   // la tête
  ctx.fillStyle = '#6b4424'; ctx.beginPath(); ctx.ellipse(19, -5, 6, 3, 0.15, 0, TAU); ctx.fill();   // le masque
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(21, -5.5, 1.8, 0, TAU); ctx.fill();
  ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(21.4, -5.5, 1, 0, TAU); ctx.fill();
  ctx.fillStyle = '#f08aa0'; ctx.beginPath(); ctx.arc(27, -3, 1.8, 0, TAU); ctx.fill();   // le museau rose
  ctx.fillStyle = '#e8c48e'; ctx.strokeStyle = '#5c3a1a'; ctx.beginPath(); ctx.arc(13, -10, 3, 0, TAU); ctx.fill(); ctx.stroke();   // l'oreille
  ctx.restore();
}
function drawFrtArrow() {
  if (G.state !== 'play') return;
  const S = G.frt; if (S && S.phase === 'pose') edgeArrow(S.cx, S.cy);
}

// les sons du furet (rangés avec leur page, joués par AU.play)
Object.assign(AU.extra, {
  frtNew() { this.noise(0.16, { f: 2200, q: 1, vol: 0.04, sweep: 1.4 }); [783.99, 987.77, 1174.66].forEach((f, i) => this.tone(f, 0.12, { type: 'sine', vol: 0.05, when: 0.12 + i * 0.08 })); },
  frtJoin() { [392, 493.88, 587.33, 783.99].forEach((f, i) => this.tone(f, 0.14, { type: 'triangle', vol: 0.04, when: i * 0.07 })); },
  frtPasse() { if (this.throttle('frtPasse', 120)) this.noise(0.05, { f: 1600, q: 1.4, vol: 0.035 }); },
  frtStop() { this.noise(0.25, { f: 2400, q: 0.7, vol: 0.1, sweep: 0.2 }); this.tone(587.33, 0.3, { type: 'triangle', vol: 0.05, slide: 0.5 }); },
  frtOui(k) { [1174.66, 1567.98, 2349.32].forEach((f, i) => this.tone(f * (1 + (k || 0) * 0.06), 0.16, { type: 'sine', vol: 0.06, when: i * 0.07 })); this.noise(0.12, { f: 6000, q: 2, vol: 0.03, when: 0.1 }); },
  frtNon() { this.tone(330, 0.18, { type: 'square', vol: 0.03 }); this.tone(262, 0.3, { type: 'square', vol: 0.03, when: 0.16 }); },
  frtWin() { [587.33, 783.99, 987.77, 1174.66, 987.77, 1174.66, 1567.98].forEach((f, i) => this.tone(f, i === 6 ? 0.4 : 0.11, { type: 'triangle', vol: 0.045, when: i * 0.08 })); },
  frtRate() { this.tone(392, 0.2, { type: 'sawtooth', vol: 0.03, slide: 0.8 }); this.tone(294, 0.4, { type: 'sawtooth', vol: 0.03, when: 0.2, slide: 0.7 }); },
  frtHit(k) { if (this.throttle('frtHit', 50)) { this.tone(1046.5 + Math.min(12, k || 0) * 60, 0.06, { type: 'sine', vol: 0.05 }); this.tone(1568 + Math.min(12, k || 0) * 80, 0.05, { type: 'sine', vol: 0.03, when: 0.05 }); } }
});
