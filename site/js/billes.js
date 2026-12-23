'use strict';
// La partie de billes (itération 45) : sur toutes les pages, un rond tracé à la craie sur un carré de terre battue, cinq billes
// de verre dedans, et un gros calot d'agate pour toi. On ne touche pas les billes avec les doigts : on pousse son calot en lui
// courant dedans, il roule, il cogne, et les billes qui sortent du rond sont gagnées. Les cinq gagnées, le sac déborde :
// une pluie de billes part de la goutte dans tous les sens et roule sur les ratures.
// Une mécanique neuve : viser et pousser, avec de vrais chocs (les billes se renvoient l'élan les unes aux autres).
// Les noms commencent par `bil` / `BIL` : `G.billes` est déjà pris par le Boulier de la rentrée, et `calot` par la rature de la récré.

const BIL = { first: 95, firstPouce: 25, again: 60, pose: 1.3, time: 45, d0: 380, d1: 520, edge: 420, R: 150, n: 5,
  rb: 11, rc: 19, mb: 1, mc: 3, rest: 0.92, fric: 1.6, stop: 8, kick: 1.5, vmax: 1100, wall: 0.7,
  hitV: 140, hitCd: 0.3, hitDmg: 5, hitBoss: 2, back: 420, backT: 1.4,
  rainN: 12, rainV: 760, rainT: 4, rainFric: 0.85, rainDmg: 14, rainBoss: 40, fly: 0.55, away: 1.6, key: 'inacheve.billes' };
// les billes de verre : la couleur, son reflet, son ombre, et la torsade de couleur prise dans le verre
const BIL_COULEURS = [
  { c: '#2f8fd8', l: '#bfe5ff', d: '#164a7a', s: '#ffd23f' },
  { c: '#e04a3c', l: '#ffc2b8', d: '#7a1d14', s: '#ffffff' },
  { c: '#33b35a', l: '#c4f2d0', d: '#155a2a', s: '#ff8a3d' },
  { c: '#f2b822', l: '#fff3c0', d: '#8a5e00', s: '#2f6fd8' },
  { c: '#8b55d0', l: '#e2d0ff', d: '#43217a', s: '#5fe0c0' },
  { c: '#ff7fae', l: '#ffdce9', d: '#9a2c58', s: '#ffffff' }
];
const BIL_AGATE = { c: '#c9792b', l: '#ffe6c2', d: '#6b3410', s: '#fff6e6', agate: true };   // le calot d'agate de la goutte
const BIL_PHASES = ['pose', 'joue', 'fin'];
VOISIN_SAYS.bil = ['Pas avec les doigts : avec le calot !', 'Joli coup ! Celle-là, elle est à toi.', 'Tu me prêtes ton calot ?', 'Vise le bord du rond, c’est plus facile !'];

let bilSac = 0;   // le sac de billes, gardé d'une partie à l'autre (jamais en capture)
try { if (!CAPTURE) bilSac = Math.max(0, parseInt(localStorage.getItem(BIL.key), 10) || 0); } catch (e) { bilSac = 0; }
function bilSave() { if (CAPTURE) return; try { localStorage.setItem(BIL.key, String(bilSac)); } catch (e) { /* stockage indisponible : le sac reste en mémoire */ } }

// le rond se trace assez loin, dans la page ; won : combien de billes sont déjà gagnées (pour le montage)
function startBil(won, near) {
  const p = G.p, m = BIL.edge;
  let x = p.x, y = p.y;
  for (let k = 0; k < 30; k++) {
    const a = rnd(TAU), d = near ? near : rnd(BIL.d0, BIL.d1);
    x = clamp(p.x + Math.cos(a) * d, m, WORLD.w - m); y = clamp(p.y + Math.sin(a) * d, m, WORLD.h - m);
    if (Math.hypot(x - p.x, y - p.y) > BIL.R + 140) break;
  }
  const w = clamp(won | 0, 0, BIL.n - 1), c0 = rnd(BIL_COULEURS.length) | 0;
  const balls = [];
  for (let i = 0; i < BIL.n; i++) {   // une croix, comme dans la cour : une au milieu, quatre autour
    const a = i ? (i - 1) / 4 * TAU + rnd(-0.35, 0.35) + 0.4 : 0, d = i ? rnd(52, 78) : 0;
    balls.push({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, vx: 0, vy: 0, r: BIL.rb, m: BIL.mb, rot: rnd(TAU), col: (c0 + i) % BIL_COULEURS.length, st: i < w ? 'sac' : 'in', drop: i * 0.12, t: 0 });
  }
  const ax = p.x - x, ay = p.y - y, al = Math.hypot(ax, ay) || 1;   // le calot attend au bord du rond, du côté de la goutte
  const calot = { x: x + ax / al * (BIL.R + 60), y: y + ay / al * (BIL.R + 60), vx: 0, vy: 0, r: BIL.rc, m: BIL.mc, rot: 0, still: 0 };
  G.bilN = (G.bilN || 0) + 1;
  G.bil = { phase: 'pose', pt: 0, t: 0, x, y, R: BIL.R, balls, calot, won: w, shots: 0, n: G.bilN, end: false, win: false, endT: 0,
    wob: Array.from({ length: 12 }, () => rnd(-1, 1)), bot: { mode: 'place', t: 0, goal: { x: p.x, y: p.y } } };
  AU.play('bilNew');
  if (!G.bilSeen) { G.bilSeen = true; caption('Une partie de billes ! Chasse-les hors du rond…', 3.2, 'hl'); caption('… mais pas avec les doigts : pousse ton calot d’agate !', 3.4, 'hl'); }
  else caption('Une partie de billes dans la cour de la page !', 2.4, 'hl');
}

function stepBil(dt) {
  if (G.nextBil == null) G.nextBil = devoirHas('billes') ? BIL.firstPouce : BIL.first;
  stepBilRain(dt);
  const S = G.bil;
  if (!S) {
    if (G.t >= G.nextBil && G.state === 'play') {
      const busy = G.boss || (G.colo && !G.colo.end) || (G.cerf && G.cerf.phase !== 'pose') || (G.scoub && G.scoub.phase === 'tresse') || (G.coc && G.coc.phase !== 'pose') || (G.cache && G.cache.phase !== 'fin') || jacPlaying() || tacPlaying() || chzPlaying() || chpPlaying() || frtPlaying() || chfPlaying();
      if (busy) G.nextBil = G.t + 6; else startBil();
    }
    return;
  }
  S.t += dt; S.pt += dt;
  for (const b of S.balls) { b.t += dt; if (b.st === 'vole' && b.t >= BIL.fly) b.st = 'sac'; }
  if (S.phase === 'pose') {   // les billes tombent du sac dans le rond, une à une
    for (const b of S.balls) if (b.st === 'in' && b.t >= b.drop && !b.landed) { b.landed = true; AU.play('bilClac', 3 + (b.col % 4)); }
    if (S.pt >= BIL.pose) { Object.assign(S, { phase: 'joue', pt: 0 }); if (!G.bilAimSeen) { G.bilAimSeen = true; caption('Cours dans ton calot : il file droit devant toi', 3.2, 'green'); } }
    return;
  }
  if (S.phase === 'joue') {
    const sub = 2;
    for (let i = 0; i < sub; i++) bilPhysics(S, dt / sub);
    bilCalotBack(S, dt);
    bilBot(S, dt);
    if (S.pt >= BIL.time) bilBell(S);
    return;
  }
  if (S.phase === 'fin') {
    bilPhysics(S, dt);
    S.endT += dt;
    if (S.endT >= BIL.away) G.bil = null;
  }
}

/* ----- la physique : des billes qui roulent, freinent et se cognent ----- */
function bilBodies(S) { return [S.calot].concat(S.balls.filter(b => b.st === 'in')); }
function bilPhysics(S, dt) {
  const bodies = bilBodies(S), p = G.p, c = S.calot;
  if (S.phase === 'joue') bilKick(S, p, c);
  for (const o of bodies) {
    const v = Math.hypot(o.vx, o.vy);
    if (v > BIL.vmax) { o.vx *= BIL.vmax / v; o.vy *= BIL.vmax / v; }
    const f = Math.exp(-BIL.fric * dt), nv = Math.max(0, v * f - BIL.stop * dt);   // le roulement freine, puis la bille s'arrête net
    if (v > 0) { o.vx *= nv / v; o.vy *= nv / v; }
    o.x += o.vx * dt; o.y += o.vy * dt;
    o.rot += nv * dt / o.r;
    if (o.x < o.r || o.x > WORLD.w - o.r) { o.x = clamp(o.x, o.r, WORLD.w - o.r); o.vx *= -BIL.wall; }   // le bord de la page renvoie
    if (o.y < o.r || o.y > WORLD.h - o.r) { o.y = clamp(o.y, o.r, WORLD.h - o.r); o.vy *= -BIL.wall; }
  }
  for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) {
    const hit = bilCollide(bodies[i], bodies[j]);
    if (hit > 60) AU.play('bilClac', Math.min(9, Math.round(hit / 120)));
  }
  for (const o of bodies) bilHitEnemies(o, o === c ? 1 : 0.5);
  if (S.phase !== 'joue') return;
  for (const b of S.balls) if (b.st === 'in' && Math.hypot(b.x - S.x, b.y - S.y) > S.R + b.r) bilGagne(S, b);
}
// un choc entre deux billes : on les décolle, puis elles s'échangent l'élan (le calot pèse trois billes)
function bilCollide(a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), m = a.r + b.r;
  if (d >= m || d === 0) return 0;
  const nx = dx / d, ny = dy / d, over = m - d, ia = 1 / a.m, ib = 1 / b.m, sum = ia + ib;
  a.x -= nx * over * ia / sum; a.y -= ny * over * ia / sum; b.x += nx * over * ib / sum; b.y += ny * over * ib / sum;
  const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
  if (rv >= 0) return 0;
  const j = -(1 + BIL.rest) * rv / sum;
  a.vx -= j * ia * nx; a.vy -= j * ia * ny; b.vx += j * ib * nx; b.vy += j * ib * ny;
  return -rv;
}
// la goutte pousse le calot : il part plus vite qu'elle, entre la direction du choc et celle de sa course
// (c'est plus facile à viser qu'un vrai choc de billes) ; les billes, elle passe dessus sans les toucher
function bilKickDir(p, nx, ny) {
  const ps = Math.hypot(p.vx, p.vy);
  if (ps < 60) return [nx, ny];
  const kx = nx + p.vx / ps, ky = ny + p.vy / ps, kl = Math.hypot(kx, ky) || 1;
  return [kx / kl, ky / kl];
}
function bilKick(S, p, c) {
  const dx = c.x - p.x, dy = c.y - p.y, d = Math.hypot(dx, dy) || 1, m = p.r + c.r + 2;
  if (d >= m) return;
  const nx = dx / d, ny = dy / d, [kx, ky] = bilKickDir(p, nx, ny);
  c.x = p.x + nx * m; c.y = p.y + ny * m;
  const pv = p.vx * kx + p.vy * ky, cv = c.vx * kx + c.vy * ky, want = Math.max(40, pv * BIL.kick);
  if (cv >= want) return;
  c.vx += (want - cv) * kx; c.vy += (want - cv) * ky;
  if (want > 160 && S.t - (S.kickT || -9) > 0.35) { S.kickT = S.t; S.shots++; AU.play('bilTic', Math.min(9, Math.round(want / 130))); }
}
// une bille lancée qui roule sur une rature la cogne (et rebondit) : le calot frappe fort, les petites billes moins
function bilHitEnemies(o, k) {
  const v = Math.hypot(o.vx, o.vy);
  if (v < BIL.hitV) return;
  query(o.x, o.y, o.r + 60, tmpA);
  for (const e of tmpA) {
    if (e.dead || e.ghost) continue;
    const dx = e.x - o.x, dy = e.y - o.y, d = Math.hypot(dx, dy) || 1;
    if (d > e.r + o.r) continue;
    const nx = dx / d, ny = dy / d, vn = o.vx * nx + o.vy * ny;
    if (vn > 0) { o.vx -= (1 + BIL.wall) * vn * nx; o.vy -= (1 + BIL.wall) * vn * ny; }   // la bille rebondit sur la rature
    if (e.bilCd > G.t) continue;
    e.bilCd = G.t + BIL.hitCd;
    hurtEnemy(e, (BIL.hitDmg + v / 60) * k * (e.isBoss ? BIL.hitBoss : 1) * G.S.dmg, 'bille');
    AU.play('bilClac', 2);
    if (e.dead) { G.bilKills = (G.bilKills || 0) + 1; continue; }
    if (!e.isBoss && !ERRANTES.has(e.type)) { e.vx += nx * v * 0.5; e.vy += ny * v * 0.5; }
  }
}
// trop loin, arrêté : le calot revient tout seul au bord du rond, du côté de la goutte
function bilCalotBack(S, dt) {
  const c = S.calot, far = Math.hypot(c.x - S.x, c.y - S.y) > S.R + BIL.back, slow = Math.hypot(c.vx, c.vy) < 30;
  c.still = far && slow ? c.still + dt : 0;
  if (c.still < BIL.backT) return;
  const p = G.p, ax = p.x - S.x, ay = p.y - S.y, al = Math.hypot(ax, ay) || 1;
  splat(c.x, c.y, 16, BIL_AGATE.c, 0.1, 3);
  Object.assign(c, { x: S.x + ax / al * (S.R + 60), y: S.y + ay / al * (S.R + 60), vx: 0, vy: 0, still: 0 });
  addText(c.x, c.y - 30, 'le calot revient', C.pencil, 20);
  AU.play('bilTic', 1);
}

/* ----- gagner ----- */
function bilGagne(S, b) {
  b.st = 'vole'; b.t = 0; b.fx = b.x; b.fy = b.y;
  S.won++; bilSac++; bilSave();
  G.score += 100; bilXp(4);
  AU.play('bilGagne', S.won);
  addText(b.x, b.y - 28, 'gagnée !', BIL_COULEURS[b.col].d, 24);
  if (S.won >= BIL.n) bilWin(S);
  else caption('Gagnée ! ' + S.won + ' / ' + BIL.n, 1.6, 'green');
}
function bilXp(n) {
  G.xp += n;
  while (G.xp >= G.xpNext) { G.xp -= G.xpNext; G.level++; G.xpNext = xpFor(G.level); G.pendingLv++; }
}
// les cinq gagnées : un cœur, et le sac déborde, une pluie de billes part de la goutte dans tous les sens
function bilWin(S) {
  const p = G.p;
  G.bilParties = (G.bilParties || 0) + 1; G.score += 600; bilXp(14);
  if (p.hp < p.maxHp) { p.hp++; addText(p.x, p.y - 40, '+ un cœur', C.red, 26); }
  AU.play('bilWin'); G.cam.shake = Math.max(G.cam.shake, 5);
  caption('Toutes gagnées ! Le sac déborde… pluie de billes !', 3.2, 'hl');
  caption('Dans ton sac : ' + bilSac + ' bille' + (bilSac > 1 ? 's' : ''), 2.6, 'green');
  G.bilRainN = (G.bilRainN || 0) + 1;
  const off = rnd(TAU), rain = [];
  for (let i = 0; i < BIL.rainN; i++) {
    const a = off + i / BIL.rainN * TAU, v = BIL.rainV * rnd(0.85, 1.1);
    rain.push({ x: p.x + Math.cos(a) * 20, y: p.y + Math.sin(a) * 20, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: BIL.rb + 2, m: 1, rot: rnd(TAU), col: i % BIL_COULEURS.length, t: -i * 0.02, id: G.bilRainN * 100 + i });
  }
  G.bilRain = (G.bilRain || []).concat(rain);
  Object.assign(S, { phase: 'fin', endT: 0, win: true, end: true });
  G.nextBil = G.t + (devoirHas('billes') ? BIL.again / 2 : BIL.again);
  voisinSay('bil');
}
// le temps est écoulé : « Driiing ! », la récré est finie
function bilBell(S) {
  AU.play('bilFin');
  caption('Driiing ! La partie est finie : ' + S.won + ' bille' + (S.won > 1 ? 's' : '') + ' gagnée' + (S.won > 1 ? 's' : ''), 3, 'pink');
  if (bilSac) caption('Dans ton sac : ' + bilSac + ' bille' + (bilSac > 1 ? 's' : ''), 2.4, 'green');
  Object.assign(S, { phase: 'fin', endT: 0, win: false, end: true });
  G.nextBil = G.t + (devoirHas('billes') ? BIL.again / 2 : BIL.again);
}
// la pluie de billes : de vraies billes qui roulent, rebondissent sur le bord de la page et cognent les ratures
function stepBilRain(dt) {
  if (!G.bilRain || !G.bilRain.length) return;
  for (const o of G.bilRain) {
    o.t += dt;
    if (o.t < 0) continue;
    const f = Math.exp(-BIL.rainFric * dt);
    o.vx *= f; o.vy *= f;
    o.x += o.vx * dt; o.y += o.vy * dt; o.rot += Math.hypot(o.vx, o.vy) * dt / o.r;
    if (o.x < o.r || o.x > WORLD.w - o.r) { o.x = clamp(o.x, o.r, WORLD.w - o.r); o.vx *= -BIL.wall; }
    if (o.y < o.r || o.y > WORLD.h - o.r) { o.y = clamp(o.y, o.r, WORLD.h - o.r); o.vy *= -BIL.wall; }
    const v = Math.hypot(o.vx, o.vy);
    if (v < 60) continue;
    query(o.x, o.y, o.r + 60, tmpA);
    for (const e of tmpA) {
      if (e.dead || e.ghost) continue;
      const dx = e.x - o.x, dy = e.y - o.y, d = Math.hypot(dx, dy) || 1;
      if (d > e.r + o.r) continue;
      const nx = dx / d, ny = dy / d, vn = o.vx * nx + o.vy * ny;
      if (vn > 0) { o.vx -= (1 + BIL.wall) * vn * nx; o.vy -= (1 + BIL.wall) * vn * ny; }
      if (e.bilRain === o.id && e.bilCd > G.t) continue;
      e.bilRain = o.id; e.bilCd = G.t + BIL.hitCd;
      hurtEnemy(e, (e.isBoss ? BIL.rainBoss : BIL.rainDmg) * G.S.dmg, 'bille');
      AU.play('bilClac', 6);
      if (e.dead) { G.bilKills = (G.bilKills || 0) + 1; continue; }
      if (!e.isBoss && !ERRANTES.has(e.type)) { e.vx += nx * 260; e.vy += ny * 260; }
    }
    for (const b of G.ebul) if ((b.x - o.x) ** 2 + (b.y - o.y) ** 2 < (o.r + 10) ** 2) b.life = 0;   // les billes avalent les coups ennemis
  }
  G.bilRain = G.bilRain.filter(o => o.t < BIL.rainT);
}

/* ----- le pilote : il se place derrière le calot, dans l'axe de la bille visée, puis lui court dedans ----- */
// la bille visée : celle qui sortira le plus facilement ; on vise le « point fantôme » pour qu'elle parte vers le bord du rond
function bilAim(S) {
  const c = S.calot, sp = Math.hypot(c.vx, c.vy), cx = c.x + c.vx / BIL.fric, cy = c.y + c.vy / BIL.fric;   // là où le calot s'arrêtera
  let best = null, bd = 1e9;
  for (const b of S.balls) {
    if (b.st !== 'in') continue;
    const d = Math.hypot(b.x - cx, b.y - cy) + 1.2 * (S.R - Math.hypot(b.x - S.x, b.y - S.y));
    if (d < bd) { bd = d; best = b; }
  }
  if (!best) return null;
  let ux = best.x - S.x, uy = best.y - S.y, ul = Math.hypot(ux, uy);
  const tx = best.x - cx, ty = best.y - cy, tl = Math.hypot(tx, ty) || 1;
  if (ul < 20) { ux = tx / tl; uy = ty / tl; } else { ux /= ul; uy /= ul; }
  const gx = best.x - ux * (BIL.rb + BIL.rc), gy = best.y - uy * (BIL.rb + BIL.rc);   // où doit être le calot au moment du choc
  let ax = gx - cx, ay = gy - cy, al = Math.hypot(ax, ay) || 1;
  ax /= al; ay /= al;
  if (ax * ux + ay * uy < 0.25) { ax = tx / tl; ay = ty / tl; al = tl; }   // trop coupé : on tape droit dedans
  return { b: best, cx, cy, ax, ay, dist: al, moving: sp > 70 };
}
function bilBot(S, dt) {
  const B = S.bot, p = G.p, A = bilAim(S);
  if (!A) return;
  const back = BIL.rc + p.r + 34, px = A.cx - A.ax * back, py = A.cy - A.ay * back;
  B.t += dt;
  if (B.mode === 'shoot') {   // on court droit dans le calot, un peu au-delà
    B.goal.x = S.calot.x + B.ax * 160; B.goal.y = S.calot.y + B.ay * 160;
    if (B.t > 0.55 || Math.hypot(S.calot.vx, S.calot.vy) > 150) { B.mode = 'place'; B.t = 0; }
    return;
  }
  const rx = p.x - A.cx, ry = p.y - A.cy, ahead = rx * A.ax + ry * A.ay;
  if (ahead > -(BIL.rc + p.r) && Math.hypot(rx, ry) < 260) {   // on est du mauvais côté : on fait le tour sans toucher le calot
    const side = rx * -A.ay + ry * A.ax >= 0 ? 1 : -1, o = BIL.rc + p.r + 70;
    B.goal.x = A.cx - A.ay * side * o - A.ax * 50; B.goal.y = A.cy + A.ax * side * o - A.ay * 50;
  } else { B.goal.x = px; B.goal.y = py; }
  B.goal.x = clamp(B.goal.x, 20, WORLD.w - 20); B.goal.y = clamp(B.goal.y, 20, WORLD.h - 20);
  const along = -(rx * A.ax + ry * A.ay), perp = Math.abs(rx * -A.ay + ry * A.ax);   // bien dans l'axe, juste derrière le calot
  if (!A.moving && perp < 9 && Math.abs(along - back) < 22) { B.mode = 'shoot'; B.t = 0; B.ax = A.ax; B.ay = A.ay; B.dash = A.dist > 230; B.goal.x = S.calot.x + A.ax * 160; B.goal.y = S.calot.y + A.ay * 160; }
}
const bilRun = () => G.bil && G.bil.phase === 'joue' ? G.bil.bot.goal : null;
const bilPulls = rn => !!G.bil && rn === G.bil.bot.goal;
// tout près du point de tir, ou en plein tir : on y va droit, sans détour (et on ralentit en arrivant)
function bilGoing() {
  const S = G.bil; if (!S || S.phase !== 'joue') return null;
  const B = S.bot, p = G.p, dx = B.goal.x - p.x, dy = B.goal.y - p.y, d = Math.hypot(dx, dy);
  if (B.mode === 'shoot') {   // droit dans l'axe du tir, pas vers le centre du calot (sinon le petit écart de placement dévie le coup)
    return { x: B.ax, y: B.ay, dash: !!B.dash && B.t < 0.1 && p.dashCd <= 0 };
  }
  if (d < 140) { const dd = Math.max(46, d); return { x: dx / dd, y: dy / dd, dash: false }; }
  return null;
}

/* ----- dessin ----- */
// une bille de verre : l'ombre, le verre en dégradé, la torsade qui tourne quand elle roule, et le reflet de la fenêtre
function drawBille(x, y, r, col, rot, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = o.alpha === undefined ? 1 : o.alpha;
  if (!o.noShadow) { ctx.fillStyle = 'rgba(46,46,51,0.18)'; ctx.beginPath(); ctx.ellipse(r * 0.3, r * 0.6, r * 0.95, r * 0.45, 0, 0, TAU); ctx.fill(); }
  const g = ctx.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.1, 0, 0, r);
  g.addColorStop(0, col.l); g.addColorStop(0.45, col.c); g.addColorStop(1, col.d);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r * 0.94, 0, TAU); ctx.clip();
  ctx.rotate(rot); ctx.fillStyle = col.s; ctx.globalAlpha *= col.agate ? 0.55 : 0.85;
  const sq = 0.35 + 0.65 * Math.abs(Math.cos(rot * 0.6));   // la torsade se tourne vers nous, puis de profil
  for (const s of col.agate ? [-0.55, 0, 0.55] : [1]) {
    ctx.save(); ctx.translate(0, s * r); ctx.scale(1, sq);
    ctx.beginPath(); ctx.moveTo(-r * 0.95, 0); ctx.quadraticCurveTo(0, -r * (col.agate ? 0.22 : 0.42), r * 0.95, 0); ctx.quadraticCurveTo(0, r * (col.agate ? 0.22 : 0.42), -r * 0.95, 0); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.ellipse(-r * 0.36, -r * 0.42, r * 0.3, r * 0.16, -0.6, 0, TAU); ctx.fill();
  ctx.strokeStyle = col.d; ctx.globalAlpha *= 0.6; ctx.lineWidth = Math.max(1, r * 0.08); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
  ctx.restore();
}
// le rond : un carré de terre battue, un cercle à la craie un peu tremblé, et les billes (sous la goutte et les ratures)
function drawBilRond() {
  if (G.bilRain && G.bilRain.length) for (const o of G.bilRain) if (o.t >= 0) drawBille(o.x, o.y, o.r, BIL_COULEURS[o.col], o.rot, { alpha: clamp((BIL.rainT - o.t) / 0.6, 0, 1) });
  const S = G.bil; if (!S) return;
  const a = S.phase === 'pose' ? Math.min(1, S.pt * 3) : S.phase === 'fin' ? clamp(1 - S.endT / BIL.away, 0, 1) : 1;
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(196,160,104,0.24)';   // la terre battue : six ronds fondus en une seule tache
  ctx.beginPath();
  for (let i = 0; i < 6; i++) { const t = i / 6 * TAU, x = S.x + Math.cos(t) * 40 * S.wob[i], y = S.y + Math.sin(t) * 30 * S.wob[i + 6], r = S.R + 54 + 14 * S.wob[i]; ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); }
  ctx.fill();
  ctx.fillStyle = 'rgba(150,118,72,0.08)'; ctx.beginPath(); ctx.arc(S.x, S.y, S.R - 6, 0, TAU); ctx.fill();   // un peu plus tassée dans le rond
  const ring = w => {
    ctx.beginPath();
    for (let i = 0; i <= 48; i++) { const t = i / 48 * TAU, rr = S.R + 4 * Math.sin(t * 3 + S.wob[0] * 3) + 3 * Math.sin(t * 5 + S.wob[1] * 2) + w; i ? ctx.lineTo(S.x + Math.cos(t) * rr, S.y + Math.sin(t) * rr) : ctx.moveTo(S.x + Math.cos(t) * rr, S.y + Math.sin(t) * rr); }
    ctx.closePath();
  };
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(110,92,64,0.35)'; ctx.lineWidth = 11; ring(0); ctx.stroke();   // le trait de craie sur la terre
  ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 6; ctx.setLineDash([22, 4, 9, 3]); ring(0); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2; ctx.setLineDash([5, 9]); ring(5); ctx.stroke(); ctx.setLineDash([]);
  ctx.restore();
  txt('le rond', S.x, S.y + S.R + 34, 22, { color: 'rgba(110,92,64,0.8)', alpha: a, weight: 400 });
  for (const b of S.balls) {
    if (b.st !== 'in') continue;
    const fall = S.phase === 'pose' ? clamp((b.t - b.drop) / 0.35, 0, 1) : 1;
    if (fall <= 0) continue;
    const hop = (1 - fall) * 90 + Math.abs(Math.sin(fall * Math.PI * 2)) * (1 - fall) * 20;
    drawBille(b.x, b.y - hop, b.r, BIL_COULEURS[b.col], b.rot, { alpha: a });
  }
  const c = S.calot;
  if (S.phase !== 'fin' || !S.win) drawBille(c.x, c.y, c.r, BIL_AGATE, c.rot, { alpha: a });
}
// au-dessus : la ligne de visée, les billes gagnées qui sautent dans le sac, et le compte au-dessus de la goutte
function drawBil() {
  const S = G.bil; if (!S) return;
  const p = G.p, c = S.calot;
  if (S.phase === 'joue') {
    const dx = c.x - p.x, dy = c.y - p.y, d = Math.hypot(dx, dy);
    if (d < 170) {   // la visée : là où partira le calot si on lui court dedans tout droit
      const k = clamp((170 - d) / 80, 0, 1), [nx, ny] = bilKickDir(p, dx / (d || 1), dy / (d || 1));
      ctx.save(); ctx.globalAlpha = 0.5 * k; ctx.strokeStyle = C.graphite; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
      ctx.setLineDash([3, 11]); ctx.lineDashOffset = -G.time * 40;
      ctx.beginPath(); ctx.moveTo(c.x + nx * (c.r + 6), c.y + ny * (c.r + 6)); ctx.lineTo(c.x + nx * 230, c.y + ny * 230); ctx.stroke(); ctx.setLineDash([]);
      ctx.restore();
    }
  }
  for (const b of S.balls) {   // la bille gagnée saute en cloche jusque dans la goutte
    if (b.st !== 'vole') continue;
    const k = Math.min(1, b.t / BIL.fly);
    const e = ease(k);
    drawBille(lerp(b.fx, p.x, e), lerp(b.fy, p.y, e) - Math.sin(k * Math.PI) * 110, b.r * (1 - 0.4 * k), BIL_COULEURS[b.col], b.rot + k * 9, { noShadow: true });
  }
  if (S.phase !== 'joue') return;
  const n = BIL.n, gap = 17, x0 = p.x - (n - 1) * gap / 2, y0 = p.y - 52;   // le sac : les billes gagnées, et les places vides
  S.balls.forEach((b, i) => {
    const x = x0 + i * gap;
    if (b.st === 'sac') drawBille(x, y0, 7, BIL_COULEURS[b.col], 0, { noShadow: true });
    else { ctx.save(); ctx.strokeStyle = C.pencil; ctx.globalAlpha = 0.6; ctx.lineWidth = 1.4; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.arc(x, y0, 6.5, 0, TAU); ctx.stroke(); ctx.restore(); }
  });
  const left = clamp(1 - S.pt / BIL.time, 0, 1);   // le temps qui reste avant la sonnerie
  ctx.save(); ctx.strokeStyle = left < 0.25 ? C.red : C.gold; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(p.x - 34, p.y + 40); ctx.lineTo(p.x - 34 + 68 * left, p.y + 40); ctx.stroke(); ctx.restore();
}
function drawBilArrow() {
  if (G.state !== 'play') return;
  const S = G.bil; if (S && S.phase === 'joue') edgeArrow(S.calot.x, S.calot.y);
}
