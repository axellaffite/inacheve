'use strict';
// Chapitre XXIV (itération 46) : le potager, promis par la marge de la classe verte (« la traite ? le potager ? »).
// Le jardin de l'école : des planches de légumes, la cabane à outils, le tipi de haricots, la brouette et l'hôtel à insectes.
// Des escargots qui bavent (la bave colle aux pattes), des taupes qui creusent sous la page et sortent sous tes pieds,
// des chenilles qui ondulent (tout leur corps pique), et le Grand Potiron, qui roule, crache ses pépins et fait pousser ses vrilles.

const NOTES_POT = [
  { x: WORLD.w / 2, y: -150, t: '— carnet n° 18 · chapitre XXIV : le potager —', r: -0.02 },
  { x: WORLD.w * 0.72, y: -96, t: 'ajouté : le carré à semer', r: 0.025 },
  { x: WORLD.w + 175, y: WORLD.h * 0.3, t: 'ici, plus tard :', r: 0.06 },
  { x: WORLD.w + 190, y: WORLD.h * 0.3 + 46, t: 'la cueillette ? les confitures ?', r: 0.04 },
  { x: -185, y: WORLD.h * 0.45, t: 'on ne marche', r: -0.07 },
  { x: -175, y: WORLD.h * 0.45 + 44, t: 'pas sur', r: -0.05 },
  { x: -160, y: WORLD.h * 0.45 + 88, t: 'les semis !', r: -0.04 },
  { x: WORLD.w * 0.28, y: WORLD.h + 140, t: 'les escargots aussi aiment la salade', r: 0.03 },
  { x: WORLD.w * 0.7, y: WORLD.h + 150, t: 'quarante-sixième passage !', r: -0.03 },
  { x: WORLD.w + 165, y: WORLD.h * 0.78, t: 'ça sent la terre mouillée', r: 0.08 },
  { x: -170, y: WORLD.h * 0.15, t: 'jardinage : le jeudi', r: 0.05 },
  { x: WORLD.w * 0.3, y: -96, t: 'un dix-huitième cahier', r: -0.02 }
];
const DICTEES_POT = ['POT', 'RADIS', 'BÊCHE', 'SEMIS', 'POIREAU', 'CAROTTE', 'BROUETTE', 'ARROSOIR', 'JARDINIER', 'CITROUILLE'];
const POT_TYPES = new Set(['escargot', 'taupe', 'chenille']);
Object.assign(ETYPES, {
  escargot: { r: 18, hp: 13, speed: 30, dmg: 1, xp: 3, agil: 2 },
  taupe: { r: 20, hp: 15, speed: 64, dmg: 1, xp: 4, agil: 4 },
  chenille: { r: 15, hp: 24, speed: 64, dmg: 1, xp: 5, agil: 3 },
  potiron: { r: 92, hp: 1950, speed: 46, dmg: 2, xp: 300, agil: 1.2, boss: true }
});
const enPotager = () => CH().paper === 'potager';

CHAPTERS.push({
  num: 'XXIV', name: 'Le potager', done: 'Le potager : la récolte est rentrée !', paper: 'potager', notes: NOTES_POT, dictees: DICTEES_POT,
  intro: 'Chapitre XXIV : le potager. Bottes aux pieds, tout le monde au jardin de l’école !', boss: 'potiron', bossName: 'Le Grand Potiron',
  bossIntro: 'Le Grand Potiron sort de son carré… et il roule, il roule !', bossBack: 'Le Grand Potiron roule encore.', bossSound: 'boss24',
  scale: 95, rateOff: 292, rateCap: 24, waveCap: 'Tout le jardin grouille d’un coup !',
  meet: {
    escargot: 'Nouveau : l’escargot. Lent… mais sa bave colle aux pattes !',
    taupe: 'Nouveau : la taupe. Elle creuse sous la page : quand la terre se fendille, écarte-toi !',
    chenille: 'Nouveau : la chenille. Tout son corps pique, de la tête à la queue !'
  },
  pick(t, r) {
    if (t > 8 && r < 0.12 && countType('escargot') < 6) return 'escargot';
    if (t > 26 && r < 0.2 && countType('taupe') < 4) return 'taupe';
    if (t > 50 && r < 0.25 && countType('chenille') < 3) return 'chenille';
    if (t > 15 && r < 0.5) return 'biffure';
    return 'gribouillis';
  },
  wave(t, i) { return i % 4 === 0 ? 'escargot' : i % 4 === 2 && t > 50 ? 'chenille' : 'gribouillis'; }
});
VOISIN_SAYS.potager = ['J’ai de la terre jusqu’aux genoux !', 'Regarde, un ver de terre !', 'Moi, j’ai semé des radis.', 'Chut… la taupe nous écoute.'];

/* ----- la page : le jardin de l'école ----- */
const CABANE = { x: 520, y: 470 }, TIPI = { x: 2330, y: 1330 }, BROUETTE = { x: 1220, y: 1680 }, TONNEAU = { x: 760, y: 1450 }, HOTEL = { x: 2560, y: 1700 }, PANNEAU_P = { x: 1420, y: 1060 };
const PLANCHES = [{ x0: 1460, y0: 360, x1: 2560, y1: 470, k: 'salade' }, { x0: 1460, y0: 560, x1: 2560, y1: 670, k: 'carotte' }, { x0: 1460, y0: 760, x1: 2560, y1: 870, k: 'poireau' }];
const POT_INK = '#6a4a22';
const JARDIN_HERBE = (() => {   // les touffes d'herbe et les cailloux du jardin, tirés une fois pour toutes (hasard à part)
  const r = mulberry32(2424), out = [];
  for (let i = 0; i < 230; i++) {
    const x = 60 + r() * (WORLD.w - 120), y = 60 + r() * (WORLD.h - 120);
    if (x > 1420 && x < 2600 && y > 330 && y < 900) continue;
    out.push({ x, y, k: r() < 0.25 ? 1 : 0, s: 0.7 + r() * 0.6 });
  }
  return out;
})();
const PAS = (() => {   // les pas japonais : un chemin de pierres plates qui serpente
  const out = [];
  for (let i = 0; i < 26; i++) { const x = 300 + i * 92; out.push({ x, y: 1180 + Math.sin(i * 0.55) * 120, r: 26 + (i * 7) % 9, a: i * 0.7 }); }
  return out;
})();
function drawPotager(v) {
  const x0 = Math.max(0, v.x0), x1 = Math.min(WORLD.w, v.x1), y0 = Math.max(0, v.y0), y1 = Math.min(WORLD.h, v.y1);
  if (x1 <= x0 || y1 <= y0) return;
  ctx.fillStyle = 'rgba(150,190,100,0.11)'; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);   // l'herbe du jardin
  ctx.strokeStyle = C.margin; ctx.globalAlpha = 0.55; ctx.lineWidth = 2.2 / ZOOM;
  ctx.beginPath(); ctx.moveTo(MARGIN_X, y0); ctx.lineTo(MARGIN_X, y1); ctx.stroke(); ctx.globalAlpha = 1;
  if (v.y0 < 300) txt('Le potager', WORLD.w / 2, 170, 70, { font: FONT_CURSIVE, weight: 400, color: POT_INK, alpha: 0.45 });
  const near = (x, y, m) => x + m > v.x0 && x - m < v.x1 && y + m > v.y0 && y - m < v.y1;
  if (ZOOM > 0.32) {
    ctx.save(); ctx.lineCap = 'round';
    for (const h of JARDIN_HERBE) {
      if (!near(h.x, h.y, 20)) continue;
      if (h.k) { ctx.fillStyle = '#b8ad9a'; ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.ellipse(h.x, h.y, 7 * h.s, 5 * h.s, h.x, 0, TAU); ctx.fill(); }
      else { ctx.strokeStyle = '#6a9a3a'; ctx.globalAlpha = 0.38; ctx.lineWidth = 2; ctx.beginPath(); for (const dx of [-6, 0, 6]) { ctx.moveTo(h.x + dx * h.s, h.y); ctx.lineTo(h.x + dx * 1.6 * h.s, h.y - 12 * h.s); } ctx.stroke(); }
    }
    ctx.restore();
  }
  ctx.save(); ctx.fillStyle = '#c9c2b2'; ctx.strokeStyle = '#8a8272'; ctx.lineWidth = 2; ctx.globalAlpha = 0.5;
  for (const s of PAS) { if (!near(s.x, s.y, 40)) continue; ctx.beginPath(); ctx.ellipse(s.x, s.y, s.r, s.r * 0.7, s.a, 0, TAU); ctx.fill(); ctx.stroke(); }
  ctx.restore();
  for (const pl of PLANCHES) if (near((pl.x0 + pl.x1) / 2, (pl.y0 + pl.y1) / 2, 600)) drawPlanche(pl, v);
  if (near(CABANE.x, CABANE.y, 320)) drawCabane(CABANE.x, CABANE.y);
  if (near(TIPI.x, TIPI.y, 260)) drawTipi(TIPI.x, TIPI.y);
  if (near(BROUETTE.x, BROUETTE.y, 220)) drawBrouette(BROUETTE.x, BROUETTE.y);
  if (near(TONNEAU.x, TONNEAU.y, 160)) drawTonneau(TONNEAU.x, TONNEAU.y);
  if (near(HOTEL.x, HOTEL.y, 200)) drawHotel(HOTEL.x, HOTEL.y);
  if (near(PANNEAU_P.x, PANNEAU_P.y, 220)) drawPanneauJardin(PANNEAU_P.x, PANNEAU_P.y);
}
function drawPlanche(pl, v) {   // une planche de légumes déjà poussés : de la terre, et une rangée de salades, de fanes ou de poireaux
  ctx.save(); ctx.globalAlpha = 0.5;
  ctx.fillStyle = 'rgba(130,90,50,0.3)'; ctx.strokeStyle = 'rgba(110,75,40,0.6)'; ctx.lineWidth = 3;
  ctx.beginPath(); roundRect(pl.x0, pl.y0, pl.x1 - pl.x0, pl.y1 - pl.y0, 18); ctx.fill(); ctx.stroke();
  const y = (pl.y0 + pl.y1) / 2;
  for (let x = pl.x0 + 50; x < pl.x1 - 20; x += 80) {
    if (x < v.x0 - 40 || x > v.x1 + 40) continue;
    drawLegume(pl.k, x, y + 14, 0.8, 1);
  }
  ctx.restore();
  txt(pl.k === 'salade' ? 'salades' : pl.k === 'carotte' ? 'carottes' : 'poireaux', pl.x0 - 70, y, 22, { color: C.pencil, alpha: 0.6, rot: -0.05 });
}
function drawCabane(x, y) {   // la cabane à outils, en planches, avec la bêche et le râteau appuyés contre
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = 0.45; ctx.lineJoin = 'round';
  ctx.fillStyle = '#9a6a3a'; ctx.strokeStyle = '#4a2e14'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-170, 150); ctx.lineTo(-170, -40); ctx.lineTo(170, -80); ctx.lineTo(170, 150); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 2; ctx.beginPath(); for (let i = -130; i < 170; i += 40) { ctx.moveTo(i, 150); ctx.lineTo(i, -40 - (i + 170) * 0.118 + 4); } ctx.stroke();   // les planches
  ctx.fillStyle = '#3f5a3a'; ctx.beginPath(); ctx.moveTo(-200, -30); ctx.lineTo(200, -78); ctx.lineTo(200, -104); ctx.lineTo(-200, -56); ctx.closePath(); ctx.fill();   // le toit de tôle verte
  ctx.fillStyle = '#6a4222'; ctx.fillRect(-60, 20, 90, 130); ctx.fillStyle = '#e8c45a'; ctx.beginPath(); ctx.arc(18, 90, 5, 0, TAU); ctx.fill();   // la porte
  ctx.fillStyle = '#cfe6f2'; ctx.fillRect(70, -10, 60, 50); ctx.strokeStyle = '#4a2e14'; ctx.lineWidth = 3; ctx.strokeRect(70, -10, 60, 50);
  ctx.beginPath(); ctx.moveTo(100, -10); ctx.lineTo(100, 40); ctx.moveTo(70, 15); ctx.lineTo(130, 15); ctx.stroke();
  ctx.strokeStyle = '#7a4e26'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-120, 150); ctx.lineTo(-90, -10); ctx.moveTo(150, 150); ctx.lineTo(186, -6); ctx.stroke();   // les manches
  ctx.fillStyle = '#8a8f98'; ctx.beginPath(); ctx.moveTo(-132, 150); ctx.lineTo(-108, 150); ctx.lineTo(-104, 112); ctx.lineTo(-128, 108); ctx.closePath(); ctx.fill();   // la bêche
  ctx.strokeStyle = '#8a8f98'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(166, -14); ctx.lineTo(208, 2); for (let i = 0; i < 6; i++) { ctx.moveTo(168 + i * 8, -12 + i * 3); ctx.lineTo(164 + i * 8, -26 + i * 3); } ctx.stroke();   // le râteau
  ctx.restore();
  txt('la cabane à outils', x, y + 190, 26, { color: POT_INK, alpha: 0.6 });
}
function drawTipi(x, y) {   // le tipi de haricots : cinq tuteurs liés en haut, et les haricots qui grimpent
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = 0.5; ctx.lineCap = 'round';
  ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 5; ctx.beginPath();
  for (const bx of [-110, -55, 0, 55, 110]) { ctx.moveTo(bx, 140); ctx.lineTo(bx * 0.08, -150); } ctx.stroke();
  ctx.strokeStyle = '#4f8a2a'; ctx.lineWidth = 2.5; ctx.beginPath();
  for (const bx of [-110, 0, 110]) for (let k = 0; k < 26; k++) { const t = k / 26, px = lerp(bx, bx * 0.08, t) + Math.sin(k * 1.3) * 8, py = lerp(140, -150, t); if (k) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
  ctx.stroke();
  ctx.fillStyle = '#5f9a3a'; for (let k = 0; k < 12; k++) { const t = (k + 0.5) / 12, bx = [-110, 0, 110][k % 3]; ctx.beginPath(); ctx.ellipse(lerp(bx, bx * 0.08, t) + 10, lerp(140, -150, t), 9, 5, 0.6, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = '#c8424a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-12, -140); ctx.lineTo(12, -134); ctx.stroke();   // la ficelle
  ctx.restore();
  txt('le tipi de haricots', x, y + 180, 24, { color: POT_INK, alpha: 0.6, rot: 0.03 });
}
function drawBrouette(x, y) {   // la brouette pleine de terre
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = 0.5; ctx.lineJoin = 'round';
  ctx.strokeStyle = '#4a4a50'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-40, 20); ctx.lineTo(-150, -10); ctx.moveTo(40, 20); ctx.lineTo(30, 60); ctx.moveTo(-30, 20); ctx.lineTo(-40, 60); ctx.stroke();
  ctx.fillStyle = '#d0603e'; ctx.strokeStyle = '#7a2e1a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-70, -40); ctx.lineTo(90, -40); ctx.lineTo(60, 24); ctx.lineTo(-50, 24); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#6a4a2a'; ctx.beginPath(); ctx.ellipse(10, -42, 78, 16, 0, Math.PI, TAU); ctx.fill();
  ctx.fillStyle = '#2e2e33'; ctx.beginPath(); ctx.arc(80, 40, 24, 0, TAU); ctx.fill(); ctx.fillStyle = '#9aa0a8'; ctx.beginPath(); ctx.arc(80, 40, 8, 0, TAU); ctx.fill();
  ctx.restore();
}
function drawTonneau(x, y) {   // le tonneau de récupération d'eau de pluie
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = 0.5;
  ctx.fillStyle = '#9a6a3a'; ctx.strokeStyle = '#4a2e14'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-50, -70); ctx.quadraticCurveTo(-66, 0, -50, 70); ctx.lineTo(50, 70); ctx.quadraticCurveTo(66, 0, 50, -70); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#4a4a50'; ctx.lineWidth = 5; for (const yy of [-44, 44]) { ctx.beginPath(); ctx.moveTo(-58, yy); ctx.lineTo(58, yy); ctx.stroke(); }
  ctx.fillStyle = 'rgba(120,180,215,0.9)'; ctx.beginPath(); ctx.ellipse(0, -70, 50, 12, 0, 0, TAU); ctx.fill();
  ctx.restore();
  txt('eau de pluie', x, y + 104, 22, { color: '#3a6a88', alpha: 0.6 });
}
function drawHotel(x, y) {   // l'hôtel à insectes : une petite maison pleine de bûchettes, de pommes de pin et de paille
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = 0.5;
  ctx.fillStyle = '#b8864a'; ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-80, 100); ctx.lineTo(-80, -40); ctx.lineTo(0, -110); ctx.lineTo(80, -40); ctx.lineTo(80, 100); ctx.closePath(); ctx.fill(); ctx.stroke();
  const cells = [['#e2b93b', -60, -30], ['#8a5a30', 0, -30], ['#6a8a3a', 60, -30], ['#c8743a', -60, 30], ['#e2b93b', 0, 30], ['#8a5a30', 60, 30]];
  for (const [c, cx, cy] of cells) { ctx.fillStyle = c; ctx.fillRect(cx - 26, cy - 24, 52, 48); ctx.strokeRect(cx - 26, cy - 24, 52, 48); ctx.fillStyle = 'rgba(46,46,51,0.5)'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(cx - 12 + (i % 2) * 24, cy - 10 + Math.floor(i / 2) * 20, 4, 0, TAU); ctx.fill(); } }
  ctx.restore();
  txt('l’hôtel à insectes', x, y + 136, 22, { color: POT_INK, alpha: 0.6, rot: -0.03 });
}
function drawPanneauJardin(x, y) {   // le panneau peint du jardin de l'école
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = 0.6;
  ctx.fillStyle = '#8a5a30'; ctx.fillRect(-8, 0, 16, 120);
  ctx.fillStyle = C.wood; ctx.strokeStyle = '#6a4224'; ctx.lineWidth = 4;
  ctx.beginPath(); roundRect(-180, -74, 360, 94, 10); ctx.fill(); ctx.stroke();
  ctx.restore();
  txt('Le jardin de l’école', x, y - 46, 30, { font: FONT_CURSIVE, weight: 400, color: '#4a2a12', alpha: 0.8 });
  txt('CE2 – CM1 · on sème le jeudi', x, y - 8, 22, { color: '#4a2a12', alpha: 0.7 });
}
// un légume, du semis au légume mûr (k : 0 rien, 0,33 deux feuilles, 0,66 des feuilles, 1 le légume)
const LEG_COL = { carotte: '#f08a2a', radis: '#e0405a', salade: '#7ac04a', potiron: '#f09a2a', tomate: '#e0403a', poireau: '#e8f0d0' };
function drawLegume(kind, x, y, k, a = 1) {
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= a; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const g = clamp(k, 0, 1), s = 0.4 + 0.6 * g;
  if (g < 0.02) { ctx.fillStyle = '#6a4a2a'; ctx.beginPath(); ctx.ellipse(0, 4, 16, 6, 0, 0, TAU); ctx.fill(); ctx.restore(); return; }
  if (kind === 'salade') {
    ctx.fillStyle = '#9ad05a'; ctx.strokeStyle = '#4f8a2a'; ctx.lineWidth = 2;
    const n = 3 + Math.floor(g * 5);
    for (let i = 0; i < n; i++) { const an = i / n * TAU; ctx.beginPath(); ctx.ellipse(Math.cos(an) * 10 * s, -8 * s + Math.sin(an) * 6 * s, 14 * s, 10 * s, an, 0, TAU); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = '#c8e88a'; ctx.beginPath(); ctx.arc(0, -10 * s, 9 * s, 0, TAU); ctx.fill();
  } else if (kind === 'potiron' || kind === 'tomate') {
    ctx.strokeStyle = '#4f8a2a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 4); ctx.quadraticCurveTo(-18 * s, -10, -26 * s, -26 * s); ctx.moveTo(0, 4); ctx.quadraticCurveTo(18 * s, -12, 24 * s, -30 * s); ctx.stroke();
    ctx.fillStyle = '#6aa83a'; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * 22 * s, -22 * s, 12 * s, 8 * s, sx * 0.6, 0, TAU); ctx.fill(); }
    if (g > 0.66) {
      const fr = (g - 0.66) / 0.34, R = (kind === 'potiron' ? 20 : 11) * (0.4 + 0.6 * fr);
      ctx.fillStyle = kind === 'potiron' ? LEG_COL.potiron : LEG_COL.tomate; ctx.strokeStyle = kind === 'potiron' ? '#a85a1a' : '#8a1e1a'; ctx.lineWidth = 2;
      if (kind === 'potiron') { for (const dx of [-0.5, 0.5, 0]) { ctx.beginPath(); ctx.ellipse(dx * R, -R * 0.6, R * 0.6, R * 0.8, 0, 0, TAU); ctx.fill(); ctx.stroke(); } }
      else for (const [dx, dy] of [[-8, -8], [8, -12], [0, 2]]) { ctx.beginPath(); ctx.arc(dx * s, dy * s, R, 0, TAU); ctx.fill(); ctx.stroke(); }
    }
  } else {   // carotte, radis, poireau : des fanes, et le haut du légume qui dépasse de la terre
    ctx.fillStyle = '#6a4a2a'; ctx.beginPath(); ctx.ellipse(0, 6, 16, 5, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = kind === 'poireau' ? '#3f7a3a' : '#5f9a3a'; ctx.lineWidth = kind === 'poireau' ? 6 * s : 2.5;
    const n = kind === 'poireau' ? 3 : 2 + Math.floor(g * 4);
    ctx.beginPath(); for (let i = 0; i < n; i++) { const an = -Math.PI / 2 + (i - (n - 1) / 2) * 0.35; ctx.moveTo(0, 0); ctx.quadraticCurveTo(Math.cos(an) * 14 * s, Math.sin(an) * 20 * s, Math.cos(an) * 26 * s, Math.sin(an) * 40 * s); } ctx.stroke();
    if (g > 0.66) {
      const fr = (g - 0.66) / 0.34;
      ctx.fillStyle = LEG_COL[kind]; ctx.strokeStyle = kind === 'poireau' ? '#9aa87a' : '#8a3a1a'; ctx.lineWidth = 2;
      if (kind === 'radis') { ctx.beginPath(); ctx.arc(0, 4, 7 + 5 * fr, 0, TAU); ctx.fill(); ctx.stroke(); }
      else if (kind === 'carotte') { ctx.beginPath(); ctx.moveTo(-8 - 3 * fr, 0); ctx.lineTo(8 + 3 * fr, 0); ctx.lineTo(0, 10 + 8 * fr); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      else { ctx.fillRect(-5 - 2 * fr, -4, 10 + 4 * fr, 14); ctx.strokeRect(-5 - 2 * fr, -4, 10 + 4 * fr, 14); }
    }
  }
  ctx.restore();
}

/* ----- les ratures du jardin ----- */
const BAVE = { every: 0.16, life: 7, max: 280, R: 20, slowP: 0.6 };
const TAUPE = { under: [1.4, 2.4], speed: 150, warn: 0.75, out: 1.7, dive: 0.35, R: 46 };
const CHEN = { segs: 7, gap: 15, wig: 4.5, bodyR: 11 };
function stepPotEnemy(e, dt, dx, dy, d, slow, hid) {
  MV.agil = e.agil; MV.x = dx / d * e.speed * slow; MV.y = dy / d * e.speed * slow;
  e.pt -= dt;
  if (e.type === 'escargot') {   // il glisse lentement en laissant sa bave derrière lui
    e.face = dx < 0 ? -1 : 1; e.crawl = (e.crawl || 0) + dt * 3;
    const k = 0.7 + 0.3 * Math.sin(e.crawl); MV.x *= k; MV.y *= k;
    e.bv = (e.bv || 0) - dt;
    if (e.bv <= 0 && !e.copie) { e.bv = BAVE.every; G.baves.push({ x: e.x - e.face * 14, y: e.y + 10, t: 0 }); if (G.baves.length > BAVE.max) G.baves.shift(); }
  } else if (e.type === 'taupe') {   // sous la page, elle file vers toi ; la terre se fendille… et elle sort sous tes pieds
    if (e.phase === 'walk') { e.phase = 'sous'; e.ghost = true; e.pt = rnd(TAUPE.under[0], TAUPE.under[1]); }
    if (e.phase === 'sous') {
      MV.x = dx / d * TAUPE.speed * slow; MV.y = dy / d * TAUPE.speed * slow; MV.agil = 5;
      if ((e.pt <= 0 && d < 520) || (e.pt <= 0.6 && d < 40)) { e.phase = 'warn'; e.pt = TAUPE.warn; AU.play('taupeGratte'); }
      else if (e.pt <= 0) e.pt = 0.4;
      e.dig = (e.dig || 0) - dt;
      if (e.dig <= 0) { e.dig = 0.12; G.parts.push({ x: e.x + rnd(-12, 12), y: e.y + rnd(-6, 6), vx: rnd(-40, 40), vy: rnd(-90, -40), life: 0.45, max: 0.45, size: rnd(2, 4), color: '#7a5230', drag: 3 }); }
    } else if (e.phase === 'warn') {
      MV.x = 0; MV.y = 0;
      if (e.pt <= 0) {
        e.phase = 'dehors'; e.ghost = false; e.pt = TAUPE.out; AU.play('taupeSort');
        const p = G.p;
        if (G.state === 'play' && (p.x - e.x) ** 2 + (p.y - e.y) ** 2 < (TAUPE.R + p.r) ** 2) hurtPlayer(e.dmg, e.x, e.y);
        for (let i = 0; i < 12; i++) { const a = rnd(TAU), s = rnd(80, 220); G.parts.push({ x: e.x, y: e.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, life: 0.6, max: 0.6, size: rnd(3, 6), color: '#7a5230', drag: 3 }); }
        G.taupis.push({ x: e.x, y: e.y + 12, t: 0 }); if (G.taupis.length > 14) G.taupis.shift();
        addText(e.x, e.y - 34, pick(['coucou !', 'taupe là !', 'bonjour la lumière !']), POT_INK, 20);
      }
    } else if (e.phase === 'dehors') {
      MV.x *= 0.15; MV.y *= 0.15;
      if (e.pt <= 0) { e.phase = 'plonge'; e.pt = TAUPE.dive; }
    } else if (e.phase === 'plonge') {
      MV.x = 0; MV.y = 0;
      if (e.pt <= 0) { e.phase = 'sous'; e.ghost = true; e.pt = rnd(TAUPE.under[0], TAUPE.under[1]); }
    }
  } else {   // la chenille : elle ondule, et son corps suit le chemin de sa tête
    const w = Math.sin(G.t * CHEN.wig + e.id) * 0.8;
    MV.x += -dy / d * e.speed * w; MV.y += dx / d * e.speed * w;
    e.face = dx < 0 ? -1 : 1;
    chenillePath(e);
  }
}
function chenillePath(e) {   // le chemin de la tête : un point tous les 5 px, de quoi poser les anneaux derrière
  if (!e.path || e.pathOwner !== e.id) { e.path = []; e.pathOwner = e.id; for (let i = 0; i < 26; i++) e.path.push({ x: e.x - i * 5 * (e.face || 1), y: e.y }); }
  const h = e.path[0];
  if ((e.x - h.x) ** 2 + (e.y - h.y) ** 2 > 25) { e.path.unshift({ x: e.x, y: e.y }); if (e.path.length > 26) e.path.pop(); }
}
function chenilleSegs(e) {   // la place des anneaux, de la tête à la queue
  const out = [];
  if (!e.path || e.pathOwner !== e.id) { for (let i = 1; i <= CHEN.segs; i++) out.push({ x: e.x - i * CHEN.gap * (e.face || 1), y: e.y + Math.sin(G.time * 5 + i) * 4 }); return out; }
  const step = CHEN.gap / 5;
  for (let i = 1; i <= CHEN.segs; i++) { const q = e.path[Math.min(e.path.length - 1, Math.round(i * step))]; out.push({ x: q.x, y: q.y }); }
  return out;
}
function potDeath(e) {
  const col = e.type === 'escargot' ? '#c8843a' : e.type === 'taupe' ? '#7a5230' : '#7ac04a';
  for (let i = 0; i < 10; i++) { const a = rnd(TAU), s = rnd(60, 200); G.parts.push({ x: e.x, y: e.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, life: 0.7, max: 0.7, size: rnd(2, 5), color: col, drag: 3 }); }
  if (e.type === 'escargot') addText(e.x, e.y - 24, 'il rentre dans sa coquille !', POT_INK, 20);
  else if (e.type === 'taupe') addText(e.x, e.y - 24, 'retour au terrier !', POT_INK, 20);
  else { addText(e.x, e.y - 24, 'un jour, je serai papillon !', '#4f8a2a', 20); if (G.papillons.length < 12) G.papillons.push({ x: e.x, y: e.y, t: 0, a: rnd(-0.6, 0.6), c: pick(['#f0b429', '#7aa8e0', '#e06aa8', '#f08a2a']) }); }
}
// la bave colle aux pattes
function potSlow(p) {
  if (!G.baves || !G.baves.length) return 1;
  const R2 = (BAVE.R + p.r * 0.4) ** 2;
  for (const b of G.baves) if ((p.x - b.x) ** 2 + (p.y - b.y) ** 2 < R2) {
    if (!G.baveSeen) { G.baveSeen = true; caption('De la bave d’escargot ! Elle colle aux pattes : contourne-la, ou fonce avec un pâté.', 3.2, 'pink'); }
    return BAVE.slowP;
  }
  return 1;
}

/* ----- le Grand Potiron ----- */
const POTIRON = { side: 430, rollWarn: 0.9, roll: 1.25, rollSpeed: 620, rollLen: 900, pepins: 9, pepinSpread: 1.2, pepinSpeed: 240, volleys: 3, volleyGap: 0.38,
  vrilles: 6, vrilleGap: 110, vrilleWarn: 0.8, vrilleStagger: 0.12, vrilleLife: 1.4, vrilleHot: 0.9, vrilleR: 40 };
function stepPotiron(e, dt, dx, dy, d, slow) {
  const enraged = e.hp < e.maxHp / 2, p = G.p;
  e.blink = Math.max(0, (e.blink || 0) - dt); e.call = Math.max(0, (e.call || 0) - dt);
  if (e.phase === 'rollWarn') {
    MV.agil = 8; MV.x = 0; MV.y = 0; e.pt -= dt; e.wob = (e.wob || 0) + dt * 18;
    if (e.pt <= 0) { e.phase = 'roll'; e.pt = POTIRON.roll; AU.play('potironRoule'); addText(e.x, e.y - 130, 'Il roule, il roule !', '#c8642a', 32); }
    return;
  }
  if (e.phase === 'roll') {   // il roule tout droit, et rebondit sur les bords de la page
    e.pt -= dt; MV.agil = 20; MV.x = Math.cos(e.ra) * POTIRON.rollSpeed; MV.y = Math.sin(e.ra) * POTIRON.rollSpeed;
    e.spinR = (e.spinR || 0) + dt * POTIRON.rollSpeed / e.r * (Math.cos(e.ra) >= 0 ? 1 : -1);
    if ((e.x < e.r + 10 && Math.cos(e.ra) < 0) || (e.x > WORLD.w - e.r - 10 && Math.cos(e.ra) > 0)) { e.ra = Math.PI - e.ra; AU.play('potironBoum'); G.cam.shake = Math.max(G.cam.shake, 6); }
    if ((e.y < e.r + 10 && Math.sin(e.ra) < 0) || (e.y > WORLD.h - e.r - 10 && Math.sin(e.ra) > 0)) { e.ra = -e.ra; AU.play('potironBoum'); G.cam.shake = Math.max(G.cam.shake, 6); }
    e.dust = (e.dust || 0) - dt;
    if (e.dust <= 0) { e.dust = 0.05; G.parts.push({ x: e.x + rnd(-30, 30), y: e.y + e.r * 0.8, vx: rnd(-50, 50), vy: rnd(-80, -20), life: 0.5, max: 0.5, size: rnd(3, 6), color: '#8a6a3a', drag: 3 }); }
    if (e.pt <= 0) {
      if (e.rolls > 1) { e.rolls--; e.phase = 'rollWarn'; e.pt = POTIRON.rollWarn * 0.75; e.ra = Math.atan2(p.y - e.y, p.x - e.x); }
      else { e.phase = 'walk'; e.atk = enraged ? 1.4 : 2; }
    }
    return;
  }
  const ax = clamp(p.x + (e.x >= p.x ? 1 : -1) * POTIRON.side, 160, WORLD.w - 160), ay = clamp(p.y - 30, 200, WORLD.h - 160), adx = ax - e.x, ady = ay - e.y, ad = Math.hypot(adx, ady) || 1;
  const sp = e.speed * slow * Math.min(5, ad / 90);
  MV.agil = e.agil; MV.x = adx / ad * sp; MV.y = ady / ad * sp;
  if (d < 240) { MV.x -= dx / d * e.speed; MV.y -= dy / d * e.speed; }
  e.spinR = lerp(e.spinR || 0, 0, Math.min(1, dt * 3));
  if (e.volley > 0) {   // les pépins partent par volées, en éventail
    e.volleyT -= dt;
    if (e.volleyT <= 0) {
      e.volley--; e.volleyT = POTIRON.volleyGap; e.blink = 0.3;
      const n = POTIRON.pepins + (enraged ? 2 : 0), a0 = Math.atan2(dy, dx), sp2 = POTIRON.pepinSpeed * (enraged ? 1.1 : 1);
      for (let i = 0; i < n; i++) { const a = a0 + (i / (n - 1) - 0.5) * POTIRON.pepinSpread + (e.volley % 2 ? 0.06 : -0.06); G.ebul.push({ x: e.x + Math.cos(a) * 70, y: e.y + Math.sin(a) * 70, vx: Math.cos(a) * sp2, vy: Math.sin(a) * sp2, life: 4, pepin: true, a }); }
      AU.play('pepin');
    }
  }
  e.atk -= dt; if (e.atk > 0) return;
  e.atkN++;
  const m = e.atkN % 3;
  if (m === 1) {   // il roule : sa course est annoncée, puis il fonce (deux fois en colère)
    e.phase = 'rollWarn'; e.pt = POTIRON.rollWarn; e.rolls = enraged ? 2 : 1;
    e.ra = Math.atan2(p.y + p.vy * 0.3 - e.y, p.x + p.vx * 0.3 - e.x);
    addText(e.x, e.y - 130, 'Attention, je roule !', C.red, 30);
    if (!G.rouleSeen) { G.rouleSeen = true; caption('Le Grand Potiron va rouler : sors de la ligne rouge !', 3, 'pink'); }
  } else if (m === 2) {   // les pépins
    e.volley = POTIRON.volleys + (enraged ? 1 : 0); e.volleyT = 0.2; e.atk = enraged ? 2.4 : 3;
    addText(e.x, e.y - 130, 'Ptou, ptou, ptou !', '#a85a1a', 30);
  } else {   // les vrilles : la terre se fendille en ligne jusqu'à toi, puis des vrilles jaillissent
    e.atk = enraged ? 2.6 : 3.2; e.call = 1;
    const base = Math.atan2(dy, dx), lines = enraged ? [-0.32, 0.32] : [0];
    for (const off of lines) {
      const a = base + off;
      for (let i = 0; i < POTIRON.vrilles; i++) {
        const r = 150 + i * POTIRON.vrilleGap, x = clamp(e.x + Math.cos(a) * r, 30, WORLD.w - 30), y = clamp(e.y + Math.sin(a) * r, 30, WORLD.h - 30);
        G.vrilles.push({ x, y, t: -i * POTIRON.vrilleStagger, hit: false, rot: rnd(TAU) });
      }
    }
    AU.play('vrilleGratte');
    addText(e.x, e.y - 130, 'Poussez, mes vrilles !', '#4f8a2a', 30);
    if (!G.vrilleSeen) { G.vrilleSeen = true; caption('La terre se fendille : des vrilles vont jaillir ! Écarte-toi de la ligne.', 3.2, 'pink'); }
    if (enraged && countType('chenille') < 5) {
      for (let i = 0; i < 2; i++) { const an = i * Math.PI + e.atkN, c = spawnEnemy('chenille', clamp(e.x + Math.cos(an) * 160, 40, WORLD.w - 40), clamp(e.y + Math.sin(an) * 160, 40, WORLD.h - 40)); c.pt = 1; }
      G.potAppels = (G.potAppels || 0) + 1;
    }
  }
}
function stepPotFx(dt) {
  if (!G.baves) return;
  const p = G.p;
  for (const b of G.baves) b.t += dt;
  while (G.baves.length && G.baves[0].t > BAVE.life) G.baves.shift();
  for (const t of G.taupis) t.t += dt;
  for (const f of G.papillons) f.t += dt;
  G.papillons = G.papillons.filter(f => f.t < 3);
  for (const v of G.vrilles) {
    v.t += dt;
    const hot = v.t > POTIRON.vrilleWarn && v.t < POTIRON.vrilleWarn + POTIRON.vrilleHot;
    if (hot && !v.hit && G.state === 'play' && (p.x - v.x) ** 2 + (p.y - v.y) ** 2 < (POTIRON.vrilleR + p.r) ** 2) { v.hit = true; hurtPlayer(1, v.x, v.y); }
    if (!v.burst && v.t > POTIRON.vrilleWarn) { v.burst = true; AU.play('vrille'); for (let i = 0; i < 6; i++) { const a = rnd(TAU), s = rnd(60, 160); G.parts.push({ x: v.x, y: v.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 50, life: 0.5, max: 0.5, size: rnd(2, 5), color: '#7a5230', drag: 3 }); } }
  }
  G.vrilles = G.vrilles.filter(v => v.t < POTIRON.vrilleWarn + POTIRON.vrilleLife);
  // le corps de la chenille pique aussi
  if (G.state === 'play' && p.inv <= 0) for (const e of G.enemies) {
    if (e.type !== 'chenille' || e.dead || Math.abs(e.x - p.x) > 160 || Math.abs(e.y - p.y) > 160) continue;
    for (const s of chenilleSegs(e)) if ((p.x - s.x) ** 2 + (p.y - s.y) ** 2 < (CHEN.bodyR + p.r - 2) ** 2) { hurtPlayer(1, s.x, s.y); break; }
  }
}
function potDanger(x, y) {
  let s = 0;
  for (const e of G.enemies) {
    if (e.type === 'taupe' && e.phase === 'warn') { const dd = Math.hypot(x - e.x, y - e.y); if (dd < 150) s += 1100 / Math.max(10, dd); }
    else if (e.type === 'potiron' && e.phase === 'rollWarn') {
      const c = Math.cos(e.ra), si = Math.sin(e.ra);
      if (Math.abs(e.x - x) < 1100 && Math.abs(e.y - y) < 1100) s += 1800 / Math.pow(Math.max(10, segDist(x, y, e.x, e.y, e.x + c * POTIRON.rollLen, e.y + si * POTIRON.rollLen) - 60), 1.2);
    } else if (e.type === 'chenille' && Math.abs(e.x - x) < 200 && Math.abs(e.y - y) < 200) {
      for (const g of chenilleSegs(e)) { const dd = Math.hypot(x - g.x, y - g.y); if (dd < 80) s += 300 / Math.max(10, dd); }
    }
  }
  for (const v of G.vrilles) if (v.t < POTIRON.vrilleWarn + POTIRON.vrilleHot) { const dd = Math.hypot(x - v.x, y - v.y); if (dd < 130) s += 900 / Math.max(10, dd); }
  return s;
}

/* ----- dessin ----- */
function drawEscargotForme(face, crawl, fl) {   // un escargot : sa coquille en spirale, ses cornes et leurs yeux
  ctx.save(); ctx.scale(face, 1); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const st = Math.sin(crawl) * 2;
  ctx.fillStyle = fl ? '#ffb0b0' : '#d8c8a8'; ctx.strokeStyle = '#7a6a4a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-24, 12); ctx.quadraticCurveTo(0, 16 + st, 24 + st, 10); ctx.quadraticCurveTo(30, 0, 22, -4); ctx.lineTo(-20, 6); ctx.closePath(); ctx.fill(); ctx.stroke();   // le pied
  ctx.beginPath(); ctx.moveTo(20, -2); ctx.lineTo(26 + st, -22); ctx.moveTo(24, -2); ctx.lineTo(34 + st, -18); ctx.stroke();   // les cornes
  ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(26 + st, -23, 2.6, 0, TAU); ctx.arc(34 + st, -19, 2.6, 0, TAU); ctx.fill();
  ctx.fillStyle = fl ? '#ff9aa0' : '#c8843a'; ctx.strokeStyle = '#6a3a12'; ctx.lineWidth = 2.5;   // la coquille
  ctx.beginPath(); ctx.arc(-4, -4, 16, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 2; ctx.beginPath(); for (let k = 0; k < 30; k++) { const a = k * 0.42, r = 1 + k * 0.48; const px = -4 + Math.cos(a) * r, py = -4 + Math.sin(a) * r; if (k) ctx.lineTo(px, py); else ctx.moveTo(px, py); } ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(-10, -12, 5, 3, -0.6, 0, TAU); ctx.fill();
  ctx.restore();
}
function drawTaupeForme(out, fl, face) {   // une taupe de velours noir, son nez rose, ses grosses mains de pelleteuse
  ctx.save(); ctx.scale(face, 1); ctx.lineCap = 'round';
  const k = clamp(out, 0, 1);
  ctx.fillStyle = '#7a5230'; ctx.beginPath(); ctx.ellipse(0, 14, 34, 12, 0, 0, TAU); ctx.fill();   // la terre retournée
  ctx.save(); ctx.beginPath(); ctx.rect(-50, -60, 100, 70); ctx.clip(); ctx.translate(0, (1 - k) * 40);
  ctx.fillStyle = fl ? '#a06a6a' : '#3a3540'; ctx.strokeStyle = '#1e1a22'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, -8, 20, 24, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f2a0b0'; ctx.strokeStyle = '#b8606e';
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 22, 0, 9, 7, s * 0.5, 0, TAU); ctx.fill(); ctx.stroke(); }   // les mains
  ctx.beginPath(); ctx.ellipse(0, -2, 6, 5, 0, 0, TAU); ctx.fill(); ctx.stroke();   // le nez
  ctx.strokeStyle = '#e8e0f0'; ctx.lineWidth = 1; ctx.beginPath(); for (const s of [-1, 1]) for (let i = -1; i <= 1; i++) { ctx.moveTo(s * 5, -1 + i * 2); ctx.lineTo(s * 16, -3 + i * 4); } ctx.stroke();   // les moustaches
  ctx.strokeStyle = '#e8e0f0'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(-7, -14, 3, Math.PI * 1.1, Math.PI * 1.9); ctx.arc(7, -14, 3, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();   // les petits yeux plissés
  ctx.restore();
  ctx.fillStyle = '#6a4424'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(-26 + i * 13, 8 + (i % 2) * 3, 6, 0, TAU); ctx.fill(); }   // les mottes
  ctx.restore();
}
function drawMotte(e) {   // la taupe sous la page : une bosse de terre qui avance
  const w = Math.sin(G.time * 14 + (e.id || 0)) * 2;
  ctx.fillStyle = '#7a5230'; ctx.strokeStyle = '#4a2e14'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, 4, 22 + w, 12, 0, Math.PI, TAU); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#6a4424'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-10 + i * 10, -4 - (i % 2) * 4 + w, 4, 0, TAU); ctx.fill(); }
}
function drawChenilleCorps(e, fl) {   // les anneaux verts à pois jaunes, de la queue à la tête
  const segs = chenilleSegs(e);
  for (let i = segs.length - 1; i >= 0; i--) {
    const s = segs[i], x = s.x - e.x, y = s.y - e.y, r = CHEN.bodyR - i * 0.5;
    ctx.strokeStyle = '#3f6a1a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 4, y + r - 2); ctx.lineTo(x - 5, y + r + 5); ctx.moveTo(x + 4, y + r - 2); ctx.lineTo(x + 5, y + r + 5); ctx.stroke();
    ctx.fillStyle = fl ? '#ffb0b0' : i % 2 ? '#8ac84a' : '#7ab83a'; ctx.beginPath(); ctx.arc(x, y - Math.abs(Math.sin(G.time * 6 + i)) * 3, r, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f0d040'; ctx.beginPath(); ctx.arc(x + 2, y - 4, 2.4, 0, TAU); ctx.fill();
  }
}
function drawChenilleTete(face, fl) {
  ctx.save(); ctx.scale(face, 1);
  ctx.fillStyle = fl ? '#ff9aa0' : '#9ad05a'; ctx.strokeStyle = '#3f6a1a'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(0, 0, 15, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(2, -13); ctx.quadraticCurveTo(4, -26, -4, -30); ctx.moveTo(8, -12); ctx.quadraticCurveTo(14, -24, 10, -30); ctx.stroke();   // les antennes
  ctx.fillStyle = '#f0d040'; ctx.beginPath(); ctx.arc(-4, -30, 3, 0, TAU); ctx.arc(10, -30, 3, 0, TAU); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(5, -3, 5, 0, TAU); ctx.fill(); ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(7, -3, 2.4, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#3f6a1a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(6, 5, 5, 0.2, Math.PI - 0.4); ctx.stroke();   // le sourire gourmand
  ctx.restore();
}
function drawPotEnemy(e, fr, fl) {
  if (e.type === 'escargot') drawEscargotForme(e.face || 1, e.crawl || 0, fl);
  else if (e.type === 'taupe') {
    if (e.phase === 'sous') drawMotte(e);
    else if (e.phase === 'warn') {   // la terre se fendille : un cercle rouge en pointillés
      const k = 1 - Math.max(0, e.pt) / TAUPE.warn;
      ctx.save(); ctx.strokeStyle = C.red; ctx.globalAlpha = 0.35 + 0.35 * Math.sin(G.time * 24); ctx.setLineDash([8, 7]); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, TAUPE.R, 0, TAU); ctx.stroke(); ctx.restore();
      ctx.strokeStyle = '#4a2e14'; ctx.lineWidth = 2.5; ctx.beginPath();
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + e.id; ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 14 * k + Math.cos(a + 0.5) * 6 * k, Math.sin(a) * 14 * k); ctx.lineTo(Math.cos(a) * 30 * k, Math.sin(a) * 30 * k); } ctx.stroke();
      drawMotte(e);
    } else {
      const out = e.phase === 'dehors' ? Math.min(1, (TAUPE.out - e.pt) / 0.15) : Math.max(0, e.pt / TAUPE.dive);
      drawTaupeForme(out, fl, (G.p.x < e.x) ? -1 : 1);
    }
  } else { drawChenilleCorps(e, fl); ctx.translate(0, -Math.abs(Math.sin(G.time * 6)) * 3); drawChenilleTete(e.face || 1, fl); }
}
// le Grand Potiron : une grosse citrouille côtelée, sa tige en tire-bouchon, sa feuille, ses vrilles et un sourire en coin
function drawPotiron(e, fr, fl) {
  const enraged = e.hp < e.maxHp / 2, R = 92, wob = e.phase === 'rollWarn' ? Math.sin(e.wob || 0) * 0.08 : 0;
  ctx.fillStyle = 'rgba(46,46,51,0.15)'; ctx.beginPath(); ctx.ellipse(0, R * 0.92, R * 1.05, 18, 0, 0, TAU); ctx.fill();
  if (e.phase === 'rollWarn') {   // la course annoncée, en pointillés rouges
    ctx.save(); ctx.rotate(e.ra || 0); ctx.strokeStyle = C.red; ctx.globalAlpha = 0.4 + 0.3 * Math.sin(G.time * 22); ctx.setLineDash([16, 12]); ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(R, -R * 0.7); ctx.lineTo(POTIRON.rollLen, -R * 0.7); ctx.moveTo(R, R * 0.7); ctx.lineTo(POTIRON.rollLen, R * 0.7); ctx.stroke(); ctx.restore();
  }
  ctx.save(); ctx.rotate((e.spinR || 0) + wob); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const body = fl ? '#ffb07a' : enraged ? '#f07a2a' : '#f09a2a', dark = '#a8501a';
  ctx.fillStyle = body; ctx.strokeStyle = dark; ctx.lineWidth = 5;
  for (const [dx, w] of [[-0.62, 0.5], [0.62, 0.5], [-0.3, 0.55], [0.3, 0.55], [0, 0.58]]) { ctx.beginPath(); ctx.ellipse(dx * R, 0, R * w, R * 0.86, 0, 0, TAU); ctx.fill(); ctx.stroke(); }   // les côtes
  ctx.fillStyle = 'rgba(255,240,200,0.35)'; ctx.beginPath(); ctx.ellipse(-R * 0.35, -R * 0.45, R * 0.18, R * 0.3, -0.4, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#5a7a2a'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(0, -R * 0.8); ctx.quadraticCurveTo(-8, -R * 1.05, 10, -R * 1.18); ctx.stroke();   // la tige
  ctx.fillStyle = '#6aa83a'; ctx.strokeStyle = '#3f6a1a'; ctx.lineWidth = 3;   // la feuille
  ctx.beginPath(); ctx.moveTo(8, -R * 0.95); ctx.quadraticCurveTo(R * 0.6, -R * 1.4, R * 0.95, -R * 0.95); ctx.quadraticCurveTo(R * 0.5, -R * 0.8, 8, -R * 0.95); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#4f8a2a'; ctx.lineWidth = 3; ctx.beginPath();   // une vrille en tire-bouchon
  for (let k = 0; k < 40; k++) { const t = k / 40, a = t * 14, px = -R * 0.2 - t * R * 0.7 + Math.cos(a) * 9, py = -R * 0.9 - t * R * 0.25 + Math.sin(a) * 9; if (k) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
  ctx.stroke();
  // le visage, dessiné au crayon
  const lk = Math.atan2(G.p.y - e.y, G.p.x - e.x) - (e.spinR || 0), eyeOpen = e.blink > 0 ? 0.2 : 1;
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#4a2a12'; ctx.lineWidth = 3.5;
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.ellipse(s * R * 0.32, -R * 0.15, 15, 19 * eyeOpen, 0, 0, TAU); ctx.fill(); ctx.stroke();
    if (eyeOpen > 0.5) { ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(s * R * 0.32 + Math.cos(lk) * 6, -R * 0.15 + Math.sin(lk) * 7, 7, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffffff'; }
  }
  if (enraged) { ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-R * 0.48, -R * 0.48); ctx.lineTo(-R * 0.16, -R * 0.36); ctx.moveTo(R * 0.48, -R * 0.48); ctx.lineTo(R * 0.16, -R * 0.36); ctx.stroke(); }
  const open = e.volley > 0 || e.blink > 0 ? 1 : e.call > 0 ? 0.6 : 0;
  ctx.fillStyle = '#6a2a12'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-R * 0.4, R * 0.25); ctx.quadraticCurveTo(0, R * (0.45 + open * 0.3), R * 0.4, R * 0.25); ctx.quadraticCurveTo(0, R * (0.33 + open * 0.1), -R * 0.4, R * 0.25); ctx.closePath(); ctx.fill(); ctx.stroke();
  if (open) { ctx.fillStyle = '#f0e0a0'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(-R * 0.15 + i * R * 0.15, R * 0.46, 4, 6, 0.3, 0, TAU); ctx.fill(); } }   // des pépins sur la langue
  ctx.restore();
}
function drawPotUnder() {   // la bave qui brille, et les taupinières
  if (!G.baves) return;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const hw = W / 2 / ZOOM + 40, hh = H / 2 / ZOOM + 40, cx = G.cam.x, cy = G.cam.y;   // seulement ce qui est à l'écran
  let prev = null;
  for (const b of G.baves) {
    const a = 1 - b.t / BAVE.life;
    if (Math.abs(b.x - cx) > hw || Math.abs(b.y - cy) > hh) { prev = b; continue; }
    if (prev && (prev.x - b.x) ** 2 + (prev.y - b.y) ** 2 < 900) {
      ctx.strokeStyle = 'rgba(190,210,230,' + (0.55 * a).toFixed(3) + ')'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(prev.x, prev.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.6 * a).toFixed(3) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(prev.x, prev.y - 3); ctx.lineTo(b.x, b.y - 3); ctx.stroke();
    }
    prev = b;
  }
  for (const t of G.taupis) {   // une taupinière qui reste sur la page
    const a = Math.min(1, t.t * 3) * 0.7;
    ctx.globalAlpha = a; ctx.fillStyle = '#7a5230'; ctx.strokeStyle = '#4a2e14'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(t.x, t.y, 30, 16, 0, Math.PI, TAU); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#6a4424'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(t.x - 16 + i * 11, t.y - 8 - (i % 2) * 5, 5, 0, TAU); ctx.fill(); }
  }
  ctx.globalAlpha = 1;
  for (const v of G.vrilles) {   // la terre qui se fendille avant que la vrille jaillisse
    if (v.t < 0) continue;
    if (v.t < POTIRON.vrilleWarn) {
      const k = v.t / POTIRON.vrilleWarn;
      ctx.strokeStyle = C.red; ctx.globalAlpha = 0.3 + 0.35 * Math.sin(G.time * 22); ctx.setLineDash([8, 7]); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(v.x, v.y, POTIRON.vrilleR, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      ctx.globalAlpha = 0.7; ctx.strokeStyle = '#4a2e14'; ctx.lineWidth = 2; ctx.beginPath();
      for (let i = 0; i < 5; i++) { const a = v.rot + i / 5 * TAU; ctx.moveTo(v.x, v.y); ctx.lineTo(v.x + Math.cos(a) * 26 * k, v.y + Math.sin(a) * 26 * k); } ctx.stroke(); ctx.globalAlpha = 1;
    }
  }
  ctx.restore();
}
function drawPotFx() {
  for (const b of G.ebul) {
    if (!b.pepin) continue;
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a || 0);   // un pépin de courge
    ctx.fillStyle = '#f4e6b8'; ctx.strokeStyle = '#a8864a'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(0, 0, 9, 5.5, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  for (const v of G.vrilles) {   // la vrille qui jaillit et s'enroule
    const t = v.t - POTIRON.vrilleWarn;
    if (t < 0) continue;
    const grow = Math.min(1, t / 0.18), fade = clamp((POTIRON.vrilleLife - t) / 0.4, 0, 1);
    ctx.save(); ctx.translate(v.x, v.y); ctx.globalAlpha = fade; ctx.lineCap = 'round';
    ctx.fillStyle = '#7a5230'; ctx.beginPath(); ctx.ellipse(0, 8, 26, 9, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#4f8a2a'; ctx.lineWidth = 6; ctx.beginPath();
    for (let k = 0; k <= 30; k++) { const q = k / 30 * grow, a = q * 12 + v.rot, px = Math.cos(a) * 12 * q, py = 6 - q * 70 + Math.sin(a) * 5; if (k) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
    ctx.stroke();
    ctx.fillStyle = '#6aa83a'; ctx.beginPath(); ctx.ellipse(10, -30 * grow, 10, 6, 0.5, 0, TAU); ctx.fill();
    ctx.restore();
  }
  for (const f of G.papillons) {   // la chenille biffée s'envole en papillon (un jour…)
    const a = clamp((3 - f.t) / 0.6, 0, 1), fl = Math.abs(Math.sin(f.t * 16));
    const x = f.x + Math.sin(f.t * 3) * 30 + f.a * f.t * 80, y = f.y - f.t * 90;
    ctx.save(); ctx.translate(x, y); ctx.globalAlpha = a; ctx.fillStyle = f.c; ctx.strokeStyle = C.graphite; ctx.lineWidth = 1.5;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 9 * fl, -4, 9 * fl + 1, 7, s * 0.4, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(s * 7 * fl, 6, 6 * fl + 1, 5, -s * 0.4, 0, TAU); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = C.graphite; ctx.fillRect(-1.5, -8, 3, 18);
    ctx.restore();
  }
}
