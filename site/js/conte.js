'use strict';
// Les livres à ranger et l'heure du conte (itération 38) : à la bibliothèque, trois livres traînent par terre.
// Chacun a sa cote, une grande lettre sur le dos ; l'étagère a trois cases (A–H, I–P, Q–Z). Ramasse un livre,
// range-le dans la bonne case. Les trois livres rangés, un livre animé s'ouvre devant l'étagère : un château
// de papier se déplie, la lune se lève, et « il était une fois… » : les ratures tout autour s'endorment.

const RG = { first: 16, again: 18, shelfD: [460, 680], bookD: [170, 320], need: 3, slotW: 96, life: 20, close: 1.6, R: 520,
  sleepSlow: 0.25, bossSlow: 0.6, sleepMul: 1.6, wrongCd: 1.4 };
const RG_CASES = [['A', 'H'], ['I', 'P'], ['Q', 'Z']];
const RG_TITRES = [
  [['Anatole et la marée', 'A'], ['Bérénice la buvarde', 'B'], ['Capitaine Pâté', 'C'], ['Douze gommes en voyage', 'D'], ['Fanfan le flocon', 'F'], ['Gaspard sous la pluie', 'G'], ['Hortense et le hibou', 'H']],
  [['Igor ne veut pas dormir', 'I'], ['Jules dans la jungle de papier', 'J'], ['Kiki la cocotte', 'K'], ['Lila au pays des lignes', 'L'], ['Mimi la mine de crayon', 'M'], ['Nestor le nuage', 'N'], ['Le petit pois perdu', 'P']],
  [['Quinze questions à la lune', 'Q'], ['La reine des ratures', 'R'], ['Suzon la souris', 'S'], ['Le taille-crayon timide', 'T'], ['Ulysse et l’ours', 'U'], ['Victor le vent', 'V'], ['Zoé fait des zéros', 'Z']]
];
const rgCase = ch => RG_CASES.findIndex(([a, z]) => ch >= a && ch <= z);
const rgSlot = (R, i) => ({ x: R.shelf.x + (i - 1) * RG.slotW, y: R.shelf.y + 70 });

function stepRangement(dt) {
  if (!enBib()) return;
  const p = G.p;
  if (!G.rg) { if (G.t >= G.nextRg && G.state === 'play') startRangement(0, false); return; }
  const R = G.rg;
  R.wrongCd = Math.max(0, R.wrongCd - dt);
  if (R.conte) { stepConte(R, dt); return; }
  for (const b of R.books) {
    b.t += dt;
    if (b.placed) { b.slide = Math.min(1, b.slide + dt * 4); continue; }
    if (b.carried) {
      const k = 1 - Math.exp(-dt * 18), side = Math.cos(p.face) >= 0 ? 1 : -1;
      b.x = lerp(b.x, p.x + side * 28, k); b.y = lerp(b.y, p.y - 6, k);
      if (p.hp < R.hp) {   // touchée : le livre tombe par terre
        const a = rnd(TAU); b.carried = false; R.held = null; b.x = clamp(p.x + Math.cos(a) * 70, 60, WORLD.w - 60); b.y = clamp(p.y + Math.sin(a) * 70, 60, WORLD.h - 60); b.t = 0;
        addText(b.x, b.y - 30, 'ton livre tombe !', '#8a4a2a', 22); AU.play('rgTombe');
      }
    } else if (!R.held && b.t > 0.6 && (p.x - b.x) ** 2 + (p.y - b.y) ** 2 < (p.r + 30) ** 2) {
      b.carried = true; R.held = b; AU.play('rgPrend');
      if (!G.rgBookSeen) { G.rgBookSeen = true; caption('« ' + b.titre + ' » : la lettre ' + b.ch + '. Range-le dans la bonne case de l’étagère !', 3.4, 'green'); }
    }
  }
  const b = R.held;
  if (b) {   // devant l'étagère : la bonne case ?
    for (let i = 0; i < 3; i++) {
      const s = rgSlot(R, i);
      if (Math.abs(p.x - s.x) > RG.slotW / 2 || p.y < R.shelf.y + 10 || p.y > s.y + 60) continue;   // juste devant la case
      if (i === rgCase(b.ch) && !R.filled[i]) rangeLivre(R, b, i);
      else if (R.wrongCd <= 0 && Math.abs(p.x - s.x) < RG.slotW * 0.3 && p.y > R.shelf.y + 30) {   // bien en face d'une mauvaise case
        R.wrongCd = RG.wrongCd; AU.play('rgFaux'); addText(s.x, s.y - 120, 'pas là !', C.red, 24);
        const c = RG_CASES[rgCase(b.ch)];
        caption(b.ch + ' se range dans la case ' + c[0] + '–' + c[1] + ' !', 2.4, 'pink');
      }
      break;
    }
  }
  R.hp = p.hp;
}
function startRangement(placed, held) {
  const p = G.p, a = rnd(TAU), d = rnd(RG.shelfD[0], RG.shelfD[1]);
  const shelf = { x: clamp(p.x + Math.cos(a) * d, 260, WORLD.w - 260), y: clamp(p.y + Math.sin(a) * d, 320, WORLD.h - 240) };
  const books = RG_CASES.map((c, i) => {
    const [titre, ch] = pick(RG_TITRES[i]), ba = a + Math.PI + (i - 1) * 1.1 + rnd(-0.3, 0.3), bd = rnd(RG.bookD[0], RG.bookD[1]);
    return { x: clamp(p.x + Math.cos(ba) * bd, 80, WORLD.w - 80), y: clamp(p.y + Math.sin(ba) * bd, 80, WORLD.h - 80), titre, ch, col: SPINES_BIB[(i * 3 + Math.floor(rnd(8))) % SPINES_BIB.length], carried: false, placed: false, slide: 0, t: 1 };
  });
  for (let i = books.length - 1; i > 0; i--) { const j = Math.floor(rnd(i + 1)); [books[i], books[j]] = [books[j], books[i]]; }
  G.rg = { shelf, books, held: null, filled: [false, false, false], placed: 0, wrongCd: 0, hp: p.hp, conte: null };
  G.rg.slots = [0, 1, 2].map(i => ({ ...rgSlot(G.rg, i), rg: true }));
  for (const b of books) b.rg = true;
  for (let n = 0; n < clamp(placed | 0, 0, RG.need - 1); n++) { const b = books.find(o => !o.placed); rangeLivre(G.rg, b, rgCase(b.ch), true); }
  if (held) { const b = books.find(o => !o.placed); if (b) { b.carried = true; G.rg.held = b; b.x = p.x; b.y = p.y; } }
  AU.play('rgPrend');
  if (!G.rgSeen) { G.rgSeen = true; caption('Des livres traînent par terre : range-les sur l’étagère, chacun à sa lettre !', 3.2, 'green'); }
}
function rangeLivre(R, b, i, quiet) {
  b.placed = true; b.carried = false; b.slot = i; b.slide = quiet ? 1 : 0; R.filled[i] = true; R.placed++; if (R.held === b) R.held = null;
  if (quiet) return;
  AU.play('rgRange', R.placed);
  G.score += 150 * R.placed; G.xp += 3;
  while (G.xp >= G.xpNext) { G.xp -= G.xpNext; G.level++; G.xpNext = xpFor(G.level); G.pendingLv++; }
  const s = rgSlot(R, i);
  G.rings.push({ x: s.x, y: s.y - 60, t: 0, dur: 0.5, r: 80, color: '#e0b84a' });
  addText(s.x, s.y - 140, 'rangé !', '#4f8a32', 24);
  if (R.placed >= RG.need) ouvreConte(R);
  else caption(R.placed === 1 ? 'Rangé ! Encore deux livres.' : 'Plus qu’un livre à ranger…', 2.4, 'green');
}
function ouvreConte(R) {
  R.conte = { x: R.shelf.x, y: R.shelf.y + 190, t: 0 };
  G.contes = (G.contes || 0) + 1;
  G.p.hp = Math.min(G.p.maxHp, G.p.hp + 1);
  G.score += 600;
  AU.play('conteVie'); G.cam.shake = Math.max(G.cam.shake, 5);
  caption('Il était une fois… Un livre animé s’ouvre : les ratures qui l’écoutent s’endorment !', 3.6, 'green');
  if (G.v && typeof voisinSay === 'function') voisinSay('biblio');
}
function stepConte(R, dt) {
  const C2 = R.conte;
  C2.t += dt;
  if (C2.t >= RG.life + RG.close) { G.rg = null; G.nextRg = G.t + RG.again; AU.play('conteFin'); for (const e of G.enemies) e.zzz = false; return; }
  if (C2.t > 1 && !G.sleepSeen && G.enemies.some(e => e.zzz)) { G.sleepSeen = true; caption('Endormies, les ratures sont lentes… et ta plume les biffe plus vite !', 3, 'green'); }
}
const conteOuvert = () => G.rg && G.rg.conte && G.rg.conte.t > 0.8 && G.rg.conte.t < RG.life;
// le ralentissement d'une rature (l'heure du conte l'endort quand elle est assez près du livre)
function bibSlow(e) {
  if (!conteOuvert()) { e.zzz = false; return 1; }
  const c = G.rg.conte, near = (e.x - c.x) ** 2 + (e.y - c.y) ** 2 < RG.R * RG.R;
  e.zzz = near;
  return near ? (e.isBoss ? RG.bossSlow : RG.sleepSlow) : 1;
}
function rangeTarget() {
  const R = G.rg;
  if (!enBib() || !R) return null;
  if (R.conte) {   // pendant l'histoire, on reste près du livre : les ratures y dorment
    const c = R.conte;
    if (c.t >= RG.life) return null;
    const a = G.t * 0.5;   // il tourne doucement autour du livre, au milieu des dormeuses
    return { x: c.x + Math.cos(a) * 170, y: c.y + Math.sin(a) * 110 };
  }
  if (R.held) return R.slots[rgCase(R.held.ch)];
  let best = null, bd = 1e12;
  for (const b of R.books) if (!b.placed) { const d = (b.x - G.p.x) ** 2 + (b.y - G.p.y) ** 2; if (d < bd) { bd = d; best = b; } }
  return best;
}

/* ----- dessin ----- */
function drawRangement() {
  const R = G.rg;
  if (!R || !enBib()) return;
  drawEtagereRangement(R);
  if (R.conte) { drawLivreAnime(R.conte); return; }
  for (const b of R.books) if (!b.placed && !b.carried) drawLivrePose(b);
  if (R.held) drawLivrePorte(R.held);
}
function drawEtagereRangement(R) {   // l'étagère à trois cases, ses étiquettes et les livres déjà rangés
  const { x, y } = R.shelf, w = RG.slotW;
  ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(46,46,51,0.14)'; ctx.beginPath(); ctx.ellipse(0, 72, w * 1.7, 14, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#c9925a'; ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.rect(-w * 1.5 - 8, -110, w * 3 + 16, 176); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#7a5232'; for (let i = 0; i < 3; i++) ctx.fillRect(-w * 1.5 + i * w + 4, -100, w - 8, 150);   // le fond des cases
  ctx.strokeStyle = '#6a4a2a'; ctx.beginPath(); for (let i = 1; i < 3; i++) { ctx.moveTo(-w * 1.5 + i * w, -110); ctx.lineTo(-w * 1.5 + i * w, 66); } ctx.stroke();
  ctx.restore();
  const hold = R.held ? rgCase(R.held.ch) : -1;
  for (let i = 0; i < 3; i++) {
    const s = rgSlot(R, i), c = RG_CASES[i];
    const bk = R.books.find(b => b.placed && b.slot === i);
    if (bk) {   // le livre rangé, debout, qui glisse dans sa case
      const k = ease(bk.slide), by = y + 50 - 20 * (1 - k);
      ctx.fillStyle = bk.col; ctx.strokeStyle = C.graphite; ctx.lineWidth = 2; ctx.beginPath(); ctx.rect(s.x - 16, by - 120, 32, 120); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e0b84a'; ctx.fillRect(s.x - 16, by - 108, 32, 4); ctx.fillRect(s.x - 16, by - 20, 32, 4);
      txt(bk.ch, s.x, by - 62, 26, { color: '#fffdf4', weight: 700 });
    }
    ctx.save(); ctx.fillStyle = '#fffdf4'; ctx.strokeStyle = hold === i ? '#4f8a32' : C.pencil; ctx.lineWidth = hold === i ? 3 : 1.5;   // l'étiquette
    ctx.beginPath(); roundRect(s.x - 34, y + 74, 68, 30, 5); ctx.fill(); ctx.stroke(); ctx.restore();
    txt(c[0] + '–' + c[1], s.x, y + 89, 22, { color: hold === i ? '#4f8a32' : C.ink, weight: 700 });
    if (hold === i) {   // la case où ranger le livre qu'on porte
      ctx.save(); ctx.strokeStyle = '#4f8a32'; ctx.globalAlpha = 0.5 + 0.3 * Math.sin(G.time * 6); ctx.lineWidth = 3; ctx.setLineDash([8, 7]); ctx.lineDashOffset = -G.time * 20;
      ctx.strokeRect(s.x - w / 2 + 4, y - 104, w - 8, 158); ctx.restore();
    }
  }
}
function drawLivreForme2(col, ch, sc) {   // un livre fermé, vu de dessus, sa cote dans un rond blanc
  ctx.save(); ctx.scale(sc, sc); ctx.lineJoin = 'round';
  ctx.fillStyle = '#f4e6c4'; ctx.fillRect(-20, -26, 44, 52);
  ctx.fillStyle = col; ctx.strokeStyle = C.graphite; ctx.lineWidth = 2.2; ctx.beginPath(); roundRect(-24, -28, 44, 54, 4); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(-24, -28, 7, 54);
  ctx.fillStyle = '#fffdf4'; ctx.beginPath(); ctx.arc(2, -2, 13, 0, TAU); ctx.fill();
  ctx.restore();
  txt(ch, 2 * sc, -2 * sc, 20 * sc, { color: C.ink, weight: 700 });
}
function drawLivrePose(b) {
  ctx.save(); ctx.fillStyle = 'rgba(46,46,51,0.14)'; ctx.beginPath(); ctx.ellipse(b.x, b.y + 30, 30, 7, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = C.gold; ctx.globalAlpha = 0.5 + 0.3 * Math.sin(G.time * 5 + b.x); ctx.lineWidth = 3; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.arc(b.x, b.y, 44, 0, TAU); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(Math.sin(b.x) * 0.3); drawLivreForme2(b.col, b.ch, 1); ctx.restore();
}
function drawLivrePorte(b) {
  ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(-0.15); drawLivreForme2(b.col, b.ch, 0.75); ctx.restore();
}
// le livre animé : deux pages ouvertes, un château de papier qui se déplie, deux sapins et la lune
function drawLivreAnime(c) {
  const t = c.t, up = t < RG.life ? ease(clamp(t / 1.2, 0, 1)) : 1 - ease(clamp((t - RG.life) / RG.close, 0, 1));
  if (t < RG.life) {   // le cercle où l'on écoute l'histoire
    const k = clamp(1 - t / RG.life, 0, 1);
    ctx.save(); ctx.fillStyle = 'rgba(40,50,110,' + (0.07 * up).toFixed(3) + ')'; ctx.beginPath(); ctx.arc(c.x, c.y, RG.R, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#3a4a8a'; ctx.globalAlpha = 0.35; ctx.lineWidth = 4; ctx.setLineDash([12, 12]); ctx.lineDashOffset = G.time * 12;
    ctx.beginPath(); ctx.arc(c.x, c.y, RG.R, 0, TAU); ctx.stroke();
    ctx.setLineDash([]); ctx.globalAlpha = 0.55; ctx.strokeStyle = '#e0b84a'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(c.x, c.y + 20, 96, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.stroke();   // le temps qui reste
    ctx.restore();
  }
  ctx.save(); ctx.translate(c.x, c.y); ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(46,46,51,0.16)'; ctx.beginPath(); ctx.ellipse(0, 40, 170, 22, 0, 0, TAU); ctx.fill();
  const sp = 150 * Math.max(0.15, up);
  ctx.fillStyle = '#3a4a8a'; ctx.fillRect(-sp - 8, -14, sp * 2 + 16, 64);   // la couverture
  ctx.fillStyle = '#fffdf4'; ctx.strokeStyle = C.pencil; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -8); ctx.quadraticCurveTo(-sp / 2, -18, -sp, -8); ctx.lineTo(-sp, 44); ctx.quadraticCurveTo(-sp / 2, 34, 0, 46); ctx.quadraticCurveTo(sp / 2, 34, sp, 44); ctx.lineTo(sp, -8); ctx.quadraticCurveTo(sp / 2, -18, 0, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
  // les découpages qui se déplient (ils montent depuis la pliure)
  ctx.save(); ctx.translate(0, 0); ctx.scale(1, up);
  const fold = (fn) => { ctx.save(); fn(); ctx.restore(); };
  fold(() => {   // deux sapins
    for (const sx of [-110, 112]) { ctx.fillStyle = '#4f8a32'; ctx.strokeStyle = '#2f5a1e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx, -90); ctx.lineTo(sx - 26, -20); ctx.lineTo(sx + 26, -20); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(sx, -60); ctx.lineTo(sx - 30, 0); ctx.lineTo(sx + 30, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  });
  fold(() => {   // le château de papier
    ctx.fillStyle = '#f4e6c4'; ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.rect(-50, -90, 100, 90); ctx.fill(); ctx.stroke();
    for (const tx of [-62, 38]) { ctx.beginPath(); ctx.rect(tx, -130, 24, 130); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#b8323a'; ctx.beginPath(); ctx.moveTo(tx - 4, -130); ctx.lineTo(tx + 12, -160); ctx.lineTo(tx + 28, -130); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#f4e6c4'; }
    ctx.beginPath(); for (let i = 0; i < 5; i++) ctx.rect(-50 + i * 22, -100, 12, 10); ctx.fill(); ctx.stroke();   // les créneaux
    ctx.fillStyle = '#6a4a2a'; ctx.beginPath(); ctx.arc(0, -22, 16, Math.PI, TAU); ctx.lineTo(16, 0); ctx.lineTo(-16, 0); ctx.closePath(); ctx.fill();   // la porte
    ctx.fillStyle = '#ffd36b'; ctx.fillRect(-30, -66, 12, 14); ctx.fillRect(18, -66, 12, 14);   // les fenêtres allumées
    ctx.strokeStyle = '#6a4a2a'; ctx.beginPath(); ctx.moveTo(50, -130); ctx.lineTo(50, -175); ctx.stroke();
    ctx.fillStyle = '#e0b84a'; ctx.beginPath(); ctx.moveTo(50, -175); ctx.lineTo(50 + 22 + Math.sin(G.time * 5) * 3, -168); ctx.lineTo(50, -160); ctx.closePath(); ctx.fill();   // le fanion
  });
  fold(() => {   // la lune sur sa tige
    const my = -200 - Math.sin(G.time * 0.8) * 8;
    ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-100, -20); ctx.lineTo(-100, my + 20); ctx.stroke();
    ctx.fillStyle = '#f6e7a8'; ctx.strokeStyle = '#c9a23a'; ctx.beginPath(); ctx.arc(-100, my, 24, 0.8, TAU - 0.8); ctx.arc(-92, my - 6, 20, TAU - 1.1, 1.1, true); ctx.closePath(); ctx.fill(); ctx.stroke();
  });
  ctx.restore();
  ctx.restore();
  if (t > 0.8 && t < RG.life) txt('Il était une fois…', c.x, c.y + 90, 30, { font: FONT_CURSIVE, weight: 400, color: '#3a4a8a', alpha: 0.85 });
  if (t > 0.8 && t < RG.life) for (const e of G.enemies) if (e.zzz && !e.dead) {   // les ratures endormies
    const k = (G.time * 0.7 + e.id * 0.37) % 1;
    txt('z', e.x + 10 + k * 14, e.y - e.r - 10 - k * 26, 16 + k * 10, { color: '#3a4a8a', alpha: 1 - k });
  }
}
// en haut à gauche : les trois livres à ranger
function drawRgHUD() {
  if (!enBib() || G.state !== 'play' || !G.rg) return;
  const R = G.rg, s = U, x = SAFE.l + 22 * s, y = SAFE.t + 92 * s;
  txt(R.conte ? 'L’heure du conte !' : 'Les livres à ranger', x, y, 22 * s, { align: 'left', color: '#8a4a2a', hl: R.conte ? C.hl : undefined });
  let cx = x + 10 * s;
  for (let i = 0; i < RG.need; i++) {   // trois petits livres
    const full = R.conte || i < R.placed, cy = y + 32 * s;
    ctx.save(); ctx.lineWidth = 2 * s;
    if (full) { ctx.fillStyle = SPINES_BIB[i * 2]; ctx.fillRect(cx - 7 * s, cy - 12 * s, 14 * s, 24 * s); ctx.strokeStyle = C.graphite; ctx.strokeRect(cx - 7 * s, cy - 12 * s, 14 * s, 24 * s); }
    else { ctx.strokeStyle = C.pencil; ctx.setLineDash([3 * s, 3 * s]); ctx.strokeRect(cx - 7 * s, cy - 12 * s, 14 * s, 24 * s); }
    ctx.restore(); cx += 24 * s;
  }
  const h = R.held, c = h ? RG_CASES[rgCase(h.ch)] : null;
  const msg = R.conte ? 'les ratures autour du livre s’endorment' : h ? '« ' + h.titre + ' » : case ' + c[0] + '–' + c[1] : 'ramasse un livre par terre';
  txt(msg, x, y + 58 * s, 17 * s, { align: 'left', color: C.pencil, weight: 400 });
}
function drawRgArrow() {
  if (G.state !== 'play' || !enBib()) return;
  const t = rangeTarget();
  if (t) edgeArrow(t.x, t.y);
}
