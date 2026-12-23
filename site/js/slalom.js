'use strict';
// Le slalom (itération 56) : à la patinoire, la monitrice pose des portes sur la glace, deux petits fanions chacune, en
// zigzag. On passe entre les fanions de chaque porte, dans l'ordre, du « DÉPART » à l'« ARRIVÉE », avant la fin du chrono.
// Sur la glace, ça glisse : il faut prendre ses virages de loin. Toutes les portes passées : les trois juges lèvent leurs
// cartons (« 6,0 ! »), et c'est le tour d'honneur : pendant quelques secondes, les lames tracent un sillage doré qui brûle
// toutes les ratures qui le traversent.
// Sur la glace, partout, les patins laissent deux fines rayures derrière la goutte (`G.patTrail`).

const SLAL = { first: 12, again: 24, fail: 15, gates: [5, 6, 7], perGate: [3.6, 3.2, 2.9], spacing: 370, W: 200, margin: 230, end: 2.4,
  honneur: 7, tick: 0.12, burnR: 64, burn: 18, burnBoss: 26, burnAge: 2.6, trailGap: 14, trailLife: 1.6, goldLife: 3.2, juges: 3.6 };
const trailLife = q => q.gold ? SLAL.goldLife : SLAL.trailLife;
const MANCHES = ['I', 'II', 'III'];
const slalomManche = () => Math.min(MANCHES.length - 1, G.slaloms || 0);

function slalomInside(x, y) { return x > PAT.x0 + SLAL.margin && x < PAT.x1 - SLAL.margin && y > PAT.y0 + SLAL.margin * 0.8 && y < PAT.y1 - SLAL.margin * 0.8; }
function startSlalom() {
  const p = G.p, k = slalomManche(), n = SLAL.gates[k];
  const cx = (PAT.x0 + PAT.x1) / 2, cy = (PAT.y0 + PAT.y1) / 2;
  let x = clamp(p.x, PAT.x0 + SLAL.margin, PAT.x1 - SLAL.margin), y = clamp(p.y, PAT.y0 + SLAL.margin * 0.8, PAT.y1 - SLAL.margin * 0.8);
  let dir = Math.atan2(cy - y, cx - x) + rnd(-0.6, 0.6);
  // la première porte, à 240 px devant la goutte
  x += Math.cos(dir) * 240; y += Math.sin(dir) * 240;
  const gates = [];
  for (let i = 0; i < n; i++) {
    if (i > 0) {   // la suivante, plus loin, en zigzag ; si elle sort de la piste, on tourne vers le milieu
      const turn = (i % 2 ? 1 : -1) * rnd(0.45, 0.85);
      let tries = 0, nx, ny, nd = dir + turn;
      do {
        nx = x + Math.cos(nd) * SLAL.spacing; ny = y + Math.sin(nd) * SLAL.spacing;
        if (slalomInside(nx, ny)) break;
        const toC = Math.atan2(cy - y, cx - x); let df = toC - nd; while (df > Math.PI) df -= TAU; while (df < -Math.PI) df += TAU;
        nd += clamp(df, -0.55, 0.55);
      } while (++tries < 10);
      nx = clamp(nx, PAT.x0 + SLAL.margin, PAT.x1 - SLAL.margin); ny = clamp(ny, PAT.y0 + SLAL.margin * 0.8, PAT.y1 - SLAL.margin * 0.8);
      dir = Math.atan2(ny - y, nx - x); x = nx; y = ny;
    }
    gates.push({ x, y, nx: Math.cos(dir), ny: Math.sin(dir), done: false, t: 0 });
  }
  G.slalom = { gates, next: 0, phase: 'attente', k, left: n * SLAL.perGate[k] + 3, t: 0, end: 0, ok: false, px: p.x, py: p.y };
  AU.play('slalomNew');
  if (!G.slalomSeen) { G.slalomSeen = true; caption('Le slalom ! Passe entre les deux fanions de chaque porte, dans l’ordre, avant la fin du chrono.', 4, 'green'); }
  else caption('Manche ' + MANCHES[k] + ' : de nouvelles portes sur la glace !', 2.8, 'green');
}
// a-t-on traversé la porte entre deux images ? (dans un sens ou dans l'autre, entre les deux fanions)
function slalomCross(g, x0, y0, x1, y1) {
  const s0 = (x0 - g.x) * g.nx + (y0 - g.y) * g.ny, s1 = (x1 - g.x) * g.nx + (y1 - g.y) * g.ny;
  if (s0 === s1 || s0 * s1 > 0) return false;
  const k = s0 / (s0 - s1), ix = lerp(x0, x1, k), iy = lerp(y0, y1, k);
  return Math.abs((ix - g.x) * -g.ny + (iy - g.y) * g.nx) < SLAL.W / 2;
}
function stepSlalom(dt) {
  stepPatTrail(dt);
  if (G.jugesT > 0) G.jugesT -= dt;
  if (!enPatinoire()) return;
  if (!G.slalom) { if (G.t >= G.nextSlalom && G.state === 'play' && !G.boss) startSlalom(); return; }
  const S = G.slalom, p = G.p;
  S.t += dt;
  for (const g of S.gates) if (g.done) g.t += dt;
  if (S.end) { S.end += dt; if (S.end >= SLAL.end) { G.slalom = null; G.nextSlalom = G.t + (S.ok ? SLAL.again : SLAL.fail); } return; }
  if (G.state !== 'play') { S.px = p.x; S.py = p.y; return; }
  const g = S.gates[S.next];
  if (slalomCross(g, S.px, S.py, p.x, p.y)) {
    g.done = true; S.next++; G.portes = (G.portes || 0) + 1;
    if (S.phase === 'attente') { S.phase = 'course'; addText(g.x, g.y - 70, 'Partez !', PAT_INK, 30); }
    else addText(g.x, g.y - 70, S.next === S.gates.length ? 'Arrivée !' : pick(['Hop !', 'Et de ' + S.next + ' !', 'Bien glissé !']), PAT_INK, 26);
    AU.play('slalomPorte', S.next);
    for (let i = 0; i < 12; i++) { const a = rnd(TAU), s = rnd(60, 200); G.parts.push({ x: g.x, y: g.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.6, max: 0.6, size: rnd(2, 4), color: i % 2 ? '#ffffff' : C.gold, drag: 3 }); }
    if (S.next >= S.gates.length) { slalomWin(S); S.px = p.x; S.py = p.y; return; }
  }
  S.px = p.x; S.py = p.y;
  if (S.phase === 'course') {
    S.left -= dt;
    if (S.left <= 0) {
      S.end = 0.001; S.ok = false; AU.play('slalomRate');
      addText(p.x, p.y - 60, 'Hors délai…', C.red, 26); caption('Le chrono a sonné avant l’arrivée : on refera le slalom tout à l’heure.', 2.8, 'pink');
    }
  }
}
function slalomWin(S) {
  const p = G.p;
  S.end = 0.001; S.ok = true; G.slaloms = (G.slaloms || 0) + 1;
  G.score += 600 * (S.k + 1); G.xp += 8 + 4 * S.k;
  while (G.xp >= G.xpNext) { G.xp -= G.xpNext; G.level++; G.xpNext = xpFor(G.level); G.pendingLv++; }
  if (p.hp < p.maxHp) { p.hp++; addText(p.x, p.y - 40, '+ un cœur', C.red, 26); }
  G.jugesT = SLAL.juges; G.honneur = SLAL.honneur; G.honneurTick = 0; G.cam.shake = Math.max(G.cam.shake, 5);
  AU.play('slalomBravo'); addText(p.x, p.y - 110, '6,0 !', PAT_INK, 46);
  caption('Manche ' + MANCHES[S.k] + ' : six, zéro ! Tour d’honneur : tes patins tracent un sillage doré qui brûle les ratures.', 3.6, 'green');
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; G.items.push({ x: p.x, y: p.y, vx: Math.cos(a) * 220, vy: Math.sin(a) * 220, ch: pick(LETTER_POOL), value: 7, rare: true, need: false, t: rnd(TAU), pull: false, rot: rnd(-0.4, 0.4) }); }
  if (G.v && typeof voisinSay === 'function') voisinSay('glace');
}
// les rayures des patins (dorées et brûlantes pendant le tour d'honneur)
function stepPatTrail(dt) {
  if (!G.patTrail) return;
  for (const q of G.patTrail) q.t += dt;
  if (G.patTrail.length && G.patTrail[0].t > trailLife(G.patTrail[0])) G.patTrail = G.patTrail.filter(q => q.t < trailLife(q));
  if (G.honneur > 0) G.honneur = Math.max(0, G.honneur - dt);
  if (!enPatinoire() || !G.p || G.state !== 'play') return;
  const p = G.p, last = G.patTrail[G.patTrail.length - 1];
  if (dansPiste(p.x, p.y) && Math.hypot(p.vx, p.vy) > 60 && (!last || (last.x - p.x) ** 2 + (last.y - p.y) ** 2 > SLAL.trailGap * SLAL.trailGap)) G.patTrail.push({ x: p.x, y: p.y + 14, t: 0, a: Math.atan2(p.vy, p.vx), gold: G.honneur > 0 });
  if (G.honneur <= 0) return;
  if (rand() < dt * 50) G.parts.push({ x: p.x + rnd(-10, 10), y: p.y + 14, vx: rnd(-50, 50), vy: rnd(-70, -10), life: 0.5, max: 0.5, size: rnd(2, 4), color: pick(['#ffe27a', C.gold, '#ffffff']), drag: 2 });   // des étincelles derrière les lames
  G.honneurTick -= dt;
  if (G.honneurTick > 0) return;
  G.honneurTick = SLAL.tick;
  const hit = new Set();
  for (let i = G.patTrail.length - 1; i >= 0; i -= 2) {
    const q = G.patTrail[i];
    if (!q.gold || q.t > SLAL.burnAge) continue;
    query(q.x, q.y, SLAL.burnR + 100, tmpA);
    for (const e of tmpA) {
      if (e.dead || e.ghost || hit.has(e) || (e.x - q.x) ** 2 + (e.y - q.y) ** 2 > (SLAL.burnR + e.r) ** 2) continue;
      hit.add(e); hurtEnemy(e, (e.isBoss ? SLAL.burnBoss : SLAL.burn) * G.S.dmg, 'burn');
      if (e.dead) { G.honneurKills = (G.honneurKills || 0) + 1; if (G.honneurKills % 3 === 1) addText(e.x, e.y - 24, pick(['quelle glissade !', 'en plein sillage !', 'six, zéro !']), PAT_INK, 18); }
    }
  }
}

/* ----- le pilote : la porte suivante, en la traversant (sans la frôler par le côté) ----- */
function slalomTarget() {
  const S = G.slalom;
  if (!S || S.end || !enPatinoire()) return null;
  const g = S.gates[S.next], p = G.p;
  const s = (p.x - g.x) * g.nx + (p.y - g.y) * g.ny, lat = (p.x - g.x) * -g.ny + (p.y - g.y) * g.nx, sg = s >= 0 ? 1 : -1;
  // trop sur le côté : on se replace d'abord devant la porte ; sinon, on vise au-delà, droit à travers
  if (Math.abs(lat) > SLAL.W * 0.3 && Math.abs(s) < 220) return { x: g.x + g.nx * sg * 190, y: g.y + g.ny * sg * 190, slal: true, step: true };
  return { x: g.x - g.nx * sg * 170, y: g.y - g.ny * sg * 170, slal: true, step: true };
}
function slalomGoing() {
  const X = slalomTarget();
  if (!X) return false;
  return G.slalom.phase === 'course' || Math.hypot(X.x - G.p.x, X.y - G.p.y) < 700;
}

/* ----- dessin ----- */
function drawFanion(x, y, col, a) {   // un fanion de slalom : un piquet planté dans la glace et son petit drapeau
  ctx.fillStyle = 'rgba(46,46,51,0.18)'; ctx.beginPath(); ctx.ellipse(x, y + 4, 10, 4, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#4a4a52'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 62); ctx.stroke();
  const wv = Math.sin(G.time * 6 + x * 0.01) * 4;
  ctx.fillStyle = col; ctx.globalAlpha *= a; ctx.beginPath(); ctx.moveTo(x, y - 62); ctx.lineTo(x + 32, y - 52 + wv); ctx.lineTo(x, y - 40); ctx.closePath(); ctx.fill();
}
function drawSlalom() {   // sous les ratures : les portes (la prochaine en couleur, les autres en pointillés), et le chemin qui les relie
  const S = G.slalom;
  if (!S || !enPatinoire()) return;
  const fade = S.end ? clamp(1 - S.end / SLAL.end, 0, 1) : ease(clamp(S.t / 0.5, 0, 1));
  if (fade <= 0) return;
  ctx.save(); ctx.globalAlpha = fade * 0.35; ctx.strokeStyle = PAT_INK; ctx.lineWidth = 3; ctx.setLineDash([4, 14]); ctx.beginPath();
  for (let i = Math.max(0, S.next - 1); i < S.gates.length; i++) { const g = S.gates[i]; if (i === Math.max(0, S.next - 1)) ctx.moveTo(g.x, g.y); else ctx.lineTo(g.x, g.y); }
  ctx.stroke(); ctx.restore();
  for (let i = S.gates.length - 1; i >= 0; i--) {
    const g = S.gates[i], tx = -g.ny * SLAL.W / 2, ty = g.nx * SLAL.W / 2, cur = i === S.next && !S.end;
    if (g.done && g.t > 0.8) continue;
    ctx.save(); ctx.globalAlpha = fade * (g.done ? clamp(1 - g.t / 0.8, 0, 1) : cur ? 1 : 0.4);
    if (cur) {   // la porte à passer : une bande dorée entre les fanions
      ctx.strokeStyle = C.gold; ctx.lineWidth = 8; ctx.setLineDash([14, 10]); ctx.lineDashOffset = -G.time * 40;
      ctx.beginPath(); ctx.moveTo(g.x - tx, g.y - ty); ctx.lineTo(g.x + tx, g.y + ty); ctx.stroke(); ctx.setLineDash([]);
    }
    const col = i % 2 ? '#4a9ae8' : '#e84a5a';
    drawFanion(g.x - tx, g.y - ty, col, 1); ctx.globalAlpha = fade * (g.done ? clamp(1 - g.t / 0.8, 0, 1) : cur ? 1 : 0.4); drawFanion(g.x + tx, g.y + ty, col, 1);
    ctx.restore();
    if (cur || i === 0 || i === S.gates.length - 1) {
      const lab = i === 0 ? 'DÉPART' : i === S.gates.length - 1 ? 'ARRIVÉE' : String(i + 1);
      txt(lab, g.x, g.y - 84, cur ? 26 : 20, { color: PAT_INK, alpha: fade * (cur ? 1 : 0.5), hl: cur ? C.hl : undefined });
    }
  }
}
function drawPatTrail() {   // les deux fines rayures des lames ; dorées, épaisses et scintillantes pendant le tour d'honneur
  if (!G.patTrail || G.patTrail.length < 2 || !enPatinoire()) return;
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 1; i < G.patTrail.length; i++) {
    const q0 = G.patTrail[i - 1], q1 = G.patTrail[i];
    if ((q1.x - q0.x) ** 2 + (q1.y - q0.y) ** 2 > 60 * 60) continue;
    const a = clamp(1 - q1.t / trailLife(q1), 0, 1), ox = -Math.sin(q1.a) * 5, oy = Math.cos(q1.a) * 5;
    if (q1.gold) {
      ctx.globalAlpha = a * 0.5; ctx.strokeStyle = '#ffe27a'; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(q0.x, q0.y); ctx.lineTo(q1.x, q1.y); ctx.stroke();
      ctx.globalAlpha = a; ctx.strokeStyle = C.gold; ctx.lineWidth = 4;
    } else { ctx.globalAlpha = a * 0.6; ctx.strokeStyle = '#8aa4bc'; ctx.lineWidth = 1.6; }
    ctx.beginPath(); ctx.moveTo(q0.x + ox, q0.y + oy); ctx.lineTo(q1.x + ox, q1.y + oy); ctx.moveTo(q0.x - ox, q0.y - oy); ctx.lineTo(q1.x - ox, q1.y - oy); ctx.stroke();
  }
  ctx.restore();
}
function drawJuges(x, y) {   // la table des juges : trois juges en écharpe ; au tour d'honneur, ils lèvent leurs cartons « 6,0 »
  const up = G.jugesT > 0 ? clamp((SLAL.juges - G.jugesT) / 0.3, 0, 1) * clamp(G.jugesT / 0.4, 0, 1) : 0;
  ctx.save();
  for (let i = 0; i < 3; i++) {
    const jx = x - 110 + i * 110, hop = up * Math.abs(Math.sin(G.time * 8 + i)) * 4;
    ctx.globalAlpha = 0.75;
    ctx.fillStyle = '#f4d8b8'; ctx.beginPath(); ctx.arc(jx, y - 50 - hop, 20, 0, TAU); ctx.fill();   // la tête
    ctx.fillStyle = ['#5a3a2a', '#c8862a', '#2e2e33'][i]; ctx.beginPath(); ctx.arc(jx, y - 56 - hop, 20, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
    ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(jx - 7, y - 50 - hop, 2.4, 0, TAU); ctx.arc(jx + 7, y - 50 - hop, 2.4, 0, TAU); ctx.fill();
    ctx.strokeStyle = C.graphite; ctx.lineWidth = 1.5; ctx.beginPath(); if (up > 0) ctx.arc(jx, y - 44 - hop, 6, 0.1, Math.PI - 0.1); else { ctx.moveTo(jx - 5, y - 40 - hop); ctx.lineTo(jx + 5, y - 40 - hop); } ctx.stroke();
    ctx.fillStyle = ['#e84a5a', '#4a9ae8', '#5ac06a'][i]; ctx.beginPath(); roundRect(jx - 24, y - 30 - hop, 48, 34, 10); ctx.fill();   // le pull, et l'écharpe
    ctx.fillStyle = '#fffdf4'; ctx.fillRect(jx - 18, y - 32 - hop, 36, 6);
    if (up > 0) {   // le carton, levé bien haut
      const cy = y - 50 - hop - 60 * up - i * 4;
      ctx.globalAlpha = 0.95; ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(jx + 26, y - 20); ctx.lineTo(jx + 26, cy + 20); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = PAT_INK; ctx.lineWidth = 2; ctx.beginPath(); roundRect(jx + 4, cy - 18, 44, 36, 4); ctx.fill(); ctx.stroke();
      ctx.restore(); txt('6,0', jx + 26, cy + 1, 22, { color: C.red }); ctx.save();
    }
  }
  ctx.globalAlpha = 0.65; ctx.fillStyle = '#e8e2d0'; ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 3; ctx.beginPath(); roundRect(x - 170, y - 6, 340, 46, 6); ctx.fill(); ctx.stroke();   // la table et sa nappe
  ctx.restore();
  txt('les juges', x, y + 18, 22, { color: PAT_INK, alpha: 0.7 });
}
function drawPatinDore(x, y, s) {   // un petit patin doré, collé pour chaque slalom réussi
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#f6c83a'; ctx.strokeStyle = '#a8762a'; ctx.lineWidth = 2; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-12, -16); ctx.lineTo(4, -16); ctx.lineTo(6, -4); ctx.quadraticCurveTo(18, -2, 20, 6); ctx.lineTo(-14, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#a8762a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-16, 12); ctx.lineTo(22, 12); ctx.stroke();
  ctx.restore();
}
function drawSlalomHUD() {   // en haut à gauche : la manche, les portes passées et le chrono
  if (!enPatinoire() || G.state !== 'play') return;
  const s = U, x = SAFE.l + 22 * s, y = SAFE.t + 92 * s;
  for (let i = 0; i < (G.slaloms || 0) && i < 8; i++) drawPatinDore(x + 18 * s + i * 40 * s, y + (G.slalom ? 106 : 18) * s, s * 0.9);
  if (G.honneur > 0) txt('Tour d’honneur ! ' + G.honneur.toFixed(1).replace('.', ',') + ' s', x, y + (G.slalom ? 140 : 52) * s, 18 * s, { align: 'left', color: C.gold });
  const S = G.slalom;
  if (!S) return;
  txt(S.end ? (S.ok ? 'Six, zéro !' : 'Hors délai…') : 'Le slalom · manche ' + MANCHES[S.k], x, y, 22 * s, { align: 'left', color: PAT_INK, hl: S.end && S.ok ? C.hl : undefined });
  for (let i = 0; i < S.gates.length; i++) {   // une pastille par porte
    const gx = x + 10 * s + i * 26 * s, gy = y + 34 * s;
    ctx.save(); ctx.lineWidth = 2 * s; ctx.strokeStyle = PAT_INK; ctx.fillStyle = S.gates[i].done ? C.gold : i === S.next && !S.end ? 'rgba(255,240,140,0.6)' : 'rgba(255,255,255,0.6)';
    ctx.beginPath(); ctx.arc(gx, gy, 9 * s, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  const left = Math.max(0, S.left);
  const msg = S.end ? (S.ok ? 'tour d’honneur : un sillage doré !' : 'on refera le slalom tout à l’heure')
    : S.phase === 'attente' ? 'passe la porte du départ pour lancer le chrono'
    : 'porte ' + (S.next + 1) + ' sur ' + S.gates.length + ' · ' + left.toFixed(1).replace('.', ',') + ' s';
  txt(msg, x, y + 64 * s, 17 * s, { align: 'left', color: !S.end && S.phase === 'course' && left < 4 ? C.red : C.pencil, weight: 400 });
}
function drawSlalomArrow() {
  if (G.state !== 'play' || !enPatinoire() || !G.slalom || G.slalom.end) return;
  const g = G.slalom.gates[G.slalom.next]; edgeArrow(g.x, g.y);
}

/* ----- les sons du slalom ----- */
Object.assign(AU.extra, {
  slalomNew() { this.tone(1567.98, 0.25, { type: 'square', vol: 0.04 }); this.tone(1567.98, 0.25, { type: 'square', vol: 0.04, when: 0.35 }); this.tone(2093, 0.4, { type: 'square', vol: 0.05, when: 0.7 }); },   // le sifflet de la monitrice
  slalomPorte(k) { const f = [587.33, 659.25, 739.99, 783.99, 880, 987.77, 1108.73, 1174.66][Math.min(7, k)]; this.tone(f, 0.22, { type: 'triangle', vol: 0.06 }); this.tone(f * 2, 0.14, { type: 'sine', vol: 0.025, when: 0.04 }); },
  slalomBravo() {
    for (let i = 0; i < 36; i++) this.noise(0.03, { f: 1800 + Math.random() * 1600, q: 1.2, vol: 0.05 + Math.random() * 0.04, when: Math.random() * 2 });
    [783.99, 987.77, 1174.66, 1567.98].forEach((f, i) => this.tone(f, 0.6, { type: 'triangle', vol: 0.06, when: i * 0.08 }));
  },
  slalomRate() { [523.25, 466.16, 392, 349.23].forEach((f, i) => this.tone(f, 0.25, { type: 'triangle', vol: 0.05, when: i * 0.16 })); }
});
