'use strict';
// Chapitre XXIII (itération 44) : la classe verte, promise par la marge de la cantine (« le goûter ? la classe verte ? »).
// Le car a déposé la classe à la ferme pédagogique : un pré à petites fleurs, la grange rouge, la mare, les bottes de foin.
// Des poules qui pondent des œufs (ramasse-les avant qu'ils n'éclosent), des jars qui te courent après en cacardant,
// des épouvantails qui tournent en lançant leur paille, et la Grande Girouette, le coq de fer du toit, qui fait le vent.

const NOTES_FERME = [
  { x: WORLD.w / 2, y: -150, t: '— carnet n° 17 · chapitre XXIII : la classe verte —', r: -0.02 },
  { x: WORLD.w * 0.72, y: -96, t: 'ajouté : les moutons à rentrer', r: 0.025 },
  { x: WORLD.w + 175, y: WORLD.h * 0.3, t: 'ici, plus tard :', r: 0.06 },
  { x: WORLD.w + 190, y: WORLD.h * 0.3 + 46, t: 'la traite ? → et le potager !', r: 0.04 },
  { x: -185, y: WORLD.h * 0.45, t: 'bottes', r: -0.07 },
  { x: -175, y: WORLD.h * 0.45 + 44, t: 'en caoutchouc', r: -0.05 },
  { x: -160, y: WORLD.h * 0.45 + 88, t: 'obligatoires', r: -0.04 },
  { x: WORLD.w * 0.28, y: WORLD.h + 140, t: 'on ne court pas après les poules (sauf ici)', r: 0.03 },
  { x: WORLD.w * 0.7, y: WORLD.h + 150, t: 'quarante-quatrième passage !', r: -0.03 },
  { x: WORLD.w + 165, y: WORLD.h * 0.78, t: 'ça sent le foin', r: 0.08 },
  { x: -170, y: WORLD.h * 0.15, t: 'départ 8 h, car n° 3', r: 0.05 },
  { x: WORLD.w * 0.3, y: -96, t: 'un dix-septième cahier', r: -0.02 }
];
const DICTEES_FERME = ['PRÉ', 'FOIN', 'POULE', 'GRANGE', 'MOUTON', 'TRACTEUR', 'FERMIÈRE', 'POULAILLER', 'ÉPOUVANTAIL', 'BERGERIE'];
const FERME_TYPES = new Set(['poule', 'poussin', 'jars', 'epouvantail']);
Object.assign(ETYPES, {
  poule: { r: 18, hp: 11, speed: 58, dmg: 1, xp: 3, agil: 3 },
  poussin: { r: 10, hp: 3, speed: 116, dmg: 1, xp: 1, agil: 6 },
  jars: { r: 22, hp: 17, speed: 36, dmg: 1, xp: 4, agil: 2 },
  epouvantail: { r: 26, hp: 32, speed: 24, dmg: 1, xp: 6, agil: 1.2 },
  girouette: { r: 96, hp: 1950, speed: 46, dmg: 2, xp: 300, agil: 1.2, boss: true }
});
const enFerme = () => CH().paper === 'ferme';

CHAPTERS.push({
  num: 'XXIII', name: 'La classe verte', done: 'La classe verte : tout le monde remonte dans le car !', paper: 'ferme', notes: NOTES_FERME, dictees: DICTEES_FERME,
  intro: 'Chapitre XXIII : la classe verte. Tout le monde descend du car : bienvenue à la ferme !', boss: 'girouette', bossName: 'La Grande Girouette',
  bossIntro: 'Cocorico ! La Grande Girouette descend du toit de la grange… et elle fait le vent !', bossBack: 'La Grande Girouette tourne encore : le vent se lève.', bossSound: 'boss23',
  scale: 94, rateOff: 290, rateCap: 24, waveCap: 'Toute la basse-cour arrive d’un coup !',
  meet: {
    poule: 'Nouveau : la poule. Elle pond des œufs… ramasse-les avant qu’ils n’éclosent !',
    poussin: 'Piou ! Un poussin est sorti de l’œuf. Petit, mais il pique !',
    jars: 'Nouveau : le jars. Il broute… mais approche-toi, et il te court après en cacardant !',
    epouvantail: 'Nouveau : l’épouvantail. Il tourne sur son bâton en lançant sa paille !'
  },
  pick(t, r) {
    if (t > 8 && r < 0.12 && countType('poule') < 6) return 'poule';
    if (t > 26 && r < 0.2 && countType('jars') < 5) return 'jars';
    if (t > 60 && r < 0.25 && countType('epouvantail') < 3) return 'epouvantail';
    if (t > 15 && r < 0.5) return 'biffure';
    return 'gribouillis';
  },
  wave(t, i) { return i % 4 === 0 ? 'poule' : i % 4 === 2 && t > 60 ? 'jars' : 'gribouillis'; }
});
VOISIN_SAYS.ferme = ['Ça sent la vache !', 'J’ai marché dans une flaque…', 'Tu crois qu’on peut caresser les moutons ?', 'Le jars m’a couru après !'];

/* ----- la page : un pré fleuri, la grange, la mare, les bottes de foin, le champ labouré et le car ----- */
const GRANGE = { x: 560, y: 470 }, MARE = { x: 2260, y: 1530, rx: 250, ry: 140 }, CAR_F = { x: 640, y: 1680 }, PANNEAU_F = { x: 1180, y: 1090 };
const FOINS = [{ x: 1240, y: 400 }, { x: 1370, y: 450 }, { x: 2080, y: 360 }];
const CHAMP = { x0: 1560, y0: 760, x1: 2620, y1: 1170 };
const FERME_INK = '#3f6e2a';
const PRE = (() => {   // les touffes d'herbe et les pâquerettes, tirées une fois pour toutes (hasard à part, sans toucher au jeu)
  const r = mulberry32(2323), out = [];
  for (let i = 0; i < 260; i++) {
    const x = 60 + r() * (WORLD.w - 120), y = 60 + r() * (WORLD.h - 120);
    if (x > CHAMP.x0 - 30 && x < CHAMP.x1 + 30 && y > CHAMP.y0 - 30 && y < CHAMP.y1 + 30) continue;
    out.push({ x, y, k: r() < 0.3 ? 1 : 0, s: 0.7 + r() * 0.6, c: r() < 0.5 ? '#ffffff' : '#ffe27a' });
  }
  return out;
})();
function drawFerme(v) {
  const x0 = Math.max(0, v.x0), x1 = Math.min(WORLD.w, v.x1), y0 = Math.max(0, v.y0), y1 = Math.min(WORLD.h, v.y1);
  if (x1 <= x0 || y1 <= y0) return;
  ctx.fillStyle = 'rgba(130,190,90,0.13)'; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);   // le pré
  ctx.strokeStyle = C.margin; ctx.globalAlpha = 0.55; ctx.lineWidth = 2.2 / ZOOM;
  ctx.beginPath(); ctx.moveTo(MARGIN_X, y0); ctx.lineTo(MARGIN_X, y1); ctx.stroke(); ctx.globalAlpha = 1;
  if (v.y0 < 300) txt('La classe verte', WORLD.w / 2, 170, 70, { font: FONT_CURSIVE, weight: 400, color: FERME_INK, alpha: 0.45 });
  const near = (x, y, m) => x + m > v.x0 && x - m < v.x1 && y + m > v.y0 && y - m < v.y1;
  if (near((CHAMP.x0 + CHAMP.x1) / 2, (CHAMP.y0 + CHAMP.y1) / 2, 600)) drawChamp(v);
  if (ZOOM > 0.32) {
    ctx.save(); ctx.lineCap = 'round';
    for (const h of PRE) {
      if (!near(h.x, h.y, 20)) continue;
      if (h.k) { ctx.fillStyle = h.c; ctx.globalAlpha = 0.75; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; ctx.beginPath(); ctx.ellipse(h.x + Math.cos(a) * 5 * h.s, h.y + Math.sin(a) * 5 * h.s, 4 * h.s, 2.4 * h.s, a, 0, TAU); ctx.fill(); } ctx.fillStyle = '#f0b429'; ctx.beginPath(); ctx.arc(h.x, h.y, 2.6 * h.s, 0, TAU); ctx.fill(); }
      else { ctx.strokeStyle = '#5f9a3a'; ctx.globalAlpha = 0.4; ctx.lineWidth = 2; ctx.beginPath(); for (const dx of [-6, 0, 6]) { ctx.moveTo(h.x + dx * h.s, h.y); ctx.lineTo(h.x + dx * 1.6 * h.s, h.y - 12 * h.s); } ctx.stroke(); }
    }
    ctx.restore();
  }
  if (near(MARE.x, MARE.y, 320)) drawMare();
  FOINS.forEach((f, i) => { if (near(f.x, f.y, 90)) drawBotte(f.x, f.y, i); });
  if (near(GRANGE.x, GRANGE.y, 300)) drawGrange(GRANGE.x, GRANGE.y);
  if (near(CAR_F.x, CAR_F.y, 300)) drawCarScolaire(CAR_F.x, CAR_F.y);
  if (near(PANNEAU_F.x, PANNEAU_F.y, 200)) drawPanneauFerme(PANNEAU_F.x, PANNEAU_F.y);
}
function drawChamp(v) {   // un champ labouré : des sillons qui ondulent, comme une réglure de cahier
  const c = CHAMP;
  ctx.save(); ctx.globalAlpha = 0.5;
  ctx.fillStyle = 'rgba(160,110,60,0.18)'; ctx.fillRect(c.x0, c.y0, c.x1 - c.x0, c.y1 - c.y0);
  ctx.strokeStyle = 'rgba(120,80,40,0.55)'; ctx.lineWidth = 3; ctx.beginPath();
  const xa = Math.max(c.x0, v.x0 - 40), xb = Math.min(c.x1, v.x1 + 40);
  for (let y = c.y0 + 24; y < c.y1; y += 32) {
    if (y < v.y0 - 20 || y > v.y1 + 20) continue;
    ctx.moveTo(xa, y + Math.sin(xa * 0.012 + y) * 4);
    for (let x = xa + 32; x <= xb; x += 32) ctx.lineTo(x, y + Math.sin(x * 0.012 + y) * 4);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(95,154,58,0.7)'; ctx.lineWidth = 2; ctx.beginPath();   // de petites pousses sur un sillon sur deux
  for (let y = c.y0 + 40; y < c.y1; y += 64) for (let x = c.x0 + 30; x < c.x1; x += 70) {
    if (x < v.x0 - 10 || x > v.x1 + 10 || y < v.y0 - 10 || y > v.y1 + 10) continue;
    ctx.moveTo(x, y); ctx.lineTo(x, y - 9); ctx.moveTo(x, y - 6); ctx.lineTo(x - 5, y - 11); ctx.moveTo(x, y - 6); ctx.lineTo(x + 5, y - 11);
  }
  ctx.stroke(); ctx.restore();
  txt('le champ de M. Martin', c.x0 + 160, c.y0 - 26, 24, { color: C.pencil, alpha: 0.55, rot: -0.02 });
}
function drawGrange(x, y) {   // la grange rouge, sa porte en croix et sa lucarne à foin
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = 0.42; ctx.lineJoin = 'round';
  ctx.fillStyle = '#b8402e'; ctx.strokeStyle = '#5a1e14'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-180, 160); ctx.lineTo(-180, -40); ctx.lineTo(0, -170); ctx.lineTo(180, -40); ctx.lineTo(180, 160); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#5a1e14'; ctx.beginPath(); ctx.moveTo(-200, -30); ctx.lineTo(0, -190); ctx.lineTo(200, -30); ctx.lineTo(200, -50); ctx.lineTo(0, -210); ctx.lineTo(-200, -50); ctx.closePath(); ctx.fill();   // le toit
  ctx.fillStyle = '#f4ead2'; ctx.strokeStyle = '#f4ead2'; ctx.lineWidth = 6;
  ctx.strokeRect(-80, 20, 160, 140); ctx.beginPath(); ctx.moveTo(-80, 20); ctx.lineTo(80, 160); ctx.moveTo(80, 20); ctx.lineTo(-80, 160); ctx.stroke();
  ctx.fillStyle = '#e9c45a'; ctx.fillRect(-36, -96, 72, 56);   // la lucarne, pleine de foin
  ctx.strokeStyle = '#a8862a'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < 6; i++) { ctx.moveTo(-30 + i * 12, -40); ctx.lineTo(-24 + i * 12, -90); } ctx.stroke();
  ctx.restore();
  // le mât vide, sur le toit : la girouette est descendue jouer
  ctx.save(); ctx.globalAlpha = 0.5; ctx.strokeStyle = C.graphite; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y - 210); ctx.lineTo(x, y - 290); ctx.stroke(); ctx.restore();
  txt(G.boss ? 'la girouette est descendue !' : 'où est passée la girouette ?', x + 120, y - 280, 22, { color: C.pencil, alpha: 0.6, rot: 0.05 });
  txt('LA GRANGE', x, y + 196, 26, { color: '#5a1e14', alpha: 0.55 });
}
function drawBotte(x, y, k) {   // une botte de foin roulée, vue de face
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = 0.5;
  ctx.fillStyle = '#e8c860'; ctx.strokeStyle = '#a8862a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, 62, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 2; ctx.beginPath(); for (let r = 14; r < 60; r += 12) ctx.arc(0, 0, r, k, k + 5.2); ctx.stroke();
  ctx.restore();
}
function drawMare() {   // la mare, ses roseaux et un canard qui fait des ronds dans l'eau
  const m = MARE;
  ctx.save(); ctx.globalAlpha = 0.45;
  ctx.fillStyle = 'rgba(120,180,215,0.8)'; ctx.strokeStyle = '#4a86a8'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(m.x, m.y, m.rx, m.ry, 0.08, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) { const k = (G.time * 0.4 + i / 3) % 1; ctx.globalAlpha = 0.45 * (1 - k); ctx.beginPath(); ctx.ellipse(m.x + 60, m.y + 10, 20 + k * 70, 8 + k * 26, 0, 0, TAU); ctx.stroke(); }
  ctx.globalAlpha = 0.55; ctx.strokeStyle = '#4f7a2a'; ctx.lineWidth = 3; ctx.beginPath();
  for (let i = 0; i < 7; i++) { const x = m.x - m.rx + 10 + i * 14, y = m.y - 40 + i * 8; ctx.moveTo(x, y + 30); ctx.quadraticCurveTo(x - 4, y, x + 2 + Math.sin(G.time + i) * 3, y - 40); } ctx.stroke();
  ctx.fillStyle = '#7a4a2a'; for (let i = 0; i < 3; i++) { const x = m.x - m.rx + 20 + i * 30; ctx.beginPath(); ctx.ellipse(x + Math.sin(G.time + i) * 3, m.y - 78 + i * 8, 5, 14, 0, 0, TAU); ctx.fill(); }   // les massettes
  ctx.globalAlpha = 0.7; ctx.translate(m.x + 60, m.y + 4 + Math.sin(G.time * 2) * 2);   // le canard
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = C.graphite; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, 0, 22, 12, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(16, -14, 9, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f0a030'; ctx.beginPath(); ctx.moveTo(24, -15); ctx.lineTo(34, -12); ctx.lineTo(24, -10); ctx.closePath(); ctx.fill();
  ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(18, -16, 1.8, 0, TAU); ctx.fill();
  ctx.restore();
  txt('la mare aux canards', m.x - 40, m.y + m.ry + 36, 24, { color: '#3a6a88', alpha: 0.6, rot: 0.03 });
}
function drawCarScolaire(x, y) {   // le car qui a amené la classe, garé au bord du pré
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = 0.45; ctx.lineJoin = 'round';
  ctx.fillStyle = '#f2c230'; ctx.strokeStyle = '#6a5010'; ctx.lineWidth = 5;
  ctx.beginPath(); roundRect(-230, -90, 460, 160, 26); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#cfe6f2'; for (let i = 0; i < 5; i++) { ctx.fillRect(-200 + i * 80, -70, 62, 54); ctx.strokeRect(-200 + i * 80, -70, 62, 54); }
  ctx.fillStyle = C.graphite; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 140, 74, 32, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#9aa0a8'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 140, 74, 12, 0, TAU); ctx.fill(); }
  ctx.restore();
  txt('TRANSPORT D’ENFANTS', x, y + 30, 24, { color: '#6a5010', weight: 700, alpha: 0.6 });
  txt('car n° 3 : retour à 16 h 30', x, y + 140, 24, { color: C.pencil, alpha: 0.6, rot: -0.02 });
}
function drawPanneauFerme(x, y) {   // le panneau de bois de la ferme pédagogique
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = 0.6;
  ctx.fillStyle = '#8a5a30'; ctx.fillRect(-8, 0, 16, 120);
  ctx.fillStyle = C.wood; ctx.strokeStyle = '#6a4224'; ctx.lineWidth = 4;
  ctx.beginPath(); roundRect(-170, -70, 340, 90, 10); ctx.fill(); ctx.stroke();
  ctx.restore();
  txt('Ferme pédagogique', x, y - 44, 30, { font: FONT_CURSIVE, weight: 400, color: '#4a2a12', alpha: 0.8 });
  txt('« Les Pleins et les Déliés »', x, y - 6, 22, { color: '#4a2a12', alpha: 0.7 });
}

/* ----- les ratures de la ferme ----- */
const POULE_F = { range: 650, warn: 0.7, cd: [5, 7], cap: 10 };
const OEUF = { hatch: 3.4, R: 14 };
const JARS = { range: 360, warn: 0.6, run: 1.25, speed: 340, turn: 1.5, rest: 1.3, cd: [2.4, 3.4] };
const EPOU = { range: 700, warn: 0.55, spin: 2.3, rot: 1.5, every: 0.14, speed: 230, cd: [4.5, 6] };
const PAILLE_COL = '#e2b93b';
function stepFermeEnemy(e, dt, dx, dy, d, slow, hid) {
  MV.agil = e.agil; MV.x = dx / d * e.speed * slow; MV.y = dy / d * e.speed * slow;
  e.pt -= dt;
  if (e.type === 'poule') {   // elle picore en avançant par à-coups… et s'arrête pour pondre
    const k = 0.35 + 0.95 * Math.max(0, Math.sin(G.t * 7 + e.id));
    MV.x *= k; MV.y *= k; e.face = dx < 0 ? -1 : 1; e.peck = (e.peck || 0) + dt * 7;
    if (e.phase === 'pond') {
      MV.x = 0; MV.y = 0;
      if (e.pt <= 0) {
        G.oeufs.push({ x: e.x - e.face * 8, y: e.y + 14, t: 0 });
        AU.play('cotcot', e.id); addText(e.x, e.y - 30, 'cot cot codêt !', '#a86a2a', 20);
        if (!G.oeufSeen) { G.oeufSeen = true; caption('Un œuf ! Marche dessus pour le ramasser avant qu’il n’éclose.', 3, 'green'); }
        e.phase = 'walk'; e.pt = rnd(POULE_F.cd[0], POULE_F.cd[1]);
      }
    } else if (e.pt <= 0) {
      if (d < POULE_F.range && !hid && countType('poussin') + G.oeufs.length < POULE_F.cap) { e.phase = 'pond'; e.pt = POULE_F.warn; } else e.pt = 1;
    }
  } else if (e.type === 'poussin') {   // il sautille vers toi en zigzag
    const w = Math.sin(G.t * 5 + e.id) * 0.7;
    MV.x += -dy / d * e.speed * w; MV.y += dx / d * e.speed * w; e.face = dx < 0 ? -1 : 1; e.hop = (e.hop || 0) + dt * 12;
  } else if (e.type === 'jars') {   // il broute… et quand tu approches, il tend le cou et te court après
    e.face = Math.cos(e.ca === undefined ? Math.atan2(dy, dx) : e.ca) < 0 ? -1 : 1;
    if (e.phase === 'cou') {
      MV.x = 0; MV.y = 0; e.ca = Math.atan2(dy, dx);
      if (e.pt <= 0) { e.phase = 'course'; e.pt = JARS.run; AU.play('jarsHonk', e.id); addText(e.x, e.y - 34, 'CA-CA-CA !', C.red, 22); }
    } else if (e.phase === 'course') {
      const want = Math.atan2(dy, dx); let da = want - e.ca;
      while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU;
      e.ca += clamp(da, -JARS.turn * dt, JARS.turn * dt);
      MV.x = Math.cos(e.ca) * JARS.speed * slow; MV.y = Math.sin(e.ca) * JARS.speed * slow; MV.agil = 9;
      if (e.pt <= 0) { e.phase = 'souffle'; e.pt = JARS.rest; }
    } else if (e.phase === 'souffle') { MV.x *= 0.25; MV.y *= 0.25; if (e.pt <= 0) { e.phase = 'walk'; e.ca = undefined; e.pt = rnd(JARS.cd[0], JARS.cd[1]); } }
    else {
      const w = Math.sin(G.t * 1.3 + e.id); MV.x *= 0.8 + 0.4 * w; MV.y *= 0.8 + 0.4 * w;
      if (e.pt <= 0) { if (d < JARS.range && !hid) { e.phase = 'cou'; e.pt = JARS.warn; e.ca = Math.atan2(dy, dx); AU.play('jarsSiffle'); } else e.pt = 0.4; }
    }
  } else {   // l'épouvantail : il s'approche à petits sauts, lève les bras… et tourne en lançant sa paille
    e.hop = (e.hop || 0) + dt * 3;
    if (e.phase === 'leve') { MV.x = 0; MV.y = 0; if (e.pt <= 0) { e.phase = 'tourne'; e.pt = EPOU.spin; e.emit = 0; AU.play('paille'); } }
    else if (e.phase === 'tourne') {
      MV.x = 0; MV.y = 0; e.spinA = (e.spinA || 0) + dt * EPOU.rot; e.emit -= dt;
      if (e.emit <= 0) {
        e.emit = EPOU.every;
        for (const s of [0, Math.PI]) { const a = e.spinA + s; G.ebul.push({ x: e.x + Math.cos(a) * 40, y: e.y - 10 + Math.sin(a) * 40, vx: Math.cos(a) * EPOU.speed, vy: Math.sin(a) * EPOU.speed, life: 3, paille: true, a }); }
      }
      if (e.pt <= 0) { e.phase = 'walk'; e.pt = rnd(EPOU.cd[0], EPOU.cd[1]); }
    } else { MV.x *= 0.5 + Math.abs(Math.sin(e.hop)); MV.y *= 0.5 + Math.abs(Math.sin(e.hop)); if (e.pt <= 0) { if (d < EPOU.range && !hid) { e.phase = 'leve'; e.pt = EPOU.warn; } else e.pt = 0.5; } }
  }
}
function fermeDeath(e) {
  const col = e.type === 'epouvantail' ? PAILLE_COL : e.type === 'jars' ? '#ffffff' : e.type === 'poussin' ? '#ffe27a' : '#e8d2b0';
  for (let i = 0; i < 10; i++) { const a = rnd(TAU), s = rnd(60, 200); G.parts.push({ x: e.x, y: e.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, life: 0.7, max: 0.7, size: rnd(2, 5), color: col, drag: 3 }); }
  if (e.type === 'poule') addText(e.x, e.y - 24, 'cot !', '#a86a2a', 20);
  else if (e.type === 'poussin') addText(e.x, e.y - 18, 'piou…', '#c9a21b', 18);
  else if (e.type === 'epouvantail') addText(e.x, e.y - 34, 'pfff… de la paille !', '#a8862a', 20);
}

/* ----- la Grande Girouette ----- */
const GIROU = { side: 420, waves: 3, waveR: 580, waveDur: 1.3, waveGap: 0.5, ventWarn: 0.9, ventDur: 2.4, ventPull: 115, ventEvery: 0.15, ventSpeed: 300,
  spin: 2.2, spinEvery: 0.12, spinSpeed: 210, spinRot: 1.7 };
function stepGirouette(e, dt, dx, dy, d, slow) {
  const enraged = e.hp < e.maxHp / 2, p = G.p;
  const ax = clamp(p.x + (e.x >= p.x ? 1 : -1) * GIROU.side, 160, WORLD.w - 160), ay = clamp(p.y - 40, 240, WORLD.h - 120), adx = ax - e.x, ady = ay - e.y, ad = Math.hypot(adx, ady) || 1;
  const sp = e.speed * slow * Math.min(5, ad / 90);
  MV.agil = e.agil; MV.x = adx / ad * sp; MV.y = ady / ad * sp;
  if (d < 240) { MV.x -= dx / d * e.speed; MV.y -= dy / d * e.speed; }
  e.hop = (e.hop || 0) + dt * 4; e.call = Math.max(0, (e.call || 0) - dt); e.crow = Math.max(0, (e.crow || 0) - dt);
  const want = e.phase === 'vent' || e.phase === 'ventWarn' ? e.va : Math.atan2(dy, dx);
  let da = want - (e.dir || 0); while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU;
  e.dir = (e.dir || 0) + da * Math.min(1, dt * (e.phase === 'tourne' ? 0 : 4));
  if (e.coco > 0) {   // les « cocorico » partent l'un après l'autre
    e.cocoT -= dt;
    if (e.cocoT <= 0) { e.coco--; e.cocoT = GIROU.waveGap; G.waves.push({ x: e.x, y: e.y - 40, t: 0, dur: GIROU.waveDur, r: GIROU.waveR, hit: false }); AU.play('wave'); }
  }
  if (e.phase === 'ventWarn') {
    MV.x *= 0.3; MV.y *= 0.3; e.pt -= dt;
    if (e.pt <= 0) { e.phase = 'vent'; e.pt = GIROU.ventDur + (enraged ? 0.6 : 0); e.emit = 0; G.ventF = { a: e.va, t: 0, warn: 0 }; AU.play('ventSouffle'); }
    return;
  }
  if (e.phase === 'vent') {   // le coup de vent : il te pousse, et la paille vole avec lui
    MV.x *= 0.3; MV.y *= 0.3; e.pt -= dt; e.emit -= dt;
    if (G.state === 'play' && p.dashT <= 0) { G.pullX += Math.cos(e.va) * GIROU.ventPull; G.pullY += Math.sin(e.va) * GIROU.ventPull; }
    if (e.emit <= 0) {
      e.emit = enraged ? GIROU.ventEvery * 0.75 : GIROU.ventEvery;
      const c = Math.cos(e.va), s = Math.sin(e.va), off = rnd(-420, 420), sx = p.x - c * 620 - s * off, sy = p.y - s * 620 + c * off, v = GIROU.ventSpeed * rnd(0.85, 1.2);
      G.ebul.push({ x: sx, y: sy, vx: c * v, vy: s * v, life: 4, paille: true, a: e.va + rnd(-0.4, 0.4), vent: true });
    }
    if (e.pt <= 0) { e.phase = 'walk'; e.atk = enraged ? 1.5 : 2.2; G.ventF = null; }
    return;
  }
  if (e.phase === 'tourne') {   // le moulinet : la girouette tourne sur son mât et sème son grain aux quatre vents
    MV.x *= 0.15; MV.y *= 0.15; e.pt -= dt; e.spinA = (e.spinA || 0) + dt * GIROU.spinRot * (enraged ? 1.25 : 1); e.dir = e.spinA; e.emit -= dt;
    if (e.emit <= 0) {
      e.emit = GIROU.spinEvery; const n = enraged ? 6 : 4;
      for (let i = 0; i < n; i++) { const a = e.spinA + i / n * TAU; G.ebul.push({ x: e.x + Math.cos(a) * 60, y: e.y - 40 + Math.sin(a) * 60, vx: Math.cos(a) * GIROU.spinSpeed, vy: Math.sin(a) * GIROU.spinSpeed, life: 3.5, grain: true, a }); }
      AU.play('grain');
    }
    if (e.pt <= 0) { e.phase = 'walk'; e.atk = enraged ? 1.5 : 2.2; }
    return;
  }
  e.atk -= dt; if (e.atk > 0) return;
  e.atkN++;
  const m = e.atkN % 3;
  if (m === 1) {   // « Cocorico ! » : trois ondes (quatre en colère), et des poules qui accourent
    e.coco = GIROU.waves + (enraged ? 1 : 0); e.cocoT = 0.15; e.crow = 1.6; e.atk = enraged ? 2.6 : 3.2;
    addText(e.x, e.y - 230, 'CO-CO-RI-CO !', C.red, 40); AU.play('cocorico');
    if (enraged && countType('poule') < 8) {
      e.call = 1.4; G.basseCour = (G.basseCour || 0) + 1;
      for (let i = 0; i < 2; i++) { const a = i * Math.PI + e.atkN, c = spawnEnemy('poule', clamp(e.x + Math.cos(a) * 170, 40, WORLD.w - 40), clamp(e.y + Math.sin(a) * 170, 40, WORLD.h - 40)); c.pt = 1.5 + i; }
    }
  } else if (m === 2) {   // le coup de vent : il souffle en travers, d'un côté ou de l'autre
    e.phase = 'ventWarn'; e.pt = GIROU.ventWarn;
    const pa = Math.atan2(dy, dx) + Math.PI / 2, cx = WORLD.w / 2 - p.x, cy = WORLD.h / 2 - p.y;   // en travers, et vers le milieu de la page (pas dans un coin)
    e.va = Math.cos(pa) * cx + Math.sin(pa) * cy >= 0 ? pa : pa + Math.PI;
    G.ventF = { a: e.va, t: 0, warn: GIROU.ventWarn };
    addText(e.x, e.y - 230, 'Le vent tourne !', '#3a6a88', 34);
    if (!G.ventFermeSeen) { G.ventFermeSeen = true; caption('La girouette fait le vent : il te pousse ! Fonce contre lui avec un pâté.', 3.2, 'pink'); }
  } else { e.phase = 'tourne'; e.pt = GIROU.spin + (enraged ? 0.6 : 0); e.emit = 0.2; e.spinA = e.dir || 0; addText(e.x, e.y - 230, 'Aux quatre vents !', '#a86a2a', 32); AU.play('paille'); }
}
function stepFermeFx(dt) {
  if (!G.oeufs) return;
  const p = G.p;
  if (G.ventF) { G.ventF.t += dt; if (!G.enemies.some(e => e.type === 'girouette' && !e.dead)) G.ventF = null; }
  for (const o of G.oeufs) {
    o.t += dt;
    if (!o.done && (p.x - o.x) ** 2 + (p.y - o.y) ** 2 < (p.r + OEUF.R) ** 2) {   // ramassé !
      o.done = 'pris'; G.oeufsPris = (G.oeufsPris || 0) + 1; G.score += 40; G.xp += 2;
      while (G.xp >= G.xpNext) { G.xp -= G.xpNext; G.level++; G.xpNext = xpFor(G.level); G.pendingLv++; }
      AU.play('oeuf', G.oeufsPris); addText(o.x, o.y - 26, pick(['un œuf frais !', 'ramassé !', 'dans le panier !']), '#a86a2a', 20);
    } else if (!o.done && o.t >= OEUF.hatch) {
      o.done = 'eclos';
      if (G.state === 'play') { const c = spawnEnemy('poussin', o.x, o.y); c.vx = rnd(-80, 80); c.vy = rnd(-80, 80); AU.play('piou', c.id); }
      for (let i = 0; i < 6; i++) { const a = rnd(TAU), s = rnd(40, 120); G.parts.push({ x: o.x, y: o.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, life: 0.5, max: 0.5, size: rnd(2, 4), color: '#fffdf4', drag: 3 }); }
    }
  }
  G.oeufs = G.oeufs.filter(o => !o.done);
  if (G.ventF && G.ventF.t > 8) G.ventF = null;
}
function fermeDanger(x, y) {
  let s = 0;
  for (const e of G.enemies) {
    if (e.type !== 'jars' || (e.phase !== 'cou' && e.phase !== 'course')) continue;
    const c = Math.cos(e.ca || 0), si = Math.sin(e.ca || 0), L = e.phase === 'cou' ? 380 : 200;
    if (Math.abs(e.x - x) > L + 100 || Math.abs(e.y - y) > L + 100) continue;
    s += 900 / Math.pow(Math.max(10, segDist(x, y, e.x, e.y, e.x + c * L, e.y + si * L)), 1.3);
  }
  return s;
}

/* ----- dessin ----- */
function drawPouleForme(face, peck, laying, fl) {   // une poule rousse, sa crête et son bec qui picore
  ctx.save(); ctx.scale(face, 1);
  ctx.fillStyle = fl ? '#ff9aa0' : '#c8743a'; ctx.strokeStyle = '#6a3a1a'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.ellipse(-2, 2, 20, 15, 0, 0, TAU); ctx.fill(); ctx.stroke();   // le corps
  ctx.beginPath(); ctx.moveTo(-18, -2); ctx.lineTo(-30, -14); ctx.lineTo(-26, 2); ctx.closePath(); ctx.fill(); ctx.stroke();   // la queue
  const hy = -10 + (laying ? 0 : Math.max(0, Math.sin(peck)) * 8);
  ctx.beginPath(); ctx.arc(14, hy, 9, 0, TAU); ctx.fill(); ctx.stroke();   // la tête
  ctx.fillStyle = '#e0403a'; ctx.beginPath(); ctx.arc(12, hy - 10, 3.5, 0, TAU); ctx.arc(16, hy - 11, 3.5, 0, TAU); ctx.fill();   // la crête
  ctx.fillStyle = '#f0b030'; ctx.beginPath(); ctx.moveTo(22, hy - 2); ctx.lineTo(29, hy + 1); ctx.lineTo(22, hy + 3); ctx.closePath(); ctx.fill();   // le bec
  ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(16, hy - 2, 1.8, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#f0b030'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-4, 16); ctx.lineTo(-6, 24); ctx.moveTo(4, 16); ctx.lineTo(6, 24); ctx.stroke();   // les pattes
  if (laying) { ctx.strokeStyle = '#6a3a1a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(-4, 0, 8, 0.4, 2.6); ctx.stroke(); }   // elle se concentre…
  ctx.restore();
}
function drawPoussinForme(face, fl) {   // une boule jaune, deux pattes et un bec
  ctx.save(); ctx.scale(face, 1);
  ctx.fillStyle = fl ? '#ff9aa0' : '#ffe27a'; ctx.strokeStyle = '#c9a21b'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(0, 0, 10, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f0a030'; ctx.beginPath(); ctx.moveTo(8, -2); ctx.lineTo(14, 0); ctx.lineTo(8, 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(4, -3, 1.5, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#f0a030'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-3, 9); ctx.lineTo(-4, 14); ctx.moveTo(3, 9); ctx.lineTo(4, 14); ctx.stroke();
  ctx.restore();
}
function drawJarsForme(face, neck, wings, fl) {   // un jars blanc : quand il charge, le cou tendu et les ailes ouvertes
  ctx.save(); ctx.scale(face, 1);
  ctx.fillStyle = fl ? '#ff9aa0' : '#ffffff'; ctx.strokeStyle = C.graphite; ctx.lineWidth = 2.2;
  if (wings > 0) for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-6, -2); ctx.quadraticCurveTo(-14, s * (18 + wings * 10) - 4, -30, s * (10 + wings * 14) - 4); ctx.quadraticCurveTo(-20, s * 4, -6, 4); ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(-4, 4, 22, 14, 0, 0, TAU); ctx.fill(); ctx.stroke();
  const hx = 14 + neck * 14, hy = -22 + neck * 16;
  ctx.lineWidth = 9; ctx.strokeStyle = C.graphite; ctx.beginPath(); ctx.moveTo(10, -2); ctx.quadraticCurveTo(14 + neck * 4, -16, hx, hy); ctx.stroke();
  ctx.lineWidth = 6; ctx.strokeStyle = fl ? '#ff9aa0' : '#ffffff'; ctx.beginPath(); ctx.moveTo(10, -2); ctx.quadraticCurveTo(14 + neck * 4, -16, hx, hy); ctx.stroke();
  ctx.fillStyle = fl ? '#ff9aa0' : '#ffffff'; ctx.strokeStyle = C.graphite; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(hx, hy, 7, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f08a2a'; ctx.beginPath(); ctx.moveTo(hx + 5, hy - 3); ctx.lineTo(hx + 16 + neck * 2, hy + (neck > 0.5 ? -2 : 1)); ctx.lineTo(hx + 5, hy + 3); ctx.closePath(); ctx.fill();   // le bec orange
  if (neck > 0.5) { ctx.beginPath(); ctx.moveTo(hx + 5, hy + 2); ctx.lineTo(hx + 15, hy + 6); ctx.lineTo(hx + 5, hy + 4); ctx.closePath(); ctx.fill(); }   // grand ouvert
  ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(hx + 2, hy - 2, 1.8, 0, TAU); ctx.fill();
  if (neck > 0.5) { ctx.strokeStyle = C.graphite; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(hx - 3, hy - 7); ctx.lineTo(hx + 5, hy - 5); ctx.stroke(); }   // le sourcil fâché
  ctx.strokeStyle = '#f08a2a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-6, 16); ctx.lineTo(-8, 26); ctx.moveTo(4, 16); ctx.lineTo(6, 26); ctx.stroke();
  ctx.restore();
}
function drawEpouForme(e, arms, fl) {   // l'épouvantail : un bâton, une chemise à carreaux rapiécée, un chapeau de paille
  ctx.save(); ctx.lineJoin = 'round';
  ctx.strokeStyle = '#7a4e26'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(0, 34); ctx.stroke();   // le bâton
  ctx.save(); ctx.rotate(arms);
  ctx.strokeStyle = '#7a4e26'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-40, -8); ctx.lineTo(40, -8); ctx.stroke();
  ctx.strokeStyle = PAILLE_COL; ctx.lineWidth = 2; ctx.beginPath(); for (const s of [-1, 1]) for (let i = -2; i <= 2; i++) { ctx.moveTo(s * 38, -8); ctx.lineTo(s * 48, -8 + i * 4); } ctx.stroke();   // la paille qui dépasse des manches
  ctx.restore();
  ctx.fillStyle = fl ? '#ff9aa0' : '#4a7ab8'; ctx.strokeStyle = '#2a4a78'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-16, -16); ctx.lineTo(16, -16); ctx.lineTo(13, 14); ctx.lineTo(-13, 14); ctx.closePath(); ctx.fill(); ctx.stroke();   // la chemise
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); for (let i = -10; i <= 10; i += 7) { ctx.moveTo(i, -16); ctx.lineTo(i * 0.85, 14); ctx.moveTo(-15, i * 0.8); ctx.lineTo(15, i * 0.8); } ctx.stroke();
  ctx.fillStyle = '#c84a3a'; ctx.fillRect(2, 0, 8, 8);   // la pièce rapiécée
  ctx.fillStyle = '#f0deb0'; ctx.strokeStyle = '#a8862a'; ctx.beginPath(); ctx.arc(0, -28, 12, 0, TAU); ctx.fill(); ctx.stroke();   // la tête en sac
  ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(-4, -29, 2, 0, TAU); ctx.arc(4, -29, 2, 0, TAU); ctx.fill();
  ctx.strokeStyle = C.graphite; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-5, -22); for (let i = 0; i < 5; i++) ctx.lineTo(-5 + i * 2.5 + 1.25, -22 + (i % 2 ? 2 : -1)); ctx.stroke();   // la bouche cousue
  ctx.fillStyle = PAILLE_COL; ctx.strokeStyle = '#a8862a'; ctx.lineWidth = 2;   // le chapeau
  ctx.beginPath(); ctx.ellipse(0, -38, 22, 5, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-11, -39); ctx.quadraticCurveTo(-10, -54, 0, -54); ctx.quadraticCurveTo(10, -54, 11, -39); ctx.fill(); ctx.stroke();
  ctx.restore();
}
function drawFermeEnemy(e, fr, fl) {
  if (e.type === 'poule') {
    if (e.phase === 'pond') ctx.translate(vrnd(-1, 1), 0);
    else ctx.translate(0, -Math.max(0, Math.sin(e.peck || 0)) * 3);
    drawPouleForme(e.face || 1, e.peck || 0, e.phase === 'pond', fl);
  } else if (e.type === 'poussin') {
    ctx.translate(0, -Math.abs(Math.sin(e.hop || 0)) * 5);
    drawPoussinForme(e.face || 1, fl);
  } else if (e.type === 'jars') {
    const neck = e.phase === 'cou' ? 1 - Math.max(0, e.pt) / JARS.warn : e.phase === 'course' ? 1 : 0;
    if (e.phase === 'cou') {   // la course annoncée, en pointillés rouges
      ctx.save(); ctx.rotate(e.ca || 0); ctx.strokeStyle = C.red; ctx.globalAlpha = 0.35 + 0.3 * Math.sin(G.time * 22); ctx.setLineDash([10, 8]); ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(380, 0); ctx.stroke(); ctx.restore();
    }
    if (e.phase === 'course') ctx.translate(0, -Math.abs(Math.sin(G.time * 18)) * 4);
    if (e.phase === 'souffle') ctx.translate(0, Math.sin(G.time * 10) * 1.5);
    drawJarsForme(e.face || 1, neck, e.phase === 'course' ? 1 : neck * 0.6, fl);
  } else {
    const arms = e.phase === 'tourne' ? (e.spinA || 0) : e.phase === 'leve' ? vrnd(-0.15, 0.15) : Math.sin(e.hop || 0) * 0.15;
    ctx.translate(0, -Math.abs(Math.sin(e.hop || 0)) * (e.phase === 'walk' ? 8 : 0));
    drawEpouForme(e, arms, fl);
  }
}
// la Grande Girouette : un coq de fer doré sur sa flèche, au bout d'un mât, avec sa croix N, E, S, O
function drawGirouette(e, fr, fl) {
  const enraged = e.hp < e.maxHp / 2, hop = Math.abs(Math.sin(e.hop || 0)) * 14, dir = e.dir || 0, face = Math.cos(dir) < 0 ? -1 : 1;
  ctx.fillStyle = 'rgba(46,46,51,0.14)'; ctx.beginPath(); ctx.ellipse(0, 190, 90, 18, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.translate(0, -hop); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // le mât et sa croix des points cardinaux
  ctx.strokeStyle = '#2e2e33'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, 30); ctx.lineTo(0, 190); ctx.stroke();
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-90, 120); ctx.lineTo(90, 120); ctx.moveTo(0, 70); ctx.lineTo(0, 170); ctx.stroke();
  txt('O', -108, 120, 26, { color: '#2e2e33', weight: 700 }); txt('E', 108, 120, 26, { color: '#2e2e33', weight: 700 });
  txt('N', 18, 66, 22, { color: '#2e2e33', weight: 700 }); txt('S', 18, 176, 22, { color: '#2e2e33', weight: 700 });
  ctx.fillStyle = '#c9921b'; ctx.beginPath(); ctx.arc(0, 120, 9, 0, TAU); ctx.fill();
  // la flèche qui montre d'où vient le vent
  ctx.save(); ctx.translate(0, 34); ctx.rotate(dir);
  ctx.strokeStyle = '#2e2e33'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-120, 0); ctx.lineTo(120, 0); ctx.stroke();
  ctx.fillStyle = '#2e2e33'; ctx.beginPath(); ctx.moveTo(140, 0); ctx.lineTo(112, -14); ctx.lineTo(112, 14); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-120, 0); ctx.lineTo(-146, -22); ctx.lineTo(-132, 0); ctx.lineTo(-146, 22); ctx.closePath(); ctx.fill();   // l'empennage
  ctx.restore();
  // le coq, de profil
  ctx.save(); ctx.scale(face, 1); ctx.rotate(Math.sin((e.hop || 0) * 0.5) * 0.04);
  const body = fl ? '#eab070' : '#d49a3a', dark = '#6a4210';
  ctx.fillStyle = body; ctx.strokeStyle = dark; ctx.lineWidth = 5;
  // la queue en panache
  const tail = ['#2f6a5a', '#3a7a3a', '#1d3a8a', '#2f6a5a'];
  for (let i = 0; i < 4; i++) { ctx.fillStyle = tail[i]; ctx.beginPath(); ctx.moveTo(-50, -10); ctx.quadraticCurveTo(-120 - i * 6, -110 + i * 30, -70 - i * 10, -150 + i * 34); ctx.quadraticCurveTo(-80 + i * 4, -60 + i * 18, -40, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.moveTo(-60, -10); ctx.quadraticCurveTo(-60, 30, -10, 34); ctx.quadraticCurveTo(50, 34, 56, -10); ctx.quadraticCurveTo(50, -40, 30, -50); ctx.quadraticCurveTo(-20, -40, -60, -10); ctx.closePath(); ctx.fill(); ctx.stroke();   // le corps
  ctx.beginPath(); ctx.moveTo(20, -40); ctx.quadraticCurveTo(24, -90, 50, -100); ctx.quadraticCurveTo(80, -96, 76, -70); ctx.quadraticCurveTo(70, -40, 50, -20); ctx.closePath(); ctx.fill(); ctx.stroke();   // le cou et la tête
  ctx.fillStyle = 'rgba(255,240,200,0.4)'; ctx.beginPath(); ctx.ellipse(-10, -6, 30, 10, -0.2, 0, TAU); ctx.fill();   // le reflet doré
  ctx.strokeStyle = dark; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-36, -4); ctx.quadraticCurveTo(-6, 16, 24, -4); ctx.moveTo(-30, 6); ctx.quadraticCurveTo(-4, 22, 18, 8); ctx.stroke();   // l'aile
  ctx.fillStyle = fl ? '#ff9aa0' : '#d8403a'; ctx.strokeStyle = '#7a1e1a'; ctx.lineWidth = 3;   // la crête et les barbillons
  ctx.beginPath(); ctx.moveTo(40, -98); ctx.arc(42, -108, 9, Math.PI, 0); ctx.arc(58, -110, 10, Math.PI, 0); ctx.arc(72, -102, 8, Math.PI + 0.4, 0.6); ctx.lineTo(70, -94); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(76, -62, 6, 11, 0.2, 0, TAU); ctx.fill(); ctx.stroke();
  const open = e.crow > 0 ? 0.6 : e.call > 0 ? 0.4 : 0;
  ctx.fillStyle = '#f0b030'; ctx.strokeStyle = dark; ctx.lineWidth = 2.5;   // le bec
  ctx.beginPath(); ctx.moveTo(76, -82); ctx.lineTo(102, -78 - open * 10); ctx.lineTo(78, -72); ctx.closePath(); ctx.fill(); ctx.stroke();
  if (open) { ctx.beginPath(); ctx.moveTo(78, -72); ctx.lineTo(100, -64 + open * 4); ctx.lineTo(76, -68); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  // l'œil, qui te suit
  const lk = Math.atan2(G.p.y - e.y, (G.p.x - e.x) * face);
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = C.graphite; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(58, -82, 11, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(58 + Math.cos(lk) * 4, -82 + Math.sin(lk) * 4, 5, 0, TAU); ctx.fill();
  if (enraged) { ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(44, -98); ctx.lineTo(70, -90); ctx.stroke(); }
  // les pattes, plantées sur la flèche
  ctx.strokeStyle = dark; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-6, 30); ctx.lineTo(-10, 34); ctx.moveTo(14, 30); ctx.lineTo(18, 34); ctx.stroke();
  ctx.restore();
  ctx.restore();
}
function drawFermeUnder() {   // les œufs posés dans l'herbe, qui tremblent avant d'éclore
  if (!G.oeufs) return;
  for (const o of G.oeufs) {
    const k = o.t / OEUF.hatch, sh = k > 0.65 ? Math.sin(G.time * (20 + k * 20)) * (k - 0.65) * 0.9 : 0;
    ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(sh);
    ctx.fillStyle = 'rgba(46,46,51,0.15)'; ctx.beginPath(); ctx.ellipse(2, 12, 12, 4, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fbf3e0'; ctx.strokeStyle = '#a8865a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 0, 10, 13, 0, 0, TAU); ctx.fill(); ctx.stroke();
    if (k > 0.5) { ctx.strokeStyle = C.graphite; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-8, -2); ctx.lineTo(-3, 2); ctx.lineTo(1, -3); ctx.lineTo(5, 1); if (k > 0.8) ctx.lineTo(9, -2); ctx.stroke(); }   // la coquille se fêle
    ctx.restore();
    if (k < 0.2) continue;
    ctx.save(); ctx.strokeStyle = '#c9921b'; ctx.globalAlpha = 0.7; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(o.x, o.y, 22, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - k)); ctx.stroke(); ctx.restore();
  }
}
function drawFermeFx() {
  for (const b of G.ebul) {
    if (b.paille) {   // un fétu de paille qui tourne
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate((b.a || 0) + G.time * 6 * (b.vent ? 0.3 : 1));
      ctx.strokeStyle = PAILLE_COL; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(10, 0); ctx.stroke();
      ctx.strokeStyle = '#a8862a'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-10, 1.5); ctx.lineTo(10, 1.5); ctx.stroke();
      ctx.restore();
    } else if (b.grain) {   // un grain de blé doré
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a || 0);
      ctx.fillStyle = '#e8b84a'; ctx.strokeStyle = '#8a6010'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(0, 0, 8, 4.5, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(6, 0); ctx.stroke();
      ctx.restore();
    }
  }
  const V = G.ventF;
  if (!V || !G.p) return;
  // le vent : annoncé par des flèches en pointillés, puis des traits blancs qui filent à travers l'écran
  const p = G.p, c = Math.cos(V.a), s = Math.sin(V.a), warn = V.warn > 0 && V.t < V.warn;
  ctx.save(); ctx.lineCap = 'round';
  for (let i = -4; i <= 4; i++) {
    const off = i * 110, k = warn ? 0 : ((V.t * 1.6 + i * 0.37) % 1 + 1) % 1, back = warn ? 420 : 640 - k * 1280;
    const x0 = p.x - s * off - c * back, y0 = p.y + c * off - s * back, L = warn ? 260 : 150;
    if (warn) { ctx.strokeStyle = C.red; ctx.globalAlpha = 0.3 + 0.25 * Math.sin(G.time * 20); ctx.setLineDash([10, 9]); ctx.lineWidth = 3; }
    else { ctx.strokeStyle = '#ffffff'; ctx.globalAlpha = 0.75 * Math.sin(k * Math.PI); ctx.setLineDash([]); ctx.lineWidth = 5; }
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x0 + c * L / 2 - s * 14, y0 + s * L / 2 + c * 14, x0 + c * L, y0 + s * L); ctx.stroke();
    if (warn) { const hx = x0 + c * L, hy = y0 + s * L; ctx.setLineDash([]); ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx - c * 16 - s * 10, hy - s * 16 + c * 10); ctx.moveTo(hx, hy); ctx.lineTo(hx - c * 16 + s * 10, hy - s * 16 - c * 10); ctx.stroke(); }
  }
  ctx.restore();
}
