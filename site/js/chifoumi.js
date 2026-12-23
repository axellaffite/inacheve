'use strict';
// Pierre, feuille, ciseaux (itération 57) : sur toutes les pages, un terrain de craie se dessine par terre, avec trois cases
// (une pierre, une feuille, des ciseaux). On y entre, et une rature vient te défier : « Chi… fou… mi ! » Au « mi ! », la case
// où tu te tiens est ton coup. La pierre casse les ciseaux, la feuille enveloppe la pierre, les ciseaux coupent la feuille.
// Le secret : pendant qu'elle compte, la rature hésite, et sa main s'ouvre une fraction de seconde sur le coup qu'elle va jouer.
// Et chacune a sa manie (la têtue, la copieuse, la maligne, la rêveuse). Trois points gagnent la partie : ton dernier coup
// prend vie et file à travers la page (la pierre roule, la feuille enveloppe, les ciseaux coupent).
// Une mécanique neuve : lire l'adversaire (jusqu'ici, il fallait viser, courir, écouter ou suivre des yeux). Les noms commencent par `chf` / `CHF`.

const CHF = { first: 155, firstPouce: 55, again: 70, wait: 40, d0: 380, d1: 520, edge: 440,
  W: 230, H: 175, herY: 105, caseY: -72, caseDx: 108, caseR: 42, line: 22, shield: 30,   // la rature en bas, tes trois cases en haut
  callR: 1100, appel: 1.7, beat: [0.8, 0.68, 0.58], peekAt: 0.3, peek: [0.46, 0.36, 0.28],
  montre: 1.45, egal: 1.05, need: 3, maxThrows: 9, pts: 120, botReact: 0.26, botMiss: 0.1,
  flyV: 620, flyHops: 12, flyR: 900, flyT: 8, flyPause: 0.2, flyHit: 40, flyBoss: 120, wrap: 1.4 };
const CHF_PHASES = ['pose', 'appel', 'compte', 'montre', 'fin'];
const CHF_NOMS = ['pierre', 'feuille', 'ciseaux'];
const CHF_COUPS = { '0-2': 'La pierre casse les ciseaux !', '1-0': 'La feuille enveloppe la pierre !', '2-1': 'Les ciseaux coupent la feuille !' };
const CHF_ENVOL = ['La pierre roule à travers la page…', 'La feuille s’envole et enveloppe les ratures…', 'Les ciseaux filent à travers la page : clac, clac !'];
const CHF_PERSOS = {
  tetue: { nom: 'la têtue', desc: 'elle rejoue souvent le même coup' },
  copieuse: { nom: 'la copieuse', desc: 'elle imite souvent ton dernier coup' },
  maligne: { nom: 'la maligne', desc: 'elle joue souvent ce qui bat ton dernier coup' },
  reveuse: { nom: 'la rêveuse', desc: 'elle joue au petit bonheur' }
};
const CHF_PERSO_LIST = ['tetue', 'copieuse', 'maligne', 'reveuse'];
VOISIN_SAYS.chf = ['Regarde bien sa main !', 'Elle a hésité, tu as vu ?', 'Pierre… non, feuille !', 'Elle joue toujours pareil, non ?'];

const chfBeats = (a, b) => (a - b + 3) % 3 === 1;   // a bat b
const chfCounter = b => (b + 1) % 3;   // le coup qui bat b
const chfPlaying = () => !!G.chf && G.chf.phase !== 'pose' && G.chf.phase !== 'fin';
function chfOthers() {
  return (G.colo && !G.colo.end) || (G.cerf && G.cerf.phase !== 'pose') || (G.scoub && G.scoub.phase === 'tresse') || (G.coc && G.coc.phase !== 'pose') || (G.cache && G.cache.phase !== 'fin') || (G.bil && G.bil.phase !== 'fin') || jacPlaying() || tacPlaying() || chzPlaying() || chpPlaying() || frtPlaying();
}
const chfBusy = () => G.boss || chfOthers();
// la rature qui joue ne mord pas, rien ne lui fait mal, et la plume ne la vise pas
const chfSafe = e => e.chfUntil > G.t;
const chfCase = (S, k) => ({ x: S.cx + (k - 1) * CHF.caseDx, y: S.cy + CHF.caseY });
const chfInside = (S, x, y) => Math.abs(x - S.cx) < CHF.W && Math.abs(y - S.cy) < CHF.H;
function chfCaseAt(S, x, y) {
  for (let k = 0; k < 3; k++) { const c = chfCase(S, k); if (Math.abs(x - c.x) < CHF.caseR && Math.abs(y - c.y) < CHF.caseR) return k; }
  return -1;
}
const chfBeat = S => CHF.beat[S.lv];
const chfPeeking = S => S.phase === 'compte' && S.pt >= chfBeat(S) * CHF.peekAt && S.pt < chfBeat(S) * CHF.peekAt + CHF.peek[S.lv];
const chfCap = s => s.charAt(0).toUpperCase() + s.slice(1);

// le terrain se dessine par terre, assez loin, à l'écart des bords (near : distance imposée ; misses : les coups que le pilote
// rate exprès, comptés depuis 0 ; perso : la manie de la rature, pour le montage)
function startChf(near, misses, perso) {
  const p = G.p, m = CHF.edge;
  let cx = p.x, cy = p.y;
  for (let k = 0; k < 30; k++) {
    const a = rnd(TAU), d = near || rnd(CHF.d0, CHF.d1);
    cx = clamp(p.x + Math.cos(a) * d, m, WORLD.w - m); cy = clamp(p.y + Math.sin(a) * d, m, WORLD.h - m);
    if (Math.abs(cx - p.x) > CHF.W + 40 || Math.abs(cy - p.y) > CHF.H + 40) break;
  }
  G.chfN = (G.chfN || 0) + 1;
  const ps = CHF_PERSOS[perso] ? perso : CHF_PERSO_LIST[Math.floor(rand() * CHF_PERSO_LIST.length)];
  G.chf = { phase: 'pose', pt: 0, n: G.chfN, cx, cy, e: null, perso: ps, mine: 0, hers: 0, throws: 0, lv: 0, cue: 0, play: 0, pick: -1, res: null,
    lastMe: -1, lastHer: -1, lastWin: 0, botPick: 1, misses: misses || null, fx: null, win: false, endT: 0, goal: { x: cx, y: cy + CHF.caseY } };
  AU.play('chfNew');
  if (!G.chfSeen) { G.chfSeen = true; caption('Trois cases à la craie : pierre, feuille, ciseaux. On joue ?', 3.2, 'hl'); caption('Entre sur le terrain…', 2.4, 'hl'); }
  else caption('Le terrain de chifoumi est revenu : une revanche ?', 2.4, 'hl');
}

function stepChf(dt) {
  if (G.nextChf == null) G.nextChf = devoirHas('chifoumi') ? CHF.firstPouce : CHF.first;
  stepChfFly(dt);
  const S = G.chf;
  if (!S) {
    if (G.t >= G.nextChf && G.state === 'play') { if (chfBusy()) G.nextChf = G.t + 6; else startChf(); }
    return;
  }
  S.pt += dt;
  if (S.phase === 'fin') { S.endT += dt; if (S.endT >= 1.4) G.chf = null; return; }
  if (G.boss) { chfLeave(S, S.phase === 'pose' ? 'Le patron arrive : on efface le terrain.' : 'Le patron arrive : la partie s’arrête !'); return; }
  if (S.phase === 'pose') {
    if (chfInside(S, G.p.x, G.p.y) && !chfOthers()) chfJoin(S);
    else if (S.pt >= CHF.wait) chfLeave(S, 'Personne ne veut jouer : on efface le terrain.');
    return;
  }
  const e = S.e;
  if (!e || e.dead) { chfLeave(S, 'La rature s’est sauvée…'); return; }
  chfKeep(S);
  chfHold(e);
  const sx = S.cx, sy = S.cy + CHF.herY;
  if (S.phase === 'appel') {   // elle court à sa place, en face de toi
    const dx = sx - e.x, dy = sy - e.y, d = Math.hypot(dx, dy), step = Math.min(d, 520 * dt);
    if (d > 0.01) { e.x += dx / d * step; e.y += dy / d * step; }
    if (S.pt >= CHF.appel) { e.x = sx; e.y = sy; chfThrow(S); }
    return;
  }
  e.x = sx; e.y = sy;
  if (S.phase === 'compte') {
    const b = chfBeat(S), cue = S.pt >= 2 * b ? 2 : S.pt >= b ? 1 : 0;
    if (cue > S.cue) { S.cue = cue; AU.play('chfTic', cue); }
    if (S.pt >= 2 * b) chfReveal(S);
    return;
  }
  if (S.phase === 'montre' && S.pt >= (S.res === 'tie' ? CHF.egal : CHF.montre)) {
    if (S.mine >= CHF.need) chfWin(S);
    else if (S.hers >= CHF.need) chfLose(S, 'La rature gagne la partie… et te tire la langue !');
    else if (S.throws >= CHF.maxThrows) { if (S.mine > S.hers) chfWin(S); else chfLose(S, 'Trop de coups pour rien…'); }
    else chfThrow(S);
  }
}

// on entre sur le terrain : la rature la plus proche vient te défier (s'il n'y en a pas, une autre accourt)
function chfJoin(S) {
  const R2 = CHF.callR * CHF.callR;
  let best = null, bd = R2;
  for (const e of G.enemies) {
    if (e.dead || e.isBoss || e.ghost || ERRANTES.has(e.type) || e.pin > 0 || e.fall > 0 || e.chpTeam || e.chzTeam || e.tacTeam || e.frtTeam) continue;
    const d = (e.x - S.cx) ** 2 + (e.y - S.cy) ** 2; if (d < bd) { bd = d; best = e; }
  }
  if (!best) {
    let type = CH().pick(G.t, rand());
    if (!ETYPES[type] || ETYPES[type].boss || ERRANTES.has(type)) type = 'gribouillis';
    const a = rnd(TAU);
    best = spawnEnemy(type, clamp(S.cx + Math.cos(a) * 640, 40, WORLD.w - 40), clamp(S.cy + Math.sin(a) * 640, 40, WORLD.h - 40));
  }
  S.e = best; best.chfTeam = true; chfHold(best, 0.6);
  Object.assign(S, { phase: 'appel', pt: 0 });
  AU.play('chfJoin'); voisinSay('chf');
  const P = CHF_PERSOS[S.perso];
  caption(`Une rature te défie : c’est ${P.nom} (${P.desc})`, 3, 'pink');
  if (!G.chfRuleSeen) { G.chfRuleSeen = true; caption('Au « mi ! », mets-toi sur ton coup. Trois points pour gagner !', 3, 'hl'); }
}
function chfHold(e, s = 0.5) { e.vx = 0; e.vy = 0; e.pin = Math.max(e.pin || 0, s); e.chfUntil = G.t + s; }
// tu restes de ton côté du terrain ; les autres ratures restent dehors, et la craie arrête leurs coups
function chfKeep(S) {
  const p = G.p;
  p.x = clamp(p.x, S.cx - CHF.W + p.r + 6, S.cx + CHF.W - p.r - 6);
  p.y = clamp(p.y, S.cy - CHF.H + p.r + 6, S.cy + CHF.line - p.r - 4);
  for (const e of G.enemies) {
    if (e.dead || e.chfTeam || e.isBoss) continue;
    const ox = CHF.W + CHF.shield + e.r - Math.abs(e.x - S.cx), oy = CHF.H + CHF.shield + e.r - Math.abs(e.y - S.cy);
    if (ox <= 0 || oy <= 0) continue;
    if (ox < oy) e.x += Math.sign(e.x - S.cx || 1) * ox; else e.y += Math.sign(e.y - S.cy || 1) * oy;
  }
  for (const b of G.ebul) if (Math.abs(b.x - S.cx) < CHF.W + 10 && Math.abs(b.y - S.cy) < CHF.H + 10) b.life = 0;
}
// la manie de la rature : ce qu'elle va jouer (sa main la trahit pendant le compte)
function chfChoose(S) {
  const r = rand(), any = Math.floor(rand() * 3);
  if (S.perso === 'tetue' && S.lastHer >= 0 && r < 0.7) return S.lastHer;
  if (S.perso === 'copieuse' && S.lastMe >= 0 && r < 0.7) return S.lastMe;
  if (S.perso === 'maligne' && S.lastMe >= 0 && r < 0.7) return chfCounter(S.lastMe);
  return any;
}
// un nouveau coup : « Chi… fou… mi ! », un peu plus vite à chaque point
function chfThrow(S) {
  const play = chfChoose(S), miss = S.misses ? S.misses.includes(S.throws) : rand() < CHF.botMiss;
  Object.assign(S, { phase: 'compte', pt: 0, cue: 0, lv: Math.min(2, Math.max(S.mine, S.hers)), play, pick: -1, res: null, fx: null,
    botPick: miss ? (play + 2) % 3 : chfCounter(play) });
  AU.play('chfTic', 0);
  if (!S.throws && !G.chfPeekSeen) { G.chfPeekSeen = true; caption('Regarde bien sa main : elle hésite… et on voit ce qu’elle va jouer !', 3, 'green'); }
}
// « mi ! » : on montre
function chfReveal(S) {
  const p = G.p, e = S.e, k = chfCaseAt(S, p.x, p.y), h = S.play;
  S.throws++; S.pick = k; S.lastHer = h; if (k >= 0) S.lastMe = k;
  const res = k < 0 ? 'none' : k === h ? 'tie' : chfBeats(k, h) ? 'win' : 'lose';
  Object.assign(S, { phase: 'montre', pt: 0, res });
  if (res === 'win') {
    S.mine++; S.lastWin = k; G.score += CHF.pts; G.chfPoints = (G.chfPoints || 0) + 1;
    AU.play('chfOui', S.mine);
    addText(S.cx, e.y + e.r + 46, CHF_COUPS[k + '-' + h], C.gold, 26);
    addText(p.x, p.y - 64, `+ ${CHF.pts}`, C.gold, 20);
    S.fx = { k, x0: p.x, y0: p.y - 48, x1: e.x, y1: e.y };
  } else if (res === 'tie') {
    AU.play('chfEgal');
    addText(S.cx, S.cy + CHF.line + 30, 'Égalité ! On rejoue', C.ink, 28);
  } else {
    S.hers++;
    AU.play('chfNon');
    addText(S.cx, e.y + e.r + 46, res === 'none' ? 'Il fallait choisir une case !' : CHF_COUPS[h + '-' + k], C.red, 26);
    if (res === 'lose') S.fx = { k: h, x0: e.x, y0: e.y - 40, x1: p.x, y1: p.y };
  }
  G.cam.shake = Math.max(G.cam.shake, res === 'tie' ? 1 : 3);
}

function chfXp(n) {
  G.xp += n;
  while (G.xp >= G.xpNext) { G.xp -= G.xpNext; G.level++; G.xpNext = xpFor(G.level); G.pendingLv++; }
}
// trois points : un cœur, la rature est biffée, et ton dernier coup gagnant prend vie
function chfWin(S) {
  const p = G.p, e = S.e;
  G.chfs = (G.chfs || 0) + 1; G.score += 600; chfXp(14);
  if (p.hp < p.maxHp) { p.hp++; addText(p.x, p.y - 60, '+ un cœur', C.red, 26); }
  AU.play('chfWin');
  caption('Gagné ! ' + CHF_ENVOL[S.lastWin], 3.2, 'green');
  if (!S.hers) {   // sans perdre un seul point : cinq lettrines d'or
    caption('Trois à zéro ! Cinq lettrines d’or', 2.6, 'green');
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; G.items.push({ x: p.x, y: p.y, vx: Math.cos(a) * 220, vy: Math.sin(a) * 220, ch: pick(LETTER_POOL), value: 7, rare: true, need: false, t: rnd(TAU), pull: false, rot: rnd(-0.4, 0.4) }); }
  }
  G.chfFly = { k: S.lastWin, x: e.x, y: e.y, vx: 0, vy: 0, t: 0, hops: 0, tgt: null, hit: new Set(), flee: null, step: 0, pause: 0.45, spin: 0 };
  S.e = null;
  e.chfTeam = false; e.chfUntil = 0; e.pin = 0;
  hurtEnemy(e, e.hp + 9999, 'chf');
  if (e.dead) G.chfKills = (G.chfKills || 0) + 1;
  splat(e.x, e.y, 16, C.ink, 0.1, 6);
  Object.assign(S, { phase: 'fin', endT: 0, win: true });
  G.nextChf = G.t + (devoirHas('chifoumi') ? CHF.again / 2 : CHF.again);
  voisinSay('chf');
}
// la rature s'en va (pin : combien de temps elle reste plantée là, sans rien sentir)
function chfRelease(S, pin) {
  const e = S.e; S.e = null;
  if (!e || e.dead) return;
  e.chfTeam = false; e.pin = pin; e.chfUntil = G.t + pin;
}
function chfLose(S, msg) {
  AU.play('chfRate');
  caption(msg + ' On rejouera tout à l’heure !', 2.8, 'pink');
  chfRelease(S, 0.6);
  Object.assign(S, { phase: 'fin', endT: 0, win: false });
  G.nextChf = G.t + (devoirHas('chifoumi') ? CHF.again / 2 : CHF.again);
}
function chfLeave(S, msg) {
  if (msg) caption(msg, 2.4, 'pink');
  chfRelease(S, 0.2);
  Object.assign(S, { phase: 'fin', endT: 0, win: false });
  G.nextChf = G.t + (devoirHas('chifoumi') ? CHF.again / 2 : CHF.again);
}

// le coup gagnant prend vie : il file de rature en rature (la pierre cogne fort, la feuille enveloppe, les ciseaux vont plus loin)
function stepChfFly(dt) {
  const F = G.chfFly; if (!F) return;
  F.t += dt;
  if (F.t >= CHF.flyT) { G.chfFly = null; return; }
  F.spin += dt * Math.hypot(F.vx, F.vy) / 24;
  if (F.pause > 0) { F.pause -= dt; F.vx *= 0.8; F.vy *= 0.8; return; }
  F.step += dt;
  if (F.tgt && (F.tgt.dead || F.tgt.ghost)) F.tgt = null;
  const hops = CHF.flyHops + (F.k === 2 ? 4 : 0);
  if (!F.tgt && !F.flee) {
    let best = null, bd = CHF.flyR * CHF.flyR;
    if (F.hops < hops) for (const e of G.enemies) {
      if (e.dead || e.ghost || F.hit.has(e.id)) continue;
      const d = (e.x - F.x) ** 2 + (e.y - F.y) ** 2; if (d < bd) { bd = d; best = e; }
    }
    if (best) F.tgt = best;
    else {   // plus personne : il file vers le bord le plus proche
      const ex = F.x < WORLD.w - F.x ? -80 : WORLD.w + 80, ey = F.y < WORLD.h - F.y ? -80 : WORLD.h + 80;
      F.flee = Math.min(F.x, WORLD.w - F.x) < Math.min(F.y, WORLD.h - F.y) ? { x: ex, y: F.y } : { x: F.x, y: ey };
    }
  }
  const T = F.tgt || F.flee, dx = T.x - F.x, dy = T.y - F.y, d = Math.hypot(dx, dy) || 1;
  const k = 1 - Math.exp(-dt * 9);
  F.vx = lerp(F.vx, dx / d * CHF.flyV, k); F.vy = lerp(F.vy, dy / d * CHF.flyV, k);
  F.x += F.vx * dt; F.y += F.vy * dt;
  if (F.tgt && d < F.tgt.r + 18) {
    const e = F.tgt;
    F.hit.add(e.id); F.hops++; F.tgt = null; F.pause = CHF.flyPause;
    hurtEnemy(e, (e.isBoss ? CHF.flyBoss : CHF.flyHit) * (F.k === 0 ? 1.4 : 1) * G.S.dmg, 'chf');
    if (e.dead) G.chfKills = (G.chfKills || 0) + 1;
    else if (F.k === 1 && !e.isBoss) e.pin = Math.max(e.pin || 0, CHF.wrap);   // enveloppée dans la feuille : elle ne bouge plus
    AU.play('chfHit', F.k);
    if (F.hops % 3 === 1) addText(e.x, e.y - e.r - 16, ['boum !', 'enveloppée !', 'clac !'][F.k], C.gold, 20);
    for (let i = 0; i < 6; i++) G.parts.push({ x: e.x, y: e.y, vx: rnd(-140, 140), vy: rnd(-160, 40), life: 0.5, max: 0.5, size: rnd(2, 4), color: F.k === 0 ? C.pencil : F.k === 1 ? C.inkLight : C.red, drag: 2 });
  } else if (F.flee && d < 40) G.chfFly = null;
  for (const b of G.ebul) if ((b.x - F.x) ** 2 + (b.y - F.y) ** 2 < 30 * 30) b.life = 0;   // il arrête les coups au passage
}

/* ----- le pilote : il entre sur le terrain, attend au milieu, puis va sur le coup qui bat la main qu'il a vue hésiter ----- */
function chfBot() {
  const S = G.chf; if (!S || S.phase === 'pose' || S.phase === 'fin') return null;
  const p = G.p;
  let k = 1;
  if (S.phase === 'compte' && S.pt >= chfBeat(S) * CHF.peekAt + CHF.botReact) k = S.botPick;
  else if (S.phase === 'montre' && S.pick >= 0) k = S.pick;
  const c = chfCase(S, k), dx = c.x - p.x, dy = c.y - p.y, d = Math.hypot(dx, dy);
  if (d < 5) return { x: 0, y: 0, dash: false };
  const m = Math.max(d, 36);
  return { x: dx / m, y: dy / m, dash: false };
}
function chfTarget() {
  const S = G.chf; if (!S || S.phase === 'fin') return null;
  if (S.phase === 'pose' && chfOthers()) return null;
  const c = chfCase(S, S.phase === 'compte' ? S.botPick : 1);
  S.goal.x = c.x; S.goal.y = c.y; return S.goal;
}
const chfGoing = () => !!G.chf && G.chf.phase === 'pose' && !chfOthers() && Math.hypot(G.chf.cx - G.p.x, G.chf.cy + CHF.caseY - G.p.y) < 340;
const chfPulls = rn => !!G.chf && rn === G.chf.goal;

/* ----- dessin ----- */
// les trois coups, en objets : une pierre, une feuille de cahier, une paire de ciseaux d'écolier
function chfIcon(k, x, y, s = 1, rot = 0, alpha = 1, open = 0.5) {
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (k === 0) {   // la pierre : un galet gris, deux reflets
    ctx.fillStyle = '#9d9ca6'; ctx.strokeStyle = C.graphite; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-17, 4); ctx.quadraticCurveTo(-19, -9, -6, -14); ctx.quadraticCurveTo(8, -18, 16, -7); ctx.quadraticCurveTo(21, 5, 11, 12); ctx.quadraticCurveTo(-4, 17, -17, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#c4c3cc'; ctx.beginPath(); ctx.ellipse(-4, -7, 7, 3.4, -0.3, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(46,46,51,0.45)'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(3, 4); ctx.lineTo(9, 1); ctx.moveTo(-9, 6); ctx.lineTo(-4, 8); ctx.stroke();
  } else if (k === 1) {   // la feuille : une page à lignes, sa marge rouge et un coin corné
    ctx.fillStyle = '#fffdf4'; ctx.strokeStyle = C.graphite; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-14, -18); ctx.lineTo(8, -18); ctx.lineTo(14, -12); ctx.lineTo(14, 18); ctx.lineTo(-14, 18); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = C.rule; ctx.lineWidth = 1.2; for (let i = -10; i <= 14; i += 5) { ctx.beginPath(); ctx.moveTo(-12, i); ctx.lineTo(12, i); ctx.stroke(); }
    ctx.strokeStyle = C.margin; ctx.beginPath(); ctx.moveTo(-8, -16); ctx.lineTo(-8, 16); ctx.stroke();
    ctx.fillStyle = '#e9e4d2'; ctx.strokeStyle = C.graphite; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(8, -18); ctx.lineTo(8, -12); ctx.lineTo(14, -12); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else {   // les ciseaux : deux lames grises et deux anneaux rouges, à bouts ronds
    const o = 0.18 + open * 0.32;
    for (const sg of [-1, 1]) {
      ctx.save(); ctx.rotate(sg * o);
      ctx.fillStyle = '#d7d9e0'; ctx.strokeStyle = C.graphite; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(sg * 3.5, -6); ctx.quadraticCurveTo(sg * 2.5, -20, 0, -22); ctx.quadraticCurveTo(-sg * 1.5, -12, -sg * 1.5, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = sg < 0 ? C.red : '#3c66c4'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.ellipse(-sg * 5, 12, 5.5, 7, sg * 0.3, 0, TAU); ctx.stroke();
      ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-sg * 1, 2); ctx.lineTo(-sg * 3.5, 6); ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(0, 1, 2, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
// la main de la rature : un poing (pierre), une main à plat (feuille), deux doigts en V (ciseaux)
function chfHand(x, y, k, s = 1, alpha = 1) {
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); ctx.scale(s, s);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const finger = (x0, y0, x1, y1) => {
    ctx.strokeStyle = C.graphite; ctx.lineWidth = 6.4; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.strokeStyle = '#fbf4e4'; ctx.lineWidth = 3.6; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  };
  if (k === 1) for (const f of [-6, -2, 2, 6]) finger(f, -4, f * 1.2, -20);
  else if (k === 2) { finger(-2, -4, -8, -21); finger(2, -4, 8, -21); }
  if (k === 1) finger(-9, 2, -16, -6);   // le pouce écarté
  ctx.fillStyle = '#fbf4e4'; ctx.strokeStyle = C.graphite; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.ellipse(0, 0, 10, 9, 0, 0, TAU); ctx.fill(); ctx.stroke();
  if (k !== 1) { ctx.lineWidth = 1; for (const f of [-4, 0, 4]) { ctx.beginPath(); ctx.moveTo(f, -7); ctx.lineTo(f, -2); ctx.stroke(); } }   // les doigts repliés
  ctx.restore();
}
// par terre : le terrain à la craie, la ligne du milieu, la place de la rature et les trois cases
function drawChfGround() {
  const S = G.chf; if (!S) return;
  const v = viewRect(), mg = CHF.W + 120;
  if (S.cx < v.x0 - mg || S.cx > v.x1 + mg || S.cy < v.y0 - mg || S.cy > v.y1 + mg) return;
  const a = S.phase === 'fin' ? clamp(1 - S.endT / 1.4, 0, 1) : S.phase === 'pose' ? Math.min(1, S.pt * 3) : 1;
  ctx.save();
  ctx.globalAlpha = a * 0.55; ctx.strokeStyle = C.pencil; ctx.lineWidth = 3; ctx.setLineDash([14, 10]);
  ctx.strokeRect(S.cx - CHF.W, S.cy - CHF.H, CHF.W * 2, CHF.H * 2); ctx.setLineDash([]);
  ctx.globalAlpha = a * 0.7; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(S.cx - CHF.W + 14, S.cy + CHF.line); ctx.lineTo(S.cx + CHF.W - 14, S.cy + CHF.line); ctx.stroke();   // la ligne du milieu
  ctx.beginPath(); ctx.arc(S.cx, S.cy + CHF.herY, 34, 0, TAU); ctx.stroke();   // la place de la rature
  ctx.restore();
  const me = S.phase === 'compte' || S.phase === 'montre' ? chfCaseAt(S, G.p.x, G.p.y) : -1;
  for (let k = 0; k < 3; k++) {
    const c = chfCase(S, k), r = CHF.caseR - 4, lit = k === me;
    ctx.save(); ctx.globalAlpha = a;
    if (lit) { ctx.fillStyle = S.phase === 'montre' ? (S.res === 'win' ? C.hlGreen : S.res === 'tie' ? C.hl : C.hlPink) : C.hl; ctx.fillRect(c.x - r, c.y - r, r * 2, r * 2); }
    ctx.strokeStyle = C.pencil; ctx.lineWidth = lit ? 3.2 : 2.2; ctx.strokeRect(c.x - r, c.y - r, r * 2, r * 2);
    ctx.restore();
    chfIcon(k, c.x, c.y - 6, 1.05, 0, a);
    txt(CHF_NOMS[k], c.x, c.y + r + 14, 18, { color: C.pencil, alpha: a });
  }
  if (S.phase === 'pose') {
    txt('Pierre, feuille, ciseaux', S.cx, S.cy + CHF.H + 28, 28, { color: C.ink, alpha: a, hl: C.hl });
    txt('chi-fou-mi ?', S.cx, S.cy + CHF.herY, 22, { color: C.pencil, alpha: a });
    ctx.save(); ctx.strokeStyle = C.gold; ctx.globalAlpha = a * (0.45 + 0.3 * Math.sin(G.time * 5)); ctx.lineWidth = 3; ctx.setLineDash([8, 7]);
    ctx.strokeRect(S.cx - CHF.W + 8, S.cy - CHF.H + 8, CHF.W * 2 - 16, CHF.H + CHF.line - 16); ctx.setLineDash([]); ctx.restore();
  }
}
// au-dessus : la main de la rature, le compte, les coups montrés, le score ; et le coup gagnant qui s'envole
function drawChf() {
  drawChfFly();
  const S = G.chf; if (!S || S.phase === 'pose' || S.phase === 'fin' || !S.e) return;
  const e = S.e, hx = e.x + e.r + 28, hy = e.y + 4;
  txt(CHF_PERSOS[S.perso].nom, e.x, e.y + e.r + 20, 18, { color: C.pencil });
  if (S.phase === 'appel') chfHand(hx, hy, 0, 1.7);
  else if (S.phase === 'compte') {
    const b = chfBeat(S), u = (S.pt / b) % 1, bob = -Math.sin(Math.min(1, u * 1.25) * Math.PI) * 16;
    if (chfPeeking(S)) chfHand(hx + Math.sin(G.time * 40) * 1.5, hy - 12, S.play, 1.8);   // elle hésite : sa main s'ouvre un instant
    else chfHand(hx, hy + bob, 0, 1.7);
    const word = ['Chi…', 'fou…', 'mi !'][S.cue];
    txt(word, S.cx - 110, S.cy + CHF.herY, 40 * (1 + 0.3 * Math.max(0, 1 - u * 5)), { color: C.red, hl: C.hl });
  } else if (S.phase === 'montre') {
    const pop = 1 + 0.35 * Math.max(0, 1 - S.pt * 4);
    chfHand(hx, hy - 8, S.play, 2 * pop);
    chfIcon(S.play, e.x, e.y - e.r - 30, 1.2 * pop);
    if (S.pick >= 0) chfIcon(S.pick, G.p.x, G.p.y - G.p.r - 34, 1.2 * pop);
    else txt('?', G.p.x, G.p.y - G.p.r - 30, 30, { color: C.red });
    if (S.fx) {   // le coup gagnant file sur le perdant
      const f = S.fx, t = clamp((S.pt - 0.2) / 0.4, 0, 1), arc = Math.sin(t * Math.PI) * 50;
      if (t > 0 && t < 1) chfIcon(f.k, lerp(f.x0, f.x1, t), lerp(f.y0, f.y1, t) - arc, 1.4, t * 6, 1, Math.abs(Math.sin(t * 12)));
    }
  }
  // le score, aux deux bouts de la ligne du milieu : tes points en or, les siens en rouge
  const y = S.cy + CHF.line, x0 = S.cx - CHF.W + 30, x1 = S.cx + CHF.W - 30;
  txt('toi', x0, y - 22, 20, { color: C.ink });
  txt('elle', x1, y - 22, 20, { color: C.red });
  for (let k = 0; k < CHF.need; k++) {
    for (const [sx, n, col] of [[x0 - 22 + k * 22, S.mine, C.gold], [x1 + 22 - k * 22, S.hers, C.red]]) {
      ctx.save(); ctx.fillStyle = '#fdfcf6'; ctx.strokeStyle = col; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(sx, y, 7, 0, TAU); ctx.fill(); if (k < n) { ctx.fillStyle = col; ctx.fill(); } ctx.stroke(); ctx.restore();
    }
  }
}
// le coup gagnant, en vol : la pierre roule, la feuille volette, les ciseaux claquent
function drawChfFly() {
  const F = G.chfFly; if (!F) return;
  const fade = clamp((CHF.flyT - F.t) / 0.4, 0, 1), big = 2.1;
  ctx.save(); ctx.globalAlpha = fade * 0.16; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(F.x + 6, F.y + 26, 30, 9, 0, 0, TAU); ctx.fill(); ctx.restore();
  if (F.k === 0) chfIcon(0, F.x, F.y, big, F.spin, fade);
  else if (F.k === 1) chfIcon(1, F.x, F.y - 8 + Math.sin(F.t * 9) * 5, big, Math.sin(F.t * 7) * 0.5, fade);
  else chfIcon(2, F.x, F.y, big, Math.atan2(F.vy, F.vx) + Math.PI / 2, fade, Math.abs(Math.sin(F.t * 14)));
}
function drawChfArrow() {
  if (G.state !== 'play') return;
  const S = G.chf; if (S && S.phase === 'pose') edgeArrow(S.cx, S.cy);
}

// les sons du chifoumi (rangés avec leur page, joués par AU.play)
Object.assign(AU.extra, {
  chfNew() { this.noise(0.18, { f: 1800, q: 1, vol: 0.04, sweep: 1.6 }); [523.25, 659.25, 783.99].forEach((f, i) => this.tone(f, 0.12, { type: 'triangle', vol: 0.045, when: 0.12 + i * 0.08 })); },
  chfJoin() { [392, 523.25, 392, 659.25].forEach((f, i) => this.tone(f, 0.12, { type: 'square', vol: 0.025, when: i * 0.09 })); },
  chfTic(k) { const f = k === 2 ? 1320 : 880; this.tone(f, 0.07, { type: 'square', vol: 0.03 }); this.noise(0.05, { f: k === 2 ? 3000 : 1800, q: 3, vol: 0.06 }); },
  chfOui(k) { [1046.5, 1318.51, 1567.98].forEach((f, i) => this.tone(f * (1 + (k || 0) * 0.06), 0.14, { type: 'sine', vol: 0.06, when: i * 0.07 })); },
  chfNon() { this.tone(330, 0.16, { type: 'square', vol: 0.03 }); this.tone(247, 0.3, { type: 'square', vol: 0.03, when: 0.15 }); },
  chfEgal() { this.tone(587.33, 0.1, { type: 'triangle', vol: 0.04 }); this.tone(587.33, 0.14, { type: 'triangle', vol: 0.04, when: 0.14 }); },
  chfWin() { [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.51].forEach((f, i) => this.tone(f, i === 6 ? 0.4 : 0.11, { type: 'triangle', vol: 0.045, when: i * 0.08 })); },
  chfRate() { this.tone(392, 0.2, { type: 'sawtooth', vol: 0.03, slide: 0.8 }); this.tone(294, 0.4, { type: 'sawtooth', vol: 0.03, when: 0.2, slide: 0.7 }); },
  chfHit(k) { if (!this.throttle('chfHit', 50)) return; if (k === 0) this.noise(0.12, { f: 500, q: 0.8, vol: 0.12, type: 'lowpass' }); else if (k === 1) this.noise(0.1, { f: 2600, q: 1, vol: 0.05, sweep: 0.5 }); else { this.noise(0.04, { f: 5000, q: 3, vol: 0.06 }); this.noise(0.04, { f: 5500, q: 3, vol: 0.05, when: 0.06 }); } }
});
