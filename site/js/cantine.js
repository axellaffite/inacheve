'use strict';
// Chapitre XXII (itération 42) : la cantine, promise par la marge du secrétariat (« la cantine ? »).
// Une toile cirée à carreaux rouges, l'ardoise du menu, les longues tables et leurs bancs, l'horloge qui marque midi.
// Des cosses qui crachent des petits pois qui rebondissent, des purées qui lancent leur sauce en cloche, des pots de
// yaourt dont l'opercule revient comme un boomerang, et la Grande Marmite, qui fait la soupe à 3 heures.

const NOTES_CANT = [
  { x: WORLD.w / 2, y: -150, t: '— carnet n° 16 · chapitre XXII : la cantine —', r: -0.02 },
  { x: WORLD.w * 0.72, y: -96, t: 'ajouté : le self, et le rang deux par deux', r: 0.025 },
  { x: WORLD.w + 175, y: WORLD.h * 0.3, t: 'ici, plus tard :', r: 0.06 },
  { x: WORLD.w + 190, y: WORLD.h * 0.3 + 46, t: 'le goûter ? → et la classe verte !', r: 0.04 },
  { x: -185, y: WORLD.h * 0.45, t: 'on goûte', r: -0.07 },
  { x: -175, y: WORLD.h * 0.45 + 44, t: 'à tout,', r: -0.05 },
  { x: -160, y: WORLD.h * 0.45 + 88, t: 'même aux épinards', r: -0.04 },
  { x: WORLD.w * 0.28, y: WORLD.h + 140, t: 'on ne joue pas avec la nourriture (sauf ici)', r: 0.03 },
  { x: WORLD.w * 0.7, y: WORLD.h + 150, t: 'quarante-deuxième passage !', r: -0.03 },
  { x: WORLD.w + 165, y: WORLD.h * 0.78, t: 'rab de frites ?', r: 0.08 },
  { x: -170, y: WORLD.h * 0.15, t: 'service de midi', r: 0.05 },
  { x: WORLD.w * 0.3, y: -96, t: 'un seizième cahier', r: -0.02 }
];
const DICTEES_CANT = ['PAIN', 'SOUPE', 'PLATEAU', 'CARAFE', 'YAOURT', 'COMPOTE', 'FOURCHETTE', 'SERVIETTE', 'CUILLÈRE', 'COQUILLETTES'];
const CANT_TYPES = new Set(['cosse', 'puree', 'yaourt']);
Object.assign(ETYPES, {
  cosse: { r: 18, hp: 10, speed: 52, dmg: 1, xp: 3, agil: 1.6 },
  puree: { r: 22, hp: 16, speed: 38, dmg: 1, xp: 4, agil: 1.2 },
  yaourt: { r: 16, hp: 9, speed: 68, dmg: 1, xp: 3, agil: 2.2 },
  marmite: { r: 100, hp: 1950, speed: 40, dmg: 2, xp: 300, agil: 1.2, boss: true }
});
const enCant = () => CH().paper === 'cantine';

CHAPTERS.push({
  num: 'XXII', name: 'La cantine', done: 'La cantine : tout est mangé !', paper: 'cantine', notes: NOTES_CANT, dictees: DICTEES_CANT,
  intro: 'Chapitre XXII : la cantine. Midi sonne : à table ! Et on ne joue pas avec la nourriture…', boss: 'marmite', bossName: 'La Grande Marmite',
  bossIntro: 'Ding, ding ! La Grande Marmite sort de la cuisine… et ça déborde !', bossBack: 'La Grande Marmite revient : il reste de la soupe.', bossSound: 'boss22',
  scale: 84, rateOff: 285, rateCap: 23, waveCap: 'Tout le service arrive d’un coup !',
  meet: {
    cosse: 'Nouveau : la cosse de petits pois. Elle s’ouvre… et ses petits pois rebondissent partout !',
    puree: 'Nouveau : la purée. Elle lance sa sauce en cloche : sors du rond avant le « plouf » !',
    yaourt: 'Nouveau : le pot de yaourt. Son opercule part… et revient comme un boomerang !'
  },
  pick(t, r) {
    if (t > 8 && r < 0.12 && countType('cosse') < 6) return 'cosse';
    if (t > 26 && r < 0.22 && countType('yaourt') < 7) return 'yaourt';
    if (t > 60 && r < 0.28 && countType('puree') < 4) return 'puree';
    if (t > 15 && r < 0.5) return 'biffure';
    return 'gribouillis';
  },
  wave(t, i) { return i % 4 === 0 ? 'cosse' : i % 4 === 2 && t > 60 ? 'yaourt' : 'gribouillis'; }
});
VOISIN_SAYS.cantine = ['Tu me donnes ton yaourt ?', 'Il y a des frites aujourd’hui !', 'On se met à côté, au rang ?', 'J’ai de la purée sur la manche.'];

/* ----- la page : toile cirée à carreaux, ardoise du menu, tables, horloge de midi ----- */
const ARDOISE_CANT = { x: 620, y: 520 }, HORLOGE_CANT = { x: 2330, y: 430 };
const TABLES_CANT = [{ x: 1420, y: 560, w: 760 }, { x: 900, y: 1560, w: 820 }, { x: 2200, y: 1450, w: 700 }];
const CANT_INK = '#8a2c2c';
function drawCantine(v) {
  const x0 = Math.max(0, v.x0), x1 = Math.min(WORLD.w, v.x1), y0 = Math.max(0, v.y0), y1 = Math.min(WORLD.h, v.y1);
  if (x1 <= x0 || y1 <= y0) return;
  // la toile cirée : des bandes rouges croisées (les croisements, plus foncés, font les carreaux vichy)
  ctx.fillStyle = 'rgba(214,72,72,0.05)';
  const B = SQ;
  for (let x = Math.floor(x0 / (2 * B)) * 2 * B; x < x1; x += 2 * B) ctx.fillRect(Math.max(x0, x), y0, Math.min(B, x1 - x), y1 - y0);
  for (let y = Math.floor(y0 / (2 * B)) * 2 * B; y < y1; y += 2 * B) ctx.fillRect(x0, Math.max(y0, y), x1 - x0, Math.min(B, y1 - y));
  ctx.strokeStyle = C.margin; ctx.globalAlpha = 0.55; ctx.lineWidth = 2.2 / ZOOM;
  ctx.beginPath(); ctx.moveTo(MARGIN_X, y0); ctx.lineTo(MARGIN_X, y1); ctx.stroke(); ctx.globalAlpha = 1;
  if (v.y0 < 300) txt('La cantine', WORLD.w / 2, 170, 70, { font: FONT_CURSIVE, weight: 400, color: CANT_INK, alpha: 0.45 });
  const near = (x, y, m) => x + m > v.x0 && x - m < v.x1 && y + m > v.y0 && y - m < v.y1;
  TABLES_CANT.forEach((t, i) => { if (near(t.x, t.y, t.w / 2 + 80)) drawTableCant(t, i); });
  if (near(ARDOISE_CANT.x, ARDOISE_CANT.y, 260)) drawArdoiseMenu(ARDOISE_CANT.x, ARDOISE_CANT.y);
  if (near(HORLOGE_CANT.x, HORLOGE_CANT.y, 160)) drawHorlogeMidi(HORLOGE_CANT.x, HORLOGE_CANT.y);
}
function drawTableCant(t, k) {   // une longue table, ses deux bancs, et les couverts déjà mis
  ctx.save(); ctx.translate(t.x, t.y); ctx.globalAlpha = 0.3; ctx.lineJoin = 'round';
  const w2 = t.w / 2;
  ctx.fillStyle = C.wood; ctx.strokeStyle = '#7a4e26'; ctx.lineWidth = 4;
  for (const s of [-1, 1]) { ctx.fillRect(-w2 + 30, s * 120 - 14, t.w - 60, 28); ctx.strokeRect(-w2 + 30, s * 120 - 14, t.w - 60, 28); }   // les bancs
  ctx.fillStyle = '#e9d6b0'; ctx.fillRect(-w2, -70, t.w, 140); ctx.strokeRect(-w2, -70, t.w, 140);   // la table
  const n = Math.floor(t.w / 150);
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
    const x = -w2 + 75 + i * 150, y = s * 36;
    ctx.fillStyle = '#fffdf4'; ctx.strokeStyle = C.pencil; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, 24, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, 15, 0, TAU); ctx.stroke();
    ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x - 34, y - 16); ctx.lineTo(x - 34, y + 16); ctx.moveTo(x + 34, y - 16); ctx.lineTo(x + 34, y + 16); ctx.stroke();
    if ((i + k) % 3 === 0) { ctx.fillStyle = 'rgba(170,210,240,0.8)'; ctx.fillRect(x + 44, y - 12, 14, 22); ctx.strokeRect(x + 44, y - 12, 14, 22); }   // un verre
  }
  ctx.fillStyle = 'rgba(170,210,240,0.7)'; ctx.strokeStyle = C.pencil; ctx.lineWidth = 2.5;   // la carafe, au milieu
  ctx.beginPath(); ctx.moveTo(-14, -30); ctx.lineTo(-22, 22); ctx.lineTo(22, 22); ctx.lineTo(14, -30); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  if (k === 0) txt('On goûte à tout !', t.x, t.y - 160, 30, { color: CANT_INK, alpha: 0.5, rot: -0.03 });
  if (k === 1) txt('table des CE2', t.x - t.w / 2 + 70, t.y + 170, 24, { color: C.pencil, alpha: 0.55, rot: 0.04 });
}
function cantMenu() {   // le menu du jour : celui du self s'il est là, sinon celui de la semaine
  const S = G.self;
  return S ? S.menu.map(d => d.name) : ['Carottes râpées', 'Coquillettes', 'Compote'];
}
function drawArdoiseMenu(x, y) {   // l'ardoise du menu, écrite à la craie
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = 0.85; ctx.lineJoin = 'round';
  ctx.fillStyle = '#8a5a30'; ctx.beginPath(); roundRect(-200, -170, 400, 330, 14); ctx.fill();
  ctx.fillStyle = '#2f3b36'; ctx.fillRect(-182, -152, 364, 294);
  ctx.strokeStyle = '#6a4224'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-160, 160); ctx.lineTo(-190, 250); ctx.moveTo(160, 160); ctx.lineTo(190, 250); ctx.stroke();
  ctx.restore();
  txt('Menu du jour', x, y - 112, 40, { font: FONT_CURSIVE, weight: 400, color: '#fffdf4', alpha: 0.9 });
  const m = cantMenu(), lab = ['entrée', 'plat', 'dessert'];
  m.forEach((n, i) => {
    txt(lab[i] + ' :', x - 160, y - 46 + i * 64, 22, { align: 'left', color: '#d8e6d0', alpha: 0.7 });
    txt(n, x + 20, y - 22 + i * 64, 30, { color: '#fffdf4', alpha: 0.92 });
  });
  ctx.save(); ctx.strokeStyle = 'rgba(255,253,244,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 120, y - 84); ctx.lineTo(x + 120, y - 84); ctx.stroke(); ctx.restore();
}
function drawHorlogeMidi(x, y) {   // l'horloge de la cantine : midi pile, pour toujours
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = 0.5;
  ctx.fillStyle = '#fffdf4'; ctx.strokeStyle = C.graphite; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 86, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 3; ctx.beginPath();
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ctx.moveTo(Math.cos(a) * 66, Math.sin(a) * 66); ctx.lineTo(Math.cos(a) * 76, Math.sin(a) * 76); }
  ctx.stroke();
  ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -46); ctx.moveTo(0, 0); ctx.lineTo(0, -64); ctx.stroke();
  const s = (G.time * 0.5) % 1 * TAU - Math.PI / 2;
  ctx.strokeStyle = C.red; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(s) * 70, Math.sin(s) * 70); ctx.stroke();
  ctx.restore();
  txt('midi : à table !', x, y + 122, 26, { color: C.pencil, alpha: 0.6 });
}

/* ----- les ratures de la cantine ----- */
const COSSE = { range: 440, warn: 0.7, n: 3, nLate: 4, fan: 0.8, speed: 210, life: 2.8, bounce: 1, cd: [3.8, 5.2] };
const PUREE = { range: 620, warn: 0.6, dur: 1.1, R: 66, sauce: 5, sauceR: 70, slowP: 0.55, cd: [3.6, 5] };
const OPERC = { range: 430, warn: 0.5, speed: 620, out: 0.6, back: 560, R: 15, life: 3.2, cd: [2.8, 3.8] };
const POIS_COL = '#7cbf4a';
function stepCantEnemy(e, dt, dx, dy, d, slow, hid) {
  MV.agil = e.agil; MV.x = dx / d * e.speed * slow; MV.y = dy / d * e.speed * slow;
  e.pt -= dt;
  if (e.type === 'cosse') {   // elle se dandine, s'ouvre… et crache ses petits pois en éventail
    const w = Math.sin(G.t * 2.6 + e.id) * 0.6;
    MV.x += -dy / d * e.speed * w; MV.y += dx / d * e.speed * w; e.rot = Math.atan2(dy, dx);
    if (e.phase === 'ouvre') {
      MV.x *= 0.1; MV.y *= 0.1;
      if (e.pt <= 0) {
        const n = G.t > 120 ? COSSE.nLate : COSSE.n, a0 = Math.atan2(dy, dx);
        for (let i = 0; i < n; i++) {
          const a = a0 + (i - (n - 1) / 2) * COSSE.fan / (n - 1);
          G.ebul.push({ x: e.x + Math.cos(a) * 20, y: e.y + Math.sin(a) * 20, vx: Math.cos(a) * COSSE.speed, vy: Math.sin(a) * COSSE.speed, life: COSSE.life, pois: true, bounce: COSSE.bounce });
        }
        AU.play('cossePop', e.id); e.phase = 'walk'; e.pt = rnd(COSSE.cd[0], COSSE.cd[1]);
      }
    } else if (e.pt <= 0) { if (d < COSSE.range && !hid) { e.phase = 'ouvre'; e.pt = COSSE.warn; } else e.pt = 0.5; }
  } else if (e.type === 'puree') {   // elle se gonfle… et lance sa sauce en cloche, là où tu es
    MV.x *= 0.9; MV.y *= 0.9;
    if (e.phase === 'gonfle') {
      MV.x = 0; MV.y = 0;
      if (e.pt <= 0) {
        const n = G.t > 140 ? 3 : 1, p = G.p;
        for (let i = 0; i < n; i++) {
          const a = rnd(TAU), r = i ? rnd(110, 170) : 0;
          lancePlatee(e.x, e.y - 20, clamp(p.x + p.vx * 0.3 + Math.cos(a) * r, 40, WORLD.w - 40), clamp(p.y + p.vy * 0.3 + Math.sin(a) * r, 40, WORLD.h - 40), PUREE.R, PUREE.dur);
        }
        e.phase = 'walk'; e.pt = rnd(PUREE.cd[0], PUREE.cd[1]);
      }
    } else if (e.pt <= 0) { if (d < PUREE.range && !hid) { e.phase = 'gonfle'; e.pt = PUREE.warn; } else e.pt = 0.5; }
  } else {   // le pot de yaourt sautille, soulève son opercule… et le lance
    e.hop = (e.hop || 0) + dt * 5;
    if (e.phase === 'vise') {
      MV.x *= 0.15; MV.y *= 0.15;
      if (e.pt <= 0) { lanceOpercule(e, Math.atan2(dy, dx), false); e.phase = 'walk'; e.pt = rnd(OPERC.cd[0], OPERC.cd[1]); }
    } else if (e.pt <= 0) { if (d < OPERC.range && !hid && !e.lidOut) { e.phase = 'vise'; e.pt = OPERC.warn; } else e.pt = 0.4; }
  }
}
// la sauce lancée en cloche : un rond annoncé au sol, puis « plouf » (et une flaque qui colle aux pattes)
function lancePlatee(x0, y0, x, y, R, dur, soupe) {
  G.platees.push({ x0, y0, x, y, R, dur, t: 0, soupe: !!soupe });
  AU.play('pureeLob');
}
function lanceOpercule(e, a, big) {
  e.lidOut = true;
  G.opercs.push({ x: e.x, y: e.y - (big ? 120 : 10), vx: Math.cos(a), vy: Math.sin(a), t: 0, owner: e, big, R: big ? 58 : OPERC.R, spin: 0, hitCd: 0, back: false, hx: e.x, hy: e.y });
  AU.play('operc');
}
function cantDeath(e) {
  const col = e.type === 'cosse' ? POIS_COL : e.type === 'puree' ? '#f3e2a0' : '#fffdf4';
  for (let i = 0; i < 10; i++) { const a = rnd(TAU), s = rnd(60, 200); G.parts.push({ x: e.x, y: e.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, life: 0.6, max: 0.6, size: rnd(2, 5), color: col, drag: 3 }); }
  if (e.type === 'cosse') addText(e.x, e.y - 24, 'pof !', POIS_COL, 20);
  else if (e.type === 'yaourt') addText(e.x, e.y - 24, 'miam !', CANT_INK, 20);
}
// la flaque de sauce colle aux pattes
function cantSlow(p) {
  if (!G.sauces || !G.sauces.length) return 1;
  for (const s of G.sauces) if ((p.x - s.x) ** 2 + (p.y - s.y) ** 2 < s.r * s.r) {
    if (!G.sauceSeen) { G.sauceSeen = true; caption('De la sauce partout ! Elle colle aux pattes : contourne les flaques.', 3.2, 'pink'); }
    return PUREE.slowP;
  }
  return 1;
}

/* ----- la Grande Marmite ----- */
const MARMITE = { side: 440, ring: 6, ringR: 200, soupR: 72, soupDur: 1.15, spin: 2.4, spinSpeed: 200, pois: 9 };
function stepMarmite(e, dt, dx, dy, d, slow) {
  const enraged = e.hp < e.maxHp / 2, p = G.p;
  const ax = p.x + (e.x >= p.x ? 1 : -1) * MARMITE.side, ay = p.y - 30, adx = ax - e.x, ady = ay - e.y, ad = Math.hypot(adx, ady) || 1;
  const sp = e.speed * slow * Math.min(5, ad / 90);
  MV.agil = e.agil; MV.x = adx / ad * sp; MV.y = ady / ad * sp;
  if (d < 260) { MV.x -= dx / d * e.speed; MV.y -= dy / d * e.speed; }
  e.wave = (e.wave || 0) + dt; e.h = 8 + Math.sin(e.wave * 1.5) * 8;
  e.stir = (e.stir || 0) + dt * (e.phase === 'bout' ? 5 : 1.2);
  e.call = Math.max(0, (e.call || 0) - dt); e.louche = Math.max(0, (e.louche || 0) - dt * 1.2);
  if (e.phase === 'bout') {   // « ça bout ! » : des bulles en spirale
    MV.x *= 0.2; MV.y *= 0.2; e.pt -= dt; e.spinA = (e.spinA || 0) + dt * MARMITE.spin; e.flip = (e.flip || 0) - dt;
    if (e.flip <= 0) {
      e.flip = 0.13; const n = enraged ? 3 : 2;
      for (let i = 0; i < n; i++) { const a = e.spinA + i / n * TAU; G.ebul.push({ x: e.x + Math.cos(a) * 70, y: e.y - 90 - (e.h || 0) + Math.sin(a) * 40, vx: Math.cos(a) * MARMITE.spinSpeed, vy: Math.sin(a) * MARMITE.spinSpeed, life: 4, bulle: true, sz: rnd(9, 15) }); }
      AU.play('bulle');
    }
    if (e.pt <= 0) { e.phase = 'walk'; e.atk = enraged ? 1.4 : 2; }
    return;
  }
  e.atk -= dt; if (e.atk > 0) return;
  e.atkN++;
  const m = e.atkN % 3;
  if (m === 1) {   // « À la soupe ! » : la louche lance la soupe en couronne autour de toi
    const n = MARMITE.ring + (enraged ? 2 : 0), tx = p.x + p.vx * 0.4, ty = p.y + p.vy * 0.4;
    lancePlatee(e.x, e.y - 140, clamp(tx, 40, WORLD.w - 40), clamp(ty, 40, WORLD.h - 40), MARMITE.soupR, MARMITE.soupDur, true);
    for (let i = 0; i < n; i++) { const a = i / n * TAU + e.atkN; lancePlatee(e.x, e.y - 140, clamp(tx + Math.cos(a) * MARMITE.ringR, 40, WORLD.w - 40), clamp(ty + Math.sin(a) * MARMITE.ringR, 40, WORLD.h - 40), MARMITE.soupR, MARMITE.soupDur + 0.05 * i, true); }
    e.louche = 1; e.atk = enraged ? 2.2 : 2.8; e.phase = 'walk';
    addText(e.x, e.y - 210, 'À la soupe !', CANT_INK, 36);
    AU.play('louche');
  } else if (m === 2) {   // le couvercle part en boomerang (et, en colère, « À table ! » : des cosses arrivent)
    if (!e.lidOut) lanceOpercule(e, Math.atan2(dy, dx), true);
    if (enraged && countType('cosse') < 10) {
      e.call = 1.4; G.atables = (G.atables || 0) + 1;
      for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + e.atkN, c = spawnEnemy('cosse', clamp(e.x + Math.cos(a) * 160, 40, WORLD.w - 40), clamp(e.y + Math.sin(a) * 160, 40, WORLD.h - 40)); c.pt = 1 + i * 0.4; }
      addText(e.x, e.y - 220, 'À table !', C.red, 38); AU.play('cloche');
    }
    e.atk = enraged ? 2.4 : 3; e.phase = 'walk';
  } else { e.phase = 'bout'; e.pt = enraged ? 3 : 2.4; e.flip = 0.2; addText(e.x, e.y - 210, 'Ça bout !', CANT_INK, 34); }
}
function stepCantFx(dt) {
  if (!G.platees) return;
  const p = G.p;
  for (const b of G.ebul) {   // les petits pois rebondissent sur les bords de la page
    if (!b.pois) continue;
    if ((b.x < 16 && b.vx < 0) || (b.x > WORLD.w - 16 && b.vx > 0)) { b.vx = -b.vx; b.bounce--; AU.play('poisRebond'); }
    if ((b.y < 16 && b.vy < 0) || (b.y > WORLD.h - 16 && b.vy > 0)) { b.vy = -b.vy; b.bounce--; AU.play('poisRebond'); }
    if (b.bounce < 0) b.life = 0;
  }
  for (const L of G.platees) {
    L.t += dt;
    if (L.t >= L.dur && !L.done) {
      L.done = true; AU.play('plouf2');
      splat(L.x, L.y, L.R * 0.5, L.soupe ? '#d08a3a' : '#c99a5a', 0.1, 6);
      G.sauces.push({ x: L.x, y: L.y, r: L.R * 0.85, t: 0, soupe: L.soupe });
      if ((p.x - L.x) ** 2 + (p.y - L.y) ** 2 < (L.R + p.r * 0.5) ** 2 && p.dashT <= 0 && G.state === 'play') hurtPlayer(1, L.x, L.y);
      for (let i = 0; i < 8; i++) { const a = rnd(TAU), s = rnd(80, 220); G.parts.push({ x: L.x, y: L.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.5, max: 0.5, size: rnd(3, 6), color: L.soupe ? '#e0a050' : '#f3e2a0', drag: 4 }); }
    }
  }
  G.platees = G.platees.filter(L => L.t < L.dur + 0.05);
  for (const s of G.sauces) s.t += dt;
  G.sauces = G.sauces.filter(s => s.t < PUREE.sauce);
  if (!G.sauceSeen && G.platees.length && !G.lobSeen) { G.lobSeen = true; caption('La sauce arrive en cloche : sors du rond avant le « plouf » !', 3.2, 'pink'); }
  for (const o of G.opercs) {   // les opercules : ils partent, ralentissent… et reviennent au pot
    o.t += dt; o.spin += dt * 14; o.hitCd -= dt;
    const own = o.owner && !o.owner.dead ? o.owner : null;
    if (own) { o.hx = own.x; o.hy = own.y - (o.big ? 120 + (own.h || 0) : 10); }
    if (!o.back) {
      const sp = (o.big ? 1.1 : 1) * OPERC.speed * Math.max(0.15, 1 - o.t / OPERC.out);
      o.x += o.vx * sp * dt; o.y += o.vy * sp * dt;
      if (o.t >= OPERC.out) o.back = true;
    } else {
      const dx = o.hx - o.x, dy = o.hy - o.y, dd = Math.hypot(dx, dy) || 1, sp = Math.min(OPERC.back * (o.big ? 1.1 : 1), (o.t - OPERC.out) * 1400);
      o.x += dx / dd * sp * dt; o.y += dy / dd * sp * dt;
      if (dd < 30) o.life = 0;
    }
    if (o.t > OPERC.life + (o.big ? 1 : 0)) o.life = 0;
    if (o.hitCd <= 0 && (p.x - o.x) ** 2 + (p.y - o.y) ** 2 < (o.R + p.r) ** 2) { o.hitCd = 0.7; hurtPlayer(1, o.x, o.y); }
    if (o.life === 0 && o.owner) o.owner.lidOut = false;
  }
  G.opercs = G.opercs.filter(o => o.life !== 0);
}
function cantDanger(x, y) {
  let s = 0;
  for (const L of G.platees) { const R = L.R + 40; if ((x - L.x) ** 2 + (y - L.y) ** 2 < R * R) s += 3; }
  for (const o of G.opercs) { const R = o.R + 60; if ((x - o.x) ** 2 + (y - o.y) ** 2 < R * R) s += 2; }
  for (const sc of G.sauces) if ((x - sc.x) ** 2 + (y - sc.y) ** 2 < sc.r * sc.r) s += 0.8;
  return s;
}

/* ----- dessin ----- */
function drawCosseForme(open, fl, fr) {   // une cosse verte, ses petits pois qui se montrent quand elle s'ouvre
  ctx.fillStyle = fl ? '#e06a6c' : '#5e9a34'; ctx.strokeStyle = '#2f5a1e'; ctx.lineWidth = 2.2;
  for (const s of [-1, 1]) {   // les deux valves
    ctx.save(); ctx.rotate(s * open * 0.45);
    ctx.beginPath(); ctx.moveTo(-26, 0); ctx.quadraticCurveTo(0, s * (14 + (fr - 1) * 0.6), 26, 0); ctx.quadraticCurveTo(0, s * 4, -26, 0); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = POIS_COL; ctx.strokeStyle = '#3f7a22'; ctx.lineWidth = 1.2;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(-15 + i * 10, 0, 4.5 + open * 1.5, 0, TAU); ctx.fill(); ctx.stroke(); }
  ctx.strokeStyle = '#2f5a1e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-26, 0); ctx.quadraticCurveTo(-34, -4, -36, -12); ctx.stroke();   // la queue
}
function drawPureeForme(e, puff, fl, fr) {   // un tas de purée, sa noisette de beurre, et ses yeux
  const s = 1 + puff * 0.25;
  ctx.save(); ctx.scale(s, 1 / Math.sqrt(s));
  ctx.fillStyle = fl ? '#ff9aa0' : '#f3e2a0'; ctx.strokeStyle = '#b8a060'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(-26, 12);
  for (let i = 0; i <= 6; i++) { const a = Math.PI + i / 6 * Math.PI; ctx.quadraticCurveTo(Math.cos(a - 0.26) * 30, Math.sin(a - 0.26) * 26 - 2 + (i % 2 ? fr - 1 : 0), Math.cos(a) * 26, Math.sin(a) * 22 + 4); }
  ctx.lineTo(26, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#c47a2a'; ctx.beginPath(); ctx.ellipse(0, -14, 9, 5, 0, 0, TAU); ctx.fill();   // le puits de sauce
  ctx.fillStyle = '#f6d64a'; ctx.fillRect(-4, -20, 8, 6);   // la noisette de beurre
  ctx.restore();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(-8, 0, 4, 0, TAU); ctx.arc(8, 0, 4, 0, TAU); ctx.fill();
  ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(-8, 1, 2, 0, TAU); ctx.arc(8, 1, 2, 0, TAU); ctx.fill();
}
function drawYaourtForme(lid, lift, fl) {   // un pot de yaourt, son opercule (s'il ne l'a pas lancé)
  ctx.fillStyle = fl ? '#ff9aa0' : '#fffdf4'; ctx.strokeStyle = C.pencil; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-15, -14); ctx.lineTo(-11, 18); ctx.lineTo(11, 18); ctx.lineTo(15, -14); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#7ab0e0'; ctx.fillRect(-13, -2, 26, 8);   // l'étiquette
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(-6, 10, 3, 0, TAU); ctx.arc(6, 10, 3, 0, TAU); ctx.fill();
  ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(-6, 11, 1.5, 0, TAU); ctx.arc(6, 11, 1.5, 0, TAU); ctx.fill();
  if (lid) { ctx.save(); ctx.translate(-15, -14); ctx.rotate(-lift * 0.9); ctx.fillStyle = '#c0c6d0'; ctx.strokeStyle = '#7a808c'; ctx.beginPath(); ctx.ellipse(15, -1, 17, 4, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore(); }
  else { ctx.fillStyle = '#fbf6e8'; ctx.beginPath(); ctx.ellipse(0, -14, 14, 3.5, 0, 0, TAU); ctx.fill(); }
}
function drawCantEnemy(e, fr, fl) {
  if (e.type === 'cosse') {
    const open = e.phase === 'ouvre' ? 1 - Math.max(0, e.pt) / COSSE.warn : 0;
    if (open > 0) ctx.translate(vrnd(-1.2, 1.2), vrnd(-1.2, 1.2));
    ctx.rotate(e.rot || 0);
    drawCosseForme(open, fl, fr);
  } else if (e.type === 'puree') {
    const puff = e.phase === 'gonfle' ? 1 - Math.max(0, e.pt) / PUREE.warn : 0;
    drawPureeForme(e, puff, fl, fr);
  } else {
    const lift = e.phase === 'vise' ? 1 - Math.max(0, e.pt) / OPERC.warn : 0;
    ctx.translate(0, -Math.abs(Math.sin(e.hop || 0)) * 8);
    drawYaourtForme(!e.lidOut, lift, fl);
  }
}
// la Grande Marmite : une grosse marmite d'aluminium, ses deux anses, son couvercle, la soupe qui bout et la louche
function drawMarmite(e, fr, fl) {
  const h = e.h || 0, enraged = e.hp < e.maxHp / 2, W2 = 118, H2 = 92;
  ctx.fillStyle = 'rgba(46,46,51,0.14)'; ctx.beginPath(); ctx.ellipse(0, 120, 140, 22, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.translate(0, -h); ctx.rotate(Math.sin((e.wave || 0) * 1.1) * 0.03); ctx.lineJoin = 'round';
  // la louche, plantée dans la soupe
  const la = -0.5 + Math.sin(e.stir || 0) * 0.25 - (e.louche || 0) * 0.8;
  ctx.save(); ctx.translate(30, -H2); ctx.rotate(la); ctx.strokeStyle = '#8e96a8'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(0, -150); ctx.stroke(); ctx.fillStyle = '#b8bfcc'; ctx.beginPath(); ctx.arc(0, -150, 12, 0, TAU); ctx.fill(); ctx.restore();
  // le corps
  ctx.fillStyle = fl ? '#e88a8a' : '#b8bfcc'; ctx.strokeStyle = '#4a5060'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-W2, -H2); ctx.lineTo(-W2 + 8, H2 - 10); ctx.quadraticCurveTo(0, H2 + 18, W2 - 8, H2 - 10); ctx.lineTo(W2, -H2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-W2 + 22, -H2 + 14, 16, H2 * 1.6);   // le reflet
  for (const s of [-1, 1]) { ctx.strokeStyle = '#4a5060'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(s * (W2 + 14), -H2 + 34, 20, s > 0 ? -1.4 : 1.74, s > 0 ? 1.4 : 4.54); ctx.stroke(); }   // les anses
  // la soupe, qui bout
  ctx.fillStyle = '#e0a050'; ctx.strokeStyle = '#4a5060'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, -H2, W2, 22, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f2c070';
  for (let i = 0; i < 5; i++) { const k = ((e.stir || 0) * 0.6 + i * 0.37) % 1; ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.arc(-70 + i * 35, -H2 - k * 14, 6 + k * 8, 0, TAU); ctx.fill(); }
  ctx.globalAlpha = 1;
  if (!e.lidOut) {   // le couvercle, posé de travers
    ctx.save(); ctx.translate(-20, -H2 - 16); ctx.rotate(-0.12 + Math.sin((e.wave || 0) * 6) * 0.04 * (e.phase === 'bout' ? 3 : 1));
    ctx.fillStyle = '#c6ccd8'; ctx.strokeStyle = '#4a5060'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, 0, 84, 16, 0, Math.PI, TAU); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#4a5060'; ctx.fillRect(-10, -26, 20, 10); ctx.restore();
  }
  // la vapeur
  ctx.strokeStyle = 'rgba(160,160,170,0.5)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const k = ((e.wave || 0) * 0.5 + i / 3) % 1; ctx.globalAlpha = 0.6 * (1 - k); ctx.beginPath(); ctx.moveTo(-50 + i * 50, -H2 - 30 - k * 90); ctx.quadraticCurveTo(-40 + i * 50, -H2 - 50 - k * 90, -50 + i * 50, -H2 - 70 - k * 90); ctx.stroke(); }
  ctx.globalAlpha = 1;
  // les yeux et la bouche
  const lk = Math.atan2(G.p.y - e.y, G.p.x - e.x);
  for (const s of [-1, 1]) {
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = C.graphite; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(s * 36, -12, 20, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(s * 36 + Math.cos(lk) * 8, -12 + Math.sin(lk) * 8, 8, 0, TAU); ctx.fill();
    if (enraged) { ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(s * 60, -44); ctx.lineTo(s * 14, -32); ctx.stroke(); }
  }
  ctx.strokeStyle = C.graphite; ctx.lineWidth = 3.5; ctx.beginPath();
  if (e.call > 0 || e.louche > 0) ctx.ellipse(0, 40, 22, 16, 0, 0, TAU);
  else if (enraged) ctx.arc(0, 62, 20, Math.PI + 0.5, TAU - 0.5);
  else ctx.arc(0, 30, 20, 0.5, Math.PI - 0.5);
  ctx.stroke();
  txt('CUISINE', 0, 74, 20, { color: '#4a5060', weight: 700, alpha: 0.7 });
  ctx.restore();
}
function drawCantUnder() {   // sous les ratures : les flaques de sauce, et les ronds où la sauce va tomber
  if (!G.sauces) return;
  ctx.save();
  for (const s of G.sauces) {
    const a = clamp((PUREE.sauce - s.t) / 1.2, 0, 1) * clamp(s.t / 0.15, 0, 1);
    ctx.globalAlpha = 0.5 * a; ctx.fillStyle = s.soupe ? '#e0a050' : '#d9b46a';
    ctx.beginPath(); ctx.ellipse(s.x, s.y, s.r, s.r * 0.8, 0, 0, TAU); ctx.fill();
    ctx.globalAlpha = 0.35 * a; ctx.fillStyle = '#fff3d0'; ctx.beginPath(); ctx.ellipse(s.x - s.r * 0.3, s.y - s.r * 0.25, s.r * 0.25, s.r * 0.12, -0.4, 0, TAU); ctx.fill();
  }
  for (const L of G.platees) {
    const k = clamp(L.t / L.dur, 0, 1);
    ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(200,66,74,' + (0.05 + 0.1 * k).toFixed(3) + ')';
    ctx.beginPath(); ctx.arc(L.x, L.y, L.R, 0, TAU); ctx.fill();
    ctx.strokeStyle = C.red; ctx.globalAlpha = 0.3 + 0.3 * Math.sin(G.time * 22); ctx.setLineDash([8, 8]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(L.x, L.y, L.R, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.arc(L.x, L.y, L.R * (1 - k), 0, TAU); ctx.stroke();
  }
  ctx.restore();
}
function drawCantFx() {
  for (const b of G.ebul) {
    if (b.pois) {   // un petit pois qui roule
      ctx.fillStyle = POIS_COL; ctx.strokeStyle = '#3f7a22'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(b.x, b.y, 7, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.arc(b.x - 2, b.y - 2, 2, 0, TAU); ctx.fill();
    } else if (b.bulle) {   // une bulle de soupe
      ctx.fillStyle = 'rgba(240,180,90,0.55)'; ctx.strokeStyle = '#c47a2a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(b.x, b.y, b.sz, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.arc(b.x - b.sz * 0.35, b.y - b.sz * 0.35, b.sz * 0.25, 0, TAU); ctx.fill();
    }
  }
  if (!G.platees) return;
  for (const L of G.platees) {   // la sauce en vol, en cloche
    const k = clamp(L.t / L.dur, 0, 1), x = lerp(L.x0, L.x, k), y = lerp(L.y0, L.y, k) - Math.sin(k * Math.PI) * 260, r = L.soupe ? 22 : 16;
    ctx.fillStyle = L.soupe ? '#e0a050' : '#f3e2a0'; ctx.strokeStyle = L.soupe ? '#a0602a' : '#b8a060'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke();
  }
  for (const o of G.opercs) {   // l'opercule (ou le couvercle) qui tourne
    ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.spin);
    ctx.fillStyle = o.big ? '#c6ccd8' : '#c0c6d0'; ctx.strokeStyle = '#4a5060'; ctx.lineWidth = o.big ? 4 : 2;
    ctx.beginPath(); ctx.arc(0, 0, o.R, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(74,80,96,0.5)'; ctx.lineWidth = o.big ? 3 : 1.5; ctx.beginPath(); ctx.arc(0, 0, o.R * 0.65, 0, TAU); ctx.stroke();
    if (o.big) { ctx.fillStyle = '#4a5060'; ctx.fillRect(-10, -5, 20, 10); }
    else { ctx.fillStyle = '#7ab0e0'; ctx.fillRect(-6, -3, 12, 6); }
    ctx.restore();
  }
}
