'use strict';
// Le brevet de natation (itération 52) : à la piscine, un couloir s'allume en jaune et un plot de départ attend au bout.
// On monte sur le plot, le sifflet part, et il faut nager sa longueur jusqu'au mur d'en face (puis deux, puis quatre) avant
// que le chrono ne tourne trop. Dans son couloir, on nage le crawl : plus vite, en laissant un sillage de bulles qui éclatent
// sur les ratures. Le brevet gagné : « Plouf ! », une grande vague en anneau emporte toute la page, et un écusson se coud.

const BREV = { first: 12, again: 26, plotR: 46, perLen: 13, crawl: 1.4, bubbleEvery: 0.05, bubbleLife: 0.9, bubbleR: 26, bubbleDmg: 40,
  bubbleMax: 70, ploufR: 620, ploufDur: 1, ploufW: 46, ploufDmg: 120, ploufBoss: 220, laneTol: 14, end: 2.4 };
const BREV_LENS = [1, 2, 4];
const brevMetres = n => (n * 25) + ' mètres';

function startBrevet() {
  const p = G.p, lens = BREV_LENS[Math.min(BREV_LENS.length - 1, G.brevets || 0)];
  let lane = laneOf(p.y);
  if (lane === G.brevLast) lane = (lane + 1 + Math.floor(rnd(PISC.lanes - 1))) % PISC.lanes;   // pas deux fois de suite le même couloir
  G.brevLast = lane;
  const side = p.x < WORLD.w / 2 ? -1 : 1;   // le plot, au bout le plus proche de la goutte
  G.brev = { lane, y: laneY(lane), plotX: side < 0 ? PISC.x0 + 70 : PISC.x1 - 70, dir: -side, phase: 'plot', lens, done: 0, chrono: 0, lenT: 0, t: 0, end: 0, ok: false, inLane: false, bubT: 0 };
  AU.play('brevNew');
  if (!G.brevSeen) { G.brevSeen = true; caption('Le brevet de natation ! Monte sur le plot, puis nage ta longueur dans le couloir jaune.', 4, 'green'); }
  else caption('Le brevet des ' + brevMetres(lens) + ' : ' + lens + ' longueurs, sur le plot !', 2.8, 'green');
}
const brevWall = B => B.dir > 0 ? PISC.x1 - 46 : PISC.x0 + 46;
// pendant la nage, dans son couloir : le crawl va plus vite
function piscSpeed(p) {
  const B = G.brev;
  return B && !B.end && B.phase === 'nage' && B.inLane ? BREV.crawl : 1;
}
function stepBrevet(dt) {
  stepSillage(dt); stepPlouf(dt);
  if (!enPiscine()) return;
  if (!G.brev) { if (G.t >= G.nextBrev && G.state === 'play') startBrevet(); return; }
  const B = G.brev, p = G.p;
  B.t += dt;
  if (B.end) { B.end += dt; if (B.end >= BREV.end) { G.brev = null; G.nextBrev = G.t + (B.ok ? BREV.again : BREV.again * 0.6); } return; }
  B.inLane = dansBassin(p.x, p.y) && Math.abs(p.y - B.y) < PISC.laneH / 2 + BREV.laneTol;
  if (B.phase === 'plot') {
    if (G.state === 'play' && (p.x - B.plotX) ** 2 + (p.y - B.y) ** 2 < (BREV.plotR + p.r) ** 2) {
      B.phase = 'nage'; B.chrono = 0; B.lenT = 0; AU.play('brevSifflet');
      addText(B.plotX, B.y - 70, 'Prêts… partez !', PISC_INK, 30);
    }
    return;
  }
  if (G.state !== 'play') return;
  B.chrono += dt; B.lenT += dt;
  if (B.inLane && Math.hypot(p.vx, p.vy) > 80) {   // le sillage de bulles
    B.bubT -= dt;
    while (B.bubT <= 0) { B.bubT += BREV.bubbleEvery; G.sillage.push({ x: p.x + rnd(-10, 10), y: p.y + rnd(-12, 12), t: 0, s: rnd(0.7, 1.2) }); }
    if (G.sillage.length > BREV.bubbleMax) G.sillage.splice(0, G.sillage.length - BREV.bubbleMax);
  }
  const wall = brevWall(B);
  if (B.inLane && (B.dir > 0 ? p.x >= wall : p.x <= wall)) {   // le mur d'en face : une longueur de plus
    B.done++; B.lenT = 0; AU.play('brevMur', B.done);
    if (B.done >= B.lens) { brevWin(B); return; }
    addText(p.x, p.y - 60, B.done + (B.done > 1 ? ' longueurs !' : ' longueur !') + ' demi-tour !', PISC_INK, 24);
    B.dir = -B.dir;
  } else if (B.lenT > BREV.perLen) {   // trop lent : le sifflet arrête tout
    B.end = 0.001; B.ok = false; AU.play('brevRate');
    addText(p.x, p.y - 60, 'Tuuut ! Trop lent…', C.red, 26); caption('Le chrono a trop tourné : on retentera le brevet tout à l’heure.', 2.8, 'pink');
  }
}
function brevWin(B) {
  const p = G.p;
  B.end = 0.001; B.ok = true; G.brevets = (G.brevets || 0) + 1;
  G.score += 300 * B.lens; G.xp += 6 + 3 * B.lens;
  while (G.xp >= G.xpNext) { G.xp -= G.xpNext; G.level++; G.xpNext = xpFor(G.level); G.pendingLv++; }
  if (p.hp < p.maxHp) { p.hp++; addText(p.x, p.y - 40, '+ un cœur', C.red, 26); }
  G.plouf = { x: p.x, y: p.y, t: 0, hit: new Set() }; G.cam.shake = Math.max(G.cam.shake, 10);
  AU.play('brevPlouf'); addText(p.x, p.y - 110, 'PLOUF !', PISC_INK, 46);
  caption('Brevet des ' + brevMetres(B.lens) + ' ! Plouf : une grande vague emporte les ratures.', 3.4, 'green');
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; G.items.push({ x: p.x, y: p.y, vx: Math.cos(a) * 220, vy: Math.sin(a) * 220, ch: pick(LETTER_POOL), value: 7, rare: true, need: false, t: rnd(TAU), pull: false, rot: rnd(-0.4, 0.4) }); }
  if (G.v && typeof voisinSay === 'function') voisinSay('piscine');
}
function stepSillage(dt) {
  if (!G.sillage || !G.sillage.length) return;
  for (const b of G.sillage) {
    b.t += dt;
    query(b.x, b.y, BREV.bubbleR + 60, tmpA);
    for (const e of tmpA) {
      if (e.dead || e.ghost || (e.x - b.x) ** 2 + (e.y - b.y) ** 2 > (BREV.bubbleR + e.r) ** 2) continue;
      hurtEnemy(e, BREV.bubbleDmg * G.S.dmg, 'brevet'); b.t = BREV.bubbleLife; G.bullesKills = (G.bullesKills || 0) + (e.dead ? 1 : 0);
      AU.play('bullePop'); break;
    }
  }
  G.sillage = G.sillage.filter(b => b.t < BREV.bubbleLife);
}
function stepPlouf(dt) {   // l'anneau de la grande vague : il emporte tout ce qu'il traverse
  const P = G.plouf;
  if (!P) return;
  P.t += dt;
  const rr = BREV.ploufR * ease(Math.min(1, P.t / BREV.ploufDur));
  query(P.x, P.y, rr + 80, tmpA);
  for (const e of tmpA) {
    if (e.dead || e.ghost || P.hit.has(e.id) || Math.abs(Math.hypot(e.x - P.x, e.y - P.y) - rr) > BREV.ploufW + e.r) continue;
    P.hit.add(e.id); hurtEnemy(e, (e.isBoss ? BREV.ploufBoss : BREV.ploufDmg) * G.S.dmg, 'brevet');
    const a = Math.atan2(e.y - P.y, e.x - P.x); if (!e.isBoss) { e.vx += Math.cos(a) * 380; e.vy += Math.sin(a) * 380; }
    if (e.dead) { G.ploufKills = (G.ploufKills || 0) + 1; addText(e.x, e.y - 24, pick(['emportée !', 'glouglou…', 'à l’eau !', 'plouf !']), PISC_INK, 18); }
  }
  if (P.t > BREV.ploufDur + 0.4) G.plouf = null;
}

/* ----- le pilote : d'abord le plot, puis le mur d'en face, en restant au milieu du couloir ----- */
function brevTarget() {
  const B = G.brev;
  if (!enPiscine() || !B || B.end) return null;
  if (B.phase === 'plot') return { x: B.plotX, y: B.y, brev: true, step: true };
  return { x: brevWall(B) + B.dir * 60, y: B.y, brev: true, step: true };
}
function brevGoing() {
  const X = brevTarget();
  if (!X) return false;
  return G.brev.phase === 'nage' || Math.hypot(X.x - G.p.x, X.y - G.p.y) < 520;
}

/* ----- dessin ----- */
function drawBrevet() {   // sous les ratures : le couloir jaune, le plot de départ et le mur à toucher
  const B = G.brev;
  if (!B || !enPiscine()) return;
  const a = (B.end ? clamp(1 - B.end / BREV.end, 0, 1) : 1) * ease(clamp(B.t / 0.6, 0, 1));
  if (a <= 0) return;
  const y0 = B.y - PISC.laneH / 2, y1 = B.y + PISC.laneH / 2;
  ctx.save(); ctx.globalAlpha = a * 0.16; ctx.fillStyle = C.hl; ctx.fillRect(PISC.x0, y0, PISC.x1 - PISC.x0, PISC.laneH);
  ctx.globalAlpha = a * (0.55 + 0.25 * Math.sin(G.time * 5)); ctx.strokeStyle = C.gold; ctx.lineWidth = 5; ctx.setLineDash([22, 14]);
  ctx.beginPath(); ctx.moveTo(PISC.x0, y0); ctx.lineTo(PISC.x1, y0); ctx.moveTo(PISC.x0, y1); ctx.lineTo(PISC.x1, y1); ctx.stroke(); ctx.setLineDash([]);
  if (B.phase === 'plot') {   // le plot de départ, numéroté
    const x = B.plotX;
    ctx.globalAlpha = a; ctx.fillStyle = '#f4f6f8'; ctx.strokeStyle = '#2a6aa8'; ctx.lineWidth = 4;
    ctx.beginPath(); roundRect(x - 40, B.y - 34, 80, 68, 10); ctx.fill(); ctx.stroke();
    ctx.globalAlpha = a * (0.6 + 0.3 * Math.sin(G.time * 6)); ctx.strokeStyle = C.gold; ctx.setLineDash([9, 7]); ctx.beginPath(); ctx.arc(x, B.y, BREV.plotR + 18, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
    txt(String(B.lane + 1), x, B.y + 12, 40, { color: '#2a6aa8', alpha: a });
    txt('SUR LE PLOT !', x, B.y - 64, 22, { color: PISC_INK, alpha: a * 0.9 });
    return;
  }
  if (!B.end) {   // le mur à toucher : une plaque qui clignote
    const wx = brevWall(B) + B.dir * 30;
    ctx.globalAlpha = a * (0.55 + 0.35 * Math.sin(G.time * 8)); ctx.fillStyle = C.gold; ctx.fillRect(wx - 12, B.y - 90, 24, 180);
  }
  ctx.restore();
  if (!B.end) txt('LE MUR !', brevWall(B) - B.dir * 30, B.y - 110, 24, { color: PISC_INK, alpha: a * 0.8 });
}
function drawSillage() {   // les bulles du crawl, et l'anneau de la grande vague
  if (G.sillage && G.sillage.length) {
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.fillStyle = 'rgba(160,220,250,0.35)'; ctx.lineWidth = 2;
    for (const b of G.sillage) { const k = b.t / BREV.bubbleLife, r = (6 + 10 * k) * b.s; ctx.globalAlpha = 1 - k * 0.7; ctx.beginPath(); ctx.arc(b.x, b.y - k * 14, r, 0, TAU); ctx.fill(); ctx.stroke(); }
    ctx.restore();
  }
  const P = G.plouf;
  if (P) {
    const k = Math.min(1, P.t / BREV.ploufDur), rr = BREV.ploufR * ease(k), al = clamp(1 - (P.t - BREV.ploufDur) / 0.4, 0, 1);
    ctx.save(); ctx.globalAlpha = 0.5 * al; ctx.strokeStyle = '#4aa8d8'; ctx.lineWidth = BREV.ploufW * 1.4; ctx.beginPath(); ctx.arc(P.x, P.y, rr, 0, TAU); ctx.stroke();
    ctx.globalAlpha = 0.9 * al; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; ctx.setLineDash([18, 12]); ctx.lineDashOffset = -P.t * 80;
    ctx.beginPath(); ctx.arc(P.x, P.y, rr + BREV.ploufW * 0.6, 0, TAU); ctx.stroke(); ctx.restore();
  }
}
function drawEcusson(x, y, s, n) {   // l'écusson du brevet : un rond de tissu brodé, un petit poisson et la distance
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
  ctx.fillStyle = '#2a6aa8'; ctx.strokeStyle = '#f6c83a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 20, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.setLineDash([3, 3]); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(0, 0, 15, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = '#ff8a3a'; ctx.beginPath(); ctx.ellipse(-1, -4, 8, 4.5, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(6, -4); ctx.lineTo(12, -9); ctx.lineTo(12, 1); ctx.closePath(); ctx.fill();
  ctx.restore();
  txt(String(n), x, y + 12 * s, 11 * s, { color: '#ffffff' });
}
function drawBrevHUD() {   // en haut à gauche : le brevet, les longueurs et le chrono
  if (!enPiscine() || G.state !== 'play') return;
  const s = U, x = SAFE.l + 22 * s, y = SAFE.t + 92 * s;
  for (let i = 0; i < (G.brevets || 0) && i < 8; i++) drawEcusson(x + 18 * s + i * 40 * s, y + (G.brev ? 106 : 18) * s, s * 0.8, BREV_LENS[Math.min(i, BREV_LENS.length - 1)] * 25);
  const B = G.brev;
  if (!B) return;
  txt(B.end ? (B.ok ? 'Brevet réussi !' : 'Brevet raté…') : 'Le brevet des ' + brevMetres(B.lens), x, y, 22 * s, { align: 'left', color: PISC_INK, hl: B.end && B.ok ? C.hl : undefined });
  for (let i = 0; i < B.lens; i++) {   // une case par longueur
    const cx = x + 14 * s + i * 30 * s, cy = y + 34 * s, done = i < B.done;
    ctx.save(); ctx.strokeStyle = done ? '#2a6aa8' : C.pencil; ctx.fillStyle = done ? 'rgba(74,168,216,0.6)' : 'rgba(0,0,0,0)'; ctx.lineWidth = 2 * s;
    ctx.beginPath(); roundRect(cx - 11 * s, cy - 9 * s, 22 * s, 18 * s, 4 * s); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  const left = Math.max(0, BREV.perLen - B.lenT);
  const msg = B.end ? (B.ok ? 'la grande vague emporte tout !' : 'on retentera tout à l’heure')
    : B.phase === 'plot' ? 'monte sur le plot n° ' + (B.lane + 1) + ' pour partir'
    : !B.inLane ? 'reviens dans ton couloir !' : 'nage jusqu’au mur · ' + left.toFixed(1).replace('.', ',') + ' s';
  txt(msg, x, y + 66 * s, 17 * s, { align: 'left', color: !B.end && B.phase === 'nage' && (!B.inLane || left < 4) ? C.red : C.pencil, weight: 400 });
}
function drawBrevArrow() {
  if (G.state !== 'play' || !enPiscine() || !G.brev || G.brev.end) return;
  const X = brevTarget();
  if (X) edgeArrow(X.x, X.y);
}
