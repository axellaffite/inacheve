'use strict';
// « Jacques a dit » (itération 47) : sur toutes les pages, un pantin de papier (un chapeau en papier journal, des attaches
// parisiennes aux épaules et aux hanches, une ficelle qu'on tire) vient donner des ordres à la goutte. On n'obéit que si
// « Jacques a dit » ! Six ordres : courir vers un bord, faire la statue, faire un pâté… et deux pièges glissés au milieu.
// Quatre bonnes réponses, et Jacques se tourne vers les ratures : « Jacques a dit : les ratures, à cloche-pied ! »
// Elles sautent sur place, trois fois, et chaque retombée leur fait mal.
// Une mécanique neuve : écouter avant d'agir (et parfois, ne rien faire).
// Les noms commencent par `jac` / `JAC`.

const JAC = { first: 105, firstPouce: 30, again: 60, intro: 2.2, grace: 0.45, order: 2.6, verdict: 0.85, n: 6, traps: 2, need: 4,
  dirNeed: 0.85, dirTrap: 0.5, statueMove: 0.3, statueTrap: 0.9, room: 420, fx: 210, fy: 20, sc: 1.45, pts: 60,
  hopR: 720, hops: 3, hopT: 0.44, hopH: 62, hopDmg: 12, hopBoss: 40, hopDelay: 0.35, hopWave: 0.5, away: 1.5 };
// les ordres : la direction à pousser (dx, dy), et ce que dit Jacques
const JAC_ORDRES = {
  haut: { dx: 0, dy: -1, txt: 'cours vers le haut !' },
  bas: { dx: 0, dy: 1, txt: 'cours vers le bas !' },
  gauche: { dx: -1, dy: 0, txt: 'cours à gauche !' },
  droite: { dx: 1, dy: 0, txt: 'cours à droite !' },
  statue: { txt: 'fais la statue !' },
  pate: { txt: 'fais un pâté !' }
};
const JAC_PHASES = ['invite', 'ordre', 'verdict', 'saute', 'fin'];
const JAC_VESTES = ['#d9453b', '#2f7fd0', '#2f9a52', '#e08a1c'];
VOISIN_SAYS.jac = ['Attention, il n’a pas dit « Jacques a dit » !', 'Moi, je fais toujours la statue trop tôt…', 'Jacques, c’est mon cousin en papier.', 'Écoute bien avant de courir !'];

const jacDir = k => JAC_ORDRES[k] && JAC_ORDRES[k].dx !== undefined;

// le pantin arrive à côté de la goutte ; prog : combien d'ordres sont déjà passés (tous réussis), pour le montage
function startJac(prog) {
  const p = G.p, done = clamp(prog | 0, 0, JAC.n - 1);
  G.jacN = (G.jacN || 0) + 1;
  const slots = [1, 2, 3, 4, 5], traps = [];   // deux pièges, jamais en premier
  while (traps.length < JAC.traps) { const i = slots.splice(rnd(slots.length) | 0, 1)[0]; traps.push(i); }
  G.jac = { phase: 'invite', pt: 0, t: 0, n: G.jacN, x: clamp(p.x + JAC.fx + 60, 40, WORLD.w - 40), y: clamp(p.y + JAC.fy - 40, 40, WORLD.h - 40),
    k: done, traps, marks: Array.from({ length: JAC.n }, (_, i) => i < done ? 1 : 0), ok: done, kind: null, trap: false,
    push: 0, moveT: 0, dashed: false, good: false, flap: 0, nod: 0, trapsSeen: traps.filter(i => i < done).length,
    veste: JAC_VESTES[(G.jacN - 1) % JAC_VESTES.length], last: null, win: false, endT: 0, said: '' };
  AU.play('jacNew');
  if (!G.jacSeen) { G.jacSeen = true; caption('Un pantin de papier veut jouer à « Jacques a dit » !', 3.2, 'hl'); caption('Obéis seulement quand Jacques l’a dit…', 3.2, 'hl'); }
  else caption('Jacques revient : on joue à « Jacques a dit » ?', 2.4, 'hl');
}

function jacBusy() {
  return G.boss || (G.colo && !G.colo.end) || (G.cerf && G.cerf.phase !== 'pose') || (G.scoub && G.scoub.phase === 'tresse') || (G.coc && G.coc.phase !== 'pose') || (G.cache && G.cache.phase !== 'fin') || (G.bil && G.bil.phase !== 'fin') || tacPlaying() || chzPlaying() || chpPlaying() || frtPlaying() || chfPlaying();
}
const jacPlaying = () => !!G.jac && G.jac.phase !== 'fin';

function stepJac(dt) {
  if (G.nextJac == null) G.nextJac = devoirHas('jacques') ? JAC.firstPouce : JAC.first;
  stepJacHops(dt);
  const S = G.jac;
  if (!S) {
    if (G.t >= G.nextJac && G.state === 'play') { if (jacBusy()) G.nextJac = G.t + 6; else startJac(); }
    return;
  }
  S.t += dt; S.pt += dt;
  S.flap = Math.max(0, S.flap - dt * 2.2); S.nod = Math.max(0, S.nod - dt * 2);
  const p = G.p, k = 1 - Math.exp(-dt * 5);   // le pantin suit la goutte, à sa droite
  S.x = lerp(S.x, clamp(p.x + JAC.fx, 60, WORLD.w - 60), k); S.y = lerp(S.y, clamp(p.y + JAC.fy, 120, WORLD.h - 60), k);
  if (S.phase === 'fin') { S.endT += dt; if (S.endT >= JAC.away) G.jac = null; return; }
  if (G.boss && S.phase !== 'saute') { jacLeave(S, 'Le patron arrive : Jacques file se cacher !'); return; }
  if (S.phase === 'invite') { if (S.pt >= JAC.intro) jacNext(S); return; }
  if (S.phase === 'ordre') { jacMeasure(S, dt); if (S.pt >= JAC.order) jacJudge(S); return; }
  if (S.phase === 'verdict') { if (S.pt >= JAC.verdict) { if (S.k >= JAC.n) jacEnd(S); else jacNext(S); } return; }
  if (S.phase === 'saute' && S.pt >= JAC.hopDelay + JAC.hopWave + JAC.hops * JAC.hopT) Object.assign(S, { phase: 'fin', endT: 0 });
}

// l'ordre suivant : une direction où il reste de la place, la statue ou un pâté (jamais deux fois le même d'affilée)
function jacNext(S) {
  const p = G.p, room = { haut: p.y, bas: WORLD.h - p.y, gauche: p.x, droite: WORLD.w - p.x };
  const kinds = Object.keys(JAC_ORDRES).filter(k => k !== S.last && (!jacDir(k) || room[k] > JAC.room) && !(k === 'pate' && devoirHas('sansPate')));
  const kind = kinds.length ? pick(kinds) : 'statue';
  const trap = S.traps.includes(S.k);
  Object.assign(S, { phase: 'ordre', pt: 0, kind, trap, last: kind, push: 0, moveT: 0, dashed: false });
  if (trap) S.trapsSeen++;
  S.said = (trap ? '' : 'Jacques a dit : ') + (trap ? JAC_ORDRES[kind].txt[0].toUpperCase() + JAC_ORDRES[kind].txt.slice(1) : JAC_ORDRES[kind].txt);
  AU.play('jacOrdre', S.k);
}
// pendant l'ordre : combien de temps la goutte pousse dans la direction, combien de temps elle bouge, et si elle a fait un pâté
function jacMeasure(S, dt) {
  const p = G.p, o = JAC_ORDRES[S.kind];
  if (p.dashT > 0) S.dashed = true;
  if (S.pt < JAC.grace) return;   // le temps d'entendre l'ordre
  if (jacDir(S.kind)) S.push += Math.max(0, (p.ix || 0) * o.dx + (p.iy || 0) * o.dy) * dt;
  if (p.moving) S.moveT += dt;
}
function jacOk(S) {
  if (jacDir(S.kind)) return S.trap ? S.push < JAC.dirTrap : S.push >= JAC.dirNeed;
  if (S.kind === 'statue') return S.trap ? S.moveT > JAC.statueTrap : S.moveT < JAC.statueMove;
  return S.trap ? !S.dashed : S.dashed;
}
function jacJudge(S) {
  const good = jacOk(S), p = G.p;
  S.marks[S.k] = good ? 1 : -1; S.k++; S.good = good;
  Object.assign(S, { phase: 'verdict', pt: 0 });
  if (good) {
    S.ok++; S.flap = 1; G.score += JAC.pts; jacXp(3);
    AU.play('jacBien', S.ok);
    addText(p.x, p.y - 40, S.trap ? 'pas piégé !' : 'bravo !', '#2f9a52', 24);
  } else {
    S.nod = 1;
    AU.play(S.trap ? 'jacPiege' : 'jacRate');
    if (S.trap) caption('Jacques n’a pas dit « Jacques a dit » !', 2.2, 'pink');
    else addText(p.x, p.y - 40, 'raté !', C.red, 24);
  }
}
function jacXp(n) {
  G.xp += n;
  while (G.xp >= G.xpNext) { G.xp -= G.xpNext; G.level++; G.xpNext = xpFor(G.level); G.pendingLv++; }
}
function jacEnd(S) {
  if (S.ok >= JAC.need) { jacWin(S); return; }
  AU.play('jacRate');
  caption('Seulement ' + S.ok + ' sur ' + JAC.n + ' : Jacques a dit qu’on rejouera tout à l’heure !', 3, 'pink');
  jacLeave(S, null);
}
function jacLeave(S, msg) {
  if (msg) caption(msg, 2.4, 'pink');
  Object.assign(S, { phase: 'fin', endT: 0, win: false });
  G.nextJac = G.t + (devoirHas('jacques') ? JAC.again / 2 : JAC.again);
}
// quatre bonnes réponses au moins : un cœur, et Jacques fait sauter les ratures à cloche-pied
function jacWin(S) {
  const p = G.p;
  G.jacs = (G.jacs || 0) + 1; G.score += 600; jacXp(14);
  if (p.hp < p.maxHp) { p.hp++; addText(p.x, p.y - 60, '+ un cœur', C.red, 26); }
  if (S.ok >= JAC.n) {   // sans faute : cinq lettrines d'or
    caption('Sans faute ! Jacques te lance cinq lettrines d’or', 2.6, 'green');
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; G.items.push({ x: S.x, y: S.y, vx: Math.cos(a) * 220, vy: Math.sin(a) * 220, ch: pick(LETTER_POOL), value: 7, rare: true, need: false, t: rnd(TAU), pull: false, rot: rnd(-0.4, 0.4) }); }
  }
  AU.play('jacWin'); AU.play('jacHop'); S.flap = 1;
  S.said = 'Jacques a dit : les ratures, à cloche-pied !';
  caption('Jacques a dit : les ratures, à cloche-pied !', 3.2, 'hl');
  Object.assign(S, { phase: 'saute', pt: 0, win: true });
  G.nextJac = G.t + (devoirHas('jacques') ? JAC.again / 2 : JAC.again);
  G.jacHopEnd = G.t + JAC.hopDelay + JAC.hopWave + JAC.hops * JAC.hopT + 0.1;
  for (const e of G.enemies) {
    if (e.dead || e.ghost) continue;
    const d = Math.hypot(e.x - p.x, e.y - p.y);
    if (d > JAC.hopR) continue;
    e.jacT0 = G.t + JAC.hopDelay + JAC.hopWave * d / JAC.hopR; e.jacL = 0;   // une vague qui part de la goutte
    e.jacUntil = e.jacT0 + JAC.hops * JAC.hopT;
    if (!e.isBoss && !ERRANTES.has(e.type)) { e.pin = Math.max(e.pin || 0, e.jacUntil - G.t); e.vx = 0; e.vy = 0; }
  }
  voisinSay('jac');
}
// les ratures sautent à cloche-pied : chaque retombée leur fait mal (les patrons et les machines prennent le coup sans sauter)
function stepJacHops() {
  if (!(G.jacHopEnd > G.t - 0.2)) return;
  for (const e of G.enemies) {
    if (e.jacT0 == null || e.dead) continue;
    const land = clamp(Math.floor((G.t - e.jacT0) / JAC.hopT), 0, JAC.hops);
    while (e.jacL < land) {
      e.jacL++;
      hurtEnemy(e, (e.isBoss ? JAC.hopBoss : JAC.hopDmg) * G.S.dmg, 'jacques');
      splat(e.x, e.y + e.r * 0.6, 10, C.pencil, 0.08, 3);
      AU.play('jacBoum', e.jacL);
      if (e.dead) { G.jacKills = (G.jacKills || 0) + 1; break; }
    }
    if (e.jacL >= JAC.hops || e.dead) e.jacT0 = null;
  }
}
// la hauteur du saut, lue par drawEnemy
function jacHopY(e) {
  if (e.jacT0 == null || G.t < e.jacT0) return 0;
  const t = G.t - e.jacT0, k = (t % JAC.hopT) / JAC.hopT;
  return Math.sin(Math.PI * k) * JAC.hopH * (0.7 + 0.3 * Math.min(1.5, e.r / 18));
}
const jacHopping = () => G.enemies ? G.enemies.filter(e => e.jacT0 != null && !e.dead).length : 0;

/* ----- le pilote : il obéit… sauf au premier piège des parties impaires, pour qu'on voie Jacques le reprendre ----- */
function jacBot() {
  const S = G.jac; if (!S || S.phase !== 'ordre') return null;
  const p = G.p, o = JAC_ORDRES[S.kind], fooled = S.trap && S.trapsSeen === 1 && S.n % 2 === 1;
  const obey = !S.trap || fooled;
  if (S.pt < 0.3) return null;   // le temps de comprendre
  if (jacDir(S.kind)) {
    if (obey) return { x: o.dx, y: o.dy, dash: false };
    return null;   // on continue comme si de rien n'était (jacFilter empêche juste d'y aller)
  }
  if (S.kind === 'statue') return obey ? { x: 0, y: 0, dash: false } : { x: Math.cos(G.t * 2.4), y: Math.sin(G.t * 2.4), dash: false };
  if (obey) { const d = G.botDir || { x: 1, y: 0 }; return S.dashed ? null : { x: d.x, y: d.y, dash: p.dashCd <= 0 }; }
  return null;
}
// le pilote, sur un piège : pas de pâté, et pas un pas dans la direction annoncée
function jacFilter(inp) {
  const j = jacBot(); if (j) return j;
  const S = G.jac; if (!S || S.phase !== 'ordre' || !S.trap) return inp;
  if (S.kind === 'pate') return { x: inp.x, y: inp.y, dash: false };
  if (jacDir(S.kind)) {
    const o = JAC_ORDRES[S.kind], along = inp.x * o.dx + inp.y * o.dy;
    if (along > 0) { const x = inp.x - along * o.dx * 1.6, y = inp.y - along * o.dy * 1.6, l = Math.hypot(x, y) || 1; return { x: x / l, y: y / l, dash: inp.dash }; }
  }
  return inp;
}

/* ----- dessin ----- */
// un membre du pantin : une bande de carton arrondie, accrochée par une attache parisienne dorée
function jacLimb(x, y, a, w, h, col) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.fillStyle = col; ctx.strokeStyle = C.graphite; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-w / 2, -w / 2, w, h + w / 2, w / 2) : ctx.rect(-w / 2, -w / 2, w, h + w / 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f6dcc0'; ctx.beginPath(); ctx.arc(0, h, w * 0.62, 0, TAU); ctx.fill(); ctx.stroke();   // la main (ou le pied)
  ctx.restore();
}
function jacFastener(x, y) { ctx.fillStyle = '#e2b53c'; ctx.strokeStyle = '#8a6410'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, 3, 0, TAU); ctx.fill(); ctx.stroke(); }
// la pose du pantin : il mime l'ordre (même quand c'est un piège !) ; « raise » : 0 bras le long du corps, π/2 à l'horizontale, π en l'air
function jacPose(S) {
  let al = 0.35, ar = 0.35, ll = 0.12, lr = 0.12, dy = 0, tilt = 0;
  const mime = S.phase === 'ordre' ? S.kind : S.phase === 'saute' ? 'saute' : null;
  if (mime === 'droite') { ar = Math.PI / 2; al = 0.2; tilt = 0.08; }
  else if (mime === 'gauche') { al = Math.PI / 2; ar = 0.2; tilt = -0.08; }
  else if (mime === 'haut') { al = ar = 2.9; dy = -4; }
  else if (mime === 'bas') { al = ar = 0.05; dy = 5; ll = lr = 0.35; }
  else if (mime === 'statue') { al = ar = 0.9; ll = lr = 0.25; }
  else if (mime === 'pate') { al = ar = Math.PI / 2; tilt = Math.sin(G.time * 18) * 0.12; }
  else if (mime === 'saute') { const h = Math.abs(Math.sin(G.time * 7)); al = ar = 1.4 + 1.4 * h; ll = 0.1; lr = 0.1 + 0.9 * h; dy = -12 * h; }
  const f = S.flap;   // on tire la ficelle : bras et jambes se lèvent ensemble
  al = lerp(al, 2.7, f); ar = lerp(ar, 2.7, f); ll = lerp(ll, 0.8, f); lr = lerp(lr, 0.8, f);
  if (S.nod > 0) tilt += Math.sin(S.nod * 18) * 0.15 * S.nod;   // il secoue la tête : non, non
  return { al, ar, ll, lr, dy, tilt };
}
function drawPantin(S, alpha) {
  const P = jacPose(S), x = S.x, y = S.y + P.dy + Math.sin(S.t * 3) * 2;
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(46,46,51,0.13)'; ctx.beginPath(); ctx.ellipse(S.x, S.y + 62 * JAC.sc, 26 * JAC.sc, 7 * JAC.sc, 0, 0, TAU); ctx.fill();
  ctx.translate(x, y); ctx.scale(JAC.sc, JAC.sc); ctx.rotate(P.tilt);
  const pull = 14 * S.flap;   // la ficelle et sa perle, qu'on tire vers le bas
  ctx.strokeStyle = 'rgba(110,92,64,0.85)'; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.moveTo(-14, -4); ctx.lineTo(0, 30 + pull); ctx.lineTo(14, -4); ctx.moveTo(-7, 18); ctx.lineTo(0, 30 + pull); ctx.lineTo(7, 18); ctx.moveTo(0, 30 + pull); ctx.lineTo(0, 52 + pull); ctx.stroke();
  ctx.fillStyle = '#c9421b'; ctx.beginPath(); ctx.arc(0, 55 + pull, 4, 0, TAU); ctx.fill();
  jacLimb(-7, 18, P.ll, 9, 26, '#3a4f8f'); jacLimb(7, 18, -P.lr, 9, 26, '#3a4f8f');   // les jambes (un pantalon bleu)
  jacLimb(-14, -4, P.al, 8, 24, S.veste); jacLimb(14, -4, -P.ar, 8, 24, S.veste);   // les bras
  ctx.fillStyle = S.veste; ctx.strokeStyle = C.graphite; ctx.lineWidth = 1.8;   // le corps : une veste de carton, trois boutons
  ctx.beginPath(); ctx.moveTo(-15, -10); ctx.lineTo(15, -10); ctx.lineTo(12, 22); ctx.lineTo(-12, 22); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fdfcf6'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, -3 + i * 8, 2, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#f6dcc0'; ctx.beginPath(); ctx.arc(0, -24, 13, 0, TAU); ctx.fill(); ctx.stroke();   // la tête
  const shut = S.kind === 'statue' && S.phase === 'ordre';
  ctx.fillStyle = C.graphite; ctx.strokeStyle = C.graphite; ctx.lineWidth = 1.5;
  if (shut) { ctx.beginPath(); ctx.moveTo(-7, -26); ctx.lineTo(-2, -26); ctx.moveTo(2, -26); ctx.lineTo(7, -26); ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(-4.5, -26, 1.7, 0, TAU); ctx.arc(4.5, -26, 1.7, 0, TAU); ctx.fill(); }
  ctx.fillStyle = 'rgba(232,110,110,0.45)'; ctx.beginPath(); ctx.arc(-8, -20, 3, 0, TAU); ctx.arc(8, -20, 3, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.strokeStyle = C.graphite;
  if (S.nod > 0) ctx.arc(0, -15, 4, Math.PI * 1.15, Math.PI * 1.85); else ctx.arc(0, -21, 5, 0.2, Math.PI - 0.2);
  ctx.stroke();
  ctx.fillStyle = '#ece7d6'; ctx.strokeStyle = C.pencil; ctx.lineWidth = 1.3;   // le chapeau en papier journal, avec ses lignes de texte
  ctx.beginPath(); ctx.moveTo(-17, -33); ctx.lineTo(0, -54); ctx.lineTo(17, -33); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ddd6c0'; ctx.fillRect(-18, -35, 36, 5); ctx.strokeRect(-18, -35, 36, 5);
  ctx.strokeStyle = 'rgba(80,80,90,0.45)'; ctx.lineWidth = 0.9; ctx.beginPath();
  for (let i = 0; i < 4; i++) { const yy = -38 - i * 4, w = 13 - i * 3; ctx.moveTo(-w, yy); ctx.lineTo(w, yy); }
  ctx.stroke();
  jacFastener(-14, -4); jacFastener(14, -4); jacFastener(-7, 18); jacFastener(7, 18);
  ctx.restore();
}
// la bulle : « Jacques a dit : … » (surligné) ou l'ordre tout seul, les six cases, et le temps qui reste
function drawJacBubble(S, alpha) {
  let line = S.phase === 'invite' ? 'On joue à « Jacques a dit » ?' : S.said;
  if (S.phase === 'verdict') line = S.good ? (S.trap ? 'Bien, je n’avais rien dit !' : 'Bravo !') : (S.trap ? 'Je n’ai pas dit « Jacques a dit » !' : 'Raté !');
  if (S.phase === 'fin' && !S.win) line = 'Au revoir !';
  if (!line) return;
  const bx = S.x, by = S.y + 66 * JAC.sc + 54, size = 30;   // sous le pantin : les sous-titres restent lisibles
  ctx.save(); ctx.font = '700 ' + size + 'px ' + FONT_MAIN;
  const w = Math.max(170, ctx.measureText(line).width + 40), h = 76;
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#fffef8'; ctx.strokeStyle = C.graphite; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx - w / 2, by - h / 2, w, h, 14) : ctx.rect(bx - w / 2, by - h / 2, w, h);
  ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(bx - 10, by - h / 2 + 1); ctx.lineTo(bx - 2, by - h / 2 - 16); ctx.lineTo(bx + 8, by - h / 2 + 1); ctx.fillStyle = '#fffef8'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(bx - 10, by - h / 2); ctx.lineTo(bx - 2, by - h / 2 - 16); ctx.lineTo(bx + 8, by - h / 2); ctx.stroke();
  ctx.restore();
  const col = S.phase === 'verdict' ? (S.good ? '#2f8a4a' : C.red) : C.ink;
  if (S.phase === 'ordre' && !S.trap || S.phase === 'saute') {   // « Jacques a dit » au surligneur jaune
    const pre = 'Jacques a dit : ', rest = line.slice(pre.length);
    ctx.save(); ctx.font = '700 ' + size + 'px ' + FONT_MAIN;
    const w1 = ctx.measureText(pre).width, w2 = ctx.measureText(rest).width, x0 = bx - (w1 + w2) / 2;
    ctx.restore();
    txt(pre, x0, by - 11, size, { align: 'left', hl: C.hl, alpha });
    txt(rest, x0 + w1, by - 11, size, { align: 'left', color: col, alpha });
  } else txt(line, bx, by - 11, size, { color: col, alpha });
  const n = JAC.n, gap = 24, x0 = bx - (n - 1) * gap / 2, y0 = by + 20;   // les six ordres : réussi, raté, ou à venir
  ctx.save(); ctx.globalAlpha = alpha; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = x0 + i * gap, m = S.marks[i];
    ctx.strokeStyle = i === S.k && S.phase === 'ordre' ? C.gold : 'rgba(109,109,116,0.6)';
    ctx.strokeRect(x - 7, y0 - 7, 14, 14);
    if (m === 1) { ctx.strokeStyle = '#2f9a52'; ctx.beginPath(); ctx.moveTo(x - 4, y0); ctx.lineTo(x - 1, y0 + 4); ctx.lineTo(x + 6, y0 - 6); ctx.stroke(); }
    if (m === -1) { ctx.strokeStyle = C.red; ctx.beginPath(); ctx.moveTo(x - 4, y0 - 4); ctx.lineTo(x + 4, y0 + 4); ctx.moveTo(x + 4, y0 - 4); ctx.lineTo(x - 4, y0 + 4); ctx.stroke(); }
  }
  if (S.phase === 'ordre') {   // le temps qui reste pour obéir
    const left = clamp(1 - S.pt / JAC.order, 0, 1);
    ctx.strokeStyle = left < 0.3 ? C.red : C.gold; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(bx - w / 2 + 14, by + h / 2 - 4); ctx.lineTo(bx - w / 2 + 14 + (w - 28) * left, by + h / 2 - 4); ctx.stroke();
  }
  ctx.restore();
}
// sous la goutte : une flèche en pointillés vers le bord demandé (même pour un piège), qui se remplit quand on y court
function drawJacArrow(S) {
  if (S.phase !== 'ordre' || !jacDir(S.kind) || S.pt < JAC.grace * 0.5) return;
  const p = G.p, o = JAC_ORDRES[S.kind], k = clamp(S.push / JAC.dirNeed, 0, 1), x0 = p.x + o.dx * 30, y0 = p.y + o.dy * 30, L = 90;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(109,109,116,0.45)'; ctx.setLineDash([4, 9]); ctx.lineDashOffset = -G.time * 30;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + o.dx * L, y0 + o.dy * L); ctx.stroke(); ctx.setLineDash([]);
  if (k > 0) { ctx.strokeStyle = S.trap ? C.red : '#2f9a52'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + o.dx * L * k, y0 + o.dy * L * k); ctx.stroke(); }
  const ex = x0 + o.dx * L, ey = y0 + o.dy * L;
  ctx.fillStyle = 'rgba(109,109,116,0.6)'; ctx.beginPath(); ctx.moveTo(ex + o.dx * 12, ey + o.dy * 12); ctx.lineTo(ex - o.dy * 8, ey + o.dx * 8); ctx.lineTo(ex + o.dy * 8, ey - o.dx * 8); ctx.closePath(); ctx.fill();
  ctx.restore();
}
// sous les ratures qui sautent : leur ombre sur la page
function drawJacShadows() {
  if (!(G.jacHopEnd > G.t - 0.2)) return;
  ctx.save(); ctx.fillStyle = 'rgba(46,46,51,0.16)';
  for (const e of G.enemies) {
    if (e.jacT0 == null || e.dead) continue;
    const h = jacHopY(e), s = 1 - h / 120;
    ctx.beginPath(); ctx.ellipse(e.x, e.y + e.r * 0.7, e.r * 0.9 * s, e.r * 0.32 * s, 0, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
function drawJac() {
  const S = G.jac; if (!S) return;
  const a = S.phase === 'invite' ? Math.min(1, S.pt * 3) : S.phase === 'fin' ? clamp(1 - S.endT / JAC.away, 0, 1) : 1;
  drawJacArrow(S);
  drawPantin(S, a);
  drawJacBubble(S, a);
}
