'use strict';
// Chapitre XXIX (itération 56) : la patinoire. Toute la classe chausse des patins : la page est une grande piste de glace,
// ses lignes rouges et bleues, ses ronds, ses rayures de lames, la balustrade blanche et sa main courante jaune ; autour,
// le tapis de caoutchouc, le comptoir de location des patins, la buvette du chocolat chaud et la table des juges.
// Sur la glace, la goutte glisse vraiment : il faut prendre son élan et anticiper les virages.
// Des pingouins d'apprentissage qui filent sur le ventre, des crosses de hockey qui tirent des palets (ils rebondissent sur
// la balustrade), des patineuses qui lancent des glaçons en pirouettant, et la Surfaceuse, qui lisse la glace en fonçant,
// souffle sa neige et klaxonne.

const NOTES_PAT = [
  { x: WORLD.w / 2, y: -150, t: '— carnet n° 23 · chapitre XXIX : la patinoire —', r: -0.02 },
  { x: WORLD.w * 0.72, y: -96, t: 'ajouté : le slalom entre les portes', r: 0.025 },
  { x: WORLD.w + 175, y: WORLD.h * 0.3, t: 'ici, plus tard :', r: 0.06 },
  { x: WORLD.w + 190, y: WORLD.h * 0.3 + 46, t: 'un match de hockey ? la luge ?', r: 0.04 },
  { x: -185, y: WORLD.h * 0.45, t: 'gants', r: -0.07 },
  { x: -175, y: WORLD.h * 0.45 + 44, t: 'obligatoires', r: -0.05 },
  { x: -160, y: WORLD.h * 0.45 + 88, t: 'sur la glace !', r: -0.04 },
  { x: WORLD.w * 0.28, y: WORLD.h + 140, t: 'on patine dans le même sens', r: 0.03 },
  { x: WORLD.w * 0.7, y: WORLD.h + 150, t: 'l’encre ne gèle pas, promis', r: -0.03 },
  { x: WORLD.w + 165, y: WORLD.h * 0.78, t: 'pointure 28, s’il vous plaît', r: 0.08 },
  { x: -170, y: WORLD.h * 0.15, t: 'serrer les lacets', r: 0.05 },
  { x: WORLD.w * 0.3, y: -96, t: 'un vingt-troisième cahier', r: -0.02 }
];
const DICTEES_PAT = ['LAME', 'GLACE', 'PATIN', 'GLISSE', 'SLALOM', 'ÉCHARPE', 'PATINEUR', 'PIROUETTE', 'PATINOIRE', 'SURFACEUSE'];
const PAT_TYPES = new Set(['pingouin', 'crosse', 'patineuse']);
Object.assign(ETYPES, {
  pingouin: { r: 22, hp: 20, speed: 72, dmg: 1, xp: 4, agil: 4 },
  crosse: { r: 20, hp: 22, speed: 92, dmg: 1, xp: 5, agil: 4 },
  patineuse: { r: 20, hp: 26, speed: 128, dmg: 1, xp: 6, agil: 3 },
  surfaceuse: { r: 92, hp: 2100, speed: 78, dmg: 2, xp: 300, agil: 1.4, boss: true }
});
const enPatinoire = () => CH().paper === 'glace';

CHAPTERS.push({
  num: 'XXIX', name: 'La patinoire', done: 'La patinoire : six, zéro !', paper: 'glace', notes: NOTES_PAT, dictees: DICTEES_PAT,
  intro: 'Chapitre XXIX : la patinoire. Lacets serrés, gants aux mains : tout le monde sur la glace !', boss: 'surfaceuse', bossName: 'La Surfaceuse',
  bossIntro: 'Les portes s’ouvrent : la Surfaceuse entre sur la glace… et elle fonce sur toi !', bossBack: 'La Surfaceuse refait un tour de piste.', bossSound: 'boss29',
  scale: 104, rateOff: 304, rateCap: 24.5, waveCap: 'Toute la classe se lance sur la glace d’un coup !',
  meet: {
    pingouin: 'Nouveau : le pingouin d’apprentissage. Il se couche sur le ventre… et file tout droit : sors du couloir rouge !',
    crosse: 'Nouveau : la crosse de hockey. Elle vise, puis tire un palet qui rebondit sur la balustrade.',
    patineuse: 'Nouveau : la patineuse. Elle glisse en grands arcs, puis pirouette en lançant des glaçons.'
  },
  pick(t, r) {
    if (t > 8 && r < 0.12 && countType('pingouin') < 6) return 'pingouin';
    if (t > 22 && r < 0.18 && countType('crosse') < 3) return 'crosse';
    if (t > 45 && r < 0.24 && countType('patineuse') < 3) return 'patineuse';
    if (t > 15 && r < 0.5) return 'biffure';
    return 'gribouillis';
  },
  wave(t, i) { return i % 4 === 0 ? 'pingouin' : i % 8 === 2 && t > 50 ? 'crosse' : 'gribouillis'; }
});
VOISIN_SAYS.glace = ['Tiens-moi la main, ça glisse !', 'J’ai les chevilles en coton…', 'Regarde, je fais le pingouin !', 'On boit un chocolat chaud après ?'];

/* ----- la piste ----- */
const PAT = { x0: 200, x1: WORLD.w - 200, y0: 340, y1: WORLD.h - 200, R: 230 };
const PAT_INK = '#2e6e98';
const PATG = { ice: 6, wet: 1.5, wetLife: 4.5, wetGap: 34, wetR: 62 };
function dansPiste(x, y) {   // dans le rectangle arrondi de la piste
  if (x < PAT.x0 || x > PAT.x1 || y < PAT.y0 || y > PAT.y1) return false;
  const dx = Math.max(PAT.x0 + PAT.R - x, 0, x - (PAT.x1 - PAT.R)), dy = Math.max(PAT.y0 + PAT.R - y, 0, y - (PAT.y1 - PAT.R));
  return dx * dx + dy * dy <= PAT.R * PAT.R;
}
function surGlaceNeuve(x, y) {   // sur la bande de glace mouillée que la Surfaceuse vient de lisser
  if (!G.patGlace || !G.patGlace.length) return false;
  const r2 = PATG.wetR * PATG.wetR;
  for (const q of G.patGlace) if ((q.x - x) ** 2 + (q.y - y) ** 2 < r2) return true;
  return false;
}
// sur la glace, la goutte glisse (et encore plus sur la glace neuve) ; sur le tapis, elle accroche
function patGrip(p) {
  if (!enPatinoire()) return piscGrip(p);
  if (!dansPiste(p.x, p.y)) return 14;
  if (!G.patGlisseSeen && G.state === 'play') { G.patGlisseSeen = true; caption('Sur la glace, ça glisse ! Prends ton élan… et anticipe les virages.', 3, 'green'); }
  return surGlaceNeuve(p.x, p.y) ? PATG.wet : PATG.ice;
}
const LOCATION_C = { x: WORLD.w * 0.17, y: 175 }, BUVETTE_C = { x: WORLD.w * 0.84, y: WORLD.h - 92 }, JUGES_C = { x: WORLD.w * 0.8, y: 205 };
// des rayures de lames, tracées une fois pour toutes (des arcs, comme des patineurs qui tournent)
const RAYURES = (() => {
  const out = [];
  for (let i = 0; i < 70; i++) {
    const cx = PAT.x0 + 200 + ((i * 787) % (PAT.x1 - PAT.x0 - 400)), cy = PAT.y0 + 160 + ((i * 433) % (PAT.y1 - PAT.y0 - 320));
    out.push({ cx, cy, r: 120 + (i * 97) % 380, a0: (i * 1.37) % TAU, len: 0.5 + (i % 5) * 0.22 });
  }
  return out;
})();
function pistePath() { ctx.beginPath(); roundRect(PAT.x0, PAT.y0, PAT.x1 - PAT.x0, PAT.y1 - PAT.y0, PAT.R); }

function drawPatinoire(v) {
  const x0 = Math.max(0, v.x0), x1 = Math.min(WORLD.w, v.x1), y0 = Math.max(0, v.y0), y1 = Math.min(WORLD.h, v.y1);
  if (x1 <= x0 || y1 <= y0) return;
  // le tapis de caoutchouc, tout autour
  ctx.save(); ctx.fillStyle = 'rgba(70,90,120,0.1)'; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  if (ZOOM > 0.34) {
    ctx.strokeStyle = 'rgba(70,90,120,0.14)'; ctx.lineWidth = 3; ctx.beginPath();
    for (let x = Math.ceil(x0 / 44) * 44; x < x1; x += 44) {
      const inX = x > PAT.x0 && x < PAT.x1;   // sous la glace, pas de tapis
      for (let y = Math.ceil(y0 / 44) * 44; y < y1; y += 44) { if (inX && y > PAT.y0 && y < PAT.y1) { y = Math.ceil(PAT.y1 / 44) * 44 - 44; continue; } ctx.moveTo(x - 5, y); ctx.lineTo(x + 5, y); }
    }
    ctx.stroke();
  }
  ctx.restore();
  drawPisteGlace(v);
  drawBalustrade();
  if (y0 < 300) drawPatHaut(v);
  if (y1 > PAT.y1) drawPatBas(v);
}
function drawPisteGlace(v) {   // la glace : ses lignes de hockey, ses ronds, ses rayures et ses reflets
  ctx.save(); pistePath();
  ctx.fillStyle = 'rgba(214,236,250,0.7)'; ctx.fill(); ctx.clip();
  const cx = WORLD.w / 2, cy = (PAT.y0 + PAT.y1) / 2, hh = (PAT.y1 - PAT.y0) / 2;
  // les reflets, en longues bandes claires
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  for (let i = 0; i < 6; i++) { const bx = PAT.x0 + 260 + i * 430; ctx.beginPath(); ctx.moveTo(bx, PAT.y0); ctx.lineTo(bx + 90, PAT.y0); ctx.lineTo(bx - 160, PAT.y1); ctx.lineTo(bx - 250, PAT.y1); ctx.closePath(); ctx.fill(); }
  // les lignes : la rouge au milieu, les deux bleues
  ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(200,66,74,0.4)'; ctx.beginPath(); ctx.moveTo(cx, PAT.y0); ctx.lineTo(cx, PAT.y1); ctx.stroke();
  ctx.strokeStyle = 'rgba(60,110,200,0.38)'; ctx.beginPath(); ctx.moveTo(cx - 540, PAT.y0); ctx.lineTo(cx - 540, PAT.y1); ctx.moveTo(cx + 540, PAT.y0); ctx.lineTo(cx + 540, PAT.y1); ctx.stroke();
  ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(200,66,74,0.35)'; ctx.beginPath(); ctx.moveTo(PAT.x0 + 150, PAT.y0); ctx.lineTo(PAT.x0 + 150, PAT.y1); ctx.moveTo(PAT.x1 - 150, PAT.y0); ctx.lineTo(PAT.x1 - 150, PAT.y1); ctx.stroke();
  // le rond central et les quatre ronds d'engagement
  ctx.strokeStyle = 'rgba(60,110,200,0.42)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, 160, 0, TAU); ctx.stroke();
  ctx.fillStyle = 'rgba(60,110,200,0.5)'; ctx.beginPath(); ctx.arc(cx, cy, 12, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(200,66,74,0.36)'; ctx.fillStyle = 'rgba(200,66,74,0.45)';
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    const fx = cx + sx * 880, fy = cy + sy * hh * 0.5;
    ctx.beginPath(); ctx.arc(fx, fy, 120, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(fx, fy, 11, 0, TAU); ctx.fill();
  }
  // les deux petites cages, au bout de la piste
  for (const s of [-1, 1]) {
    const gx = s < 0 ? PAT.x0 + 150 : PAT.x1 - 150;
    ctx.fillStyle = 'rgba(120,170,230,0.3)'; ctx.beginPath(); ctx.arc(gx, cy, 70, s < 0 ? -Math.PI / 2 : Math.PI / 2, s < 0 ? Math.PI / 2 : Math.PI * 1.5); ctx.fill();
    ctx.strokeStyle = 'rgba(200,66,74,0.7)'; ctx.lineWidth = 6; ctx.beginPath(); roundRect(s < 0 ? gx - 54 : gx, cy - 48, 54, 96, 10); ctx.stroke();
    if (ZOOM > 0.3) { ctx.strokeStyle = 'rgba(46,46,51,0.22)'; ctx.lineWidth = 1.5; ctx.beginPath(); for (let k = 1; k < 4; k++) { const nx = s < 0 ? gx - 54 + k * 13.5 : gx + k * 13.5; ctx.moveTo(nx, cy - 48); ctx.lineTo(nx, cy + 48); } for (let k = 1; k < 6; k++) { ctx.moveTo(s < 0 ? gx - 54 : gx, cy - 48 + k * 16); ctx.lineTo(s < 0 ? gx : gx + 54, cy - 48 + k * 16); } ctx.stroke(); }
  }
  // les rayures des lames
  if (ZOOM > 0.3) {
    ctx.strokeStyle = 'rgba(120,150,175,0.32)'; ctx.lineWidth = 1.6; ctx.beginPath();
    for (const r of RAYURES) {
      if (r.cx + r.r < v.x0 || r.cx - r.r > v.x1 || r.cy + r.r < v.y0 || r.cy - r.r > v.y1) continue;
      ctx.moveTo(r.cx + Math.cos(r.a0) * r.r, r.cy + Math.sin(r.a0) * r.r); ctx.arc(r.cx, r.cy, r.r, r.a0, r.a0 + r.len);
    }
    ctx.stroke();
  }
  ctx.restore();
}
function drawBalustrade() {   // la balustrade blanche, sa main courante jaune et la porte de la Surfaceuse, en bas
  ctx.save();
  ctx.strokeStyle = 'rgba(120,130,145,0.45)'; ctx.lineWidth = 34; pistePath(); ctx.stroke();
  ctx.strokeStyle = '#f6f8fa'; ctx.lineWidth = 26; pistePath(); ctx.stroke();
  ctx.strokeStyle = 'rgba(240,196,60,0.85)'; ctx.lineWidth = 6; ctx.beginPath(); roundRect(PAT.x0 - 12, PAT.y0 - 12, PAT.x1 - PAT.x0 + 24, PAT.y1 - PAT.y0 + 24, PAT.R + 12); ctx.stroke();
  // la porte de la Surfaceuse, au milieu du bas : deux battants rayés
  const dx = WORLD.w / 2, dy = PAT.y1;
  ctx.fillStyle = '#dfe6ee'; ctx.fillRect(dx - 130, dy - 14, 260, 30);
  ctx.strokeStyle = 'rgba(200,66,74,0.7)'; ctx.lineWidth = 5; ctx.beginPath();
  for (let x = dx - 120; x < dx + 130; x += 30) { ctx.moveTo(x, dy - 12); ctx.lineTo(x + 18, dy + 14); }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(46,46,51,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(dx, dy - 14); ctx.lineTo(dx, dy + 16); ctx.stroke();
  ctx.restore();
}
function drawPatHaut(v) {   // en haut : les fanions, le titre, le comptoir de location et la table des juges
  ctx.save(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(46,46,51,0.4)';
  const fx0 = Math.max(0, v.x0 - 60), fx1 = Math.min(WORLD.w, v.x1 + 60);
  ctx.beginPath(); for (let x = Math.floor(fx0 / 80) * 80; x <= fx1; x += 80) { const y = 54 + Math.sin(x * 0.004) * 16; if (x === Math.floor(fx0 / 80) * 80) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.stroke();
  for (let x = Math.floor(fx0 / 80) * 80; x <= fx1; x += 80) {
    const y = 54 + Math.sin(x * 0.004) * 16, i = Math.round(x / 80);
    ctx.fillStyle = ['#e84a5a', '#4a9ae8', '#f6c83a', '#5ac06a', '#ffffff'][((i % 5) + 5) % 5]; ctx.globalAlpha = 0.75;
    ctx.beginPath(); ctx.moveTo(x - 18, y); ctx.lineTo(x + 18, y); ctx.lineTo(x, y + 34 + Math.sin(G.time * 3 + i) * 3); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  txt('La patinoire', WORLD.w / 2, 190, 70, { font: FONT_CURSIVE, weight: 400, color: PAT_INK, alpha: 0.45 });
  if (nearV(v, LOCATION_C.x, LOCATION_C.y, 260)) drawLocation(LOCATION_C.x, LOCATION_C.y);
  if (nearV(v, JUGES_C.x, JUGES_C.y, 240)) drawJuges(JUGES_C.x, JUGES_C.y);
}
function drawPatBas(v) {   // en bas : des bancs, et la buvette du chocolat chaud
  ctx.save(); ctx.globalAlpha = 0.5;
  for (const bx of [WORLD.w * 0.12, WORLD.w * 0.3, WORLD.w * 0.62]) {
    if (!nearV(v, bx, WORLD.h - 90, 200)) continue;
    ctx.fillStyle = '#b8864a'; ctx.fillRect(bx - 150, WORLD.h - 110, 300, 26); ctx.fillStyle = '#8a5a2a'; ctx.fillRect(bx - 140, WORLD.h - 84, 12, 34); ctx.fillRect(bx + 128, WORLD.h - 84, 12, 34);
    drawPatinPose(bx - 60, WORLD.h - 128, 0.9, '#e84a5a'); drawPatinPose(bx + 40, WORLD.h - 128, 0.9, '#4a9ae8');
  }
  ctx.restore();
  if (nearV(v, BUVETTE_C.x, BUVETTE_C.y, 220)) drawBuvette(BUVETTE_C.x, BUVETTE_C.y);
}
function drawPatinPose(x, y, s, col) {   // un patin à glace : la chaussure, ses lacets et la lame
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
  ctx.fillStyle = col; ctx.strokeStyle = 'rgba(46,46,51,0.6)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-14, -26); ctx.lineTo(6, -26); ctx.lineTo(8, -6); ctx.quadraticCurveTo(26, -4, 28, 6); ctx.lineTo(-16, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.beginPath(); for (let k = 0; k < 3; k++) { ctx.moveTo(-4, -22 + k * 7); ctx.lineTo(6, -18 + k * 7); } ctx.stroke();
  ctx.strokeStyle = '#9aa4b0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-18, 14); ctx.lineTo(28, 14); ctx.quadraticCurveTo(34, 14, 32, 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-10, 6); ctx.lineTo(-10, 14); ctx.moveTo(20, 6); ctx.lineTo(20, 14); ctx.stroke();
  ctx.restore();
}
function drawLocation(x, y) {   // le comptoir de location : des casiers, une paire de patins dans chacun
  ctx.save(); ctx.globalAlpha = 0.6;
  ctx.fillStyle = '#c8a878'; ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 3;
  ctx.beginPath(); roundRect(x - 190, y - 110, 380, 150, 8); ctx.fill(); ctx.stroke();
  ctx.beginPath(); for (let c = 1; c < 5; c++) { ctx.moveTo(x - 190 + c * 76, y - 110); ctx.lineTo(x - 190 + c * 76, y + 40); } ctx.moveTo(x - 190, y - 35); ctx.lineTo(x + 190, y - 35); ctx.stroke();
  for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) drawPatinPose(x - 152 + c * 76, y - 62 + r * 75, 0.7, ['#e84a5a', '#4a9ae8', '#5ac06a', '#f6a83a', '#9a6ad8'][(r * 2 + c) % 5]);
  ctx.restore();
  txt('location de patins', x, y + 70, 22, { color: PAT_INK, alpha: 0.6 });
}
function drawBuvette(x, y) {   // la buvette : un comptoir, une grosse casserole et des tasses qui fument
  ctx.save(); ctx.globalAlpha = 0.6;
  ctx.fillStyle = '#e8d8b8'; ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 3; ctx.beginPath(); roundRect(x - 150, y - 30, 300, 70, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#c8424a'; for (let i = 0; i < 5; i++) ctx.fillRect(x - 150 + i * 60, y - 50, 30, 20);   // l'auvent rayé
  ctx.fillStyle = '#fffdf4';
  for (let i = 0; i < 4; i++) {
    const cx = x - 100 + i * 66;
    ctx.fillStyle = '#fffdf4'; ctx.beginPath(); roundRect(cx - 14, y - 22, 28, 26, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#7a4a2a'; ctx.fillRect(cx - 11, y - 20, 22, 5);
    ctx.strokeStyle = 'rgba(160,160,170,0.6)'; ctx.lineWidth = 2; ctx.beginPath();   // la vapeur
    for (let k = 0; k < 2; k++) { const sx = cx - 5 + k * 10, ph = G.time * 2 + i + k; ctx.moveTo(sx, y - 28); ctx.quadraticCurveTo(sx + Math.sin(ph) * 6, y - 40, sx, y - 52); }
    ctx.stroke(); ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 3;
  }
  ctx.restore();
  txt('chocolat chaud', x, y + 66, 22, { color: PAT_INK, alpha: 0.6 });
}

/* ----- les ratures de la patinoire ----- */
const PING = { near: 400, aim: 0.75, lock: 0.25, slide: 640, len: 1.05, halfW: 36, dizzy: 1.3, cd: [2.4, 3.4] };
const CROSSE = { keep: 420, arme: 0.7, lock: 0.2, speed: 380, life: 3.2, bounces: 1, cd: [3.8, 5] };
const PIROU = { near: 430, spin: 1.3, every: 0.1, speed: 230, life: 2.6, cd: [3.4, 4.6] };
function stepPatEnemy(e, dt, dx, dy, d, slow, hid) {
  MV.agil = e.agil; MV.x = dx / d * e.speed * slow; MV.y = dy / d * e.speed * slow;
  e.pt -= dt;
  if (e.type === 'pingouin') stepPingouin(e, dt, dx, dy, d, slow, hid);
  else if (e.type === 'crosse') stepCrosse(e, dt, dx, dy, d, slow, hid);
  else stepPatineuse(e, dt, dx, dy, d, slow, hid);
}
function stepPingouin(e, dt, dx, dy, d, slow, hid) {   // il se dandine, se couche sur le ventre, puis file tout droit sur la glace
  e.waddle = (e.waddle || 0) + dt;
  if (e.phase === 'vise') {
    MV.x = 0; MV.y = 0; MV.agil = 12;
    if (e.pt > PING.lock) e.aim = Math.atan2(dy, dx);
    if (e.pt <= 0) { e.phase = 'glisse'; e.pt = PING.len; if (d < 900) AU.play('pingouinGlisse'); }
    return;
  }
  if (e.phase === 'glisse') {
    MV.agil = 30; MV.x = Math.cos(e.aim) * PING.slide; MV.y = Math.sin(e.aim) * PING.slide;
    const out = e.x < 60 || e.x > WORLD.w - 60 || e.y < 60 || e.y > WORLD.h - 60;
    if (e.pt <= 0 || out) { e.phase = 'etourdi'; e.pt = PING.dizzy; if (Math.hypot(e.x - G.p.x, e.y - G.p.y) < 800) AU.play('pingouinPouet'); }
    if (rand() < dt * 30) G.parts.push({ x: e.x - Math.cos(e.aim) * 20, y: e.y - Math.sin(e.aim) * 20, vx: rnd(-40, 40), vy: rnd(-40, 40), life: 0.4, max: 0.4, size: rnd(2, 4), color: '#ffffff', drag: 3 });
    return;
  }
  if (e.phase === 'etourdi') { MV.x = 0; MV.y = 0; MV.agil = 6; if (e.pt <= 0) { e.phase = 'walk'; e.cd = rnd(PING.cd[0], PING.cd[1]); } return; }
  MV.x *= 0.8; MV.y *= 0.8;
  if (Math.abs(dx) > 10) e.face = dx > 0 ? 1 : -1;
  e.cd = (e.cd === undefined ? rnd(1, 2.2) : e.cd) - dt;
  if (e.cd <= 0 && d < PING.near && !hid && G.state === 'play' && !e.copie) { e.phase = 'vise'; e.pt = PING.aim; e.aim = Math.atan2(dy, dx); AU.play('pingouinVise'); }
}
function stepCrosse(e, dt, dx, dy, d, slow, hid) {   // elle garde ses distances, arme son lancer, puis tire un palet
  if (e.phase === 'arme') {
    MV.x = 0; MV.y = 0; MV.agil = 10;
    if (e.pt > CROSSE.lock) e.aim = Math.atan2(dy, dx);
    if (e.pt <= 0) {
      e.phase = 'walk'; e.cd = rnd(CROSSE.cd[0], CROSSE.cd[1]); e.swing = 0.25;
      G.ebul.push({ x: e.x + Math.cos(e.aim) * 30, y: e.y + Math.sin(e.aim) * 30, vx: Math.cos(e.aim) * CROSSE.speed, vy: Math.sin(e.aim) * CROSSE.speed, life: CROSSE.life, palet: true, bounces: CROSSE.bounces, rot: 0 });
      G.paletsTires = (G.paletsTires || 0) + 1;
      if (d < 900) AU.play('paletTir');
    }
    return;
  }
  e.swing = Math.max(0, (e.swing || 0) - dt);
  const side = e.id % 2 ? 1 : -1, pull = (d - CROSSE.keep) / 120, ux = dx / d, uy = dy / d;
  MV.x = (ux * clamp(pull, -1, 1) - uy * side * 0.55) * e.speed * slow; MV.y = (uy * clamp(pull, -1, 1) + ux * side * 0.55) * e.speed * slow;
  if (Math.abs(dx) > 10) e.face = dx > 0 ? 1 : -1;
  e.cd = (e.cd === undefined ? rnd(1.5, 3) : e.cd) - dt;
  if (e.cd <= 0 && d < 820 && !hid && G.state === 'play' && !e.copie) { e.phase = 'arme'; e.pt = CROSSE.arme; e.aim = Math.atan2(dy, dx); if (d < 900) AU.play('crosseArme'); }
}
function stepPatineuse(e, dt, dx, dy, d, slow, hid) {   // elle glisse en grands arcs, puis pirouette en lançant des glaçons en spirale
  e.glide = (e.glide || 0) + dt;
  if (e.phase === 'pirouette') {
    MV.x = 0; MV.y = 0; MV.agil = 8;
    e.spinA = (e.spinA || 0) + dt * 9;
    e.shotT = (e.shotT || 0) - dt;
    if (e.shotT <= 0) {
      e.shotT = PIROU.every;
      for (const off of [0, Math.PI]) { const a = e.spinA + off; G.ebul.push({ x: e.x + Math.cos(a) * 26, y: e.y + Math.sin(a) * 26, vx: Math.cos(a) * PIROU.speed, vy: Math.sin(a) * PIROU.speed, life: PIROU.life, glacon: true, a }); }
      if (Math.hypot(e.x - G.p.x, e.y - G.p.y) < 800) AU.play('glaconTir');
    }
    if (e.pt <= 0) { e.phase = 'walk'; e.cd = rnd(PIROU.cd[0], PIROU.cd[1]); }
    return;
  }
  const w = Math.sin(e.glide * 1.6 + e.id) * 0.9;   // de grands arcs, d'un bord à l'autre
  MV.x = (dx / d * 0.6 - dy / d * w) * e.speed * slow; MV.y = (dy / d * 0.6 + dx / d * w) * e.speed * slow;
  MV.agil = 2.2;
  if (Math.abs(MV.x) > 10) e.face = MV.x > 0 ? 1 : -1;
  e.cd = (e.cd === undefined ? rnd(1.5, 2.8) : e.cd) - dt;
  if (e.cd <= 0 && d < PIROU.near && !hid && G.state === 'play' && !e.copie) { e.phase = 'pirouette'; e.pt = PIROU.spin; e.shotT = 0.2; e.spinA = Math.atan2(dy, dx); AU.play('patineuseSpin'); }
}
function patDeath(e) {
  const col = e.type === 'pingouin' ? '#2e2e33' : e.type === 'crosse' ? '#b8864a' : '#e86aa8';
  for (let i = 0; i < 10; i++) { const a = rnd(TAU), s = rnd(60, 200); G.parts.push({ x: e.x, y: e.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 30, life: 0.7, max: 0.7, size: rnd(2, 5), color: i % 3 ? col : '#ffffff', drag: 3 }); }
  if (e.type === 'pingouin') addText(e.x, e.y - 24, 'pouet !', PAT_INK, 20);
  else if (e.type === 'crosse') addText(e.x, e.y - 24, 'crac, en deux…', PAT_INK, 20);
  else addText(e.x, e.y - 24, 'je suis tombée sur les fesses !', PAT_INK, 20);
}

/* ----- la Surfaceuse ----- */
const SURF = { side: 470, aim: 0.95, lock: 0.32, lisseLen: 1300, lisseSpeed: 820, halfW: 96, volleys: 3, volleyEvery: 0.45, fan: 7, spread: 0.75,
  snowSpeed: 250, klaxonR: 620, klaxonDur: 1.1, klaxonGap: 0.45, rear: 110 };
function surfaceuseWet(e, dt) {   // derrière elle, une bande de glace neuve, toute mouillée
  if (!dansPiste(e.x, e.y)) return;
  const f = e.face || 1, rx = e.x - f * SURF.rear, ry = e.y + 30;
  const q = G.patGlace[G.patGlace.length - 1];
  if (!q || (q.x - rx) ** 2 + (q.y - ry) ** 2 > PATG.wetGap * PATG.wetGap) G.patGlace.push({ x: rx, y: ry, t: 0 });
}
function stepSurfaceuse(e, dt, dx, dy, d, slow) {
  const enraged = e.hp < e.maxHp / 2, p = G.p;
  e.walkT = (e.walkT || 0) + dt; e.blink = Math.max(0, (e.blink || 0) - dt);
  if (Math.abs(dx) > 30 && e.phase !== 'lisse') e.face = dx > 0 ? 1 : -1;
  surfaceuseWet(e, dt);
  if (e.phase === 'vise') {   // elle s'arrête, le gyrophare tourne : le couloir rouge montre où elle va lisser
    e.pt -= dt; MV.x = 0; MV.y = 0; MV.agil = 12;
    if (e.pt > SURF.lock) e.aim = Math.atan2(dy, dx);
    if (e.pt <= 0) { e.phase = 'lisse'; e.pt = SURF.lisseLen / SURF.lisseSpeed; e.cx0 = e.x; e.cy0 = e.y; AU.play('surfLisse'); addText(e.x, e.y - 130, 'Vrrroum !', C.red, 32); }
    return;
  }
  if (e.phase === 'lisse') {   // elle fonce tout droit en lissant la glace
    e.pt -= dt; MV.agil = 30; MV.x = Math.cos(e.aim) * SURF.lisseSpeed; MV.y = Math.sin(e.aim) * SURF.lisseSpeed;
    e.face = Math.cos(e.aim) >= 0 ? 1 : -1;
    const out = e.x < 140 || e.x > WORLD.w - 140 || e.y < 140 || e.y > WORLD.h - 140;
    if (e.pt <= 0 || (out && e.pt < SURF.lisseLen / SURF.lisseSpeed - 0.2)) {
      e.passes = (e.passes || 1) - 1; G.cam.shake = Math.max(G.cam.shake, 5);
      if (e.passes > 0) { e.phase = 'vise'; e.pt = SURF.aim * 0.75; AU.play('surfVise'); }
      else { e.phase = 'walk'; e.atk = enraged ? 2.2 : 3; }
    }
    return;
  }
  // elle tourne autour de la goutte, à distance, en ronronnant
  const ax = clamp(p.x + (e.x >= p.x ? 1 : -1) * SURF.side, 220, WORLD.w - 220), ay = clamp(p.y + Math.sin(e.walkT * 0.6) * 200, 220, WORLD.h - 220);
  const adx = ax - e.x, ady = ay - e.y, ad = Math.hypot(adx, ady) || 1, sp = e.speed * slow * Math.min(4, ad / 100);
  MV.agil = e.agil; MV.x = adx / ad * sp; MV.y = ady / ad * sp;
  if (d < 230) { MV.x -= dx / d * e.speed; MV.y -= dy / d * e.speed; }
  if (e.volley > 0) {   // la neige raclée sur la glace, soufflée par la goulotte, en éventails
    e.volT -= dt;
    if (e.volT <= 0) {
      e.volley--; e.volT = SURF.volleyEvery;
      const n = SURF.fan + (enraged ? 2 : 0), a0 = Math.atan2(dy, dx), mx = e.x + (e.face || 1) * 40, my = e.y - 70;
      for (let i = 0; i < n; i++) { const a = a0 + (i / (n - 1) - 0.5) * SURF.spread * 2 + (e.volley % 2) * 0.09; G.ebul.push({ x: mx, y: my, vx: Math.cos(a) * SURF.snowSpeed, vy: Math.sin(a) * SURF.snowSpeed, life: 3.2, givre: true, sz: 7 + (i % 3) * 2 }); }
      AU.play('surfNeige');
    }
  }
  if (e.honks > 0) {   // pouet, pouet : chaque coup de klaxon part en onde
    e.honkT -= dt;
    if (e.honkT <= 0) { e.honks--; e.honkT = SURF.klaxonGap; G.waves.push({ x: e.x, y: e.y, r: SURF.klaxonR, dur: SURF.klaxonDur, t: 0, klaxon: true }); AU.play('klaxon'); e.blink = 0.3; addText(e.x, e.y - 140, 'POUET !', C.red, 34); }
  }
  e.atk -= dt; if (e.atk > 0) return;
  e.atkN++;
  const m = e.atkN % 3;
  if (m === 1) {   // elle vise, puis lisse la glace en fonçant (deux fois en colère)
    e.phase = 'vise'; e.pt = SURF.aim; e.passes = enraged ? 2 : 1; e.aim = Math.atan2(dy, dx); AU.play('surfVise');
    addText(e.x, e.y - 130, 'Le gyrophare tourne…', PAT_INK, 26);
    if (!G.lisseSeen) { G.lisseSeen = true; caption('La Surfaceuse va foncer tout droit : sors du couloir rouge ! Derrière elle, la glace neuve glisse encore plus.', 3.6, 'pink'); }
  } else if (m === 2) {   // la neige ; en colère, elle appelle deux pingouins
    e.volley = SURF.volleys; e.volT = 0.1; e.atk = enraged ? 2.4 : 3;
    addText(e.x, e.y - 130, 'Pfffiou… de la neige !', PAT_INK, 28);
    if (enraged && countType('pingouin') < 8) {
      for (let i = 0; i < 2; i++) { const an = i * Math.PI + e.atkN; spawnEnemy('pingouin', clamp(e.x + Math.cos(an) * 180, 80, WORLD.w - 80), clamp(e.y + Math.sin(an) * 180, 80, WORLD.h - 80)); }
      G.patAppels = (G.patAppels || 0) + 1;
    }
  } else {   // le klaxon : une onde (deux en colère) qui s'élargissent ; on les passe d'un pâté, ou on reste loin
    e.honks = enraged ? 2 : 1; e.honkT = 0.35; e.atk = enraged ? 2.6 : 3.2;
    if (!G.klaxonSeen) { G.klaxonSeen = true; caption('Pouet pouet ! Les ondes du klaxon font mal : passe-les d’un pâté, ou reste loin.', 3.4, 'pink'); }
  }
}
function stepPatFx(dt) {
  if (!G.patGlace) return;
  for (const q of G.patGlace) q.t += dt;
  if (G.patGlace.length && G.patGlace[0].t > PATG.wetLife) G.patGlace = G.patGlace.filter(q => q.t < PATG.wetLife);
  for (const b of G.ebul) {
    if (b.palet) {   // le palet rebondit sur la balustrade (tant qu'il lui reste des rebonds)
      b.rot += dt * 12;
      if (b.bounces > 0 && b.x > PAT.x0 - 30 && b.x < PAT.x1 + 30 && b.y > PAT.y0 - 30 && b.y < PAT.y1 + 30) {
        let hit = false;
        if (b.x < PAT.x0 + 16 && b.vx < 0) { b.vx = -b.vx; hit = true; } else if (b.x > PAT.x1 - 16 && b.vx > 0) { b.vx = -b.vx; hit = true; }
        if (b.y < PAT.y0 + 16 && b.vy < 0) { b.vy = -b.vy; hit = true; } else if (b.y > PAT.y1 - 16 && b.vy > 0) { b.vy = -b.vy; hit = true; }
        if (hit) { b.bounces--; if (Math.hypot(b.x - G.p.x, b.y - G.p.y) < 900) AU.play('paletRebond'); }
      }
    } else if (b.givre) { b.vx *= 1 - dt * 0.25; b.vy *= 1 - dt * 0.25; }
  }
}
function patDanger(x, y) {
  let s = 0;
  for (const e of G.enemies) {
    if (e.type === 'pingouin' && (e.phase === 'vise' || e.phase === 'glisse')) {
      const ux = Math.cos(e.aim), uy = Math.sin(e.aim), rx = x - e.x, ry = y - e.y, along = rx * ux + ry * uy, cr = Math.abs(rx * uy - ry * ux);
      if (along > -40 && along < PING.slide * PING.len + 60 && cr < PING.halfW + 70) s += 1200 / Math.max(10, cr - PING.halfW + 30);
    } else if (e.type === 'surfaceuse' && (e.phase === 'vise' || e.phase === 'lisse')) {
      const ox = e.phase === 'lisse' ? e.cx0 : e.x, oy = e.phase === 'lisse' ? e.cy0 : e.y, ux = Math.cos(e.aim), uy = Math.sin(e.aim);
      const rx = x - ox, ry = y - oy, along = rx * ux + ry * uy, cr = Math.abs(rx * uy - ry * ux);
      if (along > -60 && along < SURF.lisseLen + 100 && cr < SURF.halfW + 120) s += 3000 / Math.max(10, cr - SURF.halfW + 30);
    }
  }
  for (const b of G.ebul) {   // le palet file vite : on évite tout le chemin qu'il va prendre
    if (!b.palet || Math.abs(b.x - x) > 600 || Math.abs(b.y - y) > 600) continue;
    s += 700 / Math.max(10, segDist(x, y, b.x, b.y, b.x + b.vx * 0.7, b.y + b.vy * 0.7) - 10);
  }
  for (const wv of G.waves) {   // l'anneau du klaxon qui arrive
    if (wv.hit || wv.t >= wv.dur) continue;
    const rr = wv.r * ease(Math.min(1, wv.t / wv.dur)), dd = Math.hypot(x - wv.x, y - wv.y);
    if (dd > rr - 20 && dd < rr + 160) s += 900 / Math.max(10, dd - rr + 30);
  }
  return s;
}

/* ----- dessin ----- */
function drawPingouin(e, fl) {   // un pingouin d'apprentissage en plastique : le ventre blanc, le bec orange, et sa poignée pour se tenir
  const f = e.face || 1, ventre = e.phase === 'glisse' || e.phase === 'vise';
  ctx.fillStyle = 'rgba(46,46,51,0.15)'; ctx.beginPath(); ctx.ellipse(0, 22, 22, 7, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (ventre) {   // couché sur le ventre, tourné vers là où il va filer
    const a = e.aim || 0; ctx.rotate(Math.cos(a) >= 0 ? a : a + Math.PI); ctx.scale(Math.cos(a) >= 0 ? 1 : -1, 1);
    ctx.fillStyle = fl ? '#8a8a92' : '#2e2e33'; ctx.beginPath(); ctx.ellipse(0, 4, 30, 15, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fffdf4'; ctx.beginPath(); ctx.ellipse(2, 9, 24, 8, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#f6a83a'; ctx.beginPath(); ctx.moveTo(28, 0); ctx.lineTo(40, 3); ctx.lineTo(28, 7); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(20, -2, 4, 0, TAU); ctx.fill(); ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(21, -2, 2, 0, TAU); ctx.fill();
    ctx.fillStyle = '#f6a83a'; ctx.beginPath(); ctx.ellipse(-30, 2, 6, 4, 0, 0, TAU); ctx.ellipse(-30, 10, 6, 4, 0, 0, TAU); ctx.fill();
    ctx.restore(); return;
  }
  const wd = Math.sin((e.waddle || 0) * 9) * 0.12;
  ctx.rotate(wd); ctx.scale(f, 1);
  ctx.strokeStyle = '#4a9ae8'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-14, -16); ctx.lineTo(-14, -38); ctx.lineTo(14, -38); ctx.lineTo(14, -16); ctx.stroke();   // la poignée
  ctx.fillStyle = fl ? '#8a8a92' : '#2e2e33'; ctx.beginPath(); ctx.ellipse(0, 0, 18, 22, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#fffdf4'; ctx.beginPath(); ctx.ellipse(3, 5, 12, 15, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(-2, -10, 4.5, 0, TAU); ctx.arc(8, -10, 4.5, 0, TAU); ctx.fill();
  ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(-1, -10, 2.2, 0, TAU); ctx.arc(9, -10, 2.2, 0, TAU); ctx.fill();
  ctx.fillStyle = '#f6a83a'; ctx.beginPath(); ctx.moveTo(2, -5); ctx.lineTo(14, -2); ctx.lineTo(2, 1); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-7, 21, 7, 4, 0, 0, TAU); ctx.ellipse(8, 21, 7, 4, 0, 0, TAU); ctx.fill();   // les pattes
  ctx.fillStyle = '#c8424a'; ctx.beginPath(); ctx.moveTo(-17, -16); ctx.quadraticCurveTo(0, -26, 17, -16); ctx.lineTo(15, -12); ctx.quadraticCurveTo(0, -20, -15, -12); ctx.closePath(); ctx.fill();   // l'écharpe
  ctx.fillRect(-14, -14, 6, 16);
  ctx.restore();
  if (e.phase === 'etourdi') for (let i = 0; i < 3; i++) { const a = G.time * 6 + i * TAU / 3; txt('✦', Math.cos(a) * 22, -40 + Math.sin(a) * 7, 14, { color: C.gold }); }
}
function drawCrosse(e, fl) {   // une crosse de hockey, droite sur sa palette, un casque sur le manche et deux yeux
  const f = e.face || 1, arme = e.phase === 'arme', k = arme ? 1 - Math.max(0, e.pt) / CROSSE.arme : 0;
  const lean = arme ? -0.7 * k : (e.swing > 0 ? 0.6 * e.swing / 0.25 : Math.sin(G.time * 3 + (e.id || 0)) * 0.08);
  ctx.fillStyle = 'rgba(46,46,51,0.15)'; ctx.beginPath(); ctx.ellipse(0, 24, 22, 6, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.scale(f, 1); ctx.translate(0, 20); ctx.rotate(lean); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.fillStyle = fl ? '#ffe8c0' : '#c8965a'; ctx.strokeStyle = '#7a5a2a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-4, -64); ctx.lineTo(4, -64); ctx.lineTo(5, -6); ctx.lineTo(-5, -6); ctx.closePath(); ctx.fill(); ctx.stroke();   // le manche
  ctx.beginPath(); ctx.moveTo(-5, -10); ctx.lineTo(5, -10); ctx.quadraticCurveTo(8, 0, 30, 0); ctx.lineTo(30, 6); ctx.lineTo(-4, 6); ctx.closePath(); ctx.fill(); ctx.stroke();   // la palette
  ctx.fillStyle = '#2e2e33'; ctx.fillRect(-5, -40, 10, 14);   // le ruban adhésif noir
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(-1, -52, 4, 0, TAU); ctx.arc(8, -52, 4, 0, TAU); ctx.fill();
  ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(0, -52, 2, 0, TAU); ctx.arc(9, -52, 2, 0, TAU); ctx.fill();
  ctx.fillStyle = '#c8424a'; ctx.beginPath(); ctx.arc(2, -64, 10, Math.PI, 0); ctx.fill(); ctx.fillRect(-8, -64, 20, 3);   // le casque
  ctx.restore();
}
function drawPatineuse(e, fl) {   // un gribouillis en tutu, bonnet à pompon, sur deux patins ; elle tourne sur elle-même en pirouette
  const spin = e.phase === 'pirouette', f = e.face || 1, sq = spin ? Math.cos((e.spinA || 0) * 2) : 1;
  ctx.fillStyle = 'rgba(46,46,51,0.15)'; ctx.beginPath(); ctx.ellipse(0, 26, 20, 6, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.scale(f * (spin ? Math.max(0.25, Math.abs(sq)) * Math.sign(sq || 1) : 1), 1); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.strokeStyle = '#9aa4b0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-14, 24); ctx.lineTo(-2, 24); ctx.moveTo(4, 24); ctx.lineTo(16, 24); ctx.stroke();   // les lames
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = 'rgba(46,46,51,0.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); roundRect(-12, 14, 9, 9, 2); roundRect(5, 14, 9, 9, 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = fl ? '#c8c8d0' : C.graphite; ctx.lineWidth = 3; ctx.beginPath();   // le corps griffonné
  for (let i = 0; i < 7; i++) { const a = i * 2.1 + (e.boilOff || 0), r = 9 + (i % 3) * 2; if (i === 0) ctx.moveTo(Math.cos(a) * r, -6 + Math.sin(a) * r * 1.2); else ctx.lineTo(Math.cos(a) * r, -6 + Math.sin(a) * r * 1.2); }
  ctx.stroke();
  ctx.fillStyle = fl ? '#ffe0f0' : 'rgba(240,120,180,0.75)'; ctx.beginPath();   // le tutu
  for (let i = 0; i <= 10; i++) { const x = -20 + i * 4, y = 6 + (i % 2 ? 8 : 0); if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
  ctx.lineTo(14, 2); ctx.lineTo(-14, 2); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = fl ? '#c8c8d0' : C.graphite; ctx.lineWidth = 2.5; ctx.beginPath();   // les bras : en l'air pour la pirouette
  if (spin) { ctx.moveTo(-8, -12); ctx.lineTo(-4, -34); ctx.moveTo(8, -12); ctx.lineTo(4, -34); } else { ctx.moveTo(-9, -8); ctx.lineTo(-24, -14); ctx.moveTo(9, -8); ctx.lineTo(24, -2); }
  ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(-3, -10, 3.5, 0, TAU); ctx.arc(5, -10, 3.5, 0, TAU); ctx.fill();
  ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(-2, -10, 1.8, 0, TAU); ctx.arc(6, -10, 1.8, 0, TAU); ctx.fill();
  ctx.fillStyle = '#5ac06a'; ctx.beginPath(); ctx.arc(1, -20, 9, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(1, -30, 4, 0, TAU); ctx.fill();   // le bonnet
  ctx.restore();
}
function drawPatEnemy(e, fr, fl) {
  if (e.type === 'pingouin') drawPingouin(e, fl);
  else if (e.type === 'crosse') drawCrosse(e, fl);
  else drawPatineuse(e, fl);
}
function drawSurfaceuse(e, fr, fl) {   // la Surfaceuse : une grosse machine bleue et blanche, sa cuve à neige, son gyrophare, ses phares-yeux et sa raclette
  const f = e.face || 1, enraged = e.hp < e.maxHp / 2, walk = e.walkT || G.time, vibe = Math.sin(walk * 30) * 1.2;
  ctx.fillStyle = 'rgba(46,46,51,0.18)'; ctx.beginPath(); ctx.ellipse(0, 66, 130, 18, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.scale(f, 1); ctx.translate(0, vibe); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.fillStyle = '#9aa4b0'; ctx.strokeStyle = '#4a5460'; ctx.lineWidth = 4;   // la raclette, derrière, au ras de la glace
  ctx.beginPath(); roundRect(-150, 30, 40, 34, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(140,200,240,0.6)'; ctx.fillRect(-156, 60, 52, 6);
  ctx.fillStyle = fl ? '#e8f0ff' : enraged ? '#3a78c8' : '#4a8ad8'; ctx.strokeStyle = '#1e4a88'; ctx.lineWidth = 5;
  ctx.beginPath(); roundRect(-120, -30, 230, 84, 18); ctx.fill(); ctx.stroke();   // le corps
  ctx.fillStyle = '#fffdf4'; ctx.fillRect(-116, 8, 222, 14);   // la bande blanche
  ctx.fillStyle = '#c8424a'; ctx.fillRect(-116, 22, 222, 5);
  ctx.fillStyle = fl ? '#ffffff' : '#e8eef4'; ctx.strokeStyle = '#4a5460'; ctx.lineWidth = 4;   // la cuve à neige, et son tas de neige
  ctx.beginPath(); ctx.moveTo(-110, -30); ctx.lineTo(-100, -86); ctx.lineTo(10, -86); ctx.lineTo(20, -30); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(-100, -86); ctx.quadraticCurveTo(-70, -116, -45, -94); ctx.quadraticCurveTo(-20, -120, 10, -86); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#4a5460'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(10, -78); ctx.quadraticCurveTo(40, -110, 60, -98); ctx.stroke();   // la goulotte
  ctx.fillStyle = 'rgba(200,230,250,0.55)'; ctx.strokeStyle = '#1e4a88'; ctx.lineWidth = 3; ctx.beginPath(); roundRect(30, -78, 60, 50, 8); ctx.fill(); ctx.stroke();   // la cabine
  ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(58, -48, 9, 0, TAU); ctx.fill();   // un petit gribouillis au volant…
  ctx.fillStyle = '#f6c83a'; ctx.beginPath(); ctx.arc(58, -56, 9, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(58, -66, 3.5, 0, TAU); ctx.fill();   // … en bonnet
  const rot = e.phase === 'vise' || e.phase === 'lisse' || enraged ? G.time * 10 : G.time * 3;   // le gyrophare orange
  ctx.fillStyle = '#f6a83a'; ctx.beginPath(); roundRect(52, -94, 14, 16, 4); ctx.fill();
  ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#ffc84a'; ctx.beginPath(); ctx.moveTo(59, -86); ctx.arc(59, -86, 60, rot, rot + 0.6); ctx.closePath(); ctx.fill(); ctx.restore();
  for (const wx of [-80, 70]) {   // les grosses roues
    ctx.fillStyle = '#2e2e33'; ctx.beginPath(); ctx.arc(wx, 54, 22, 0, TAU); ctx.fill();
    ctx.fillStyle = '#9aa4b0'; ctx.beginPath(); ctx.arc(wx, 54, 9, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#2e2e33'; ctx.lineWidth = 2; ctx.beginPath(); const a = walk * 6; ctx.moveTo(wx + Math.cos(a) * 9, 54 + Math.sin(a) * 9); ctx.lineTo(wx - Math.cos(a) * 9, 54 - Math.sin(a) * 9); ctx.stroke();
  }
  const lk = Math.atan2(G.p.y - (e.y || 0), (G.p.x - (e.x || 0)) * f), open = e.blink > 0 ? 0.3 : 1;   // les deux phares : ses yeux
  for (const ey of [-12, 30]) {
    ctx.fillStyle = '#fff6c0'; ctx.strokeStyle = '#1e4a88'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(104, ey, 12, 13 * open, 0, 0, TAU); ctx.fill(); ctx.stroke();
    if (open > 0.5) { ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(104 + Math.cos(lk) * 4, ey + Math.sin(lk) * 5, 5, 0, TAU); ctx.fill(); }
  }
  if (enraged) { ctx.strokeStyle = '#1e4a88'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(92, -30); ctx.lineTo(116, -22); ctx.stroke(); }   // un sourcil froncé
  ctx.strokeStyle = '#1e4a88'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(100, 10); ctx.quadraticCurveTo(110, enraged ? 4 : 16, 118, 10); ctx.stroke();   // la bouche, sur la calandre
  ctx.restore();
}
function drawPatUnder() {   // sous les ratures : la glace neuve, le couloir du pingouin et celui de la Surfaceuse, la visée des crosses
  if (!G.patGlace) return;
  if (G.patGlace.length) {
    ctx.save(); ctx.fillStyle = 'rgba(170,220,250,1)';
    for (const q of G.patGlace) { ctx.globalAlpha = 0.32 * clamp(1 - (q.t - PATG.wetLife + 1) / 1, 0, 1); ctx.beginPath(); ctx.arc(q.x, q.y, PATG.wetR, 0, TAU); ctx.fill(); }
    ctx.globalAlpha = 0.5; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.beginPath();
    for (let i = 0; i < G.patGlace.length; i += 3) { const q = G.patGlace[i]; ctx.moveTo(q.x - 20, q.y - 10); ctx.lineTo(q.x + 14, q.y - 22); }
    ctx.stroke(); ctx.restore();
  }
  for (const e of G.enemies) {
    if (e.dead) continue;
    if (e.type === 'pingouin' && e.phase === 'vise') {
      const L = PING.slide * PING.len, hw = PING.halfW;
      ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.aim);
      ctx.fillStyle = C.red; ctx.globalAlpha = 0.1 + 0.1 * Math.sin(G.time * 20); ctx.fillRect(0, -hw, L, hw * 2);
      ctx.globalAlpha = 0.55; ctx.strokeStyle = C.red; ctx.lineWidth = 3; ctx.setLineDash([12, 10]); ctx.beginPath(); ctx.moveTo(0, -hw); ctx.lineTo(L, -hw); ctx.moveTo(0, hw); ctx.lineTo(L, hw); ctx.stroke();
      ctx.restore();
    } else if (e.type === 'crosse' && e.phase === 'arme') {
      ctx.save(); ctx.globalAlpha = 0.6; ctx.strokeStyle = C.red; ctx.lineWidth = 3; ctx.setLineDash([6, 10]); ctx.lineDashOffset = -G.time * 50;
      ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(e.x + Math.cos(e.aim) * 620, e.y + Math.sin(e.aim) * 620); ctx.stroke(); ctx.restore();
    } else if (e.type === 'surfaceuse' && e.phase === 'vise') {
      const L = SURF.lisseLen, hw = SURF.halfW;
      ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.aim);
      ctx.fillStyle = C.red; ctx.globalAlpha = 0.12 + 0.1 * Math.sin(G.time * 18); ctx.fillRect(0, -hw, L, hw * 2);
      ctx.globalAlpha = 0.55; ctx.strokeStyle = C.red; ctx.lineWidth = 4; ctx.setLineDash([16, 12]); ctx.lineDashOffset = -G.time * 60;
      ctx.beginPath(); ctx.moveTo(0, -hw); ctx.lineTo(L, -hw); ctx.moveTo(0, hw); ctx.lineTo(L, hw); ctx.stroke(); ctx.setLineDash([]);
      ctx.lineWidth = 6; ctx.beginPath(); for (let x = 160; x < L; x += 230) { ctx.moveTo(x, -26); ctx.lineTo(x + 30, 0); ctx.lineTo(x, 26); } ctx.stroke();
      ctx.restore();
    }
  }
}
function drawPatFx() {   // les palets, les glaçons et la neige soufflée
  if (!G.patGlace) return;
  for (const b of G.ebul) {
    if (b.palet) {
      ctx.save(); ctx.translate(b.x, b.y);
      ctx.fillStyle = 'rgba(46,46,51,0.2)'; ctx.beginPath(); ctx.ellipse(2, 6, 13, 5, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#1c1c22'; ctx.beginPath(); ctx.ellipse(0, 0, 13, 8, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#3a3a44'; ctx.beginPath(); ctx.ellipse(0, -3, 13, 7, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(0, -3, 8, 4, b.rot, 0, Math.PI); ctx.stroke();
      ctx.restore();
    } else if (b.glacon) {
      const a = Math.atan2(b.vy, b.vx);
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(a); ctx.fillStyle = 'rgba(190,230,255,0.95)'; ctx.strokeStyle = '#5a9ac8'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(11, 0); ctx.lineTo(-3, -5); ctx.lineTo(-9, 0); ctx.lineTo(-3, 5); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    } else if (b.givre) {
      ctx.save(); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = 'rgba(90,140,190,0.6)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(b.x, b.y, b.sz || 8, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
    }
  }
}

/* ----- les sons et l'air de la patinoire ----- */
Object.assign(AU.extra, {
  patKill(k) { if (this.throttle('kill', 45)) { this.tone([783.99, 880, 987.77, 1174.66, 1318.51][k % 5], 0.12, { type: 'sine', vol: 0.05 }); this.tone(2349.32, 0.1, { type: 'sine', vol: 0.02, when: 0.04 }); } },
  pingouinVise() { if (this.throttle('pingouinVise', 150)) this.tone(523.25, 0.18, { type: 'square', vol: 0.025, slide: 0.7 }); },
  pingouinGlisse() { if (this.throttle('pingouinGlisse', 150)) { this.noise(0.9, { f: 3200, q: 0.6, vol: 0.05, sweep: 0.6 }); this.tone(660, 0.5, { type: 'triangle', vol: 0.03, slide: 0.6 }); } },
  pingouinPouet() { if (this.throttle('pingouinPouet', 150)) { this.tone(392, 0.09, { type: 'square', vol: 0.04 }); this.tone(330, 0.12, { type: 'square', vol: 0.04, when: 0.1 }); } },
  crosseArme() { if (this.throttle('crosseArme', 150)) this.noise(0.25, { f: 1200, q: 0.8, vol: 0.04, sweep: 1.6 }); },
  paletTir() { if (this.throttle('paletTir', 100)) { this.noise(0.05, { f: 2400, q: 1.4, vol: 0.14 }); this.tone(220, 0.06, { type: 'square', vol: 0.04 }); } },
  paletRebond() { if (this.throttle('paletRebond', 80)) { this.noise(0.06, { f: 900, q: 1, vol: 0.12, type: 'lowpass' }); this.tone(160, 0.08, { vol: 0.08 }); } },
  patineuseSpin() { if (this.throttle('patineuseSpin', 200)) this.noise(1.2, { f: 4000, q: 1.2, vol: 0.035, sweep: 1.3 }); },
  glaconTir() { if (this.throttle('glaconTir', 90)) this.tone(1800 + Math.random() * 900, 0.06, { type: 'sine', vol: 0.02 }); },
  surfVise() { for (let i = 0; i < 4; i++) this.tone(880, 0.12, { type: 'square', vol: 0.03, when: i * 0.22 }); },
  surfLisse() { this.tone(82.41, 0.9, { type: 'sawtooth', vol: 0.06, slide: 1.5 }); this.noise(0.9, { f: 2600, q: 0.5, vol: 0.06, sweep: 0.7 }); },
  surfNeige() { if (this.throttle('surfNeige', 120)) this.noise(0.35, { f: 2200, q: 0.5, vol: 0.07, sweep: 0.5 }); },
  klaxon() { if (this.throttle('klaxon', 120)) { this.tone(392, 0.28, { type: 'sawtooth', vol: 0.06 }); this.tone(493.88, 0.28, { type: 'sawtooth', vol: 0.05 }); } },
  boss29() { this.tone(98, 1.2, { type: 'sawtooth', vol: 0.06, slide: 1.3 }); this.noise(1.2, { f: 400, q: 0.6, vol: 0.08, type: 'lowpass' }); for (let i = 0; i < 2; i++) { this.tone(392, 0.25, { type: 'sawtooth', vol: 0.06, when: 1.3 + i * 0.35 }); this.tone(493.88, 0.25, { type: 'sawtooth', vol: 0.05, when: 1.3 + i * 0.35 }); } [392, 493.88, 587.33, 783.99].forEach((f, i) => this.tone(f, 0.4, { type: 'triangle', vol: 0.05, when: 2.1 + i * 0.1 })); }
});
// l'air de la patinoire (original, en sol majeur, à quatre temps), une croche par case ; 0 = silence
AU.PATI = [587.33, 0, 783.99, 0, 987.77, 0, 880, 783.99, 739.99, 0, 783.99, 0, 880, 0, 0, 0,
  659.25, 0, 880, 0, 1046.5, 0, 987.77, 880, 783.99, 0, 739.99, 0, 659.25, 0, 0, 0,
  587.33, 0, 783.99, 0, 987.77, 0, 1174.66, 0, 1046.5, 0, 987.77, 0, 880, 0, 783.99, 0,
  659.25, 739.99, 783.99, 0, 880, 0, 739.99, 0, 783.99, 0, 0, 0, 587.33, 0, 0, 0];
AU.beats[29] = function (when, s, intensity, bossOn) {   // une basse qui sautille, l'orgue de la patinoire sur les contretemps, des grelots, et l'air en clochettes
  const beat = this.BEAT, i = s % 64, bar = Math.floor(i / 8), j = i % 8;
  const root = [98, 73.42, 110, 65.41, 98, 65.41, 73.42, 98][bar], minor = bar === 2;
  if (j % 2 === 0) this.tone(j % 4 === 0 ? root : root * 1.5, beat * 0.9, { type: 'triangle', vol: 0.14, when, dest: this.mus, attack: 0.005 });
  if (j % 4 === 2) [2, minor ? 2.38 : 2.52, 3].forEach((m, k) => this.tone(root * m * 2, beat * 0.5, { type: 'square', vol: 0.012, when: when + k * 0.005, dest: this.mus, attack: 0.004 }));
  if (intensity > 0.1 || s >= 32) this.noise(0.04, { f: 6500, q: 2, vol: j % 2 ? 0.012 : 0.022, when, dest: this.mus });   // les grelots
  const n = this.PATI[i];
  if (n && (s >= 32 || intensity > 0.15)) { this.tone(n, beat * 1.2, { type: 'sine', vol: 0.055, when, dest: this.mus, attack: 0.002 }); this.tone(n * 2, beat * 0.4, { type: 'sine', vol: 0.012, when, dest: this.mus, attack: 0.001 }); }
  if (bossOn && j === 0) this.noise(0.08, { f: 220, q: 1, vol: 0.06, when, type: 'lowpass' });
};
