'use strict';

// La calculatrice (itération 39) : la sixième machine égarée. Elle tape un nombre sur ses touches, puis l'affiche en grand
// sur la page, en chiffres à sept bâtons comme sur son écran. Les bâtons allumés brûlent la goutte… et divisent par deux
// les ratures qui se trouvent dessous. Biffée, elle affiche 0,7734, se retourne et dit bonjour (hELLO, à l'envers).
const CALET = { at: 120, stay: 32, dist: 290, warn: 1.15, lit: 0.55, fade: 0.45, cycle: 2.2, first: 1.4, L: 190, T: 34,
  max: 3, killHp: 8, bossDmg: 40, deathR: 520, flip: 1.25, hello: 2.6, again: 24 };
ETYPES.calculette = { r: 40, hp: 66, speed: 70, dmg: 1, xp: 30, agil: 1.8 };
const CALET_BODY = '#3b3f4a', CALET_LCD = '#b7c79a', CALET_SEG = '#26331f', CALET_KEY = '#e0893a', CALET_SUN = '#4a3324';
ERRANTES.add('calculette');
PHOTO_NOCOPY.add('calculette');
VOISIN_SAYS.calculette = ['Hé ! Elle m’a mis un sept sur la tête !', 'Pas de calculatrice en calcul mental !', 'Combien font deux gouttes divisées par deux ?'];

// les sept bâtons a, b, c, d, e, f, g : en unités de L, x de -0,5 à 0,5 et y de -1 (en haut) à 1 (en bas)
const SEG7 = [[-0.5, -1, 0.5, -1], [0.5, -1, 0.5, 0], [0.5, 0, 0.5, 1], [-0.5, 1, 0.5, 1], [-0.5, 0, -0.5, 1], [-0.5, -1, -0.5, 0], [-0.5, 0, 0.5, 0]];
const DIGIT7 = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'].map(s => [...'abcdefg'].map(ch => s.includes(ch)));
const CALET_DIGITS = [0, 2, 3, 4, 5, 6, 8, 9, 2, 3, 5, 6, 8, 9, 7, 1];   // les chiffres qu'elle aime taper (le 1 et le 7 sont rares : trop peu de bâtons)
const caletGap = L => L * 1.5;   // d'un chiffre au suivant

function stepCalet() {
  const at = G.caletAt || (devoirHas('calculette') ? 20 : CALET.at);
  if (!G.caletDone && G.t >= at && !G.boss && !G.bossDefeated) {
    G.caletDone = true;
    spawnCalet();
  }
}
function spawnCalet(x, y) {
  const e = x === undefined ? spawnAround('calculette') : spawnEnemy('calculette', x, y);
  e.hp = e.maxHp = ETYPES.calculette.hp * (1 + G.t / 190) * (1 + 0.15 * CH().scale);
  e.pt = CALET.first; e.life = 0; e.shots = 0; e.num = null; e.shown = 0; e.keyI = -1; e.keyT = 0;
  AU.play('caletArrive');
  if (!G.caletSeen) { G.caletSeen = true; caption('Bip bip ! Une calculatrice s’est échappée du bureau !', 3.6, 'pink'); caption('Elle affiche ses chiffres en grand : ne reste pas sur un bâton allumé !', 3.8, 'hl'); }
  else caption('La calculatrice est de retour !', 2.6, 'pink');
  return e;
}
// elle part d'elle-même, ou on la biffe : avec la consigne « Calculatrice autorisée », elle revient
function caletGone() { if (devoirHas('calculette')) { G.caletDone = false; G.caletAt = G.t + CALET.again; } }

// le nombre qu'elle va afficher : un chiffre, puis deux, puis trois ; un bâton allumé passe par la goutte
function caletNumber(e) {
  const n = Math.min(CALET.max, 1 + Math.floor(e.shots / 2)), ds = [];
  for (let i = 0; i < n; i++) ds.push(CALET_DIGITS[Math.floor(rnd(CALET_DIGITS.length))]);
  const k = Math.floor(rnd(n)), on = SEG7.map((s, j) => j).filter(j => DIGIT7[ds[k]][j]), j = on[Math.floor(rnd(on.length))], s = SEG7[j];
  const L = CALET.L, ax = ((k - (n - 1) / 2) * caletGap(L) / L + (s[0] + s[2]) / 2) * L, ay = (s[1] + s[3]) / 2 * L;
  const N = { ds, ax, ay, x: G.p.x - ax, y: G.p.y - ay, t: 0, state: 'warn', from: e, hitP: false, said: false };
  caletFollow(N, 1);
  return N;
}
function caletFollow(N, k) {
  const tx = clamp(G.p.x + G.p.vx * 0.25, 120, WORLD.w - 120) - N.ax, ty = clamp(G.p.y + G.p.vy * 0.25, 120, WORLD.h - 120) - N.ay;
  N.x = lerp(N.x, tx, k); N.y = lerp(N.y, ty, k);
}
// les bâtons allumés d'un nombre, en coordonnées de la page
function caletSegs(N) {
  const L = CALET.L, n = N.ds.length, out = [];
  for (let i = 0; i < n; i++) {
    const cx = N.x + (i - (n - 1) / 2) * caletGap(L);
    for (let j = 0; j < 7; j++) if (DIGIT7[N.ds[i]][j]) { const s = SEG7[j]; out.push([cx + s[0] * L, N.y + s[1] * L, cx + s[2] * L, N.y + s[3] * L]); }
  }
  return out;
}
const caletDist = (segs, x, y) => segs.reduce((m, s) => Math.min(m, segDist(x, y, s[0], s[1], s[2], s[3])), Infinity);

function stepCaletEnemy(e, dt, dx, dy, d, slow, hid) {
  e.pt -= dt; e.life += dt; e.keyT = Math.max(0, e.keyT - dt);
  const want = clamp((d - CALET.dist) / 120, -0.6, 1);
  let mx = (dx / d * want - dy / d * 0.45) * e.speed * slow, my = (dy / d * want + dx / d * 0.45) * e.speed * slow;
  if (e.phase === 'walk') {
    if (e.life > CALET.stay) { e.phase = 'leave'; e.pt = 1.2; e.ghost = true; caption('Plus de soleil sur son panneau : la calculatrice s’éteint.', 2.8, 'hl'); AU.play('caletOff'); }
    else if (e.pt <= 0 && d < 720 && !hid) {
      e.phase = 'type'; e.num = caletNumber(e); e.shown = 0; e.shots++;
      G.digits.push(e.num);
    }
  } else if (e.phase === 'type') {   // elle tape son nombre, touche après touche, pendant que le nombre se dessine sur la page
    mx *= 0.25; my *= 0.25;
    const N = e.num, n = N.ds.length, want2 = Math.min(n, Math.floor(N.t / CALET.warn * (n + 1)));
    if (want2 > e.shown) { e.shown = want2; e.keyI = Math.floor(rnd(16)); e.keyT = 0.16; AU.play('caletBip', N.ds[e.shown - 1]); }
    if (N.state !== 'warn') { e.phase = 'show'; e.pt = CALET.lit; }
  } else if (e.phase === 'show') {
    mx = 0; my = 0;
    if (e.pt <= 0) { e.phase = 'walk'; e.pt = CALET.cycle; e.num = null; e.shown = 0; }
  } else if (e.phase === 'leave') {
    mx *= -2; my *= -2;
    if (e.pt <= 0) { e.dead = true; caletGone(); }
  }
  MV.x = mx; MV.y = my; MV.agil = 2;
}

// les nombres affichés sur la page : l'annonce (le nombre suit encore la goutte un moment), les bâtons allumés, puis le fondu
function stepCaletFx(dt) {
  for (const N of G.digits) {
    N.t += dt;
    if (N.state === 'warn') {
      if (N.from.dead) { N.state = 'gone'; continue; }
      if (N.t < CALET.warn * 0.55) caletFollow(N, Math.min(1, dt * 3));
      if (N.t >= CALET.warn) { N.state = 'lit'; N.t = 0; N.segs = caletSegs(N); caletLight(N); }
    } else if (N.state === 'lit') {
      const p = G.p;
      if (!N.hitP && p.dashT <= 0 && caletDist(N.segs, p.x, p.y) < CALET.T / 2 + p.r * 0.45) { N.hitP = true; hurtPlayer(1, p.x - 1, p.y - 1); if (!G.caletHitSeen) { G.caletHitSeen = true; caption('Aïe, un bâton allumé ! Sors du chiffre pendant qu’il s’écrit.', 3, 'pink'); } }
      if (G.v && !N.said && caletDist(N.segs, G.v.x, G.v.y) < CALET.T) { N.said = true; voisinSay('calculette'); }
      if (N.t >= CALET.lit) { N.state = 'fade'; N.t = 0; }
    } else if (N.state === 'fade' && N.t >= CALET.fade) N.state = 'gone';
  }
  if (G.digits.length) G.digits = G.digits.filter(N => N.state !== 'gone');
  for (const h of G.hellos) { h.t += dt; if (!h.done && h.t >= CALET.flip) { h.done = true; caletHelloWave(h); } }
  if (G.hellos.length) G.hellos = G.hellos.filter(h => h.t < CALET.flip + CALET.hello);
}
// les bâtons s'allument : les ratures dessous sont divisées par deux (les plus petites n'y survivent pas)
function caletLight(N) {
  G.calets = (G.calets || 0) + 1;
  const L = CALET.L, n = N.ds.length;
  query(N.x, N.y, n * caletGap(L) / 2 + L + 60, tmpB);
  let k = 0;
  for (const o of tmpB) if (caletDivide(o, caletDist(N.segs, o.x, o.y) < CALET.T / 2 + o.r * 0.6)) k++;
  if (k && !G.divSeen) { G.divSeen = true; caption(k > 1 ? k + ' ratures divisées par deux !' : 'Une rature divisée par deux !', 2.6, 'green'); }
  AU.play('caletLit'); G.cam.shake = Math.max(G.cam.shake, 5);
  for (const s of N.segs) for (let i = 0; i < 3; i++) { const u = rnd(), a = rnd(TAU), sp = rnd(40, 140); G.parts.push({ x: lerp(s[0], s[2], u), y: lerp(s[1], s[3], u), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.35, max: 0.35, size: rnd(2, 3.5), color: CALET_SEG, drag: 4 }); }
}
function caletDivide(o, hit) {
  if (!hit || o.dead || o.ghost || ERRANTES.has(o.type)) return false;
  const dmg = o.isBoss ? CALET.bossDmg : Math.max(o.hp * 0.5, CALET.killHp);
  addText(o.x, o.y - o.r - 10, '÷2', CALET_SEG, 26);
  G.divisees = (G.divisees || 0) + 1;
  hurtEnemy(o, dmg, 'calc');
  return true;
}

function caletDeath(e) {
  for (let i = 0; i < 12; i++) dropLetter(e.x + rnd(-50, 50), e.y + rnd(-50, 50), 3);
  G.score += 500; G.caletKills = (G.caletKills || 0) + 1;
  for (let i = 0; i < 26; i++) { const a = rnd(TAU), s = rnd(140, 420); G.parts.push({ x: e.x, y: e.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rnd(0.4, 0.9), max: 0.9, size: rnd(2, 4), color: i % 3 ? CALET_BODY : CALET_KEY, drag: 3 }); }
  // elle se retourne là où elle est, ou un peu plus près de la goutte si elle était loin : il faut la voir dire bonjour
  const dx = e.x - G.p.x, dy = e.y - G.p.y, d = Math.hypot(dx, dy) || 1, k = Math.min(1, 300 / d);
  G.hellos.push({ x: G.p.x + dx * k, y: G.p.y + dy * k - 20, t: 0, done: false });
  caption('0,7734… retourne-la !', 2, 'hl');
  AU.play('caletBip', 7);
  caletGone();
}
// une fois retournée, elle dit bonjour : toutes les ratures autour sont divisées par deux
function caletHelloWave(h) {
  query(h.x, h.y, CALET.deathR, tmpB);
  let n = 0;
  for (const o of tmpB) if (caletDivide(o, Math.hypot(o.x - h.x, o.y - h.y) < CALET.deathR)) n++;
  G.rings.push({ x: h.x, y: h.y, t: 0, dur: 0.6, r: CALET.deathR, color: CALET_SEG });
  caption(n ? 'hELLO ! Elle dit bonjour… et ' + n + ' ratures sont divisées par deux.' : 'hELLO ! La calculatrice dit bonjour.', 3, 'green');
  AU.play('caletHello'); G.cam.shake = Math.max(G.cam.shake, 10);
}

/* ----- le pilote ----- */
function caletTarget() {
  for (const N of G.digits) {   // pendant l'annonce : sortir du bâton le plus proche, de côté
    if (N.state !== 'warn' && N.state !== 'lit') continue;
    const segs = N.segs || caletSegs(N), p = G.p;
    let best = null, bd = Infinity;
    for (const s of segs) { const d = segDist(p.x, p.y, s[0], s[1], s[2], s[3]); if (d < bd) { bd = d; best = s; } }
    if (!best || bd > CALET.T / 2 + 60) continue;
    const vx = best[2] - best[0], vy = best[3] - best[1], l = Math.hypot(vx, vy) || 1;
    const u = clamp(((p.x - best[0]) * vx + (p.y - best[1]) * vy) / (l * l), 0, 1), qx = best[0] + vx * u, qy = best[1] + vy * u;
    let nx = p.x - qx, ny = p.y - qy, nl = Math.hypot(nx, ny);
    if (nl < 1) { nx = -vy / l; ny = vx / l; nl = 1; }
    return { x: qx + nx / nl * (CALET.T / 2 + 90), y: qy + ny / nl * (CALET.T / 2 + 90) };
  }
  for (const e of G.enemies) {
    if (e.type !== 'calculette' || e.ghost) continue;
    const a = Math.atan2(G.p.y - e.y, G.p.x - e.x) + 0.6;
    return { x: e.x + Math.cos(a) * 250, y: e.y + Math.sin(a) * 250 };
  }
  return null;
}
function caletDanger(x, y) {
  let s = 0;
  for (const N of G.digits) {
    if (N.state !== 'warn' && N.state !== 'lit') continue;
    const d = caletDist(N.segs || caletSegs(N), x, y), m = CALET.T / 2 + 40;
    if (d < m) s += 80 + (m - d) * 3;
  }
  return s;
}

/* ----- dessin ----- */
// un chiffre à sept bâtons : centre (x, y), demi-hauteur L ; mask : les bâtons à dessiner
function draw7(x, y, L, mask, w) {
  const g = w * 0.7;
  ctx.beginPath();
  for (let j = 0; j < 7; j++) {
    if (!mask[j]) continue;
    const s = SEG7[j], x1 = x + s[0] * L, y1 = y + s[1] * L, x2 = x + s[2] * L, y2 = y + s[3] * L, l = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / l * g, uy = (y2 - y1) / l * g;
    ctx.moveTo(x1 + ux, y1 + uy); ctx.lineTo(x2 - ux, y2 - uy);
  }
  ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke();
}
const ALL7 = [1, 1, 1, 1, 1, 1, 1];
// un petit écran à cristaux liquides : les chiffres (ds) alignés à droite, comme sur une vraie calculatrice
function drawLcdDigits(ds, cx, cy, h, places, dotAfter) {
  const L = h / 2, gap = L * 1.45, w = Math.max(1.4, L * 0.28), ga = ctx.globalAlpha;
  ctx.strokeStyle = CALET_SEG;
  for (let i = 0; i < places; i++) {
    const x = cx + (i - (places - 1) / 2) * gap, v = ds[i - (places - ds.length)];
    ctx.globalAlpha = 0.08 * ga; draw7(x, cy, L, ALL7, w);
    if (v !== undefined) { ctx.globalAlpha = ga; draw7(x, cy, L, v === '-' ? [0, 0, 0, 0, 0, 0, 1] : DIGIT7[v], w); }
    if (dotAfter === i - (places - ds.length)) { ctx.globalAlpha = ga; ctx.fillStyle = CALET_SEG; ctx.beginPath(); ctx.arc(x + L * 0.72, cy + L, w * 0.6, 0, TAU); ctx.fill(); }
  }
  ctx.globalAlpha = ga;
}
function drawCalculette(e, fr, fl) {
  const j = (fr - 1) * 0.6;
  if (e.phase === 'leave') ctx.globalAlpha = Math.max(0, e.pt / 1.2);
  ctx.fillStyle = 'rgba(46,46,51,0.14)'; ctx.beginPath(); ctx.ellipse(0, 46, 40, 8, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.translate(0, j * 0.5); ctx.rotate(Math.sin(G.time * 3 + e.id) * 0.04);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = C.graphite; ctx.lineWidth = 2.2;
  // le boîtier
  ctx.fillStyle = fl ? '#ffd9dc' : CALET_BODY; roundRect(-31, -44, 62, 88, 9); ctx.fill(); ctx.stroke();
  // le panneau solaire
  ctx.fillStyle = CALET_SUN; roundRect(-23, -39, 46, 9, 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1; ctx.beginPath();
  for (let i = 1; i < 4; i++) { ctx.moveTo(-23 + i * 11.5, -39); ctx.lineTo(-23 + i * 11.5, -30); }
  ctx.stroke();
  // l'écran : des yeux au repos, le nombre quand elle tape, des tirets quand elle s'éteint
  ctx.fillStyle = CALET_LCD; ctx.strokeStyle = C.graphite; ctx.lineWidth = 1.8; roundRect(-25, -26, 50, 21, 3); ctx.fill(); ctx.stroke();
  if ((e.phase === 'type' || e.phase === 'show') && e.num) drawLcdDigits(e.num.ds.slice(0, e.phase === 'show' ? 3 : e.shown), 1, -15.5, 12, 4);
  else if (e.phase === 'leave') drawLcdDigits(['-', '-', '-'], 1, -15.5, 12, 4);
  else {
    const look = Math.atan2(G.p.y - e.y, G.p.x - e.x), lx = Math.cos(look) * 2.5, ly = Math.sin(look) * 1.5;
    const blink = (G.time + e.id * 0.7) % 3.4 < 0.12;
    ctx.fillStyle = CALET_SEG;
    for (const s of [-10, 10]) {
      if (blink) ctx.fillRect(s - 5 + lx, -16 + ly, 10, 2.4);
      else { roundRect(s - 5 + lx, -21 + ly, 10, 11, 2); ctx.fill(); ctx.fillStyle = CALET_LCD; ctx.fillRect(s - 2 + lx * 1.4, -19 + ly, 3, 3); ctx.fillStyle = CALET_SEG; }
    }
  }
  // le clavier : quatre rangées de quatre touches, la dernière colonne en orange ; la touche tapée s'enfonce
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
    const i = r * 4 + c, down = e.keyT > 0 && e.keyI === i, x = -24 + c * 12.5, y = 1 + r * 10 + (down ? 1.2 : 0);
    ctx.fillStyle = down ? '#fff3c2' : c === 3 ? CALET_KEY : '#d9dbe0';
    roundRect(x, y, 10, 7.5, 2); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1; ctx.stroke();
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}
// sous les ratures : l'écran qui s'allume sur la page, avec les huit pâles de tous les chiffres
function drawCaletUnder() {
  const L = CALET.L;
  for (const N of G.digits) {
    const n = N.ds.length, w = (n - 1) * caletGap(L) + L * 1.7, h = L * 2.6;
    const a = N.state === 'warn' ? Math.min(1, N.t / 0.25) : N.state === 'lit' ? 1 : Math.max(0, 1 - N.t / CALET.fade);
    ctx.save(); ctx.globalAlpha = 0.22 * a; ctx.fillStyle = CALET_LCD; roundRect(N.x - w / 2, N.y - h / 2, w, h, 18); ctx.fill();
    ctx.globalAlpha = 0.3 * a; ctx.strokeStyle = CALET_SEG; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = CALET_SEG; ctx.globalAlpha = 0.06 * a;
    for (let i = 0; i < n; i++) draw7(N.x + (i - (n - 1) / 2) * caletGap(L), N.y, L, ALL7, CALET.T);
    if (N.state !== 'warn') {   // allumé, puis qui s'éteint
      ctx.globalAlpha = N.state === 'lit' ? 0.88 : 0.88 * a;
      ctx.shadowColor = 'rgba(38,51,31,0.45)'; ctx.shadowBlur = N.state === 'lit' ? 14 : 0;
      for (let i = 0; i < n; i++) draw7(N.x + (i - (n - 1) / 2) * caletGap(L), N.y, L, DIGIT7[N.ds[i]], CALET.T);
    }
    ctx.restore();
  }
}
// au-dessus : les bâtons qui vont s'allumer, en pointillés, et la calculatrice qui se retourne pour dire bonjour
function drawCaletFx() {
  const L = CALET.L;
  for (const N of G.digits) {
    if (N.state !== 'warn') continue;
    const n = N.ds.length, k = N.t / CALET.warn;
    ctx.save(); ctx.strokeStyle = CALET_SEG; ctx.setLineDash([14, 10]); ctx.lineDashOffset = -G.time * 50;
    ctx.globalAlpha = 0.35 + 0.3 * Math.sin(G.time * 24) + 0.25 * k;
    for (let i = 0; i < n; i++) {
      const x = N.x + (i - (n - 1) / 2) * caletGap(L);
      if (i < (N.from.shown || 0) || N.from.dead) draw7(x, N.y, L, DIGIT7[N.ds[i]], 4);
    }
    ctx.setLineDash([]); ctx.globalAlpha = 0.1 + 0.2 * k;
    for (let i = 0; i < n; i++) if (i < (N.from.shown || 0)) draw7(N.x + (i - (n - 1) / 2) * caletGap(L), N.y, L, DIGIT7[N.ds[i]], CALET.T);
    ctx.restore();
  }
  for (const h of G.hellos) drawHello(h);
}
// 0.7734, puis un demi-tour : hELLO
function drawHello(h) {
  const t = h.t, rot = Math.PI * ease(clamp((t - 0.7) / (CALET.flip - 0.7), 0, 1)), end = CALET.flip + CALET.hello;
  const a = t < 0.2 ? t / 0.2 : t > end - 0.5 ? Math.max(0, (end - t) / 0.5) : 1, s = 1 + 0.15 * Math.sin(Math.min(1, t / 0.3) * Math.PI);
  ctx.save(); ctx.translate(h.x, h.y - Math.min(40, t * 30)); ctx.scale(s, s); ctx.rotate(rot); ctx.globalAlpha = a;
  ctx.fillStyle = CALET_BODY; ctx.strokeStyle = C.graphite; ctx.lineWidth = 3; roundRect(-118, -38, 236, 76, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = CALET_LCD; ctx.lineWidth = 2; roundRect(-106, -28, 212, 56, 6); ctx.fill(); ctx.stroke();
  drawLcdDigits([0, 7, 7, 3, 4], 0, 0, 38, 5, 0);
  ctx.restore();
}
