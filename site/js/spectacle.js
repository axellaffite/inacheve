'use strict';
// Chapitre XXVIII (itération 54) : le spectacle de l'école. La page est une scène de théâtre : des planches cirées, un rideau
// rouge de chaque côté, une toile de fond peinte (un château en carton, une lune au bout d'un bâton), la rampe et ses petites
// lampes, le trou du souffleur, et la salle pleine, en bas. Des marionnettes qui sautent au bout de leurs fils, des chapeaux de
// magicien qui font sortir des foulards, des tambours qui font « BOUM », et le Dragon de carton, qui fonce à travers la scène,
// crache des flammes en papier crépon et éteint toutes les lumières.

const NOTES_SCN = [
  { x: WORLD.w / 2, y: -150, t: '— carnet n° 22 · chapitre XXVIII : le spectacle —', r: -0.02 },
  { x: WORLD.w * 0.72, y: -96, t: 'ajouté : le solo dans la lumière', r: 0.025 },
  { x: WORLD.w + 175, y: WORLD.h * 0.3, t: 'ici, plus tard :', r: 0.06 },
  { x: WORLD.w + 190, y: WORLD.h * 0.3 + 46, t: 'les coulisses ? un théâtre d’ombres ?', r: 0.04 },
  { x: -185, y: WORLD.h * 0.45, t: 'les trois', r: -0.07 },
  { x: -175, y: WORLD.h * 0.45 + 44, t: 'coups :', r: -0.05 },
  { x: -160, y: WORLD.h * 0.45 + 88, t: 'toc, toc, toc !', r: -0.04 },
  { x: WORLD.w * 0.28, y: WORLD.h + 140, t: 'silence dans la salle !', r: 0.03 },
  { x: WORLD.w * 0.7, y: WORLD.h + 150, t: 'le dragon est en carton, promis', r: -0.03 },
  { x: WORLD.w + 165, y: WORLD.h * 0.78, t: 'le trac, c’est normal', r: 0.08 },
  { x: -170, y: WORLD.h * 0.15, t: 'entrée des artistes', r: 0.05 },
  { x: WORLD.w * 0.3, y: -96, t: 'un vingt-deuxième cahier', r: -0.02 }
];
const DICTEES_SCN = ['ACTE', 'RÔLE', 'SCÈNE', 'BRAVO', 'MASQUE', 'RIDEAU', 'COSTUME', 'COULISSE', 'PROJECTEUR', 'MARIONNETTE'];
const SC_TYPES = new Set(['marionnette', 'chapeau', 'foulard', 'tambour']);
Object.assign(ETYPES, {
  marionnette: { r: 20, hp: 18, speed: 120, dmg: 1, xp: 4, agil: 6 },
  chapeau: { r: 22, hp: 26, speed: 74, dmg: 1, xp: 6, agil: 3 },
  foulard: { r: 12, hp: 4, speed: 170, dmg: 1, xp: 1, agil: 5 },
  tambour: { r: 24, hp: 30, speed: 86, dmg: 1, xp: 6, agil: 3 },
  dragon: { r: 86, hp: 2200, speed: 72, dmg: 2, xp: 300, agil: 1.4, boss: true }
});
const enScene = () => CH().paper === 'scene';

CHAPTERS.push({
  num: 'XXVIII', name: 'Le spectacle', done: 'Le spectacle : rideau !', paper: 'scene', notes: NOTES_SCN, dictees: DICTEES_SCN,
  intro: 'Chapitre XXVIII : le spectacle. Tout le monde en scène : on joue ce soir !', boss: 'dragon', bossName: 'Le Dragon de carton',
  bossIntro: 'Toc, toc, toc ! Le rideau s’ouvre sur le Dragon de carton… et il fonce sur toi !', bossBack: 'Le Dragon de carton revient pour un rappel.', bossSound: 'boss28',
  scale: 104, rateOff: 304, rateCap: 24.5, waveCap: 'Toute la troupe entre en scène d’un coup !',
  meet: {
    marionnette: 'Nouveau : la marionnette. Au bout de ses fils, elle saute… et retombe dans le rond rouge : écarte-toi !',
    chapeau: 'Nouveau : le chapeau de magicien. Abracadabra : il fait sortir des foulards qui te poursuivent.',
    foulard: 'Nouveau : le foulard du magicien. Il volette vers toi, mais il ne tient pas à grand-chose.',
    tambour: 'Nouveau : le tambour. Il lève ses baguettes… BOUM ! Sors du rond rouge avant le coup.'
  },
  pick(t, r) {
    if (t > 8 && r < 0.12 && countType('marionnette') < 6) return 'marionnette';
    if (t > 24 && r < 0.17 && countType('chapeau') < 3) return 'chapeau';
    if (t > 45 && r < 0.24 && countType('tambour') < 3) return 'tambour';
    if (t > 15 && r < 0.5) return 'biffure';
    return 'gribouillis';
  },
  wave(t, i) { return i % 4 === 0 ? 'marionnette' : i % 8 === 2 && t > 50 ? 'foulard' : 'gribouillis'; }
});
VOISIN_SAYS.scene = ['J’ai le trac…', 'Tu as vu mon costume ?', 'Chut, ça commence !', 'J’ai oublié mon texte !'];

/* ----- la scène ----- */
const SCN = { x0: 210, x1: WORLD.w - 210, y0: 330, y1: WORLD.h - 330 };
const SC_INK = '#8a2440';
const CHATEAU_C = { x: WORLD.w * 0.8, y: 290 }, LUNE_C = { x: WORLD.w * 0.2, y: 150 }, SOUFFLEUR_C = { x: WORLD.w / 2, y: SCN.y1 };
const nearV = (v, x, y, m) => x + m > v.x0 && x - m < v.x1 && y + m > v.y0 && y - m < v.y1;

function drawScene(v) {
  const x0 = Math.max(0, v.x0), x1 = Math.min(WORLD.w, v.x1), y0 = Math.max(0, v.y0), y1 = Math.min(WORLD.h, v.y1);
  if (x1 <= x0 || y1 <= y0) return;
  if (y0 < SCN.y0) drawToileFond(v, x0, x1, y0);
  drawPlanches(Math.max(x0, SCN.x0), Math.min(x1, SCN.x1), Math.max(y0, SCN.y0), Math.min(y1, SCN.y1));
  if (y1 > SCN.y1 - 40) drawRampe(v, x0, x1);
  if (y1 > SCN.y1 + 40) drawSalle(v, x0, x1);
  if (x0 < SCN.x0 + 40) drawRideau(-1);
  if (x1 > SCN.x1 - 40) drawRideau(1);
  if (y0 < 90) drawLambrequin(x0, x1);
}
function drawPlanches(x0, x1, y0, y1) {   // les planches de la scène, leurs joints décalés et leurs clous
  if (x1 <= x0 || y1 <= y0) return;
  ctx.save();
  ctx.fillStyle = 'rgba(214,168,110,0.2)'; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  ctx.strokeStyle = 'rgba(140,90,50,0.3)'; ctx.lineWidth = 2; ctx.beginPath();
  const bh = 56, j0 = Math.max(0, Math.floor((y0 - SCN.y0) / bh));
  for (let j = j0; SCN.y0 + j * bh <= y1; j++) {
    const y = SCN.y0 + j * bh; ctx.moveTo(x0, y); ctx.lineTo(x1, y);
    const off = (j * 173) % 420;
    for (let x = SCN.x0 + off + Math.max(0, Math.floor((x0 - SCN.x0 - off) / 420)) * 420; x < x1; x += 420) { ctx.moveTo(x, y); ctx.lineTo(x, y + bh); }
  }
  ctx.stroke();
  if (ZOOM > 0.32) {   // les clous, au bout de chaque planche
    ctx.fillStyle = 'rgba(110,80,60,0.35)';
    for (let j = j0; SCN.y0 + j * bh <= y1; j++) {
      const y = SCN.y0 + j * bh, off = (j * 173) % 420;
      for (let x = SCN.x0 + off + Math.max(0, Math.floor((x0 - SCN.x0 - off) / 420)) * 420; x < x1; x += 420) { ctx.fillRect(x - 9, y + 8, 3, 3); ctx.fillRect(x + 6, y + bh - 11, 3, 3); }
    }
  }
  // des croix à la craie : les marques des comédiens
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath();
  for (let i = 0; i < 7; i++) {
    const mx = SCN.x0 + 300 + ((i * 677) % (SCN.x1 - SCN.x0 - 600)), my = SCN.y0 + 180 + ((i * 389) % (SCN.y1 - SCN.y0 - 360));
    if (mx < x0 - 20 || mx > x1 + 20 || my < y0 - 20 || my > y1 + 20) continue;
    ctx.moveTo(mx - 12, my - 12); ctx.lineTo(mx + 12, my + 12); ctx.moveTo(mx + 12, my - 12); ctx.lineTo(mx - 12, my + 12);
  }
  ctx.stroke(); ctx.restore();
}
function drawToileFond(v, x0, x1, y0) {   // la toile de fond peinte : un ciel, des collines, un château en carton et une lune au bout d'un bâton
  const bx0 = Math.max(x0, SCN.x0), bx1 = Math.min(x1, SCN.x1), by = SCN.y0 - 20;
  if (bx1 > bx0) {
    ctx.save();
    ctx.fillStyle = 'rgba(150,190,230,0.22)'; ctx.fillRect(bx0, Math.max(y0, 60), bx1 - bx0, by - Math.max(y0, 60));
    ctx.fillStyle = 'rgba(110,170,100,0.28)'; ctx.beginPath(); ctx.moveTo(bx0, by);
    for (let x = bx0; x <= bx1 + 40; x += 40) ctx.lineTo(x, by - 40 - Math.sin(x * 0.006) * 26 - Math.sin(x * 0.017) * 10);
    ctx.lineTo(bx1, by); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(120,80,60,0.45)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(bx0, by); ctx.lineTo(bx1, by); ctx.stroke();   // le bas de la toile
    ctx.restore();
  }
  if (nearV(v, CHATEAU_C.x, CHATEAU_C.y, 260)) drawChateauCarton(CHATEAU_C.x, CHATEAU_C.y);
  if (nearV(v, LUNE_C.x, LUNE_C.y, 220)) drawLuneBaton(LUNE_C.x, LUNE_C.y);
  if (v.y0 < 300) txt('Le spectacle', WORLD.w / 2, 190, 70, { font: FONT_CURSIVE, weight: 400, color: SC_INK, alpha: 0.45 });
}
function drawChateauCarton(x, y) {   // un château découpé dans un carton, ses créneaux, une fenêtre et un fanion
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = 0.6; ctx.lineJoin = 'round';
  ctx.fillStyle = '#d8b884'; ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-150, 0); ctx.lineTo(-150, -120);
  for (let i = 0; i < 6; i++) { const cx = -150 + i * 50; ctx.lineTo(cx, -140); ctx.lineTo(cx + 25, -140); ctx.lineTo(cx + 25, -120); ctx.lineTo(cx + 50, -120); }
  ctx.lineTo(150, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  for (const tx of [-170, 130]) {   // les deux tours
    ctx.beginPath(); roundRect(tx, -190, 40, 190, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#c8424a'; ctx.beginPath(); ctx.moveTo(tx - 8, -188); ctx.lineTo(tx + 20, -240); ctx.lineTo(tx + 48, -188); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#d8b884';
  }
  ctx.fillStyle = '#5a4a3a'; ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(-26, -50); ctx.arc(0, -50, 26, Math.PI, 0); ctx.lineTo(26, 0); ctx.closePath(); ctx.fill();   // la porte
  ctx.strokeStyle = '#2e2e33'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(20, -240); ctx.lineTo(20, -290); ctx.stroke();
  ctx.fillStyle = '#f6c83a'; ctx.beginPath(); ctx.moveTo(20, -290); ctx.lineTo(56, -280 + Math.sin(G.time * 4) * 4); ctx.lineTo(20, -268); ctx.closePath(); ctx.fill();   // le fanion
  ctx.restore();
  txt('carton peint', x, y + 24, 20, { color: SC_INK, alpha: 0.5 });
}
function drawLuneBaton(x, y) {   // un croissant de lune en carton, tenu au bout d'un bâton, qui se balance
  ctx.save(); ctx.translate(x, y + 150); ctx.rotate(Math.sin(G.time * 0.8) * 0.08); ctx.globalAlpha = 0.6;
  ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -150); ctx.stroke();
  ctx.fillStyle = '#f6e07a'; ctx.strokeStyle = '#b8962a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, -190, 60, -Math.PI * 0.75, Math.PI * 0.75); ctx.arc(26, -190, 46, Math.PI * 0.7, -Math.PI * 0.7, true); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(-26, -200, 4, 0, TAU); ctx.fill();   // un œil qui dort à moitié
  ctx.restore();
}
function drawLambrequin(x0, x1) {   // en haut de la scène : la frange de velours rouge, festonnée, et ses pompons dorés
  ctx.save(); ctx.globalAlpha = 0.8; ctx.fillStyle = '#a8243a';
  ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x1, 0);
  const st = 120, xs = Math.floor(x0 / st) * st;
  ctx.lineTo(x1, 50);
  for (let x = Math.ceil(x1 / st) * st; x >= xs; x -= st) ctx.quadraticCurveTo(x - st / 2, 96, x - st, 50);
  ctx.lineTo(x0, 50); ctx.closePath(); ctx.fill();
  ctx.fillStyle = C.gold;
  for (let x = xs; x <= x1 + st; x += st) { ctx.beginPath(); ctx.arc(x - st / 2, 82, 7, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function drawRideau(side) {   // un grand rideau de velours, plissé, retenu par une embrasse dorée
  const xe = side < 0 ? 0 : WORLD.w, xi = side < 0 ? SCN.x0 + 10 : SCN.x1 - 10, ty = WORLD.h * 0.55, bot = SCN.y1 + 40;
  const pinch = side < 0 ? 120 : WORLD.w - 120;
  ctx.save(); ctx.globalAlpha = 0.78; ctx.fillStyle = '#a8243a';
  ctx.beginPath(); ctx.moveTo(xe, 0); ctx.lineTo(xi, 0); ctx.quadraticCurveTo(xi, ty * 0.7, pinch, ty); ctx.quadraticCurveTo(xi - side * 10, ty + 200, xi + side * 6, bot); ctx.lineTo(xe, bot); ctx.closePath(); ctx.fill();
  if (ZOOM > 0.3) {   // les plis
    ctx.strokeStyle = 'rgba(70,10,25,0.35)'; ctx.lineWidth = 8; ctx.beginPath();
    for (let k = 1; k < 5; k++) {
      const f = k / 5, xt = lerp(xe, xi, f), xm = lerp(xe, pinch, f), xb = lerp(xe, xi + side * 6, f);
      ctx.moveTo(xt, 0); ctx.quadraticCurveTo(xt, ty * 0.7, xm, ty); ctx.quadraticCurveTo(xm, ty + 200, xb, bot);
    }
    ctx.stroke();
  }
  ctx.fillStyle = C.gold; ctx.strokeStyle = '#8a6010'; ctx.lineWidth = 3;   // l'embrasse et son gland
  ctx.beginPath(); roundRect(Math.min(xe, pinch) - 4, ty - 10, Math.abs(pinch - xe) + 8, 20, 8); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(pinch, ty + 8); ctx.lineTo(pinch - 16, ty + 70); ctx.lineTo(pinch + 16, ty + 70); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}
function drawRampe(v, x0, x1) {   // le bord de la scène : la rampe et ses petites lampes, le trou du souffleur
  const y = SCN.y1, ax0 = Math.max(x0, SCN.x0), ax1 = Math.min(x1, SCN.x1);
  if (ax1 <= ax0) return;
  ctx.save();
  ctx.fillStyle = 'rgba(110,70,40,0.5)'; ctx.fillRect(ax0, y, ax1 - ax0, 26);
  const st = 110, on = G.sceneNoir && G.sceneNoir.t < G.sceneNoir.dur ? 0.2 : 1;
  for (let x = SCN.x0 + 55 + Math.max(0, Math.floor((ax0 - SCN.x0 - 55) / st)) * st; x < ax1; x += st) {
    if (Math.abs(x - SOUFFLEUR_C.x) < 90) continue;
    ctx.globalAlpha = 0.25 * on; ctx.fillStyle = '#ffe9a0'; ctx.beginPath(); ctx.arc(x, y, 30, Math.PI, 0); ctx.fill();
    ctx.globalAlpha = 0.9; ctx.fillStyle = on > 0.5 ? '#ffd86a' : '#8a7a5a'; ctx.beginPath(); ctx.arc(x, y + 2, 9, Math.PI, 0); ctx.fill();
  }
  ctx.globalAlpha = 1; ctx.restore();
  if (nearV(v, SOUFFLEUR_C.x, SOUFFLEUR_C.y, 120)) {   // le trou du souffleur, une coquille en bois
    const sx = SOUFFLEUR_C.x;
    ctx.save(); ctx.globalAlpha = 0.7; ctx.fillStyle = '#5a3a24'; ctx.beginPath(); ctx.arc(sx, y + 14, 70, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#2a1a10'; ctx.beginPath(); ctx.arc(sx, y + 14, 50, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = 'rgba(255,220,160,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 1; i < 6; i++) { const a = Math.PI + i * Math.PI / 6; ctx.moveTo(sx + Math.cos(a) * 52, y + 14 + Math.sin(a) * 52); ctx.lineTo(sx + Math.cos(a) * 68, y + 14 + Math.sin(a) * 68); } ctx.stroke();
    ctx.fillStyle = '#ffffff'; for (const ex of [-12, 12]) { ctx.beginPath(); ctx.arc(sx + ex, y - 6 + Math.sin(G.time * 2) * 2, 5, 0, TAU); ctx.fill(); }   // deux yeux, au fond
    ctx.restore();
    txt('le souffleur', sx, y + 50, 20, { color: SC_INK, alpha: 0.55 });
  }
}
function drawSalle(v, x0, x1) {   // la salle : trois rangées de têtes rondes ; elles sautillent quand on applaudit
  const bravo = G.bravoT > 0 ? Math.min(1, G.bravoT) : 0;
  ctx.save();
  for (let row = 0; row < 3; row++) {
    const y = SCN.y1 + 110 + row * 80; if (y < v.y0 - 60 || y > v.y1 + 60) continue;
    const st = 78, off = row % 2 ? st / 2 : 0;
    for (let x = 60 + off + Math.max(0, Math.floor((x0 - 60 - off) / st)) * st; x < Math.min(x1 + st, WORLD.w - 40); x += st) {
      const i = Math.round(x / st) + row * 7, hop = bravo * Math.abs(Math.sin(G.time * 12 + i * 1.3)) * 10;
      ctx.globalAlpha = 0.45; ctx.fillStyle = '#b84a5a'; ctx.beginPath(); roundRect(x - 32, y - 30, 64, 70, 12); ctx.fill();   // le fauteuil, derrière
      ctx.globalAlpha = 0.55; ctx.fillStyle = ['#5a8ad8', '#e8a83a', '#6ab86a', '#d86a8a'][i % 4]; ctx.beginPath(); roundRect(x - 20, y + 8 - hop, 40, 30, 12); ctx.fill();   // le pull
      ctx.globalAlpha = 0.7; ctx.fillStyle = '#f4d8b8'; ctx.beginPath(); ctx.arc(x, y - 10 - hop, 17, 0, TAU); ctx.fill();   // un visage tourné vers la scène
      ctx.fillStyle = ['#5a3a2a', '#2e2e33', '#c8862a'][i % 3]; ctx.beginPath(); ctx.arc(x, y - 16 - hop, 17, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();   // les cheveux
      ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(x - 6, y - 10 - hop, 2.2, 0, TAU); ctx.arc(x + 6, y - 10 - hop, 2.2, 0, TAU); ctx.fill();
      if (bravo > 0) {   // la bouche ouverte, et les mains qui applaudissent
        ctx.beginPath(); ctx.arc(x, y - 3 - hop, 4, 0, Math.PI); ctx.fill();
        ctx.fillStyle = '#f4d8b8'; const cl = Math.abs(Math.sin(G.time * 18 + i)) * 7;
        ctx.beginPath(); ctx.arc(x - 4 - cl, y + 14 - hop, 6, 0, TAU); ctx.arc(x + 4 + cl, y + 14 - hop, 6, 0, TAU); ctx.fill();
      } else { ctx.strokeStyle = C.graphite; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y - 6 - hop, 4, 0.3, Math.PI - 0.3); ctx.stroke(); }
    }
  }
  ctx.restore();
}

/* ----- les ratures du spectacle ----- */
const MARIO = { near: 340, vise: 0.8, lock: 0.3, vol: 0.55, R: 74, hop: 140, cd: [2.2, 3.2] };
const CHAP = { keep: 380, abra: 0.85, n: 3, cd: [3.8, 5], maxF: 12 };
const TAMB = { near: 240, arme: 0.7, R: 215, cd: [2.4, 3.4] };
function stepScEnemy(e, dt, dx, dy, d, slow, hid) {
  MV.agil = e.agil; MV.x = dx / d * e.speed * slow; MV.y = dy / d * e.speed * slow;
  e.pt -= dt;
  if (e.type === 'marionnette') stepMario(e, dt, dx, dy, d, slow, hid);
  else if (e.type === 'chapeau') stepChapeau(e, dt, dx, dy, d, slow, hid);
  else if (e.type === 'foulard') stepFoulard(e, dt, dx, dy, d, slow);
  else stepTambour(e, dt, dx, dy, d, slow, hid);
}
function stepMario(e, dt, dx, dy, d, slow, hid) {   // elle danse au bout de ses fils, puis saute et retombe là où était la goutte
  const p = G.p;
  e.dance = (e.dance || 0) + dt;
  if (e.phase === 'vise') {
    MV.x = 0; MV.y = 0; MV.agil = 12;
    if (e.pt > MARIO.lock) { e.tx = lerp(e.tx, p.x, Math.min(1, dt * 8)); e.ty = lerp(e.ty, p.y, Math.min(1, dt * 8)); }
    if (e.pt <= 0) { e.phase = 'vole'; e.pt = MARIO.vol; e.sx = e.x; e.sy = e.y; e.ghost = true; if (Math.hypot(e.x - p.x, e.y - p.y) < 800) AU.play('marioEnvol'); }
    return;
  }
  if (e.phase === 'vole') {
    MV.agil = 40; MV.x = (e.tx - e.sx) / MARIO.vol; MV.y = (e.ty - e.sy) / MARIO.vol;
    if (e.pt <= 0) {
      e.phase = 'walk'; e.ghost = false; e.cd = rnd(MARIO.cd[0], MARIO.cd[1]);
      if (G.state === 'play' && (p.x - e.tx) ** 2 + (p.y - e.ty) ** 2 < (MARIO.R + p.r) ** 2) hurtPlayer(1, e.tx, e.ty);
      for (let i = 0; i < 10; i++) { const a = rnd(TAU), s = rnd(60, 170); G.parts.push({ x: e.tx, y: e.ty + 10, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.4, life: 0.5, max: 0.5, size: rnd(2, 5), color: '#c8a070', drag: 3 }); }
      if (Math.hypot(e.x - p.x, e.y - p.y) < 800) AU.play('marioPose');
    }
    return;
  }
  const w = Math.sin(e.dance * 5 + e.id) * 0.55;
  MV.x = (dx / d - dy / d * w) * e.speed * slow; MV.y = (dy / d + dx / d * w) * e.speed * slow;
  if (Math.abs(dx) > 10) e.face = dx > 0 ? 1 : -1;
  e.cd = (e.cd === undefined ? rnd(1, 2.2) : e.cd) - dt;
  if (e.cd <= 0 && d < MARIO.near && !hid && G.state === 'play' && !e.copie) { e.phase = 'vise'; e.pt = MARIO.vise; e.tx = p.x; e.ty = p.y; }
}
function stepChapeau(e, dt, dx, dy, d, slow, hid) {   // il garde ses distances ; abracadabra : trois foulards en sortent
  if (e.phase === 'abra') {
    MV.x = 0; MV.y = 0; MV.agil = 10;
    if (e.pt <= 0) {
      e.phase = 'walk'; e.cd = rnd(CHAP.cd[0], CHAP.cd[1]);
      const n = Math.max(0, Math.min(CHAP.n, CHAP.maxF - countType('foulard')));
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.7, f = spawnEnemy('foulard', e.x + Math.cos(a) * 24, e.y - 24 + Math.sin(a) * 24);
        f.vx = Math.cos(a) * 280; f.vy = Math.sin(a) * 280;
      }
      if (n > 0) { G.scFoulards = (G.scFoulards || 0) + n; addText(e.x, e.y - 54, 'Abracadabra !', SC_INK, 22); if (Math.hypot(e.x - G.p.x, e.y - G.p.y) < 900) AU.play('chapeauAbra'); }
    }
    return;
  }
  const side = e.id % 2 ? 1 : -1, pull = (d - CHAP.keep) / 120, ux = dx / d, uy = dy / d;
  MV.x = (ux * clamp(pull, -1, 1) - uy * side * 0.5) * e.speed * slow; MV.y = (uy * clamp(pull, -1, 1) + ux * side * 0.5) * e.speed * slow;
  e.cd = (e.cd === undefined ? rnd(1.5, 3) : e.cd) - dt;
  if (e.cd <= 0 && d < 760 && !hid && G.state === 'play' && !e.copie && countType('foulard') < CHAP.maxF) { e.phase = 'abra'; e.pt = CHAP.abra; if (d < 900) AU.play('chapeauBaguette'); }
}
function stepFoulard(e, dt, dx, dy, d, slow) {   // il volette en zigzag vers la goutte
  e.flut = (e.flut || 0) + dt;
  const w = Math.sin(e.flut * 7 + e.id * 1.7) * 0.8;
  MV.x = (dx / d - dy / d * w) * e.speed * slow; MV.y = (dy / d + dx / d * w) * e.speed * slow;
  e.fa = Math.atan2(MV.y, MV.x);
}
function stepTambour(e, dt, dx, dy, d, slow, hid) {   // il s'approche, lève ses baguettes… BOUM !
  e.roll = (e.roll || 0) + dt;
  if (e.phase === 'arme') {
    MV.x = 0; MV.y = 0; MV.agil = 10;
    if (e.pt <= 0) {
      e.phase = 'boum'; e.pt = 0.35; const p = G.p;
      if (G.state === 'play' && (p.x - e.x) ** 2 + (p.y - e.y) ** 2 < (TAMB.R + p.r) ** 2) hurtPlayer(1, e.x, e.y);
      G.boums.push({ x: e.x, y: e.y, t: 0 });
      if (Math.hypot(e.x - p.x, e.y - p.y) < 900) { AU.play('tambourBoum'); G.cam.shake = Math.max(G.cam.shake, 4); }
    }
    return;
  }
  if (e.phase === 'boum') { MV.x = 0; MV.y = 0; if (e.pt <= 0) { e.phase = 'walk'; e.cd = rnd(TAMB.cd[0], TAMB.cd[1]); } return; }
  e.cd = (e.cd === undefined ? rnd(1, 2) : e.cd) - dt;
  if (e.cd <= 0 && d < TAMB.near && !hid && G.state === 'play' && !e.copie) { e.phase = 'arme'; e.pt = TAMB.arme; AU.play('tambourArme'); }
}
function scDeath(e) {
  const col = e.type === 'marionnette' ? '#e8603a' : e.type === 'chapeau' ? '#2e2e33' : e.type === 'foulard' ? foulardCol(e) : '#c8424a';
  for (let i = 0; i < 10; i++) { const a = rnd(TAU), s = rnd(60, 200); G.parts.push({ x: e.x, y: e.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, life: 0.7, max: 0.7, size: rnd(2, 5), color: i % 3 ? col : C.gold, drag: 3 }); }
  if (e.type === 'marionnette') addText(e.x, e.y - 24, 'mes fils sont tout emmêlés !', SC_INK, 20);
  else if (e.type === 'chapeau') addText(e.x, e.y - 24, 'le tour est raté…', SC_INK, 20);
  else if (e.type === 'tambour') addText(e.x, e.y - 24, 'ploum…', SC_INK, 20);
}
const FOULARD_COLS = ['#e84a6a', '#f6a83a', '#f6d84a', '#5ac06a', '#4a9ae8', '#9a6ad8'];
const foulardCol = e => FOULARD_COLS[e.id % FOULARD_COLS.length];

/* ----- le Dragon de carton ----- */
const DRAG = { side: 420, gratte: 0.95, lock: 0.35, chargeLen: 1150, chargeSpeed: 950, halfW: 80, fan: 7, spread: 0.85, volleys: 3, volleyEvery: 0.42,
  fanSpeed: 240, noir: 3.4, sneak: 150, confetti: 16, confSpeed: 230, seg: 4, segGap: 80, trailMax: 90 };
function dragonTrail(e) {   // le chemin de la tête : le corps (quatre copains sous le costume) le suit
  if (!e.trail) e.trail = [];
  const q = e.trail[0];
  if (!q || (q.x - e.x) ** 2 + (q.y - e.y) ** 2 > 64) { e.trail.unshift({ x: e.x, y: e.y }); if (e.trail.length > DRAG.trailMax) e.trail.pop(); }
}
function dragonSegs(e) {
  const out = [], tr = e.trail || [];
  let px = e.x, py = e.y, need = DRAG.segGap, i = 0, lx = -(e.face || 1), ly = 0;
  while (out.length < DRAG.seg && i < tr.length) {
    const q = tr[i], sx = q.x - px, sy = q.y - py, l = Math.hypot(sx, sy);
    if (l >= need && l > 0.01) { const k = need / l; px += sx * k; py += sy * k; out.push({ x: px, y: py }); lx = sx / l; ly = sy / l; need = DRAG.segGap; }
    else { need -= l; px = q.x; py = q.y; if (l > 0.01) { lx = sx / l; ly = sy / l; } i++; }
  }
  while (out.length < DRAG.seg) { px += lx * need; py += ly * need; need = DRAG.segGap; out.push({ x: px, y: py }); }
  return out;
}
function stepDragon(e, dt, dx, dy, d, slow) {
  const enraged = e.hp < e.maxHp / 2, p = G.p;
  e.blink = Math.max(0, (e.blink || 0) - dt); e.walkT = (e.walkT || 0) + dt;
  dragonTrail(e);
  if (Math.abs(dx) > 30 && e.phase !== 'charge') e.face = dx > 0 ? 1 : -1;
  if (e.phase === 'gratte') {   // il gratte le plancher : le couloir rouge montre où il va foncer
    e.pt -= dt; MV.x = 0; MV.y = 0; MV.agil = 12;
    if (e.pt > DRAG.lock) e.aim = Math.atan2(dy, dx);
    if (e.pt <= 0) { e.phase = 'charge'; e.pt = DRAG.chargeLen / DRAG.chargeSpeed; e.cx0 = e.x; e.cy0 = e.y; AU.play('dragonCharge'); addText(e.x, e.y - 120, 'Grrraou !', C.red, 32); }
    return;
  }
  if (e.phase === 'charge') {   // il fonce tout droit à travers la scène
    e.pt -= dt; MV.agil = 30; MV.x = Math.cos(e.aim) * DRAG.chargeSpeed; MV.y = Math.sin(e.aim) * DRAG.chargeSpeed;
    e.face = Math.cos(e.aim) >= 0 ? 1 : -1;
    const out = e.x < 140 || e.x > WORLD.w - 140 || e.y < 140 || e.y > WORLD.h - 140;
    if (e.pt <= 0 || (out && e.pt < DRAG.chargeLen / DRAG.chargeSpeed - 0.2)) {
      e.charges = (e.charges || 1) - 1; G.cam.shake = Math.max(G.cam.shake, 6);
      if (e.charges > 0) { e.phase = 'gratte'; e.pt = DRAG.gratte * 0.75; AU.play('dragonGratte'); }
      else { e.phase = 'walk'; e.atk = enraged ? 2.2 : 3; }
    }
    return;
  }
  if (e.phase === 'noir') {   // dans le noir, il s'approche à pas de loup : seuls ses yeux brillent
    MV.agil = 4; MV.x = dx / d * DRAG.sneak; MV.y = dy / d * DRAG.sneak;
    if (!G.sceneNoir || G.sceneNoir.t >= G.sceneNoir.dur) {   // « Lumière ! » : une gerbe de confettis
      e.phase = 'walk'; e.atk = enraged ? 2 : 2.6; e.blink = 0.4;
      for (let i = 0; i < DRAG.confetti; i++) { const a = i / DRAG.confetti * TAU + e.atkN * 0.3; G.ebul.push({ x: e.x + Math.cos(a) * 60, y: e.y + Math.sin(a) * 50, vx: Math.cos(a) * DRAG.confSpeed, vy: Math.sin(a) * DRAG.confSpeed, life: 2.8, confetti: true, c: i % 5 }); }
      AU.play('noirOn'); addText(e.x, e.y - 130, 'Lumière !', C.gold, 34);
    }
    return;
  }
  // il tourne autour de la goutte, à distance, en se dandinant
  const ax = clamp(p.x + (e.x >= p.x ? 1 : -1) * DRAG.side, 200, WORLD.w - 200), ay = clamp(p.y + Math.sin(e.walkT * 0.7) * 180, 200, WORLD.h - 200);
  const adx = ax - e.x, ady = ay - e.y, ad = Math.hypot(adx, ady) || 1, sp = e.speed * slow * Math.min(4, ad / 100);
  MV.agil = e.agil; MV.x = adx / ad * sp; MV.y = ady / ad * sp;
  if (d < 220) { MV.x -= dx / d * e.speed; MV.y -= dy / d * e.speed; }
  if (e.volley > 0) {   // trois éventails de flammes en papier crépon
    e.volT -= dt; e.blink = 0.15;
    if (e.volT <= 0) {
      e.volley--; e.volT = DRAG.volleyEvery;
      const n = DRAG.fan + (enraged ? 2 : 0), a0 = Math.atan2(dy, dx), mx = e.x + (e.face || 1) * 90, my = e.y + 10;
      for (let i = 0; i < n; i++) { const a = a0 + (i / (n - 1) - 0.5) * DRAG.spread * 2 + (e.volley % 2) * 0.08; G.ebul.push({ x: mx, y: my, vx: Math.cos(a) * DRAG.fanSpeed, vy: Math.sin(a) * DRAG.fanSpeed, life: 3.2, crepon: true, c: i % 3, ph: i }); }
      AU.play('dragonFlamme');
    }
  }
  e.atk -= dt; if (e.atk > 0) return;
  e.atkN++;
  const m = e.atkN % 3;
  if (m === 1) {   // il gratte le plancher, puis charge (deux fois en colère)
    e.phase = 'gratte'; e.pt = DRAG.gratte; e.charges = enraged ? 2 : 1; e.aim = Math.atan2(dy, dx); AU.play('dragonGratte');
    addText(e.x, e.y - 120, 'Il gratte le plancher…', SC_INK, 26);
    if (!G.chargeSeen) { G.chargeSeen = true; caption('Le Dragon va foncer tout droit : sors du couloir rouge !', 3, 'pink'); }
  } else if (m === 2) {   // les flammes en papier ; en colère, il appelle deux marionnettes
    e.volley = DRAG.volleys; e.volT = 0.1; e.atk = enraged ? 2.4 : 3;
    addText(e.x, e.y - 120, 'Grrr… en papier !', SC_INK, 28);
    if (enraged && countType('marionnette') < 8) {
      for (let i = 0; i < 2; i++) { const an = i * Math.PI + e.atkN; spawnEnemy('marionnette', clamp(e.x + Math.cos(an) * 170, 80, WORLD.w - 80), clamp(e.y + Math.sin(an) * 170, 80, WORLD.h - 80)); }
      G.scAppels = (G.scAppels || 0) + 1;
    }
  } else {   // « Noir ! » : il éteint toutes les lumières de la scène
    e.phase = 'noir'; G.sceneNoir = { t: 0, dur: DRAG.noir }; e.atk = 99; AU.play('noirOff');
    addText(e.x, e.y - 120, 'Noir !', C.graphite, 34);
    if (!G.noirSeen) { G.noirSeen = true; caption('Noir sur la scène ! Guette les yeux du Dragon… et écarte-toi avant la lumière.', 3.6, 'pink'); }
  }
}
function stepSceneFx(dt) {
  if (!G.boums) return;
  for (const b of G.boums) b.t += dt;
  if (G.boums.length) G.boums = G.boums.filter(b => b.t < 0.45);
  const N = G.sceneNoir;
  if (N) {
    N.t += dt;
    if (!G.boss && N.t < N.dur) N.t = N.dur;   // le Dragon biffé rallume tout de suite
    if (N.t > N.dur + 0.5) G.sceneNoir = null;
  }
  for (const b of G.ebul) if (b.crepon) { b.ph = (b.ph || 0) + dt * 14; }   // les flammes ondulent
}
function sceneDanger(x, y) {
  let s = 0;
  for (const e of G.enemies) {
    if (e.type === 'marionnette' && (e.phase === 'vise' || e.phase === 'vole')) {
      const dd = Math.hypot(x - e.tx, y - e.ty); if (dd < MARIO.R + 70) s += 1600 / Math.max(10, dd - MARIO.R + 80);
    } else if (e.type === 'tambour' && e.phase === 'arme') {
      const dd = Math.hypot(x - e.x, y - e.y); if (dd < TAMB.R + 60) s += 1000 / Math.max(10, dd - TAMB.R + 70);
    } else if (e.type === 'dragon' && (e.phase === 'gratte' || e.phase === 'charge')) {
      const ox = e.phase === 'charge' ? e.cx0 : e.x, oy = e.phase === 'charge' ? e.cy0 : e.y, ux = Math.cos(e.aim), uy = Math.sin(e.aim);
      const rx = x - ox, ry = y - oy, along = rx * ux + ry * uy, cr = Math.abs(rx * uy - ry * ux);
      if (along > -60 && along < DRAG.chargeLen + 100 && cr < DRAG.halfW + 120) s += 3000 / Math.max(10, cr - DRAG.halfW + 30);
    }
  }
  return s;
}

/* ----- dessin ----- */
function drawMarionnette(e, fl) {   // une marionnette en bois : bonnet à pompon, tunique à losanges, bras et jambes qui ballottent
  const k = e.phase === 'vole' ? 1 - Math.max(0, e.pt) / MARIO.vol : 0, h = Math.sin(k * Math.PI) * MARIO.hop, sw = Math.sin((e.dance || 0) * 6 + (e.id || 0));
  ctx.fillStyle = 'rgba(46,46,51,0.15)'; ctx.beginPath(); ctx.ellipse(0, 26, 18 - h * 0.06, 6, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.translate(0, -h); ctx.scale(e.face || 1, 1); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const cy = -96 + Math.sin((e.dance || 0) * 3) * 4;   // la croix de bois qui tient les fils
  ctx.strokeStyle = 'rgba(46,46,51,0.5)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(-22, cy); ctx.lineTo(-14 + sw * 3, -4); ctx.moveTo(22, cy); ctx.lineTo(14 - sw * 3, -4); ctx.moveTo(0, cy); ctx.lineTo(0, -30); ctx.stroke();
  ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-26, cy); ctx.lineTo(26, cy); ctx.moveTo(0, cy - 10); ctx.lineTo(0, cy + 8); ctx.stroke();
  ctx.strokeStyle = '#a8784a'; ctx.lineWidth = 4;   // les jambes et les bras
  ctx.beginPath(); ctx.moveTo(-5, 10); ctx.lineTo(-8 - sw * 5, 24); ctx.moveTo(5, 10); ctx.lineTo(8 + sw * 5, 24); ctx.moveTo(-10, -4); ctx.lineTo(-18 + sw * 4, 6); ctx.moveTo(10, -4); ctx.lineTo(18 - sw * 4, 6); ctx.stroke();
  ctx.fillStyle = fl ? '#ffd0c0' : '#e8603a'; ctx.strokeStyle = '#8a3a1a'; ctx.lineWidth = 2;   // la tunique
  ctx.beginPath(); ctx.moveTo(-11, -8); ctx.lineTo(11, -8); ctx.lineTo(13, 12); ctx.lineTo(-13, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f6d24a'; ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(5, 2); ctx.lineTo(0, 10); ctx.lineTo(-5, 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f4d8b8'; ctx.strokeStyle = '#8a6a3a'; ctx.beginPath(); ctx.arc(0, -18, 10, 0, TAU); ctx.fill(); ctx.stroke();   // la tête
  ctx.fillStyle = '#f2a0a8'; ctx.beginPath(); ctx.arc(-5, -15, 2.5, 0, TAU); ctx.arc(6, -15, 2.5, 0, TAU); ctx.fill();
  ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(-3, -20, 1.6, 0, TAU); ctx.arc(4, -20, 1.6, 0, TAU); ctx.fill();
  ctx.strokeStyle = C.graphite; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(1, -16, 3.5, 0.2, Math.PI - 0.2); ctx.stroke();
  ctx.fillStyle = '#3a7ad0'; ctx.beginPath(); ctx.moveTo(-10, -24); ctx.lineTo(10, -24); ctx.lineTo(4, -40); ctx.closePath(); ctx.fill();   // le bonnet
  ctx.fillStyle = '#fffdf4'; ctx.beginPath(); ctx.arc(4, -41, 3.5, 0, TAU); ctx.fill();
  ctx.restore();
}
function drawChapeau(e, fl) {   // un chapeau haut-de-forme, son ruban rouge, deux yeux sur le ruban, et une baguette qui dépasse
  const abra = e.phase === 'abra', tilt = abra ? Math.sin(G.time * 18) * 0.15 : Math.sin(G.time * 2 + (e.id || 0)) * 0.05;
  ctx.fillStyle = 'rgba(46,46,51,0.15)'; ctx.beginPath(); ctx.ellipse(0, 16, 26, 7, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.rotate(tilt); ctx.lineJoin = 'round';
  ctx.fillStyle = fl ? '#7a7a82' : '#2e2e33'; ctx.strokeStyle = '#111114'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, 10, 26, 7, 0, 0, TAU); ctx.fill(); ctx.stroke();   // le bord
  ctx.beginPath(); ctx.moveTo(-15, 9); ctx.lineTo(-13, -28); ctx.lineTo(13, -28); ctx.lineTo(15, 9); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -28, 13, 4, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#c8424a'; ctx.fillRect(-15, -2, 30, 8);   // le ruban
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(-6, 2, 3.5, 0, TAU); ctx.arc(6, 2, 3.5, 0, TAU); ctx.fill();
  ctx.fillStyle = C.graphite; const lk = Math.atan2(G.p.y - (e.y || 0), G.p.x - (e.x || 0)); ctx.beginPath(); ctx.arc(-6 + Math.cos(lk) * 1.5, 2 + Math.sin(lk) * 1.5, 1.8, 0, TAU); ctx.arc(6 + Math.cos(lk) * 1.5, 2 + Math.sin(lk) * 1.5, 1.8, 0, TAU); ctx.fill();
  ctx.save(); ctx.translate(14, -24); ctx.rotate(abra ? -0.8 + Math.sin(G.time * 16) * 0.5 : -0.4);   // la baguette magique
  ctx.fillStyle = '#2e2e33'; ctx.fillRect(0, -3, 28, 6); ctx.fillStyle = '#ffffff'; ctx.fillRect(22, -3, 6, 6); ctx.restore();
  ctx.restore();
  if (abra) {   // des étoiles qui tournent autour
    for (let i = 0; i < 4; i++) { const a = G.time * 6 + i * TAU / 4; txt('✦', Math.cos(a) * 34, -10 + Math.sin(a) * 18, 16, { color: C.gold, alpha: 0.9 }); }
  }
}
function drawFoulard(e, fl) {   // un petit foulard de soie, plié en triangle, noué au bout, qui ondule
  const a = e.fa || 0, col = fl ? '#ffd0d0' : foulardCol(e), wv = Math.sin(G.time * 16 + (e.id || 0)) * 4;
  ctx.save(); ctx.rotate(a); ctx.lineJoin = 'round';
  ctx.fillStyle = col; ctx.strokeStyle = 'rgba(46,46,51,0.5)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(10, 0); ctx.quadraticCurveTo(-4, -10 + wv, -16, -12 - wv); ctx.quadraticCurveTo(-10, 0, -16, 12 + wv); ctx.quadraticCurveTo(-4, 10 - wv, 10, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.arc(10, 0, 3, 0, TAU); ctx.fill();   // le nœud
  ctx.restore();
  ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(-2, -2, 1.5, 0, TAU); ctx.arc(3, -2, 1.5, 0, TAU); ctx.fill();
}
function drawTambour(e, fl) {   // un tambour de fanfare : la caisse rouge, ses cordes en zigzag, et deux baguettes
  const arme = e.phase === 'arme', k = arme ? 1 - Math.max(0, e.pt) / TAMB.arme : 0, boum = e.phase === 'boum';
  ctx.fillStyle = 'rgba(46,46,51,0.15)'; ctx.beginPath(); ctx.ellipse(0, 24, 26, 7, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.lineJoin = 'round'; if (boum) ctx.scale(1.12, 0.9);
  ctx.fillStyle = fl ? '#ffd0d0' : '#c8424a'; ctx.strokeStyle = '#7a1a22'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-22, -10); ctx.lineTo(-22, 16); ctx.ellipse(0, 16, 22, 7, 0, Math.PI, 0, true); ctx.lineTo(22, -10); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#fffdf4'; ctx.lineWidth = 2; ctx.beginPath();   // les cordes en zigzag
  for (let i = 0; i < 5; i++) { const x = -18 + i * 9; ctx.moveTo(x, -6); ctx.lineTo(x + 4.5, 14); ctx.lineTo(x + 9, -6); }
  ctx.stroke();
  ctx.strokeStyle = C.gold; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 16, 22, 7, 0, 0, Math.PI); ctx.stroke();
  ctx.fillStyle = '#f4f0e4'; ctx.strokeStyle = C.gold; ctx.beginPath(); ctx.ellipse(0, -10, 22, 7, 0, 0, TAU); ctx.fill(); ctx.stroke();   // la peau
  ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(-6, 2, 2, 0, TAU); ctx.arc(6, 2, 2, 0, TAU); ctx.fill();
  const lift = arme ? -0.4 - k * 1.1 : boum ? 0.5 : -0.2 + Math.sin(G.time * 8 + (e.id || 0)) * 0.15;   // les baguettes
  ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * 10, -14); ctx.rotate(s * lift); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s * 4, -26); ctx.stroke(); ctx.fillStyle = '#f4f0e4'; ctx.beginPath(); ctx.arc(s * 4, -27, 3.5, 0, TAU); ctx.fill(); ctx.restore(); }
  ctx.restore();
}
function drawScEnemy(e, fr, fl) {
  if (e.type === 'marionnette') drawMarionnette(e, fl);
  else if (e.type === 'chapeau') drawChapeau(e, fl);
  else if (e.type === 'foulard') drawFoulard(e, fl);
  else drawTambour(e, fl);
}
function drawDragonSeg(x, y, i, n, f, fl, walk, enraged) {   // un morceau du corps : une boîte en carton peinte en vert, des écailles, et deux paires de baskets dessous
  const s = 1 - i * 0.07, w = 96 * s, h = 64 * s;
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(46,46,51,0.15)'; ctx.beginPath(); ctx.ellipse(0, h * 0.6, w * 0.55, 12, 0, 0, TAU); ctx.fill();
  for (const sx of [-0.28, 0.28]) {   // les baskets des copains sous le costume
    const st = Math.sin(walk * 9 + i * 1.5 + sx * 6) * 6;
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#3a5aa8'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(w * sx + st * f, h * 0.55, 10 * s, 6 * s, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(w * sx - st * f + 12 * f, h * 0.55 + 4, 10 * s, 6 * s, 0, 0, TAU); ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = fl ? '#d8f0c8' : enraged ? '#4f9a4a' : '#5fae5a'; ctx.strokeStyle = '#2a5a26'; ctx.lineWidth = 3.5; ctx.lineJoin = 'round';
  ctx.beginPath(); roundRect(-w / 2, -h / 2, w, h, 12 * s); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(42,90,38,0.6)'; ctx.lineWidth = 2; ctx.beginPath();   // les écailles peintes
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { const ex = -w / 3 + c * w / 3 + (r % 2) * w / 6 - w / 12, ey = -h / 6 + r * h / 3; ctx.moveTo(ex - 9 * s, ey); ctx.quadraticCurveTo(ex, ey + 10 * s, ex + 9 * s, ey); }
  ctx.stroke();
  ctx.fillStyle = i % 2 ? '#f6c83a' : '#f0803a'; ctx.strokeStyle = '#a8622a'; ctx.lineWidth = 2;   // les piques du dos, en carton
  ctx.beginPath(); for (let c = 0; c < 3; c++) { const px = -w / 3 + c * w / 3; ctx.moveTo(px - 12 * s, -h / 2); ctx.lineTo(px, -h / 2 - 20 * s); ctx.lineTo(px + 12 * s, -h / 2); } ctx.fill(); ctx.stroke();
  if (i === n - 1) {   // la queue : des rubans de papier crépon
    ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let r = 0; r < 3; r++) { ctx.strokeStyle = ['#e84a3a', '#f6a83a', '#f6d84a'][r]; ctx.beginPath(); ctx.moveTo(-f * w / 2, -6 + r * 8); for (let t = 1; t <= 4; t++) ctx.lineTo(-f * (w / 2 + t * 14), -6 + r * 8 + Math.sin(walk * 10 + t + r) * 6); ctx.stroke(); }
  }
  ctx.restore();
}
function drawDragon(e, fr, fl) {   // le Dragon de carton : une grosse tête en boîte, des yeux qui roulent, une crinière en crépon, et quatre copains dessous
  const enraged = e.hp < e.maxHp / 2, f = e.face || 1, walk = e.walkT || G.time;
  const segs = e.trail ? dragonSegs(e) : [1, 2, 3, 4].map(k => ({ x: (e.x || 0) - f * k * DRAG.segGap * 0.55, y: (e.y || 0) }));
  ctx.save(); ctx.strokeStyle = fl ? '#c8e8b8' : '#3f8a3c'; ctx.lineWidth = 46; ctx.lineCap = 'round'; ctx.lineJoin = 'round';   // le tissu du costume, qui relie les boîtes
  ctx.beginPath(); ctx.moveTo(0, 0); for (const g of segs) ctx.lineTo(g.x - (e.x || 0), g.y - (e.y || 0)); ctx.stroke(); ctx.restore();
  for (let i = segs.length - 1; i >= 0; i--) drawDragonSeg(segs[i].x - (e.x || 0), segs[i].y - (e.y || 0), i, segs.length, f, fl, walk, enraged);
  ctx.fillStyle = 'rgba(46,46,51,0.18)'; ctx.beginPath(); ctx.ellipse(0, 62, 90, 16, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.scale(f, 1); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const bob = Math.sin(walk * 6) * 3; ctx.translate(0, bob);
  ctx.lineWidth = 7;   // la crinière en papier crépon
  for (let i = 0; i < 9; i++) { const a = Math.PI * 0.55 + i * 0.2, l = 70 + Math.sin(G.time * 8 + i) * 8; ctx.strokeStyle = ['#e84a3a', '#f6a83a', '#f6d84a'][i % 3]; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 40 - 20, Math.sin(a) * 40 - 10); ctx.lineTo(Math.cos(a) * l - 30, Math.sin(a) * l - 10); ctx.stroke(); }
  ctx.fillStyle = fl ? '#e0f4d8' : enraged ? '#4f9a4a' : '#5fae5a'; ctx.strokeStyle = '#2a5a26'; ctx.lineWidth = 5;
  ctx.beginPath(); roundRect(-70, -62, 120, 104, 14); ctx.fill(); ctx.stroke();   // la tête
  ctx.beginPath(); roundRect(30, -30, 64, 66, 12); ctx.fill(); ctx.stroke();   // le museau
  ctx.fillStyle = '#2a5a26'; ctx.beginPath(); ctx.ellipse(78, -12, 6, 8, 0, 0, TAU); ctx.ellipse(62, -12, 6, 8, 0, 0, TAU); ctx.fill();   // les naseaux
  if (e.volley > 0) {   // la gueule ouverte et la langue en crépon
    ctx.fillStyle = '#7a1a22'; ctx.beginPath(); roundRect(36, 14, 58, 30, 8); ctx.fill();
    ctx.fillStyle = '#e84a3a'; ctx.beginPath(); ctx.moveTo(60, 30); ctx.quadraticCurveTo(110, 40 + Math.sin(G.time * 20) * 8, 130, 24); ctx.quadraticCurveTo(100, 30, 60, 30); ctx.fill();
  }
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); for (let i = 0; i < 4; i++) { const tx = 40 + i * 14; ctx.moveTo(tx, 12); ctx.lineTo(tx + 7, 24); ctx.lineTo(tx + 14, 12); } ctx.fill();   // les dents en carton
  ctx.fillStyle = '#f6d24a'; ctx.strokeStyle = '#a8862a'; ctx.lineWidth = 3;   // les cornes (une pliée en colère)
  ctx.beginPath(); ctx.moveTo(-40, -60); ctx.lineTo(-30, -104); ctx.lineTo(-18, -60); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -60); if (enraged) { ctx.lineTo(14, -84); ctx.lineTo(34, -80); } else ctx.lineTo(12, -104); ctx.lineTo(22, -60); ctx.closePath(); ctx.fill(); ctx.stroke();
  if (enraged) { ctx.fillStyle = 'rgba(236,226,180,0.85)'; ctx.save(); ctx.translate(-34, 10); ctx.rotate(-0.5); ctx.fillRect(-22, -8, 44, 16); ctx.restore(); }   // un morceau de scotch
  const lk = Math.atan2(G.p.y - (e.y || 0), (G.p.x - (e.x || 0)) * f), open = e.blink > 0 ? 0.3 : 1;   // les yeux qui roulent (des yeux mobiles collés)
  for (const ex of [-28, 8]) {
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#2a5a26'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(ex, -24, 17, 18 * open, 0, 0, TAU); ctx.fill(); ctx.stroke();
    if (open > 0.5) { ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(ex + Math.cos(lk + Math.sin(G.time * 3) * 0.4) * 7, -24 + Math.sin(lk) * 8, 7, 0, TAU); ctx.fill(); }
  }
  if (enraged) { ctx.strokeStyle = '#2a5a26'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-44, -50); ctx.lineTo(-16, -42); ctx.moveTo(24, -50); ctx.lineTo(-2, -42); ctx.stroke(); }
  ctx.restore();
}
function drawScUnder() {   // sous les ratures : là où la marionnette retombe, le rond du tambour, le couloir du Dragon
  if (!G.boums) return;
  for (const e of G.enemies) {
    if (e.dead) continue;
    if (e.type === 'marionnette' && (e.phase === 'vise' || e.phase === 'vole')) {
      const k = e.phase === 'vise' ? 1 - Math.max(0, e.pt) / MARIO.vise : 1;
      ctx.save(); ctx.fillStyle = C.red; ctx.strokeStyle = C.red; ctx.globalAlpha = 0.1 + 0.12 * k; ctx.beginPath(); ctx.arc(e.tx, e.ty, MARIO.R, 0, TAU); ctx.fill();
      ctx.globalAlpha = 0.45 + 0.3 * Math.sin(G.time * 22); ctx.setLineDash([10, 8]); ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
    } else if (e.type === 'tambour' && e.phase === 'arme') {
      const k = 1 - Math.max(0, e.pt) / TAMB.arme;
      ctx.save(); ctx.fillStyle = C.red; ctx.strokeStyle = C.red; ctx.globalAlpha = 0.08 + 0.14 * k; ctx.beginPath(); ctx.arc(e.x, e.y, TAMB.R, 0, TAU); ctx.fill();
      ctx.globalAlpha = 0.4 + 0.3 * Math.sin(G.time * 22); ctx.setLineDash([12, 10]); ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
    } else if (e.type === 'dragon' && e.phase === 'gratte') {
      const ux = Math.cos(e.aim), uy = Math.sin(e.aim), L = DRAG.chargeLen, hw = DRAG.halfW;
      ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(Math.atan2(uy, ux));
      ctx.fillStyle = C.red; ctx.globalAlpha = 0.12 + 0.1 * Math.sin(G.time * 18); ctx.fillRect(0, -hw, L, hw * 2);
      ctx.globalAlpha = 0.55; ctx.strokeStyle = C.red; ctx.lineWidth = 4; ctx.setLineDash([16, 12]); ctx.lineDashOffset = -G.time * 60;
      ctx.beginPath(); ctx.moveTo(0, -hw); ctx.lineTo(L, -hw); ctx.moveTo(0, hw); ctx.lineTo(L, hw); ctx.stroke(); ctx.setLineDash([]);
      ctx.lineWidth = 6; ctx.beginPath(); for (let x = 140; x < L; x += 220) { ctx.moveTo(x, -26); ctx.lineTo(x + 30, 0); ctx.lineTo(x, 26); } ctx.stroke();   // des flèches
      ctx.restore();
    }
  }
}
function drawScFx() {   // les flammes en crépon, les confettis, et l'onde du BOUM
  if (!G.boums) return;
  for (const b of G.ebul) {
    if (b.crepon) {
      const a = Math.atan2(b.vy, b.vx), col = ['#e84a3a', '#f6a83a', '#f6d84a'][b.c || 0];
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(a); ctx.strokeStyle = col; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(8, 0); for (let i = 1; i <= 4; i++) ctx.lineTo(8 - i * 7, Math.sin((b.ph || 0) + i * 1.3) * 5); ctx.stroke();
      ctx.restore();
    } else if (b.confetti) {
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.life * 9 + (b.c || 0)); ctx.fillStyle = ['#e84a6a', '#f6d84a', '#5ac06a', '#4a9ae8', '#f6a83a'][b.c || 0];
      ctx.fillRect(-6, -4, 12, 8); ctx.restore();
    }
  }
  for (const w of G.boums) {
    const k = w.t / 0.45, r = 30 + (TAMB.R - 30) * ease(k);
    ctx.save(); ctx.globalAlpha = 0.7 * (1 - k); ctx.strokeStyle = '#c8424a'; ctx.lineWidth = 10 * (1 - k) + 2; ctx.beginPath(); ctx.arc(w.x, w.y, r, 0, TAU); ctx.stroke(); ctx.restore();
    if (k < 0.5) txt('BOUM !', w.x, w.y - 60 - k * 40, 30, { color: C.red, alpha: 1 - k * 2 });
  }
}
// « Noir ! » : l'écran s'éteint, sauf autour de la goutte (et de la lumière du solo) ; par-dessus, des yeux qui brillent
function drawSceneNoir() {
  const N = G.sceneNoir;
  if (!N || !G.p || G.state === 'title' || !enScene()) return;
  const k = N.t < 0.25 ? N.t / 0.25 : N.t > N.dur ? Math.max(0, 1 - (N.t - N.dur) / 0.5) : 1;
  if (k <= 0) return;
  if (nightCv.width !== cv.width || nightCv.height !== cv.height) { nightCv.width = cv.width; nightCv.height = cv.height; }
  nctx.setTransform(1, 0, 0, 1, 0, 0); nctx.globalCompositeOperation = 'source-over'; nctx.clearRect(0, 0, nightCv.width, nightCv.height);
  nctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  nctx.fillStyle = 'rgba(22,10,26,' + (0.92 * k) + ')'; nctx.fillRect(0, 0, W, H);
  nctx.globalCompositeOperation = 'destination-out';
  const hole = (x, y, r) => {
    const [sx, sy] = toScreen(x, y), R = r * ZOOM;
    if (sx < -R || sy < -R || sx > W + R || sy > H + R) return;
    const g = nctx.createRadialGradient(sx, sy, R * 0.4, sx, sy, R);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    nctx.fillStyle = g; nctx.fillRect(sx - R, sy - R, R * 2, R * 2);
  };
  hole(G.p.x, G.p.y, 230);
  if (G.v) hole(G.v.x, G.v.y, 120);
  if (G.solo && !G.solo.end) hole(G.solo.x, G.solo.y, SOLO.R + 40);
  ctx.drawImage(nightCv, 0, 0, W, H);
  ctx.save(); ctx.globalAlpha = k;   // les yeux dans le noir
  for (const e of G.enemies) {
    if (e.dead) continue;
    const [sx, sy] = toScreen(e.x, e.y), dd = Math.hypot(e.x - G.p.x, e.y - G.p.y);
    if (sx < -40 || sy < -40 || sx > W + 40 || sy > H + 40 || dd < 170) continue;
    const big = e.type === 'dragon', f = e.face || 1, r = (big ? 9 : 3.2) * Math.max(0.6, ZOOM * 1.6), gap = (big ? 36 : 7) * ZOOM;
    const ox = big ? f * -10 * ZOOM : 0, oy = big ? -24 * ZOOM : -4 * ZOOM, bl = Math.sin(G.time * 1.7 + e.id) > 0.96 ? 0.2 : 1;
    ctx.fillStyle = big ? '#ffe27a' : '#fff2b0';
    ctx.beginPath(); ctx.ellipse(sx + ox - gap / 2, sy + oy, r, r * bl, 0, 0, TAU); ctx.ellipse(sx + ox + gap / 2, sy + oy, r, r * bl, 0, 0, TAU); ctx.fill();
  }
  ctx.restore();
  if (N.t < N.dur) txt('Noir !', W / 2, SAFE.t + 150 * U, 40 * U, { color: '#fff2b0', alpha: k * 0.8 });
}

/* ----- les sons et la valse du spectacle ----- */
Object.assign(AU.extra, {
  scKill(k) { if (this.throttle('kill', 45)) { this.tone([587.33, 659.25, 739.99, 880, 987.77][k % 5], 0.14, { type: 'triangle', vol: 0.05 }); this.tone(1174.66, 0.08, { type: 'sine', vol: 0.025, when: 0.05 }); } },
  marioEnvol() { if (this.throttle('marioEnvol', 120)) this.tone(392, 0.4, { type: 'triangle', vol: 0.04, slide: 2 }); },
  marioPose() { if (this.throttle('marioPose', 100)) { this.noise(0.12, { f: 400, q: 0.8, vol: 0.08, type: 'lowpass' }); this.tone(196, 0.1, { type: 'square', vol: 0.03 }); this.tone(262, 0.06, { type: 'square', vol: 0.02, when: 0.08 }); } },
  chapeauBaguette() { if (this.throttle('chapeauBaguette', 150)) for (let i = 0; i < 5; i++) this.tone(1500 + i * 220, 0.08, { type: 'sine', vol: 0.025, when: i * 0.06 }); },
  chapeauAbra() { if (this.throttle('chapeauAbra', 200)) { this.noise(0.25, { f: 2600, q: 0.8, vol: 0.06, sweep: 0.5 }); [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.18, { type: 'triangle', vol: 0.04, when: 0.05 + i * 0.05 })); } },
  tambourArme() { if (this.throttle('tambourArme', 150)) for (let i = 0; i < 6; i++) this.noise(0.04, { f: 1800, q: 1.2, vol: 0.04, when: i * 0.1 }); },
  tambourBoum() { if (this.throttle('tambourBoum', 120)) { this.tone(70, 0.35, { vol: 0.16, slide: 0.6 }); this.noise(0.25, { f: 300, q: 0.7, vol: 0.12, type: 'lowpass' }); } },
  dragonGratte() { for (let i = 0; i < 3; i++) this.noise(0.12, { f: 900, q: 0.6, vol: 0.07, when: i * 0.22, sweep: 0.5 }); },
  dragonCharge() { this.tone(98, 0.6, { type: 'sawtooth', vol: 0.06, slide: 1.4 }); this.noise(0.6, { f: 500, q: 0.6, vol: 0.08, type: 'lowpass' }); },
  dragonFlamme() { if (this.throttle('dragonFlamme', 120)) { this.noise(0.3, { f: 1500, q: 0.5, vol: 0.07, sweep: 0.4 }); this.tone(330, 0.2, { type: 'sawtooth', vol: 0.025, slide: 0.6 }); } },
  noirOff() { this.noise(0.05, { f: 3000, q: 1, vol: 0.1 }); this.tone(220, 0.8, { type: 'sine', vol: 0.06, slide: 0.5, when: 0.05 }); },
  noirOn() { this.noise(0.05, { f: 3000, q: 1, vol: 0.1 }); [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, 0.3, { type: 'triangle', vol: 0.06, when: 0.05 + i * 0.06 })); },
  boss28() { for (let i = 0; i < 3; i++) { this.noise(0.12, { f: 260, q: 0.8, vol: 0.18, type: 'lowpass', when: i * 0.42 }); this.tone(73.42, 0.2, { vol: 0.14, when: i * 0.42 }); } [293.66, 369.99, 440, 587.33].forEach((f, i) => this.tone(f, 0.4, { type: 'square', vol: 0.045, when: 1.4 + i * 0.12 })); this.tone(73.42, 1.4, { vol: 0.14, when: 1.4 }); }
});
// la valse du spectacle (un air original en ré majeur, à trois temps, comme une boîte à musique), une croche par case ; 0 = silence
AU.SCENE = [880, 0, 739.99, 0, 587.33, 0, 659.25, 0, 554.37, 659.25, 880, 0, 987.77, 0, 783.99, 0, 587.33, 0, 739.99, 0, 659.25, 0, 587.33, 0,
  1174.66, 0, 987.77, 0, 739.99, 0, 783.99, 0, 987.77, 0, 1174.66, 0, 1108.73, 0, 987.77, 0, 880, 783.99, 739.99, 0, 659.25, 0, 587.33, 0];
AU.beats[28] = function (when, s, intensity, bossOn) {   // oum-pa-pa : la basse sur le premier temps, deux accords légers, et l'air en clochettes
  const beat = this.BEAT, i = s % 48, bar = Math.floor(i / 6), j = i % 6;
  const root = [146.83, 110, 98, 146.83, 123.47, 98, 110, 146.83][bar], minor = bar === 4;
  if (j === 0) this.tone(root, beat * 1.6, { type: 'triangle', vol: 0.15, when, dest: this.mus, attack: 0.005 });
  if (j === 2 || j === 4) [2, minor ? 2.38 : 2.52, 3].forEach((m, k) => this.tone(root * m, beat * 0.35, { type: 'sine', vol: 0.028, when: when + k * 0.01, dest: this.mus, attack: 0.002 }));
  const n = this.SCENE[i];
  if (n && (s >= 24 || intensity > 0.15)) { this.tone(n, beat * 1.1, { type: 'sine', vol: 0.06, when, dest: this.mus, attack: 0.002 }); this.tone(n * 2, beat * 0.4, { type: 'sine', vol: 0.012, when, dest: this.mus, attack: 0.001 }); }
  if (bossOn && j === 0) this.noise(0.08, { f: 220, q: 1, vol: 0.06, when, type: 'lowpass' });
};
