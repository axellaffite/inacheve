'use strict';
// Le cache-cache (itération 43) : sur toutes les pages, une gommette (une étoile jaune, puis un cœur rose, puis un rond bleu)
// vient proposer une partie de cache-cache. La goutte ferme les yeux et compte jusqu'à dix, la gommette se glisse sous la page.
// Pas de flèche, pas de pointillés : seulement « tu gèles… tu chauffes… tu brûles ! » et un petit thermomètre. Trouvée : « Coucou ! »
// Les trois trouvées, elles se collent sur les ratures d'alentour, qui restent figées comme des images dans un cahier.
// Une mécanique neuve : chercher à l'aveugle, guidé par le chaud et le froid.

const CACHE = { first: 85, firstPouce: 20, again: 60, invite: 1.7, count: 3, count2: 2.2, seek: 35, d0: 420, d1: 700, more: 60,
  found: 46, bump: 175, giggle: 2.2, hintAt: 9, hintEvery: 9, hintT: 2.4,
  coucouR: 320, coucouT: 0.55, coucouDmg: 30, coucouBoss: 90, pop: 0.5, fly: 0.6, next: 1.25,
  stickN: 12, stickR: 640, stickDmg: 16, stickBoss: 120, stickT: 4.5, flyT: 0.4, away: 1.4 };
// les trois joueuses, dans l'ordre où elles se cachent
const GOMMETTES = [
  { k: 'etoile', name: 'l’étoile', c: '#ffd83d', d: '#a07800' },
  { k: 'coeur', name: 'le cœur', c: '#ff6b8b', d: '#9c2440' },
  { k: 'rond', name: 'le rond', c: '#3fb6e8', d: '#1f5f7a' }
];
// la planche de gommettes de la fin : les trois joueuses et leurs cousines
const GOM_PLANCHE = GOMMETTES.concat([{ k: 'triangle', c: '#7ad957', d: '#2f6b1f' }, { k: 'carre', c: '#ff9a3c', d: '#9a4f00' }]);
const CACHE_CHIFFRES = ['un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix'];
const CACHE_PHASES = ['invite', 'compte', 'cherche', 'coucou', 'fin'];
VOISIN_SAYS.cache = ['Je ne dirai rien… mais regarde par là !', 'Tu chauffes, tu chauffes !', 'Moi, je me cache toujours sous la marge.', 'Hi hi, je l’ai vue bouger !'];

// une gommette arrive à côté de la goutte et propose une partie (found : combien sont déjà trouvées, pour le montage)
function startCache(found) {
  const p = G.p, f = clamp(found || 0, 0, GOMMETTES.length - 1);
  G.cacheN = (G.cacheN || 0) + 1;
  G.cache = { phase: 'invite', i: f, found: GOMMETTES.slice(0, f).map((g, j) => j), pt: 0, t: 0, n: G.cacheN,
    x: clamp(p.x + 70, 60, WORLD.w - 60), y: clamp(p.y - 60, 60, WORLD.h - 60), hx: 0, hy: 0, d: 1e9, dRef: 1e9, trend: 0, refT: 0,
    bipT: 0, gigT: 0, said: -1, goal: { x: p.x, y: p.y }, won: false, endT: 0 };
  AU.play('cacheNew');
  if (!G.cacheSeen) { G.cacheSeen = true; caption('Une gommette veut jouer à cache-cache !', 3, 'hl'); caption('Ferme les yeux et compte jusqu’à dix…', 3, 'hl'); }
  else caption('Une gommette veut jouer à cache-cache !', 2.4, 'hl');
}

// la cachette : sous la page, assez loin, et un peu plus loin à chaque gommette
function cacheHide(S) {
  const p = G.p, m = 170, far = S.i * CACHE.more;
  let x = p.x, y = p.y;
  for (let k = 0; k < 30; k++) {
    const a = rnd(TAU), d = rnd(CACHE.d0, CACHE.d1) + far;
    x = clamp(p.x + Math.cos(a) * d, m, WORLD.w - m); y = clamp(p.y + Math.sin(a) * d, m, WORLD.h - m);
    if (Math.hypot(x - p.x, y - p.y) > CACHE.d0 * 0.8) break;
  }
  Object.assign(S, { hx: x, hy: y, d: Math.hypot(x - p.x, y - p.y), dRef: Math.hypot(x - p.x, y - p.y), trend: 0, refT: 0, bipT: 0.6, gigT: CACHE.giggle, said: -1, hintN: 0, hint: 0 });
}

function stepCache(dt) {
  if (G.nextCache == null) G.nextCache = devoirHas('gommettes') ? CACHE.firstPouce : CACHE.first;
  stepCacheFx(dt);
  const S = G.cache;
  if (!S) {
    if (G.t >= G.nextCache && G.state === 'play') {
      const busy = G.boss || (G.colo && !G.colo.end) || (G.cerf && G.cerf.phase !== 'pose') || (G.scoub && G.scoub.phase === 'tresse') || (G.coc && G.coc.phase !== 'pose') || (G.bil && G.bil.phase !== 'fin') || jacPlaying() || tacPlaying() || chzPlaying() || chpPlaying() || frtPlaying() || chfPlaying();
      if (busy) G.nextCache = G.t + 6; else startCache();
    }
    return;
  }
  S.t += dt; S.pt += dt;
  const p = G.p;
  if (S.phase === 'invite') {   // elle sautille à côté de la goutte, puis file se cacher
    S.x = lerp(S.x, p.x + 70, Math.min(1, dt * 4)); S.y = lerp(S.y, p.y - 60, Math.min(1, dt * 4));
    if (S.pt >= CACHE.invite) { Object.assign(S, { phase: 'compte', pt: 0, fromX: S.x, fromY: S.y }); cacheHide(S); }
    return;
  }
  if (S.phase === 'compte') {   // un, deux, trois… les yeux fermés
    const len = S.i ? CACHE.count2 : CACHE.count, n = Math.min(10, Math.floor(S.pt / len * 10) + 1);
    if (n !== S.said) { S.said = n; AU.play('cacheCompte', n); }
    if (S.pt >= len) {
      Object.assign(S, { phase: 'cherche', pt: 0 });
      caption('« Prête ou pas, j’arrive ! »', 2.4, 'green');
      if (!G.cacheSeekSeen) { G.cacheSeekSeen = true; caption('Pas de flèche : écoute si tu chauffes ou si tu refroidis', 3.6, 'hl'); }
    }
    return;
  }
  if (S.phase === 'cherche') { cacheSeek(S, dt); return; }
  if (S.phase === 'coucou') {
    if (S.pt >= CACHE.next) {
      if (S.found.length >= GOMMETTES.length) cacheWin(S);
      else { Object.assign(S, { phase: 'invite', pt: 0, i: S.found.length, x: p.x + 40, y: p.y - 30 }); AU.play('cacheNew'); }
    }
    return;
  }
  if (S.phase === 'fin') { S.endT += dt; if (S.endT >= CACHE.away) G.cache = null; }
}

// chercher : le chaud et le froid, le petit bip qui s'accélère, et la bosse sous la page quand on brûle
function cacheSeek(S, dt) {
  const p = G.p;
  S.d = Math.hypot(S.hx - p.x, S.hy - p.y);
  if (S.d < CACHE.found + p.r) { cacheFound(S); return; }
  S.refT += dt;
  if (S.refT >= 0.5) { S.refT = 0; S.trend = S.d < S.dRef - 12 ? 1 : S.d > S.dRef + 12 ? -1 : S.trend; S.dRef = S.d; }
  const k = cacheHeat(S.d);
  S.bipT -= dt;
  if (S.bipT <= 0) { AU.play('cacheBip', Math.round(k * 10)); S.bipT = lerp(1.05, 0.15, k); }
  if (S.d < CACHE.bump) { S.gigT -= dt; if (S.gigT <= 0) { S.gigT = CACHE.giggle; addText(S.hx, S.hy - 40, 'hi hi !', GOMMETTES[S.i].d, 20); AU.play('cacheRire'); } }
  // le voisin de table triche un peu : au bout d'un moment, il montre la direction du doigt
  S.hint = Math.max(0, S.hint - dt);
  if (G.v && S.pt >= CACHE.hintAt + S.hintN * CACHE.hintEvery) { S.hintN++; S.hint = CACHE.hintT; voisinSay('cache'); }
  // le pilote cherche en spirale : il ne file pas droit sur la cachette, il tourne autour en se rapprochant
  const a = S.t * 1.7, r = Math.min(200, S.d * 0.38);
  S.goal.x = S.hx + Math.cos(a) * r; S.goal.y = S.hy + Math.sin(a) * r;
  if (S.pt >= CACHE.seek) {   // trop long : elle sort toute seule
    AU.play('cacheRate');
    caption('« Je suis là ! » La gommette en a eu assez d’attendre…', 3, 'pink');
    Object.assign(S, { phase: 'fin', endT: 0, won: false });
    G.nextCache = G.t + (devoirHas('gommettes') ? CACHE.again / 2 : CACHE.again);
  }
}
const cacheHeat = d => clamp(1 - (d - 60) / 700, 0, 1);
function cacheWord(S) {
  if (S.d < CACHE.bump) return 'tu brûles !';
  if (S.d < 320) return S.trend < 0 ? 'tu refroidis…' : 'tu chauffes !';
  if (S.d < 560) return S.trend > 0 ? 'tu chauffes' : S.trend < 0 ? 'tu refroidis…' : 'tu tiédis';
  return S.trend > 0 ? 'tu as froid' : 'tu gèles !';
}

// « Coucou ! » : la gommette saute hors de la page et tout ce qui est autour prend le choc
function cacheFound(S) {
  const g = GOMMETTES[S.i];
  S.found = S.found.concat([S.i]);
  Object.assign(S, { phase: 'coucou', pt: 0 });
  G.score += 200; cacheXp(6);
  G.cacheWaveN = (G.cacheWaveN || 0) + 1;
  G.cacheWave = { x: S.hx, y: S.hy, t: 0, n: G.cacheWaveN, g: S.i };
  AU.play('cacheCoucou'); G.cam.shake = Math.max(G.cam.shake, 4);
  caption('« Coucou ! » Trouvé : ' + g.name + ' (' + S.found.length + ' / ' + GOMMETTES.length + ')', 2.6, 'green');
  splat(S.hx, S.hy, 26, g.c, 0.12, 6);
}
function cacheXp(n) {
  G.xp += n;
  while (G.xp >= G.xpNext) { G.xp -= G.xpNext; G.level++; G.xpNext = xpFor(G.level); G.pendingLv++; }
}
// les trois trouvées : un cœur, et toute la planche de gommettes se colle sur les ratures autour
function cacheWin(S) {
  const p = G.p;
  G.caches = (G.caches || 0) + 1; G.score += 600; cacheXp(14);
  if (p.hp < p.maxHp) { p.hp++; addText(p.x, p.y - 40, '+ un cœur', C.red, 26); }
  AU.play('cacheWin'); G.cam.shake = Math.max(G.cam.shake, 5);
  caption('Toutes trouvées ! Les gommettes se collent partout !', 3.2, 'hl');
  const R2 = CACHE.stickR ** 2;
  const tg = G.enemies.filter(e => !e.dead && !e.ghost && (e.x - p.x) ** 2 + (e.y - p.y) ** 2 < R2)
    .map(e => [e, (e.x - p.x) ** 2 + (e.y - p.y) ** 2]).sort((a, b) => a[1] - b[1]).slice(0, CACHE.stickN).map(q => q[0]);
  const vols = tg.map((e, i) => ({ x0: p.x, y0: p.y, e, tx: e.x, ty: e.y, t: -i * 0.05, g: i % GOM_PLANCHE.length, rot: rnd(-0.6, 0.6), done: false }));
  for (let i = vols.length; i < 6; i++) {   // pas assez de ratures : les gommettes se collent quand même sur la page
    const a = i / 6 * TAU;
    vols.push({ x0: p.x, y0: p.y, e: null, tx: p.x + Math.cos(a) * 220, ty: p.y + Math.sin(a) * 220, t: -i * 0.05, g: i % GOM_PLANCHE.length, rot: rnd(-0.6, 0.6), done: false });
  }
  G.gomVols = (G.gomVols || []).concat(vols);
  Object.assign(S, { phase: 'fin', endT: 0, won: true });
  G.nextCache = G.t + (devoirHas('gommettes') ? CACHE.again / 2 : CACHE.again);
  voisinSay('cache');
}

function stepCacheFx(dt) {
  const W2 = G.cacheWave;
  if (W2) {   // le choc du « coucou »
    W2.t += dt;
    const R = CACHE.coucouR * ease(Math.min(1, W2.t / CACHE.coucouT));
    query(W2.x, W2.y, R + 60, tmpA);
    for (const e of tmpA) {
      if (e.dead || e.ghost || e.cacheWave === W2.n || (e.x - W2.x) ** 2 + (e.y - W2.y) ** 2 > (R + e.r) ** 2) continue;
      e.cacheWave = W2.n;
      hurtEnemy(e, (e.isBoss ? CACHE.coucouBoss : CACHE.coucouDmg) * G.S.dmg, 'cache');
      if (e.dead) G.cacheKills = (G.cacheKills || 0) + 1;
      else if (!e.isBoss) { const d = Math.hypot(e.x - W2.x, e.y - W2.y) || 1; e.vx += (e.x - W2.x) / d * 320; e.vy += (e.y - W2.y) / d * 320; }
    }
    for (const b of G.ebul) if ((b.x - W2.x) ** 2 + (b.y - W2.y) ** 2 < R * R) b.life = 0;
    if (W2.t >= CACHE.coucouT + 0.45) G.cacheWave = null;
  }
  if (!G.gomVols || !G.gomVols.length) return;
  for (const v of G.gomVols) {   // la planche de gommettes : chacune file vers sa rature et s'y colle
    v.t += dt;
    if (v.e && !v.e.dead) { v.tx = v.e.x; v.ty = v.e.y; }
    if (v.done || v.t < CACHE.flyT) continue;
    v.done = true;
    AU.play('cacheColle');
    const e = v.e;
    if (!e || e.dead) { splat(v.tx, v.ty, 14, GOM_PLANCHE[v.g].c, 0.1, 3); continue; }
    hurtEnemy(e, (e.isBoss ? CACHE.stickBoss : CACHE.stickDmg) * G.S.dmg, 'cache');
    if (e.dead) { G.cacheKills = (G.cacheKills || 0) + 1; continue; }
    if (!e.isBoss && !ERRANTES.has(e.type)) { e.pin = Math.max(e.pin || 0, CACHE.stickT); e.vx = 0; e.vy = 0; e.gomUntil = G.t + CACHE.stickT; e.gomG = v.g; e.gomRot = v.rot; }
  }
  G.gomVols = G.gomVols.filter(v => !v.done || v.t < CACHE.flyT + 0.05);
}

// le pilote : pendant la recherche, il tourne en spirale autour de la cachette, avant tout le reste sauf le scoubidou et la cocotte
const cacheRun = () => G.cache && G.cache.phase === 'cherche' ? G.cache.goal : null;
const cachePulls = rn => !!G.cache && rn === G.cache.goal;
const cacheEyesShut = () => !!G.cache && G.cache.phase === 'compte' && G.state === 'play';
const gommees = () => G.enemies ? G.enemies.filter(e => e.gomUntil > G.t && e.pin > 0 && !e.dead).length : 0;

/* ----- dessin ----- */
// une gommette brillante : la forme, un liseré plus sombre, un reflet blanc, et un visage pour les trois joueuses
function gomPath(k, s) {
  ctx.beginPath();
  if (k === 'etoile') { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s * 0.45 : s; i ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); } }
  else if (k === 'coeur') { ctx.moveTo(0, s * 0.9); ctx.bezierCurveTo(-s * 1.25, 0, -s * 0.7, -s * 1.05, 0, -s * 0.4); ctx.bezierCurveTo(s * 0.7, -s * 1.05, s * 1.25, 0, 0, s * 0.9); }
  else if (k === 'triangle') { ctx.moveTo(0, -s); ctx.lineTo(s * 0.95, s * 0.75); ctx.lineTo(-s * 0.95, s * 0.75); }
  else if (k === 'carre') { const q = s * 0.82; ctx.moveTo(-q, -q); ctx.lineTo(q, -q); ctx.lineTo(q, q); ctx.lineTo(-q, q); }
  else ctx.arc(0, 0, s * 0.9, 0, TAU);
  ctx.closePath();
}
function drawGommette(x, y, s, g, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.globalAlpha = o.alpha === undefined ? 1 : o.alpha;
  ctx.save(); ctx.translate(2, 3); gomPath(g.k, s); ctx.fillStyle = 'rgba(46,46,51,0.16)'; ctx.fill(); ctx.restore();
  gomPath(g.k, s); ctx.fillStyle = g.c; ctx.fill(); ctx.strokeStyle = g.d; ctx.lineWidth = Math.max(1, s * 0.08); ctx.lineJoin = 'round'; ctx.stroke();
  ctx.save(); gomPath(g.k, s); ctx.clip();   // le brillant du papier glacé
  ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.ellipse(-s * 0.3, -s * 0.38, s * 0.42, s * 0.16, -0.6, 0, TAU); ctx.fill(); ctx.restore();
  if (o.face) {
    const blink = Math.floor(G.time * 7 + s) % 23 === 0 ? 0.2 : 1, ey = g.k === 'coeur' ? -s * 0.05 : 0;
    ctx.fillStyle = C.graphite;
    for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * s * 0.24, ey - s * 0.08, s * 0.07, s * 0.1 * blink, 0, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = C.graphite; ctx.lineWidth = Math.max(1, s * 0.06); ctx.lineCap = 'round';
    ctx.beginPath(); if (o.shout) ctx.ellipse(0, ey + s * 0.22, s * 0.1, s * 0.13, 0, 0, TAU); else ctx.arc(0, ey + s * 0.1, s * 0.18, 0.25, Math.PI - 0.25); ctx.stroke();
  }
  ctx.restore();
}
// la bosse sous la page : un renflement qui ne se voit que de tout près, et un bout de gommette qui dépasse
function drawCacheBump(S) {
  const a = clamp(1 - S.d / CACHE.bump, 0, 1); if (a <= 0) return;
  const g = GOMMETTES[S.i], wob = Math.sin(G.time * 9) * 2 * a;
  ctx.save(); ctx.globalAlpha = a;
  const gr = ctx.createRadialGradient(S.hx - 10, S.hy - 10, 4, S.hx, S.hy, 56);
  gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.55, 'rgba(235,234,227,0.6)'); gr.addColorStop(1, 'rgba(46,46,51,0)');
  ctx.fillStyle = 'rgba(46,46,51,0.12)'; ctx.beginPath(); ctx.ellipse(S.hx + 8, S.hy + 10, 54, 30, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(S.hx, S.hy + wob, 50, 32, 0, 0, TAU); ctx.fill();
  ctx.restore();
  drawGommette(S.hx + 36, S.hy + 16 + wob, 13, g, { alpha: a * a, rot: 0.6 });   // un coin qui dépasse
}
function drawCache() {
  const W2 = G.cacheWave;
  if (W2) {   // le « coucou » : une couronne de petites gommettes
    const R = CACHE.coucouR * ease(Math.min(1, W2.t / CACHE.coucouT)), a = clamp(1 - (W2.t - CACHE.coucouT) / 0.45, 0, 1);
    for (let i = 0; i < 22; i++) { const t = i / 22 * TAU + W2.t * 1.5; drawGommette(W2.x + Math.cos(t) * R, W2.y + Math.sin(t) * R, 13, GOM_PLANCHE[(i + W2.g) % GOM_PLANCHE.length], { alpha: a, rot: t * 2 }); }
  }
  for (const e of G.enemies) if (e.gomUntil > G.t && e.pin > 0 && !e.dead) {   // la gommette collée sur la rature figée
    drawGommette(e.x + e.r * 0.45, e.y - e.r * 0.45, Math.max(15, e.r * 0.7), GOM_PLANCHE[e.gomG || 0], { alpha: Math.min(1, (e.gomUntil - G.t) * 3), rot: e.gomRot || 0 });
  }
  if (G.gomVols) for (const v of G.gomVols) {   // la planche qui s'envole vers les ratures
    if (v.t < 0) continue;
    const k = ease(Math.min(1, v.t / CACHE.flyT)), hop = Math.sin(k * Math.PI) * 60;
    drawGommette(lerp(v.x0, v.tx, k), lerp(v.y0, v.ty, k) - hop, 20, GOM_PLANCHE[v.g], { rot: v.rot + v.t * 9 });
  }
  const S = G.cache; if (!S) return;
  const p = G.p;
  if (S.phase === 'cherche') drawCacheBump(S);
  // les gommettes déjà trouvées, collées sur la goutte (sauf quand elles s'envolent à la fin)
  const stuck = S.phase === 'coucou' ? S.found.slice(0, -1) : S.won ? [] : S.found;
  stuck.forEach((gi, j) => drawGommette(p.x - 14 + j * 13, p.y - 16 + (j % 2) * 5, 8, GOMMETTES[gi], { rot: -0.4 + j * 0.5 }));
  const g = GOMMETTES[S.i];
  if (S.phase === 'invite') {
    const k = Math.min(1, S.pt * 5), hop = Math.abs(Math.sin(S.t * 7)) * 10;
    drawGommette(S.x, S.y - hop, 28 * k, g, { face: true });
    if (S.pt > 0.15) txt(S.found.length ? 'À moi de me cacher !' : 'On joue à cache-cache ?', S.x, S.y - 58, 28, { color: g.d, hl: C.hl });
    return;
  }
  if (S.phase === 'compte' && S.pt < 0.6) {   // elle file se cacher (on ne la voit plus : la goutte a les yeux fermés)
    const k = S.pt / 0.6, x = lerp(S.fromX, S.hx, k * 0.4), y = lerp(S.fromY, S.hy, k * 0.4);
    drawGommette(x, y - Math.abs(Math.sin(S.pt * 14)) * 12, 28, g, { face: true, alpha: 1 - k });
    return;
  }
  if (S.phase === 'cherche') { drawCacheHeat(S); drawCacheHint(S); return; }
  if (S.phase === 'coucou') {   // elle saute hors de la page, puis vient se coller sur la goutte
    const pop = Math.min(1, S.pt / CACHE.pop), fl = clamp((S.pt - CACHE.pop) / CACHE.fly, 0, 1);
    const x = lerp(S.hx, p.x - 14 + (S.found.length - 1) * 13, ease(fl)), y = lerp(S.hy, p.y - 16, ease(fl)) - Math.sin(pop * Math.PI) * 70 - Math.sin(fl * Math.PI) * 50;
    drawGommette(x, y, lerp(34 + 10 * Math.sin(pop * Math.PI), 8, ease(fl)), g, { face: fl < 0.7, shout: pop < 1, rot: fl * 6 });
    if (fl < 0.5) txt('Coucou !', S.hx, S.hy - 110 - pop * 20, 40, { color: g.d, alpha: 1 - fl * 2, hl: C.hl });
    return;
  }
  if (S.phase === 'fin' && !S.won) {   // « je suis là ! » : elle sort toute seule et s'en va
    const k = S.endT / CACHE.away;
    drawGommette(S.hx + k * 80, S.hy - k * 160, 30, g, { face: true, alpha: 1 - k, rot: k * 3 });
    if (k < 0.6) txt('Je suis là !', S.hx, S.hy - 60, 30, { color: g.d, alpha: 1 - k });
  }
}
// au-dessus de la goutte : le mot (du bleu glacé au rouge brûlant), un thermomètre et le temps qui reste
function drawCacheHeat(S) {
  const p = G.p, k = cacheHeat(S.d), col = cacheColor(k), word = cacheWord(S);
  const wob = S.d < CACHE.bump ? Math.sin(G.time * 30) * 2 : 0;
  txt(word, p.x + wob, p.y - 64, 28 + 8 * k, { color: col, weight: 700 });
  ctx.save(); ctx.strokeStyle = col; ctx.globalAlpha = 0.25 + 0.45 * k; ctx.lineWidth = 3 + 3 * k;   // un halo qui chauffe
  ctx.beginPath(); ctx.arc(p.x, p.y, 28 + 4 * Math.sin(G.time * (4 + 10 * k)), 0, TAU); ctx.stroke(); ctx.restore();
  const tx = p.x + 40, ty = p.y - 30, h = 46;   // le thermomètre
  ctx.save();
  ctx.fillStyle = '#fbfaf3'; ctx.strokeStyle = C.pencil; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.rect(tx - 4, ty - h / 2, 8, h); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(tx, ty + h / 2 + 6, 8, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.arc(tx, ty + h / 2 + 6, 5.5, 0, TAU); ctx.fill();
  const fh = (h - 4) * (0.12 + 0.88 * k); ctx.fillRect(tx - 2, ty + h / 2 - fh, 4, fh + 2);
  ctx.restore();
  const left = clamp(1 - S.pt / CACHE.seek, 0, 1);   // le temps qui reste avant qu'elle en ait assez
  ctx.save(); ctx.strokeStyle = GOMMETTES[S.i].c; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(p.x - 34, p.y + 40); ctx.lineTo(p.x - 34 + 68 * left, p.y + 40); ctx.stroke(); ctx.restore();
}
function cacheColor(k) {   // du bleu glacé au rouge brûlant, en passant par le violet
  const a = [63, 150, 232], b = [232, 65, 74], q = k * k;
  return 'rgb(' + a.map((v, i) => Math.round(lerp(v, b[i], q))).join(',') + ')';
}
// le doigt du voisin : une flèche au crayon, en pointillés, de lui vers la cachette
function drawCacheHint(S) {
  const v = G.v; if (!v || S.hint <= 0) return;
  const a = Math.atan2(S.hy - v.y, S.hx - v.x), x0 = v.x + Math.cos(a) * 26, y0 = v.y + Math.sin(a) * 26, x1 = v.x + Math.cos(a) * 120, y1 = v.y + Math.sin(a) * 120;
  ctx.save(); ctx.globalAlpha = Math.min(1, S.hint * 2, (CACHE.hintT - S.hint) * 4); ctx.strokeStyle = VOISIN.ink; ctx.fillStyle = VOISIN.ink; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.setLineDash([7, 7]); ctx.lineDashOffset = -G.time * 30; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.setLineDash([]);
  ctx.beginPath(); ctx.moveTo(x1 + Math.cos(a) * 14, y1 + Math.sin(a) * 14); ctx.lineTo(x1 + Math.cos(a + 2.5) * 12, y1 + Math.sin(a + 2.5) * 12); ctx.lineTo(x1 + Math.cos(a - 2.5) * 12, y1 + Math.sin(a - 2.5) * 12); ctx.closePath(); ctx.fill();
  ctx.restore();
}
// à l'écran : la goutte compte les yeux fermés, la page s'assombrit un peu
function drawCacheScreen() {
  const S = G.cache; if (!S || S.phase !== 'compte' || G.state !== 'play') return;
  const len = S.i ? CACHE.count2 : CACHE.count, a = Math.min(1, S.pt * 5) * clamp((len - S.pt) * 4, 0, 1);
  ctx.save(); ctx.globalAlpha = a * 0.42; ctx.fillStyle = C.inkDeep; ctx.fillRect(0, 0, W, H); ctx.restore();
  const n = Math.min(10, Math.floor(S.pt / len * 10) + 1), pulse = 1 + 0.12 * (1 - (S.pt / len * 10) % 1);
  txt(CACHE_CHIFFRES[n - 1] + (n < 10 ? '…' : ' !'), W / 2, H * 0.3, Math.min(70 * U, W / 9) * pulse, { color: C.paper, alpha: a, font: FONT_CURSIVE, weight: 400 });
  txt('(les yeux fermés)', W / 2, H * 0.3 + 56 * U, 24 * U, { color: C.paper, alpha: a * 0.85, weight: 400 });
}
