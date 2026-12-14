'use strict';
// Chapitre XXVI (itération 50) : l'atelier cuisine, promis par la marge du verger (« la tarte ? le goûter ? »).
// La classe fait une tarte aux pommes : une nappe à carreaux, le four, la fiche de la recette, la balance et la farine partout.
// Des sachets de farine qui gonflent et font « pouf », des fouets qui tournent autour de toi en projetant de la pâte, des
// minuteurs qui comptent « 3, 2, 1… » avant de sonner, et le Grand Rouleau, qui étale tout sur son passage.

const NOTES_CUIS = [
  { x: WORLD.w / 2, y: -150, t: '— carnet n° 20 · chapitre XXVI : l’atelier cuisine —', r: -0.02 },
  { x: WORLD.w * 0.72, y: -96, t: 'ajouté : la recette', r: 0.025 },
  { x: WORLD.w + 175, y: WORLD.h * 0.3, t: 'ici, plus tard :', r: 0.06 },
  { x: WORLD.w + 190, y: WORLD.h * 0.3 + 46, t: 'les crêpes ? le goûter ?', r: 0.04 },
  { x: -185, y: WORLD.h * 0.45, t: 'on se lave', r: -0.07 },
  { x: -175, y: WORLD.h * 0.45 + 44, t: 'les mains', r: -0.05 },
  { x: -160, y: WORLD.h * 0.45 + 88, t: 'd’abord !', r: -0.04 },
  { x: WORLD.w * 0.28, y: WORLD.h + 140, t: 'thermostat 6, trente minutes', r: 0.03 },
  { x: WORLD.w * 0.7, y: WORLD.h + 150, t: 'cinquantième passage !', r: -0.03 },
  { x: WORLD.w + 165, y: WORLD.h * 0.78, t: 'ça sent bon !', r: 0.08 },
  { x: -170, y: WORLD.h * 0.15, t: 'goûter à 16 h 30', r: 0.05 },
  { x: WORLD.w * 0.3, y: -96, t: 'un vingtième cahier', r: -0.02 }
];
const DICTEES_CUIS = ['FOUR', 'SUCRE', 'TARTE', 'FOUET', 'BEURRE', 'FARINE', 'RECETTE', 'ROULEAU', 'SALADIER', 'CANNELLE'];
const CUIS_TYPES = new Set(['farine', 'fouet', 'minuteur']);
Object.assign(ETYPES, {
  farine: { r: 20, hp: 21, speed: 78, dmg: 1, xp: 4, agil: 4 },
  fouet: { r: 16, hp: 13, speed: 132, dmg: 1, xp: 4, agil: 6 },
  minuteur: { r: 17, hp: 19, speed: 92, dmg: 1, xp: 5, agil: 4 },
  rouleau: { r: 80, hp: 2000, speed: 46, dmg: 2, xp: 300, agil: 1.2, boss: true }
});
const enCuisine = () => CH().paper === 'cuisine';

CHAPTERS.push({
  num: 'XXVI', name: 'L’atelier cuisine', done: 'L’atelier cuisine : la tarte est cuite !', paper: 'cuisine', notes: NOTES_CUIS, dictees: DICTEES_CUIS,
  intro: 'Chapitre XXVI : l’atelier cuisine. Tablier noué : aujourd’hui, on fait une tarte !', boss: 'rouleau', bossName: 'Le Grand Rouleau',
  bossIntro: 'Le Grand Rouleau descend du placard… et il veut tout étaler !', bossBack: 'Le Grand Rouleau étale encore.', bossSound: 'boss26',
  scale: 98, rateOff: 296, rateCap: 24, waveCap: 'Toute la cuisine s’agite d’un coup !',
  meet: {
    fouet: 'Nouveau : le fouet. Il tourne autour de toi… et projette de la pâte en cercle !',
    farine: 'Nouveau : le sachet de farine. Quand il gonfle, éloigne-toi : pouf !',
    minuteur: 'Nouveau : le minuteur. « 3, 2, 1… » : sors du rond avant qu’il sonne !'
  },
  pick(t, r) {
    if (t > 8 && r < 0.13 && countType('fouet') < 6) return 'fouet';
    if (t > 24 && r < 0.2 && countType('farine') < 4) return 'farine';
    if (t > 48 && r < 0.25 && countType('minuteur') < 3) return 'minuteur';
    if (t > 15 && r < 0.5) return 'biffure';
    return 'gribouillis';
  },
  wave(t, i) { return i % 4 === 0 ? 'fouet' : i % 8 === 2 && t > 50 ? 'farine' : 'gribouillis'; }
});
VOISIN_SAYS.cuisine = ['J’ai de la farine jusque dans les oreilles !', 'On peut lécher le saladier ?', 'Chut… le minuteur compte.', 'Moi, je mets toujours trop de sucre.'];

/* ----- la page : l'atelier cuisine ----- */
const CUIS_INK = '#8a4a1a';
const FOUR_C = { x: 2380, y: 430 }, FICHE_C = { x: 560, y: 520 }, BALANCE_C = { x: 600, y: 1560 }, TABLIERS_C = { x: 2350, y: 1540 };
const CUIS_DECOR = (() => {   // la farine renversée sur la nappe, tirée une fois pour toutes (hasard à part)
  const r = mulberry32(2626), pinces = [];
  for (let i = 0; i < 160; i++) pinces.push({ x: 60 + r() * (WORLD.w - 120), y: 60 + r() * (WORLD.h - 120), s: 0.5 + r() * 1.2, a: r() * TAU });
  return { pinces };
})();
const VICHY = 112;
function drawCuisine(v) {
  const x0 = Math.max(0, v.x0), x1 = Math.min(WORLD.w, v.x1), y0 = Math.max(0, v.y0), y1 = Math.min(WORLD.h, v.y1);
  if (x1 <= x0 || y1 <= y0) return;
  // la nappe à carreaux rouges et blancs : des bandes qui se croisent
  ctx.fillStyle = 'rgba(214,70,70,0.045)';
  for (let x = Math.floor(x0 / VICHY) * VICHY; x < x1; x += VICHY) ctx.fillRect(Math.max(x0, x), y0, Math.min(VICHY / 2, x1 - Math.max(x0, x)), y1 - y0);
  for (let y = Math.floor(y0 / VICHY) * VICHY; y < y1; y += VICHY) ctx.fillRect(x0, Math.max(y0, y), x1 - x0, Math.min(VICHY / 2, y1 - Math.max(y0, y)));
  ctx.strokeStyle = C.margin; ctx.globalAlpha = 0.55; ctx.lineWidth = 2.2 / ZOOM;
  ctx.beginPath(); ctx.moveTo(MARGIN_X, y0); ctx.lineTo(MARGIN_X, y1); ctx.stroke(); ctx.globalAlpha = 1;
  if (v.y0 < 300) txt('L’atelier cuisine', WORLD.w / 2, 170, 70, { font: FONT_CURSIVE, weight: 400, color: CUIS_INK, alpha: 0.45 });
  const near = (x, y, m) => x + m > v.x0 && x - m < v.x1 && y + m > v.y0 && y - m < v.y1;
  if (ZOOM > 0.32) {   // des pincées de farine renversée
    ctx.save(); ctx.fillStyle = '#ffffff'; ctx.globalAlpha = 0.75;
    for (const f of CUIS_DECOR.pinces) {
      if (!near(f.x, f.y, 30)) continue;
      for (let k = 0; k < 4; k++) { const a = f.a + k * 1.7; ctx.beginPath(); ctx.arc(f.x + Math.cos(a) * 9 * f.s, f.y + Math.sin(a) * 6 * f.s, 5 * f.s, 0, TAU); ctx.fill(); }
    }
    ctx.restore();
  }
  if (near(FOUR_C.x, FOUR_C.y, 300)) drawFourDecor(FOUR_C.x, FOUR_C.y);
  if (near(FICHE_C.x, FICHE_C.y, 300)) drawFicheRecette(FICHE_C.x, FICHE_C.y);
  if (near(BALANCE_C.x, BALANCE_C.y, 220)) drawBalanceDecor(BALANCE_C.x, BALANCE_C.y);
  if (near(TABLIERS_C.x, TABLIERS_C.y, 260)) drawTabliers(TABLIERS_C.x, TABLIERS_C.y);
}
function drawFourDecor(x, y) {   // le four de l'école, sa vitre qui rougeoie et ses deux boutons
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = 0.5; ctx.lineJoin = 'round';
  ctx.fillStyle = '#e8e4da'; ctx.strokeStyle = '#4a4a50'; ctx.lineWidth = 5;
  ctx.beginPath(); roundRect(-190, -150, 380, 300, 18); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3a3036'; ctx.beginPath(); roundRect(-150, -60, 300, 170, 12); ctx.fill();
  const glow = 0.35 + 0.15 * Math.sin(G.time * 2);
  ctx.fillStyle = 'rgba(255,150,60,' + glow + ')'; ctx.beginPath(); roundRect(-130, -42, 260, 134, 8); ctx.fill();
  ctx.strokeStyle = '#ffb46a'; ctx.lineWidth = 3; ctx.beginPath(); for (const yy of [0, 40]) { ctx.moveTo(-120, yy); ctx.lineTo(120, yy); } ctx.stroke();
  ctx.fillStyle = '#6a6a72'; ctx.fillRect(-120, -100, 240, 14);   // la poignée
  ctx.fillStyle = '#c8423a'; for (const bx of [-110, 110]) { ctx.beginPath(); ctx.arc(bx, -125, 14, 0, TAU); ctx.fill(); }
  ctx.restore();
  txt('le four (chaud !)', x, y + 190, 26, { color: CUIS_INK, alpha: 0.6 });
}
function drawFicheRecette(x, y) {   // la fiche de la recette, punaisée, une tache de beurre dans un coin
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.04); ctx.globalAlpha = 0.55;
  ctx.fillStyle = '#fffdf2'; ctx.strokeStyle = '#8a7a5a'; ctx.lineWidth = 3;
  ctx.beginPath(); roundRect(-210, -170, 420, 340, 6); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(120,160,220,0.6)'; ctx.lineWidth = 1.5; ctx.beginPath(); for (let i = 0; i < 7; i++) { ctx.moveTo(-190, -80 + i * 36); ctx.lineTo(190, -80 + i * 36); } ctx.stroke();
  ctx.fillStyle = 'rgba(230,190,90,0.35)'; ctx.beginPath(); ctx.ellipse(140, 120, 40, 26, 0.4, 0, TAU); ctx.fill();
  ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(0, -168, 10, 0, TAU); ctx.fill();
  ctx.restore();
  txt('La tarte aux pommes', x, y - 120, 34, { font: FONT_CURSIVE, weight: 400, color: CUIS_INK, alpha: 0.75, rot: -0.04 });
  ['1. la farine', '2. le beurre', '3. le sucre', '4. l’œuf', '5. les pommes', '6. la cannelle'].forEach((l, i) => txt(l, x - 150, y - 70 + i * 36, 22, { align: 'left', color: C.graphite, alpha: 0.55, weight: 400, rot: -0.04 }));
}
function drawBalanceDecor(x, y) {   // la balance de cuisine, son plateau et son aiguille
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = 0.5; ctx.lineJoin = 'round';
  ctx.fillStyle = '#d8d4cc'; ctx.strokeStyle = '#5a5a62'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(0, -110, 130, 26, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillRect(-14, -96, 28, 40);
  ctx.beginPath(); roundRect(-110, -60, 220, 140, 20); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fffdf4'; ctx.beginPath(); ctx.arc(0, 10, 50, 0, TAU); ctx.fill(); ctx.stroke();
  const a = -Math.PI / 2 + 0.6 * Math.sin(G.time * 0.7);
  ctx.strokeStyle = C.red; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(Math.cos(a) * 42, 10 + Math.sin(a) * 42); ctx.stroke();
  ctx.restore();
  txt('la balance', x, y + 120, 22, { color: CUIS_INK, alpha: 0.6 });
}
function drawTabliers(x, y) {   // les tabliers pendus aux patères
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = 0.45; ctx.lineJoin = 'round';
  ctx.fillStyle = '#8a5a30'; ctx.fillRect(-220, -130, 440, 16);
  ['#e8a03a', '#5a9ad8', '#d8504a', '#6aaa4a'].forEach((col, i) => {
    const cx = -165 + i * 110;
    ctx.fillStyle = col; ctx.strokeStyle = '#4a3a2a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx - 26, -110); ctx.lineTo(cx + 26, -110); ctx.lineTo(cx + 30, -60); ctx.lineTo(cx + 42, 60); ctx.lineTo(cx - 42, 60); ctx.lineTo(cx - 30, -60); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(cx - 18, -10, 36, 26);
  });
  ctx.restore();
  txt('les tabliers', x, y + 100, 22, { color: CUIS_INK, alpha: 0.6 });
}

/* ----- les ratures de la cuisine ----- */
const FARINE = { near: 190, swell: 0.7, R: 150, cd: [2.4, 3.6], cloud: 3.6, cloudR: 170 };
const FOUET = { orbit: 230, every: [2.6, 3.4], warn: 0.5, drops: 8, dropSpeed: 190 };
const MINU = { near: 270, count: 3, R: 240, cd: [4, 5.2], crawl: 0.3 };
function stepCuisEnemy(e, dt, dx, dy, d, slow, hid) {
  MV.agil = e.agil; MV.x = dx / d * e.speed * slow; MV.y = dy / d * e.speed * slow;
  e.pt -= dt;
  if (e.type === 'farine') stepFarine(e, dt, dx, dy, d, slow, hid);
  else if (e.type === 'fouet') stepFouet(e, dt, dx, dy, d, slow, hid);
  else stepMinuteur(e, dt, dx, dy, d, slow, hid);
}
function stepFarine(e, dt, dx, dy, d, slow, hid) {
  if (e.phase === 'gonfle') {   // le sachet gonfle… pouf !
    MV.x = 0; MV.y = 0; MV.agil = 10;
    if (e.pt <= 0) {
      e.phase = 'walk'; e.cd = rnd(FARINE.cd[0], FARINE.cd[1]);
      const p = G.p;
      if (G.state === 'play' && (p.x - e.x) ** 2 + (p.y - e.y) ** 2 < (FARINE.R + p.r) ** 2) hurtPlayer(1, e.x, e.y);
      G.farines.push({ x: e.x, y: e.y, t: 0, s: e.id }); if (G.farines.length > 8) G.farines.shift();
      AU.play('farinePouf'); addText(e.x, e.y - 40, 'pouf !', '#9a8a6a', 26);
      e.vx -= dx / d * 160; e.vy -= dy / d * 160;
    }
    return;
  }
  e.waddle = (e.waddle || 0) + dt * 7;
  e.cd = (e.cd === undefined ? rnd(1, 2) : e.cd) - dt;
  if (e.cd <= 0 && d < FARINE.near && !hid && G.state === 'play' && !e.copie) { e.phase = 'gonfle'; e.pt = FARINE.swell; AU.play('farineGonfle'); }
}
function stepFouet(e, dt, dx, dy, d, slow, hid) {
  e.spinA = (e.spinA || 0) + dt * (e.phase === 'touille' ? 30 : 12);
  if (d < FOUET.orbit + 80 && !hid) {   // il tourne autour de toi
    const side = e.id % 2 ? 1 : -1, ux = dx / d, uy = dy / d, pull = (d - FOUET.orbit) / 80;
    MV.x = (-uy * side + ux * pull) * e.speed * slow; MV.y = (ux * side + uy * pull) * e.speed * slow; MV.agil = 8;
  }
  if (e.phase === 'touille') {   // il touille sur place, puis projette sa pâte en cercle
    MV.x *= 0.2; MV.y *= 0.2;
    if (e.pt <= 0) {
      e.phase = 'walk'; e.cd = rnd(FOUET.every[0], FOUET.every[1]);
      for (let i = 0; i < FOUET.drops; i++) { const a = i / FOUET.drops * TAU + e.id; G.ebul.push({ x: e.x + Math.cos(a) * 20, y: e.y + Math.sin(a) * 20, vx: Math.cos(a) * FOUET.dropSpeed, vy: Math.sin(a) * FOUET.dropSpeed, life: 3, pate: true }); }
      AU.play('fouetPate');
    }
    return;
  }
  e.cd = (e.cd === undefined ? rnd(1.5, 2.5) : e.cd) - dt;
  if (e.cd <= 0 && d < 520 && G.state === 'play' && !e.copie) { e.phase = 'touille'; e.pt = FOUET.warn; AU.play('fouetTourne'); }
}
function stepMinuteur(e, dt, dx, dy, d, slow, hid) {
  if (e.phase === 'compte') {   // « 3, 2, 1… » : il avance tout doucement, puis il sonne
    MV.x *= MINU.crawl; MV.y *= MINU.crawl;
    const before = Math.ceil(e.pt + dt), now = Math.ceil(e.pt);
    if (now < before && now > 0) AU.play('minuteurTic', now);
    if (e.pt <= 0) {
      e.phase = 'walk'; e.cd = rnd(MINU.cd[0], MINU.cd[1]); e.ring = 0.6;
      G.waves.push({ x: e.x, y: e.y, t: 0, dur: 0.55, r: MINU.R, hit: false });
      AU.play('minuteurDring'); addText(e.x, e.y - 40, 'DRIIING !', C.red, 28); G.cam.shake = Math.max(G.cam.shake, 5);
    }
    return;
  }
  e.ring = Math.max(0, (e.ring || 0) - dt);
  e.cd = (e.cd === undefined ? rnd(1, 2.5) : e.cd) - dt;
  if (e.cd <= 0 && d < MINU.near && !hid && G.state === 'play' && !e.copie) { e.phase = 'compte'; e.pt = MINU.count; AU.play('minuteurTic', 3); }
}
function cuisDeath(e) {
  const col = e.type === 'farine' ? '#fffdf4' : e.type === 'fouet' ? '#b8b8c0' : '#f0f0ea';
  for (let i = 0; i < 10; i++) { const a = rnd(TAU), s = rnd(60, 200); G.parts.push({ x: e.x, y: e.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, life: 0.7, max: 0.7, size: rnd(2, 5), color: i % 3 ? col : '#e8c87a', drag: 3 }); }
  if (e.type === 'farine') { addText(e.x, e.y - 24, 'pfff… plus de farine !', CUIS_INK, 20); G.farines.push({ x: e.x, y: e.y, t: FARINE.cloud * 0.5, s: e.id }); }
  else if (e.type === 'fouet') addText(e.x, e.y - 24, 'j’ai le tournis…', CUIS_INK, 20);
  else addText(e.x, e.y - 24, 'ding ! c’est l’heure…', CUIS_INK, 20);
}
// la pâte étalée par le Grand Rouleau colle aux pattes
function cuisSlow(p) {
  if (!G.abaisses || !G.abaisses.length) return 1;
  for (const s of G.abaisses) if (inPate(s, p.x, p.y)) {
    if (!G.abaisseSeen) { G.abaisseSeen = true; caption('De la pâte étalée partout : ça colle aux pattes ! Fonce avec un pâté.', 3, 'pink'); }
    return ROUL.slowP;
  }
  return 1;
}
function inPate(s, x, y) {
  const a = s.axis === 'h' ? x : y, c = s.axis === 'h' ? y : x;
  return a > Math.min(s.a0, s.a1) && a < Math.max(s.a0, s.a1) && Math.abs(c - s.c) < ROUL.half * 0.8;
}

/* ----- le Grand Rouleau ----- */
const ROUL = { side: 400, warn: 1.1, half: 115, speed: 980, len: 1500, pateLife: 6, slowP: 0.6, cutters: 6, flight: 1.05, cutR: 46, cutH: 240,
  spiral: 2.2, spiralEvery: 0.1, spiralSpeed: 220 };
function rouleauBand(e) {   // la bande où il va rouler : de là où il est jusqu'au bout de sa course
  const along0 = e.axis === 'h' ? e.x : e.y, max = e.axis === 'h' ? WORLD.w : WORLD.h;
  const a1 = clamp(along0 + e.rdir * ROUL.len, 110, max - 110);
  return { a0: along0, a1 };
}
function stepRouleau(e, dt, dx, dy, d, slow) {
  const enraged = e.hp < e.maxHp / 2, p = G.p;
  e.blink = Math.max(0, (e.blink || 0) - dt); e.call = Math.max(0, (e.call || 0) - dt);
  if (e.phase === 'vise') {   // il se met dans l'axe de la goutte : la bande rouge annonce où il va rouler
    e.pt -= dt;
    const tx = e.axis === 'h' ? e.x : e.line, ty = e.axis === 'h' ? e.line : e.y;
    MV.agil = 14; MV.x = clamp((tx - e.x) * 6, -700, 700); MV.y = clamp((ty - e.y) * 6, -700, 700);
    if (e.pt <= 0) {
      e.phase = 'roule'; e.r0 = e.axis === 'h' ? e.x : e.y; const b = rouleauBand(e); e.rEnd = b.a1;
      AU.play('rouleauRoule'); addText(e.x, e.y - 120, 'J’étale !', C.red, 32);
      if (!G.etaleSeen) { G.etaleSeen = true; caption('Le Grand Rouleau roule tout droit : sors de la bande rouge !', 3, 'pink'); }
    }
    return;
  }
  if (e.phase === 'roule') {   // il roule à toute allure et étale la pâte derrière lui
    MV.agil = 30; MV.x = e.axis === 'h' ? e.rdir * ROUL.speed : 0; MV.y = e.axis === 'v' ? e.rdir * ROUL.speed : 0;
    e.rollA = (e.rollA || 0) + dt * 14 * e.rdir;
    const along = e.axis === 'h' ? e.x : e.y, cross = e.axis === 'h' ? e.y : e.x, pa = e.axis === 'h' ? p.x : p.y, pc = e.axis === 'h' ? p.y : p.x;
    if (G.state === 'play' && Math.abs(pc - cross) < ROUL.half + p.r * 0.5 && Math.abs(pa - along) < 46 + p.r) hurtPlayer(2, e.x, e.y);
    if ((along - e.rEnd) * e.rdir >= -8 || e.pt < -2.5) {
      G.abaisses.push({ axis: e.axis, a0: e.r0, a1: along, c: cross, t: 0 }); if (G.abaisses.length > 5) G.abaisses.shift();
      G.cam.shake = Math.max(G.cam.shake, 8); AU.play('rouleauBoum');
      if (e.again > 0) { e.again--; e.rdir = -e.rdir; e.phase = 'vise'; e.pt = ROUL.warn * 0.55; e.line = e.axis === 'h' ? p.y : p.x; }
      else { e.phase = 'walk'; e.atk = enraged ? 1.5 : 2.1; }
    }
    e.pt -= dt;
    return;
  }
  const ax = clamp(p.x + (e.x >= p.x ? 1 : -1) * ROUL.side, 160, WORLD.w - 160), ay = clamp(p.y - 30, 200, WORLD.h - 160), adx = ax - e.x, ady = ay - e.y, ad = Math.hypot(adx, ady) || 1;
  const sp = e.speed * slow * Math.min(5, ad / 90);
  MV.agil = e.agil; MV.x = adx / ad * sp; MV.y = ady / ad * sp;
  if (d < 220) { MV.x -= dx / d * e.speed; MV.y -= dy / d * e.speed; }
  e.rollA = (e.rollA || 0) + dt * 1.5;
  if (e.spiralT > 0) {   // la farine en spirale
    e.spiralT -= dt; e.spiralAcc = (e.spiralAcc || 0) + dt; e.blink = 0.2;
    const arms = enraged ? 3 : 2;
    while (e.spiralAcc >= ROUL.spiralEvery) {
      e.spiralAcc -= ROUL.spiralEvery; e.spiralA = (e.spiralA || 0) + 0.27;
      for (let k = 0; k < arms; k++) { const a = e.spiralA + k * TAU / arms; G.ebul.push({ x: e.x + Math.cos(a) * 60, y: e.y + Math.sin(a) * 60, vx: Math.cos(a) * ROUL.spiralSpeed, vy: Math.sin(a) * ROUL.spiralSpeed, life: 4, farineB: true }); }
      AU.play('farineJet');
    }
  }
  e.atk -= dt; if (e.atk > 0) return;
  e.atkN++;
  const m = e.atkN % 3;
  if (m === 1) {   // il étale : une bande rouge dans l'axe de la goutte, puis il roule (aller-retour en colère)
    e.axis = (e.atkN % 2) ? 'h' : 'v';
    e.line = e.axis === 'h' ? p.y : p.x;
    const along = e.axis === 'h' ? e.x : e.y, pa = e.axis === 'h' ? p.x : p.y;
    e.rdir = pa >= along ? 1 : -1;
    e.phase = 'vise'; e.pt = ROUL.warn; e.again = enraged ? 1 : 0;
    addText(e.x, e.y - 120, 'Attention, ça va être tout plat !', C.red, 28); AU.play('rouleauVise');
  } else if (m === 2) {   // les emporte-pièces, lancés en cloche autour de toi ; ils retombent en biscuits qui éclatent
    const n = ROUL.cutters + (enraged ? 2 : 0), tx0 = p.x + p.vx * 0.4, ty0 = p.y + p.vy * 0.4;
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU + e.atkN, r = i === 0 ? 0 : rnd(90, 260);
      G.cuisLobs.push({ x0: e.x, y0: e.y - 40, x: clamp(tx0 + Math.cos(a) * r, 30, WORLD.w - 30), y: clamp(ty0 + Math.sin(a) * r, 30, WORLD.h - 30), t: -i * 0.12, dur: ROUL.flight, r: ROUL.cutR, h: ROUL.cutH, form: i % 3, done: false });
    }
    e.atk = enraged ? 2.4 : 3; e.blink = 0.4; AU.play('emporteLance');
    addText(e.x, e.y - 120, 'Des biscuits pour tout le monde !', CUIS_INK, 28);
  } else {   // la farine en spirale ; en colère, il appelle deux minuteurs
    e.spiralT = ROUL.spiral; e.atk = ROUL.spiral + (enraged ? 1.2 : 1.8);
    addText(e.x, e.y - 120, 'Un nuage de farine !', '#9a8a6a', 28);
    if (enraged && countType('minuteur') < 5) {
      for (let i = 0; i < 2; i++) { const an = i * Math.PI + e.atkN; spawnEnemy('minuteur', clamp(e.x + Math.cos(an) * 160, 40, WORLD.w - 40), clamp(e.y + Math.sin(an) * 160, 40, WORLD.h - 40)); }
      G.cuisAppels = (G.cuisAppels || 0) + 1; e.call = 1;
    }
  }
}
function stepCuisFx(dt) {
  if (!G.cuisLobs) return;
  const p = G.p;
  for (const n of G.cuisLobs) {
    n.t += dt;
    if (!n.done && n.t >= n.dur) {   // l'emporte-pièce retombe : un biscuit qui éclate en miettes
      n.done = true;
      if (G.state === 'play' && (p.x - n.x) ** 2 + (p.y - n.y) ** 2 < (n.r + p.r - 4) ** 2) hurtPlayer(1, n.x, n.y);
      AU.play('biscuitBoum');
      for (let i = 0; i < 6; i++) { const a = rnd(TAU), s = rnd(60, 160); G.parts.push({ x: n.x, y: n.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, life: 0.5, max: 0.5, size: rnd(2, 4), color: '#d8a24a', drag: 3 }); }
      for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + n.x; G.ebul.push({ x: n.x, y: n.y, vx: Math.cos(a) * 190, vy: Math.sin(a) * 190, life: 2.4, miette: true, a }); }
    }
  }
  G.cuisLobs = G.cuisLobs.filter(n => n.t < n.dur + 0.4);
  for (const f of G.farines) f.t += dt;
  G.farines = G.farines.filter(f => f.t < FARINE.cloud);
  for (const s of G.abaisses) s.t += dt;
  G.abaisses = G.abaisses.filter(s => s.t < ROUL.pateLife);
}
function cuisDanger(x, y) {
  let s = 0;
  for (const e of G.enemies) {
    if (e.type === 'farine' && e.phase === 'gonfle') {
      const dd = Math.hypot(x - e.x, y - e.y); if (dd < FARINE.R + 60) s += 900 / Math.max(10, dd - FARINE.R + 70);
    } else if (e.type === 'minuteur' && e.phase === 'compte' && e.pt < 1.2) {
      const dd = Math.abs(Math.hypot(x - e.x, y - e.y) - MINU.R * 0.6); if (dd < MINU.R * 0.6) s += 600 / Math.max(20, dd);
    } else if (e.type === 'rouleau' && (e.phase === 'vise' || e.phase === 'roule')) {
      const c = e.axis === 'h' ? y : x, line = e.phase === 'vise' ? e.line : (e.axis === 'h' ? e.y : e.x), dd = Math.abs(c - line);
      if (dd < ROUL.half + 90) s += 2400 / Math.max(10, dd - ROUL.half + 100);
    }
  }
  for (const n of G.cuisLobs) if (!n.done) { const dd = Math.hypot(x - n.x, y - n.y); if (dd < n.r + 70) s += 900 / Math.max(10, dd); }
  return s;
}

/* ----- dessin ----- */
function drawFarineForme(e, fl) {   // un sachet de farine en papier kraft, plié en haut, une bande bleue et un épi
  const sw = e.phase === 'gonfle' ? 1 + 0.35 * (1 - Math.max(0, e.pt) / FARINE.swell) : 1, wd = Math.sin(e.waddle || 0) * 0.08;
  ctx.fillStyle = 'rgba(46,46,51,0.14)'; ctx.beginPath(); ctx.ellipse(0, 24, 22 * sw, 6, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.rotate(wd); ctx.scale(sw, 1 + (sw - 1) * 0.5); ctx.lineJoin = 'round';
  ctx.fillStyle = fl ? '#ffd0c0' : '#f4ecd8'; ctx.strokeStyle = '#8a7a5a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-16, -20); ctx.lineTo(16, -20); ctx.lineTo(19, 22); ctx.lineTo(-19, 22); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-16, -20); ctx.lineTo(-12, -28); ctx.lineTo(12, -28); ctx.lineTo(16, -20); ctx.fill(); ctx.stroke();   // le haut plié
  ctx.fillStyle = '#5a8ad0'; ctx.fillRect(-18, 2, 36, 8);
  ctx.strokeStyle = '#c8a04a'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(0, -16); for (let i = 0; i < 3; i++) { ctx.moveTo(0, -7 - i * 3.5); ctx.lineTo(-4, -10 - i * 3.5); ctx.moveTo(0, -7 - i * 3.5); ctx.lineTo(4, -10 - i * 3.5); } ctx.stroke();   // l'épi de blé
  ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(-6, 15, 2, 0, TAU); ctx.arc(6, 15, 2, 0, TAU); ctx.fill();
  ctx.restore();
}
function drawFouetForme(e, fl) {   // un fouet de cuisine : un manche, et des boucles de fil qui tournent
  const a = e.spinA || 0;
  ctx.save(); ctx.rotate(-0.5); ctx.lineCap = 'round';
  ctx.fillStyle = fl ? '#ffb0b0' : '#c8423a'; ctx.strokeStyle = '#6a1a1a'; ctx.lineWidth = 2;
  ctx.beginPath(); roundRect(-4, 6, 8, 22, 4); ctx.fill(); ctx.stroke();   // le manche
  ctx.strokeStyle = '#8a8a94'; ctx.lineWidth = 2;
  for (let k = 0; k < 4; k++) { const w = 12 * Math.cos(a + k * Math.PI / 4); ctx.beginPath(); ctx.moveTo(0, 6); ctx.bezierCurveTo(w, -2, w * 1.1, -22, 0, -26); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 6); ctx.bezierCurveTo(-w, -2, -w * 1.1, -22, 0, -26); ctx.stroke(); }
  if (e.phase === 'touille') { ctx.fillStyle = '#f2e2b0'; for (let k = 0; k < 5; k++) { const b = a * 0.7 + k * 1.3; ctx.beginPath(); ctx.arc(Math.cos(b) * 20, -10 + Math.sin(b) * 14, 3, 0, TAU); ctx.fill(); } }
  ctx.restore();
  ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(-4, -12, 1.8, 0, TAU); ctx.arc(4, -12, 1.8, 0, TAU); ctx.fill();
}
function drawMinuteurForme(e, fl) {   // un minuteur rond en forme de tomate, son cadran et sa queue verte
  const ring = (e.ring || 0) > 0 ? Math.sin(G.time * 60) * 0.15 : e.phase === 'compte' ? Math.sin(G.time * 18) * 0.05 : 0;
  ctx.save(); ctx.rotate(ring);
  ctx.fillStyle = fl ? '#ffb0b0' : '#e04a3a'; ctx.strokeStyle = '#7a1a12'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, 2, 18, 16, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#5f9a3a'; ctx.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.5; ctx.moveTo(0, -12); ctx.lineTo(Math.cos(a) * 12, -12 + Math.sin(a) * 6 - 2); } ctx.lineTo(0, -12); ctx.fill();
  ctx.fillStyle = '#fffdf4'; ctx.beginPath(); ctx.arc(0, 4, 9, 0, TAU); ctx.fill();
  const k = e.phase === 'compte' ? Math.max(0, e.pt) / MINU.count : 0;
  ctx.strokeStyle = C.graphite; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(Math.sin(k * TAU) * 7, 4 - Math.cos(k * TAU) * 7); ctx.stroke();
  ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(-8, -3, 1.6, 0, TAU); ctx.arc(8, -3, 1.6, 0, TAU); ctx.fill();
  ctx.restore();
}
function drawCuisEnemy(e, fr, fl) {
  if (e.type === 'farine') {
    if (e.phase === 'gonfle') {   // le rond où la farine va tomber
      ctx.save(); ctx.strokeStyle = C.red; ctx.globalAlpha = 0.35 + 0.3 * Math.sin(G.time * 22); ctx.setLineDash([10, 9]); ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, FARINE.R, 0, TAU); ctx.stroke(); ctx.restore();
    }
    drawFarineForme(e, fl);
  } else if (e.type === 'fouet') drawFouetForme(e, fl);
  else {
    if (e.phase === 'compte') {   // le rond où il va sonner, et le compte à rebours
      ctx.save(); ctx.strokeStyle = C.red; ctx.globalAlpha = 0.25 + 0.35 * (1 - Math.max(0, e.pt) / MINU.count); ctx.setLineDash([12, 10]); ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, MINU.R, 0, TAU); ctx.stroke(); ctx.restore();
      txt(String(Math.max(1, Math.ceil(e.pt))), 0, -38, 30, { color: C.red });
    }
    drawMinuteurForme(e, fl);
  }
}
// le Grand Rouleau : un rouleau à pâtisserie en bois, ses deux poignées, de la farine dessus, et un visage au crayon
function drawRouleau(e, fr, fl) {
  const enraged = e.hp < e.maxHp / 2, R = 80, L = R * 1.3, rolling = e.phase === 'roule' || e.phase === 'vise';
  ctx.fillStyle = 'rgba(46,46,51,0.15)'; ctx.beginPath(); ctx.ellipse(0, R * 0.6, L + 30, 16, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (rolling && e.axis === 'h') ctx.rotate(Math.PI / 2);   // pour rouler de côté, il se met en travers
  const wood = fl ? '#ffd8b0' : enraged ? '#d8904a' : '#e0b070', dark = '#6a4220';
  ctx.fillStyle = '#a8743a'; ctx.strokeStyle = dark; ctx.lineWidth = 4;   // les poignées
  for (const s of [-1, 1]) { ctx.beginPath(); roundRect(s > 0 ? L : -L - 52, -14, 52, 28, 12); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = wood; ctx.lineWidth = 5; ctx.beginPath(); roundRect(-L, -R * 0.5, 2 * L, R, R * 0.3); ctx.fill(); ctx.stroke();   // le cylindre
  ctx.save(); ctx.beginPath(); roundRect(-L, -R * 0.5, 2 * L, R, R * 0.3); ctx.clip();
  ctx.strokeStyle = 'rgba(120,70,30,0.45)'; ctx.lineWidth = 2;   // les veines du bois, qui défilent quand il roule
  const off = ((e.rollA || 0) * 18) % 24;
  ctx.beginPath(); for (let y = -R * 0.5 - 24 + off; y < R * 0.5 + 24; y += 24) { ctx.moveTo(-L, y); ctx.bezierCurveTo(-L * 0.3, y - 6, L * 0.3, y + 6, L, y); } ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.55)'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(-L + 20 + i * 24, -R * 0.38 + (i % 3) * 5, 6, 0, TAU); ctx.fill(); }   // la farine
  ctx.restore();
  ctx.restore();
  // le visage, au crayon, au milieu
  const lk = Math.atan2(G.p.y - e.y, G.p.x - e.x), eyeOpen = e.blink > 0 && !e.spiralT ? 0.2 : 1;
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#3a2410'; ctx.lineWidth = 3;
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.ellipse(s * 22, -10, 12, 14 * eyeOpen, 0, 0, TAU); ctx.fill(); ctx.stroke();
    if (eyeOpen > 0.5) { ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(s * 22 + Math.cos(lk) * 5, -10 + Math.sin(lk) * 6, 5.5, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffffff'; }
  }
  if (enraged) { ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-38, -30); ctx.lineTo(-12, -22); ctx.moveTo(38, -30); ctx.lineTo(12, -22); ctx.stroke(); }
  const open = e.spiralT > 0 ? 1 : e.call > 0 ? 0.6 : e.phase === 'roule' ? 0.8 : 0;
  ctx.fillStyle = '#6a2a12'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(0, 16, 14 + open * 6, 3 + open * 9, 0, 0, TAU); ctx.fill(); ctx.stroke();
}
function drawCuisUnder() {   // la pâte étalée, la bande où le rouleau va passer, et les ronds où retombent les emporte-pièces
  if (!G.abaisses) return;
  ctx.save();
  for (const s of G.abaisses) {
    const a = Math.min(1, s.t * 4) * clamp((ROUL.pateLife - s.t) / 1, 0, 1), lo = Math.min(s.a0, s.a1), hi = Math.max(s.a0, s.a1), h = ROUL.half * 0.8;
    ctx.globalAlpha = 0.5 * a; ctx.fillStyle = '#f0d8a0';
    if (s.axis === 'h') { ctx.beginPath(); roundRect(lo, s.c - h, hi - lo, 2 * h, 40); ctx.fill(); }
    else { ctx.beginPath(); roundRect(s.c - h, lo, 2 * h, hi - lo, 40); ctx.fill(); }
    ctx.globalAlpha = 0.35 * a; ctx.fillStyle = '#d8b070';
    for (let k = lo + 40; k < hi - 20; k += 90) { const px = s.axis === 'h' ? k : s.c + ((k * 7) % 60) - 30, py = s.axis === 'h' ? s.c + ((k * 7) % 60) - 30 : k; ctx.beginPath(); ctx.arc(px, py, 6, 0, TAU); ctx.fill(); }
  }
  ctx.globalAlpha = 1;
  for (const e of G.enemies) {
    if (e.type !== 'rouleau' || e.dead || (e.phase !== 'vise' && e.phase !== 'roule')) continue;
    const b = e.phase === 'vise' ? rouleauBand(e) : { a0: e.r0, a1: e.rEnd }, c = e.phase === 'vise' ? e.line : (e.axis === 'h' ? e.y : e.x), lo = Math.min(b.a0, b.a1), hi = Math.max(b.a0, b.a1);
    ctx.save(); ctx.strokeStyle = C.red; ctx.fillStyle = C.red; ctx.globalAlpha = 0.16; ctx.setLineDash([18, 12]); ctx.lineWidth = 7;
    if (e.axis === 'h') { ctx.fillRect(lo, c - ROUL.half, hi - lo, 2 * ROUL.half); ctx.globalAlpha = 0.5 + 0.35 * Math.sin(G.time * 20); ctx.strokeRect(lo, c - ROUL.half, hi - lo, 2 * ROUL.half); }
    else { ctx.fillRect(c - ROUL.half, lo, 2 * ROUL.half, hi - lo); ctx.globalAlpha = 0.5 + 0.35 * Math.sin(G.time * 20); ctx.strokeRect(c - ROUL.half, lo, 2 * ROUL.half, hi - lo); }
    ctx.restore();
  }
  for (const n of G.cuisLobs) {
    if (n.done || n.t < 0) continue;
    const k = n.t / n.dur;
    ctx.globalAlpha = 0.25 + 0.45 * k; ctx.fillStyle = 'rgba(46,46,51,0.5)'; ctx.beginPath(); ctx.ellipse(n.x, n.y, n.r * 0.5 * (0.4 + 0.6 * k), n.r * 0.25 * (0.4 + 0.6 * k), 0, 0, TAU); ctx.fill();
    ctx.globalAlpha = 0.35 + 0.3 * Math.sin(G.time * 22); ctx.strokeStyle = C.red; ctx.setLineDash([8, 7]); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.restore();
}
function drawCutter(form, s) {   // un emporte-pièce : une étoile, un cœur ou une fleur, en fer-blanc
  ctx.save(); ctx.scale(s, s); ctx.fillStyle = 'rgba(220,170,90,0.9)'; ctx.strokeStyle = '#8a8a94'; ctx.lineWidth = 3; ctx.beginPath();
  if (form === 0) { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 7 : 16; if (i) ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); else ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); }
  else if (form === 1) { ctx.moveTo(0, 14); ctx.bezierCurveTo(-20, 0, -12, -16, 0, -6); ctx.bezierCurveTo(12, -16, 20, 0, 0, 14); }
  else { for (let i = 0; i < 6; i++) { const a = i * TAU / 6; ctx.moveTo(Math.cos(a) * 9 + 7, Math.sin(a) * 9); ctx.arc(Math.cos(a) * 9, Math.sin(a) * 9, 7, 0, TAU); } }
  ctx.fill(); ctx.stroke(); ctx.restore();
}
function drawCuisFx() {
  if (!G.cuisLobs) return;
  for (const b of G.ebul) {
    if (b.pate) { ctx.fillStyle = '#f2e2b0'; ctx.strokeStyle = '#b8964a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(b.x, b.y, 7, 0, TAU); ctx.fill(); ctx.stroke(); }
    else if (b.miette) { ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a || 0); ctx.fillStyle = '#d8a24a'; ctx.strokeStyle = '#8a5a1a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-6, -4); ctx.lineTo(6, -5); ctx.lineTo(4, 5); ctx.lineTo(-5, 4); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
    else if (b.farineB) { ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#b8b0a0'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(b.x, b.y, 8, 0, TAU); ctx.fill(); ctx.stroke(); }
  }
  for (const n of G.cuisLobs) {   // en l'air, en cloche
    if (n.t < 0 || n.done) continue;
    const k = Math.min(1, n.t / n.dur), x = lerp(n.x0, n.x, k), y = lerp(n.y0, n.y, k) - Math.sin(k * Math.PI) * n.h;
    ctx.save(); ctx.translate(x, y); ctx.rotate(n.t * 7); drawCutter(n.form, 1.2); ctx.restore();
  }
  // les nuages de farine, par-dessus tout : on n'y voit plus rien
  ctx.save();
  for (const f of G.farines) {
    const grow = ease(clamp(f.t / 0.35, 0, 1)), a = clamp((FARINE.cloud - f.t) / 1.2, 0, 1) * 0.6, R = FARINE.cloudR * (0.6 + 0.4 * grow);
    ctx.globalAlpha = a; ctx.fillStyle = '#fbf8f0';
    for (let i = 0; i < 7; i++) { const an = i / 7 * TAU + f.s, rr = R * 0.5; ctx.beginPath(); ctx.arc(f.x + Math.cos(an) * rr, f.y + Math.sin(an) * rr * 0.7 - f.t * 10, R * 0.5, 0, TAU); ctx.fill(); }
    ctx.beginPath(); ctx.arc(f.x, f.y - f.t * 10, R * 0.6, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
