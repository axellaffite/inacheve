'use strict';
// La cocotte en papier (itération 41) : sur toutes les pages, une cocotte pliée dans une feuille de cahier tombe à côté de la goutte.
// Comme à la récré : on choisit une couleur (en marchant dessus), la cocotte s'ouvre et se ferme en épelant la couleur,
// puis on choisit un chiffre, et elle dit la bonne aventure. Huit rabats, huit prédictions, rangées au hasard à chaque cocotte.
// Les cocottes du cahier de textes (itération 21) pincent ; celle-ci est gentille. La dernière prédiction est un jeu de mots : « Une cocotte viendra te voir ! » (une cocotte, c'est aussi l'oiseau en papier plié).

const COC = { first: 75, firstPouce: 20, again: 60, wait: 40, d0: 280, d1: 520, take: 40, ring: 200, pick: 50, choose: 14,
  clap: 0.3, open: 0.9, read: 3.2, away: 1.6, held: 86,
  buffT: 9, speedMul: 1.45, rateMul: 2, freezeT: 4, freezeR: 720, gold: 8,
  waveR: 480, waveT: 0.7, waveDmg: 38, waveBoss: 110, spinT: 1.5, spinN: 36,
  birdT: 12, birdDmg: 10, birdBoss: 30, birdR: 18, birdOrbit: 92, birdCd: 0.4 };
// les quatre couleurs du dessus : le nom compte, car la cocotte l'épelle (cinq lettres : elle s'ouvre en long ; quatre : en large)
const COC_COULEURS = [
  { k: 'rouge', c: '#e8414a', d: '#7a1f24' },
  { k: 'jaune', c: '#ffd83d', d: '#8a6a00' },
  { k: 'vert', c: '#7ad957', d: '#2f6b1f' },
  { k: 'bleu', c: '#3fb6e8', d: '#1f5f7a' }
];
// ouverte en long, on voit les chiffres 1, 2, 5, 6 ; en large, 3, 4, 7, 8
const COC_CHIFFRES = { v: [1, 2, 5, 6], h: [3, 4, 7, 8] };
const COC_FORTUNES = [
  { k: 'or', t: 'Une pluie d’or tombera sur toi !' },
  { k: 'coeur', t: 'Ton cœur sera grand !' },
  { k: 'temps', t: 'Le temps s’arrêtera !' },
  { k: 'vent', t: 'Tu courras comme le vent !' },
  { k: 'deux', t: 'Tu écriras deux fois plus vite !' },
  { k: 'fete', t: 'Ta fête sera la plus belle !' },
  { k: 'toupie', t: 'Gage : tourne trois fois sur toi-même !' },
  { k: 'ami', t: 'Une cocotte viendra te voir !' }
];
const COC_CONFETTIS = ['#e8414a', '#ffd83d', '#7ad957', '#3fb6e8', '#ff5fa2', '#9b6bdc'];
VOISIN_SAYS.coc = ['Moi, je dis toujours « bleu » !', 'Ça marche à tous les coups, la cocotte.', 'Tu m’apprends à la plier ?', 'Demande-lui si on aura une interro !'];

// la cocotte tombe à quelques pas de la goutte (near : à cette distance exacte ; force : la prédiction imposée, pour le montage)
function startCoc(near, force) {
  const p = G.p;
  let x = p.x, y = p.y;
  for (let i = 0; i < 30; i++) {
    const a = rnd(TAU), d = near || rnd(COC.d0, COC.d1);
    x = clamp(p.x + Math.cos(a) * d, 140, WORLD.w - 140); y = clamp(p.y + Math.sin(a) * d, 140, WORLD.h - 140);
    if (Math.hypot(x - p.x, y - p.y) > (near || COC.d0) * 0.75) break;
  }
  const order = [0, 1, 2, 3, 4, 5, 6, 7];
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  G.cocN = (G.cocN || 0) + 1;
  G.coc = { phase: 'pose', x, y, t: 0, wait: 0, n: G.cocN, rot: rnd(-0.5, 0.5), order, force: force || null,
    opts: [], pickT: 0, col: -1, word: '', clapI: 0, clapT: 0, orient: null, num: 0, fort: null, openT: 0, done: false, endT: 0, fx: x, fy: y };
  AU.play('cocNew');
  if (!G.cocSeen) { G.cocSeen = true; caption('Une cocotte en papier est tombée sur la page !', 3, 'hl'); caption('Celle-là ne pince pas : ramasse-la, elle dit la bonne aventure.', 3.6, 'hl'); }
  else caption('Une cocotte en papier t’attend !', 2.4, 'hl');
}

// quatre pastilles autour de la goutte : les couleurs, puis les chiffres
function cocOpts(labels) {
  const p = G.p, a0 = rnd(TAU), m = 90;
  return labels.map((lab, i) => {
    const a = a0 + i * TAU / 4;
    return { x: clamp(p.x + Math.cos(a) * COC.ring, m, WORLD.w - m), y: clamp(p.y + Math.sin(a) * COC.ring, m, WORLD.h - m), lab, i };
  });
}
function cocNearest(S) {
  const p = G.p; let best = S.opts[0], bd = 1e18;
  for (const o of S.opts) { const d = (o.x - p.x) ** 2 + (o.y - p.y) ** 2; if (d < bd) { bd = d; best = o; } }
  return best;
}
function cocTouched(S) {
  const p = G.p, rr = (COC.pick + p.r) ** 2;
  return S.opts.find(o => (o.x - p.x) ** 2 + (o.y - p.y) ** 2 < rr) || null;
}

function stepCoc(dt) {
  if (G.nextCoc == null) G.nextCoc = devoirHas('cocotte') ? COC.firstPouce : COC.first;
  stepCocFx(dt);
  const S = G.coc;
  if (!S) {
    if (G.t >= G.nextCoc && G.state === 'play') {
      const busy = G.boss || (G.colo && !G.colo.end) || (G.cerf && G.cerf.phase !== 'pose') || (G.scoub && G.scoub.phase === 'tresse') || (G.cache && G.cache.phase !== 'fin') || (G.bil && G.bil.phase !== 'fin') || jacPlaying() || tacPlaying() || chzPlaying() || chpPlaying() || frtPlaying() || chfPlaying();
      if (busy) G.nextCoc = G.t + 6; else startCoc();
    }
    return;
  }
  S.t += dt;
  const p = G.p;
  if (S.phase === 'pose') {
    S.wait += dt;
    if ((p.x - S.x) ** 2 + (p.y - S.y) ** 2 < (p.r + COC.take) ** 2) cocTake(S);
    else if (S.wait > COC.wait) { cocAway(S, S.x, S.y); caption('Un courant d’air a emporté la cocotte…', 2.4, 'pink'); }
    return;
  }
  if (S.phase === 'fin') { S.endT += dt; if (S.endT >= COC.away) G.coc = null; return; }
  if (S.phase === 'couleur' || S.phase === 'chiffre') {
    S.pickT += dt;
    const o = cocTouched(S) || (S.pickT >= COC.choose ? cocNearest(S) : null);
    if (o) { if (S.pickT >= COC.choose && !cocTouched(S)) addText(p.x, p.y - 120, 'la cocotte choisit pour toi', C.pencil, 20); if (S.phase === 'couleur') cocColour(S, o); else cocNumber(S, o); }
    return;
  }
  if (S.phase === 'epelle') {   // « R, O, U, G, E » : une ouverture par lettre, une fois en long, une fois en large
    S.clapT += dt;
    if (S.clapI < S.word.length && S.clapT >= COC.clap) {
      S.clapT -= COC.clap; S.clapI++;
      S.orient = S.clapI % 2 ? 'v' : 'h';
      AU.play('cocClap', S.clapI);
      addText(p.x + (S.clapI - (S.word.length + 1) / 2) * 30, p.y - COC.held - 70, S.word[S.clapI - 1].toUpperCase(), COC_COULEURS[S.col].d, 38);
    } else if (S.clapI >= S.word.length && S.clapT >= COC.clap * 1.6) {
      S.phase = 'chiffre'; S.pickT = 0; S.opts = cocOpts(COC_CHIFFRES[S.orient]);
      if (!G.cocNumSeen) { G.cocNumSeen = true; caption('Choisis un chiffre !', 2.4, 'green'); }
    }
    return;
  }
  if (S.phase === 'ouvre') {
    S.openT += dt;
    if (!S.done && S.openT >= COC.open) { S.done = true; cocFortune(S); }
    if (S.openT >= COC.open + COC.read) cocAway(S, p.x, p.y - COC.held);
  }
}
function cocTake(S) {
  Object.assign(S, { phase: 'couleur', pickT: 0, opts: cocOpts(COC_COULEURS.map(c => c.k)) });
  AU.play('cocTake');
  if (!G.cocColSeen) { G.cocColSeen = true; caption('Choisis une couleur : marche dessus !', 3, 'green'); }
}
function cocColour(S, o) {
  Object.assign(S, { phase: 'epelle', col: o.i, word: COC_COULEURS[o.i].k, clapI: 0, clapT: 0, opts: [] });
  AU.play('cocPick');
}
function cocNumber(S, o) {
  const num = o.lab, f = S.force ? COC_FORTUNES.find(q => q.k === S.force) : null;
  Object.assign(S, { phase: 'ouvre', num, fort: f || COC_FORTUNES[S.order[num - 1]], openT: 0, done: false, opts: [] });
  AU.play('cocPick'); AU.play('cocOpen');
}
function cocAway(S, x, y) {
  Object.assign(S, { phase: 'fin', endT: 0, fx: x, fy: y, opts: [] });
  G.nextCoc = G.t + (devoirHas('cocotte') ? COC.again / 2 : COC.again);
}
function cocXp(n) {
  G.xp += n;
  while (G.xp >= G.xpNext) { G.xp -= G.xpNext; G.level++; G.xpNext = xpFor(G.level); G.pendingLv++; }
}
// la bonne aventure : la prédiction se réalise aussitôt
function cocFortune(S) {
  const p = G.p, k = S.fort.k;
  G.cocottes = (G.cocottes || 0) + 1; G.score += 300; cocXp(10);
  G.cocFort = { text: S.fort.t, t: 0, num: S.num, col: S.col };
  AU.play('cocFortune'); G.cam.shake = Math.max(G.cam.shake, 3);
  caption('« ' + S.fort.t + ' »', 3.2, 'hl');
  if (k === 'or') {   // une couronne de lettrines dorées
    for (let i = 0; i < COC.gold; i++) { const a = i / COC.gold * TAU; G.items.push({ x: p.x, y: p.y, vx: Math.cos(a) * 240, vy: Math.sin(a) * 240, ch: pick(LETTER_POOL), value: 7, rare: true, need: false, t: rnd(TAU), pull: false, rot: rnd(-0.4, 0.4) }); }
  } else if (k === 'coeur') {
    if (p.hp < p.maxHp) { p.hp++; addText(p.x, p.y - 40, '+ un cœur', C.red, 26); }
    else { G.score += 500; addText(p.x, p.y - 40, 'ton cœur déborde de joie !', C.red, 22); }
  } else if (k === 'temps') {   // tout ce qui bouge autour de toi s'arrête, comme une pendule qu'on bloque
    const R2 = COC.freezeR ** 2;
    for (const e of G.enemies) {
      if (e.dead || e.ghost || e.isBoss || ERRANTES.has(e.type) || (e.x - p.x) ** 2 + (e.y - p.y) ** 2 > R2) continue;
      e.pin = Math.max(e.pin || 0, COC.freezeT); e.vx = 0; e.vy = 0; e.cocUntil = G.t + COC.freezeT;
    }
    for (const b of G.ebul) if ((b.x - p.x) ** 2 + (b.y - p.y) ** 2 < R2) b.life = 0;
    G.cocClock = { x: p.x, y: p.y, t: 0 };
  } else if (k === 'vent') G.cocBuff = Object.assign({}, G.cocBuff, { vent: G.t + COC.buffT });
  else if (k === 'deux') G.cocBuff = Object.assign({}, G.cocBuff, { deux: G.t + COC.buffT });
  else if (k === 'fete') { G.cocWaveN = (G.cocWaveN || 0) + 1; G.cocWave = { x: p.x, y: p.y, t: 0, n: G.cocWaveN }; }
  else if (k === 'toupie') G.cocSpin = { t: 0, shot: 0 };
  else if (k === 'ami') { G.cocBird = { t: 0, a: rnd(TAU), x: p.x, y: p.y - 60, face: 0 }; AU.play('cocBird'); }
  voisinSay('coc');
}
// les prédictions qui durent : le vent dans le dos, la plume qui écrit deux fois plus vite
const cocSpeed = () => G.cocBuff && G.cocBuff.vent > G.t ? COC.speedMul : 1;
const cocRate = () => G.cocBuff && G.cocBuff.deux > G.t ? COC.rateMul : 1;

function stepCocFx(dt) {
  const p = G.p;
  if (G.cocFort) { G.cocFort.t += dt; if (G.cocFort.t > COC.read + 0.6) G.cocFort = null; }
  if (G.cocClock) { G.cocClock.t += dt; if (G.cocClock.t > 0.9) G.cocClock = null; }
  const W2 = G.cocWave;
  if (W2) {   // « ta fête sera la plus belle » : une couronne de confettis qui balaie la page
    W2.t += dt;
    const R = COC.waveR * ease(Math.min(1, W2.t / COC.waveT));
    query(W2.x, W2.y, R + 60, tmpA);
    for (const e of tmpA) {
      if (e.dead || e.ghost || e.cocWave === W2.n || (e.x - W2.x) ** 2 + (e.y - W2.y) ** 2 > (R + e.r) ** 2) continue;
      e.cocWave = W2.n;
      hurtEnemy(e, (e.isBoss ? COC.waveBoss : COC.waveDmg) * G.S.dmg, 'coc');
      if (e.dead) G.cocKills = (G.cocKills || 0) + 1;
      else if (!e.isBoss) { const d = Math.hypot(e.x - W2.x, e.y - W2.y) || 1; e.vx += (e.x - W2.x) / d * 360; e.vy += (e.y - W2.y) / d * 360; }
    }
    for (const b of G.ebul) if ((b.x - W2.x) ** 2 + (b.y - W2.y) ** 2 < R * R) b.life = 0;
    if (W2.t >= COC.waveT + 0.5) G.cocWave = null;
  }
  const SP = G.cocSpin;
  if (SP) {   // le gage : trois tours sur soi-même, et une goutte à chaque dixième de tour
    SP.t += dt;
    const want = Math.min(COC.spinN, Math.floor(SP.t / COC.spinT * COC.spinN));
    for (; SP.shot < want; SP.shot++) {
      const a = SP.shot / COC.spinN * 3 * TAU, S = G.S;
      G.shots.push({ x: p.x + Math.cos(a) * 12, y: p.y + Math.sin(a) * 12, vx: Math.cos(a) * S.pspeed, vy: Math.sin(a) * S.pspeed, r: 5.5, life: 1.25, pierce: S.pierce, bounce: S.bounce, hit: new Set(), px: p.x, py: p.y });
      if (SP.shot % 4 === 0) AU.play('shoot');
    }
    p.face += dt * 3 * TAU / COC.spinT;
    if (SP.t >= COC.spinT) G.cocSpin = null;
  }
  const B = G.cocBird;
  if (B) {   // l'oiseau en papier tourne autour de la goutte et donne des coups de bec
    B.t += dt; B.a += dt * 2.4;
    const leaving = B.t > COC.birdT;
    const tx = leaving ? B.x + 400 * dt : p.x + Math.cos(B.a) * COC.birdOrbit, ty = leaving ? B.y - 320 * dt : p.y + Math.sin(B.a) * COC.birdOrbit * 0.8 - 10;
    B.face = Math.atan2(ty - B.y, tx - B.x);
    B.x = leaving ? tx : lerp(B.x, tx, Math.min(1, dt * 8)); B.y = leaving ? ty : lerp(B.y, ty, Math.min(1, dt * 8));
    if (!leaving) {
      query(B.x, B.y, COC.birdR + 60, tmpA);
      for (const e of tmpA) {
        if (e.dead || e.ghost || (e.cocPeck || 0) > G.t || (e.x - B.x) ** 2 + (e.y - B.y) ** 2 > (e.r + COC.birdR) ** 2) continue;
        e.cocPeck = G.t + COC.birdCd;
        hurtEnemy(e, (e.isBoss ? COC.birdBoss : COC.birdDmg) * G.S.dmg, 'coc');
        if (e.dead) G.cocKills = (G.cocKills || 0) + 1;
      }
    }
    if (B.t > COC.birdT + 1.4) G.cocBird = null;
  }
}

// le pilote : il ramasse la cocotte, puis va sur la pastille la plus proche
function cocTarget() {
  const S = G.coc; if (!S) return null;
  if (S.phase === 'pose') return S;
  if ((S.phase === 'couleur' || S.phase === 'chiffre') && S.opts.length) return cocNearest(S);
  return null;
}
const cocRun = () => G.coc && (G.coc.phase === 'couleur' || G.coc.phase === 'chiffre') ? cocTarget() : null;
const cocPulls = rn => !!G.coc && (rn === G.coc || G.coc.opts.includes(rn));

/* ----- dessin ----- */
// la cocotte vue de dessus : quatre petits carrés pliés en pyramide, un par couleur ; ouverte, on voit l'intérieur blanc
function drawCocotte(x, y, s, orient, open, alpha, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.globalAlpha = alpha;
  const g = open * s * 0.5;
  if (open > 0.02) {   // l'intérieur : le blanc du papier et ses plis
    ctx.fillStyle = '#fbfaf3'; ctx.strokeStyle = 'rgba(109,109,116,0.6)'; ctx.lineWidth = 1.2;
    const w = orient === 'v' ? g : s, h = orient === 'v' ? s : g;
    ctx.beginPath(); ctx.moveTo(0, -h); ctx.lineTo(w, 0); ctx.lineTo(0, h); ctx.lineTo(-w, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -h); ctx.lineTo(0, h); ctx.moveTo(-w, 0); ctx.lineTo(w, 0); ctx.stroke();
  }
  // les quatre becs : haut-gauche rouge, haut-droit jaune, bas-droit vert, bas-gauche bleu
  const Q = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  Q.forEach(([sx, sy], q) => {
    const col = COC_COULEURS[q], ox = orient === 'v' ? sx * g : 0, oy = orient === 'h' ? sy * g : 0;
    const x0 = ox, y0 = oy, x1 = ox + sx * s, y1 = oy + sy * s, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    ctx.fillStyle = col.c; ctx.strokeStyle = col.d; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.rect(Math.min(x0, x1), Math.min(y0, y1), s, s); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.12)';   // deux faces de la pyramide à l'ombre
    ctx.beginPath(); ctx.moveTo(x1, y0); ctx.lineTo(x1, y1); ctx.lineTo(x0, y1); ctx.lineTo(cx, cy); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.rect(Math.min(x0, x1), Math.min(y0, y1), s, s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.moveTo(x1, y0); ctx.lineTo(x0, y1); ctx.stroke();
  });
  ctx.restore();
}
// l'oiseau en papier plié : le corps, le cou dressé, la tête et la queue en pointe
function drawCocBird(B) {
  const k = B.t < 0.4 ? B.t / 0.4 : B.t > COC.birdT ? Math.max(0, 1 - (B.t - COC.birdT) / 1.4) : 1;
  const dir = Math.cos(B.face) < 0 ? -1 : 1, bob = Math.sin(B.t * 9) * 3;
  ctx.save(); ctx.translate(B.x, B.y + bob); ctx.scale(dir * 1.1, 1.1); ctx.globalAlpha = k;
  ctx.fillStyle = 'rgba(46,46,51,0.14)'; ctx.beginPath(); ctx.ellipse(0, 26 - bob, 16, 5, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = C.pencil; ctx.lineWidth = 1.4; ctx.lineJoin = 'round';
  const poly = (pts, fill) => { ctx.fillStyle = fill; ctx.beginPath(); pts.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.closePath(); ctx.fill(); ctx.stroke(); };
  poly([[-20, -14], [-6, 4], [-16, 6]], '#f2efe2');   // la queue
  poly([[-16, 6], [16, 6], [6, -6], [-6, 4]], '#fbfaf3');   // le corps
  poly([[-6, 4], [6, -6], [-2, -4]], '#ebe7d6');   // l'aile
  poly([[6, -6], [16, 6], [12, -20]], '#fbfaf3');   // le cou
  poly([[12, -20], [22, -18], [13, -15]], '#f2efe2');   // la tête et le bec
  ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(14, -18, 1.2, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(29,58,138,0.35)'; ctx.beginPath(); ctx.moveTo(-14, 6); ctx.lineTo(14, 6); ctx.stroke();   // une ligne du cahier dans lequel il est plié
  ctx.restore();
}
function drawCocOpt(o, S, a) {
  const pulse = 1 + 0.06 * Math.sin(G.time * 6 + o.i);
  ctx.save(); ctx.globalAlpha = a;
  if (S.phase === 'couleur') {
    const col = COC_COULEURS[o.i];
    ctx.translate(o.x, o.y); ctx.scale(pulse, pulse);
    ctx.fillStyle = 'rgba(46,46,51,0.12)'; ctx.beginPath(); ctx.ellipse(3, 6, 44, 40, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = col.c; ctx.strokeStyle = col.d; ctx.lineWidth = 2.5;
    ctx.beginPath(); for (let i = 0; i < 18; i++) { const t = i / 18 * TAU, r = 42 + Math.sin(i * 2.7) * 2.5; i ? ctx.lineTo(Math.cos(t) * r, Math.sin(t) * r) : ctx.moveTo(r, 0); } ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
    txt(col.k, o.x, o.y + 2, 30, { color: col.d });
    return;
  }
  ctx.translate(o.x, o.y); ctx.scale(pulse, pulse);   // les chiffres : un triangle de papier blanc, l'intérieur de la cocotte
  ctx.fillStyle = 'rgba(46,46,51,0.12)'; ctx.beginPath(); ctx.moveTo(3, -42); ctx.lineTo(47, 38); ctx.lineTo(-41, 38); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fbfaf3'; ctx.strokeStyle = C.pencil; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -46); ctx.lineTo(44, 32); ctx.lineTo(-44, 32); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.moveTo(0, -46); ctx.lineTo(0, 32); ctx.stroke(); ctx.setLineDash([]);
  ctx.restore();
  txt(String(o.lab), o.x, o.y + 6, 44, { color: C.graphite, weight: 700 });
}
function drawCoc() {
  if (G.cocClock) {   // « le temps s'arrêtera » : une horloge qui s'étend sur la page
    const c = G.cocClock, q = ease(c.t / 0.9), R = COC.freezeR * q;
    ctx.save(); ctx.globalAlpha = 1 - q; ctx.strokeStyle = '#3fb6e8'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(c.x, c.y, R, 0, TAU); ctx.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ctx.beginPath(); ctx.moveTo(c.x + Math.cos(a) * R * 0.92, c.y + Math.sin(a) * R * 0.92); ctx.lineTo(c.x + Math.cos(a) * R, c.y + Math.sin(a) * R); ctx.stroke(); }
    ctx.restore();
  }
  for (const e of G.enemies) if (e.cocUntil > G.t && e.pin > 0) {   // une petite pendule arrêtée sur chaque rature figée
    const r = e.r * 0.55 + 6, x = e.x + e.r * 0.7, y = e.y - e.r * 0.8;
    ctx.save(); ctx.globalAlpha = Math.min(1, (e.cocUntil - G.t) * 3);
    ctx.fillStyle = 'rgba(232,246,253,0.92)'; ctx.strokeStyle = '#1f5f7a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - r * 0.7); ctx.moveTo(x, y); ctx.lineTo(x + r * 0.5, y); ctx.stroke();
    ctx.restore();
  }
  const W2 = G.cocWave;
  if (W2) {   // la couronne de confettis
    const R = COC.waveR * ease(Math.min(1, W2.t / COC.waveT)), a = clamp(1 - (W2.t - COC.waveT) / 0.5, 0, 1);
    ctx.save(); ctx.globalAlpha = a;
    for (let i = 0; i < 64; i++) {
      const t = i / 64 * TAU + Math.sin(i * 7.3) * 0.05, rr = R * (0.86 + 0.14 * ((i * 37) % 10) / 10);
      ctx.save(); ctx.translate(W2.x + Math.cos(t) * rr, W2.y + Math.sin(t) * rr); ctx.rotate(t * 3 + W2.t * 9 + i);
      ctx.fillStyle = COC_CONFETTIS[i % COC_CONFETTIS.length]; ctx.fillRect(-6, -3, 12, 6); ctx.restore();
    }
    ctx.restore();
  }
  if (G.cocSpin) {   // le gage : un tourbillon de crayon autour de la goutte
    const p = G.p, k = G.cocSpin.t / COC.spinT;
    ctx.save(); ctx.globalAlpha = 0.6 * (1 - k); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.setLineDash([8, 7]);
    ctx.beginPath(); ctx.arc(p.x, p.y, 34 + 20 * k, p.face, p.face + 4.2); ctx.stroke(); ctx.restore();
  }
  if (G.cocBird) drawCocBird(G.cocBird);
  drawCocBuffs();
  const S = G.coc; if (!S) return;
  const p = G.p;
  if (S.phase === 'pose') {
    const v = viewRect(), m = 420;
    if (S.x < v.x0 - m || S.x > v.x1 + m || S.y < v.y0 - m || S.y > v.y1 + m) return;
    const fade = S.wait > COC.wait - 5 ? 0.5 + 0.5 * Math.abs(Math.sin(S.t * 6)) : 1, hop = Math.abs(Math.sin(S.t * 2.2)) * 4;
    ctx.save(); ctx.fillStyle = 'rgba(46,46,51,0.13)'; ctx.globalAlpha = fade; ctx.beginPath(); ctx.ellipse(S.x + 4, S.y + 36, 36, 10, 0, 0, TAU); ctx.fill(); ctx.restore();
    drawCocotte(S.x, S.y - hop, 30, null, 0, fade, S.rot);
    ctx.save(); ctx.strokeStyle = C.gold; ctx.globalAlpha = fade * (0.4 + 0.3 * Math.sin(G.time * 5)); ctx.lineWidth = 3; ctx.setLineDash([6, 6]);
    ctx.beginPath(); ctx.arc(S.x, S.y, 72, 0, TAU); ctx.stroke(); ctx.restore();
    return;
  }
  if (S.phase === 'fin') {   // elle s'envole en tournoyant
    const k = S.endT / COC.away;
    drawCocotte(S.fx + k * 120, S.fy - k * 220, 36 * (1 - 0.4 * k), null, 0, 1 - k, k * 5);
    return;
  }
  for (const o of S.opts) drawCocOpt(o, S, Math.min(1, S.pickT * 4));
  // la cocotte en main, au-dessus de la goutte
  const hx = p.x, hy = p.y - COC.held;
  let orient = S.orient, open = 0;
  if (S.phase === 'epelle') open = S.clapI ? Math.sin(Math.min(1, S.clapT / COC.clap) * Math.PI) * 0.9 + 0.1 : 0;
  else if (S.phase === 'chiffre') open = 0.35 + 0.08 * Math.sin(G.time * 5);
  else if (S.phase === 'ouvre') open = 0.35 + 0.65 * ease(S.openT / (COC.open * 0.6));
  if (S.phase === 'couleur') orient = null;
  ctx.save(); ctx.strokeStyle = 'rgba(46,46,51,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p.x, p.y - p.r); ctx.lineTo(hx, hy + 40); ctx.stroke(); ctx.restore();
  drawCocotte(hx, hy, 40, orient, open, 1, Math.sin(S.t * 3) * 0.08);
  if (S.phase === 'couleur' || S.phase === 'chiffre') {
    txt(S.phase === 'couleur' ? 'choisis une couleur' : 'choisis un chiffre', hx, hy - 66, 24, { color: C.ink, hl: C.hl });
    const k = clamp(1 - S.pickT / COC.choose, 0, 1);   // le temps qui reste avant que la cocotte choisisse
    ctx.save(); ctx.strokeStyle = C.gold; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(hx, hy, 58, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.stroke(); ctx.restore();
  }
  if (S.phase === 'ouvre' && S.num) {
    const col = COC_COULEURS[S.col];
    txt(col.k + ', ' + S.num + '…', hx, hy - 66, 24, { color: col.d });
  }
}
// la prédiction, écrite au crayon sur un billet qui se déplie au-dessus de la goutte
function drawCocFortune() {
  const F = G.cocFort; if (!F || G.state !== 'play') return;
  const p = G.p, x = p.x, y = p.y + 112, k = ease(F.t / 0.35), a = clamp((COC.read + 0.6 - F.t) / 0.5, 0, 1);
  ctx.save(); ctx.font = '700 26px ' + FONT_MAIN; const w = ctx.measureText(F.text).width + 70; ctx.restore();
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(-0.03); ctx.scale(k, 1);
  ctx.fillStyle = 'rgba(46,46,51,0.15)'; ctx.fillRect(-w / 2 + 4, -22, w, 48);
  ctx.fillStyle = '#fdfcf6'; ctx.strokeStyle = 'rgba(140,152,214,0.7)'; ctx.lineWidth = 1;
  ctx.fillRect(-w / 2, -26, w, 48);
  for (let ly = -12; ly < 22; ly += 12) { ctx.beginPath(); ctx.moveTo(-w / 2, ly); ctx.lineTo(w / 2, ly); ctx.stroke(); }
  ctx.strokeStyle = C.margin; ctx.beginPath(); ctx.moveTo(-w / 2 + 44, -26); ctx.lineTo(-w / 2 + 44, 22); ctx.stroke();
  ctx.restore();
  if (k < 0.95) return;
  txt(String(F.num), x - w / 2 + 22, y - 2, 24, { color: C.red, alpha: a });
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = C.red; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x - w / 2 + 22, y - 2, 14, 12, 0, 0, TAU); ctx.stroke(); ctx.restore();
  txt(F.text, x + 20, y - 3, 26, { color: C.graphite, alpha: a, weight: 400 });
}
// sous la goutte : les prédictions qui durent encore
function drawCocBuffs() {
  const B = G.cocBuff; if (!B) return;
  const p = G.p, items = [];
  if (B.vent > G.t) items.push(['comme le vent', B.vent - G.t, '#3fb6e8']);
  if (B.deux > G.t) items.push(['deux fois plus vite', B.deux - G.t, '#e8414a']);
  items.forEach(([lab, left, col], i) => {
    const y = p.y + 34 + i * 22, k = clamp(left / COC.buffT, 0, 1);
    txt(lab, p.x, y, 17, { color: col, weight: 700, alpha: Math.min(1, left * 2) });
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.globalAlpha = Math.min(1, left * 2);
    ctx.beginPath(); ctx.moveTo(p.x - 34, y + 10); ctx.lineTo(p.x - 34 + 68 * k, y + 10); ctx.stroke(); ctx.restore();
  });
  if (B.vent > G.t && Math.hypot(p.vx, p.vy) > 60) {   // des traits de vent derrière la goutte
    const a = Math.atan2(p.vy, p.vx);
    ctx.save(); ctx.strokeStyle = 'rgba(63,182,232,0.6)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    for (let i = -1; i <= 1; i++) {
      const ox = p.x - Math.cos(a) * 22 - Math.sin(a) * i * 9, oy = p.y - Math.sin(a) * 22 + Math.cos(a) * i * 9, l = 18 + 8 * Math.sin(G.time * 20 + i);
      ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox - Math.cos(a) * l, oy - Math.sin(a) * l); ctx.stroke();
    }
    ctx.restore();
  }
}
function drawCocArrow() {
  if (G.state !== 'play') return;
  const S = G.coc; if (S && S.phase === 'pose') edgeArrow(S.x, S.y);
}
