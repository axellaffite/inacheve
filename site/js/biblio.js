'use strict';
// Chapitre XX (itération 38) : la bibliothèque de l'école. Une page lignée couleur de vieux papier, avec ses étagères
// dessinées au crayon, son coin lecture et son panneau « Chut ! ». Des marque-pages qui glissent entre les pages,
// des livres qui s'envolent en claquant, des moutons de poussière qui éternuent, et le Grand Dictionnaire,
// qui dit « CHUT ! » si fort que ta plume se tait.

const NOTES_BIB = [
  { x: WORLD.w / 2, y: -150, t: '— carnet n° 14 · chapitre XX : la bibliothèque —', r: -0.02 },
  { x: WORLD.w * 0.72, y: -96, t: 'ajouté : les livres à ranger, et l’heure du conte', r: 0.025 },
  { x: WORLD.w + 175, y: WORLD.h * 0.3, t: 'ici, plus tard :', r: 0.06 },
  { x: WORLD.w + 190, y: WORLD.h * 0.3 + 46, t: 'la carte de lecteur ? → et un secrétariat !', r: 0.04 },
  { x: -185, y: WORLD.h * 0.45, t: 'chut,', r: -0.07 },
  { x: -175, y: WORLD.h * 0.45 + 44, t: 'on lit,', r: -0.05 },
  { x: -160, y: WORLD.h * 0.45 + 88, t: '(tout bas)', r: -0.04 },
  { x: WORLD.w * 0.28, y: WORLD.h + 140, t: 'livre à rendre avant mardi', r: 0.03 },
  { x: WORLD.w * 0.7, y: WORLD.h + 150, t: 'on ne corne pas les pages !', r: -0.03 },
  { x: WORLD.w + 165, y: WORLD.h * 0.78, t: 'rayon des contes', r: 0.08 },
  { x: -170, y: WORLD.h * 0.15, t: 'A → Z', r: 0.05 },
  { x: WORLD.w * 0.3, y: -96, t: 'un quatorzième cahier', r: -0.02 }
];
const DICTEES_BIB = ['LIRE', 'PAGE', 'CONTE', 'LIVRE', 'FABLE', 'ROMAN', 'SILENCE', 'HISTOIRE', 'ALPHABET', 'DICTIONNAIRE'];
const BIB_TYPES = new Set(['marquepage', 'livre', 'poussiere']);
Object.assign(ETYPES, {
  marquepage: { r: 12, hp: 6, speed: 62, dmg: 1, xp: 2, agil: 2.6 },
  livre: { r: 20, hp: 14, speed: 50, dmg: 1, xp: 4, agil: 1.8 },
  poussiere: { r: 16, hp: 9, speed: 58, dmg: 1, xp: 3, agil: 1.6 },
  dico: { r: 100, hp: 1800, speed: 40, dmg: 2, xp: 300, agil: 1.2, boss: true }
});
const enBib = () => CH().paper === 'biblio';

CHAPTERS.push({
  num: 'XX', name: 'La bibliothèque', done: 'La bibliothèque : chaque livre à sa place !', paper: 'biblio', notes: NOTES_BIB, dictees: DICTEES_BIB,
  intro: 'Chapitre XX : la bibliothèque. Chut… ici, les livres se réveillent dès qu’on a le dos tourné.', boss: 'dico', bossName: 'Le Grand Dictionnaire',
  bossIntro: 'Le Grand Dictionnaire s’ouvre en grand !', bossBack: 'Le Grand Dictionnaire revient, à la page suivante.', bossSound: 'boss20',
  scale: 78, rateOff: 270, rateCap: 22, waveCap: 'Toute une étagère s’envole !',
  meet: {
    marquepage: 'Nouveau : le marque-page. Il glisse sous la page… et ressort là où tu étais !',
    poussiere: 'Nouveau : le mouton de poussière. Quand il gonfle, éloigne-toi : atchoum !',
    livre: 'Nouveau : le livre volant. Il s’ouvre en grand et claque : ses pages s’envolent vers toi.'
  },
  pick(t, r) {
    if (t > 8 && r < 0.16 && countType('marquepage') < 12) return 'marquepage';
    if (t > 30 && r < 0.24 && countType('poussiere') < 6) return 'poussiere';
    if (t > 70 && r < 0.29 && countType('livre') < 5) return 'livre';
    if (t > 15 && r < 0.5) return 'biffure';
    return 'gribouillis';
  },
  wave(t, i) { return i % 4 === 0 ? 'marquepage' : i % 4 === 2 && t > 60 ? 'livre' : i % 4 === 1 ? 'marquepage' : 'gribouillis'; }
});
VOISIN_SAYS.biblio = ['Chut ! On est à la bibliothèque.', 'Tu me le prêtes après ?', 'Il était une fois… nous deux !', 'Je range par ordre alphabétique.'];

/* ----- la page : papier ligné, étagères au crayon, coin lecture et panneau « Chut ! » ----- */
const ETAGERES_BIB = [{ x: 560, y: 480 }, { x: 1900, y: 400 }, { x: 2560, y: 1120 }, { x: 430, y: 1450 }, { x: 1560, y: 1720 }];
const SPINES_BIB = ['#b8323a', '#3b6fa3', '#4f8a32', '#d89a1c', '#7a4fa0', '#2e2e33', '#c9752e', '#5aa0a8'];
const COIN_BIB = { x: 1150, y: 1100 }, CHUT_BIB = { x: 2250, y: 780 };
function drawBiblio(v) {
  const x0 = Math.max(0, v.x0), x1 = Math.min(WORLD.w, v.x1), y0 = Math.max(0, v.y0), y1 = Math.min(WORLD.h, v.y1);
  if (x1 <= x0 || y1 <= y0) return;
  ctx.fillStyle = 'rgba(240,218,176,0.28)'; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);   // un vieux papier, couleur de livre
  ctx.strokeStyle = 'rgba(150,110,70,0.28)'; ctx.lineWidth = 1.2 / ZOOM; ctx.beginPath();
  for (let y = Math.ceil(y0 / (SQ / 2)) * (SQ / 2); y <= y1; y += SQ / 2) { ctx.moveTo(x0, y); ctx.lineTo(x1, y); }
  ctx.stroke();
  ctx.strokeStyle = C.margin; ctx.globalAlpha = 0.55; ctx.lineWidth = 2.2 / ZOOM;
  ctx.beginPath(); ctx.moveTo(MARGIN_X, y0); ctx.lineTo(MARGIN_X, y1); ctx.stroke(); ctx.globalAlpha = 1;
  if (v.y0 < 330) txt('La bibliothèque de l’école', WORLD.w / 2, 190, 70, { font: FONT_CURSIVE, weight: 400, color: '#8a4a2a', alpha: 0.5 });
  const near = (x, y, m) => x + m > v.x0 && x - m < v.x1 && y + m > v.y0 && y - m < v.y1;
  ETAGERES_BIB.forEach((s, i) => { if (near(s.x, s.y, 240)) drawEtagereDecor(s.x, s.y, i); });
  if (near(COIN_BIB.x, COIN_BIB.y, 300)) drawCoinLecture(COIN_BIB.x, COIN_BIB.y);
  if (near(CHUT_BIB.x, CHUT_BIB.y, 140)) drawPanneauChut(CHUT_BIB.x, CHUT_BIB.y);
}
function drawEtagereDecor(x, y, k) {   // une étagère pleine de livres, dessinée au crayon
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = 0.42; ctx.lineJoin = 'round';
  ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 4; ctx.strokeRect(-160, -120, 320, 240);
  for (let r = 0; r < 3; r++) {
    const by = -120 + (r + 1) * 80;
    ctx.beginPath(); ctx.moveTo(-160, by); ctx.lineTo(160, by); ctx.stroke();
    let bx = -152, i = 0;
    while (bx < 140) {   // les dos des livres, chacun sa couleur et sa hauteur
      const h = (k * 7 + r * 5 + i * 3) % 4, w = 14 + ((k + r * 3 + i * 5) % 4) * 4, tall = 52 + h * 6;
      if (bx + w > 152) break;
      ctx.fillStyle = SPINES_BIB[(k * 3 + r * 5 + i) % SPINES_BIB.length];
      if ((i + r + k) % 7 === 3) { ctx.save(); ctx.translate(bx, by); ctx.rotate(-0.25); ctx.fillRect(0, -tall, w, tall); ctx.restore(); bx += w + 14; }   // un livre penché
      else { ctx.fillRect(bx, by - tall, w, tall); ctx.fillStyle = 'rgba(255,240,200,0.7)'; ctx.fillRect(bx + 2, by - tall + 8, w - 4, 3); bx += w + 2; }
      i++;
    }
  }
  ctx.restore();
  txt(['contes', 'albums', 'documentaires', 'poésie', 'romans'][k % 5], x, y + 150, 26, { color: C.pencil, alpha: 0.55 });
}
function drawCoinLecture(x, y) {   // le tapis rond, deux coussins, et un livre ouvert
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = 0.35;
  for (let i = 0; i < 4; i++) { ctx.strokeStyle = i % 2 ? '#c9752e' : '#5aa0a8'; ctx.lineWidth = 16; ctx.beginPath(); ctx.ellipse(0, 0, 230 - i * 40, 140 - i * 26, 0, 0, TAU); ctx.stroke(); }
  ctx.fillStyle = '#d8453f'; ctx.beginPath(); roundRect(-170, -40, 80, 56, 20); ctx.fill();
  ctx.fillStyle = '#4f8a32'; ctx.beginPath(); roundRect(100, 10, 76, 52, 20); ctx.fill();
  ctx.fillStyle = '#fffdf4'; ctx.strokeStyle = C.pencil; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -20); ctx.quadraticCurveTo(-30, -30, -60, -22); ctx.lineTo(-60, 22); ctx.quadraticCurveTo(-30, 14, 0, 24); ctx.quadraticCurveTo(30, 14, 60, 22); ctx.lineTo(60, -22); ctx.quadraticCurveTo(30, -30, 0, -20); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  txt('coin lecture', x, y + 180, 30, { color: '#8a4a2a', alpha: 0.6 });
}
function drawPanneauChut(x, y) {   // le panneau « Chut ! » de la bibliothèque
  ctx.save(); ctx.translate(x, y); ctx.rotate(0.06); ctx.globalAlpha = 0.5;
  ctx.fillStyle = '#fffdf4'; ctx.strokeStyle = C.red; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 80, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.restore();
  txt('Chut !', x, y - 6, 52, { font: FONT_CURSIVE, weight: 400, color: C.red, alpha: 0.6 });
  txt('on lit', x, y + 40, 22, { color: C.pencil, alpha: 0.55 });
}

/* ----- les ratures de la bibliothèque ----- */
const MARQUE = { walk: [2.2, 3.4], sous: 1.4, under: 175, warn: 0.5, R: 40, out: 0.35 };
const LIVRE_V = { range: 520, warn: 0.7, n: 5, fan: 1.1, speed: 170, life: 4, cd: [3.4, 4.6] };
const ATCHOUM = { range: 230, warn: 0.75, R: 105, cd: [3, 4.2] };
function stepBibEnemy(e, dt, dx, dy, d, slow, hid) {
  MV.agil = e.agil; MV.x = dx / d * e.speed * slow; MV.y = dy / d * e.speed * slow;
  const asleep = e.zzz;   // l'heure du conte : endormie, elle n'attaque plus
  if (!asleep || e.phase === 'sous' || e.phase === 'sort') e.pt -= dt;
  if (e.type === 'marquepage') {   // il glisse sous la page, et ressort là où tu étais
    if (e.phase === 'sous') {
      const p = G.p, tx = p.x + p.vx * 0.3 - e.x, ty = p.y + p.vy * 0.3 - e.y, td = Math.hypot(tx, ty) || 1;
      MV.x = tx / td * MARQUE.under * slow; MV.y = ty / td * MARQUE.under * slow; MV.agil = 6; e.rot = Math.atan2(ty, tx);
      if (e.pt <= 0 || td < 14) { e.phase = 'sort'; e.pt = MARQUE.warn; AU.play('marqueSort', e.id); }
    } else if (e.phase === 'sort') {
      MV.x = 0; MV.y = 0; e.vx = 0; e.vy = 0;
      if (e.pt <= 0) {   // il jaillit de la page
        e.ghost = false; e.phase = 'walk'; e.pt = rnd(MARQUE.walk[0], MARQUE.walk[1]); e.popT = MARQUE.out;
        const p = G.p;
        if ((p.x - e.x) ** 2 + (p.y - e.y) ** 2 < (MARQUE.R + p.r) ** 2) hurtPlayer(e.dmg, e.x, e.y);
        G.rings.push({ x: e.x, y: e.y, t: 0, dur: 0.35, r: MARQUE.R + 24, color: '#e06a6c' });
        for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; G.parts.push({ x: e.x, y: e.y, vx: Math.cos(a) * 160, vy: Math.sin(a) * 160, life: 0.4, max: 0.4, size: 3, color: '#f0dab0', drag: 4 }); }
      }
    } else {
      const w = Math.sin(G.t * 4 + e.id) * 0.6;
      MV.x += -dy / d * e.speed * w; MV.y += dx / d * e.speed * w;
      e.rot = Math.atan2(MV.y, MV.x); e.popT = Math.max(0, (e.popT || 0) - dt);
      if (e.pt <= 0) {
        if (d < 700 && !hid && !e.copie) { e.phase = 'sous'; e.ghost = true; e.pt = MARQUE.sous; AU.play('marqueSous'); }
        else e.pt = 0.6;
      }
    }
  } else if (e.type === 'livre') {   // il vole en battant des couvertures, s'ouvre en grand et claque
    const w = Math.sin(G.t * 2 + e.id) * 0.5;
    MV.x += -dy / d * e.speed * w; MV.y += dx / d * e.speed * w;
    if (e.phase === 'ouvre') {
      MV.x *= 0.1; MV.y *= 0.1;
      if (e.pt <= 0) {
        const a0 = Math.atan2(dy, dx);
        for (let i = 0; i < LIVRE_V.n; i++) { const a = a0 + (i - (LIVRE_V.n - 1) / 2) * LIVRE_V.fan / (LIVRE_V.n - 1); pageVolante(e.x + Math.cos(a) * 24, e.y + Math.sin(a) * 24, a, LIVRE_V.speed); }
        AU.play('clap', e.id); e.phase = 'walk'; e.pt = rnd(LIVRE_V.cd[0], LIVRE_V.cd[1]); e.clapT = 0.25;
      }
    } else if (e.pt <= 0) { if (d < LIVRE_V.range && !hid && !asleep) { e.phase = 'ouvre'; e.pt = LIVRE_V.warn; } else e.pt = 0.4; }
    e.clapT = Math.max(0, (e.clapT || 0) - dt);
  } else {   // le mouton de poussière roule vers toi… et éternue
    const w = Math.sin(G.t * 1.7 + e.id) * 0.7;
    MV.x += -dy / d * e.speed * w; MV.y += dx / d * e.speed * w; e.rot = (e.rot || 0) + dt * 2;
    if (e.phase === 'atchoum') {
      MV.x *= 0.15; MV.y *= 0.15;
      if (e.pt <= 0) { eternue(e); e.phase = 'walk'; e.pt = rnd(ATCHOUM.cd[0], ATCHOUM.cd[1]); }
    } else if (e.pt <= 0) { if (d < ATCHOUM.range && !hid && !asleep) { e.phase = 'atchoum'; e.pt = ATCHOUM.warn; } else e.pt = 0.4; }
  }
}
function pageVolante(x, y, a, sp) { G.ebul.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: LIVRE_V.life, pageV: true, spin: rnd(TAU) }); }
function eternue(e) {   // atchoum ! tout ce qui est près vole un peu plus loin
  const p = G.p, R = ATCHOUM.R;
  if ((p.x - e.x) ** 2 + (p.y - e.y) ** 2 < (R + p.r) ** 2) hurtPlayer(e.dmg, e.x, e.y);
  for (const it of G.items) { const dx = it.x - e.x, dy = it.y - e.y, dd = Math.hypot(dx, dy) || 1; if (dd < R * 1.6) { it.vx += dx / dd * 260; it.vy += dy / dd * 260; } }
  G.rings.push({ x: e.x, y: e.y, t: 0, dur: 0.4, r: R + 20, color: '#a8a29a' });
  for (let i = 0; i < 16; i++) { const a = rnd(TAU), s = rnd(80, 240); G.parts.push({ x: e.x, y: e.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.7, max: 0.7, size: rnd(2, 5), color: i % 2 ? '#b8b2a8' : '#8e8a84', drag: 3 }); }
  addText(e.x, e.y - 30, 'atchoum !', C.pencil, 22);
  AU.play('atchoum', e.id);
}
function bibDeath(e) {
  const col = e.type === 'livre' ? '#fffdf4' : e.type === 'poussiere' ? '#b8b2a8' : '#e06a6c';
  for (let i = 0; i < 10; i++) { const a = rnd(TAU), s = rnd(60, 200); G.parts.push({ x: e.x, y: e.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, life: 0.6, max: 0.6, size: rnd(2, 5), color: col, drag: 3 }); }
  if (e.type === 'livre') addText(e.x, e.y - 26, 'refermé !', '#8a4a2a', 20);
}

/* ----- le Grand Dictionnaire ----- */
const DICO_B = { side: 420, defs: 5, fan: 0.9, defSpeed: 200, chutR: 170, chutWarn: 1.1, chutDur: 3.2, pageSpeed: 180, spinV: 2.4 };
const DICO_MOTS = ['rature', 'pâté', 'gomme', 'encre', 'buvard', 'virgule', 'plume', 'tache', 'biffure', 'dictée', 'marge', 'zéro'];
function stepDico(e, dt, dx, dy, d, slow) {
  const enraged = e.hp < e.maxHp / 2, p = G.p;
  const ax = p.x + (e.x >= p.x ? 1 : -1) * DICO_B.side, ay = p.y - 30, adx = ax - e.x, ady = ay - e.y, ad = Math.hypot(adx, ady) || 1;
  const sp = e.speed * slow * Math.min(5, ad / 90);
  MV.agil = e.agil; MV.x = adx / ad * sp; MV.y = ady / ad * sp;
  if (d < 260) { MV.x -= dx / d * e.speed; MV.y -= dy / d * e.speed; }
  e.wave = (e.wave || 0) + dt; e.h = 10 + Math.sin(e.wave * 1.8) * 10;
  const want = e.phase === 'walk' ? 0 : 1;
  e.open = clamp((e.open || 0) + (want ? dt * 4 : -dt * 3), 0, 1);
  if (e.phase === 'defs') {   // il lit ses définitions à voix haute : les mots volent vers toi
    MV.x *= 0.3; MV.y *= 0.3; e.pt -= dt;
    if (e.pt <= 0 && e.vol > 0) {
      e.vol--; e.pt = 0.6;
      const n = DICO_B.defs + (enraged ? 2 : 0), a0 = Math.atan2(dy, dx);
      for (let i = 0; i < n; i++) {
        const a = a0 + (i - (n - 1) / 2) * DICO_B.fan / (n - 1) * (enraged ? 1.3 : 1);
        G.ebul.push({ x: e.x + Math.cos(a) * 90, y: e.y - (e.h || 0) + Math.sin(a) * 90, vx: Math.cos(a) * DICO_B.defSpeed, vy: Math.sin(a) * DICO_B.defSpeed, life: 4, defn: true, w: DICO_MOTS[(e.atkN * 5 + e.vol * 3 + i) % DICO_MOTS.length] });
      }
      AU.play('defs');
    }
    if (e.vol <= 0 && e.pt <= 0) { e.phase = 'walk'; e.atk = enraged ? 1.4 : 2; }
    return;
  }
  if (e.phase === 'feuillette') {   // il feuillette ses pages, qui s'envolent en spirale
    MV.x *= 0.2; MV.y *= 0.2; e.pt -= dt; e.spinA = (e.spinA || 0) + dt * DICO_B.spinV; e.flip = (e.flip || 0) - dt;
    if (e.flip <= 0) {
      e.flip = 0.11; const n = enraged ? 3 : 2;
      for (let i = 0; i < n; i++) { const a = e.spinA + i / n * TAU; pageVolante(e.x + Math.cos(a) * 80, e.y - (e.h || 0) + Math.sin(a) * 80, a, DICO_B.pageSpeed); }
      AU.play('feuillette');
    }
    if (e.pt <= 0) { e.phase = 'walk'; e.atk = enraged ? 1.4 : 2; }
    return;
  }
  e.atk -= dt; if (e.atk > 0) return;
  e.atkN++;
  const m = e.atkN % 3;
  if (m === 1) { e.phase = 'defs'; e.vol = enraged ? 4 : 3; e.pt = 0.3; }
  else if (m === 2) {   // « CHUT ! » : là où tu es, ta plume se tait
    G.chuts.push({ x: p.x, y: p.y, t: 0 });
    if (enraged) G.chuts.push({ x: clamp(p.x + p.vx * 0.9, 60, WORLD.w - 60), y: clamp(p.y + p.vy * 0.9, 60, WORLD.h - 60), t: -0.4 });
    AU.play('chut'); e.atk = enraged ? 1.8 : 2.4; e.shush = 1.2;
    addText(e.x, e.y - 150, 'CHUT !', C.red, 40);
    if (!G.chutSeen) { G.chutSeen = true; caption('« CHUT ! » Dans le cercle, ta plume se tait : sors-en pour tirer de nouveau !', 3.4, 'pink'); }
  } else { e.phase = 'feuillette'; e.pt = enraged ? 3.2 : 2.6; e.flip = 0.2; }
}
function chutActif(c) { return c.t >= DICO_B.chutWarn && c.t < DICO_B.chutWarn + DICO_B.chutDur; }
// la goutte est-elle dans un cercle de silence ? (elle ne tire plus)
function bibMuet() {
  if (!G.chuts || !G.chuts.length) return false;
  const p = G.p;
  for (const c of G.chuts) if (chutActif(c) && (p.x - c.x) ** 2 + (p.y - c.y) ** 2 < DICO_B.chutR ** 2) return true;
  return false;
}
function stepBibFx(dt) {
  if (!G.chuts) return;
  for (const c of G.chuts) c.t += dt;
  G.chuts = G.chuts.filter(c => c.t < DICO_B.chutWarn + DICO_B.chutDur);
  for (const e of G.enemies) if (e.shush > 0) e.shush -= dt;
  for (const b of G.ebul) if (b.pageV) b.spin += dt * 7;
}
function bibDanger(x, y) {
  let s = 0;
  for (const e of G.enemies) {
    if (e.type === 'marquepage' && (e.phase === 'sort' || (e.phase === 'sous' && e.pt < 0.4))) { const R = MARQUE.R + 50; if ((x - e.x) ** 2 + (y - e.y) ** 2 < R * R) s += 4; }
    else if (e.type === 'poussiere' && e.phase === 'atchoum') { const R = ATCHOUM.R + 50; if ((x - e.x) ** 2 + (y - e.y) ** 2 < R * R) s += 3; }
  }
  for (const c of G.chuts) { const R = DICO_B.chutR + 40; if ((x - c.x) ** 2 + (y - c.y) ** 2 < R * R) s += chutActif(c) ? 2.5 : 1.5; }
  return s;
}

/* ----- dessin ----- */
function drawMarquePageForme(fr, col, wig) {   // un ruban de marque-page, sa pointe en V et son pompon
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = col; ctx.lineWidth = 9;
  ctx.beginPath(); for (let i = 0; i <= 8; i++) { const k = i / 8, x = 18 - k * 46; ctx.lineTo(x, Math.sin(k * 6 + G.time * 9 + fr) * 5 * wig); } ctx.stroke();
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(18, -4.5); ctx.lineTo(28, -6); ctx.lineTo(23, 0); ctx.lineTo(28, 6); ctx.lineTo(18, 4.5); ctx.fill();   // la pointe
  const ty = Math.sin(6 + G.time * 9 + fr) * 5 * wig;
  ctx.strokeStyle = '#d89a1c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-28, ty); ctx.lineTo(-36, ty); ctx.stroke();
  ctx.fillStyle = '#e0b84a'; ctx.beginPath(); ctx.arc(-39, ty, 4.5, 0, TAU); ctx.fill();   // le pompon
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(12, -2.5, 2.4, 0, TAU); ctx.arc(12, 2.5, 2.4, 0, TAU); ctx.fill();
  ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(13, -2.5, 1.2, 0, TAU); ctx.arc(13, 2.5, 1.2, 0, TAU); ctx.fill();
}
function drawLivreForme(fr, open, col, fl) {   // un livre vu de dessus : deux couvertures qui battent, et les pages
  const w = 6 + 20 * open, h = 26;
  ctx.lineJoin = 'round';
  ctx.fillStyle = '#fffdf4'; ctx.strokeStyle = C.pencil; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.rect(-w * 0.9, -h + 3, w * 1.8, h * 2 - 6); ctx.fill(); ctx.stroke();   // les pages
  ctx.strokeStyle = 'rgba(46,46,51,0.35)'; ctx.lineWidth = 1; ctx.beginPath();
  for (let i = -2; i <= 2; i++) { if (w > 10) { ctx.moveTo(-w * 0.75, i * 8); ctx.lineTo(-4, i * 8); ctx.moveTo(4, i * 8); ctx.lineTo(w * 0.75, i * 8); } }
  ctx.stroke();
  ctx.fillStyle = fl ? '#e06a6c' : col; ctx.strokeStyle = C.graphite; ctx.lineWidth = 2;
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, -h); ctx.lineTo(s * (w + 6), -h - 3); ctx.lineTo(s * (w + 6), h + 3); ctx.lineTo(0, h); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = '#e0b84a'; ctx.fillRect(-2, -h, 4, h * 2);   // le dos doré
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(-6, -h + 10, 4, 0, TAU); ctx.arc(6, -h + 10, 4, 0, TAU); ctx.fill();
  ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(-6, -h + 11, 2, 0, TAU); ctx.arc(6, -h + 11, 2, 0, TAU); ctx.fill();
}
function drawPoussiereForme(fr, swell, rot, fl) {   // un mouton de poussière tout ébouriffé
  const R = 17 * (1 + swell * 0.45) + (fr - 1) * 0.5;
  ctx.fillStyle = fl ? 'rgba(224,106,108,0.5)' : 'rgba(168,162,154,0.55)'; ctx.beginPath(); ctx.arc(0, 0, R * 0.9, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(110,106,100,0.85)'; ctx.lineWidth = 1.4; ctx.beginPath();
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + rot, l = R * (0.75 + ((i * 7) % 5) * 0.12); ctx.moveTo(Math.cos(a) * R * 0.4, Math.sin(a) * R * 0.4); ctx.lineTo(Math.cos(a + 0.3) * l, Math.sin(a + 0.3) * l); }
  ctx.stroke();
  ctx.fillStyle = C.graphite;
  if (swell > 0.5) { ctx.lineWidth = 2; ctx.strokeStyle = C.graphite; ctx.beginPath(); ctx.moveTo(-8, -4); ctx.lineTo(-3, -2); ctx.moveTo(8, -4); ctx.lineTo(3, -2); ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(-5, -3, 2.2, 0, TAU); ctx.arc(5, -3, 2.2, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#d88a8a'; ctx.beginPath(); ctx.arc(0, 3, 2 + swell * 2, 0, TAU); ctx.fill();   // le nez qui chatouille
}
function drawBibEnemy(e, fr, fl) {
  const zzz = e.zzz ? 0.6 : 1;
  if (e.type === 'marquepage') {
    const col = ['#b8323a', '#3b6fa3', '#4f8a32', '#7a4fa0'][e.id % 4];
    if (e.phase === 'sous') {   // une bosse qui file sous la page
      ctx.rotate(e.rot || 0); ctx.strokeStyle = 'rgba(138,74,42,0.55)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-26, -9); ctx.quadraticCurveTo(0, -16, 22, 0); ctx.quadraticCurveTo(0, 16, -26, 9); ctx.stroke();
      ctx.globalAlpha *= 0.35; ctx.beginPath(); ctx.moveTo(-60, -5); ctx.lineTo(-34, -6); ctx.moveTo(-60, 5); ctx.lineTo(-34, 6); ctx.stroke();
      return;
    }
    if (e.phase === 'sort') {   // il va jaillir : le rond rouge dit où
      const k = 1 - Math.max(0, e.pt) / MARQUE.warn;
      ctx.save(); ctx.strokeStyle = C.red; ctx.globalAlpha = 0.35 + 0.35 * Math.sin(G.time * 26); ctx.setLineDash([6, 6]); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, MARQUE.R, 0, TAU); ctx.stroke(); ctx.restore();
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-5, 6); ctx.lineTo(-5, 6 - 16 * k); ctx.lineTo(0, 1 - 18 * k); ctx.lineTo(5, 6 - 16 * k); ctx.lineTo(5, 6); ctx.fill();   // la pointe qui dépasse
      return;
    }
    if (e.popT > 0) ctx.scale(1 + e.popT, 1 + e.popT);
    ctx.rotate(e.rot || 0); ctx.globalAlpha *= zzz;
    drawMarquePageForme(fr + e.id, col, e.zzz ? 0.2 : 1);
  } else if (e.type === 'livre') {
    const open = e.phase === 'ouvre' ? 1 : e.clapT > 0 ? 0 : e.zzz ? 0.15 : 0.35 + 0.35 * Math.abs(Math.sin(G.time * 7 + e.id));
    if (e.phase === 'ouvre') { ctx.save(); ctx.strokeStyle = C.red; ctx.globalAlpha = 0.25 + 0.25 * Math.sin(G.time * 26); ctx.setLineDash([5, 6]); ctx.beginPath(); ctx.arc(0, 0, 52, 0, TAU); ctx.stroke(); ctx.restore(); }
    ctx.fillStyle = 'rgba(46,46,51,0.14)'; ctx.beginPath(); ctx.ellipse(0, 34, 22, 6, 0, 0, TAU); ctx.fill();
    ctx.translate(0, -6 + Math.sin(G.time * 5 + e.id) * 4 * zzz); ctx.globalAlpha *= zzz < 1 ? 0.75 : 1;
    drawLivreForme(fr, open, SPINES_BIB[e.id % SPINES_BIB.length], fl);
  } else {
    const swell = e.phase === 'atchoum' ? 1 - Math.max(0, e.pt) / ATCHOUM.warn : 0;
    if (swell) { ctx.save(); ctx.strokeStyle = C.red; ctx.globalAlpha = 0.25 + 0.25 * Math.sin(G.time * 26); ctx.setLineDash([5, 6]); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, 0, ATCHOUM.R, 0, TAU); ctx.stroke(); ctx.restore(); }
    if (swell) ctx.translate(vrnd(-1.2, 1.2), vrnd(-1.2, 1.2));
    drawPoussiereForme(fr, swell, e.rot || 0, fl);
  }
}
// Le Grand Dictionnaire : un gros livre rouge à tranche dorée, ses onglets A à Z, et des lunettes rondes
function drawDico(e, fr, fl) {
  const h = e.h || 0, open = e.open || 0, enraged = e.hp < e.maxHp / 2, W2 = 95, H2 = 118;
  ctx.fillStyle = 'rgba(46,46,51,0.14)'; ctx.beginPath(); ctx.ellipse(0, 128, 120 + open * 80, 20, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.translate(0, -h); ctx.rotate(Math.sin((e.wave || 0) * 1.2) * 0.04); ctx.lineJoin = 'round';
  if (open > 0.02) {   // la page de gauche, quand il s'ouvre
    const lw = 180 * open;
    ctx.fillStyle = fl ? '#d07a5a' : '#a32f2b'; ctx.fillRect(-W2 - lw - 6, -H2 - 4, lw + 6, H2 * 2 + 8);
    ctx.fillStyle = '#fffdf4'; ctx.fillRect(-W2 - lw, -H2, lw, H2 * 2);
    ctx.strokeStyle = 'rgba(46,46,51,0.4)'; ctx.lineWidth = 2; ctx.beginPath();
    for (let y = -H2 + 46; y < H2 - 10; y += 14) { ctx.moveTo(-W2 - lw + 14, y); ctx.lineTo(-W2 - lw + 14 + (lw - 28) * (0.6 + ((y * 7) % 5) * 0.08), y); }
    ctx.stroke();
    if (open > 0.6) txt('A', -W2 - lw / 2, -H2 + 24, 36, { font: FONT_CURSIVE, weight: 400, color: '#a32f2b', alpha: open });
  }
  ctx.fillStyle = '#f4e6c4'; ctx.fillRect(-W2 + 4, -H2 + 4, W2 * 2 + 10, H2 * 2);   // la tranche des pages
  ctx.strokeStyle = '#c9a23a'; ctx.lineWidth = 1; ctx.beginPath(); for (let y = -H2 + 10; y < H2; y += 6) { ctx.moveTo(W2 + 6, y); ctx.lineTo(W2 + 14, y); } ctx.stroke();
  ctx.fillStyle = fl ? '#d07a5a' : '#b8323a'; ctx.strokeStyle = '#5a1a1a'; ctx.lineWidth = 4;   // la couverture
  ctx.beginPath(); roundRect(-W2, -H2, W2 * 2, H2 * 2, 8); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#e0b84a'; ctx.lineWidth = 3; ctx.strokeRect(-W2 + 12, -H2 + 12, W2 * 2 - 24, H2 * 2 - 24);
  ['A', 'F', 'L', 'P', 'T', 'Z'].forEach((l, i) => {   // les onglets
    const y = -H2 + 26 + i * 36;
    ctx.fillStyle = i % 2 ? '#f6e7a8' : '#ffffff'; ctx.strokeStyle = '#5a1a1a'; ctx.lineWidth = 2;
    ctx.beginPath(); roundRect(W2 - 2, y - 12, 22, 24, 5); ctx.fill(); ctx.stroke();
    txt(l, W2 + 10, y + 1, 16, { color: '#5a1a1a', weight: 700 });
  });
  txt('Le Grand', 0, -H2 + 36, 22, { color: '#f6e7a8' });
  txt('DICTIONNAIRE', 0, -H2 + 60, 18, { color: '#f6e7a8', weight: 700 });
  const la = Math.atan2(G.p.y - e.y, G.p.x - e.x);
  for (const s of [-1, 1]) {   // les yeux derrière les lunettes rondes
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = C.graphite; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(s * 34, 4, 22, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(s * 34 + Math.cos(la) * 9, 4 + Math.sin(la) * 9, 8, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#e0b84a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(s * 34, 4, 27, 0, TAU); ctx.stroke();
    if (enraged) { ctx.strokeStyle = C.graphite; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(s * 58, -32); ctx.lineTo(s * 12, -22); ctx.stroke(); }
  }
  ctx.strokeStyle = '#e0b84a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-7, 4); ctx.lineTo(7, 4); ctx.stroke();   // le pont des lunettes
  ctx.strokeStyle = C.graphite; ctx.lineWidth = 3.5; ctx.beginPath();
  if (e.shush > 0) { ctx.arc(0, 62, 9, 0, TAU); ctx.stroke(); ctx.strokeStyle = '#f6c8a0'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, 82); ctx.lineTo(0, 44); }   // « chut ! », le doigt sur la bouche
  else if (enraged) ctx.arc(0, 76, 18, Math.PI + 0.5, TAU - 0.5);
  else ctx.arc(0, 50, 18, 0.5, Math.PI - 0.5);
  ctx.stroke();
  ctx.restore();
}
function drawBibFx() {
  for (const b of G.ebul) {
    if (b.defn) {   // un mot du dictionnaire, dans son étiquette
      const w = 14 + b.w.length * 9;
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(Math.sin(G.time * 6 + b.x * 0.01) * 0.12);
      ctx.fillStyle = '#fffdf4'; ctx.strokeStyle = C.red; ctx.lineWidth = 2; ctx.beginPath(); roundRect(-w / 2, -12, w, 24, 6); ctx.fill(); ctx.stroke();
      ctx.restore();
      txt(b.w, b.x, b.y, 18, { color: C.red, weight: 700 });
    } else if (b.pageV) {   // une page qui vole en tournoyant
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.spin); ctx.scale(1, 0.55 + 0.45 * Math.abs(Math.cos(b.spin * 1.3)));
      ctx.fillStyle = '#fffdf4'; ctx.strokeStyle = '#8a4a2a'; ctx.lineWidth = 1.6; ctx.fillRect(-8, -10, 16, 20); ctx.strokeRect(-8, -10, 16, 20);
      ctx.strokeStyle = 'rgba(46,46,51,0.5)'; ctx.lineWidth = 1; ctx.beginPath(); for (let i = -1; i <= 1; i++) { ctx.moveTo(-5, i * 5); ctx.lineTo(5, i * 5); } ctx.stroke();
      ctx.restore();
    }
  }
  if (!G.chuts) return;
  for (const c of G.chuts) {   // les cercles de silence
    const R = DICO_B.chutR, act = chutActif(c), k = clamp(c.t / DICO_B.chutWarn, 0, 1);
    ctx.save();
    if (act) {
      const left = 1 - (c.t - DICO_B.chutWarn) / DICO_B.chutDur;
      ctx.fillStyle = 'rgba(90,110,160,0.18)'; ctx.beginPath(); ctx.arc(c.x, c.y, R, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#5a6ea0'; ctx.globalAlpha = 0.75; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(c.x, c.y, R, -Math.PI / 2, -Math.PI / 2 + TAU * left); ctx.stroke();
    } else if (c.t >= 0) {
      ctx.strokeStyle = '#5a6ea0'; ctx.globalAlpha = 0.35 + 0.3 * Math.sin(G.time * 20); ctx.setLineDash([10, 10]); ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(c.x, c.y, R * (0.4 + 0.6 * ease(k)), 0, TAU); ctx.stroke();
    }
    ctx.restore();
    if (c.t >= 0) txt(act ? 'CHUT !' : 'chut…', c.x, c.y - R - 16, act ? 34 : 26, { color: '#5a6ea0', alpha: act ? 0.85 : 0.6 });
  }
  if (bibMuet()) txt('…', G.p.x, G.p.y - 30, 30, { color: '#5a6ea0' });   // la plume se tait
}
