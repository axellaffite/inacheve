'use strict';
// Le self (itération 42) : à la cantine, le tapis du self se pose sur la page. Des assiettes y défilent ; l'ardoise
// dit le menu du jour (une entrée, un plat, un dessert). Marche sur les bonnes assiettes quand elles passent pour
// remplir ton plateau. Plateau complet : « Bon appétit ! »… et coup de sifflet : « En rang deux par deux ! ».
// Les ratures alentour se mettent en rang, se donnent la main, et restent sages (et fragiles) un moment.

const SELF = { first: 20, again: 24, len: 1300, speed: 120, gap: 190, plateR: 44, done: 0.9, leave: 1.2,
  rangR: 1100, rangMax: 22, slide: 0.9, hold: 4.6, mul: 1.6, step: 92, pairH: 46 };
const PLATS_CANT = [
  [{ name: 'carottes râpées', kind: 'rape', col: '#f08a2a' }, { name: 'betteraves', kind: 'cube', col: '#9b2045' }, { name: 'concombre', kind: 'rond', col: '#9ccf6a' },
    { name: 'tomates', kind: 'rond', col: '#e5483a' }, { name: 'radis', kind: 'rond', col: '#e0607a' }],
  [{ name: 'purée-jambon', kind: 'tas', col: '#f3e2a0', top: '#f2a0a8' }, { name: 'hachis parmentier', kind: 'tas', col: '#e8c27a', top: '#b0602a' },
    { name: 'poisson pané', kind: 'baton', col: '#e0a64a' }, { name: 'coquillettes', kind: 'pates', col: '#f2d78a' }, { name: 'frites', kind: 'baton', col: '#f2c14e' }],
  [{ name: 'yaourt', kind: 'pot', col: '#fffdf4' }, { name: 'compote', kind: 'tas', col: '#e2c36a' }, { name: 'crème au chocolat', kind: 'pot', col: '#6b3e26' },
    { name: 'pomme', kind: 'fruit', col: '#d8433c' }, { name: 'flan', kind: 'tas', col: '#f0c84a', top: '#a0602a' }]
];
const SELF_CATS = ['entrée', 'plat', 'dessert'];

function startSelf(prog) {
  const p = G.p, side = p.y > WORLD.h / 2 ? -1 : 1;
  const S = { x: clamp(p.x, SELF.len / 2 + 120, WORLD.w - SELF.len / 2 - 120), y: clamp(p.y + side * rnd(260, 380), 320, WORLD.h - 260),
    t: 0, menu: PLATS_CANT.map(l => pick(l)), got: [false, false, false], plates: [], n: 0, spawn: SELF.gap / SELF.speed, done: 0, rang: null, end: 0 };
  for (let i = 0; i < clamp(prog | 0, 0, 2); i++) S.got[i] = true;
  // le tapis arrive déjà garni… de plats qui ne sont pas au menu : les bons arrivent par l'entrée du self
  for (let x = S.x - SELF.len / 2 + 60; x < S.x + SELF.len / 2 - 60; x += SELF.gap) S.plates.unshift(selfPlate(S, x, true));
  G.self = S;
  AU.play('selfPose');
  if (!G.selfSeen) { G.selfSeen = true; caption('Le self ! Marche sur les bonnes assiettes quand elles passent : ' + S.menu.map(d => d.name).join(', ') + '.', 4, 'green'); }
  else caption('Le self est ouvert : ' + S.menu.map(d => d.name).join(', ') + '.', 2.8, 'green');
}
// une assiette de plus sur le tapis : une sur deux est au menu (et pas encore prise), les autres au hasard
function selfPlate(S, x, decoy) {
  if (!decoy) S.n++;
  const want = [0, 1, 2].filter(i => !S.got[i]);
  let d;
  if (!decoy && S.n % 2 === 0 && want.length) d = S.menu[want[S.n / 2 % want.length]];
  else d = pick(PLATS_CANT.flat().filter(o => !S.menu.includes(o)));
  return { x, d, taken: 0, wob: rnd(TAU) };
}
const selfWants = (S, d) => S.menu.some((m, i) => m === d && !S.got[i]);
function stepSelf(dt) {
  if (!enCant()) return;
  if (!G.self) { if (G.t >= G.nextSelf && G.state === 'play') startSelf(0); return; }
  const S = G.self, p = G.p;
  S.t += dt;
  if (S.rang) { stepRang(S, dt); return; }
  const x0 = S.x - SELF.len / 2, x1 = S.x + SELF.len / 2;
  for (const pl of S.plates) { pl.x += SELF.speed * dt; if (pl.taken) pl.taken += dt; }
  S.plates = S.plates.filter(pl => pl.x < x1 - 20 && (!pl.taken || pl.taken < 0.4));
  if (S.done) { S.done += dt; if (S.done >= SELF.done) enRang(S); return; }
  S.spawn -= dt;
  if (S.spawn <= 0) { S.spawn = SELF.gap / SELF.speed; S.plates.push(selfPlate(S, x0 + 40)); }
  for (const pl of S.plates) {
    if (pl.taken || (p.x - pl.x) ** 2 + (p.y - S.y) ** 2 > (SELF.plateR + p.r) ** 2) continue;
    const i = S.menu.indexOf(pl.d);
    if (i >= 0 && !S.got[i]) {
      S.got[i] = true; pl.taken = 0.001;
      AU.play('selfPrend', i);
      addText(pl.x, S.y - 70, pl.d.name, C.ink, 28);
      G.score += 300; G.xp += 3;
      while (G.xp >= G.xpNext) { G.xp -= G.xpNext; G.level++; G.xpNext = xpFor(G.level); G.pendingLv++; }
      if (S.got.every(Boolean)) {
        S.done = 0.001; G.plateaux = (G.plateaux || 0) + 1;
        G.p.hp = Math.min(G.p.maxHp, G.p.hp + 1);
        AU.play('bonAppetit'); addText(S.x, S.y - 140, 'Bon appétit !', C.gold, 44);
        caption('Plateau complet : bon appétit ! (et un cœur)', 2.6, 'green');
      }
    } else if (!pl.no) { pl.no = true; AU.play('pasAuMenu'); addText(pl.x, S.y - 64, i >= 0 ? 'déjà pris !' : 'pas au menu !', C.pencil, 22); }
  }
}
// « En rang deux par deux ! » : les ratures proches se mettent en rang au-dessus du tapis, main dans la main
function enRang(S) {
  const p = G.p, R2 = SELF.rangR * SELF.rangR;
  const list = G.enemies.filter(e => !e.dead && !e.isBoss && !e.ghost && !ERRANTES.has(e.type) && (e.x - p.x) ** 2 + (e.y - p.y) ** 2 < R2)
    .sort((a, b) => ((a.x - p.x) ** 2 + (a.y - p.y) ** 2) - ((b.x - p.x) ** 2 + (b.y - p.y) ** 2)).slice(0, SELF.rangMax);
  // le rang se forme tout près de la goutte, du côté opposé au tapis (pour qu'on le voie bien)
  const pairs = Math.ceil(list.length / 2), up = S.y > p.y ? -1 : 1;
  const ry = clamp(p.y + up * 170, 140, WORLD.h - 140), rx0 = clamp(p.x - (pairs - 1) * SELF.step / 2, 80, WORLD.w - 80 - (pairs - 1) * SELF.step);
  S.rang = { t: 0, ry, who: list.map((e, i) => ({ e, fx: e.x, fy: e.y, x: rx0 + Math.floor(i / 2) * SELF.step, y: ry + (i % 2 ? 1 : -1) * SELF.pairH })) };
  for (const r of S.rang.who) { r.e.pin = Math.max(r.e.pin || 0, SELF.slide + SELF.hold); r.e.rang = G.t + SELF.slide + SELF.hold; r.e.vx = 0; r.e.vy = 0; }
  G.rangees = (G.rangees || 0) + list.length;
  AU.play('sifflet'); G.cam.shake = Math.max(G.cam.shake, 6);
  caption(list.length ? '« En rang deux par deux ! » Les ratures se donnent la main… et restent sages.' : '« En rang deux par deux ! » … mais personne n’est là.', 3.2, 'green');
  if (G.v && typeof voisinSay === 'function') voisinSay('cantine');
}
function stepRang(S, dt) {
  const R = S.rang;
  R.t += dt;
  const k = ease(clamp(R.t / SELF.slide, 0, 1));
  for (const r of R.who) if (!r.e.dead && r.e.pin > 0) { r.e.x = lerp(r.fx, r.x, k); r.e.y = lerp(r.fy, r.y, k); }
  if (R.t >= SELF.slide + SELF.hold + SELF.leave) { G.self = null; G.nextSelf = G.t + SELF.again; }
}
const rangMul = e => e.rang && e.rang > G.t ? SELF.mul : 1;
function selfTarget() {
  const S = G.self;
  if (!enCant() || !S || S.done || S.rang) return null;
  const p = G.p;
  let best = null, bd = 1e9;
  for (const pl of S.plates) {
    if (pl.taken || !selfWants(S, pl.d)) continue;
    const lead = clamp(Math.abs(pl.x - p.x) / 300, 0.2, 1.2), x = pl.x + SELF.speed * lead;
    if (x > S.x + SELF.len / 2 - 60) continue;
    const d = Math.hypot(x - p.x, S.y - p.y);
    if (d < bd) { bd = d; best = { x, y: S.y, self: true }; }
  }
  return best || { x: S.x - SELF.len / 2 + 140, y: S.y, self: true };
}

/* ----- dessin ----- */
function drawDish(d, x, y, r, a = 1) {   // une assiette (ou un pot) et ce qu'il y a dedans
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= a;
  if (d.kind === 'pot') {
    ctx.fillStyle = '#fffdf4'; ctx.strokeStyle = C.pencil; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 0, r * 0.75, r * 0.6, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = d.col; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.55, r * 0.42, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#b8bfcc'; ctx.fillRect(r * 0.3, -r * 0.7, r * 0.14, r * 0.7);   // la petite cuillère
    ctx.restore(); return;
  }
  ctx.fillStyle = '#fffdf4'; ctx.strokeStyle = C.pencil; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.8, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(109,109,116,0.4)'; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.7, r * 0.56, 0, 0, TAU); ctx.stroke();
  ctx.fillStyle = d.col; ctx.strokeStyle = 'rgba(46,46,51,0.45)'; ctx.lineWidth = 1.4;
  if (d.kind === 'rape') { ctx.lineWidth = 3; ctx.strokeStyle = d.col; ctx.beginPath(); for (let i = 0; i < 9; i++) { const a = i * 0.7; ctx.moveTo(Math.cos(a) * r * 0.1, Math.sin(a) * r * 0.1); ctx.lineTo(Math.cos(a + 0.6) * r * 0.5, Math.sin(a + 0.6) * r * 0.38); } ctx.stroke(); }
  else if (d.kind === 'rond') for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.32, Math.sin(a) * r * 0.25, r * 0.2, 0, TAU); ctx.fill(); ctx.stroke(); }
  else if (d.kind === 'cube') for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; ctx.fillRect(Math.cos(a) * r * 0.32 - r * 0.11, Math.sin(a) * r * 0.24 - r * 0.11, r * 0.22, r * 0.22); }
  else if (d.kind === 'tas') { ctx.beginPath(); ctx.ellipse(0, -r * 0.05, r * 0.5, r * 0.36, 0, 0, TAU); ctx.fill(); ctx.stroke(); if (d.top) { ctx.fillStyle = d.top; ctx.beginPath(); ctx.ellipse(r * 0.1, -r * 0.15, r * 0.22, r * 0.12, 0.3, 0, TAU); ctx.fill(); } }
  else if (d.kind === 'baton') for (let i = 0; i < 5; i++) { ctx.save(); ctx.rotate(-0.5 + i * 0.25); ctx.fillRect(-r * 0.45, -r * 0.3 + i * r * 0.12, r * 0.9, r * 0.12); ctx.restore(); }
  else if (d.kind === 'pates') { ctx.lineWidth = 3; ctx.strokeStyle = d.col; for (let i = 0; i < 10; i++) { const a = i * 2.4; ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.22, r * 0.1, a, a + 3); ctx.stroke(); } }
  else if (d.kind === 'fruit') { ctx.beginPath(); ctx.arc(0, 0, r * 0.38, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#4f8a32'; ctx.beginPath(); ctx.ellipse(r * 0.12, -r * 0.42, r * 0.14, r * 0.07, -0.5, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function drawSelf() {
  const S = G.self;
  if (!S || !enCant()) return;
  const x0 = S.x - SELF.len / 2, x1 = S.x + SELF.len / 2, inK = ease(clamp(S.t / 0.5, 0, 1));
  const out = S.rang ? ease(clamp((S.rang.t - SELF.slide - SELF.hold) / SELF.leave, 0, 1)) : 0;
  ctx.save(); ctx.globalAlpha = (1 - out) * inK;
  // le tapis : un rail d'inox, ses rouleaux qui tournent
  ctx.fillStyle = 'rgba(46,46,51,0.12)'; ctx.fillRect(x0 - 10, S.y - 46, SELF.len + 20, 104);
  ctx.fillStyle = '#c6ccd8'; ctx.strokeStyle = '#6a7080'; ctx.lineWidth = 4; ctx.fillRect(x0, S.y - 52, SELF.len, 104); ctx.strokeRect(x0, S.y - 52, SELF.len, 104);
  ctx.strokeStyle = 'rgba(106,112,128,0.45)'; ctx.lineWidth = 2; ctx.beginPath();
  const off = (S.t * SELF.speed) % 40;
  for (let x = x0 + off; x < x1; x += 40) { ctx.moveTo(x, S.y - 46); ctx.lineTo(x, S.y + 46); }
  ctx.stroke();
  ctx.fillStyle = '#8e96a8'; ctx.fillRect(x0 - 30, S.y - 70, 30, 140); ctx.fillRect(x1, S.y - 70, 30, 140);
  ctx.restore();
  txt('SELF', x0 - 15, S.y - 100, 30, { color: '#4a5060', weight: 700, alpha: (1 - out) * inK });
  txt('prends un plateau →', x0 + 150, S.y + 92, 24, { color: C.pencil, alpha: 0.7 * (1 - out) * inK });
  txt('bac à vaisselle', x1 - 40, S.y + 92, 22, { color: C.pencil, alpha: 0.6 * (1 - out) * inK });
  const live = !S.done && !S.rang;
  for (const pl of S.plates) {
    const want = live && !pl.taken && selfWants(S, pl.d), a = (1 - out) * inK * (pl.taken ? 1 - pl.taken / 0.4 : 1);
    const y = S.y - (pl.taken ? pl.taken * 120 : 0) + Math.sin(S.t * 6 + pl.wob) * 1.5;
    if (want) { ctx.save(); ctx.fillStyle = C.hl; ctx.globalAlpha = (0.45 + 0.35 * Math.sin(G.time * 7)) * a; ctx.beginPath(); ctx.arc(pl.x, y, SELF.plateR + 10, 0, TAU); ctx.fill(); ctx.restore(); }
    ctx.save(); ctx.globalAlpha = a; drawDish(pl.d, pl.x, y, SELF.plateR - 6); ctx.restore();
    if (want) txt(pl.d.name, pl.x, S.y + 66, 22, { color: C.ink, alpha: a });
  }
  if (S.rang) drawRang(S);
}
function drawRang(S) {   // les ratures en rang deux par deux, qui se donnent la main
  const R = S.rang, k = clamp(R.t / SELF.slide, 0, 1);
  if (k < 1) return;
  const a = clamp((SELF.slide + SELF.hold - R.t) / 0.5, 0, 1);
  ctx.save(); ctx.globalAlpha = 0.7 * a; ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i + 1 < R.who.length; i += 2) {
    const A = R.who[i].e, B = R.who[i + 1].e;
    if (A.dead || B.dead) continue;
    ctx.beginPath(); ctx.moveTo(A.x, A.y + A.r * 0.6); ctx.quadraticCurveTo((A.x + B.x) / 2 + 14, (A.y + B.y) / 2, B.x, B.y - B.r * 0.6); ctx.stroke();
  }
  ctx.restore();
  if (R.who.length) txt('en rang, deux par deux !', R.who[0].x + (Math.ceil(R.who.length / 2) - 1) * SELF.step / 2, R.ry - 110, 30, { color: C.red, alpha: a, rot: -0.03 });
}
// en haut à gauche : le plateau, ses trois cases
function drawSelfHUD() {
  if (!enCant() || G.state !== 'play' || !G.self) return;
  const S = G.self, s = U, x = SAFE.l + 22 * s, y = SAFE.t + 92 * s;
  const done = S.done || S.rang;
  txt(done ? 'Bon appétit !' : 'Le plateau du self', x, y, 22 * s, { align: 'left', color: CANT_INK, hl: done ? C.hl : undefined });
  ctx.save(); ctx.fillStyle = 'rgba(200,170,120,0.35)'; ctx.strokeStyle = '#8a5a30'; ctx.lineWidth = 2 * s;
  ctx.beginPath(); roundRect(x, y + 14 * s, 186 * s, 56 * s, 8 * s); ctx.fill(); ctx.stroke(); ctx.restore();
  for (let i = 0; i < 3; i++) {
    const cx = x + 32 * s + i * 61 * s, cy = y + 42 * s;
    if (S.got[i]) drawDish(S.menu[i], cx, cy, 22 * s);
    else { ctx.save(); ctx.setLineDash([3 * s, 3 * s]); ctx.strokeStyle = C.pencil; ctx.lineWidth = 1.5 * s; ctx.beginPath(); ctx.ellipse(cx, cy, 22 * s, 17 * s, 0, 0, TAU); ctx.stroke(); ctx.restore(); txt(SELF_CATS[i], cx, cy, 14 * s, { color: C.pencil, alpha: 0.7 }); }
  }
  const next = S.got.findIndex(g => !g);
  const msg = done ? 'coup de sifflet : en rang !' : 'il te faut : ' + S.menu[next].name;
  txt(msg, x, y + 88 * s, 17 * s, { align: 'left', color: C.pencil, weight: 400 });
}
function drawSelfArrow() {
  if (G.state !== 'play' || !enCant()) return;
  const t = selfTarget();
  if (t) edgeArrow(t.x, t.y);
}
