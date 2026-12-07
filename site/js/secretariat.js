'use strict';
// Chapitre XXI (itération 40) : le secrétariat de l'école, le « cahier de bureau » promis depuis la photocopieuse.
// C'est d'ici que les six machines s'échappent. Une page à petits carreaux sur papier à en-tête, avec ses casiers,
// sa pendule, son vieux téléphone et sa plante verte. Des rouleaux de scotch qui collent la page, des élastiques
// qui se tirent tout seuls, des blocs de post-it qui se collent… sur ton écran, et le Grand Classeur,
// qui range tout dans ses anneaux et appelle les machines à la rescousse.

const NOTES_SEC = [
  { x: WORLD.w / 2, y: -150, t: '— carnet n° 15 · chapitre XXI : le secrétariat —', r: -0.02 },
  { x: WORLD.w * 0.72, y: -96, t: 'ajouté : la machine à écrire', r: 0.025 },
  { x: WORLD.w + 175, y: WORLD.h * 0.3, t: 'ici, plus tard :', r: 0.06 },
  { x: WORLD.w + 190, y: WORLD.h * 0.3 + 46, t: 'le téléphone qui sonne ? → et la cantine !', r: 0.04 },
  { x: -185, y: WORLD.h * 0.45, t: 'frappez', r: -0.07 },
  { x: -175, y: WORLD.h * 0.45 + 44, t: 'avant', r: -0.05 },
  { x: -160, y: WORLD.h * 0.45 + 88, t: 'd’entrer', r: -0.04 },
  { x: WORLD.w * 0.28, y: WORLD.h + 140, t: 'les six machines rentrent enfin à la maison', r: 0.03 },
  { x: WORLD.w * 0.7, y: WORLD.h + 150, t: 'quarantième passage !', r: -0.03 },
  { x: WORLD.w + 165, y: WORLD.h * 0.78, t: 'courrier départ', r: 0.08 },
  { x: -170, y: WORLD.h * 0.15, t: 'en trois exemplaires', r: 0.05 },
  { x: WORLD.w * 0.3, y: -96, t: 'un quinzième cahier', r: -0.02 }
];
const DICTEES_SEC = ['FICHE', 'STYLO', 'TAMPON', 'AGRAFE', 'DOSSIER', 'COURRIER', 'REGISTRE', 'ENVELOPPE', 'PHOTOCOPIE', 'CALCULATRICE'];
const SEC_TYPES = new Set(['scotch', 'elastique', 'postit']);
Object.assign(ETYPES, {
  scotch: { r: 17, hp: 10, speed: 54, dmg: 1, xp: 3, agil: 1.6 },
  elastique: { r: 14, hp: 7, speed: 66, dmg: 1, xp: 3, agil: 2.4 },
  postit: { r: 18, hp: 12, speed: 46, dmg: 1, xp: 4, agil: 1.8 },
  classeur: { r: 100, hp: 1900, speed: 40, dmg: 2, xp: 300, agil: 1.2, boss: true }
});
const enSec = () => CH().paper === 'secretariat';

CHAPTERS.push({
  num: 'XXI', name: 'Le secrétariat', done: 'Le secrétariat : tout est classé !', paper: 'secretariat', notes: NOTES_SEC, dictees: DICTEES_SEC,
  intro: 'Chapitre XXI : le secrétariat. C’est d’ici que les machines s’échappent… et elles sont toutes rentrées.', boss: 'classeur', bossName: 'Le Grand Classeur',
  bossIntro: 'Clac ! Le Grand Classeur ouvre ses anneaux !', bossBack: 'Le Grand Classeur revient, avec un nouvel intercalaire.', bossSound: 'boss21',
  scale: 82, rateOff: 280, rateCap: 22.5, waveCap: 'Tout le courrier arrive d’un coup !',
  meet: {
    scotch: 'Nouveau : le rouleau de scotch. Il se déroule à toute allure : son ruban colle aux pattes… et aux ratures !',
    elastique: 'Nouveau : l’élastique. Il se tend, se tend… et se tire tout seul en ligne droite !',
    postit: 'Nouveau : le bloc de post-it. Ses petits mots se collent sur ton écran : fais un pâté pour les décoller !'
  },
  pick(t, r) {
    if (t > 8 && r < 0.15 && countType('elastique') < 10) return 'elastique';
    if (t > 28 && r < 0.23 && countType('scotch') < 6) return 'scotch';
    if (t > 70 && r < 0.28 && countType('postit') < 4) return 'postit';
    if (t > 15 && r < 0.5) return 'biffure';
    return 'gribouillis';
  },
  wave(t, i) { return i % 4 === 0 ? 'elastique' : i % 4 === 2 && t > 60 ? 'scotch' : i % 4 === 1 ? 'elastique' : 'gribouillis'; }
});
VOISIN_SAYS.secretariat = ['On n’a pas le droit d’entrer ici, normalement…', 'Tu crois que la secrétaire a des bonbons ?', 'Elles sont toutes là, les machines !', 'J’ai un post-it sur le nez.'];

/* ----- la page : papier à en-tête, petits carreaux, casiers, pendule, téléphone et plante verte ----- */
const CASIERS_SEC = [{ x: 620, y: 520 }, { x: 2450, y: 1500 }];
const PENDULE_SEC = { x: 2060, y: 420 }, PHONE_SEC = { x: 1180, y: 1560 }, PLANTE_SEC = { x: 2720, y: 680 }, TAMPONS_SEC = { x: 420, y: 1350 };
const SEC_INK = '#2c4f7c';
function drawSecretariat(v) {
  const x0 = Math.max(0, v.x0), x1 = Math.min(WORLD.w, v.x1), y0 = Math.max(0, v.y0), y1 = Math.min(WORLD.h, v.y1);
  if (x1 <= x0 || y1 <= y0) return;
  ctx.fillStyle = 'rgba(214,228,240,0.32)'; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);   // un papier bleuté, comme un formulaire
  ctx.strokeStyle = 'rgba(80,120,170,0.2)'; ctx.lineWidth = 1 / ZOOM; ctx.beginPath();   // les petits carreaux
  const g = SQ / 4;
  for (let x = Math.ceil(x0 / g) * g; x <= x1; x += g) { ctx.moveTo(x, y0); ctx.lineTo(x, y1); }
  for (let y = Math.ceil(y0 / g) * g; y <= y1; y += g) { ctx.moveTo(x0, y); ctx.lineTo(x1, y); }
  ctx.stroke();
  ctx.strokeStyle = C.margin; ctx.globalAlpha = 0.55; ctx.lineWidth = 2.2 / ZOOM;
  ctx.beginPath(); ctx.moveTo(MARGIN_X, y0); ctx.lineTo(MARGIN_X, y1); ctx.stroke(); ctx.globalAlpha = 1;
  if (v.y0 < 360) drawEnTete();
  const near = (x, y, m) => x + m > v.x0 && x - m < v.x1 && y + m > v.y0 && y - m < v.y1;
  CASIERS_SEC.forEach((c, i) => { if (near(c.x, c.y, 260)) drawCasiers(c.x, c.y, i); });
  if (near(PENDULE_SEC.x, PENDULE_SEC.y, 140)) drawPendule(PENDULE_SEC.x, PENDULE_SEC.y);
  if (near(PHONE_SEC.x, PHONE_SEC.y, 160)) drawTelephone(PHONE_SEC.x, PHONE_SEC.y);
  if (near(PLANTE_SEC.x, PLANTE_SEC.y, 180)) drawPlante(PLANTE_SEC.x, PLANTE_SEC.y);
  if (near(TAMPONS_SEC.x, TAMPONS_SEC.y, 170)) drawPorteTampons(TAMPONS_SEC.x, TAMPONS_SEC.y);
}
function drawEnTete() {   // l'en-tête du papier officiel, avec sa petite plume
  txt('Le secrétariat de l’école', WORLD.w / 2, 190, 70, { font: FONT_CURSIVE, weight: 400, color: SEC_INK, alpha: 0.5 });
  ctx.save(); ctx.globalAlpha = 0.4; ctx.strokeStyle = SEC_INK; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(WORLD.w / 2 - 420, 262); ctx.lineTo(WORLD.w / 2 + 420, 262); ctx.stroke();
  ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(WORLD.w / 2 - 420, 270); ctx.lineTo(WORLD.w / 2 + 420, 270); ctx.stroke();
  ctx.translate(MARGIN_X + 150, 170); ctx.rotate(-0.6); ctx.fillStyle = SEC_INK;   // la plume du blason
  ctx.beginPath(); ctx.moveTo(0, -50); ctx.quadraticCurveTo(24, -10, 4, 40); ctx.lineTo(-4, 40); ctx.quadraticCurveTo(-24, -10, 0, -50); ctx.fill();
  ctx.restore();
  txt('École de la Plume · 1, rue des Pleins et des Déliés', MARGIN_X + 260, 160, 24, { align: 'left', color: SEC_INK, alpha: 0.5 });
  txt('Réf. : itération XL', MARGIN_X + 260, 196, 22, { align: 'left', color: SEC_INK, alpha: 0.45 });
}
function drawCasiers(x, y, k) {   // les casiers du courrier, une case par classe
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = 0.42; ctx.lineJoin = 'round';
  ctx.fillStyle = '#d9c3a0'; ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 4; ctx.fillRect(-200, -120, 400, 240); ctx.strokeRect(-200, -120, 400, 240);
  ctx.lineWidth = 3; ctx.beginPath();
  for (let i = 1; i < 5; i++) { ctx.moveTo(-200 + i * 80, -120); ctx.lineTo(-200 + i * 80, 120); }
  for (let j = 1; j < 3; j++) { ctx.moveTo(-200, -120 + j * 80); ctx.lineTo(200, -120 + j * 80); }
  ctx.stroke();
  for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) {   // des lettres qui dépassent
    if ((i * 3 + j + k) % 3 === 0) continue;
    const cx = -200 + i * 80 + 40, cy = -120 + j * 80 + 46;
    ctx.fillStyle = (i + j + k) % 2 ? '#fffdf4' : '#f6e7a8'; ctx.fillRect(cx - 26, cy - 22, 52, 30);
    ctx.strokeStyle = C.pencil; ctx.lineWidth = 1.2; ctx.strokeRect(cx - 26, cy - 22, 52, 30);
    ctx.beginPath(); ctx.moveTo(cx - 26, cy - 22); ctx.lineTo(cx, cy - 6); ctx.lineTo(cx + 26, cy - 22); ctx.stroke();
  }
  ctx.restore();
  ['CP', 'CE1', 'CE2', 'CM1', 'CM2'].forEach((l, i) => txt(l, x - 160 + i * 80, y + 146, 22, { color: C.pencil, alpha: 0.6 }));
}
function drawPendule(x, y) {   // la pendule du secrétariat : elle marque toujours 3 heures
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = 0.5;
  ctx.fillStyle = '#fffdf4'; ctx.strokeStyle = C.graphite; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 90, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 3; ctx.beginPath();
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ctx.moveTo(Math.cos(a) * 70, Math.sin(a) * 70); ctx.lineTo(Math.cos(a) * 80, Math.sin(a) * 80); }
  ctx.stroke();
  ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(48, 0); ctx.moveTo(0, 0); ctx.lineTo(0, -66); ctx.stroke();
  const s = (G.time * 0.5) % 1 * TAU - Math.PI / 2;   // la trotteuse
  ctx.strokeStyle = C.red; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(s) * 74, Math.sin(s) * 74); ctx.stroke();
  ctx.restore();
  txt('le Grand Classeur passe à 3 h', x, y + 126, 24, { color: C.pencil, alpha: 0.55 });
}
function drawTelephone(x, y) {   // un vieux téléphone à cadran
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = 0.48; ctx.lineJoin = 'round';
  ctx.fillStyle = '#b8323a'; ctx.strokeStyle = '#5a1a1a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-110, 70); ctx.lineTo(-80, -20); ctx.lineTo(80, -20); ctx.lineTo(110, 70); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); roundRect(-130, -70, 260, 46, 22); ctx.fill(); ctx.stroke();   // le combiné
  ctx.fillStyle = '#fffdf4'; ctx.beginPath(); ctx.arc(0, 30, 40, 0, TAU); ctx.fill(); ctx.stroke();   // le cadran
  ctx.fillStyle = '#5a1a1a'; for (let i = 0; i < 10; i++) { const a = -2.2 + i * 0.5; ctx.beginPath(); ctx.arc(Math.cos(a) * 28, 30 + Math.sin(a) * 28, 5, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = '#5a1a1a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(110, 50);   // le fil en tire-bouchon
  for (let i = 0; i < 9; i++) ctx.quadraticCurveTo(130 + i * 12, 40 + (i % 2 ? 24 : -24), 136 + i * 12, 50);
  ctx.stroke(); ctx.restore();
  txt('allô ?', x - 150, y - 70, 26, { color: C.pencil, alpha: 0.5, rot: -0.15 });
}
function drawPlante(x, y) {   // la plante verte (que personne n'arrose)
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = 0.45; ctx.lineJoin = 'round';
  ctx.fillStyle = '#c9752e'; ctx.strokeStyle = '#6a3a1a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-60, 40); ctx.lineTo(60, 40); ctx.lineTo(44, 140); ctx.lineTo(-44, 140); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#4f8a32'; ctx.strokeStyle = '#2f5a1e';
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.38 + Math.sin(G.time * 0.8 + i) * 0.03, L = 110 + (i % 3) * 30;
    ctx.save(); ctx.translate(0, 40); ctx.rotate(a + Math.PI / 2);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(22, -L / 2, 0, -L); ctx.quadraticCurveTo(-22, -L / 2, 0, 0); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}
function drawPorteTampons(x, y) {   // le carrousel des tampons : « URGENT », « VU », « COPIE », « PAYÉ »
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = 0.45;
  ctx.fillStyle = '#6a4a2a'; ctx.fillRect(-120, 40, 240, 22); ctx.fillRect(-8, -60, 16, 100);
  ['URGENT', 'VU', 'COPIE', 'PAYÉ'].forEach((w, i) => {
    const tx = -90 + i * 60;
    ctx.fillStyle = '#2e2e33'; ctx.fillRect(tx - 10, -40, 20, 40); ctx.fillStyle = '#d0603e'; ctx.fillRect(tx - 18, 0, 36, 14);
  });
  ctx.restore();
  ['URGENT', 'VU', 'COPIE', 'PAYÉ'].forEach((w, i) => txt(w, x - 150 + i * 100, y + 120, 24, { color: C.red, alpha: 0.4, rot: -0.12 + i * 0.08 }));
}

/* ----- les ratures du secrétariat ----- */
const SCOTCH = { range: 520, warn: 0.45, dur: 0.95, speed: 330, lay: 0.045, life: 8, fade: 1.5, R: 22, slowP: 0.5, slowE: 0.35, cd: [3.2, 4.4] };
const ELAST = { range: 460, warn: 0.8, lock: 0.6, fly: 0.45, speed: 900, cd: [2.6, 3.6] };
const POSTIT_E = { range: 540, warn: 0.6, speed: 230, life: 3.4, cd: [3.6, 4.8], stick: 4, max: 3, peel: 0.45, keep: 300 };
const POSTIT_COLS = ['#fff27a', '#ffb3d1', '#a8f0c0', '#ffd08a', '#a9dcff'];
const POSTIT_MOTS = ['à faire : biffer les ratures', 'rappel : dictée jeudi', 'ne pas oublier le goûter !', 'RDV à 3 h : Grand Classeur', 'urgent !!!', 'arroser le haricot', 'qui a pris mon stylo ?', 'rendre les livres mardi', 'appeler la photocopieuse', 'penser à respirer'];
function stepSecEnemy(e, dt, dx, dy, d, slow, hid) {
  MV.agil = e.agil; MV.x = dx / d * e.speed * slow; MV.y = dy / d * e.speed * slow;
  e.pt -= dt;
  if (e.type === 'scotch') {   // il roule… et se déroule à toute allure, en laissant son ruban
    e.rot = (e.rot || 0) + dt * (e.phase === 'deroule' ? 14 : 3);
    if (e.phase === 'vise') {
      MV.x *= 0.1; MV.y *= 0.1;
      if (e.pt <= 0) { e.phase = 'deroule'; e.pt = SCOTCH.dur; e.lay = 0; e.strip = { pts: [{ x: e.x, y: e.y }], t: 0 }; G.scotchs.push(e.strip); AU.play('scotchRip', e.id); }
    } else if (e.phase === 'deroule') {
      MV.x = e.cx * SCOTCH.speed * slow; MV.y = e.cy * SCOTCH.speed * slow; MV.agil = 9;
      e.lay -= dt; if (e.lay <= 0 && e.strip) { e.lay = SCOTCH.lay; e.strip.pts.push({ x: e.x, y: e.y }); }
      if (e.pt <= 0 || e.x < 40 || e.y < 40 || e.x > WORLD.w - 40 || e.y > WORLD.h - 40) { e.phase = 'walk'; e.pt = rnd(SCOTCH.cd[0], SCOTCH.cd[1]); e.strip = null; }
    } else if (e.pt <= 0) {
      if (d < SCOTCH.range && !hid && !e.copie) {   // il vise un peu à côté de toi : le ruban te barre la route
        const side = e.id % 2 ? 1 : -1, ax = dx + -dy / d * 60 * side, ay = dy + dx / d * 60 * side, al = Math.hypot(ax, ay) || 1;
        e.cx = ax / al; e.cy = ay / al; e.phase = 'vise'; e.pt = SCOTCH.warn;
      } else e.pt = 0.5;
    }
  } else if (e.type === 'elastique') {   // il se tend, se tend… et se tire tout seul
    if (e.phase === 'tend') {
      MV.x = 0; MV.y = 0;
      if (e.pt > ELAST.warn - ELAST.lock) { e.cx = dx / d; e.cy = dy / d; }   // il vise, puis ne bouge plus
      e.rot = Math.atan2(e.cy, e.cx);
      if (e.pt <= 0) { e.phase = 'vole'; e.pt = ELAST.fly; AU.play('elastTir', e.id); }
    } else if (e.phase === 'vole') {
      MV.x = e.cx * ELAST.speed; MV.y = e.cy * ELAST.speed; MV.agil = 14;
      if (e.pt <= 0) { e.phase = 'walk'; e.pt = rnd(ELAST.cd[0], ELAST.cd[1]); }
    } else {
      const w = Math.sin(G.t * 3.4 + e.id) * 0.7;
      MV.x += -dy / d * e.speed * w; MV.y += dx / d * e.speed * w; e.rot = Math.atan2(MV.y, MV.x);
      if (e.pt <= 0) {
        if (d < ELAST.range && !hid) { e.phase = 'tend'; e.pt = ELAST.warn; e.cx = dx / d; e.cy = dy / d; AU.play('elastTend', e.id); }
        else e.pt = 0.4;
      }
    }
  } else {   // le bloc de post-it voltige à distance, et te lance ses petits mots
    const keep = d < POSTIT_E.keep ? -0.7 : 1, w = Math.sin(G.t * 1.9 + e.id) * 0.9;
    MV.x = (dx / d * keep - dy / d * w) * e.speed * slow; MV.y = (dy / d * keep + dx / d * w) * e.speed * slow;
    e.rot = Math.sin(G.t * 2.2 + e.id) * 0.25;
    if (e.phase === 'colle') {
      MV.x *= 0.2; MV.y *= 0.2;
      if (e.pt <= 0) {
        const n = G.t > 130 ? 2 : 1, a0 = Math.atan2(dy, dx);
        for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.35; lancePostit(e.x + Math.cos(a) * 24, e.y + Math.sin(a) * 24, a, e.id + i); }
        e.phase = 'walk'; e.pt = rnd(POSTIT_E.cd[0], POSTIT_E.cd[1]);
      }
    } else if (e.pt <= 0) { if (d < POSTIT_E.range && !hid) { e.phase = 'colle'; e.pt = POSTIT_E.warn; } else e.pt = 0.5; }
  }
}
function lancePostit(x, y, a, k) {
  G.ebul.push({ x, y, vx: Math.cos(a) * POSTIT_E.speed, vy: Math.sin(a) * POSTIT_E.speed, life: POSTIT_E.life, postit: true, col: POSTIT_COLS[k % POSTIT_COLS.length], w: POSTIT_MOTS[k % POSTIT_MOTS.length], spin: rnd(-0.4, 0.4) });
  AU.play('postitLance');
}
// un post-it touche la goutte : il ne fait pas mal… mais il se colle sur l'écran (un pâté le décolle)
function postitColle(b) {
  const p = G.p;
  if (p.dashT > 0 || G.state !== 'play') return;
  const used = new Set(G.postits.filter(o => !o.peel).map(o => o.slot));
  const free = [0, 1, 2, 3, 4, 5].filter(i => !used.has(i));
  if (!free.length) return;
  if (G.postits.filter(o => !o.peel).length >= POSTIT_E.max) G.postits.find(o => !o.peel).peel = 0.001;
  G.postits.push({ slot: free[Math.floor(rnd(free.length))], t: 0, col: b.col, w: b.w, rot: rnd(-0.2, 0.2), peel: 0 });
  G.collees = (G.collees || 0) + 1;
  AU.play('postitColle');
  if (!G.postitSeen) { G.postitSeen = true; caption('Un post-it sur ton écran ! Fais un pâté pour le décoller (ou attends qu’il tombe).', 3.6, 'pink'); }
}
// les places des post-its sur l'écran (en fractions de largeur et de hauteur) : jamais au milieu, là où est la goutte
const POSTIT_SLOTS = [[0.2, 0.32], [0.8, 0.3], [0.24, 0.72], [0.76, 0.74], [0.5, 0.18], [0.5, 0.84]];
function secDeath(e) {
  const col = e.type === 'scotch' ? '#e8dcb0' : e.type === 'elastique' ? '#c98a5a' : POSTIT_COLS[e.id % POSTIT_COLS.length];
  for (let i = 0; i < 10; i++) { const a = rnd(TAU), s = rnd(60, 200); G.parts.push({ x: e.x, y: e.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, life: 0.6, max: 0.6, size: rnd(2, 5), color: col, drag: 3 }); }
  if (e.type === 'elastique') addText(e.x, e.y - 24, 'pling !', '#c98a5a', 20);
  else if (e.type === 'postit') addText(e.x, e.y - 26, 'classé !', SEC_INK, 20);
}
// le ruban colle : la goutte (et les ratures) ralentissent dessus
function scotchSur(x, y, r) {
  for (const s of G.scotchs) {
    if (s.t > SCOTCH.life) continue;
    const pts = s.pts, R = SCOTCH.R + r;
    for (let i = 0; i < pts.length; i += 2) if ((pts[i].x - x) ** 2 + (pts[i].y - y) ** 2 < R * R) return true;
  }
  return false;
}
function scotchSlow(p) {
  if (!G.scotchs || !G.scotchs.length) return 1;
  const on = scotchSur(p.x, p.y, 4);
  if (on && !G.scotchSeen) { G.scotchSeen = true; caption('Collée au scotch ! Un pâté te décolle d’un coup… et le ruban colle aussi les ratures.', 3.4, 'pink'); }
  p.scotch = on;
  return on ? SCOTCH.slowP : 1;
}
function scotchSlowE(e) {
  if (e.type === 'scotch' || e.isBoss || ERRANTES.has(e.type) || !G.scotchs.length) return 1;
  return scotchSur(e.x, e.y, e.r * 0.4) ? SCOTCH.slowE : 1;
}

/* ----- le Grand Classeur ----- */
const CLASSEUR = { side: 430, tabs: 5, fan: 1, tabSpeed: 215, ringR: 115, ringWarn: 1.05, ringShut: 0.7, pin: 1.1, ringDmgE: 0.35, spin: 2.2, spinSpeed: 190 };
const INTERC_COLS = ['#e85a5f', '#f0a238', '#f6e75e', '#5fb35f', '#4f86b8', '#9b6fc4'];
const SEC_APPEL = [['agrafeuse', 'l’agrafeuse'], ['perforatrice', 'la perforatrice'], ['dateur', 'le tampon dateur'], ['calculette', 'la calculatrice'], ['taillelec', 'le taille-crayon électrique'], ['photocopieuse', 'la photocopieuse']];
const secSpawn = (type, x, y) => ({ agrafeuse: spawnAgrafeuse, perforatrice: spawnPerforatrice, dateur: spawnDateur, calculette: spawnCalet, taillelec: spawnTaillelec, photocopieuse: spawnPhotocopieuse })[type](x, y);
function stepClasseur(e, dt, dx, dy, d, slow) {
  const enraged = e.hp < e.maxHp / 2, p = G.p;
  const ax = p.x + (e.x >= p.x ? 1 : -1) * CLASSEUR.side, ay = p.y - 20, adx = ax - e.x, ady = ay - e.y, ad = Math.hypot(adx, ady) || 1;
  const sp = e.speed * slow * Math.min(5, ad / 90);
  MV.agil = e.agil; MV.x = adx / ad * sp; MV.y = ady / ad * sp;
  if (d < 260) { MV.x -= dx / d * e.speed; MV.y -= dy / d * e.speed; }
  e.wave = (e.wave || 0) + dt; e.h = 8 + Math.sin(e.wave * 1.6) * 8;
  e.open = clamp((e.open || 0) + (e.phase === 'walk' ? -dt * 3 : dt * 4), 0, 1);
  e.call = Math.max(0, (e.call || 0) - dt);
  if (e.phase === 'interc') {   // les intercalaires de toutes les couleurs, en éventail
    MV.x *= 0.3; MV.y *= 0.3; e.pt -= dt;
    if (e.pt <= 0 && e.vol > 0) {
      e.vol--; e.pt = 0.55;
      const n = CLASSEUR.tabs + (enraged ? 2 : 0), a0 = Math.atan2(dy, dx);
      for (let i = 0; i < n; i++) {
        const a = a0 + (i - (n - 1) / 2) * CLASSEUR.fan / (n - 1) * (enraged ? 1.3 : 1);
        G.ebul.push({ x: e.x + Math.cos(a) * 90, y: e.y - (e.h || 0) + Math.sin(a) * 90, vx: Math.cos(a) * CLASSEUR.tabSpeed, vy: Math.sin(a) * CLASSEUR.tabSpeed, life: 4, interc: true, col: INTERC_COLS[(i + e.vol) % INTERC_COLS.length], a });
      }
      AU.play('interc');
    }
    if (e.vol <= 0 && e.pt <= 0) { e.phase = 'walk'; e.atk = enraged ? 1.4 : 2; }
    return;
  }
  if (e.phase === 'tiroir') {   // il fait tourner ses intercalaires en spirale
    MV.x *= 0.2; MV.y *= 0.2; e.pt -= dt; e.spinA = (e.spinA || 0) + dt * CLASSEUR.spin; e.flip = (e.flip || 0) - dt;
    if (e.flip <= 0) {
      e.flip = 0.12; const n = enraged ? 3 : 2;
      for (let i = 0; i < n; i++) { const a = e.spinA + i / n * TAU; G.ebul.push({ x: e.x + Math.cos(a) * 80, y: e.y - (e.h || 0) + Math.sin(a) * 80, vx: Math.cos(a) * CLASSEUR.spinSpeed, vy: Math.sin(a) * CLASSEUR.spinSpeed, life: 4, interc: true, col: INTERC_COLS[(e.atkN + i) % INTERC_COLS.length], a }); }
      AU.play('interc');
    }
    if (e.pt <= 0) { e.phase = 'walk'; e.atk = enraged ? 1.4 : 2; }
    return;
  }
  e.atk -= dt; if (e.atk > 0) return;
  e.atkN++;
  const m = e.atkN % 3;
  if (m === 1) { e.phase = 'interc'; e.vol = enraged ? 4 : 3; e.pt = 0.3; }
  else if (m === 2) {   // « CLAC ! » : les anneaux s'ouvrent autour de toi… et se referment
    G.anneaux.push({ x: p.x, y: p.y, t: 0, done: false });
    if (enraged) for (const s of [-1, 1]) G.anneaux.push({ x: clamp(p.x + p.vx * 0.8 + s * 140, 80, WORLD.w - 80), y: clamp(p.y + p.vy * 0.8, 80, WORLD.h - 80), t: -0.35, done: false });
    AU.play('anneauOuvre'); e.atk = enraged ? 2 : 2.6; e.phase = 'walk';
    addText(e.x, e.y - 160, 'CLASSÉ ?', SEC_INK, 36);
    if (!G.anneauSeen) { G.anneauSeen = true; caption('Les anneaux du classeur vont se refermer : sors du cercle avant le « CLAC ! »', 3.4, 'pink'); }
  } else if (!G.enemies.some(o => !o.dead && ERRANTES.has(o.type))) {   // « Secrétariat ! » : il appelle une machine
    const [type, name] = SEC_APPEL[(e.calls || 0) % SEC_APPEL.length];
    e.calls = (e.calls || 0) + 1; e.call = 1.4; G.appels = (G.appels || 0) + 1;
    const side = e.x >= p.x ? -1 : 1, mx = clamp(e.x + side * 120, 80, WORLD.w - 80), my = clamp(e.y + 200, 80, WORLD.h - 80);
    secSpawn(type, mx, my);
    AU.play('appel'); e.atk = enraged ? 2.2 : 3; e.phase = 'walk';
    addText(e.x, e.y - 170, 'Secrétariat !', C.red, 38);
    caption('« Secrétariat ! » Le Grand Classeur appelle ' + name + ' à la rescousse !', 3, 'pink');
  } else { e.phase = 'tiroir'; e.pt = enraged ? 3 : 2.4; e.flip = 0.2; }
}
function stepSecFx(dt) {
  if (!G.anneaux) return;
  const p = G.p;
  for (const s of G.scotchs) s.t += dt;
  G.scotchs = G.scotchs.filter(s => s.t < SCOTCH.life);
  for (const r of G.anneaux) {
    r.t += dt;
    if (!r.done && r.t >= CLASSEUR.ringWarn) { r.done = true; anneauClac(r); }
  }
  G.anneaux = G.anneaux.filter(r => r.t < CLASSEUR.ringWarn + CLASSEUR.ringShut);
  for (const b of G.ebul) if (b.postit) b.spin += dt * 2;
  if (p.dashT > 0) for (const o of G.postits) if (!o.peel) o.peel = 0.001;   // un pâté : tout se décolle
  for (const o of G.postits) { o.t += dt; if (o.peel) o.peel += dt; else if (o.t > POSTIT_E.stick) o.peel = 0.001; }
  G.postits = G.postits.filter(o => !o.peel || o.peel < POSTIT_E.peel);
}
function anneauClac(r) {   // les anneaux se referment : ce qui est dedans est classé
  const p = G.p, R = CLASSEUR.ringR;
  AU.play('anneauClac'); G.cam.shake = Math.max(G.cam.shake, 6);
  G.rings.push({ x: r.x, y: r.y, t: 0, dur: 0.35, r: R + 20, color: '#8e96a8' });
  addText(r.x, r.y - R - 20, 'CLAC !', SEC_INK, 34);
  if ((p.x - r.x) ** 2 + (p.y - r.y) ** 2 < (R + p.r * 0.5) ** 2 && p.inv <= 0 && p.dashT <= 0 && G.state === 'play') {
    p.pin = CLASSEUR.pin; p.dateur = null; G.classees = (G.classees || 0) + 1;
    addText(p.x, p.y - 36, 'classée !', C.red, 28);
    hurtPlayer(1, r.x, r.y);
  }
  for (const e of G.enemies) {   // les ratures prises dans l'anneau aussi
    if (e.dead || e.isBoss || e.ghost || ERRANTES.has(e.type)) continue;
    if ((e.x - r.x) ** 2 + (e.y - r.y) ** 2 < R * R) { hurtEnemy(e, e.maxHp * CLASSEUR.ringDmgE, 'anneau'); e.pin = Math.max(e.pin || 0, 1.2); e.pinA = rnd(-0.5, 0.5); }
  }
}
function secDanger(x, y) {
  let s = 0;
  for (const e of G.enemies) {
    if (e.type === 'elastique' && (e.phase === 'tend' || e.phase === 'vole')) {   // la ligne où il va se tirer
      const vx = x - e.x, vy = y - e.y, along = vx * e.cx + vy * e.cy, across = Math.abs(vx * e.cy - vy * e.cx);
      if (along > -20 && along < ELAST.speed * ELAST.fly + 40 && across < 60) s += 3;
    } else if (e.type === 'scotch' && e.phase !== 'walk') {
      const vx = x - e.x, vy = y - e.y, along = vx * e.cx + vy * e.cy, across = Math.abs(vx * e.cy - vy * e.cx);
      if (along > -20 && along < SCOTCH.speed * SCOTCH.dur && across < 60) s += 2;
    }
  }
  for (const r of G.anneaux) { const R = CLASSEUR.ringR + 50; if (!r.done && (x - r.x) ** 2 + (y - r.y) ** 2 < R * R) s += 3; }
  if (G.scotchs.length && scotchSur(x, y, 10)) s += 1;
  return s;
}

/* ----- dessin ----- */
function drawScotchForme(fr, spin, fl) {   // un rouleau de scotch vu de dessus, son trou et son bout qui pend
  ctx.fillStyle = fl ? 'rgba(224,106,108,0.6)' : 'rgba(232,220,176,0.75)'; ctx.strokeStyle = '#a89a6a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, 19, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fdfcf6'; ctx.beginPath(); ctx.arc(0, 0, 9, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(168,154,106,0.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(0, 0, 14, spin, spin + 4); ctx.stroke();
  ctx.save(); ctx.rotate(spin); ctx.fillStyle = 'rgba(232,220,176,0.7)'; ctx.fillRect(17, -6, 12, 12); ctx.restore();   // le bout du ruban
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(-5, -4, 3.2, 0, TAU); ctx.arc(5, -4, 3.2, 0, TAU); ctx.fill();
  ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(-5, -3, 1.6, 0, TAU); ctx.arc(5, -3, 1.6, 0, TAU); ctx.fill();
}
function drawElastiqueForme(stretch, fl, fr) {   // un élastique en anneau, qui s'étire quand il se tend
  const L = 16 + stretch * 30, W = 10 - stretch * 5;
  ctx.strokeStyle = fl ? '#e06a6c' : '#c98a5a'; ctx.lineWidth = 4.5; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.ellipse(-stretch * 14, 0, L, W + (fr - 1) * 0.6, 0, 0, TAU); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(L - 6 - stretch * 14, -3, 3, 0, TAU); ctx.arc(L - 6 - stretch * 14, 4, 3, 0, TAU); ctx.fill();
  ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(L - 5 - stretch * 14, -3, 1.5, 0, TAU); ctx.arc(L - 5 - stretch * 14, 4, 1.5, 0, TAU); ctx.fill();
}
function drawPostitBloc(e, fl, lift) {   // un bloc de post-it : la pile, et la feuille du dessus qui se soulève
  const col = POSTIT_COLS[e.id % POSTIT_COLS.length];
  ctx.fillStyle = 'rgba(46,46,51,0.15)'; ctx.fillRect(-18, -14, 40, 40);
  for (let i = 3; i >= 1; i--) { ctx.fillStyle = i % 2 ? '#e8e0a0' : col; ctx.fillRect(-20 + i, -20 + i * 2, 40, 40 - i); }
  ctx.save(); ctx.translate(-20, -20); ctx.rotate(-lift * 0.5);
  ctx.fillStyle = fl ? '#ff9aa0' : col; ctx.strokeStyle = 'rgba(46,46,51,0.35)'; ctx.lineWidth = 1; ctx.fillRect(0, 0, 40, 40); ctx.strokeRect(0, 0, 40, 40);
  ctx.strokeStyle = 'rgba(46,46,51,0.4)'; ctx.beginPath(); ctx.moveTo(8, 24); ctx.lineTo(32, 24); ctx.moveTo(8, 31); ctx.lineTo(26, 31); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(14, 12, 4, 0, TAU); ctx.arc(27, 12, 4, 0, TAU); ctx.fill();
  ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(14, 13, 2, 0, TAU); ctx.arc(27, 13, 2, 0, TAU); ctx.fill();
  ctx.restore();
}
function drawSecEnemy(e, fr, fl) {
  if (e.type === 'scotch') {
    if (e.phase === 'vise') {   // la ligne où il va se dérouler
      ctx.save(); ctx.strokeStyle = C.red; ctx.globalAlpha = 0.3 + 0.3 * Math.sin(G.time * 26); ctx.setLineDash([10, 8]); ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(e.cx * SCOTCH.speed * SCOTCH.dur, e.cy * SCOTCH.speed * SCOTCH.dur); ctx.stroke(); ctx.restore();
      ctx.translate(vrnd(-1.5, 1.5), vrnd(-1.5, 1.5));
    }
    drawScotchForme(fr, e.rot || 0, fl);
  } else if (e.type === 'elastique') {
    const k = e.phase === 'tend' ? 1 - Math.max(0, e.pt) / ELAST.warn : 0;
    if (e.phase === 'tend') {
      ctx.save(); ctx.rotate(e.rot || 0); ctx.strokeStyle = C.red; ctx.globalAlpha = 0.25 + 0.35 * k; ctx.setLineDash([8, 8]); ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(ELAST.speed * ELAST.fly, 0); ctx.stroke(); ctx.restore();
    }
    ctx.rotate(e.rot || 0);
    if (e.phase === 'vole') { ctx.strokeStyle = 'rgba(201,138,90,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-60, -5); ctx.lineTo(-20, -5); ctx.moveTo(-70, 5); ctx.lineTo(-20, 5); ctx.stroke(); }
    drawElastiqueForme(e.phase === 'vole' ? -0.2 : k, fl, fr);
  } else {
    const lift = e.phase === 'colle' ? 1 - Math.max(0, e.pt) / POSTIT_E.warn : 0;
    ctx.rotate(e.rot || 0);
    drawPostitBloc(e, fl, lift);
  }
}
// le Grand Classeur : un classeur à levier, sa tranche, son étiquette « ARCHIVES », ses intercalaires et ses anneaux
function drawClasseur(e, fr, fl) {
  const h = e.h || 0, open = e.open || 0, enraged = e.hp < e.maxHp / 2, W2 = 92, H2 = 125;
  ctx.fillStyle = 'rgba(46,46,51,0.14)'; ctx.beginPath(); ctx.ellipse(0, 136, 120 + open * 60, 20, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.translate(0, -h); ctx.rotate(Math.sin((e.wave || 0) * 1.1) * 0.035); ctx.lineJoin = 'round';
  INTERC_COLS.forEach((c, i) => {   // les intercalaires qui dépassent
    const y = -H2 + 30 + i * 38, out = 16 + open * 10 + (i === (e.atkN || 0) % 6 ? 8 : 0);
    ctx.fillStyle = c; ctx.strokeStyle = C.graphite; ctx.lineWidth = 2; ctx.beginPath(); roundRect(W2 - 6, y - 13, out + 6, 26, 5); ctx.fill(); ctx.stroke();
  });
  if (open > 0.02) {   // ouvert : les feuilles et les deux anneaux du mécanisme
    const lw = 170 * open;
    ctx.fillStyle = fl ? '#d07a5a' : '#24467e'; ctx.fillRect(-W2 - lw - 6, -H2 - 4, lw + 6, H2 * 2 + 8);
    ctx.fillStyle = '#fffdf4'; ctx.fillRect(-W2 - lw, -H2, lw, H2 * 2);
    ctx.strokeStyle = 'rgba(80,120,170,0.35)'; ctx.lineWidth = 1; ctx.beginPath();
    for (let y = -H2 + 10; y < H2; y += 12) { ctx.moveTo(-W2 - lw, y); ctx.lineTo(-W2, y); }
    ctx.stroke();
    ctx.strokeStyle = '#8e96a8'; ctx.lineWidth = 8;
    for (const ry of [-H2 * 0.45, H2 * 0.45]) { ctx.beginPath(); ctx.arc(-W2 - lw * 0.22, ry, 22, -Math.PI / 2 - open * 1.2, Math.PI / 2 + open * 1.2, true); ctx.stroke(); }
  }
  ctx.fillStyle = fl ? '#d07a5a' : '#3d6cb5'; ctx.strokeStyle = '#1b2f55'; ctx.lineWidth = 4;   // la couverture
  ctx.beginPath(); roundRect(-W2, -H2, W2 * 2, H2 * 2, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.08)'; for (let i = 0; i < 6; i++) ctx.fillRect(-W2 + 10 + i * 30, -H2 + 4, 10, H2 * 2 - 8);   // la toile
  ctx.fillStyle = '#24467e'; ctx.fillRect(-W2, -H2, 22, H2 * 2);   // la tranche
  ctx.fillStyle = '#fffdf4'; ctx.strokeStyle = '#1b2f55'; ctx.lineWidth = 3;   // l'étiquette
  ctx.beginPath(); roundRect(-W2 + 34, -H2 + 18, W2 * 2 - 56, 72, 6); ctx.fill(); ctx.stroke();
  txt('ARCHIVES', 8, -H2 + 42, 22, { color: SEC_INK, weight: 700 });
  txt('I à XL', 8, -H2 + 70, 22, { font: FONT_CURSIVE, weight: 400, color: C.red });
  ctx.fillStyle = '#1b2f55'; ctx.beginPath(); ctx.arc(-W2 + 11, H2 * 0.55, 9, 0, TAU); ctx.fill();   // le trou pour le doigt
  const la = Math.atan2(G.p.y - e.y, G.p.x - e.x);
  for (const s of [-1, 1]) {   // les yeux
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = C.graphite; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(8 + s * 34, 6, 21, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(8 + s * 34 + Math.cos(la) * 8, 6 + Math.sin(la) * 8, 8, 0, TAU); ctx.fill();
    if (enraged) { ctx.strokeStyle = C.graphite; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(8 + s * 58, -28); ctx.lineTo(8 + s * 14, -18); ctx.stroke(); }
  }
  ctx.strokeStyle = C.graphite; ctx.lineWidth = 3.5; ctx.beginPath();   // la bouche : un levier
  if (e.call > 0) { ctx.ellipse(8, 62, 22, 16, 0, 0, TAU); }   // « Secrétariat ! »
  else if (enraged) ctx.arc(8, 82, 20, Math.PI + 0.5, TAU - 0.5);
  else ctx.arc(8, 52, 20, 0.5, Math.PI - 0.5);
  ctx.stroke();
  ctx.fillStyle = '#8e96a8'; ctx.strokeStyle = '#4a5060'; ctx.lineWidth = 2; ctx.beginPath(); roundRect(-W2 + 40, H2 - 34, 100, 16, 8); ctx.fill(); ctx.stroke();   // le levier
  ctx.restore();
}
function drawSecUnder() {   // sous les ratures : les rubans de scotch collés à la page
  if (!G.scotchs || !G.scotchs.length) return;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const s of G.scotchs) {
    if (s.pts.length < 2) continue;
    const a = clamp((SCOTCH.life - s.t) / SCOTCH.fade, 0, 1);
    ctx.globalAlpha = 0.7 * a; ctx.strokeStyle = '#e8dcb0'; ctx.lineWidth = SCOTCH.R * 1.8;
    ctx.beginPath(); s.pts.forEach((q, i) => i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)); ctx.stroke();
    ctx.globalAlpha = 0.45 * a; ctx.strokeStyle = '#fffbe8'; ctx.lineWidth = 6;
    ctx.beginPath(); s.pts.forEach((q, i) => i ? ctx.lineTo(q.x, q.y - 8) : ctx.moveTo(q.x, q.y - 8)); ctx.stroke();
  }
  ctx.restore();
}
function drawSecFx() {
  for (const b of G.ebul) {
    if (b.interc) {   // un intercalaire de couleur, avec son onglet
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a + Math.PI / 2);
      ctx.fillStyle = b.col; ctx.strokeStyle = C.graphite; ctx.lineWidth = 1.6;
      ctx.fillRect(-11, -8, 22, 16); ctx.strokeRect(-11, -8, 22, 16); ctx.fillRect(-5, -14, 10, 6); ctx.strokeRect(-5, -14, 10, 6);
      ctx.restore();
    } else if (b.postit) {   // un post-it qui vole en tournant
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.spin);
      ctx.fillStyle = b.col; ctx.strokeStyle = 'rgba(46,46,51,0.4)'; ctx.lineWidth = 1; ctx.fillRect(-13, -13, 26, 26); ctx.strokeRect(-13, -13, 26, 26);
      ctx.strokeStyle = 'rgba(46,46,51,0.5)'; ctx.beginPath(); ctx.moveTo(-8, -2); ctx.lineTo(8, -2); ctx.moveTo(-8, 5); ctx.lineTo(4, 5); ctx.stroke();
      ctx.restore();
    }
  }
  if (!G.anneaux) return;
  for (const r of G.anneaux) {   // les anneaux du classeur : deux demi-cercles qui se referment
    if (r.t < 0) continue;
    const R = CLASSEUR.ringR, k = clamp(r.t / CLASSEUR.ringWarn, 0, 1), gap = r.done ? 0 : (1 - ease(k)) * 1.2;
    ctx.save(); ctx.lineCap = 'round';
    if (!r.done) {
      ctx.fillStyle = 'rgba(200,66,74,' + (0.06 + 0.08 * k).toFixed(3) + ')'; ctx.beginPath(); ctx.arc(r.x, r.y, R, 0, TAU); ctx.fill();
      ctx.strokeStyle = C.red; ctx.globalAlpha = 0.3 + 0.3 * Math.sin(G.time * 22); ctx.setLineDash([8, 8]); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(r.x, r.y, R, 0, TAU); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    } else ctx.globalAlpha = clamp(1 - (r.t - CLASSEUR.ringWarn) / CLASSEUR.ringShut, 0, 1);
    ctx.strokeStyle = '#8e96a8'; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.arc(r.x - gap * 40, r.y, R, Math.PI / 2 + gap, Math.PI * 1.5 - gap); ctx.stroke();
    ctx.beginPath(); ctx.arc(r.x + gap * 40, r.y, R, -Math.PI / 2 + gap, Math.PI / 2 - gap); ctx.stroke();
    ctx.strokeStyle = '#d6dbe6'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(r.x - gap * 40, r.y, R - 3, Math.PI / 2 + gap, Math.PI * 1.5 - gap); ctx.stroke();
    ctx.restore();
  }
}
// sur l'écran : les post-its collés (par-dessus la page, sous le HUD)
function drawPostitsEcran() {
  if (!G.postits || !G.postits.length) return;
  const s = U, sz = Math.min(170 * s, W * 0.3);
  for (const o of G.postits) {
    const [fx, fy] = POSTIT_SLOTS[o.slot], pk = o.peel ? o.peel / POSTIT_E.peel : 0, inK = ease(clamp(o.t / 0.18, 0, 1));
    ctx.save(); ctx.translate(W * fx, H * fy + pk * pk * H * 0.4); ctx.rotate(o.rot + pk * 1.4); ctx.scale(inK * (1 + (1 - inK) * 0.3), inK);
    ctx.globalAlpha = 0.94 * (1 - pk);
    ctx.fillStyle = 'rgba(46,46,51,0.22)'; ctx.fillRect(-sz / 2 + 6 * s, -sz / 2 + 8 * s, sz, sz);
    ctx.fillStyle = o.col; ctx.fillRect(-sz / 2, -sz / 2, sz, sz);
    ctx.fillStyle = 'rgba(0,0,0,0.06)'; ctx.fillRect(-sz / 2, -sz / 2, sz, sz * 0.18);   // la bande collante
    ctx.restore();
    ctx.save(); ctx.globalAlpha = 1 - pk; ctx.translate(W * fx, H * fy + pk * pk * H * 0.4); ctx.rotate(o.rot + pk * 1.4); ctx.scale(inK, inK);
    wrapPostit(o.w, sz);
    ctx.restore();
  }
}
function wrapPostit(w, sz) {   // le petit mot, écrit à la main sur deux ou trois lignes
  const fs = sz * 0.15; ctx.font = '700 ' + fs + 'px ' + FONT_MAIN; ctx.fillStyle = SEC_INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const words = w.split(' '), lines = []; let line = '';
  for (const word of words) { const t = line ? line + ' ' + word : word; if (ctx.measureText(t).width > sz * 0.82 && line) { lines.push(line); line = word; } else line = t; }
  lines.push(line);
  lines.forEach((l, i) => ctx.fillText(l, 0, (i - (lines.length - 1) / 2) * fs * 1.15 + sz * 0.05));
}
