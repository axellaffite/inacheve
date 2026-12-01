'use strict';
// La machine à écrire (itération 40) : au secrétariat, une vieille machine à écrire se pose sur la page, avec son
// clavier AZERTY géant. Un mot attend sur la feuille : marche sur les touches dans l'ordre pour le taper. Chaque bonne
// touche fait « clac » et avance le chariot. Le mot fini : « ding ! », et le retour du chariot balaie la page de
// part et d'autre, d'un grand trait qui biffe tout sur son passage.

const DACTY = { first: 18, again: 22, dist: [440, 620], key: 62, keyIn: 26, waveDur: 1.5, waveSpeed: 1500, waveH: 440,
  dmg: 45, bossDmg: 130, ding: 0.7, leave: 1.2 };
const DACTY_ROWS = ['AZERTYUIOP', 'QSDFGHJKLM', 'WXCVBN'];
const DACTY_MOTS = ['ENCRE', 'PLUME', 'STYLO', 'GOMME', 'CAHIER', 'MARGE', 'BUVARD', 'TAMPON', 'FICHE', 'CRAIE'];
// la place d'une touche (en coordonnées de la page) : trois rangées décalées, comme sur une vraie machine
function dactyKeys(D) {
  const out = [], P = DACTY.key;
  DACTY_ROWS.forEach((row, r) => [...row].forEach((ch, i) => out.push({ ch, x: D.x + (i - 4.5) * P + r * P * 0.32, y: D.y + (r - 1) * P, press: 0 })));
  return out;
}

function stepDactylo(dt) {
  if (!enSec()) return;
  const p = G.p;
  if (!G.dacty) { if (G.t >= G.nextDacty && G.state === 'play') startDactylo(0); return; }
  const D = G.dacty;
  D.t += dt;
  for (const k of D.keys) k.press = Math.max(0, k.press - dt * 4);
  D.carr = lerp(D.carr, D.prog, 1 - Math.exp(-dt * 14));
  if (D.wave) { stepRetour(D, dt); return; }
  if (D.ding > 0) { D.ding -= dt; if (D.ding <= 0) retourChariot(D); return; }
  // la touche sous la goutte (on ne tape qu'en arrivant dessus)
  const P = DACTY.key, half = P / 2 - 3;
  let on = null;
  for (const k of D.keys) if (Math.abs(p.x - k.x) < half && Math.abs(p.y - k.y) < half) { on = k; break; }
  if (on && on !== D.last) {
    on.press = 1;
    if (on.ch === D.word[D.prog]) tapeLettre(D, on);
    else { AU.play('tapeVide'); D.misses++; }
  }
  D.last = on;
}
function startDactylo(prog) {
  const p = G.p, a = rnd(TAU), d = rnd(DACTY.dist[0], DACTY.dist[1]);
  const D = { x: clamp(p.x + Math.cos(a) * d, 420, WORLD.w - 420), y: clamp(p.y + Math.sin(a) * d, 360, WORLD.h - 200), t: 0, prog: 0, carr: 0, last: null, ding: 0, wave: null, misses: 0 };
  D.word = pick(DACTY_MOTS); D.keys = dactyKeys(D);
  G.dacty = D;
  for (let i = 0; i < clamp(prog | 0, 0, D.word.length - 1); i++) D.prog++;
  D.carr = D.prog;
  AU.play('dactyPose');
  if (!G.dactySeen) { G.dactySeen = true; caption('Une machine à écrire ! Marche sur les touches dans l’ordre pour taper « ' + D.word + ' ».', 3.6, 'green'); }
  else caption('La machine à écrire attend un mot : « ' + D.word + ' ».', 2.6, 'green');
}
function tapeLettre(D, k) {
  D.prog++;
  AU.play('tape', D.prog);
  G.score += 60 * D.prog; G.xp += 2;
  while (G.xp >= G.xpNext) { G.xp -= G.xpNext; G.level++; G.xpNext = xpFor(G.level); G.pendingLv++; }
  addText(k.x, k.y - 44, k.ch, C.ink, 30);
  for (let i = 0; i < 6; i++) { const a = rnd(TAU); G.parts.push({ x: k.x, y: k.y, vx: Math.cos(a) * 120, vy: Math.sin(a) * 120, life: 0.35, max: 0.35, size: rnd(2, 3.5), color: C.ink, drag: 4 }); }
  if (D.prog >= D.word.length) { D.ding = DACTY.ding; D.last = null; AU.play('ding'); addText(D.x + 330, D.y - 250, 'ding !', C.gold, 34); }
}
// le retour du chariot : deux grands traits filent de part et d'autre de la machine et biffent tout sur leur passage
function retourChariot(D) {
  D.wave = { t: 0, hit: new Set() };
  G.dactys = (G.dactys || 0) + 1;
  G.p.hp = Math.min(G.p.maxHp, G.p.hp + 1);
  G.score += 600;
  AU.play('retour'); G.cam.shake = Math.max(G.cam.shake, 8);
  caption('Retour du chariot ! Le trait balaie toute la ligne… et biffe ce qu’il touche.', 3.2, 'green');
  if (G.v && typeof voisinSay === 'function') voisinSay('secretariat');
}
function stepRetour(D, dt) {
  const W2 = D.wave;
  W2.t += dt;
  const reach = W2.t * DACTY.waveSpeed;
  if (W2.t < DACTY.waveDur) for (const e of G.enemies) {
    if (e.dead || W2.hit.has(e.id) || Math.abs(e.y - D.y) > DACTY.waveH + e.r || Math.abs(e.x - D.x) > reach) continue;
    W2.hit.add(e.id);
    const s = e.x >= D.x ? 1 : -1;
    hurtEnemy(e, (e.isBoss ? DACTY.bossDmg : DACTY.dmg) * G.S.dmg, 'dacty', s, 0);
    if (!e.isBoss) { e.vx += s * 320; }
    G.dactyKills = (G.dactyKills || 0) + 1;
  }
  if (W2.t >= DACTY.waveDur + DACTY.leave) { G.dacty = null; G.nextDacty = G.t + DACTY.again; }
}
function dactyTarget() {
  const D = G.dacty;
  if (!enSec() || !D || D.wave || D.ding > 0) return null;
  const ch = D.word[D.prog], k = D.keys.find(o => o.ch === ch);
  if (!k) return null;
  // déjà sur la bonne touche (une lettre double, comme dans GOMME) : on en sort d'abord, pour y revenir
  if (D.last === k) return { x: k.x, y: k.y + DACTY.key * 1.1, dacty: true };
  return { x: k.x, y: k.y, dacty: true };
}

/* ----- dessin ----- */
function drawDactylo() {
  const D = G.dacty;
  if (!D || !enSec()) return;
  const out = D.wave ? ease(clamp((D.wave.t - DACTY.waveDur) / DACTY.leave, 0, 1)) : 0, inK = ease(clamp(D.t / 0.5, 0, 1));
  ctx.save(); ctx.globalAlpha = 1 - out;
  ctx.translate(D.x, D.y); ctx.scale(inK, inK); ctx.translate(-D.x, -D.y);
  drawMachineCorps(D);
  drawClavier(D);
  ctx.restore();
  if (D.wave) drawRetour(D);
}
function drawClavier(D) {   // le clavier géant posé sur la page
  const P = DACTY.key, need = D.wave || D.ding > 0 ? null : D.word[D.prog];
  ctx.save(); ctx.fillStyle = 'rgba(46,46,51,0.12)'; ctx.beginPath(); roundRect(D.x - P * 5.4, D.y - P * 1.7, P * 11.4, P * 3.4, 18); ctx.fill();
  ctx.fillStyle = '#3b3f4a'; ctx.beginPath(); roundRect(D.x - P * 5.3, D.y - P * 1.62, P * 11.2, P * 3.2, 16); ctx.fill(); ctx.restore();
  for (const k of D.keys) {
    const want = k.ch === need, dn = k.press * 5;
    ctx.save(); ctx.translate(k.x, k.y + dn);
    if (want) { ctx.fillStyle = C.hl; ctx.globalAlpha = 0.55 + 0.35 * Math.sin(G.time * 7); ctx.beginPath(); ctx.arc(0, 0, P * 0.55, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
    ctx.fillStyle = '#1e2026'; ctx.beginPath(); ctx.arc(0, 4 - dn * 0.6, DACTY.keyIn + 3, 0, TAU); ctx.fill();   // le pied de la touche
    ctx.fillStyle = '#f4efe0'; ctx.strokeStyle = want ? '#c9a23a' : '#8e8a7a'; ctx.lineWidth = want ? 4 : 2.5;
    ctx.beginPath(); ctx.arc(0, 0, DACTY.keyIn, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.restore();
    txt(k.ch, k.x, k.y + dn + 1, 26, { color: want ? C.ink : '#3b3f4a', weight: 700 });
  }
}
function drawMachineCorps(D) {   // la machine : le corps noir, le chariot, le rouleau et la feuille où le mot s'écrit
  const P = DACTY.key, top = D.y - P * 1.62, cx = D.x, sh = -(D.carr - D.word.length / 2) * 26;
  ctx.save(); ctx.lineJoin = 'round';
  ctx.fillStyle = '#2b2e36'; ctx.strokeStyle = '#121418'; ctx.lineWidth = 4;   // le corps, en trapèze
  ctx.beginPath(); ctx.moveTo(cx - P * 5.3, top + 6); ctx.lineTo(cx - P * 4.4, top - 120); ctx.lineTo(cx + P * 4.4, top - 120); ctx.lineTo(cx + P * 5.3, top + 6); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#c9a23a'; ctx.fillRect(cx - 70, top - 70, 140, 8);   // le filet doré
  txt('Plumette', cx, top - 40, 24, { font: FONT_CURSIVE, weight: 400, color: '#e0b84a' });
  // les marteaux en éventail
  ctx.strokeStyle = '#8e96a8'; ctx.lineWidth = 3; ctx.beginPath();
  for (let i = 0; i < 13; i++) { const a = Math.PI + 0.35 + i * 0.2; ctx.moveTo(cx + Math.cos(a) * 120, top - 120 + Math.sin(a) * -40 + 10); ctx.lineTo(cx, top - 150); }
  ctx.stroke();
  ctx.translate(sh, 0);
  ctx.fillStyle = '#fffdf4'; ctx.strokeStyle = C.pencil; ctx.lineWidth = 2;   // la feuille
  ctx.beginPath(); ctx.rect(cx - 210, top - 330, 420, 190); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(80,120,170,0.3)'; ctx.lineWidth = 1; ctx.beginPath(); for (let y = top - 300; y < top - 150; y += 22) { ctx.moveTo(cx - 200, y); ctx.lineTo(cx + 200, y); } ctx.stroke();
  ctx.fillStyle = '#1e2026'; ctx.beginPath(); roundRect(cx - 270, top - 160, 540, 36, 18); ctx.fill();   // le rouleau
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + s * 286, top - 142, 22, 0, TAU); ctx.fill(); }   // les molettes
  ctx.strokeStyle = '#8e96a8'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx - 300, top - 150); ctx.lineTo(cx - 350, top - 200); ctx.lineTo(cx - 380, top - 200); ctx.stroke();   // le levier du retour
  ctx.restore();
  // le mot : les lettres tapées à l'encre, les autres en pointillés
  const n = D.word.length, gap = 40;
  for (let i = 0; i < n; i++) {
    const x = cx + sh + (i - (n - 1) / 2) * gap, y = top - 240;
    if (i < D.prog) txt(D.word[i], x, y, 40, { color: C.ink, weight: 700 });
    else { txt(D.word[i], x, y, 40, { color: C.pencil, weight: 700, alpha: 0.22 }); if (i === D.prog && Math.sin(G.time * 8) > 0) txt('_', x, y + 8, 40, { color: C.red, weight: 700 }); }
  }
  txt('tape :', cx + sh - 170, top - 296, 22, { color: C.pencil, weight: 400 });
}
function drawRetour(D) {   // les deux traits du retour du chariot, et le mot qui s'étire derrière eux
  const W2 = D.wave, k = clamp(W2.t / DACTY.waveDur, 0, 1), reach = Math.min(W2.t, DACTY.waveDur) * DACTY.waveSpeed, a = W2.t < DACTY.waveDur ? 1 : clamp(1 - (W2.t - DACTY.waveDur) / DACTY.leave, 0, 1);
  ctx.save(); ctx.globalAlpha = 0.18 * a; ctx.fillStyle = C.inkLight;
  ctx.fillRect(D.x - reach, D.y - DACTY.waveH, reach * 2, DACTY.waveH * 2);
  ctx.globalAlpha = 0.85 * a; ctx.strokeStyle = C.ink; ctx.lineWidth = 10; ctx.lineCap = 'round';
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(D.x + s * reach, D.y - DACTY.waveH); ctx.lineTo(D.x + s * reach, D.y + DACTY.waveH); ctx.stroke(); }
  ctx.restore();
  if (k < 1) for (const s of [-1, 1]) for (let i = 1; i <= 4; i++) {   // le mot recopié tout le long de la ligne
    const x = D.x + s * reach * i / 4.6;
    txt(D.word, x, D.y - DACTY.waveH * 0.5 + i * 60 - 120, 34, { color: C.ink, weight: 700, alpha: 0.45 * a });
  }
}
// en haut à gauche : le mot à taper
function drawDactyHUD() {
  if (!enSec() || G.state !== 'play' || !G.dacty) return;
  const D = G.dacty, s = U, x = SAFE.l + 22 * s, y = SAFE.t + 92 * s;
  const done = D.ding > 0 || D.wave;
  txt(done ? 'Ding ! Retour du chariot !' : 'La machine à écrire', x, y, 22 * s, { align: 'left', color: SEC_INK, hl: done ? C.hl : undefined });
  let cx = x + 10 * s;
  for (let i = 0; i < D.word.length; i++) {   // les lettres du mot, tapées ou pas
    const typed = i < D.prog, cy = y + 32 * s;
    ctx.save(); ctx.lineWidth = 2 * s; ctx.strokeStyle = typed ? C.ink : C.pencil; if (!typed) ctx.setLineDash([3 * s, 3 * s]);
    ctx.beginPath(); ctx.arc(cx, cy, 11 * s, 0, TAU); ctx.stroke(); ctx.restore();
    txt(D.word[i], cx, cy + 1 * s, 16 * s, { color: typed ? C.ink : C.pencil, alpha: typed ? 1 : 0.5 });
    cx += 26 * s;
  }
  const msg = done ? 'le trait biffe toute la ligne' : 'marche sur la touche ' + D.word[D.prog];
  txt(msg, x, y + 58 * s, 17 * s, { align: 'left', color: C.pencil, weight: 400 });
}
function drawDactyArrow() {
  if (G.state !== 'play' || !enSec()) return;
  const t = dactyTarget();
  if (t) edgeArrow(t.x, t.y);
}
