'use strict';
// Chapitre XXVII (itération 52) : la piscine. Un grand bassin bleu, cinq couloirs séparés par des lignes de bouchons, le
// carrelage de la plage tout autour, le plongeoir et la chaise du maître-nageur. Dans l'eau, ça glisse un peu.
// Des bouées canards qui rebondissent sur les bords, des frites en mousse qui balaient tout autour d'elles, des pistolets à
// eau qui tirent un long jet, et le Requin Gonflable, qui plonge, surgit et soulève des vagues d'un bout à l'autre du bassin.

const NOTES_PISC = [
  { x: WORLD.w / 2, y: -150, t: '— carnet n° 21 · chapitre XXVII : la piscine —', r: -0.02 },
  { x: WORLD.w * 0.72, y: -96, t: 'ajouté : le brevet de natation', r: 0.025 },
  { x: WORLD.w + 175, y: WORLD.h * 0.3, t: 'ici, plus tard :', r: 0.06 },
  { x: WORLD.w + 190, y: WORLD.h * 0.3 + 46, t: 'le plongeoir ? la pataugeoire ?', r: 0.04 },
  { x: -185, y: WORLD.h * 0.45, t: 'bonnet', r: -0.07 },
  { x: -175, y: WORLD.h * 0.45 + 44, t: 'de bain', r: -0.05 },
  { x: -160, y: WORLD.h * 0.45 + 88, t: 'obligatoire !', r: -0.04 },
  { x: WORLD.w * 0.28, y: WORLD.h + 140, t: 'on ne court pas au bord du bassin', r: 0.03 },
  { x: WORLD.w * 0.7, y: WORLD.h + 150, t: 'l’encre ne se dilue pas, promis', r: -0.03 },
  { x: WORLD.w + 165, y: WORLD.h * 0.78, t: 'ça sent le chlore !', r: 0.08 },
  { x: -170, y: WORLD.h * 0.15, t: 'douche avant d’entrer', r: 0.05 },
  { x: WORLD.w * 0.3, y: -96, t: 'un vingt et unième cahier', r: -0.02 }
];
const DICTEES_PISC = ['EAU', 'NAGE', 'PLOUF', 'BASSIN', 'BONNET', 'BRASSE', 'MAILLOT', 'LONGUEUR', 'PLONGEOIR', 'SERVIETTE'];
const PISC_TYPES = new Set(['bouee', 'frite', 'pistolet']);
Object.assign(ETYPES, {
  bouee: { r: 21, hp: 17, speed: 165, dmg: 1, xp: 4, agil: 20 },
  frite: { r: 18, hp: 22, speed: 96, dmg: 1, xp: 5, agil: 4 },
  pistolet: { r: 17, hp: 15, speed: 104, dmg: 1, xp: 4, agil: 4 },
  requin: { r: 80, hp: 2100, speed: 70, dmg: 2, xp: 300, agil: 1.4, boss: true }
});
const enPiscine = () => CH().paper === 'piscine';

CHAPTERS.push({
  num: 'XXVII', name: 'La piscine', done: 'La piscine : brevet en poche !', paper: 'piscine', notes: NOTES_PISC, dictees: DICTEES_PISC,
  intro: 'Chapitre XXVII : la piscine. Bonnet sur la tête : tout le monde à l’eau !', boss: 'requin', bossName: 'Le Requin Gonflable',
  bossIntro: 'Plouf ! Le Requin Gonflable saute dans le grand bain… et il fonce sur toi !', bossBack: 'Le Requin Gonflable refait surface.', bossSound: 'boss27',
  scale: 100, rateOff: 298, rateCap: 24, waveCap: 'Tout le grand bain s’agite d’un coup !',
  meet: {
    bouee: 'Nouveau : la bouée canard. Elle file tout droit et rebondit sur les bords du bassin… couic !',
    frite: 'Nouveau : la frite en mousse. Elle prend son élan… et balaie tout le rond rouge : recule !',
    pistolet: 'Nouveau : le pistolet à eau. Il vise (les pointillés), puis tire un long jet : écarte-toi de la ligne !'
  },
  pick(t, r) {
    if (t > 8 && r < 0.12 && countType('bouee') < 6) return 'bouee';
    if (t > 22 && r < 0.2 && countType('frite') < 4) return 'frite';
    if (t > 45 && r < 0.26 && countType('pistolet') < 3) return 'pistolet';
    if (t > 15 && r < 0.5) return 'biffure';
    return 'gribouillis';
  },
  wave(t, i) { return i % 4 === 0 ? 'bouee' : i % 8 === 2 && t > 50 ? 'frite' : 'gribouillis'; }
});
VOISIN_SAYS.piscine = ['J’ai oublié mon bonnet !', 'Elle est froide, l’eau…', 'On fait la course jusqu’au mur ?', 'Moi, je nage la brasse… enfin presque.'];

/* ----- le bassin ----- */
const PISC = (() => {
  const x0 = 190, x1 = WORLD.w - 190, y0 = 330, y1 = WORLD.h - 190, lanes = 5;
  return { x0, x1, y0, y1, lanes, laneH: (y1 - y0) / lanes };
})();
const PISC_INK = '#1f6a8a';
const laneY = i => PISC.y0 + (i + 0.5) * PISC.laneH;
const laneOf = y => clamp(Math.floor((y - PISC.y0) / PISC.laneH), 0, PISC.lanes - 1);
const dansBassin = (x, y) => x > PISC.x0 && x < PISC.x1 && y > PISC.y0 && y < PISC.y1;
// dans l'eau, la goutte glisse un peu (sur le carrelage de la plage, elle accroche comme d'habitude)
const piscGrip = p => enPiscine() && dansBassin(p.x, p.y) ? 6.5 : 14;
const PLONGEOIR_C = { x: WORLD.w * 0.8, y: 175 }, CHAISE_C = { x: WORLD.w * 0.17, y: 165 }, ECHELLE_C = { x: WORLD.w * 0.36, y: PISC.y1 };

function drawPiscine(v) {
  const x0 = Math.max(0, v.x0), x1 = Math.min(WORLD.w, v.x1), y0 = Math.max(0, v.y0), y1 = Math.min(WORLD.h, v.y1);
  if (x1 <= x0 || y1 <= y0) return;
  // le carrelage de la plage, en petits carreaux blancs
  ctx.save(); ctx.strokeStyle = 'rgba(120,170,190,0.28)'; ctx.lineWidth = 1.5; ctx.beginPath();
  for (let x = Math.ceil(x0 / 48) * 48; x < x1; x += 48) { ctx.moveTo(x, y0); ctx.lineTo(x, y1); }
  for (let y = Math.ceil(y0 / 48) * 48; y < y1; y += 48) { ctx.moveTo(x0, y); ctx.lineTo(x1, y); }
  ctx.stroke(); ctx.restore();
  const bx0 = Math.max(x0, PISC.x0), bx1 = Math.min(x1, PISC.x1), by0 = Math.max(y0, PISC.y0), by1 = Math.min(y1, PISC.y1);
  if (bx1 > bx0 && by1 > by0) drawBassinEau(bx0, bx1, by0, by1);
  // le rebord du bassin
  ctx.save(); ctx.strokeStyle = '#e4f0f2'; ctx.lineWidth = 16; ctx.beginPath(); roundRect(PISC.x0 - 8, PISC.y0 - 8, PISC.x1 - PISC.x0 + 16, PISC.y1 - PISC.y0 + 16, 22); ctx.stroke();
  ctx.strokeStyle = 'rgba(31,106,138,0.5)'; ctx.lineWidth = 2.5; ctx.beginPath(); roundRect(PISC.x0 - 17, PISC.y0 - 17, PISC.x1 - PISC.x0 + 34, PISC.y1 - PISC.y0 + 34, 28); ctx.stroke(); ctx.restore();
  if (v.y0 < 300) txt('La piscine', WORLD.w / 2, 170, 70, { font: FONT_CURSIVE, weight: 400, color: PISC_INK, alpha: 0.45 });
  const near = (x, y, m) => x + m > v.x0 && x - m < v.x1 && y + m > v.y0 && y - m < v.y1;
  if (near(PLONGEOIR_C.x, PLONGEOIR_C.y, 320)) drawPlongeoir(PLONGEOIR_C.x, PLONGEOIR_C.y);
  if (near(CHAISE_C.x, CHAISE_C.y, 260)) drawChaiseMN(CHAISE_C.x, CHAISE_C.y);
  if (near(ECHELLE_C.x, ECHELLE_C.y, 200)) drawEchelleBassin(ECHELLE_C.x, ECHELLE_C.y);
}
function drawBassinEau(bx0, bx1, by0, by1) {
  ctx.save();
  ctx.fillStyle = 'rgba(70,175,215,0.24)'; ctx.fillRect(bx0, by0, bx1 - bx0, by1 - by0);
  ctx.beginPath(); ctx.rect(bx0, by0, bx1 - bx0, by1 - by0); ctx.clip();
  // le carrelage du fond, plus grand, vu à travers l'eau
  ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 2; ctx.beginPath();
  for (let x = PISC.x0 + Math.ceil((bx0 - PISC.x0) / 96) * 96; x < bx1; x += 96) { ctx.moveTo(x, by0); ctx.lineTo(x, by1); }
  for (let y = PISC.y0 + Math.ceil((by0 - PISC.y0) / 96) * 96; y < by1; y += 96) { ctx.moveTo(bx0, y); ctx.lineTo(bx1, y); }
  ctx.stroke();
  // la bande sombre au fond de chaque couloir, et son T au bout
  ctx.fillStyle = 'rgba(25,60,110,0.2)';
  for (let i = 0; i < PISC.lanes; i++) {
    const y = laneY(i); if (y + 60 < by0 || y - 60 > by1) continue;
    ctx.fillRect(PISC.x0 + 170, y - 10, PISC.x1 - PISC.x0 - 340, 20);
    for (const tx of [PISC.x0 + 160, PISC.x1 - 180]) ctx.fillRect(tx, y - 48, 20, 96);
  }
  // les reflets qui dansent (masqués quand l'écran est très dézoomé)
  if (ZOOM > 0.32) {
    ctx.strokeStyle = 'rgba(255,255,255,0.32)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let y = PISC.y0 + 50 + Math.max(0, Math.floor((by0 - PISC.y0 - 50) / 92)) * 92; y < by1 + 20; y += 92) {
      ctx.beginPath(); let first = true;
      for (let x = bx0 - 40; x < bx1 + 40; x += 36) {
        const yy = y + Math.sin(x * 0.011 + G.time * 1.3 + y * 0.07) * 11 + Math.sin(x * 0.031 - G.time * 0.9) * 4;
        if (first) { ctx.moveTo(x, yy); first = false; } else ctx.lineTo(x, yy);
      }
      ctx.setLineDash([46, 70]); ctx.lineDashOffset = -G.time * 30; ctx.stroke();
    }
    ctx.setLineDash([]);
  }
  // les lignes d'eau : des bouchons rouges et blancs (rouges près des murs)
  for (let k = 1; k < PISC.lanes; k++) {
    const y = PISC.y0 + k * PISC.laneH; if (y + 12 < by0 || y - 12 > by1) continue;
    const st = 44, xs = PISC.x0 + Math.max(0, Math.floor((bx0 - PISC.x0) / st)) * st;
    for (let x = xs + st / 2; x < Math.min(bx1 + st, PISC.x1); x += st) {
      const n = Math.round((x - PISC.x0 - st / 2) / st), bout = x - PISC.x0 < 330 || PISC.x1 - x < 330;
      ctx.fillStyle = bout ? '#d84a4a' : n % 2 ? '#fffdf4' : '#3a7ad0';
      ctx.beginPath(); ctx.ellipse(x, y + Math.sin(G.time * 2 + x * 0.05) * 1.5, 17, 9, 0, 0, TAU); ctx.fill();
    }
  }
  ctx.restore();
}
function drawPlongeoir(x, y) {   // le plongeoir : son échelle sur la plage, sa planche qui avance au-dessus de l'eau
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = 0.6; ctx.lineJoin = 'round';
  ctx.fillStyle = '#c8ccd2'; ctx.strokeStyle = '#4a5560'; ctx.lineWidth = 4;
  ctx.beginPath(); roundRect(-60, -110, 120, 90, 8); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i < 4; i++) { ctx.moveTo(-50, -95 + i * 20); ctx.lineTo(50, -95 + i * 20); } ctx.stroke();
  ctx.fillStyle = '#f2f6f8'; ctx.strokeStyle = '#2a6aa8'; ctx.lineWidth = 4;
  ctx.beginPath(); roundRect(-34, -30, 68, 300, 14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2a6aa8'; for (let i = 0; i < 5; i++) ctx.fillRect(-34, 10 + i * 52, 68, 10);
  ctx.restore();
  txt('le plongeoir', x + 110, y - 40, 24, { color: PISC_INK, alpha: 0.6, rot: 0.04 });
}
function drawChaiseMN(x, y) {   // la chaise haute du maître-nageur, son parasol et son sifflet
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = 0.55; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-50, 110); ctx.lineTo(-30, -30); ctx.moveTo(50, 110); ctx.lineTo(30, -30); ctx.moveTo(-42, 50); ctx.lineTo(42, 50); ctx.moveTo(-36, 10); ctx.lineTo(36, 10); ctx.stroke();
  ctx.fillStyle = '#e85a4a'; ctx.beginPath(); roundRect(-40, -50, 80, 24, 6); ctx.fill();
  ctx.fillStyle = '#f6d24a'; ctx.strokeStyle = '#a8862a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-90, -80); ctx.quadraticCurveTo(0, -150, 90, -80); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -120); ctx.lineTo(0, -50); ctx.stroke();
  ctx.restore();
  txt('le maître-nageur', x, y + 140, 22, { color: PISC_INK, alpha: 0.6 });
}
function drawEchelleBassin(x, y) {   // l'échelle du bassin, ses deux rampes courbées
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = 0.6; ctx.strokeStyle = '#9aa4ac'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 30, 60); ctx.quadraticCurveTo(s * 30, -10, s * 30, -60); ctx.stroke(); }
  ctx.lineWidth = 5; ctx.beginPath(); for (let i = 0; i < 3; i++) { ctx.moveTo(-30, -40 + i * 26); ctx.lineTo(30, -40 + i * 26); } ctx.stroke();
  ctx.restore();
  // la bouée de sauvetage, accrochée à côté
  ctx.save(); ctx.translate(x + 120, y + 92); ctx.globalAlpha = 0.6; ctx.lineWidth = 16; ctx.strokeStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(0, 0, 34, 0, TAU); ctx.stroke(); ctx.strokeStyle = '#e8603a';
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(0, 0, 34, i * Math.PI / 2, i * Math.PI / 2 + 0.6); ctx.stroke(); }
  ctx.restore();
}

/* ----- les ratures de la piscine ----- */
const BOUEE = { turn: 0.45 };
const FRITE = { near: 200, arme: 0.65, balaie: 0.3, R: 190, arc: 2.6, cd: [2.2, 3.2] };
const PIST = { keep: 320, vise: 0.95, lock: 0.35, tire: 0.55, len: 560, half: 16, cd: [2.6, 3.6] };
function stepPiscEnemy(e, dt, dx, dy, d, slow, hid) {
  MV.agil = e.agil; MV.x = dx / d * e.speed * slow; MV.y = dy / d * e.speed * slow;
  e.pt -= dt;
  if (e.type === 'bouee') stepBouee(e, dt, dx, dy, d, slow);
  else if (e.type === 'frite') stepFrite(e, dt, dx, dy, d, slow, hid);
  else stepPistolet(e, dt, dx, dy, d, slow, hid);
}
function stepBouee(e, dt, dx, dy, d, slow) {   // elle file tout droit et rebondit sur les bords du bassin
  if (e.bvx === undefined) { e.bvx = dx / d; e.bvy = dy / d; }
  e.squeak = Math.max(0, (e.squeak || 0) - dt);
  const r = e.r, out = e.x < PISC.x0 || e.x > PISC.x1 || e.y < PISC.y0 || e.y > PISC.y1;
  if (out) { const n = Math.hypot(dx, dy) || 1; e.bvx = lerp(e.bvx, dx / n, dt * 2); e.bvy = lerp(e.bvy, dy / n, dt * 2); }   // pas encore dans l'eau : elle y saute
  else {
    let hit = false;
    if ((e.x < PISC.x0 + r && e.bvx < 0) || (e.x > PISC.x1 - r && e.bvx > 0)) { e.bvx = -e.bvx; hit = true; }
    if ((e.y < PISC.y0 + r && e.bvy < 0) || (e.y > PISC.y1 - r && e.bvy > 0)) { e.bvy = -e.bvy; hit = true; }
    if (hit) {   // couic ! et elle se tourne un peu vers la goutte
      e.bvx = lerp(e.bvx, dx / d, BOUEE.turn); e.bvy = lerp(e.bvy, dy / d, BOUEE.turn); e.squeak = 0.25;
      if (Math.hypot(e.x - G.p.x, e.y - G.p.y) < 700) AU.play('boueeCouic');
    }
  }
  const n = Math.hypot(e.bvx, e.bvy) || 1; e.bvx /= n; e.bvy /= n;
  MV.agil = 20; MV.x = e.bvx * e.speed * slow; MV.y = e.bvy * e.speed * slow;
  if (Math.abs(e.bvx) > 0.15) e.face = e.bvx > 0 ? 1 : -1;
}
function stepFrite(e, dt, dx, dy, d, slow, hid) {
  if (e.phase === 'arme') {   // elle prend son élan : le rond rouge montre où elle va balayer
    MV.x = 0; MV.y = 0; MV.agil = 10;
    if (e.pt <= 0) {
      e.phase = 'balaie'; e.pt = FRITE.balaie; AU.play('friteBalaie');
      const p = G.p, pa = Math.atan2(p.y - e.y, p.x - e.x), da = Math.abs(Math.atan2(Math.sin(pa - e.aim), Math.cos(pa - e.aim)));
      if (G.state === 'play' && Math.hypot(p.x - e.x, p.y - e.y) < FRITE.R + p.r && da < FRITE.arc / 2 + 0.15) hurtPlayer(1, e.x, e.y);
    }
    return;
  }
  if (e.phase === 'balaie') { MV.x = 0; MV.y = 0; if (e.pt <= 0) { e.phase = 'walk'; e.cd = rnd(FRITE.cd[0], FRITE.cd[1]); } return; }
  e.fa = Math.atan2(dy, dx);
  e.cd = (e.cd === undefined ? rnd(1, 2) : e.cd) - dt;
  if (e.cd <= 0 && d < FRITE.near && !hid && G.state === 'play' && !e.copie) { e.phase = 'arme'; e.pt = FRITE.arme; e.aim = Math.atan2(dy, dx); AU.play('friteArme'); }
}
function stepPistolet(e, dt, dx, dy, d, slow, hid) {
  const p = G.p;
  if (e.phase === 'vise' || e.phase === 'tire') {
    MV.x = 0; MV.y = 0; MV.agil = 10;
    if (e.phase === 'vise') {
      if (e.pt > PIST.lock) { const a = Math.atan2(dy, dx), da = Math.atan2(Math.sin(a - e.aim), Math.cos(a - e.aim)); e.aim += da * Math.min(1, dt * 6); }   // il suit la goutte, puis ne bouge plus
      if (e.pt <= 0) { e.phase = 'tire'; e.pt = PIST.tire; AU.play('pistoletJet'); }
    } else {
      if (G.state === 'play' && !e.copie && pistTouche(e, p.x, p.y, p.r)) hurtPlayer(1, e.x, e.y);
      if (e.pt <= 0) { e.phase = 'walk'; e.cd = rnd(PIST.cd[0], PIST.cd[1]); }
    }
    return;
  }
  // il garde ses distances, en tournant un peu autour de la goutte
  const side = e.id % 2 ? 1 : -1, pull = (d - PIST.keep) / 120, ux = dx / d, uy = dy / d;
  MV.x = (ux * clamp(pull, -1, 1) - uy * side * 0.6) * e.speed * slow; MV.y = (uy * clamp(pull, -1, 1) + ux * side * 0.6) * e.speed * slow;
  e.aim = Math.atan2(dy, dx);
  e.cd = (e.cd === undefined ? rnd(1.5, 2.5) : e.cd) - dt;
  if (e.cd <= 0 && d < PIST.len - 60 && !hid && G.state === 'play' && !e.copie) { e.phase = 'vise'; e.pt = PIST.vise; AU.play('pistoletVise'); }
}
function pistTouche(e, x, y, r) {   // la goutte est-elle sur la ligne du jet ?
  const ux = Math.cos(e.aim), uy = Math.sin(e.aim), rx = x - e.x, ry = y - e.y, along = rx * ux + ry * uy;
  return along > 0 && along < PIST.len && Math.abs(rx * uy - ry * ux) < PIST.half + r;
}
function piscDeath(e) {
  const col = e.type === 'bouee' ? '#f6d24a' : e.type === 'frite' ? friteCol(e) : '#ff8a3a';
  for (let i = 0; i < 10; i++) { const a = rnd(TAU), s = rnd(60, 200); G.parts.push({ x: e.x, y: e.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, life: 0.7, max: 0.7, size: rnd(2, 5), color: i % 3 ? col : '#8fd3f0', drag: 3 }); }
  if (e.type === 'bouee') addText(e.x, e.y - 24, 'pchhh… dégonflée !', PISC_INK, 20);
  else if (e.type === 'frite') addText(e.x, e.y - 24, 'je suis toute molle…', PISC_INK, 20);
  else addText(e.x, e.y - 24, 'plus une goutte !', PISC_INK, 20);
}
const FRITE_COLS = ['#f27aa8', '#7ad06a', '#f6c84a', '#5aa8e8'];
const friteCol = e => FRITE_COLS[e.id % 4];

/* ----- le Requin Gonflable ----- */
const REQ = { side: 380, dive: 1.5, finSpeed: 420, warn: 0.7, burstR: 140, drops: 12, dropSpeed: 230,
  waveWarn: 1.1, waveSpeed: 320, waveSpeedE: 400, gap: 290, gapE: 240, waveW: 80, waveDmg: 40,
  fan: 7, spread: 0.9, volleys: 3, volleyEvery: 0.45, fanSpeed: 250 };
function stepRequin(e, dt, dx, dy, d, slow) {
  const enraged = e.hp < e.maxHp / 2, p = G.p;
  e.blink = Math.max(0, (e.blink || 0) - dt); e.call = Math.max(0, (e.call || 0) - dt); e.swim = (e.swim || 0) + dt;
  if (Math.abs(dx) > 30) e.face = dx > 0 ? 1 : -1;
  if (e.phase === 'sous') {   // sous l'eau : seul l'aileron dépasse, et il file vers la goutte
    e.pt -= dt; MV.agil = 6; MV.x = dx / d * REQ.finSpeed; MV.y = dy / d * REQ.finSpeed;
    if (d < 50 || e.pt <= 0) {
      e.phase = 'surgit'; e.pt = REQ.warn;
      e.sx = clamp(p.x, PISC.x0 + 40, PISC.x1 - 40); e.sy = clamp(p.y, PISC.y0 + 40, PISC.y1 - 40);
      AU.play('requinRemonte');
      if (!G.surgitSeen) { G.surgitSeen = true; caption('Le Requin remonte ! Sors du rond rouge avant qu’il saute.', 3, 'pink'); }
    }
    return;
  }
  if (e.phase === 'surgit') {   // le rond rouge : il va sauter ici
    e.pt -= dt; MV.agil = 14; MV.x = clamp((e.sx - e.x) * 8, -700, 700); MV.y = clamp((e.sy - e.y) * 8, -700, 700);
    if (e.pt <= 0) {
      e.phase = 'walk'; e.ghost = false; e.atk = enraged ? 1.4 : 2; e.blink = 0.4;
      if (G.state === 'play' && (p.x - e.sx) ** 2 + (p.y - e.sy) ** 2 < (REQ.burstR + p.r) ** 2) hurtPlayer(2, e.sx, e.sy);
      for (let i = 0; i < REQ.drops; i++) { const a = i / REQ.drops * TAU + e.atkN; G.ebul.push({ x: e.sx + Math.cos(a) * 40, y: e.sy + Math.sin(a) * 40, vx: Math.cos(a) * REQ.dropSpeed, vy: Math.sin(a) * REQ.dropSpeed, life: 2.6, goutteP: true }); }
      for (let i = 0; i < 26; i++) { const a = rnd(TAU), s = rnd(120, 380); G.parts.push({ x: e.sx, y: e.sy, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 80, life: 0.8, max: 0.8, size: rnd(3, 7), color: i % 3 ? '#8fd3f0' : '#ffffff', drag: 3 }); }   // la gerbe d'eau
      G.cam.shake = Math.max(G.cam.shake, 10); AU.play('requinSaut'); addText(e.sx, e.sy - 110, 'SPLASH !', PISC_INK, 34);
    }
    return;
  }
  // il nage à distance, de côté, en tournant autour de la goutte
  const ax = clamp(p.x + (e.x >= p.x ? 1 : -1) * REQ.side, 200, WORLD.w - 200), ay = clamp(p.y + Math.sin(e.swim * 0.8) * 160, PISC.y0 + 60, PISC.y1 - 60);
  const adx = ax - e.x, ady = ay - e.y, ad = Math.hypot(adx, ady) || 1, sp = e.speed * slow * Math.min(4, ad / 100);
  MV.agil = e.agil; MV.x = adx / ad * sp; MV.y = ady / ad * sp;
  if (d < 200) { MV.x -= dx / d * e.speed; MV.y -= dy / d * e.speed; }
  if (e.volley > 0) {   // trois éventails de gouttes d'eau, soufflés par l'évent
    e.volT -= dt; e.blink = 0.15;
    if (e.volT <= 0) {
      e.volley--; e.volT = REQ.volleyEvery;
      const n = REQ.fan + (enraged ? 2 : 0), a0 = Math.atan2(dy, dx);
      for (let i = 0; i < n; i++) { const a = a0 + (i / (n - 1) - 0.5) * REQ.spread * 2 + (e.volley % 2) * 0.08; G.ebul.push({ x: e.x + Math.cos(a) * 70, y: e.y + Math.sin(a) * 50, vx: Math.cos(a) * REQ.fanSpeed, vy: Math.sin(a) * REQ.fanSpeed, life: 3.2, goutteP: true }); }
      AU.play('requinSouffle');
    }
  }
  e.atk -= dt; if (e.atk > 0) return;
  e.atkN++;
  const m = e.atkN % 3;
  if (m === 1) {   // il plonge
    e.phase = 'sous'; e.ghost = true; e.pt = REQ.dive; AU.play('requinPlonge');
    addText(e.x, e.y - 110, 'Je plonge !', PISC_INK, 30);
  } else if (m === 2) {   // la vague : un mur d'eau d'un bout à l'autre du bassin, avec un seul passage
    const dir = p.x > WORLD.w / 2 ? 1 : -1, lane = (laneOf(p.y) + 1 + Math.floor(rnd(PISC.lanes - 1))) % PISC.lanes;
    G.vagues.push({ dir, x: dir > 0 ? PISC.x0 + 30 : PISC.x1 - 30, gy: laneY(lane), gap: enraged ? REQ.gapE : REQ.gap, speed: enraged ? REQ.waveSpeedE : REQ.waveSpeed, t: 0, hitP: false, hit: new Set() });
    e.atk = enraged ? 3.6 : 4.4; e.blink = 0.4; AU.play('vagueMonte');
    addText(e.x, e.y - 110, 'Attention à la vague !', C.red, 30);
    if (!G.vagueSeen) { G.vagueSeen = true; caption('Une vague traverse le bassin : passe par le trou… ou sors de l’eau !', 3.4, 'pink'); }
  } else {   // les éventails de gouttes ; en colère, il appelle deux bouées canards
    e.volley = REQ.volleys; e.volT = 0.1; e.atk = enraged ? 2.2 : 2.8;
    addText(e.x, e.y - 110, 'Pffffuit !', PISC_INK, 28);
    if (enraged && countType('bouee') < 8) {
      for (let i = 0; i < 2; i++) { const an = i * Math.PI + e.atkN; spawnEnemy('bouee', clamp(e.x + Math.cos(an) * 160, PISC.x0 + 40, PISC.x1 - 40), clamp(e.y + Math.sin(an) * 160, PISC.y0 + 40, PISC.y1 - 40)); }
      G.piscAppels = (G.piscAppels || 0) + 1; e.call = 1;
    }
  }
}
const vagueTouche = (w, x, y, r) => Math.abs(x - w.x) < REQ.waveW / 2 + r && y > PISC.y0 - r && y < PISC.y1 + r && Math.abs(y - w.gy) > w.gap / 2 - r * 0.4;
function stepPiscFx(dt) {
  if (!G.vagues) return;
  const p = G.p;
  for (const w of G.vagues) {
    w.t += dt;
    if (w.t < REQ.waveWarn) continue;   // elle monte au bord du bassin
    w.x += w.dir * w.speed * dt;
    if (!w.hitP && G.state === 'play' && vagueTouche(w, p.x, p.y, p.r)) { w.hitP = true; hurtPlayer(1, w.x, p.y); }
    query(w.x, (PISC.y0 + PISC.y1) / 2, (PISC.y1 - PISC.y0) / 2 + 60, tmpA);   // elle emporte aussi les ratures
    for (const e of tmpA) {
      if (e.dead || e.ghost || e.isBoss || w.hit.has(e.id) || !vagueTouche(w, e.x, e.y, e.r)) continue;
      w.hit.add(e.id); e.vx += w.dir * 420; hurtEnemy(e, REQ.waveDmg * G.S.dmg, 'vague');
    }
  }
  G.vagues = G.vagues.filter(w => w.x > PISC.x0 - 60 && w.x < PISC.x1 + 60);
}
function piscDanger(x, y) {
  let s = 0;
  for (const e of G.enemies) {
    if (e.type === 'frite' && e.phase === 'arme') {
      const dd = Math.hypot(x - e.x, y - e.y); if (dd < FRITE.R + 50) s += 900 / Math.max(10, dd - FRITE.R + 60);
    } else if (e.type === 'pistolet' && ((e.phase === 'vise' && e.pt < 0.5) || e.phase === 'tire')) {
      const ux = Math.cos(e.aim), uy = Math.sin(e.aim), rx = x - e.x, ry = y - e.y, along = rx * ux + ry * uy, cr = Math.abs(rx * uy - ry * ux);
      if (along > -20 && along < PIST.len + 20 && cr < 90) s += 1400 / Math.max(10, cr);
    } else if (e.type === 'requin' && e.phase === 'surgit') {
      const dd = Math.hypot(x - e.sx, y - e.sy); if (dd < REQ.burstR + 80) s += 2400 / Math.max(10, dd - REQ.burstR + 90);
    }
  }
  for (const w of G.vagues) {   // le mur d'eau : plus on en est près, plus il faut être dans le passage
    const ahead = (x - w.x) * w.dir;
    if (ahead < -REQ.waveW || ahead > 700 || y < PISC.y0 - 30 || y > PISC.y1 + 30) continue;
    const off = Math.abs(y - w.gy) - (w.gap / 2 - 40);
    if (off > 0) s += (off * 3 + 400) * (1 - Math.max(0, ahead) / 760);
  }
  return s;
}
// le pilote : une vague arrive, et la goutte n'est pas dans le passage : elle file vers le trou (ou hors de l'eau, si c'est plus près)
function piscBot() {
  if (!enPiscine() || !G.vagues || !G.vagues.length) return null;
  const p = G.p;
  for (const w of G.vagues) {
    const ahead = (p.x - w.x) * w.dir;
    if (ahead < -10 || ahead > 720 || p.y < PISC.y0 - 10 || p.y > PISC.y1 + 10) continue;
    if (Math.abs(p.y - w.gy) < w.gap / 2 - 45) return { x: w.dir * 0.15, y: (w.gy - p.y) / 120, dash: false };   // dans le passage : on y reste
    const toTop = p.y - PISC.y0 + 60, toBot = PISC.y1 + 60 - p.y, toGap = Math.abs(p.y - w.gy);
    const ty = toGap < Math.min(toTop, toBot) ? w.gy : toTop < toBot ? PISC.y0 - 90 : PISC.y1 + 90;
    const dyy = ty - p.y, n = Math.hypot(dyy, 40) || 1;
    return { x: w.dir * 40 / n, y: dyy / n, dash: ahead < 260 && p.dashCd <= 0 };
  }
  return null;
}

/* ----- dessin ----- */
function drawBoueeForme(e, fl) {   // une bouée jaune, une tête de canard devant, un bec orange
  const f = e.face || 1, sq = (e.squeak || 0) > 0 ? 1 + 0.15 * Math.sin(G.time * 50) : 1;
  ctx.fillStyle = 'rgba(31,106,138,0.18)'; ctx.beginPath(); ctx.ellipse(0, 10, 26, 9, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.scale(f * sq, 1 / sq); ctx.lineJoin = 'round';
  ctx.strokeStyle = fl ? '#ffd0c0' : '#f6c83a'; ctx.lineWidth = 11; ctx.beginPath(); ctx.ellipse(0, 2, 17, 12, 0, 0, TAU); ctx.stroke();
  ctx.strokeStyle = '#a8862a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(0, 2, 23, 18, 0, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, 2, 11, 6, 0, 0, TAU); ctx.stroke();
  ctx.fillStyle = fl ? '#ffd0c0' : '#f6c83a'; ctx.strokeStyle = '#a8862a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(18, -12, 11, 0, TAU); ctx.fill(); ctx.stroke();   // la tête
  ctx.fillStyle = '#f0802a'; ctx.beginPath(); ctx.moveTo(27, -14); ctx.lineTo(37, -10); ctx.lineTo(27, -7); ctx.closePath(); ctx.fill();   // le bec
  ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(21, -15, 2, 0, TAU); ctx.fill();
  ctx.fillStyle = '#e8a82a'; ctx.beginPath(); ctx.moveTo(-22, -2); ctx.lineTo(-30, -10); ctx.lineTo(-26, 4); ctx.closePath(); ctx.fill();   // la queue
  ctx.restore();
}
function drawFriteForme(e, fl) {   // une frite en mousse : un long boudin de couleur, troué au bout
  let a = e.fa || 0;
  if (e.phase === 'arme') a = e.aim - FRITE.arc / 2 - 0.3 * (1 - Math.max(0, e.pt) / FRITE.arme);
  else if (e.phase === 'balaie') a = e.aim - FRITE.arc / 2 + FRITE.arc * ease(1 - Math.max(0, e.pt) / FRITE.balaie);
  const long = e.phase === 'arme' || e.phase === 'balaie' ? FRITE.R - 20 : 46, col = fl ? '#ffd0d0' : friteCol(e);
  ctx.save(); ctx.rotate(a); ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(46,46,51,0.35)'; ctx.lineWidth = 19; ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(long, 0); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(long, 0); ctx.stroke();
  ctx.fillStyle = 'rgba(46,46,51,0.45)'; ctx.beginPath(); ctx.arc(long, 0, 3.5, 0, TAU); ctx.fill();   // le trou au bout
  ctx.restore();
  ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(-4, -4, 2, 0, TAU); ctx.arc(5, -4, 2, 0, TAU); ctx.fill();
  ctx.strokeStyle = C.graphite; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, 2, 4, 0.2, Math.PI - 0.2); ctx.stroke();
}
function drawPistoletForme(e, fl) {   // un pistolet à eau en plastique orange, son réservoir vert sur le dessus
  const a = e.aim || 0, flip = Math.cos(a) < 0 ? -1 : 1;
  ctx.save(); ctx.rotate(a); ctx.scale(1, flip); ctx.lineJoin = 'round';
  ctx.fillStyle = fl ? '#ffd0b0' : '#ff8a3a'; ctx.strokeStyle = '#8a3a10'; ctx.lineWidth = 2;
  ctx.beginPath(); roundRect(-18, -8, 40, 14, 5); ctx.fill(); ctx.stroke();   // le canon
  ctx.beginPath(); ctx.moveTo(-14, 4); ctx.lineTo(-6, 4); ctx.lineTo(-10, 22); ctx.lineTo(-20, 20); ctx.closePath(); ctx.fill(); ctx.stroke();   // la crosse
  ctx.fillStyle = 'rgba(120,210,120,0.85)'; ctx.strokeStyle = '#3a7a3a'; ctx.beginPath(); roundRect(-14, -20, 22, 13, 5); ctx.fill(); ctx.stroke();   // le réservoir
  ctx.fillStyle = '#8fd3f0'; ctx.fillRect(-12, -14, 18, 6);
  ctx.fillStyle = '#ffd24a'; ctx.beginPath(); ctx.arc(22, -1, 4, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(-3, 10, 1.8, 0, TAU); ctx.arc(5, 10, 1.8, 0, TAU); ctx.fill();
}
function drawPiscEnemy(e, fr, fl) {
  if (e.type === 'bouee') drawBoueeForme(e, fl);
  else if (e.type === 'frite') {
    if (e.phase === 'arme') {   // le rond rouge où elle va balayer
      ctx.save(); ctx.fillStyle = C.red; ctx.strokeStyle = C.red; ctx.globalAlpha = 0.12 + 0.12 * (1 - Math.max(0, e.pt) / FRITE.arme);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, FRITE.R, e.aim - FRITE.arc / 2, e.aim + FRITE.arc / 2); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 0.4 + 0.3 * Math.sin(G.time * 22); ctx.setLineDash([10, 9]); ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
    }
    drawFriteForme(e, fl);
  } else {
    if (e.phase === 'vise') {   // les pointillés du jet à venir
      ctx.save(); ctx.strokeStyle = C.red; ctx.globalAlpha = e.pt < PIST.lock ? 0.75 : 0.35; ctx.setLineDash([12, 10]); ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(Math.cos(e.aim) * 24, Math.sin(e.aim) * 24); ctx.lineTo(Math.cos(e.aim) * PIST.len, Math.sin(e.aim) * PIST.len); ctx.stroke(); ctx.restore();
    } else if (e.phase === 'tire') {   // le jet d'eau
      const k = Math.max(0, e.pt) / PIST.tire, len = PIST.len * Math.min(1, (1 - k) * 5);
      ctx.save(); ctx.rotate(e.aim); ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(90,180,230,0.55)'; ctx.lineWidth = PIST.half * 2; ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(len, 0); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 4; ctx.beginPath();
      for (let x = 22; x < len; x += 18) ctx.lineTo(x, Math.sin(x * 0.2 + G.time * 40) * 4);
      ctx.stroke(); ctx.restore();
    }
    drawPistoletForme(e, fl);
  }
}
// le Requin Gonflable : un requin de plage en plastique gris-bleu, son aileron, son ventre blanc, une valve et un grand sourire
function drawRequin(e, fr, fl) {
  const enraged = e.hp < e.maxHp / 2, R = 80, f = e.face || 1;
  if (e.phase === 'sous' || e.phase === 'surgit') {   // sous l'eau : des ronds, et l'aileron qui fend la surface
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) { const k = (G.time * 1.5 + i / 3) % 1; ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.ellipse(0, 10, 30 + k * 70, 10 + k * 24, 0, 0, TAU); ctx.stroke(); }
    ctx.globalAlpha = 0.18; ctx.fillStyle = '#3a6a8a'; ctx.beginPath(); ctx.ellipse(0, 10, R * 1.4, R * 0.55, 0, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.save(); ctx.scale(f, 1); ctx.fillStyle = fl ? '#d0e0f0' : '#7a9ab8'; ctx.strokeStyle = '#2a4a68'; ctx.lineWidth = 4; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-26, 10); ctx.quadraticCurveTo(-6, -40, 22, -56); ctx.quadraticCurveTo(14, -20, 26, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
    return;
  }
  ctx.fillStyle = 'rgba(31,106,138,0.2)'; ctx.beginPath(); ctx.ellipse(0, R * 0.62, R * 1.6, 18, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.scale(f, 1); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const body = fl ? '#d8e8f8' : enraged ? '#8aa0c8' : '#7a9ab8', dark = '#2a4a68', bob = Math.sin((e.swim || 0) * 3) * 3;
  ctx.translate(0, bob);
  ctx.fillStyle = body; ctx.strokeStyle = dark; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-R * 1.25, -6); ctx.lineTo(-R * 1.75, -R * 0.55); ctx.lineTo(-R * 1.6, 0); ctx.lineTo(-R * 1.75, R * 0.5); ctx.closePath(); ctx.fill(); ctx.stroke();   // la queue
  ctx.beginPath(); ctx.moveTo(-R * 0.2, -R * 0.5); ctx.quadraticCurveTo(0, -R * 1.2, R * 0.35, -R * 1.25); ctx.quadraticCurveTo(R * 0.2, -R * 0.8, R * 0.35, -R * 0.45); ctx.closePath(); ctx.fill(); ctx.stroke();   // l'aileron
  ctx.beginPath(); ctx.ellipse(0, 0, R * 1.35, R * 0.62, 0, 0, TAU); ctx.fill(); ctx.stroke();   // le corps
  ctx.fillStyle = '#f4f8fa'; ctx.beginPath(); ctx.ellipse(R * 0.15, R * 0.28, R * 1.05, R * 0.3, 0, 0, Math.PI); ctx.fill();   // le ventre
  ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(-R * 0.1, -R * 0.2, R * 0.9, R * 0.3, 0, Math.PI * 1.1, Math.PI * 1.7); ctx.stroke();   // le reflet du plastique
  ctx.strokeStyle = 'rgba(42,74,104,0.4)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-R * 1.25, 0); ctx.lineTo(R * 1.3, 0); ctx.stroke();   // la soudure
  ctx.fillStyle = body; ctx.strokeStyle = dark; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(R * 0.1, R * 0.35); ctx.lineTo(-R * 0.25, R * 0.85); ctx.lineTo(R * 0.35, R * 0.45); ctx.closePath(); ctx.fill(); ctx.stroke();   // la nageoire
  ctx.fillStyle = '#e8eef2'; ctx.strokeStyle = dark; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(-R * 0.6, -R * 0.15, 9, 0, TAU); ctx.fill(); ctx.stroke();   // la valve
  if (enraged) { ctx.fillStyle = '#f2d27a'; ctx.save(); ctx.translate(-R * 0.25, R * 0.05); ctx.rotate(0.4); ctx.fillRect(-16, -9, 32, 18); ctx.restore(); }   // la rustine
  // les yeux (qui roulent) et le sourire, aux dents toutes rondes
  const lk = Math.atan2(G.p.y - e.y, (G.p.x - e.x) * f), eyeOpen = e.blink > 0 ? 0.25 : 1;
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = dark; ctx.lineWidth = 3;
  for (const ex of [R * 0.72, R * 0.98]) {
    ctx.beginPath(); ctx.ellipse(ex, -R * 0.22, 12, 14 * eyeOpen, 0, 0, TAU); ctx.fill(); ctx.stroke();
    if (eyeOpen > 0.5) { ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(ex + Math.cos(lk) * 5, -R * 0.22 + Math.sin(lk) * 6, 5.5, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffffff'; }
  }
  if (enraged) { ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(R * 0.6, -R * 0.48); ctx.lineTo(R * 0.82, -R * 0.38); ctx.moveTo(R * 1.1, -R * 0.48); ctx.lineTo(R * 0.9, -R * 0.38); ctx.stroke(); }
  const open = e.volley > 0 ? 1 : e.call > 0 ? 0.6 : 0.25;
  ctx.fillStyle = '#c84a5a'; ctx.strokeStyle = dark; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(R * 0.45, R * 0.12); ctx.quadraticCurveTo(R * 0.9, R * (0.25 + open * 0.3), R * 1.25, R * 0.05); ctx.quadraticCurveTo(R * 0.9, R * 0.2, R * 0.45, R * 0.12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff'; for (let i = 0; i < 5; i++) { const tx = R * (0.55 + i * 0.14); ctx.beginPath(); ctx.arc(tx, R * (0.14 + 0.03 * Math.sin(i)), 5, 0, Math.PI); ctx.fill(); }
  ctx.restore();
}
function drawPiscUnder() {   // sous les ratures : le rond où le requin va sauter, et la vague qui monte au bord
  if (!G.vagues) return;
  for (const e of G.enemies) {
    if (e.type !== 'requin' || e.dead || e.phase !== 'surgit') continue;
    ctx.save(); ctx.strokeStyle = C.red; ctx.fillStyle = C.red; ctx.globalAlpha = 0.14; ctx.beginPath(); ctx.arc(e.sx, e.sy, REQ.burstR, 0, TAU); ctx.fill();
    ctx.globalAlpha = 0.5 + 0.35 * Math.sin(G.time * 22); ctx.setLineDash([12, 10]); ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
  }
}
function drawVague(w) {   // un mur d'eau qui roule, sa crête d'écume, et le passage marqué d'un rond doré
  const rise = clamp(w.t / REQ.waveWarn, 0, 1), top = PISC.y0, bot = PISC.y1, g0 = w.gy - w.gap / 2, g1 = w.gy + w.gap / 2, hw = REQ.waveW / 2 * (0.3 + 0.7 * rise);
  ctx.save();
  if (rise < 1) {   // l'avertissement : des flèches rouges le long du mur
    ctx.globalAlpha = 0.5 + 0.35 * Math.sin(G.time * 20); ctx.strokeStyle = C.red; ctx.lineWidth = 4; ctx.setLineDash([14, 10]);
    ctx.beginPath(); ctx.moveTo(w.x + w.dir * 70, top); ctx.lineTo(w.x + w.dir * 70, bot); ctx.stroke(); ctx.setLineDash([]);
  }
  for (const [a, b] of [[top, g0], [g1, bot]]) {
    if (b - a < 4) continue;
    ctx.globalAlpha = 0.16 * rise; ctx.fillStyle = '#4aa8d8';   // le remous derrière elle
    ctx.fillRect(w.dir > 0 ? w.x - hw - 180 : w.x + hw, a, 180, b - a);
    ctx.globalAlpha = 0.75 * (0.4 + 0.6 * rise); ctx.fillRect(w.x - hw, a, hw * 2, b - a);
    ctx.fillStyle = '#2a7ab0'; ctx.fillRect(w.dir > 0 ? w.x - hw : w.x + hw * 0.4, a, hw * 0.6, b - a);   // le creux, plus sombre
    ctx.globalAlpha = 0.5 * rise; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath();   // des traînées d'écume
    for (let y = a + 20; y < b - 10; y += 46) { const l = 40 + ((y * 13) % 50); ctx.moveTo(w.x - w.dir * (hw + 20), y); ctx.lineTo(w.x - w.dir * (hw + 20 + l), y + 4); }
    ctx.stroke();
    ctx.globalAlpha = 0.9 * rise; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath();
    for (let y = a; y <= b; y += 16) { const xx = w.x + w.dir * (hw + 6 + Math.sin(y * 0.09 + G.time * 9) * 6); if (y === a) ctx.moveTo(xx, y); else ctx.lineTo(xx, y); }
    ctx.stroke();
    ctx.fillStyle = '#ffffff'; for (let y = a + 10; y < b; y += 34) { ctx.beginPath(); ctx.arc(w.x + w.dir * (hw + 10) + Math.sin(y + G.time * 7) * 5, y, 5, 0, TAU); ctx.fill(); }
  }
  ctx.globalAlpha = 0.6 + 0.3 * Math.sin(G.time * 8); ctx.strokeStyle = C.gold; ctx.lineWidth = 5; ctx.setLineDash([10, 8]);   // le passage
  ctx.beginPath(); ctx.arc(w.x, w.gy, w.gap / 2 - 20, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  ctx.restore();
  txt('passe ici !', w.x, w.gy + 6, 24, { color: PISC_INK, alpha: 0.85 });
}
function drawPiscFx() {
  if (!G.vagues) return;
  for (const b of G.ebul) {
    if (!b.goutteP) continue;
    ctx.fillStyle = 'rgba(120,200,240,0.9)'; ctx.strokeStyle = '#2a6aa8'; ctx.lineWidth = 1.5;
    const a = Math.atan2(b.vy, b.vx);
    ctx.beginPath(); ctx.ellipse(b.x, b.y, 9, 6, a, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(b.x - 2, b.y - 2, 2, 0, TAU); ctx.fill();
  }
  for (const w of G.vagues) drawVague(w);
}

/* ----- les sons et la chanson de la piscine ----- */
Object.assign(AU.extra, {
  piscKill(k) { if (this.throttle('kill', 45)) { this.tone([440, 554.37, 659.25, 739.99, 880][k % 5], 0.14, { type: 'triangle', vol: 0.05 }); this.tone(500, 0.08, { type: 'sine', vol: 0.03, slide: 2.2, when: 0.04 }); } },
  boueeCouic() { if (this.throttle('boueeCouic', 120)) { this.tone(1300, 0.09, { type: 'square', vol: 0.022, slide: 1.5 }); this.tone(1700, 0.06, { type: 'square', vol: 0.015, slide: 0.8, when: 0.08 }); } },
  friteArme() { if (this.throttle('friteArme', 150)) this.tone(196, 0.55, { type: 'triangle', vol: 0.05, slide: 1.6 }); },
  friteBalaie() { if (this.throttle('friteBalaie', 120)) { this.noise(0.3, { f: 700, q: 0.7, vol: 0.09, sweep: 3 }); this.tone(130.81, 0.12, { type: 'sine', vol: 0.06, when: 0.18 }); } },
  pistoletVise() { if (this.throttle('pistoletVise', 150)) [0, 0.1].forEach(w => this.tone(1046.5, 0.04, { type: 'square', vol: 0.02, when: w })); },
  pistoletJet() { if (this.throttle('pistoletJet', 120)) { this.noise(0.55, { f: 3200, q: 0.6, vol: 0.06, sweep: 0.6 }); this.noise(0.5, { f: 900, q: 1.5, vol: 0.03 }); } },
  requinPlonge() { this.noise(0.6, { f: 500, q: 0.7, vol: 0.1, type: 'lowpass', sweep: 0.4 }); this.tone(196, 0.5, { type: 'sine', vol: 0.07, slide: 0.5 }); },
  requinRemonte() { for (let i = 0; i < 6; i++) this.tone(300 + i * 90, 0.07, { type: 'sine', vol: 0.05, slide: 1.8, when: i * 0.09 }); },
  requinSaut() { this.noise(0.6, { f: 1300, q: 0.5, vol: 0.16, sweep: 0.3 }); this.tone(98, 0.5, { vol: 0.16, slide: 0.6 }); for (let i = 0; i < 5; i++) this.tone(600 + i * 150, 0.06, { type: 'sine', vol: 0.03, slide: 2, when: 0.25 + i * 0.07 }); },
  requinSouffle() { if (this.throttle('requinSouffle', 120)) this.noise(0.22, { f: 2200, q: 1, vol: 0.06, sweep: 0.5 }); },
  vagueMonte() { this.noise(1.4, { f: 300, q: 0.6, vol: 0.1, type: 'lowpass', sweep: 4 }); this.tone(110, 1.2, { type: 'sine', vol: 0.06, slide: 1.5 }); },
  boss27() { this.extra.requinSaut.call(this); [440, 554.37, 659.25, 880].forEach((f, i) => this.tone(f, 0.45, { type: 'triangle', vol: 0.07, when: 0.7 + i * 0.12 })); this.tone(110, 1.6, { vol: 0.16, when: 0.7 }); },
  brevNew() { [659.25, 880, 1108.73].forEach((f, i) => this.tone(f, 0.22, { type: 'triangle', vol: 0.06, when: i * 0.09 })); this.tone(500, 0.12, { type: 'sine', vol: 0.04, slide: 2.4, when: 0.35 }); },
  brevSifflet() { for (let i = 0; i < 8; i++) this.tone(i % 2 ? 2350 : 2500, 0.05, { type: 'sine', vol: 0.07, when: i * 0.05 }); this.tone(2450, 0.35, { type: 'sine', vol: 0.06, when: 0.4 }); },
  brevMur(k, PENTA) { this.tone(PENTA[Math.min(PENTA.length - 1, 4 + k)] * 2, 0.3, { type: 'triangle', vol: 0.07 }); this.noise(0.25, { f: 1400, q: 0.6, vol: 0.08, sweep: 0.4 }); },
  brevRate() { this.tone(2400, 0.5, { type: 'sine', vol: 0.06, slide: 0.6 }); this.tone(392, 0.4, { type: 'triangle', vol: 0.05, slide: 0.6, when: 0.3 }); },
  brevPlouf() { this.noise(0.9, { f: 900, q: 0.4, vol: 0.18, sweep: 0.25 }); this.tone(82.41, 0.8, { vol: 0.18, slide: 0.7 }); [440, 554.37, 659.25, 880, 1108.73, 1318.51].forEach((f, i) => this.tone(f, 0.35, { type: 'triangle', vol: 0.06, when: 0.35 + i * 0.08 })); },
  bullePop() { if (this.throttle('bullePop', 60)) this.tone(700 + Math.random() * 500, 0.05, { type: 'sine', vol: 0.03, slide: 1.8 }); }
});
// la chanson de la piscine (un air original en la majeur, une petite marche au marimba), une croche par case ; 0 = silence
AU.PISCINE = [659.25, 0, 554.37, 659.25, 739.99, 0, 659.25, 0, 554.37, 0, 493.88, 554.37, 440, 0, 0, 0,
  587.33, 0, 739.99, 587.33, 659.25, 0, 554.37, 0, 493.88, 0, 554.37, 493.88, 440, 0, 0, 0];
AU.beats[27] = function (when, s, intensity, bossOn) {   // une basse ronde, des accords de marimba à contretemps, l'air, et des bulles
  const beat = this.BEAT, root = [110, 110, 146.83, 164.81, 146.83, 146.83, 164.81, 110][Math.floor(s / 4) % 8];
  if (s % 4 === 0) this.tone(root, beat * 1.6, { type: 'triangle', vol: 0.15, when, dest: this.mus, attack: 0.005 });
  if (s % 4 === 2) [2, 2.52, 3].forEach((m, j) => this.tone(root * m, beat * 0.4, { type: 'sine', vol: 0.03, when: when + j * 0.01, dest: this.mus, attack: 0.002 }));
  const i = s % 32, n = this.PISCINE[i];
  if (n && (s >= 16 || intensity > 0.15)) { this.tone(n, beat * 0.8, { type: 'sine', vol: 0.07, when, dest: this.mus, attack: 0.002 }); this.tone(n * 4, beat * 0.15, { type: 'sine', vol: 0.01, when, dest: this.mus, attack: 0.001 }); }
  if (i === 14 && intensity > 0.3) for (let b = 0; b < 3; b++) this.tone(500 + b * 160, 0.06, { type: 'sine', vol: 0.02, when: when + b * 0.07, dest: this.mus, slide: 1.8 });   // glouglou
  if (bossOn && s % 2 === 0) this.noise(0.06, { f: 260, q: 1, vol: 0.05, when, type: 'lowpass' });
};
