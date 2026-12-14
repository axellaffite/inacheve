'use strict';
// Chapitre XXV (itération 48) : le verger, promis par la marge du potager (« la cueillette ? les confitures ? »).
// Le verger de l'école en automne : des rangées de pommiers, des feuilles mortes, l'échelle, les cagettes et la cabane à fruits.
// Des guêpes qui bourdonnent puis piquent (et adorent les pommes tombées), des écureuils qui lancent des noisettes en cloche,
// des pies voleuses (elles chipent tes lettres, et même une pomme de ton panier), et le Grand Pressoir, qui serre, qui
// lance ses pommes et qui arrose tout de jus.

const NOTES_VERG = [
  { x: WORLD.w / 2, y: -150, t: '— carnet n° 19 · chapitre XXV : le verger —', r: -0.02 },
  { x: WORLD.w * 0.72, y: -96, t: 'ajouté : la cueillette', r: 0.025 },
  { x: WORLD.w + 175, y: WORLD.h * 0.3, t: 'ici, plus tard :', r: 0.06 },
  { x: WORLD.w + 190, y: WORLD.h * 0.3 + 46, t: 'la tarte ? → à l’atelier !', r: 0.04 },
  { x: -185, y: WORLD.h * 0.45, t: 'on ne grimpe', r: -0.07 },
  { x: -175, y: WORLD.h * 0.45 + 44, t: 'pas aux', r: -0.05 },
  { x: -160, y: WORLD.h * 0.45 + 88, t: 'arbres !', r: -0.04 },
  { x: WORLD.w * 0.28, y: WORLD.h + 140, t: 'une pomme par jour…', r: 0.03 },
  { x: WORLD.w * 0.7, y: WORLD.h + 150, t: 'quarante-huitième passage !', r: -0.03 },
  { x: WORLD.w + 165, y: WORLD.h * 0.78, t: 'ça sent la compote', r: 0.08 },
  { x: -170, y: WORLD.h * 0.15, t: 'cueillette : le mardi', r: 0.05 },
  { x: WORLD.w * 0.3, y: -96, t: 'un dix-neuvième cahier', r: -0.02 }
];
const DICTEES_VERG = ['NOIX', 'POMME', 'POIRE', 'PANIER', 'ÉCHELLE', 'VERGER', 'COMPOTE', 'CUEILLETTE', 'CONFITURE', 'ÉCUREUIL'];
const VERG_TYPES = new Set(['guepe', 'ecureuil', 'pie']);
Object.assign(ETYPES, {
  guepe: { r: 13, hp: 11, speed: 118, dmg: 1, xp: 3, agil: 6 },
  ecureuil: { r: 18, hp: 17, speed: 110, dmg: 1, xp: 4, agil: 5 },
  pie: { r: 17, hp: 22, speed: 150, dmg: 1, xp: 5, agil: 3 },
  pressoir: { r: 95, hp: 1950, speed: 44, dmg: 2, xp: 300, agil: 1.2, boss: true }
});
const enVerger = () => CH().paper === 'verger';

CHAPTERS.push({
  num: 'XXV', name: 'Le verger', done: 'Le verger : le panier est plein !', paper: 'verger', notes: NOTES_VERG, dictees: DICTEES_VERG,
  intro: 'Chapitre XXV : le verger. Panier au bras, c’est jour de cueillette !', boss: 'pressoir', bossName: 'Le Grand Pressoir',
  bossIntro: 'Le Grand Pressoir sort de la cabane à fruits… et il a soif de pommes !', bossBack: 'Le Grand Pressoir serre encore.', bossSound: 'boss25',
  scale: 95, rateOff: 292, rateCap: 24, waveCap: 'Tout le verger bourdonne d’un coup !',
  meet: {
    guepe: 'Nouveau : la guêpe. Elle s’arrête… et pique tout droit ! Elle adore les pommes tombées.',
    ecureuil: 'Nouveau : l’écureuil. Il lance ses noisettes en cloche : sors du rond !',
    pie: 'Nouveau : la pie voleuse. Elle chipe tes lettres… et même les pommes de ton panier !'
  },
  pick(t, r) {
    if (t > 8 && r < 0.14 && countType('guepe') < 7) return 'guepe';
    if (t > 26 && r < 0.21 && countType('ecureuil') < 4) return 'ecureuil';
    if (t > 50 && r < 0.25 && countType('pie') < 3) return 'pie';
    if (t > 15 && r < 0.5) return 'biffure';
    return 'gribouillis';
  },
  wave(t, i) { return i % 4 === 0 ? 'guepe' : i % 8 === 2 && t > 50 ? 'ecureuil' : 'gribouillis'; }
});
VOISIN_SAYS.verger = ['Une pomme m’est tombée sur la tête !', 'Chut… l’écureuil nous regarde.', 'Moi, je préfère les poires.', 'Hé ! La pie a pris mon goûter !'];

/* ----- la page : le verger de l'école ----- */
const VERG_INK = '#7a3a1e';
const ECHELLE = { x: 640, y: 1500 }, CAGETTES = { x: 2350, y: 1560 }, CABANE_F = { x: 2420, y: 420 }, PANNEAU_V = { x: 1420, y: 1100 };
const VERGER_DECOR = (() => {   // les arbres du verger, les feuilles mortes et les touffes d'herbe, tirés une fois pour toutes (hasard à part)
  const r = mulberry32(2525), arbres = [], feuilles = [];
  for (let row = 0; row < 3; row++) for (let i = 0; i < 6; i++) {
    const x = 380 + i * 360 + (row % 2) * 180 + (r() - 0.5) * 50, y = 330 + row * 620 + (r() - 0.5) * 40;
    if (Math.abs(x - CABANE_F.x) < 330 && Math.abs(y - CABANE_F.y) < 300) continue;
    if (Math.abs(x - PANNEAU_V.x) < 260 && Math.abs(y - PANNEAU_V.y) < 220) continue;
    arbres.push({ x, y, s: 0.8 + r() * 0.3, poire: r() < 0.25, seed: r() * 1000 });
  }
  for (let i = 0; i < 240; i++) feuilles.push({ x: 60 + r() * (WORLD.w - 120), y: 60 + r() * (WORLD.h - 120), a: r() * TAU, c: Math.floor(r() * 4), s: 0.7 + r() * 0.6, k: r() < 0.3 ? 1 : 0 });
  return { arbres, feuilles };
})();
const FEUILLE_COL = ['#d8742a', '#c8423a', '#e8b23a', '#9a6a2a'];
function drawVerger(v) {
  const x0 = Math.max(0, v.x0), x1 = Math.min(WORLD.w, v.x1), y0 = Math.max(0, v.y0), y1 = Math.min(WORLD.h, v.y1);
  if (x1 <= x0 || y1 <= y0) return;
  ctx.fillStyle = 'rgba(170,190,90,0.11)'; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);   // l'herbe d'automne
  ctx.strokeStyle = C.margin; ctx.globalAlpha = 0.55; ctx.lineWidth = 2.2 / ZOOM;
  ctx.beginPath(); ctx.moveTo(MARGIN_X, y0); ctx.lineTo(MARGIN_X, y1); ctx.stroke(); ctx.globalAlpha = 1;
  if (v.y0 < 300) txt('Le verger', WORLD.w / 2, 170, 70, { font: FONT_CURSIVE, weight: 400, color: VERG_INK, alpha: 0.45 });
  const near = (x, y, m) => x + m > v.x0 && x - m < v.x1 && y + m > v.y0 && y - m < v.y1;
  if (ZOOM > 0.32) {
    ctx.save(); ctx.lineCap = 'round';
    for (const f of VERGER_DECOR.feuilles) {
      if (!near(f.x, f.y, 20)) continue;
      if (f.k) { ctx.strokeStyle = '#7a9a3a'; ctx.globalAlpha = 0.35; ctx.lineWidth = 2; ctx.beginPath(); for (const dx of [-6, 0, 6]) { ctx.moveTo(f.x + dx * f.s, f.y); ctx.lineTo(f.x + dx * 1.6 * f.s, f.y - 11 * f.s); } ctx.stroke(); }
      else { ctx.fillStyle = FEUILLE_COL[f.c]; ctx.globalAlpha = 0.42; ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.a); ctx.beginPath(); ctx.ellipse(0, 0, 9 * f.s, 4.5 * f.s, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    }
    ctx.restore();
  }
  for (const a of VERGER_DECOR.arbres) if (near(a.x, a.y, 200)) drawArbreDecor(a);
  if (near(ECHELLE.x, ECHELLE.y, 220)) drawEchelle(ECHELLE.x, ECHELLE.y);
  if (near(CAGETTES.x, CAGETTES.y, 220)) drawCagettes(CAGETTES.x, CAGETTES.y);
  if (near(CABANE_F.x, CABANE_F.y, 320)) drawCabaneFruits(CABANE_F.x, CABANE_F.y);
  if (near(PANNEAU_V.x, PANNEAU_V.y, 220)) drawPanneauVerger(PANNEAU_V.x, PANNEAU_V.y);
}
function drawArbreDecor(a) {   // un arbre du verger, pâle : un tronc, une couronne, quelques fruits
  ctx.save(); ctx.translate(a.x, a.y); ctx.scale(a.s, a.s); ctx.globalAlpha = 0.32;
  ctx.fillStyle = '#7a5230'; ctx.beginPath(); ctx.moveTo(-12, 90); ctx.lineTo(-8, -20); ctx.lineTo(8, -20); ctx.lineTo(14, 90); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6a9a3a';
  for (const [dx, dy, r] of [[-50, -60, 56], [45, -66, 58], [0, -110, 64], [-10, -40, 52]]) { ctx.beginPath(); ctx.arc(dx, dy, r, 0, TAU); ctx.fill(); }
  ctx.fillStyle = a.poire ? '#d8c04a' : '#d8403a';
  for (let i = 0; i < 6; i++) { const an = a.seed + i * 2.1, rr = 30 + (i * 17) % 50; ctx.beginPath(); ctx.arc(Math.cos(an) * rr, -80 + Math.sin(an) * rr * 0.7, 8, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function drawEchelle(x, y) {   // l'échelle de bois couchée dans l'herbe
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.35); ctx.globalAlpha = 0.5; ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-180, -24); ctx.lineTo(180, -24); ctx.moveTo(-180, 24); ctx.lineTo(180, 24); ctx.stroke();
  ctx.lineWidth = 5; ctx.beginPath(); for (let i = -150; i <= 150; i += 50) { ctx.moveTo(i, -24); ctx.lineTo(i, 24); } ctx.stroke();
  ctx.restore();
  txt('l’échelle (on ne grimpe pas !)', x, y + 90, 22, { color: VERG_INK, alpha: 0.6, rot: -0.03 });
}
function drawCagettes(x, y) {   // trois cagettes empilées, pleines de pommes
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = 0.5; ctx.lineJoin = 'round';
  for (const [cx, cy] of [[-70, 0], [70, 0], [0, -70]]) {
    ctx.fillStyle = '#d8b07a'; ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 3;
    ctx.fillRect(cx - 64, cy - 34, 128, 68); ctx.strokeRect(cx - 64, cy - 34, 128, 68);
    ctx.beginPath(); ctx.moveTo(cx - 64, cy); ctx.lineTo(cx + 64, cy); ctx.stroke();
    ctx.fillStyle = '#d8403a'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(cx - 42 + i * 28, cy - 38, 14, 0, TAU); ctx.fill(); }
  }
  ctx.restore();
  txt('les cagettes', x, y + 70, 22, { color: VERG_INK, alpha: 0.6 });
}
function drawCabaneFruits(x, y) {   // la cabane à fruits, ses volets rouges, et le panneau « fruits du verger »
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = 0.45; ctx.lineJoin = 'round';
  ctx.fillStyle = '#b8864a'; ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-170, 150); ctx.lineTo(-170, -40); ctx.lineTo(0, -140); ctx.lineTo(170, -40); ctx.lineTo(170, 150); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#8a3a2a'; ctx.beginPath(); ctx.moveTo(-200, -30); ctx.lineTo(0, -160); ctx.lineTo(200, -30); ctx.lineTo(200, -10); ctx.lineTo(0, -138); ctx.lineTo(-200, -10); ctx.closePath(); ctx.fill();   // le toit
  ctx.fillStyle = '#6a4222'; ctx.fillRect(-50, 20, 100, 130);   // la porte
  ctx.fillStyle = '#c8423a'; ctx.fillRect(80, -10, 24, 60); ctx.fillRect(140, -10, 24, 60);   // les volets
  ctx.fillStyle = '#cfe6f2'; ctx.fillRect(104, -10, 36, 60);
  ctx.restore();
  txt('la cabane à fruits', x, y + 190, 26, { color: VERG_INK, alpha: 0.6 });
}
function drawPanneauVerger(x, y) {
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = 0.6;
  ctx.fillStyle = '#8a5a30'; ctx.fillRect(-8, 0, 16, 120);
  ctx.fillStyle = C.wood; ctx.strokeStyle = '#6a4224'; ctx.lineWidth = 4;
  ctx.beginPath(); roundRect(-190, -74, 380, 94, 10); ctx.fill(); ctx.stroke();
  ctx.restore();
  txt('Le verger de l’école', x, y - 46, 30, { font: FONT_CURSIVE, weight: 400, color: '#4a2a12', alpha: 0.8 });
  txt('pommes · poires · noix · cueillette le mardi', x, y - 8, 21, { color: '#4a2a12', alpha: 0.7 });
}

/* ----- les ratures du verger ----- */
const GUEPE = { aim: 0.5, dart: 0.42, dartSpeed: 540, cd: [1.6, 2.6], near: 260, lineLen: 230, appleR: 520, calm: 220 };
const ECU = { keep: 330, hop: 0.28, rest: 0.45, hopSpeed: 330, thr: [2.2, 3.2], flight: 0.95, R: 36, H: 150 };
const PIE = { grab: 24, loot: 3, flee: 1.8, itemR: 600, steal: 8 };
function gueTalee(e) {   // une pomme tombée tout près ? la guêpe y va, tant que la goutte est loin
  if (!G.talees || !G.talees.length) return null;
  if ((G.p.x - e.x) ** 2 + (G.p.y - e.y) ** 2 < GUEPE.calm * GUEPE.calm) return null;
  let best = null, bd = GUEPE.appleR * GUEPE.appleR;
  for (const t of G.talees) { const d = (t.x - e.x) ** 2 + (t.y - e.y) ** 2; if (d < bd) { bd = d; best = t; } }
  return best;
}
function stepVergEnemy(e, dt, dx, dy, d, slow, hid) {
  MV.agil = e.agil; MV.x = dx / d * e.speed * slow; MV.y = dy / d * e.speed * slow;
  e.pt -= dt;
  if (e.type === 'guepe') stepGuepe(e, dt, dx, dy, d, slow, hid);
  else if (e.type === 'ecureuil') stepEcureuil(e, dt, dx, dy, d, slow);
  else stepPie(e, dt, dx, dy, d, slow);
}
function stepGuepe(e, dt, dx, dy, d, slow, hid) {
  if (e.phase === 'vise') {   // elle fait du surplace et vise : un trait rouge en pointillés
    MV.x = 0; MV.y = 0; MV.agil = 10;
    if (e.pt <= 0) { e.phase = 'pique'; e.pt = GUEPE.dart; AU.play('guepePique'); }
    return;
  }
  if (e.phase === 'pique') {   // elle pique tout droit
    MV.agil = 22; MV.x = Math.cos(e.da) * GUEPE.dartSpeed * slow; MV.y = Math.sin(e.da) * GUEPE.dartSpeed * slow;
    if (e.pt <= 0) { e.phase = 'walk'; e.cd = rnd(GUEPE.cd[0], GUEPE.cd[1]); }
    return;
  }
  const ap = gueTalee(e);
  if (ap) {   // elle tourne autour d'une pomme tombée
    const a = G.t * 4 + e.id, tx = ap.x + Math.cos(a) * 34 - e.x, ty = ap.y + Math.sin(a) * 22 - 18 - e.y, td = Math.hypot(tx, ty) || 1;
    MV.x = tx / td * Math.min(e.speed, td * 4) * slow; MV.y = ty / td * Math.min(e.speed, td * 4) * slow;
    e.festin = true;
    return;
  }
  e.festin = false;
  const w = Math.sin(G.t * 9 + e.id) * 0.9;   // le zigzag
  MV.x += -dy / d * e.speed * w; MV.y += dx / d * e.speed * w;
  e.cd = (e.cd === undefined ? rnd(1, 2) : e.cd) - dt;
  if (e.cd <= 0 && d < GUEPE.near && !hid && G.state === 'play') { e.phase = 'vise'; e.pt = GUEPE.aim; e.da = Math.atan2(dy, dx); AU.play('guepeBzz'); }
}
function stepEcureuil(e, dt, dx, dy, d, slow) {
  e.face = dx < 0 ? -1 : 1;
  e.hopT = (e.hopT || 0) + dt;
  const cyc = ECU.hop + ECU.rest, k = e.hopT % cyc;
  if (k < ECU.hop) {   // un bond : il garde ses distances, de côté
    const side = e.id % 2 ? 1 : -1;
    let ux = dx / d, uy = dy / d;
    if (d < ECU.keep - 60) { ux = -ux; uy = -uy; }
    else if (d < ECU.keep + 60) { const t = ux; ux = -uy * side; uy = t * side; }
    MV.x = ux * ECU.hopSpeed * slow; MV.y = uy * ECU.hopSpeed * slow; MV.agil = 12;
    e.hopZ = Math.sin(k / ECU.hop * Math.PI);
  } else { MV.x = 0; MV.y = 0; MV.agil = 12; e.hopZ = 0; }
  e.thr = (e.thr === undefined ? rnd(1.2, 2.4) : e.thr) - dt;
  e.throwAnim = Math.max(0, (e.throwAnim || 0) - dt);
  if (e.thr <= 0 && d < 720 && G.state === 'play' && !e.copie) {   // une noisette lancée en cloche, là où tu vas
    e.thr = rnd(ECU.thr[0], ECU.thr[1]); e.throwAnim = 0.3;
    const p = G.p, tx = clamp(p.x + p.vx * 0.5, 30, WORLD.w - 30), ty = clamp(p.y + p.vy * 0.5, 30, WORLD.h - 30);
    G.noix.push({ x0: e.x, y0: e.y - 20, x: tx, y: ty, t: 0, dur: ECU.flight, r: ECU.R, h: ECU.H, kind: 'noix', done: false });
    AU.play('noixLance');
  }
}
function stepPie(e, dt, dx, dy, d, slow) {
  e.flap = (e.flap || 0) + dt * 12;
  if (!e.loot) e.loot = [];
  if (e.phase === 'fuit') {   // elle s'enfuit avec son butin
    MV.x = -dx / d * e.speed * 1.1 * slow; MV.y = -dy / d * e.speed * 1.1 * slow;
    if (e.pt <= 0) e.phase = 'walk';
    return;
  }
  const C2 = G.cueil;
  if (C2 && !C2.end && C2.pris > 0 && !e.pomme) return;   // le panier est plein de pommes : elle fonce sur toi (déjà visé)
  if (e.loot.length < PIE.loot) {   // sinon, elle chipe les lettres au sol
    let best = null, bd = PIE.itemR * PIE.itemR;
    for (const it of G.items) { const dd = (it.x - e.x) ** 2 + (it.y - e.y) ** 2; if (dd < bd) { bd = dd; best = it; } }
    if (best) {
      const tx = best.x - e.x, ty = best.y - e.y, td = Math.hypot(tx, ty) || 1;
      MV.x = tx / td * e.speed * slow; MV.y = ty / td * e.speed * slow;
      if (td < PIE.grab + e.r) {
        G.items.splice(G.items.indexOf(best), 1); e.loot.push(best); AU.play('pieVole');
        addText(e.x, e.y - 30, pick(['à moi !', 'que c’est brillant !', 'trésor !']), C.graphite, 18);
        G.pieVols = (G.pieVols || 0) + 1;
        if (e.loot.length >= PIE.loot) { e.phase = 'fuit'; e.pt = PIE.flee; }
      }
    }
  }
}
function vergDeath(e) {
  const col = e.type === 'guepe' ? '#e8c02a' : e.type === 'ecureuil' ? '#c8742a' : '#2e2e33';
  for (let i = 0; i < 10; i++) { const a = rnd(TAU), s = rnd(60, 200); G.parts.push({ x: e.x, y: e.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, life: 0.7, max: 0.7, size: rnd(2, 5), color: i % 2 && e.type === 'pie' ? '#f4f4f4' : col, drag: 3 }); }
  if (e.type === 'guepe') addText(e.x, e.y - 24, 'bzz… pschhh !', VERG_INK, 20);
  else if (e.type === 'ecureuil') addText(e.x, e.y - 24, 'je retourne à mes noisettes !', VERG_INK, 20);
  else {
    addText(e.x, e.y - 24, 'et zut, mon trésor !', C.graphite, 20);
    for (const it of e.loot || []) { const a = rnd(TAU); G.items.push({ ...it, x: e.x, y: e.y, vx: Math.cos(a) * 160, vy: Math.sin(a) * 160, pull: false }); }
    if (e.pomme && G.cueil && !G.cueil.end) cueilRend(e);
  }
}
// le jus du pressoir colle aux pattes
function vergSlow(p) {
  if (!G.jus || !G.jus.length) return 1;
  for (const j of G.jus) if ((p.x - j.x) ** 2 + (p.y - j.y) ** 2 < (PRESS.jusR + p.r * 0.4) ** 2) {
    if (!G.jusSeen) { G.jusSeen = true; caption('Du jus de pomme partout : ça colle aux pattes ! Fonce avec un pâté.', 3, 'pink'); }
    return PRESS.slowP;
  }
  return 1;
}

/* ----- le Grand Pressoir ----- */
const PRESS = { side: 420, serreWarn: 1.0, serreR: 230, wave: 470, jusR: 170, jusLife: 6, slowP: 0.55, pommes: 6, flight: 1.1, pomR: 44, pomH: 260,
  jet: 2.2, jetEvery: 0.09, jetSpeed: 230, pepins: 5 };
function stepPressoir(e, dt, dx, dy, d, slow) {
  const enraged = e.hp < e.maxHp / 2, p = G.p;
  e.blink = Math.max(0, (e.blink || 0) - dt); e.call = Math.max(0, (e.call || 0) - dt);
  if (e.phase === 'serre') {   // la vis tourne, le plateau descend… splatch !
    MV.agil = 8; MV.x = 0; MV.y = 0; e.pt -= dt; e.screw = (e.screw || 0) + dt * 12;
    if (e.pt <= 0) {
      if (G.state === 'play' && (p.x - e.x) ** 2 + (p.y - e.y) ** 2 < (PRESS.serreR + p.r) ** 2) hurtPlayer(2, e.x, e.y);
      G.waves.push({ x: e.x, y: e.y, t: 0, dur: 0.8, r: PRESS.wave, hit: false });
      G.jus.push({ x: e.x, y: e.y + 40, t: 0 }); if (G.jus.length > 6) G.jus.shift();
      G.cam.shake = Math.max(G.cam.shake, 12); AU.play('pressoirBoum');
      addText(e.x, e.y - 140, 'Splatch !', '#c8862a', 34);
      for (let i = 0; i < 16; i++) { const a = rnd(TAU), s = rnd(120, 320); G.parts.push({ x: e.x, y: e.y + 30, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.7, max: 0.7, size: rnd(3, 7), color: '#e8b23a', drag: 3 }); }
      if (e.slams > 1) { e.slams--; e.pt = PRESS.serreWarn * 0.7; }
      else { e.phase = 'walk'; e.atk = enraged ? 1.6 : 2.2; }
    }
    return;
  }
  const ax = clamp(p.x + (e.x >= p.x ? 1 : -1) * PRESS.side, 160, WORLD.w - 160), ay = clamp(p.y - 30, 200, WORLD.h - 160), adx = ax - e.x, ady = ay - e.y, ad = Math.hypot(adx, ady) || 1;
  const sp = e.speed * slow * Math.min(5, ad / 90);
  MV.agil = e.agil; MV.x = adx / ad * sp; MV.y = ady / ad * sp;
  if (d < 240) { MV.x -= dx / d * e.speed; MV.y -= dy / d * e.speed; }
  e.screw = (e.screw || 0) + dt * 0.8;
  if (e.jetT > 0) {   // le jet de jus : des gouttes qui partent en spirale
    e.jetT -= dt; e.jetAcc = (e.jetAcc || 0) + dt; e.blink = 0.2;
    const arms = enraged ? 3 : 2;
    while (e.jetAcc >= PRESS.jetEvery) {
      e.jetAcc -= PRESS.jetEvery; e.jetA = (e.jetA || 0) + 0.23;
      for (let k = 0; k < arms; k++) { const a = e.jetA + k * TAU / arms; G.ebul.push({ x: e.x + Math.cos(a) * 70, y: e.y + Math.sin(a) * 70, vx: Math.cos(a) * PRESS.jetSpeed, vy: Math.sin(a) * PRESS.jetSpeed, life: 4, jus: true }); }
      AU.play('jusJet');
    }
  }
  e.atk -= dt; if (e.atk > 0) return;
  e.atkN++;
  const m = e.atkN % 3;
  if (m === 1) {   // il serre : un cercle rouge autour de lui, puis le plateau s'abat (deux fois en colère)
    e.phase = 'serre'; e.pt = PRESS.serreWarn; e.slams = enraged ? 2 : 1;
    addText(e.x, e.y - 140, 'Je serre, je serre !', C.red, 30); AU.play('pressoirSerre');
    if (!G.serreSeen) { G.serreSeen = true; caption('Le Grand Pressoir va serrer : sors du cercle rouge !', 3, 'pink'); }
  } else if (m === 2) {   // les pommes, lancées en cloche autour de toi ; elles éclatent en pépins
    const n = PRESS.pommes + (enraged ? 2 : 0), tx0 = p.x + p.vx * 0.4, ty0 = p.y + p.vy * 0.4;
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU + e.atkN, r = i === 0 ? 0 : rnd(90, 260);
      G.noix.push({ x0: e.x, y0: e.y - 60, x: clamp(tx0 + Math.cos(a) * r, 30, WORLD.w - 30), y: clamp(ty0 + Math.sin(a) * r, 30, WORLD.h - 30), t: -i * 0.12, dur: PRESS.flight, r: PRESS.pomR, h: PRESS.pomH, kind: 'pomme', done: false });
    }
    e.atk = enraged ? 2.4 : 3; e.blink = 0.4; AU.play('noixLance');
    addText(e.x, e.y - 140, 'Des pommes pour tout le monde !', '#c8423a', 30);
  } else {   // le jet de jus ; en colère, il appelle deux guêpes
    e.jetT = PRESS.jet; e.atk = PRESS.jet + (enraged ? 1.2 : 1.8);
    addText(e.x, e.y - 140, 'Pchhhh !', '#c8862a', 30);
    if (enraged && countType('guepe') < 8) {
      for (let i = 0; i < 2; i++) { const an = i * Math.PI + e.atkN; spawnEnemy('guepe', clamp(e.x + Math.cos(an) * 150, 40, WORLD.w - 40), clamp(e.y + Math.sin(an) * 150, 40, WORLD.h - 40)); }
      G.vergAppels = (G.vergAppels || 0) + 1; e.call = 1;
    }
  }
}
function stepVergFx(dt) {
  if (!G.noix) return;
  const p = G.p;
  for (const n of G.noix) {
    n.t += dt;
    if (!n.done && n.t >= n.dur) {   // la noisette (ou la pomme) retombe
      n.done = true;
      if (G.state === 'play' && (p.x - n.x) ** 2 + (p.y - n.y) ** 2 < (n.r + p.r - 4) ** 2) hurtPlayer(1, n.x, n.y);
      AU.play(n.kind === 'pomme' ? 'pommeTalee' : 'noixTombe');
      const col = n.kind === 'pomme' ? '#d8403a' : '#a8743a';
      for (let i = 0; i < 6; i++) { const a = rnd(TAU), s = rnd(60, 160); G.parts.push({ x: n.x, y: n.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, life: 0.5, max: 0.5, size: rnd(2, 4), color: col, drag: 3 }); }
      if (n.kind === 'pomme') for (let i = 0; i < PRESS.pepins; i++) { const a = i / PRESS.pepins * TAU + n.x; G.ebul.push({ x: n.x, y: n.y, vx: Math.cos(a) * 200, vy: Math.sin(a) * 200, life: 2.6, pomPep: true, a }); }
    }
  }
  G.noix = G.noix.filter(n => n.t < n.dur + 0.4);
  for (const j of G.jus) j.t += dt;
  G.jus = G.jus.filter(j => j.t < PRESS.jusLife);
  // la pie voleuse chipe une pomme de ton panier
  const C2 = G.cueil;
  if (C2 && !C2.end && C2.pris > 0 && G.state === 'play') for (const e of G.enemies) {
    if (e.type !== 'pie' || e.dead || e.pomme || e.copie) continue;
    if ((p.x - e.x) ** 2 + (p.y - e.y) ** 2 < (e.r + p.r + PIE.steal) ** 2) {
      e.pomme = true; e.phase = 'fuit'; e.pt = PIE.flee * 1.5; C2.pris--; AU.play('pieVole');
      addText(e.x, e.y - 34, 'ma pomme !', C.red, 22); G.pommesVolees = (G.pommesVolees || 0) + 1;
      if (!G.pieSeen) { G.pieSeen = true; caption('La pie a volé une pomme de ton panier ! Biffe-la pour la récupérer.', 3.2, 'pink'); }
    }
  }
}
function vergDanger(x, y) {
  let s = 0;
  for (const e of G.enemies) {
    if (e.type === 'guepe' && e.phase === 'vise') {
      if (Math.abs(e.x - x) < 300 && Math.abs(e.y - y) < 300) { const dd = segDist(x, y, e.x, e.y, e.x + Math.cos(e.da) * GUEPE.lineLen, e.y + Math.sin(e.da) * GUEPE.lineLen); if (dd < 70) s += 500 / Math.max(10, dd); }
    } else if (e.type === 'pressoir' && e.phase === 'serre') {
      const dd = Math.hypot(x - e.x, y - e.y); if (dd < PRESS.serreR + 80) s += 2200 / Math.max(10, dd - PRESS.serreR + 90);
    }
  }
  for (const n of G.noix) if (!n.done) { const dd = Math.hypot(x - n.x, y - n.y); if (dd < n.r + 70) s += 900 / Math.max(10, dd); }
  return s;
}

/* ----- dessin ----- */
function drawGuepeForme(e, fl) {   // une guêpe rayée jaune et noir, deux ailes qui vibrent, un dard
  const face = (e.phase === 'pique' || e.phase === 'vise') ? (Math.cos(e.da) < 0 ? -1 : 1) : (G.p.x < e.x ? -1 : 1);
  ctx.save(); ctx.scale(face, 1); ctx.lineCap = 'round';
  const w = Math.abs(Math.sin(G.time * 60 + (e.id || 0)));
  ctx.fillStyle = 'rgba(220,235,250,0.75)'; ctx.strokeStyle = 'rgba(46,46,51,0.5)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.ellipse(-2, -12, 9, 4 + 5 * w, -0.5, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(5, -12, 8, 3 + 4 * w, 0.4, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = fl ? '#ffb0b0' : '#f0c82a'; ctx.strokeStyle = C.graphite; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(-4, 2, 13, 9, 0, 0, TAU); ctx.fill(); ctx.stroke();   // l'abdomen
  ctx.save(); ctx.beginPath(); ctx.ellipse(-4, 2, 13, 9, 0, 0, TAU); ctx.clip(); ctx.fillStyle = C.graphite; for (const x of [-12, -5, 2]) ctx.fillRect(x, -8, 3.5, 20); ctx.restore();
  ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.moveTo(-17, 2); ctx.lineTo(-25, 4); ctx.lineTo(-17, 5); ctx.fill();   // le dard
  ctx.fillStyle = fl ? '#ffb0b0' : '#f0c82a'; ctx.beginPath(); ctx.arc(12, 0, 7, 0, TAU); ctx.fill(); ctx.stroke();   // la tête
  ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(15, -2, 2.6, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(14, -6); ctx.quadraticCurveTo(18, -14, 22, -13); ctx.stroke();
  ctx.restore();
}
function drawEcureuilForme(e, fl) {   // un écureuil roux, sa grande queue en panache, une noisette entre les pattes
  const face = e.face || 1, z = (e.hopZ || 0) * 14;
  ctx.fillStyle = 'rgba(46,46,51,0.14)'; ctx.beginPath(); ctx.ellipse(0, 18, 18, 6, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.scale(face, 1); ctx.translate(0, -z); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const body = fl ? '#ffb0a0' : '#c8642a', dark = '#7a3a12';
  ctx.fillStyle = body; ctx.strokeStyle = dark; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-8, 10); ctx.bezierCurveTo(-34, 14, -40, -24, -22, -34); ctx.bezierCurveTo(-8, -40, -4, -24, -14, -18); ctx.bezierCurveTo(-20, -10, -14, 4, -8, 10); ctx.fill(); ctx.stroke();   // la queue
  ctx.beginPath(); ctx.ellipse(0, 2, 11, 14, 0.15, 0, TAU); ctx.fill(); ctx.stroke();   // le corps
  ctx.fillStyle = '#f4dcb8'; ctx.beginPath(); ctx.ellipse(3, 5, 6, 9, 0.15, 0, TAU); ctx.fill();
  ctx.fillStyle = body; ctx.beginPath(); ctx.arc(7, -14, 9, 0, TAU); ctx.fill(); ctx.stroke();   // la tête
  ctx.beginPath(); ctx.moveTo(2, -20); ctx.lineTo(3, -29); ctx.lineTo(8, -22); ctx.fill(); ctx.stroke();   // l'oreille
  ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(10, -16, 2.2, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(16, -12, 1.6, 0, TAU); ctx.fill();
  const arm = e.throwAnim > 0 ? -12 : 0;
  ctx.fillStyle = '#a8743a'; ctx.strokeStyle = '#5a3a1a'; ctx.beginPath(); ctx.ellipse(11, -2 + arm, 4.5, 5.5, 0, 0, TAU); ctx.fill(); ctx.stroke();   // la noisette
  ctx.restore();
}
function drawPieForme(e, fl) {   // une pie noire et blanche, sa longue queue, son butin dans le bec
  const face = G.p.x < e.x ? (e.phase === 'fuit' ? 1 : -1) : (e.phase === 'fuit' ? -1 : 1), fla = Math.sin(e.flap || 0);
  ctx.save(); ctx.scale(face, 1); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.fillStyle = fl ? '#ffb0b0' : '#2a2a34'; ctx.strokeStyle = '#121218'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-10, 2); ctx.lineTo(-34, 8); ctx.lineTo(-32, 0); ctx.closePath(); ctx.fill();   // la queue
  ctx.beginPath(); ctx.ellipse(0, 0, 15, 10, -0.1, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f4f4f0'; ctx.beginPath(); ctx.ellipse(2, 4, 9, 5, -0.1, 0, TAU); ctx.fill();   // le ventre blanc
  ctx.fillStyle = fl ? '#ffb0b0' : '#2a2a34'; ctx.beginPath(); ctx.arc(14, -6, 7, 0, TAU); ctx.fill();   // la tête
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(16, -8, 2.2, 0, TAU); ctx.fill();
  ctx.fillStyle = '#3a3a3a'; ctx.beginPath(); ctx.moveTo(20, -6); ctx.lineTo(29, -4); ctx.lineTo(20, -2); ctx.fill();   // le bec
  ctx.fillStyle = '#3a4a8a'; ctx.beginPath(); ctx.moveTo(-4, -4); ctx.quadraticCurveTo(-8, -18 - fla * 14, -20, -14 - fla * 12); ctx.quadraticCurveTo(-12, -4, -4, -4); ctx.fill();   // l'aile, aux reflets bleus
  ctx.fillStyle = '#f4f4f0'; ctx.beginPath(); ctx.ellipse(-8, -8 - fla * 4, 4, 2.5, -0.4, 0, TAU); ctx.fill();
  if (e.pomme) { ctx.fillStyle = '#d8403a'; ctx.beginPath(); ctx.arc(30, -2, 7, 0, TAU); ctx.fill(); }
  else if (e.loot && e.loot.length) { ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(29, -3, 4, 0, TAU); ctx.fill(); }   // une lettre qui brille
  ctx.restore();
  if (e.loot && e.loot.length) txt(e.loot.map(it => it.ch).join(''), 0, -26, 16, { color: C.gold });
}
function drawVergEnemy(e, fr, fl) {
  if (e.type === 'guepe') {
    if (e.phase === 'vise') {   // le trait de la piqûre, en pointillés rouges
      ctx.save(); ctx.strokeStyle = C.red; ctx.globalAlpha = 0.4 + 0.3 * Math.sin(G.time * 24); ctx.setLineDash([9, 8]); ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(e.da) * GUEPE.lineLen, Math.sin(e.da) * GUEPE.lineLen); ctx.stroke(); ctx.restore();
    }
    ctx.translate(0, Math.sin(G.time * 11 + (e.id || 0)) * 3);
    drawGuepeForme(e, fl);
  } else if (e.type === 'ecureuil') drawEcureuilForme(e, fl);
  else { ctx.translate(0, Math.sin(e.flap || 0) * 3); drawPieForme(e, fl); }
}
// le Grand Pressoir : une cuve de lattes cerclées de fer, une grosse vis, un plateau, une manivelle, et deux yeux ronds
function drawPressoir(e, fr, fl) {
  const enraged = e.hp < e.maxHp / 2, R = 95, serre = e.phase === 'serre', k = serre ? 1 - Math.max(0, e.pt) / PRESS.serreWarn : 0;
  ctx.fillStyle = 'rgba(46,46,51,0.15)'; ctx.beginPath(); ctx.ellipse(0, R * 0.95, R * 1.1, 18, 0, 0, TAU); ctx.fill();
  if (serre) {   // le cercle rouge : là où le plateau va s'abattre
    ctx.save(); ctx.strokeStyle = C.red; ctx.globalAlpha = 0.35 + 0.35 * Math.sin(G.time * 22); ctx.setLineDash([16, 12]); ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, 0, PRESS.serreR, 0, TAU); ctx.stroke(); ctx.restore();
  }
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const wood = fl ? '#ffc8a0' : enraged ? '#b8743a' : '#c8945a', dark = '#5a3a1a';
  // la cuve : des lattes de bois et deux cercles de fer
  ctx.fillStyle = wood; ctx.strokeStyle = dark; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-R, -R * 0.3); ctx.lineTo(-R * 0.9, R * 0.85); ctx.lineTo(R * 0.9, R * 0.85); ctx.lineTo(R, -R * 0.3); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 2; ctx.beginPath(); for (let i = -3; i <= 3; i++) { ctx.moveTo(i * R * 0.27, -R * 0.3); ctx.lineTo(i * R * 0.25, R * 0.85); } ctx.stroke();
  ctx.strokeStyle = '#4a4a50'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-R * 0.98, -R * 0.05); ctx.lineTo(R * 0.98, -R * 0.05); ctx.moveTo(-R * 0.93, R * 0.6); ctx.lineTo(R * 0.93, R * 0.6); ctx.stroke();
  // du jus qui déborde, et des pommes dans la cuve
  ctx.fillStyle = '#e8b23a'; ctx.beginPath(); ctx.ellipse(0, -R * 0.3, R, R * 0.2, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#d8403a'; for (const dx of [-0.55, -0.15, 0.3, 0.65]) { ctx.beginPath(); ctx.arc(dx * R, -R * 0.36, 14, 0, TAU); ctx.fill(); }
  // le plateau, qui descend quand il serre, et la grosse vis
  const py = -R * 0.55 - (1 - k) * R * 0.35 + (serre ? Math.sin(G.time * 30) * 2 : 0);
  ctx.fillStyle = '#8a5a2a'; ctx.strokeStyle = dark; ctx.lineWidth = 4; ctx.fillRect(-R * 0.85, py - 14, R * 1.7, 22); ctx.strokeRect(-R * 0.85, py - 14, R * 1.7, 22);
  ctx.fillStyle = '#6a6a72'; ctx.strokeStyle = '#2e2e33'; ctx.lineWidth = 3; ctx.fillRect(-11, py - R * 0.9, 22, R * 0.9); ctx.strokeRect(-11, py - R * 0.9, 22, R * 0.9);
  ctx.beginPath(); for (let i = 0; i < 7; i++) { const yy = py - 8 - i * 12 + ((e.screw || 0) * 6) % 12; ctx.moveTo(-11, yy); ctx.lineTo(11, yy - 6); } ctx.stroke();   // le filet de la vis
  ctx.save(); ctx.translate(0, py - R * 0.9); ctx.rotate(e.screw || 0);   // la manivelle en croix
  ctx.strokeStyle = '#4a4a50'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-R * 0.6, 0); ctx.lineTo(R * 0.6, 0); ctx.stroke();
  ctx.fillStyle = '#8a5a2a'; ctx.beginPath(); ctx.arc(-R * 0.6, 0, 9, 0, TAU); ctx.arc(R * 0.6, 0, 9, 0, TAU); ctx.fill();
  ctx.restore();
  // le visage, au crayon, sur la cuve
  const lk = Math.atan2(G.p.y - e.y, G.p.x - e.x), eyeOpen = e.blink > 0 && !e.jetT ? 0.2 : 1;
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#3a2410'; ctx.lineWidth = 3.5;
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.ellipse(s * R * 0.33, R * 0.2, 15, 18 * eyeOpen, 0, 0, TAU); ctx.fill(); ctx.stroke();
    if (eyeOpen > 0.5) { ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(s * R * 0.33 + Math.cos(lk) * 6, R * 0.2 + Math.sin(lk) * 7, 7, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffffff'; }
  }
  if (enraged) { ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-R * 0.5, -R * 0.02); ctx.lineTo(-R * 0.18, R * 0.08); ctx.moveTo(R * 0.5, -R * 0.02); ctx.lineTo(R * 0.18, R * 0.08); ctx.stroke(); }
  const open = e.jetT > 0 ? 1 : e.call > 0 ? 0.6 : serre ? 0.3 : 0;
  ctx.fillStyle = '#6a2a12'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(0, R * 0.52, R * 0.18 + open * 8, 5 + open * 12, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.restore();
}
function drawVergUnder() {   // les flaques de jus, et les ronds où retombent noisettes et pommes
  if (!G.noix) return;
  ctx.save();
  for (const j of G.jus) {
    const a = Math.min(1, j.t * 4) * clamp((PRESS.jusLife - j.t) / 1, 0, 1);
    ctx.globalAlpha = 0.45 * a; ctx.fillStyle = '#e8b23a';
    ctx.beginPath(); for (let i = 0; i <= 16; i++) { const an = i / 16 * TAU, r = PRESS.jusR * (0.9 + 0.1 * Math.sin(an * 3 + j.x)); if (i) ctx.lineTo(j.x + Math.cos(an) * r, j.y + Math.sin(an) * r * 0.7); else ctx.moveTo(j.x + Math.cos(an) * r, j.y + Math.sin(an) * r * 0.7); } ctx.fill();
    ctx.globalAlpha = 0.5 * a; ctx.fillStyle = '#fff4c8'; ctx.beginPath(); ctx.ellipse(j.x - 40, j.y - 30, 30, 8, -0.3, 0, TAU); ctx.fill();
  }
  for (const n of G.noix) {
    if (n.done || n.t < 0) continue;
    const k = n.t / n.dur;
    ctx.globalAlpha = 0.25 + 0.45 * k; ctx.fillStyle = 'rgba(46,46,51,0.5)'; ctx.beginPath(); ctx.ellipse(n.x, n.y, n.r * 0.5 * (0.4 + 0.6 * k), n.r * 0.25 * (0.4 + 0.6 * k), 0, 0, TAU); ctx.fill();
    ctx.globalAlpha = 0.35 + 0.3 * Math.sin(G.time * 22); ctx.strokeStyle = C.red; ctx.setLineDash([8, 7]); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.restore();
}
function drawVergFx() {
  if (!G.noix) return;
  for (const b of G.ebul) {
    if (b.jus) { ctx.fillStyle = '#e8a82a'; ctx.strokeStyle = '#a8641a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(b.x, b.y, 7, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff4c8'; ctx.beginPath(); ctx.arc(b.x - 2, b.y - 2, 2, 0, TAU); ctx.fill(); }
    else if (b.pomPep) { ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a || 0); ctx.fillStyle = '#5a3418'; ctx.beginPath(); ctx.moveTo(-7, 0); ctx.quadraticCurveTo(0, -6, 7, 0); ctx.quadraticCurveTo(0, 6, -7, 0); ctx.fill(); ctx.restore(); }
  }
  for (const n of G.noix) {   // en l'air, en cloche
    if (n.t < 0 || n.done) continue;
    const k = Math.min(1, n.t / n.dur), x = lerp(n.x0, n.x, k), y = lerp(n.y0, n.y, k) - Math.sin(k * Math.PI) * n.h;
    ctx.save(); ctx.translate(x, y); ctx.rotate(n.t * 8);
    if (n.kind === 'pomme') drawPomme(0, 0, 1);
    else { ctx.fillStyle = '#a8743a'; ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, 9, 11, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#6a4a2a'; ctx.beginPath(); ctx.ellipse(0, -8, 8, 4, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
}
function drawPomme(x, y, s, col) {   // une pomme rouge, sa queue et sa feuille
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round';
  ctx.fillStyle = col || '#d8403a'; ctx.strokeStyle = '#8a1e1a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -9); ctx.bezierCurveTo(-16, -18, -20, 6, -8, 13); ctx.quadraticCurveTo(0, 16, 8, 13); ctx.bezierCurveTo(20, 6, 16, -18, 0, -9); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.ellipse(-6, -4, 3, 5, 0.4, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(2, -17); ctx.stroke();
  ctx.fillStyle = '#5f9a3a'; ctx.beginPath(); ctx.ellipse(7, -16, 6, 3, -0.4, 0, TAU); ctx.fill();
  ctx.restore();
}
