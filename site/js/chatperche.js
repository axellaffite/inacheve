'use strict';
// Le chat perché (itération 53) : sur toutes les pages, un serre-tête à oreilles de chat attend dans un rond de craie. On le met :
// c'est toi le chat ! Des ratures mettent des oreilles de souris en papier et se sauvent sur un terrain tracé à la craie.
// Trois perchoirs (un tabouret, un banc, une pile de dictionnaires) : perchée, une souris ne peut pas être attrapée, mais pas plus
// de trois secondes, et jamais deux fois de suite sur le même. Elles s'essoufflent à force de courir : coince-les et touche-les.
// Toutes attrapées : une pelote de laine roule à travers la page et déroule son fil sur les ratures.
// Une mécanique neuve : poursuivre, et coincer (jusqu'ici, c'étaient les ratures qui fonçaient sur la goutte). Les noms commencent par `chp` / `CHP`.

const CHP = { first: 135, firstPouce: 45, again: 70, wait: 40, d0: 380, d1: 520, edge: 600, take: 46,
  R: 560, perchD: 270, n: 5, minTeam: 3, callR: 1100, appel: 1.5, spot: 330, time: 45, away: 1.4,
  run: 0.88, amble: 0.32, souffle: 0.3, near: 380, stam: [2.4, 3.2], souffleT: 1.05, panic: 280, perchMax: 3, noPerch: 2.2, jumpT: 0.24,
  catchPad: 8, pts: 120, fast: 18,
  peloteT: 4.6, peloteV: 640, peloteR: 24, peloteHit: 40, peloteBoss: 120, peloteCd: 0.45, pawT: 3.5 };
const CHP_PHASES = ['pose', 'appel', 'chasse', 'fin'];
// le record du chat le plus rapide, en secondes (gardé d'une partie à l'autre, jamais en capture)
const CHP_KEY = 'inacheve.chat';
let chpBest = 0;
try { if (!CAPTURE) { const v = parseFloat(localStorage.getItem(CHP_KEY)); chpBest = isFinite(v) && v > 0 && v < 600 ? v : 0; } } catch (e) { chpBest = 0; }
function chpRecord(t) {
  if (CAPTURE || !(t > 0) || (chpBest && t >= chpBest)) return false;
  chpBest = t;
  try { localStorage.setItem(CHP_KEY, String(t)); } catch (e) { /* stockage indisponible : le record reste en mémoire */ }
  return true;
}
// les perchoirs : la hauteur (le dessus est plus haut que le sol), la demi-largeur et la demi-profondeur du dessus
const CHP_PERCHOIRS = [
  { k: 'tabouret', h: 24, w: 30, d: 30 },
  { k: 'banc', h: 18, w: 62, d: 20 },
  { k: 'pile', h: 30, w: 34, d: 24 }
];
VOISIN_SAYS.chp = ['Miaou ! Attrape-les !', 'Chat perché ! Elle a le droit…', 'Coince-la contre la craie !', 'Trois secondes perchée, pas une de plus !'];

const chpPlaying = () => !!G.chp && G.chp.phase !== 'pose' && G.chp.phase !== 'fin';
const chpCat = () => !!G.chp && (G.chp.phase === 'appel' || G.chp.phase === 'chasse');   // la goutte porte les oreilles de chat
function chpOthers() {
  return (G.colo && !G.colo.end) || (G.cerf && G.cerf.phase !== 'pose') || (G.scoub && G.scoub.phase === 'tresse') || (G.coc && G.coc.phase !== 'pose') || (G.cache && G.cache.phase !== 'fin') || (G.bil && G.bil.phase !== 'fin') || jacPlaying() || tacPlaying() || chzPlaying() || frtPlaying() || chfPlaying();
}
const chpBusy = () => G.boss || chpOthers();
// les souris ne mordent pas, rien ne leur fait mal (sauf le chat), et la plume ne les vise pas
const chpSafe = e => e.chpUntil > G.t;
const chpSeat = P => ({ x: P.x, y: P.y - P.h });   // le dessus du perchoir, là où l'on se perche

// le rond de craie et le serre-tête se posent par terre, assez loin, à l'écart des bords (near : distance imposée, pour le montage)
function startChp(near) {
  const p = G.p, m = CHP.edge;
  let cx = p.x, cy = p.y;
  for (let k = 0; k < 30; k++) {
    const a = rnd(TAU), d = near || rnd(CHP.d0, CHP.d1);
    cx = clamp(p.x + Math.cos(a) * d, m, WORLD.w - m); cy = clamp(p.y + Math.sin(a) * d, m, WORLD.h - m);
    if (Math.hypot(cx - p.x, cy - p.y) > CHP.take + 120) break;
  }
  G.chpN = (G.chpN || 0) + 1;
  const a0 = rnd(TAU);
  G.chp = { phase: 'pose', pt: 0, n: G.chpN, cx, cy, team: [], caught: 0, total: 0, win: false, endT: 0, goal: { x: cx, y: cy }, pawT: 0,
    perches: CHP_PERCHOIRS.map((P, k) => { const a = a0 + k / CHP_PERCHOIRS.length * TAU; return { ...P, x: cx + Math.cos(a) * CHP.perchD, y: cy + Math.sin(a) * CHP.perchD, who: null, used: 0 }; }) };
  AU.play('chpNew');
  if (!G.chpSeen) { G.chpSeen = true; caption('Un serre-tête à oreilles de chat, dans un rond de craie : on joue à chat perché ?', 3.2, 'hl'); caption('Va le mettre…', 2.4, 'hl'); }
  else caption('Le serre-tête est revenu : on rejoue à chat perché ?', 2.4, 'hl');
}

function stepChp(dt) {
  if (G.nextChp == null) G.nextChp = devoirHas('perche') ? CHP.firstPouce : CHP.first;
  stepChpPelote(dt);
  stepChpPaws(dt);
  const S = G.chp;
  if (!S) {
    if (G.t >= G.nextChp && G.state === 'play') { if (chpBusy()) G.nextChp = G.t + 6; else startChp(); }
    return;
  }
  S.pt += dt;
  if (S.phase === 'fin') { S.endT += dt; if (S.endT >= CHP.away) G.chp = null; return; }
  if (G.boss) { chpLeave(S, S.phase === 'pose' ? 'Le patron arrive : on range le serre-tête.' : 'Le patron arrive : pouce ! On arrête de jouer.'); return; }
  for (const m of S.team) if (m.e.dead && m.perch) { m.perch.who = null; m.perch = null; }   // biffée autrement : son perchoir se libère
  S.team = S.team.filter(m => !m.e.dead);
  if (S.phase === 'pose') {
    const p = G.p;
    if (Math.hypot(p.x - S.cx, p.y - S.cy) < CHP.take && !chpOthers()) chpJoin(S);
    else if (S.pt >= CHP.wait) chpLeave(S, 'Personne ne veut jouer : on range le serre-tête.');
    return;
  }
  if (S.phase === 'appel') {
    chpGather(S, dt);
    if (S.pt >= CHP.appel) { Object.assign(S, { phase: 'chasse', pt: 0 }); caption('Attrape-les ! Perchées, elles sont à l’abri… trois secondes', 2.8, 'green'); }
    return;
  }
  if (S.phase === 'chasse') {
    chpCatPaws(S, dt);
    for (const m of S.team) chpMouse(S, m, dt);
    chpCatch(S);
    S.team = S.team.filter(m => !m.e.dead && !m.out);
    if (!S.team.length) { if (S.caught >= 2) chpWin(S); else chpLeave(S, 'Les souris ont filé…'); }
    else if (S.pt >= CHP.time) chpLose(S, 'Pouce ! Les souris ont gagné…');
  }
}

// on met le serre-tête : jusqu'à cinq ratures mettent des oreilles de souris (s'il en manque, d'autres accourent)
function chpJoin(S) {
  const R2 = CHP.callR * CHP.callR;
  const list = G.enemies.filter(e => !e.dead && !e.isBoss && !e.ghost && !ERRANTES.has(e.type) && !(e.pin > 0) && !(e.fall > 0) && (e.x - S.cx) ** 2 + (e.y - S.cy) ** 2 < R2)
    .sort((a, b) => ((a.x - S.cx) ** 2 + (a.y - S.cy) ** 2) - ((b.x - S.cx) ** 2 + (b.y - S.cy) ** 2)).slice(0, CHP.n);
  for (let k = 0; list.length < CHP.minTeam && k < CHP.n; k++) {
    let type = CH().pick(G.t, rand());
    if (!ETYPES[type] || ETYPES[type].boss || ERRANTES.has(type)) type = 'gribouillis';
    const a = rnd(TAU), x = clamp(S.cx + Math.cos(a) * 640, 40, WORLD.w - 40), y = clamp(S.cy + Math.sin(a) * 640, 40, WORLD.h - 40);
    list.push(spawnEnemy(type, x, y));
  }
  const pa = Math.atan2(G.p.y - S.cy, G.p.x - S.cx), n = list.length;
  S.team = list.map((e, i) => {
    const a = pa + Math.PI + (i - (n - 1) / 2) * 0.75;   // elles se dispersent de l'autre côté du terrain
    return { e, i, st: 'run', vx: 0, vy: 0, stam: rnd(CHP.stam[0], CHP.stam[1]), stT: 0, goal: null, perch: null, ban: null, noPerch: 0, jump: null, out: false,
      sx: S.cx + Math.cos(a) * CHP.spot, sy: S.cy + Math.sin(a) * CHP.spot, perches: 0 };
  });
  S.total = S.team.length;
  for (const m of S.team) { m.e.chpTeam = true; chpHold(m.e); }
  Object.assign(S, { phase: 'appel', pt: 0, caught: 0 });
  AU.play('chpJoin'); voisinSay('chp');
  caption('Miaou ! C’est toi le chat. Les ratures mettent des oreilles de souris…', 2.8, 'pink');
}
function chpHold(e, s = 0.5) { e.vx = 0; e.vy = 0; e.pin = Math.max(e.pin || 0, s); e.chpUntil = G.t + s; }
// l'appel : chaque souris court se placer de l'autre côté du terrain
function chpGather(S, dt) {
  for (const m of S.team) {
    const e = m.e, dx = m.sx - e.x, dy = m.sy - e.y, d = Math.hypot(dx, dy), step = Math.min(d, 420 * dt);
    if (d > 0.01) { e.x += dx / d * step; e.y += dy / d * step; }
    chpHold(e);
  }
}

// une souris : elle fuit le chat, longe la craie, s'essouffle, et file se percher quand il approche
function chpMouse(S, m, dt) {
  const e = m.e, p = G.p;
  chpHold(e);
  m.noPerch = Math.max(0, m.noPerch - dt); m.stT += dt;
  if (m.st === 'jump') {
    const J = m.jump, u = clamp(m.stT / CHP.jumpT, 0, 1);
    e.x = lerp(J.x0, J.x1, u); e.y = lerp(J.y0, J.y1, u);
    if (u >= 1) { if (J.on) { m.st = 'perch'; m.stT = 0; AU.play('chpPerche'); addText(e.x, e.y - e.r - 18, 'perchée !', C.ink, 22); } else { m.st = 'run'; m.stT = 0; } m.jump = null; }
    return;
  }
  if (m.st === 'perch') {
    const s = chpSeat(m.perch); e.x = s.x; e.y = s.y;
    if (m.stT >= CHP.perchMax) chpJumpOff(S, m);
    return;
  }
  const dpx = e.x - p.x, dpy = e.y - p.y, dp = Math.hypot(dpx, dpy) || 1, chased = dp < CHP.near;
  if (m.st === 'souffle') { if (m.stT >= CHP.souffleT) { m.st = 'run'; m.stT = 0; m.stam = rnd(CHP.stam[0], CHP.stam[1]); } }
  else if (chased) { m.stam -= dt; if (m.stam <= 0) { m.st = 'souffle'; m.stT = 0; AU.play('chpSouffle'); addText(e.x, e.y - e.r - 14, 'pff…', C.pencil, 20); } }
  else m.stam = Math.min(CHP.stam[1], m.stam + dt * 0.8);
  // un perchoir libre, plus près d'elle que du chat ?
  if (m.goal && (m.goal.who || Math.hypot(p.x - m.goal.x, p.y - m.goal.y) < Math.hypot(e.x - m.goal.x, e.y - m.goal.y) - 10)) m.goal = null;
  if (!m.goal && m.st === 'run' && m.noPerch <= 0 && dp < CHP.panic) {
    let best = null, bd = 300;
    for (const P of S.perches) {
      if (P.who || P === m.ban) continue;
      const de = Math.hypot(e.x - P.x, e.y - P.y), dc = Math.hypot(p.x - P.x, p.y - P.y);
      if (de < bd && dc > de + 30) { bd = de; best = P; }
    }
    m.goal = best;
  }
  const spd = G.S.speed * (m.st === 'souffle' ? CHP.souffle : chased ? CHP.run : CHP.amble) * clamp(18 / Math.max(12, e.r), 0.85, 1.1);
  let tx, ty;
  if (m.goal) {
    const s = m.goal, dx = s.x - e.x, dy = s.y - e.y, d = Math.hypot(dx, dy) || 1;
    if (d < 36) { chpJumpOn(S, m, m.goal); return; }
    tx = dx / d; ty = dy / d;
  } else {
    tx = dpx / dp; ty = dpy / dp;
    if (!chased) { const a = G.t * 0.7 + m.i * 2.1; tx = tx * 0.3 + Math.cos(a); ty = ty * 0.3 + Math.sin(a); }
    const cx = e.x - S.cx, cy = e.y - S.cy, r = Math.hypot(cx, cy) || 1, band = 150;
    if (r > CHP.R - band) {   // la craie du terrain : elle ne la franchit pas, elle la longe en s'éloignant du chat
      const w = (r - (CHP.R - band)) / band, nx = cx / r, ny = cy / r;
      let gx = -ny, gy = nx; if (gx * tx + gy * ty < 0) { gx = -gx; gy = -gy; }
      tx += -nx * w * 1.7 + gx * w; ty += -ny * w * 1.7 + gy * w;
    }
    for (const o of S.team) {   // les souris s'écartent un peu les unes des autres
      if (o === m || o.st === 'perch') continue;
      const ox = e.x - o.e.x, oy = e.y - o.e.y, od = Math.hypot(ox, oy);
      if (od > 1 && od < 90) { tx += ox / od * 0.4 * (1 - od / 90); ty += oy / od * 0.4 * (1 - od / 90); }
    }
    const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
  }
  const k = 1 - Math.exp(-dt * 7);
  m.vx = lerp(m.vx, tx * spd, k); m.vy = lerp(m.vy, ty * spd, k);
  e.x += m.vx * dt; e.y += m.vy * dt;
  const cx = e.x - S.cx, cy = e.y - S.cy, r = Math.hypot(cx, cy);
  if (r > CHP.R) { e.x = S.cx + cx / r * CHP.R; e.y = S.cy + cy / r * CHP.R; }
  e.x = clamp(e.x, 30, WORLD.w - 30); e.y = clamp(e.y, 30, WORLD.h - 30);
  e.rot = Math.atan2(m.vy, m.vx) * 0.15;
}
function chpJumpOn(S, m, P) {
  const s = chpSeat(P);
  P.who = m; P.used++; m.perch = P; m.goal = null; m.perches++;
  m.st = 'jump'; m.stT = 0; m.jump = { x0: m.e.x, y0: m.e.y, x1: s.x, y1: s.y, on: true };
}
// trois secondes perchée : elle saute de l'autre côté, et ne pourra pas revenir sur ce perchoir tout de suite
function chpJumpOff(S, m) {
  const P = m.perch, p = G.p, e = m.e;
  let ax = P.x - p.x, ay = P.y - p.y; const al = Math.hypot(ax, ay) || 1; ax /= al; ay /= al;
  const tcx = S.cx - P.x, tcy = S.cy - P.y, tl = Math.hypot(tcx, tcy) || 1;
  const dx = ax * 0.7 + tcx / tl * 0.5, dy = ay * 0.7 + tcy / tl * 0.5, dl = Math.hypot(dx, dy) || 1;
  P.who = null; m.ban = P; m.perch = null; m.noPerch = CHP.noPerch;
  m.vx = dx / dl * G.S.speed * CHP.run; m.vy = dy / dl * G.S.speed * CHP.run;
  m.st = 'jump'; m.stT = 0; m.jump = { x0: e.x, y0: e.y, x1: clamp(P.x + dx / dl * (P.w + 34), 30, WORLD.w - 30), y1: clamp(P.y + dy / dl * (P.d + 34), 30, WORLD.h - 30), on: false };
  AU.play('chpSaute');
  addText(e.x, e.y - e.r - 18, 'trois secondes !', C.red, 20);
}
// le chat touche une souris qui n'est pas perchée : « Chat ! », elle est biffée
function chpCatch(S) {
  const p = G.p;
  for (const m of S.team) {
    if (m.st !== 'run' && m.st !== 'souffle') continue;
    const e = m.e;
    if ((e.x - p.x) ** 2 + (e.y - p.y) ** 2 > (e.r + p.r + CHP.catchPad) ** 2) continue;
    m.out = true; S.caught++;
    e.chpTeam = false; e.chpUntil = 0; e.pin = 0;
    hurtEnemy(e, e.hp + 9999, 'chp');
    if (e.dead) G.chpKills = (G.chpKills || 0) + 1;
    G.chpCaught = (G.chpCaught || 0) + 1;
    G.score += CHP.pts;
    splat(e.x, e.y, 16, C.ink, 0.1, 6);
    G.chpPaws.push({ x: e.x, y: e.y, a: Math.atan2(e.y - p.y, e.x - p.x) + Math.PI / 2, t: 0, s: 1.6 });
    addText(e.x, e.y - e.r - 18, S.caught === S.total ? 'la dernière !' : 'Chat !', C.red, 28);
    addText(p.x, p.y - 64, `+ ${CHP.pts}`, C.gold, 20);
    AU.play('chpChat', S.caught);
    G.cam.shake = Math.max(G.cam.shake, 4);
  }
}
// le chat laisse de petites empreintes de pattes en marchant
function chpCatPaws(S, dt) {
  const p = G.p; if (Math.hypot(p.vx, p.vy) < 60) return;
  S.pawT -= dt; if (S.pawT > 0) return;
  S.pawT = 0.2; S.pawSide = !S.pawSide;
  const a = Math.atan2(p.vy, p.vx), o = S.pawSide ? 7 : -7;
  G.chpPaws.push({ x: p.x - Math.sin(a) * o, y: p.y + Math.cos(a) * o, a: a + Math.PI / 2, t: 0, s: 0.55 });
  if (G.chpPaws.length > 90) G.chpPaws.shift();
}
function stepChpPaws(dt) {
  if (!G.chpPaws || !G.chpPaws.length) return;
  for (const w of G.chpPaws) w.t += dt;
  G.chpPaws = G.chpPaws.filter(w => w.t < CHP.pawT);
}

function chpXp(n) {
  G.xp += n;
  while (G.xp >= G.xpNext) { G.xp -= G.xpNext; G.level++; G.xpNext = xpFor(G.level); G.pendingLv++; }
}
// toutes attrapées : un cœur, et la pelote de laine roule à travers la page
function chpWin(S) {
  const p = G.p;
  G.chps = (G.chps || 0) + 1; G.score += 600; chpXp(14);
  if (p.hp < p.maxHp) { p.hp++; addText(p.x, p.y - 60, '+ un cœur', C.red, 26); }
  AU.play('chpWin');
  caption('Toutes attrapées ! Miaou… une pelote de laine !', 3, 'green');
  const secs = Math.round(S.pt * 10) / 10, sTxt = String(secs).replace('.', ',');
  if (chpRecord(secs)) caption(`En ${sTxt} secondes : ton record de chat !`, 2.6, 'hl');
  else if (chpBest) caption(`En ${sTxt} secondes (ton record : ${String(chpBest).replace('.', ',')})`, 2.4, 'hl');
  if (S.pt <= CHP.fast) {   // un chat très rapide : cinq lettrines d'or
    caption('Un chat très rapide ! Cinq lettrines d’or', 2.6, 'green');
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; G.items.push({ x: p.x, y: p.y, vx: Math.cos(a) * 220, vy: Math.sin(a) * 220, ch: pick(LETTER_POOL), value: 7, rare: true, need: false, t: rnd(TAU), pull: false, rot: rnd(-0.4, 0.4) }); }
  }
  let tgt = null, bd = 1e12;   // la pelote part vers la rature la plus proche
  for (const e of G.enemies) { if (e.dead || e.ghost) continue; const d = (e.x - p.x) ** 2 + (e.y - p.y) ** 2; if (d < bd) { bd = d; tgt = e; } }
  const a = tgt ? Math.atan2(tgt.y - p.y, tgt.x - p.x) : rnd(TAU);
  G.chpPelote = { x: p.x, y: p.y, vx: Math.cos(a) * CHP.peloteV, vy: Math.sin(a) * CHP.peloteV, t: 0, rot: 0, kills: 0, trail: [{ x: p.x, y: p.y }], trailT: 0 };
  Object.assign(S, { phase: 'fin', endT: 0, win: true });
  for (const P of S.perches) P.who = null;
  G.nextChp = G.t + (devoirHas('perche') ? CHP.again / 2 : CHP.again);
  voisinSay('chp');
}
// les souris enlèvent leurs oreilles (pin : combien de temps elles restent plantées là, sans rien sentir)
function chpRelease(S, pin) {
  for (const m of S.team) { const e = m.e; if (e.dead) continue; e.chpTeam = false; e.pin = pin; e.chpUntil = G.t + pin; }
  S.team = [];
  for (const P of S.perches) P.who = null;
}
function chpLose(S, msg) {
  AU.play('chpRate');
  caption(msg + ' On rejouera tout à l’heure !', 2.8, 'pink');
  chpRelease(S, 0.6);
  Object.assign(S, { phase: 'fin', endT: 0, win: false });
  G.nextChp = G.t + (devoirHas('perche') ? CHP.again / 2 : CHP.again);
}
function chpLeave(S, msg) {
  if (msg) caption(msg, 2.4, 'pink');
  chpRelease(S, 0.2);
  Object.assign(S, { phase: 'fin', endT: 0, win: false });
  G.nextChp = G.t + (devoirHas('perche') ? CHP.again / 2 : CHP.again);
}

// la pelote de laine : elle roule, rebondit sur les bords et sur les ratures, et déroule un fil rouge derrière elle
function stepChpPelote(dt) {
  const L = G.chpPelote; if (!L) return;
  L.t += dt;
  if (L.t >= CHP.peloteT) { G.chpPelote = null; return; }
  const slow = L.t > CHP.peloteT - 1.2 ? Math.exp(-dt * 1.6) : 1;
  L.vx *= slow; L.vy *= slow;
  L.x += L.vx * dt; L.y += L.vy * dt;
  const R = CHP.peloteR;
  if (L.x < R) { L.x = R; L.vx = Math.abs(L.vx); AU.play('chpRebond'); } else if (L.x > WORLD.w - R) { L.x = WORLD.w - R; L.vx = -Math.abs(L.vx); AU.play('chpRebond'); }
  if (L.y < R) { L.y = R; L.vy = Math.abs(L.vy); AU.play('chpRebond'); } else if (L.y > WORLD.h - R) { L.y = WORLD.h - R; L.vy = -Math.abs(L.vy); AU.play('chpRebond'); }
  L.rot += Math.hypot(L.vx, L.vy) * dt / R;
  L.trailT -= dt;
  if (L.trailT <= 0) { L.trailT = 0.03; L.trail.push({ x: L.x, y: L.y }); if (L.trail.length > 140) L.trail.shift(); }
  for (const e of G.enemies) {
    if (e.dead || e.ghost || e.chpHitT > G.t) continue;
    const dx = e.x - L.x, dy = e.y - L.y;
    if (dx * dx + dy * dy > (R + e.r) ** 2) continue;
    e.chpHitT = G.t + CHP.peloteCd;
    hurtEnemy(e, (e.isBoss ? CHP.peloteBoss : CHP.peloteHit) * G.S.dmg, 'chp');
    AU.play('chpHit', L.kills);
    if (e.dead) { L.kills++; G.chpKills = (G.chpKills || 0) + 1; }
    else {   // elle rebondit sur ce qui tient bon, et file vers une autre rature
      const d = Math.hypot(dx, dy) || 1, vn = L.vx * dx / d + L.vy * dy / d;
      if (vn > 0) { L.vx -= 2 * vn * dx / d; L.vy -= 2 * vn * dy / d; }
    }
  }
  for (const b of G.ebul) if ((b.x - L.x) ** 2 + (b.y - L.y) ** 2 < (R + 8) ** 2) b.life = 0;   // la laine avale les coups ennemis
}

/* ----- le pilote : il va mettre le serre-tête, puis poursuit la souris la plus facile (un pâté pour la rattraper) ----- */
function chpPrey(S) {
  const p = G.p;
  let best = null, bs = 1e9;
  for (const m of S.team) {
    if (m.st === 'perch' || m.st === 'jump') continue;
    const e = m.e, d = Math.hypot(e.x - p.x, e.y - p.y);
    const s = d - (m.st === 'souffle' ? 160 : 0) - (Math.hypot(e.x - S.cx, e.y - S.cy) > CHP.R - 120 ? 80 : 0) + (m === S.prey ? -60 : 0);
    if (s < bs) { bs = s; best = m; }
  }
  S.prey = best;
  return best;
}
// la souris est tout près et rien ne menace : droit dessus, avec un pâté (sinon l'esquive habituelle, tirée vers chpTarget)
function chpBot() {
  const S = G.chp; if (!S || S.phase !== 'chasse') return null;
  const p = G.p, m = chpPrey(S); if (!m) return null;
  const e = m.e, d = Math.hypot(e.x - p.x, e.y - p.y);
  if (d > 460) return null;
  for (const o of G.enemies) if (!o.dead && !o.ghost && !(chzSafe(o) || chpSafe(o) || frtSafe(o) || chfSafe(o)) && Math.hypot(o.x - p.x, o.y - p.y) - o.r < 46) return null;
  for (const b of G.ebul) if ((b.x - p.x) ** 2 + (b.y - p.y) ** 2 < 70 * 70) return null;
  const tx = e.x + m.vx * 0.22 - p.x, ty = e.y + m.vy * 0.22 - p.y, l = Math.hypot(tx, ty) || 1;
  return { x: tx / l, y: ty / l, dash: d < 175 && d > 40 && p.dashCd <= 0 };
}
// le but : le serre-tête, puis la souris visée (là où elle sera), ou le pied du perchoir dont une souris va descendre
function chpTarget() {
  const S = G.chp; if (!S) return null;
  if (S.phase === 'pose') { if (chpOthers()) return null; S.goal.x = S.cx; S.goal.y = S.cy; return S.goal; }
  if (S.phase !== 'chasse') return null;
  const m = chpPrey(S);
  if (m) { S.goal.x = m.e.x + m.vx * 0.35; S.goal.y = m.e.y + m.vy * 0.35; return S.goal; }
  let w = null; for (const o of S.team) if (o.st === 'perch' && (!w || o.stT > w.stT)) w = o;
  if (!w) return null;
  const P = w.perch; S.goal.x = P.x + (S.cx - P.x) * 0.25; S.goal.y = P.y + (S.cy - P.y) * 0.25;
  return S.goal;
}
const chpGoing = () => !!G.chp && G.chp.phase === 'pose' && !chpOthers() && Math.hypot(G.chp.cx - G.p.x, G.chp.cy - G.p.y) < 340;
const chpPulls = rn => !!G.chp && rn === G.chp.goal;
// elle saute sur son perchoir (ou en descend) : un petit bond (lu par drawEnemy)
function chpHopY(e) {
  const S = G.chp; if (!S || !e.chpTeam) return 0;
  const m = S.team.find(o => o.e === e); if (!m || m.st !== 'jump') return 0;
  return Math.sin(Math.PI * clamp(m.stT / CHP.jumpT, 0, 1)) * 30;
}

/* ----- dessin ----- */
// un perchoir vu d'en haut, avec sa hauteur : les pieds, l'ombre, le dessus
function chpPerch(P, a) {
  const { x, y, h } = P, top = y - h;
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.beginPath(); ctx.ellipse(x + 8, y + 6, P.w + 6, P.d + 4, 0, 0, TAU); ctx.fill();
  ctx.lineCap = 'round';
  if (P.k === 'tabouret') {
    ctx.strokeStyle = '#7d5a2c'; ctx.lineWidth = 5;
    for (const ang of [0.5, 1.9, 3.3, 4.7]) { const lx = Math.cos(ang) * 22, ly = Math.sin(ang) * 14; ctx.beginPath(); ctx.moveTo(x + lx * 0.6, top + ly * 0.6); ctx.lineTo(x + lx, y + ly * 0.5); ctx.stroke(); }
    ctx.fillStyle = '#a5763e'; ctx.beginPath(); ctx.ellipse(x, top + 5, P.w, P.d * 0.62, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#d3a06a'; ctx.strokeStyle = '#7d5a2c'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(x, top, P.w, P.d * 0.62, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(125,90,44,0.4)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(x, top, P.w * 0.6, P.d * 0.36, 0, 0, TAU); ctx.stroke();
  } else if (P.k === 'banc') {
    ctx.strokeStyle = '#3f5f3a'; ctx.lineWidth = 6;
    for (const lx of [-P.w + 10, P.w - 10]) { ctx.beginPath(); ctx.moveTo(x + lx, top + 6); ctx.lineTo(x + lx, y + 4); ctx.stroke(); }
    ctx.fillStyle = '#8a5d2e'; ctx.fillRect(x - P.w, top + P.d * 0.4, P.w * 2, 7);
    ctx.fillStyle = '#c48a4a'; ctx.strokeStyle = '#6e4a22'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(x - P.w, top - P.d * 0.55, P.w * 2, P.d * 1.0, 4); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(110,74,34,0.45)'; ctx.lineWidth = 1;
    for (const ly of [-0.2, 0.15]) { ctx.beginPath(); ctx.moveTo(x - P.w + 4, top + ly * P.d); ctx.lineTo(x + P.w - 4, top + ly * P.d); ctx.stroke(); }
  } else {   // la pile de dictionnaires
    const books = [['#2f6fd0', '#1b3f7a', 0], ['#c8424a', '#7a1f24', 1], ['#2f9a52', '#1a5a2f', 2]];
    for (const [c1, c2, i] of books) {
      const by = y - i * (h / 3) - 4, off = (i - 1) * 4;
      ctx.fillStyle = c2; ctx.fillRect(x - P.w + off, by - 4, P.w * 2, 9);
      ctx.fillStyle = '#f4efe0'; ctx.fillRect(x - P.w + off + 3, by - 2, P.w * 2 - 6, 5);
      ctx.fillStyle = c1; ctx.strokeStyle = c2; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.roundRect(x - P.w + off, by - 4 - P.d * 0.9, P.w * 2, P.d * 0.9, 3); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = C.gold; ctx.font = `700 10px ${FONT_MAIN}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('DICO', x + 4, top - P.d * 0.45);
  }
  ctx.restore();
}
// le serre-tête à oreilles de chat (par terre, dans le rond de craie)
function chpHeadband(x, y, k) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.strokeStyle = C.graphite; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 10, 22, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  for (const s of [-1, 1]) {
    ctx.save(); ctx.translate(s * 13, -8); ctx.rotate(s * 0.25);
    ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.moveTo(-9, 4); ctx.lineTo(0, -14); ctx.lineTo(9, 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f7a8c0'; ctx.beginPath(); ctx.moveTo(-5, 2); ctx.lineTo(0, -8); ctx.lineTo(5, 2); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}
// une empreinte de patte de chat
function chpPaw(x, y, a, s, alpha) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); ctx.globalAlpha = alpha; ctx.fillStyle = C.ink;
  ctx.beginPath(); ctx.ellipse(0, 3, 6, 5, 0, 0, TAU); ctx.fill();
  for (const [tx, ty] of [[-6, -4], [-2, -8], [2, -8], [6, -4]]) { ctx.beginPath(); ctx.arc(tx, ty, 2.2, 0, TAU); ctx.fill(); }
  ctx.restore();
}
// par terre : les empreintes, la craie du terrain, les perchoirs, le rond du serre-tête
function drawChpGround() {
  if (G.chpPaws && G.chpPaws.length) for (const w of G.chpPaws) chpPaw(w.x, w.y, w.a, w.s, 0.32 * clamp((CHP.pawT - w.t) / 1, 0, 1));
  drawChpPeloteTrail();
  const S = G.chp; if (!S) return;
  const v = viewRect(), mg = CHP.R + 100;
  if (S.cx < v.x0 - mg || S.cx > v.x1 + mg || S.cy < v.y0 - mg || S.cy > v.y1 + mg) return;
  const a = S.phase === 'fin' ? clamp(1 - S.endT / CHP.away, 0, 1) : S.phase === 'pose' ? Math.min(1, S.pt * 3) : 1;
  ctx.save();
  if (S.phase !== 'pose') {   // le terrain, tracé à la craie
    ctx.globalAlpha = a * 0.5; ctx.strokeStyle = C.pencil; ctx.lineWidth = 4; ctx.setLineDash([16, 12]);
    ctx.beginPath(); ctx.arc(S.cx, S.cy, CHP.R + 14, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.globalAlpha = a;
  ctx.strokeStyle = C.pencil; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(S.cx, S.cy, CHP.take + 8, 0, TAU); ctx.stroke();   // le rond de départ
  if (S.phase === 'pose') {
    chpHeadband(S.cx, S.cy - 4 + Math.sin(G.time * 4) * 2, 1.2);
    txt('chat perché', S.cx, S.cy + CHP.take + 26, 22, { color: C.pencil, alpha: a });
    ctx.strokeStyle = C.gold; ctx.globalAlpha = a * (0.45 + 0.3 * Math.sin(G.time * 5)); ctx.lineWidth = 3; ctx.setLineDash([8, 7]);
    ctx.beginPath(); ctx.arc(S.cx, S.cy, CHP.take + 22, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.globalAlpha = 1;
  for (const P of S.perches) chpPerch(P, a * (S.phase === 'pose' ? 0.55 : 1));
  ctx.restore();
}
function drawChpPeloteTrail() {
  const L = G.chpPelote; if (!L || L.trail.length < 2) return;
  const fade = clamp((CHP.peloteT - L.t) / 0.5, 0, 1);
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = '#b8323a'; ctx.globalAlpha = 0.75 * fade; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(L.trail[0].x, L.trail[0].y);
  for (let i = 1; i < L.trail.length; i++) { const q = L.trail[i]; ctx.lineTo(q.x + Math.sin(i * 1.7) * 2, q.y + Math.cos(i * 1.3) * 2); }
  ctx.lineTo(L.x, L.y); ctx.stroke();
  ctx.restore();
}
// des oreilles de souris en papier, rondes, avec l'intérieur rose, et une queue en tire-bouchon
function chpMouseEars(e, m) {
  const r = e.r, hop = chpHopY(e), y = e.y - r * 0.72 - hop;
  const a = m && Math.hypot(m.vx, m.vy) > 20 && m.st !== 'perch' ? Math.atan2(m.vy, m.vx) + Math.PI : Math.PI / 2;
  ctx.save(); ctx.strokeStyle = '#d98aa0'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let k = 0; k <= 12; k++) {
    const u = k / 12, d = r * 0.8 + u * r * 1.3, w = Math.sin(u * 9 + G.time * 10) * 5 * u;
    const x = e.x + Math.cos(a) * d - Math.sin(a) * w, yy = e.y - hop + Math.sin(a) * d + Math.cos(a) * w;
    if (k) ctx.lineTo(x, yy); else ctx.moveTo(x, yy);
  }
  ctx.stroke(); ctx.restore();
  for (const s of [-1, 1]) {
    ctx.fillStyle = '#a3a3ad'; ctx.strokeStyle = C.graphite; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(e.x + s * r * 0.66, y, r * 0.5 + 3, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f7a8c0'; ctx.beginPath(); ctx.arc(e.x + s * r * 0.66, y + 1, r * 0.3 + 1.5, 0, TAU); ctx.fill();
  }
}
// les oreilles de chat et les moustaches de la goutte
function chpCatEars() {
  const p = G.p, x = p.x, y = p.y;
  ctx.save();
  for (const s of [-1, 1]) {
    ctx.save(); ctx.translate(x + s * 8, y - p.r - 1); ctx.rotate(s * 0.28);
    ctx.fillStyle = C.inkDeep; ctx.beginPath(); ctx.moveTo(-6, 3); ctx.lineTo(0, -11); ctx.lineTo(6, 3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f7a8c0'; ctx.beginPath(); ctx.moveTo(-3, 1); ctx.lineTo(0, -6); ctx.lineTo(3, 1); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = C.inkDeep; ctx.lineWidth = 1.2;
    for (const k of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(x + s * 7, y + 3 + k * 2.5); ctx.lineTo(x + s * 22, y + 1 + k * 5); ctx.stroke(); }
  }
  ctx.restore();
}
// au-dessus : les oreilles, le compte à rebours des perchées, la souris visée, le temps qui reste ; et la pelote
function drawChp() {
  drawChpPelote();
  const S = G.chp; if (!S) return;
  if (chpCat()) chpCatEars();
  for (const m of S.team) {
    const e = m.e; if (e.dead || !e.chpTeam) continue;
    chpMouseEars(e, m);
    if (m.st === 'perch') {   // le compte à rebours : trois secondes, pas une de plus
      const u = clamp(m.stT / CHP.perchMax, 0, 1);
      ctx.save(); ctx.strokeStyle = u > 0.7 ? C.red : C.gold; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(e.x, e.y, e.r + 12, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - u)); ctx.stroke(); ctx.restore();
      txt(String(Math.max(1, Math.ceil(CHP.perchMax - m.stT))), e.x, e.y - e.r - 26, 22, { color: u > 0.7 ? C.red : C.ink });
    } else if (m.st === 'souffle') {   // essoufflée : des gouttes de sueur
      for (let k = 0; k < 2; k++) {
        const u = (G.time * 2 + k * 0.5) % 1, sx = e.x + (k ? 1 : -1) * (e.r + 6 + u * 8), sy = e.y - e.r * 0.6 + u * 10;
        ctx.save(); ctx.globalAlpha = 1 - u; ctx.fillStyle = '#7ec8ff'; ctx.strokeStyle = C.inkLight; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(sx, sy - 7); ctx.quadraticCurveTo(sx + 5, sy, sx, sy + 3); ctx.quadraticCurveTo(sx - 5, sy, sx, sy - 7); ctx.fill(); ctx.stroke(); ctx.restore();
      }
    }
  }
  if (S.phase === 'chasse') {
    const p = G.p, left = Math.max(0, CHP.time - S.pt), w = 90, y = p.y + p.r + 26;   // le temps qui reste, et les souris attrapées
    ctx.save(); ctx.fillStyle = 'rgba(46,46,51,0.18)'; ctx.fillRect(p.x - w / 2, y, w, 6);
    ctx.fillStyle = left < 8 ? C.red : C.ink; ctx.fillRect(p.x - w / 2, y, w * left / CHP.time, 6); ctx.restore();
    for (let k = 0; k < S.total; k++) {
      const x = p.x + (k - (S.total - 1) / 2) * 18, yy = y + 20;
      ctx.save(); ctx.strokeStyle = C.pencil; ctx.lineWidth = 1.5; ctx.fillStyle = k < S.caught ? '#9a9aa3' : 'transparent';
      ctx.beginPath(); ctx.arc(x, yy, 6, 0, TAU); ctx.fill(); if (k >= S.caught) ctx.setLineDash([3, 3]); ctx.stroke(); ctx.restore();
    }
  }
  if (S.phase === 'appel' && S.pt < 1.4) txt('Miaou !', G.p.x, G.p.y - 70, 30 * (1 + 0.3 * Math.max(0, 1 - S.pt * 5)), { color: C.ink, hl: C.hl, alpha: 1 - (S.pt / 1.4) ** 2 });
}
function drawChpPelote() {
  const L = G.chpPelote; if (!L) return;
  const R = CHP.peloteR, fade = clamp((CHP.peloteT - L.t) / 0.4, 0, 1);
  ctx.save(); ctx.globalAlpha = fade;
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.ellipse(L.x + 5, L.y + 8, R, R * 0.8, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#d9434c'; ctx.beginPath(); ctx.arc(L.x, L.y, R, 0, TAU); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(L.x, L.y, R, 0, TAU); ctx.clip();   // les brins de laine enroulés, qui tournent avec elle
  ctx.strokeStyle = '#a9262f'; ctx.lineWidth = 2;
  for (let k = -3; k <= 3; k++) { ctx.save(); ctx.translate(L.x, L.y); ctx.rotate(L.rot + (k % 2 ? 1.1 : 0)); ctx.beginPath(); ctx.ellipse(0, k * 6, R * 1.1, R * 0.35, 0, 0, TAU); ctx.stroke(); ctx.restore(); }
  ctx.restore();
  ctx.strokeStyle = '#8e1d24'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(L.x, L.y, R, 0, TAU); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.arc(L.x - R * 0.35, L.y - R * 0.4, R * 0.25, 0, TAU); ctx.fill();
  ctx.restore();
}
function drawChpArrow() {
  if (G.state !== 'play') return;
  const S = G.chp; if (S && S.phase === 'pose') edgeArrow(S.cx, S.cy);
}

// les sons du chat perché (rangés avec leur page, joués par AU.play)
Object.assign(AU.extra, {
  chpNew() { this.noise(0.18, { f: 1800, q: 0.9, vol: 0.05, sweep: 1.6 }); [659.25, 783.99, 987.77].forEach((f, i) => this.tone(f, 0.12, { type: 'triangle', vol: 0.045, when: 0.15 + i * 0.09 })); },
  chpJoin() { this.tone(700, 0.32, { type: 'sine', vol: 0.07, slide: 0.55 }); this.tone(980, 0.22, { type: 'triangle', vol: 0.04, when: 0.12, slide: 0.6 }); [1318.51, 1567.98, 1975.53].forEach((f, i) => this.tone(f, 0.05, { type: 'square', vol: 0.02, when: 0.4 + i * 0.06 })); },
  chpPerche() { this.tone(523.25, 0.08, { type: 'square', vol: 0.03 }); this.tone(1046.5, 0.12, { type: 'triangle', vol: 0.05, when: 0.06 }); this.noise(0.05, { f: 900, q: 1, vol: 0.05 }); },
  chpSaute() { this.tone(400, 0.16, { type: 'triangle', vol: 0.05, slide: 2 }); },
  chpSouffle() { if (this.throttle('chpSouffle', 300)) this.noise(0.35, { f: 1200, q: 0.6, vol: 0.04, sweep: 0.5 }); },
  chpChat(k) { this.tone(880 + (k || 0) * 80, 0.09, { type: 'square', vol: 0.035 }); this.tone(1320 + (k || 0) * 120, 0.14, { type: 'triangle', vol: 0.05, when: 0.07 }); this.noise(0.06, { f: 2400, q: 1, vol: 0.06 }); },
  chpWin() { this.tone(660, 0.45, { type: 'sine', vol: 0.07, slide: 0.6 }); [783.99, 987.77, 1174.66, 1567.98].forEach((f, i) => this.tone(f, 0.14, { type: 'triangle', vol: 0.05, when: 0.4 + i * 0.09 })); },
  chpRate() { this.tone(392, 0.2, { type: 'sawtooth', vol: 0.03, slide: 0.8 }); this.tone(294, 0.4, { type: 'sawtooth', vol: 0.03, when: 0.2, slide: 0.7 }); },
  chpRebond() { if (this.throttle('chpRebond', 90)) this.tone(160, 0.1, { type: 'sine', vol: 0.09, slide: 0.7 }); },
  chpHit(k) { if (this.throttle('chpHit', 50)) this.tone(520 + Math.min(20, k || 0) * 22, 0.07, { type: 'triangle', vol: 0.04 }); }
});
