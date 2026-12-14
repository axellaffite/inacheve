'use strict';
// La recette (itération 50) : à l'atelier cuisine, un grand saladier attend sur la nappe, et les ingrédients de la tarte aux
// pommes sont éparpillés autour. Il faut les rapporter un par un, dans l'ordre de la recette : la farine, le beurre, le sucre…
// C'est la première mécanique où l'on porte quelque chose dans ses bras : un coup reçu, et on lâche l'ingrédient par terre.
// La recette finie, la tarte sort du four… et ses huit parts s'envolent en étoile à travers les ratures.

const REC = { first: 12, again: 24, n0: 4, nMax: 6, bowlR: 74, grabR: 40, dmin: 330, dmax: 600, bake: 1.1, end: 3.4,
  parts: 8, partSpeed: 560, partLife: 1.6, partR: 40, partDmg: 60, partBoss: 140, dropD: 80, botSpeed: 250 };
const REC_INGR = {
  farine: 'la farine', beurre: 'le beurre', sucre: 'le sucre', oeuf: 'l’œuf', pommes: 'les pommes', cannelle: 'la cannelle'
};
function recList(n) {
  if (n <= 4) return ['farine', 'beurre', 'sucre', 'pommes'];
  if (n === 5) return ['farine', 'beurre', 'sucre', 'oeuf', 'pommes'];
  return ['farine', 'beurre', 'sucre', 'oeuf', 'pommes', 'cannelle'];
}

function startRecette(prog) {
  const p = G.p, list = recList(Math.min(REC.nMax, REC.n0 + (G.tartes || 0)));
  let x = 0, y = 0;
  for (let i = 0; i < 40; i++) {
    const a = rnd(TAU), d = rnd(420, 560);
    x = p.x + Math.cos(a) * d; y = p.y + Math.sin(a) * d;
    if (x > 320 && x < WORLD.w - 320 && y > 320 && y < WORLD.h - 280) break;
  }
  x = clamp(x, 320, WORLD.w - 320); y = clamp(y, 320, WORLD.h - 280);
  const n = clamp(prog | 0, 0, list.length - 1), a0 = rnd(TAU);
  const items = list.map((k, i) => {   // les ingrédients, éparpillés en étoile autour du saladier
    const a = a0 + i / list.length * TAU + rnd(-0.3, 0.3), d = rnd(REC.dmin, REC.dmax);
    return { k, x: clamp(x + Math.cos(a) * d, 120, WORLD.w - 120), y: clamp(y + Math.sin(a) * d * 0.8, 120, WORLD.h - 120), put: i < n, bob: rnd(TAU) };
  });
  G.rec = { x, y, t: 0, list, items, prog: n, carry: false, hp: p.hp, stir: 0, end: 0, bakeT: 0, flown: false };
  AU.play('recNew');
  if (!G.recSeen) { G.recSeen = true; caption('La tarte aux pommes ! Rapporte les ingrédients au saladier, dans l’ordre de la recette.', 3.8, 'green'); }
  else caption('Encore une tarte : ' + list.length + ' ingrédients à rapporter !', 2.6, 'green');
}
function stepRecette(dt) {
  stepTartParts(dt);
  if (!enCuisine()) return;
  if (!G.rec) { if (G.t >= G.nextRec && G.state === 'play') startRecette(0); return; }
  const R = G.rec, p = G.p;
  R.t += dt; R.stir = Math.max(0, R.stir - dt);
  if (R.end) {   // la tarte cuit… puis ses parts s'envolent
    R.end += dt;
    if (!R.flown && R.end >= REC.bake) recEnvol(R);
    if (R.end >= REC.end) { G.rec = null; G.nextRec = G.t + REC.again; }
    return;
  }
  const it = R.items[R.prog];
  if (R.carry) {
    it.x = p.x; it.y = p.y - 46;
    if (p.hp < R.hp) {   // touchée : l'ingrédient tombe par terre
      const a = rnd(TAU); R.carry = false;
      it.x = clamp(p.x + Math.cos(a) * REC.dropD, 60, WORLD.w - 60); it.y = clamp(p.y + Math.sin(a) * REC.dropD, 60, WORLD.h - 60);
      G.ingrLaches = (G.ingrLaches || 0) + 1; AU.play('recLache');
      addText(p.x, p.y - 60, 'oups, ' + REC_INGR[it.k] + ' !', C.red, 22);
      if (!G.lacheSeen) { G.lacheSeen = true; caption('Touchée : tu as lâché l’ingrédient ! Va vite le ramasser.', 3, 'pink'); }
    } else if (G.state === 'play' && (p.x - R.x) ** 2 + (p.y - R.y) ** 2 < (REC.bowlR + p.r) ** 2) {   // dans le saladier !
      R.carry = false; it.put = true; R.prog++; R.stir = 0.8; G.score += 60; G.ingrPortes = (G.ingrPortes || 0) + 1;
      AU.play('recPose', R.prog); addText(R.x, R.y - 90, pick(['et hop, dans le saladier !', 'on mélange !', 'parfait !', 'miam…']), CUIS_INK, 22);
      if (R.prog >= R.list.length) recWin(R);
    }
  } else if (G.state === 'play' && (p.x - it.x) ** 2 + (p.y - it.y) ** 2 < (REC.grabR + p.r) ** 2) {   // on le prend dans ses bras
    R.carry = true; AU.play('recPrend', R.prog);
    addText(it.x, it.y - 40, REC_INGR[it.k] + ' !', CUIS_INK, 22);
  }
  R.hp = p.hp;
}
function recWin(R) {
  const p = G.p;
  R.end = 0.001; G.tartes = (G.tartes || 0) + 1;
  G.score += 150 * R.list.length; G.xp += 6 + 2 * R.list.length;
  while (G.xp >= G.xpNext) { G.xp -= G.xpNext; G.level++; G.xpNext = xpFor(G.level); G.pendingLv++; }
  if (p.hp < p.maxHp) { p.hp++; addText(p.x, p.y - 40, '+ un cœur', C.red, 26); }
  AU.play('recFour'); addText(R.x, R.y - 120, 'Au four !', CUIS_INK, 40);
  caption('La recette est finie : au four ! Une part de tarte pour chaque rature…', 3.4, 'green');
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; G.items.push({ x: p.x, y: p.y, vx: Math.cos(a) * 220, vy: Math.sin(a) * 220, ch: pick(LETTER_POOL), value: 7, rare: true, need: false, t: rnd(TAU), pull: false, rot: rnd(-0.4, 0.4) }); }
  if (G.v && typeof voisinSay === 'function') voisinSay('cuisine');
}
function recEnvol(R) {   // la tarte est cuite : huit parts s'envolent en étoile
  R.flown = true; G.cam.shake = Math.max(G.cam.shake, 8);
  AU.play('recWin'); addText(R.x, R.y - 120, 'Une part pour chacun !', CUIS_INK, 40);
  for (let i = 0; i < REC.parts; i++) { const a = i / REC.parts * TAU + 0.2; G.tartParts.push({ x: R.x, y: R.y, a, t: 0, hit: new Set() }); }
}
function stepTartParts(dt) {
  if (!G.tartParts || !G.tartParts.length) return;
  for (const s of G.tartParts) {
    s.t += dt; s.x += Math.cos(s.a) * REC.partSpeed * dt; s.y += Math.sin(s.a) * REC.partSpeed * dt;
    query(s.x, s.y, REC.partR + 100, tmpA);
    for (const e of tmpA) {
      if (e.dead || e.ghost || s.hit.has(e.id) || (e.x - s.x) ** 2 + (e.y - s.y) ** 2 > (REC.partR + e.r) ** 2) continue;
      s.hit.add(e.id); hurtEnemy(e, (e.isBoss ? REC.partBoss : REC.partDmg) * G.S.dmg, 'tarte');
      for (let i = 0; i < 4; i++) { const b = rnd(TAU), v = rnd(60, 160); G.parts.push({ x: e.x, y: e.y, vx: Math.cos(b) * v, vy: Math.sin(b) * v, life: 0.5, max: 0.5, size: rnd(2, 4), color: i % 2 ? '#e8b04a' : '#c8402a', drag: 3 }); }
      if (e.dead) { G.partsKills = (G.partsKills || 0) + 1; addText(e.x, e.y - 24, pick(['miam !', 'en pleine part !', 'délicieux…', 'encore chaude !']), CUIS_INK, 18); }
      AU.play('partTouche');
    }
  }
  G.tartParts = G.tartParts.filter(s => s.t < REC.partLife && s.x > -60 && s.y > -60 && s.x < WORLD.w + 60 && s.y < WORLD.h + 60);
}

/* ----- le pilote : il va chercher l'ingrédient suivant, puis le rapporte au saladier ----- */
function recTarget() {
  const R = G.rec;
  if (!enCuisine() || !R || R.end) return null;
  if (R.carry) return { x: R.x, y: R.y, rec: true, step: true };
  const it = R.items[R.prog];
  return { x: it.x, y: it.y, rec: true, step: true };
}
function recGoing() {
  const X = recTarget();
  return !!X && Math.hypot(X.x - G.p.x, X.y - G.p.y) < 420;
}

/* ----- dessin ----- */
function drawIngr(k, x, y, s) {   // chaque ingrédient, en petit
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.lineWidth = 2;
  if (k === 'farine') {
    ctx.fillStyle = '#f4ecd8'; ctx.strokeStyle = '#8a7a5a';
    ctx.beginPath(); ctx.moveTo(-14, -16); ctx.lineTo(14, -16); ctx.lineTo(17, 18); ctx.lineTo(-17, 18); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#5a8ad0'; ctx.fillRect(-16, 0, 32, 7);
  } else if (k === 'beurre') {
    ctx.fillStyle = '#f6dc6a'; ctx.strokeStyle = '#a8862a'; ctx.beginPath(); roundRect(-18, -10, 36, 20, 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e8eef4'; ctx.strokeStyle = '#8a9aaa'; ctx.beginPath(); roundRect(-2, -12, 22, 24, 2); ctx.fill(); ctx.stroke();   // le papier argenté
  } else if (k === 'sucre') {
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#a0a0a8';
    for (const [dx, dy] of [[-10, 4], [8, 4], [-1, -10]]) { ctx.beginPath(); ctx.rect(dx - 8, dy - 8, 16, 16); ctx.fill(); ctx.stroke(); }
  } else if (k === 'oeuf') {
    ctx.fillStyle = '#f6e8cc'; ctx.strokeStyle = '#a8946a'; ctx.beginPath(); ctx.ellipse(0, 0, 12, 16, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(-4, -6, 3, 5, 0.3, 0, TAU); ctx.fill();
  } else if (k === 'pommes') {
    drawPomme(-9, 4, 0.75); drawPomme(9, 4, 0.75); drawPomme(0, -9, 0.75);
  } else {
    ctx.fillStyle = '#a0582a'; ctx.strokeStyle = '#5a2a10';
    for (const dy of [-5, 5]) { ctx.save(); ctx.rotate(-0.3 + dy * 0.02); ctx.beginPath(); roundRect(-18, dy - 4, 36, 8, 4); ctx.fill(); ctx.stroke(); ctx.restore(); }
  }
  ctx.restore();
}
function drawSaladier(R, a) {   // le grand saladier jaune, sa cuillère en bois, et ce qu'on y a déjà mis
  const x = R.x, y = R.y, st = R.stir > 0 ? Math.sin(G.time * 30) * 0.15 : 0;
  ctx.save(); ctx.globalAlpha = a; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.fillStyle = 'rgba(46,46,51,0.13)'; ctx.beginPath(); ctx.ellipse(x, y + 46, 110, 26, 0, 0, TAU); ctx.fill();
  if (R.carry) {   // un rond doré : c'est là qu'on pose
    ctx.save(); ctx.globalAlpha = a * (0.6 + 0.3 * Math.sin(G.time * 6)); ctx.strokeStyle = C.gold; ctx.lineWidth = 4; ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.arc(x, y, REC.bowlR + 18, 0, TAU); ctx.stroke(); ctx.restore();
  }
  ctx.fillStyle = '#f0c040'; ctx.strokeStyle = '#8a6010'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x - 96, y - 14); ctx.quadraticCurveTo(x - 90, y + 56, x, y + 58); ctx.quadraticCurveTo(x + 90, y + 56, x + 96, y - 14); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#d8a020'; ctx.beginPath(); ctx.ellipse(x, y - 14, 96, 26, 0, 0, TAU); ctx.fill(); ctx.stroke();
  const fill = R.end ? 1 : R.prog / R.list.length;
  if (fill > 0) { ctx.fillStyle = '#f2e2b0'; ctx.beginPath(); ctx.ellipse(x, y - 12, 84 * Math.sqrt(fill), 20 * Math.sqrt(fill), 0, 0, TAU); ctx.fill(); }
  ctx.save(); ctx.translate(x + 40, y - 20); ctx.rotate(-0.7 + st);   // la cuillère en bois
  ctx.fillStyle = '#c89a5a'; ctx.strokeStyle = '#6a4220'; ctx.lineWidth = 3; ctx.beginPath(); roundRect(-5, -80, 10, 80, 5); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 2, 12, 16, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.restore();
  txt(R.carry ? 'AU SALADIER !' : 'LE SALADIER', x, y - 70, 22, { color: CUIS_INK, alpha: a * 0.8 });
}
function drawTarte(x, y, s, cut) {   // la tarte aux pommes dorée, ses lamelles en rosace, découpée en huit
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
  ctx.fillStyle = '#d8a24a'; ctx.strokeStyle = '#8a5a1a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 80, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f0c868'; ctx.beginPath(); ctx.arc(0, 0, 68, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#c8802a'; ctx.lineWidth = 2;
  for (const [r, n] of [[56, 14], [36, 10], [16, 6]]) for (let i = 0; i < n; i++) { const a = i / n * TAU; ctx.beginPath(); ctx.ellipse(Math.cos(a) * r, Math.sin(a) * r, 12, 6, a + 1.2, 0, TAU); ctx.stroke(); }
  if (cut) { ctx.strokeStyle = '#8a5a1a'; ctx.lineWidth = 2.5; ctx.beginPath(); for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI + 0.2; ctx.moveTo(Math.cos(a) * 80, Math.sin(a) * 80); ctx.lineTo(-Math.cos(a) * 80, -Math.sin(a) * 80); } ctx.stroke(); }
  ctx.restore();
}
function drawPart(s) {   // une part de tarte qui vole en tournant
  ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.a + s.t * 9); ctx.lineJoin = 'round';
  ctx.fillStyle = '#d8a24a'; ctx.strokeStyle = '#8a5a1a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-26, 0); ctx.arc(-26, 0, 56, -0.39, 0.39); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f0c868'; ctx.beginPath(); ctx.moveTo(-18, 0); ctx.arc(-26, 0, 46, -0.3, 0.3); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#c8802a'; ctx.lineWidth = 2; for (const r of [12, 26]) { ctx.beginPath(); ctx.ellipse(-26 + r + 6, 0, 7, 3.5, 0.9, 0, TAU); ctx.stroke(); }
  ctx.restore();
}
function drawRecette() {   // sous les ratures : le saladier, les ingrédients à rapporter, la tarte qui cuit
  const R = G.rec;
  if (!R || !enCuisine()) return;
  const out = R.end ? clamp((R.end - REC.end + 0.8) / 0.8, 0, 1) : 0, a = (1 - out) * ease(clamp(R.t / 0.6, 0, 1));
  if (a <= 0) return;
  if (R.end) {
    if (!R.flown) {   // la tarte sort du four, toute fumante
      const k = clamp(R.end / REC.bake, 0, 1);
      drawSaladier(R, a * (1 - k));
      ctx.save(); ctx.globalAlpha = a * k; drawTarte(R.x, R.y, 0.6 + 0.4 * ease(k), false); ctx.restore();
      ctx.save(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) { const sx = R.x - 30 + i * 30, ph = G.time * 3 + i; ctx.globalAlpha = a * k * 0.7; ctx.beginPath(); ctx.moveTo(sx, R.y - 60); ctx.bezierCurveTo(sx + 12 * Math.sin(ph), R.y - 90, sx - 12 * Math.sin(ph), R.y - 110, sx, R.y - 140); ctx.stroke(); }
      ctx.restore();
    } else { ctx.save(); ctx.globalAlpha = a * 0.5; ctx.fillStyle = '#d8a24a'; ctx.beginPath(); ctx.arc(R.x, R.y, 30, 0, TAU); ctx.fill(); ctx.restore(); }   // il ne reste que des miettes
    return;
  }
  R.items.forEach((it, i) => {   // les ingrédients posés sur la nappe, avec leur numéro dans la recette
    if (it.put || (R.carry && i === R.prog)) return;
    const next = i === R.prog, bob = next ? Math.sin(G.time * 4 + it.bob) * 4 : 0;
    ctx.save(); ctx.globalAlpha = a * (next ? 1 : 0.5);
    ctx.fillStyle = 'rgba(46,46,51,0.13)'; ctx.beginPath(); ctx.ellipse(it.x, it.y + 20, 22, 6, 0, 0, TAU); ctx.fill();
    if (next) { ctx.strokeStyle = C.gold; ctx.lineWidth = 3; ctx.setLineDash([7, 6]); ctx.globalAlpha = a * (0.6 + 0.35 * Math.sin(G.time * 8)); ctx.beginPath(); ctx.arc(it.x, it.y, REC.grabR + 6, 0, TAU); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = a; }
    drawIngr(it.k, it.x, it.y + bob, 1.3);
    ctx.restore();
    txt(String(i + 1), it.x + 30, it.y - 26, 22, { color: next ? C.red : C.pencil, alpha: a * (next ? 1 : 0.6) });
  });
  drawSaladier(R, a);
}
function drawRecTop() {   // l'ingrédient qu'on porte (au-dessus de la goutte), et les parts de tarte qui volent
  const R = G.rec;
  if (R && !R.end && R.carry && enCuisine()) { const it = R.items[R.prog]; drawIngr(it.k, it.x, it.y + Math.sin(G.time * 10) * 2, 1.3); }
  if (G.tartParts) for (const s of G.tartParts) drawPart(s);
}
function drawRecHUD() {   // en haut à gauche : la fiche de la recette, les ingrédients rayés un à un
  if (!enCuisine() || G.state !== 'play' || !G.rec) return;
  const R = G.rec, s = U, x = SAFE.l + 22 * s, y = SAFE.t + 92 * s;
  txt(R.end ? 'La tarte est cuite !' : 'La tarte aux pommes', x, y, 22 * s, { align: 'left', color: CUIS_INK, hl: R.end ? C.hl : undefined });
  R.list.forEach((k, i) => {
    const cx = x + 18 * s + i * 34 * s, cy = y + 36 * s, done = i < R.prog || R.end;
    ctx.save(); ctx.globalAlpha = done ? 1 : i === R.prog ? 0.85 : 0.3; drawIngr(k, cx, cy, s * 0.7); ctx.restore();
    if (done) { ctx.save(); ctx.strokeStyle = C.red; ctx.lineWidth = 2.5 * s; ctx.beginPath(); ctx.moveTo(cx - 13 * s, cy + 12 * s); ctx.lineTo(cx + 13 * s, cy - 12 * s); ctx.stroke(); ctx.restore(); }
  });
  const it = R.items[R.prog];
  const msg = R.end ? 'une part pour chaque rature !' : R.carry ? 'rapporte ' + REC_INGR[it.k] + ' au saladier'
    : (R.prog + 1) + '. va chercher ' + REC_INGR[it.k] + ' · gare aux coups, on lâche tout !';
  txt(msg, x, y + 70 * s, 17 * s, { align: 'left', color: C.pencil, weight: 400 });
}
function drawRecArrow() {
  if (G.state !== 'play' || !enCuisine() || !G.rec || G.rec.end) return;
  const X = recTarget();
  if (X) edgeArrow(X.x, X.y);
}
