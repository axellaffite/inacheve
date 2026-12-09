'use strict';
// Le carré à semer (itération 46) : au potager, un carré de terre s'installe. On y sème des graines en marchant sur chaque
// trou, puis tout pousse tout seul… pendant que les escargots et les chenilles foncent dessus pour grignoter.
// C'est la première mécanique où l'on protège quelque chose qui grandit : biffe les gourmands avant qu'ils ne mangent tout,
// et récolte chaque légume mûr en passant dessus. Toute la récolte rentrée : le panier se renverse sur les ratures.

const JARD = { first: 12, again: 22, n0: 4, nMax: 6, grow: 14, nibble: 0.12, lureD: 900, spotR: 30, cell: 130, end: 3,
  pests: 3, full: 2.5, repu: 12, fly: 0.45, flyR: 760, hit: 20, bossHit: 70 };
const VEGS = ['carotte', 'radis', 'salade', 'tomate', 'poireau', 'potiron'];
const VEG_NOMS = { carotte: 'carottes', radis: 'radis', salade: 'salade', tomate: 'tomates', poireau: 'poireaux', potiron: 'potiron' };

function startJardin(sown) {
  const p = G.p, n = Math.min(JARD.nMax, JARD.n0 + (G.jardins || 0)), cols = Math.ceil(n / 2);
  let cx = 0, cy = 0;
  for (let i = 0; i < 40; i++) {
    const a = rnd(TAU), d = rnd(460, 620);
    cx = p.x + Math.cos(a) * d; cy = p.y + Math.sin(a) * d;
    if (cx > 360 && cx < WORLD.w - 360 && cy > 330 && cy < WORLD.h - 330) break;
  }
  cx = clamp(cx, 360, WORLD.w - 360); cy = clamp(cy, 330, WORLD.h - 330);
  const J = { cx, cy, cols, w: cols * JARD.cell + 70, h: 2 * JARD.cell + 70, plants: [], t: 0, end: 0, phase: 'semis', n };
  for (let i = 0; i < n; i++) {
    const row = i < cols ? 0 : 1, inRow = row ? n - cols : cols, c = row ? i - cols : i;
    J.plants.push({ x: cx + (c - (inRow - 1) / 2) * JARD.cell, y: cy + (row - 0.5) * JARD.cell, kind: VEGS[(i + 2 * (G.jardins || 0)) % VEGS.length],
      sown: i < (sown | 0), g: 0, ripe: false, picked: false, nib: 0, miamT: 0, pop: 0 });
  }
  if (J.plants.every(pl => pl.sown)) jardPousse(J);
  G.jard = J;
  AU.play('jardNew');
  if (!G.jardSeen) { G.jardSeen = true; caption('Un carré de potager ! Marche sur chaque trou pour semer une graine.', 3.6, 'green'); }
  else caption('Un nouveau carré à semer : ' + n + ' graines !', 2.6, 'green');
}
function jardPousse(J) {   // tout est semé : ça pousse… et les gourmands arrivent
  J.phase = 'pousse';
  if (G.state !== 'play' || G.boss) return;
  AU.play('jardPousse');
  caption('Ça pousse ! Protège tes semis : les escargots et les chenilles ont faim.', 3.4, 'green');
  for (let i = 0; i < JARD.pests; i++) {
    const a = rnd(TAU), d = rnd(640, 780), type = i === 2 ? 'chenille' : 'escargot';
    const e = spawnEnemy(type, clamp(J.cx + Math.cos(a) * d, 40, WORLD.w - 40), clamp(J.cy + Math.sin(a) * d, 40, WORLD.h - 40));
    e.gourmand = true;
  }
}
// les gourmands (ceux du carré, et un escargot ou une chenille sur trois) foncent sur le légume le plus proche plutôt que sur toi
const isGourmand = e => !e.isBoss && !e.copie && !(e.repu > G.t) && (e.gourmand || ((e.type === 'escargot' || e.type === 'chenille') && e.id % 4 === 0));
function jardLure(e) {
  const J = G.jard;
  if (!J || J.end || J.phase !== 'pousse' || !isGourmand(e)) return null;
  let best = null, bd = JARD.lureD * JARD.lureD;
  for (const pl of J.plants) { if (pl.picked) continue; const d = (e.x - pl.x) ** 2 + (e.y - pl.y) ** 2; if (d < bd) { bd = d; best = pl; } }
  return best;
}
function stepJardin(dt) {
  if (!enPotager()) return;
  if (!G.jard) { if (G.t >= G.nextJard && G.state === 'play') startJardin(0); return; }
  const J = G.jard, p = G.p, reach = JARD.spotR + p.r;
  J.t += dt;
  if (J.end) { J.end += dt; if (J.end >= JARD.end) { G.jard = null; G.nextJard = G.t + JARD.again; } return; }
  for (const pl of J.plants) {
    pl.nib = Math.max(0, pl.nib - dt); pl.miamT = Math.max(0, pl.miamT - dt); pl.pop = Math.max(0, pl.pop - dt);
    if (pl.picked) continue;
    const touch = G.state === 'play' && (p.x - pl.x) ** 2 + (p.y - pl.y) ** 2 < reach * reach;
    if (!pl.sown) {
      if (touch) { pl.sown = true; pl.pop = 0.4; G.score += 20; AU.play('seme', J.plants.filter(q => q.sown).length); addText(pl.x, pl.y - 30, 'semé !', POT_INK, 22); if (J.plants.every(q => q.sown)) jardPousse(J); }
      continue;
    }
    if (J.phase !== 'pousse') continue;
    // les gourmands grignotent ce qu'ils touchent
    let eaten = false;
    query(pl.x, pl.y, 60, tmpA);
    for (const e of tmpA) if (!e.dead && !e.ghost && isGourmand(e) && (e.x - pl.x) ** 2 + (e.y - pl.y) ** 2 < (e.r + 24) ** 2) {
      eaten = true; e.mange = (e.mange || 0) + dt;
      if (e.mange > JARD.full) { e.mange = 0; e.repu = G.t + JARD.repu; addText(e.x, e.y - 30, 'burp ! j’ai trop mangé…', POT_INK, 18); }   // repu, il laisse le carré tranquille un moment
    }
    if (eaten) {
      pl.g = Math.max(0, pl.g - JARD.nibble * dt); pl.ripe = false; pl.nib = 0.25;
      if (pl.miamT <= 0) { pl.miamT = 1.2; AU.play('croque'); addText(pl.x, pl.y - 34, pick(['miam !', 'crounch !', 'mes radis !', 'on grignote !']), C.red, 20); G.grignotes = (G.grignotes || 0) + 1; if (!G.miamSeen) { G.miamSeen = true; caption('On grignote ton potager ! Biffe vite les gourmands.', 2.8, 'pink'); } }
    } else if (!pl.ripe) {
      pl.g = Math.min(1, pl.g + dt / JARD.grow);
      if (pl.g >= 1) { pl.ripe = true; pl.pop = 0.5; AU.play('mur'); addText(pl.x, pl.y - 40, VEG_NOMS[pl.kind] + ' : c’est mûr !', '#c9921b', 22); }
    }
    if (pl.ripe && touch) {   // récolté !
      pl.picked = true; pl.pop = 0.5; G.score += 100; G.xp += 2; G.recoltes = (G.recoltes || 0) + 1;
      while (G.xp >= G.xpNext) { G.xp -= G.xpNext; G.level++; G.xpNext = xpFor(G.level); G.pendingLv++; }
      const k = J.plants.filter(q => q.picked).length;
      AU.play('cueille', k); addText(pl.x, pl.y - 40, pick(['dans le panier !', 'récolté !', 'quel beau légume !']), POT_INK, 22);
      if (J.plants.every(q => q.picked)) jardWin(J);
    }
  }
}
function jardWin(J) {
  const p = G.p, n = J.plants.length;
  J.end = 0.001; G.jardins = (G.jardins || 0) + 1;
  G.score += 200 * n; G.xp += 6 + 2 * n;
  while (G.xp >= G.xpNext) { G.xp -= G.xpNext; G.level++; G.xpNext = xpFor(G.level); G.pendingLv++; }
  if (p.hp < p.maxHp) { p.hp++; addText(p.x, p.y - 40, '+ un cœur', C.red, 26); }
  AU.play('jardWin'); G.cam.shake = Math.max(G.cam.shake, 6);
  addText(J.cx, J.cy - J.h / 2 - 60, 'Quelle récolte !', POT_INK, 46);
  caption('La récolte est rentrée ! Le panier se renverse : les légumes roulent sur les ratures.', 3.4, 'green');
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; G.items.push({ x: J.cx, y: J.cy, vx: Math.cos(a) * 220, vy: Math.sin(a) * 220, ch: pick(LETTER_POOL), value: 7, rare: true, need: false, t: rnd(TAU), pull: false, rot: rnd(-0.4, 0.4) }); }
  // le panier se renverse : deux légumes par plant, chacun vole sur une rature proche
  const R2 = JARD.flyR * JARD.flyR, tg = G.enemies.filter(e => !e.dead && !e.ghost && (e.x - p.x) ** 2 + (e.y - p.y) ** 2 < R2)
    .sort((a, b) => ((a.x - p.x) ** 2 + (a.y - p.y) ** 2) - ((b.x - p.x) ** 2 + (b.y - p.y) ** 2));
  for (let i = 0; i < 2 * n; i++) {
    const e = tg[i] || null, a = i / (2 * n) * TAU, kind = J.plants[i % n].kind;
    const tx = e ? e.x : clamp(p.x + Math.cos(a) * 170, 30, WORLD.w - 30), ty = e ? e.y : clamp(p.y + Math.sin(a) * 170, 30, WORLD.h - 30);
    G.legVols.push({ x0: p.x, y0: p.y, x: p.x, y: p.y, tx, ty, e, kind, t: -i * 0.05, done: false, rot: rnd(TAU) });
  }
  if (G.v && typeof voisinSay === 'function') voisinSay('potager');
}
function stepJardFx(dt) {
  if (!G.legVols || !G.legVols.length) return;
  for (const v of G.legVols) {
    v.t += dt;
    if (v.t < 0) continue;
    const k = Math.min(1, v.t / JARD.fly);
    if (v.e && !v.e.dead && !v.done) { v.tx = v.e.x; v.ty = v.e.y; }
    v.x = lerp(v.x0, v.tx, k); v.y = lerp(v.y0, v.ty, k) - Math.sin(k * Math.PI) * 110; v.rot += dt * 9;
    if (k >= 1 && !v.done) {
      v.done = true;
      if (v.e && !v.e.dead) {
        const e = v.e;
        hurtEnemy(e, (e.isBoss ? JARD.bossHit : JARD.hit) * G.S.dmg, 'legume');
        if (e.dead) G.legKills = (G.legKills || 0) + 1;
        else if (!e.isBoss) { const dx = e.x - G.p.x, dy = e.y - G.p.y, d = Math.hypot(dx, dy) || 1; e.vx += dx / d * 260; e.vy += dy / d * 260; }
        addText(v.tx, v.ty - 26, pick(['bonk !', 'pouf !', 'splotch !']), '#c8642a', 20); AU.play('legBonk');
      }
      for (let i = 0; i < 6; i++) { const a = rnd(TAU), s = rnd(60, 160); G.parts.push({ x: v.tx, y: v.ty, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, life: 0.5, max: 0.5, size: rnd(2, 5), color: LEG_COL[v.kind], drag: 3 }); }
    }
  }
  G.legVols = G.legVols.filter(v => v.t < JARD.fly + 0.9);
}

/* ----- le pilote : il sème, il garde le carré, il récolte ----- */
function jardTarget() {
  const J = G.jard;
  if (!enPotager() || !J || J.end) return null;
  const p = G.p;
  let best = null, bd = 1e9;
  for (const pl of J.plants) {
    if (pl.picked || (J.phase === 'semis' ? pl.sown : !pl.ripe)) continue;
    const d = Math.hypot(pl.x - p.x, pl.y - p.y); if (d < bd) { bd = d; best = pl; }
  }
  if (best) return { x: best.x, y: best.y, jard: true, step: true };
  // rien à cueillir : il va au-devant du gourmand le plus proche du carré (sa plume tire sur ce qui est près)
  let pest = null, pd = 1e9;
  for (const e of G.enemies) {
    if (e.dead || e.ghost || !isGourmand(e)) continue;
    const d = Math.hypot(e.x - J.cx, e.y - J.cy); if (d < pd && d < 760) { pd = d; pest = e; }
  }
  if (pest) { const dx = p.x - pest.x, dy = p.y - pest.y, d = Math.hypot(dx, dy) || 1; return { x: pest.x + dx / d * 110, y: pest.y + dy / d * 110, jard: true }; }
  return { x: J.cx, y: J.cy + J.h / 2 + 50, jard: true };
}
function jardGoing() {   // tout près d'un trou à semer ou d'un légume mûr : on y va droit
  const X = jardTarget();
  return !!X && X.step && Math.hypot(X.x - G.p.x, X.y - G.p.y) < 200;
}

/* ----- dessin ----- */
function drawJardin() {
  const J = G.jard;
  if (!J || !enPotager()) return;
  const out = J.end ? clamp((J.end - JARD.end + 0.8) / 0.8, 0, 1) : 0, a = (1 - out) * ease(clamp(J.t / 0.6, 0, 1));
  if (a <= 0) return;
  const x0 = J.cx - J.w / 2, y0 = J.cy - J.h / 2;
  ctx.save(); ctx.globalAlpha = a; ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(46,46,51,0.12)'; ctx.beginPath(); roundRect(x0 + 8, y0 + 12, J.w, J.h, 14); ctx.fill();
  ctx.fillStyle = '#a87a4a'; ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 4; ctx.beginPath(); roundRect(x0 - 14, y0 - 14, J.w + 28, J.h + 28, 12); ctx.fill(); ctx.stroke();   // le cadre de planches
  ctx.strokeStyle = 'rgba(90,58,26,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); for (const yy of [y0 - 7, y0 + J.h + 7]) { ctx.moveTo(x0 - 8, yy); ctx.lineTo(x0 + J.w + 8, yy); } ctx.stroke();
  ctx.fillStyle = '#6a4a2a'; ctx.beginPath(); roundRect(x0, y0, J.w, J.h, 8); ctx.fill();   // la terre
  ctx.strokeStyle = 'rgba(40,24,10,0.35)'; ctx.lineWidth = 3; ctx.beginPath();
  for (const pl of J.plants) { ctx.moveTo(x0 + 20, pl.y + 18); ctx.lineTo(x0 + J.w - 20, pl.y + 18); }   // les sillons
  ctx.stroke();
  ctx.restore();
  for (const pl of J.plants) {
    const bob = pl.ripe && !pl.picked ? Math.sin(G.time * 5 + pl.x) * 2 : 0, pop = 1 + pl.pop * 0.6;
    if (!pl.sown) {   // un trou à semer : un rond en pointillés et un sachet de graines
      ctx.save(); ctx.globalAlpha = a * (0.6 + 0.3 * Math.sin(G.time * 4 + pl.x)); ctx.strokeStyle = C.gold; ctx.lineWidth = 3; ctx.setLineDash([7, 6]);
      ctx.beginPath(); ctx.arc(pl.x, pl.y, JARD.spotR, 0, TAU); ctx.stroke(); ctx.restore();
      drawSachet(pl.x, pl.y - 4, pl.kind, a);
    } else if (!pl.picked) {
      ctx.save(); ctx.translate(pl.x, pl.y + bob); ctx.scale(pop, pop);
      if (pl.nib > 0) ctx.translate(vrnd(-2, 2), 0);
      drawLegume(pl.kind, 0, 0, pl.g, a);
      ctx.restore();
      if (pl.ripe) { ctx.save(); ctx.globalAlpha = a * (0.5 + 0.4 * Math.sin(G.time * 6 + pl.x)); ctx.strokeStyle = C.gold; ctx.lineWidth = 3; for (let i = 0; i < 4; i++) { const an = G.time * 1.5 + i / 4 * TAU, r = 40; ctx.beginPath(); ctx.moveTo(pl.x + Math.cos(an) * r, pl.y - 10 + Math.sin(an) * r * 0.7 - 5); ctx.lineTo(pl.x + Math.cos(an) * r, pl.y - 10 + Math.sin(an) * r * 0.7 + 5); ctx.moveTo(pl.x + Math.cos(an) * r - 5, pl.y - 10 + Math.sin(an) * r * 0.7); ctx.lineTo(pl.x + Math.cos(an) * r + 5, pl.y - 10 + Math.sin(an) * r * 0.7); ctx.stroke(); } ctx.restore(); }
      else if (J.phase === 'pousse') {   // la jauge de pousse : un arc vert autour du semis
        ctx.save(); ctx.globalAlpha = a * 0.75; ctx.strokeStyle = pl.nib > 0 ? C.red : '#5f9a3a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(pl.x, pl.y - 4, 42, -Math.PI / 2, -Math.PI / 2 + TAU * pl.g); ctx.stroke(); ctx.restore();
      }
    }
    drawTuteur(pl.x + 44, pl.y + 28, pl.kind, a);
  }
  txt('LE CARRÉ À SEMER', J.cx, y0 - 44, 24, { color: POT_INK, alpha: a * 0.8 });
}
function drawSachet(x, y, kind, a) {   // un sachet de graines avec son légume dessiné dessus
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= a; ctx.rotate(-0.12);
  ctx.fillStyle = '#fbf3dc'; ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 2;
  ctx.beginPath(); roundRect(-14, -18, 28, 34, 3); ctx.fill(); ctx.stroke();
  ctx.fillStyle = LEG_COL[kind]; ctx.beginPath(); ctx.arc(0, -2, 8, 0, TAU); ctx.fill();
  ctx.fillStyle = '#5f9a3a'; ctx.fillRect(-2, -14, 4, 6);
  ctx.restore();
}
function drawTuteur(x, y, kind, a) {   // la petite étiquette plantée dans la terre
  ctx.save(); ctx.globalAlpha = a * 0.85; ctx.fillStyle = '#e8d8b0'; ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 1.5;
  ctx.fillRect(x - 2, y - 6, 4, 22); ctx.beginPath(); roundRect(x - 26, y - 20, 52, 16, 3); ctx.fill(); ctx.stroke(); ctx.restore();
  txt(kind, x, y - 12, 14, { color: '#4a2a12', alpha: a * 0.9 });
}
function drawJardFx() {   // les légumes qui volent du panier jusqu'aux ratures
  if (!G.legVols) return;
  for (const v of G.legVols) {
    if (v.t < 0) continue;
    const fade = v.done ? clamp(1 - (v.t - JARD.fly) / 0.9, 0, 1) : 1;
    ctx.save(); ctx.translate(v.x, v.y); ctx.rotate(v.rot); ctx.globalAlpha = fade;
    drawLegumeMur(v.kind);
    ctx.restore();
  }
}
function drawLegumeMur(kind) {   // un légume tout entier, arraché de la terre (pour le panier et les vols)
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.fillStyle = LEG_COL[kind]; ctx.strokeStyle = kind === 'salade' ? '#4f8a2a' : kind === 'poireau' ? '#9aa87a' : '#8a3a1a'; ctx.lineWidth = 2;
  if (kind === 'carotte') { ctx.beginPath(); ctx.moveTo(-10, -10); ctx.lineTo(10, -10); ctx.lineTo(0, 20); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#5f9a3a'; ctx.lineWidth = 3; ctx.beginPath(); for (const dx of [-5, 0, 5]) { ctx.moveTo(0, -10); ctx.lineTo(dx * 1.6, -24); } ctx.stroke(); }
  else if (kind === 'radis') { ctx.beginPath(); ctx.arc(0, 2, 11, 0, TAU); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#5f9a3a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(-6, -22); ctx.moveTo(0, -9); ctx.lineTo(6, -22); ctx.stroke(); }
  else if (kind === 'salade') { for (let i = 0; i < 6; i++) { const an = i / 6 * TAU; ctx.beginPath(); ctx.ellipse(Math.cos(an) * 7, Math.sin(an) * 7, 11, 8, an, 0, TAU); ctx.fill(); ctx.stroke(); } }
  else if (kind === 'tomate') { ctx.beginPath(); ctx.arc(0, 0, 13, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#4f8a2a'; ctx.beginPath(); for (let i = 0; i < 5; i++) { const an = i / 5 * TAU; ctx.moveTo(0, -12); ctx.lineTo(Math.cos(an) * 7, -12 + Math.sin(an) * 4); } ctx.fill(); }
  else if (kind === 'poireau') { ctx.fillRect(-5, -4, 10, 26); ctx.strokeRect(-5, -4, 10, 26); ctx.fillStyle = '#3f7a3a'; ctx.fillRect(-6, -26, 12, 22); }
  else { for (const dx of [-8, 8, 0]) { ctx.beginPath(); ctx.ellipse(dx, 0, 11, 15, 0, 0, TAU); ctx.fill(); ctx.stroke(); } ctx.strokeStyle = '#5a7a2a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(3, -22); ctx.stroke(); }
}
// en haut à gauche : le carré à semer
function drawJardHUD() {
  if (!enPotager() || G.state !== 'play' || !G.jard) return;
  const J = G.jard, s = U, x = SAFE.l + 22 * s, y = SAFE.t + 92 * s;
  const sown = J.plants.filter(q => q.sown).length, picked = J.plants.filter(q => q.picked).length, ripe = J.plants.filter(q => q.ripe && !q.picked).length;
  txt(J.end ? 'Quelle récolte !' : 'Le carré à semer', x, y, 22 * s, { align: 'left', color: POT_INK, hl: J.end ? C.hl : undefined });
  J.plants.forEach((pl, i) => {
    const cx = x + 20 * s + i * 38 * s, cy = y + 38 * s;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s * 0.75, s * 0.75);
    if (pl.picked) drawLegumeMur(pl.kind);
    else if (!pl.sown) { ctx.globalAlpha = 0.45; drawSachet(0, 0, pl.kind, 1); }
    else drawLegume(pl.kind, 0, 6, pl.g, 0.8);
    ctx.restore();
  });
  const msg = J.end ? 'le panier se renverse sur les ratures !' : J.phase === 'semis' ? sown + ' / ' + J.n + ' · marche sur les trous pour semer'
    : ripe ? picked + ' / ' + J.n + ' · c’est mûr : récolte en passant dessus' : picked + ' / ' + J.n + ' · ça pousse… chasse les gourmands !';
  txt(msg, x, y + 74 * s, 17 * s, { align: 'left', color: C.pencil, weight: 400 });
}
function drawJardArrow() {
  if (G.state !== 'play' || !enPotager() || !G.jard || G.jard.end) return;
  const X = jardTarget();
  if (X && X.step) edgeArrow(X.x, X.y);
  else edgeArrow(G.jard.cx, G.jard.cy);
}
