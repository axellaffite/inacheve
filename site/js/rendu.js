// Rendu : page, ratures, joueur, interface, écrans de titre, de choix et de fin.
// Scripts classiques partagés : les déclarations de premier niveau sont visibles des fichiers chargés ensuite.
'use strict';

/* ===================== Rendu ===================== */
function txt(s, x, y, size, o = {}) {
  ctx.save();
  ctx.font = (o.weight || 700) + ' ' + size + 'px ' + (o.font || FONT_MAIN);
  ctx.textAlign = o.align || 'center'; ctx.textBaseline = o.base || 'middle';
  ctx.globalAlpha = o.alpha === undefined ? 1 : o.alpha;
  if (o.rot) { ctx.translate(x, y); ctx.rotate(o.rot); x = 0; y = 0; }
  if (o.hl) { const w = ctx.measureText(s).width, a = ctx.textAlign === 'center' ? -w / 2 : ctx.textAlign === 'right' ? -w : 0; drawHighlight(x + a - size * 0.25, y - size * 0.32, w + size * 0.5, size * 0.72, o.hl); }
  ctx.fillStyle = o.color || C.ink; ctx.fillText(s, x, y);
  ctx.restore();
}
// le surligneur : l'accent visuel unique du jeu
function drawHighlight(x, y, w, h, color = C.hl) {
  ctx.save(); ctx.fillStyle = color; ctx.globalAlpha *= 0.95;
  ctx.beginPath(); ctx.moveTo(x + 4, y + 2); ctx.lineTo(x + w, y - 1); ctx.lineTo(x + w - 3, y + h + 1); ctx.lineTo(x, y + h - 1); ctx.closePath(); ctx.fill();
  ctx.restore();
}
// la taille de police qui fait tenir le texte dans maxW (sans jamais dépasser size)
function fitFont(s, size, font, weight, maxW) {
  ctx.save(); ctx.font = weight + ' ' + size + 'px ' + font; const w = ctx.measureText(s).width; ctx.restore();
  return w > maxW ? size * maxW / w : size;
}
function viewRect() { const vw = W / ZOOM, vh = H / ZOOM; return { x0: G.cam.x - vw / 2, y0: G.cam.y - vh / 2, x1: G.cam.x + vw / 2, y1: G.cam.y + vh / 2 }; }

function drawPage(v) {
  // hors-page : le non-écrit
  ctx.fillStyle = unwrittenPattern; ctx.fillRect(v.x0 - 10, v.y0 - 10, v.x1 - v.x0 + 20, v.y1 - v.y0 + 20);
  // la page
  ctx.save();
  ctx.shadowColor = 'rgba(60,55,40,0.22)'; ctx.shadowBlur = 24 * ZOOM; ctx.shadowOffsetY = 6 * ZOOM;
  ctx.fillStyle = C.paper; ctx.fillRect(0, 0, WORLD.w, WORLD.h);
  ctx.restore();
  ctx.fillStyle = paperPattern; ctx.fillRect(Math.max(0, v.x0), Math.max(0, v.y0), Math.min(WORLD.w, v.x1) - Math.max(0, v.x0), Math.min(WORLD.h, v.y1) - Math.max(0, v.y0));
  const paper = CH().paper;
  if (paper === 'portee') drawPortee(v); else if (paper === 'milli') drawMilli(v); else if (paper === 'carte') drawCarte(v); else if (paper === 'calli') drawCalli(v); else if (paper === 'garde') drawGarde(v); else if (paper === 'brouillon') drawBrouillon(v); else if (paper === 'vacances') drawVacances(v); else if (paper === 'tables') drawTables(v); else if (paper === 'recre') drawRecre(v); else if (paper === 'poesie') drawPoesie(v); else if (paper === 'textes') drawTextes(v); else if (paper === 'carnet') drawCarnet(v); else if (paper === 'bulletin') drawBulletin(v); else if (paper === 'kermesse') drawKermesse(v); else if (paper === 'camp') drawCamp(v); else if (paper === 'dernier') drawDernier(v); else if (paper === 'neige') drawNeige(v); else if (paper === 'sciences') drawSciences(v); else if (paper === 'biblio') drawBiblio(v); else if (paper === 'secretariat') drawSecretariat(v); else if (paper === 'cantine') drawCantine(v); else if (paper === 'ferme') drawFerme(v); else if (paper === 'potager') drawPotager(v); else if (paper === 'verger') drawVerger(v); else if (paper === 'cuisine') drawCuisine(v); else if (paper === 'piscine') drawPiscine(v); else if (paper === 'scene') drawScene(v); else if (paper === 'glace') drawPatinoire(v); else drawSeyes(v);
  // bord crayonné
  ctx.save(); ctx.strokeStyle = C.pencil; ctx.globalAlpha = 0.55; ctx.lineWidth = 1.6; ctx.setLineDash([14, 9]);
  ctx.strokeRect(-6, -6, WORLD.w + 12, WORLD.h + 12); ctx.restore();
  // notes dans le non-écrit (chaque chapitre a les siennes)
  for (const n of CH().notes) if (n.x > v.x0 - 400 && n.x < v.x1 + 400 && n.y > v.y0 - 100 && n.y < v.y1 + 100) txt(n.t, n.x, n.y, 34, { color: C.pencil, weight: 400, rot: n.r, alpha: 0.75 });
  // taches persistantes
  const sx0 = Math.max(0, v.x0), sy0 = Math.max(0, v.y0), sx1 = Math.min(WORLD.w, v.x1), sy1 = Math.min(WORLD.h, v.y1);
  if (sx1 > sx0 && sy1 > sy0) ctx.drawImage(stain, sx0 * STAIN_S, sy0 * STAIN_S, (sx1 - sx0) * STAIN_S, (sy1 - sy0) * STAIN_S, sx0, sy0, sx1 - sx0, sy1 - sy0);
}
// Papier Seyès (chapitre I) : grands carreaux, réglure fine et marge rouge
function drawSeyes(v) {
  const lw = 1 / ZOOM;
  const xa = Math.max(0, Math.floor(v.x0 / SQ) * SQ), xb = Math.min(WORLD.w, v.x1), ya = Math.max(0, Math.floor(v.y0 / 16) * 16), yb = Math.min(WORLD.h, v.y1);
  ctx.lineWidth = lw;
  ctx.strokeStyle = C.ruleMinor; ctx.beginPath();
  for (let y = ya; y <= yb; y += 16) if (y % SQ) { ctx.moveTo(Math.max(0, v.x0), y); ctx.lineTo(Math.min(WORLD.w, v.x1), y); }
  ctx.stroke();
  ctx.strokeStyle = C.rule; ctx.lineWidth = lw * 1.4; ctx.beginPath();
  for (let y = Math.ceil(ya / SQ) * SQ; y <= yb; y += SQ) { ctx.moveTo(Math.max(0, v.x0), y); ctx.lineTo(Math.min(WORLD.w, v.x1), y); }
  for (let x = xa; x <= xb; x += SQ) { ctx.moveTo(x, Math.max(0, v.y0)); ctx.lineTo(x, Math.min(WORLD.h, v.y1)); }
  ctx.stroke();
  ctx.strokeStyle = C.margin; ctx.lineWidth = 2.2 / ZOOM; ctx.beginPath(); ctx.moveTo(MARGIN_X, 0); ctx.lineTo(MARGIN_X, WORLD.h); ctx.stroke();
}

function drawEnemy(e) {
  const fr = boilFrame(G.time, e.boilOff);
  ctx.save(); ctx.translate(e.x, e.y);
  const fl = e.flash > 0;
  if (e.jacT0 != null) ctx.translate(0, -jacHopY(e));   // « Jacques a dit : à cloche-pied ! »
  if (e.chzTeam) ctx.translate(0, -chzHopY(e));   // elle sautille en tournant autour des chaises
  if (e.chpTeam) ctx.translate(0, -chpHopY(e));   // elle saute sur son perchoir (ou en descend)
  if (e.tacTeam || e.tacFall) { const a = tacTilt(e); if (a) ctx.rotate(a); }   // penchée sur la corde, ou tombée à la renverse
  if (e.copie) ctx.globalAlpha = 0.55;   // une photocopie : plus pâle
  if (e.fall > 0) { const k = e.fall / PERFO.fallT; ctx.scale(k, k); ctx.rotate((1 - k) * 2.5); }   // elle tombe dans un trou
  if (e.big) ctx.scale(e.big, e.big);   // grossie par la Grande Loupe
  if (e.type === 'gribouillis' || e.type === 'gouttelette') {
    ctx.rotate(e.rot);
    ctx.strokeStyle = fl ? C.red : C.graphite; ctx.lineWidth = e.type === 'gouttelette' ? 2 : 2.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.stroke(SHAPES[e.type][e.shape % SHAPES[e.type].length][fr]);
  } else if (e.type === 'biffure') {
    if (e.phase === 'aim') { ctx.save(); ctx.strokeStyle = C.red; ctx.globalAlpha = 0.35 + 0.3 * Math.sin(G.time * 30); ctx.setLineDash([10, 8]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(e.cx * 260, e.cy * 260); ctx.stroke(); ctx.restore(); ctx.translate(vrnd(-2, 2), vrnd(-2, 2)); }
    ctx.rotate(e.rot);
    ctx.strokeStyle = fl ? C.red : C.graphite; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.stroke(SHAPES.biffure[e.shape % SHAPES.biffure.length][fr]);
    ctx.lineWidth = 4.2; ctx.beginPath(); ctx.moveTo(-25, (fr - 1) * 1.5); ctx.lineTo(25, -(fr - 1) * 1.5); ctx.stroke();
  } else if (e.type === 'tache') {
    ctx.rotate(e.rot);
    const s = e.r / 24; ctx.scale(s, s);
    ctx.fillStyle = fl ? 'rgba(200,66,74,0.55)' : 'rgba(46,46,51,0.82)'; ctx.fill(SHAPES.tache[e.shape % SHAPES.tache.length][fr]);
    ctx.strokeStyle = C.graphite; ctx.lineWidth = 1.5; ctx.stroke(SHAPES.tache[e.shape % SHAPES.tache.length][fr]);
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.ellipse(-6, -8, 5, 3, -0.5, 0, TAU); ctx.fill();
  } else if (e.type === 'gomme') {
    ctx.rotate(e.rot); const j = (fr - 1) * 0.8;
    ctx.fillStyle = fl ? '#ffd0d4' : C.eraser; ctx.strokeStyle = C.graphite; ctx.lineWidth = 2;
    roundRect(-26 + j, -16, 52, 32, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.eraserSleeve; roundRect(-4, -17 - j, 32, 34, 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.font = '700 13px ' + FONT_MAIN; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('GOMME', 12, 1);
  } else if (e.type === 'fausse') {
    drawFausse(e, fr, fl);
  } else if (e.type === 'croche' || e.type === 'soupir' || e.type === 'metronome') {
    drawPorteeEnemy(e, fr, fl);
  } else if (e.type === 'regle') {
    drawRegle(e, fr, fl);
  } else if (MILLI_TYPES.has(e.type)) {
    drawMilliEnemy(e, fr, fl);
  } else if (CARTE_TYPES.has(e.type)) {
    drawCarteEnemy(e, fr, fl);
  } else if (e.type === 'pieuvre') {
    drawPieuvre(e, fr, fl);
  } else if (CALLI_TYPES.has(e.type)) {
    drawCalliEnemy(e, fr, fl);
  } else if (e.type === 'paraphe') {
    drawParaphe(e, fr, fl);
  } else if (GARDE_TYPES.has(e.type)) {
    drawGardeEnemy(e, fr, fl);
  } else if (e.type === 'cartable') {
    drawCartable(e, fr, fl);
  } else if (BROU_TYPES.has(e.type)) {
    drawBrouillonEnemy(e, fr, fl);
  } else if (e.type === 'stylo') {
    drawStylo(e, fr, fl);
  } else if (VAC_TYPES.has(e.type)) {
    drawVacancesEnemy(e, fr, fl);
  } else if (e.type === 'soleil') {
    drawSoleil(e, fr, fl);
  } else if (TABLES_TYPES.has(e.type)) {
    drawTablesEnemy(e, fr, fl);
  } else if (e.type === 'boulier') {
    drawBoulier(e, fr, fl);
  } else if (RECRE_TYPES.has(e.type)) {
    drawRecreEnemy(e, fr, fl);
  } else if (e.type === 'sifflet') {
    drawSifflet(e, fr, fl);
  } else if (POESIE_TYPES.has(e.type)) {
    drawPoesieEnemy(e, fr, fl);
  } else if (e.type === 'alexandrin') {
    drawAlexandrin(e, fr, fl);
  } else if (TEXTES_TYPES.has(e.type)) {
    drawTextesEnemy(e, fr, fl);
  } else if (e.type === 'horloge') {
    drawHorloge(e, fr, fl);
  } else if (BULLETIN_TYPES.has(e.type)) {
    drawBulletinEnemy(e, fr, fl);
  } else if (e.type === 'grandbulletin') {
    drawGrandBulletin(e, fr, fl);
  } else if (FERME_TYPES.has(e.type)) {
    drawFermeEnemy(e, fr, fl);
  } else if (e.type === 'girouette') {
    drawGirouette(e, fr, fl);
  } else if (CUIS_TYPES.has(e.type)) {
    drawCuisEnemy(e, fr, fl);
  } else if (e.type === 'rouleau') {
    drawRouleau(e, fr, fl);
  } else if (PAT_TYPES.has(e.type)) {
    drawPatEnemy(e, fr, fl);
  } else if (e.type === 'surfaceuse') {
    drawSurfaceuse(e, fr, fl);
  } else if (SC_TYPES.has(e.type)) {
    drawScEnemy(e, fr, fl);
  } else if (e.type === 'dragon') {
    drawDragon(e, fr, fl);
  } else if (PISC_TYPES.has(e.type)) {
    drawPiscEnemy(e, fr, fl);
  } else if (e.type === 'requin') {
    drawRequin(e, fr, fl);
  } else if (VERG_TYPES.has(e.type)) {
    drawVergEnemy(e, fr, fl);
  } else if (e.type === 'pressoir') {
    drawPressoir(e, fr, fl);
  } else if (POT_TYPES.has(e.type)) {
    drawPotEnemy(e, fr, fl);
  } else if (e.type === 'potiron') {
    drawPotiron(e, fr, fl);
  } else if (CANT_TYPES.has(e.type)) {
    drawCantEnemy(e, fr, fl);
  } else if (e.type === 'marmite') {
    drawMarmite(e, fr, fl);
  } else if (SEC_TYPES.has(e.type)) {
    drawSecEnemy(e, fr, fl);
  } else if (e.type === 'classeur') {
    drawClasseur(e, fr, fl);
  } else if (BIB_TYPES.has(e.type)) {
    drawBibEnemy(e, fr, fl);
  } else if (e.type === 'dico') {
    drawDico(e, fr, fl);
  } else if (SCI_TYPES.has(e.type)) {
    drawSciEnemy(e, fr, fl);
  } else if (e.type === 'loupe') {
    drawLoupe(e, fr, fl);
  } else if (NEIGE_TYPES.has(e.type)) {
    drawNeigeEnemy(e, fr, fl);
  } else if (e.type === 'moufle') {
    drawMoufle(e, fr, fl);
  } else if (DERNIER_TYPES.has(e.type)) {
    drawDernierEnemy(e, fr, fl);
  } else if (e.type === 'tableau') {
    drawTableau(e, fr, fl);
  } else if (CAMP_TYPES.has(e.type)) {
    drawCampEnemy(e, fr, fl);
  } else if (e.type === 'ourse') {
    drawOurse(e, fr, fl);
  } else if (KERMESSE_TYPES.has(e.type)) {
    drawKermesseEnemy(e, fr, fl);
  } else if (e.type === 'manege') {
    drawManege(e, fr, fl);
  } else if (CARNET_TYPES.has(e.type)) {
    drawCarnetEnemy(e, fr, fl);
  } else if (e.type === 'grandtampon') {
    drawGrandTampon(e, fr, fl);
  } else if (e.type === 'photocopieuse') {
    drawPhotocopieuse(e, fr, fl);
  } else if (e.type === 'agrafeuse') {
    drawAgrafeuse(e, fr, fl);
  } else if (e.type === 'perforatrice') {
    drawPerforatrice(e, fr, fl);
  } else if (e.type === 'taillelec') {
    drawTaillelec(e, fr, fl);
  } else if (e.type === 'dateur') {
    drawDateur(e, fr, fl);
  } else if (e.type === 'calculette') {
    drawCalculette(e, fr, fl);
  } else if (e.type === 'boss') {
    if (e.phase === 'aim') { ctx.save(); ctx.strokeStyle = C.red; ctx.globalAlpha = 0.4; ctx.setLineDash([16, 10]); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(e.cx * 420, e.cy * 420); ctx.stroke(); ctx.restore(); }
    const pulse = 1 + Math.sin(G.time * 5) * 0.03;
    ctx.save(); ctx.rotate(e.rot); ctx.scale(pulse, pulse);
    ctx.strokeStyle = fl ? '#ff9aa0' : C.red; ctx.lineWidth = 4.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.stroke(SHAPES.boss[0][fr]);
    ctx.globalAlpha = 0.5; ctx.lineWidth = 2.2; ctx.rotate(1.7); ctx.stroke(SHAPES.boss[1][(fr + 1) % 3]);
    ctx.restore();
    // l'œil
    const ex = Math.cos(Math.atan2(G.p.y - e.y, G.p.x - e.x)) * 7, ey = Math.sin(Math.atan2(G.p.y - e.y, G.p.x - e.x)) * 7;
    ctx.fillStyle = C.paper; ctx.beginPath(); ctx.ellipse(0, 0, 19, 13, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = C.red; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(ex, ey, 6.5, 0, TAU); ctx.fill();
  }
  ctx.restore();
  if (e.copie) txt('bis', e.x + e.r * 0.8, e.y - e.r - 8, 15, { color: '#3c9a4c', alpha: 0.8 });
}
function roundRect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

// copy : la copie grise imprimée par la photocopieuse (true), ou une autre encre [remplissage, contour] (le voisin de table)
function drawPlayer(p = G.p, copy = false) {
  if (!p) return;
  if (p.inv > 0 && G.state === 'play' && Math.floor(G.time * 16) % 2 === 0 && p.dashT <= 0) return;
  const r = p.r, st = 1 + p.squash * 0.35;
  if (p.hidden > 0) {
    // encre sympathique : un « ? » au crayon là où les ratures te cherchent, et toi presque transparent
    txt('?', p.gx, p.gy, 40, { color: C.pencil, alpha: Math.min(1, p.hidden * 2) * 0.7, rot: Math.sin(G.time * 3) * 0.2 });
  }
  ctx.save(); ctx.translate(p.x, p.y);
  if (p.hidden > 0) ctx.globalAlpha = 0.28 + 0.12 * Math.sin(G.time * 12);
  // jauge de pâté
  if (p.dashCd > 0) { ctx.strokeStyle = 'rgba(29,58,138,0.35)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, 0, r + 9, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - p.dashCd / G.S.dashCd)); ctx.stroke(); }
  ctx.save(); ctx.rotate(p.face); ctx.scale(st, 1 / Math.sqrt(st));
  ctx.beginPath(); ctx.moveTo(-r * 2.15, 0);
  ctx.bezierCurveTo(-r * 1.25, -r * 0.35, -r * 0.95, -r, 0, -r);
  ctx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2);
  ctx.bezierCurveTo(-r * 0.95, r, -r * 1.25, r * 0.35, -r * 2.15, 0);
  ctx.fillStyle = Array.isArray(copy) ? copy[0] : copy ? '#8b8b92' : C.ink; ctx.fill();
  ctx.strokeStyle = Array.isArray(copy) ? copy[1] : copy ? '#55555c' : C.inkDeep; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.restore();
  // reflet + yeux
  ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.ellipse(-r * 0.25, -r * 0.45, r * 0.32, r * 0.18, -0.5, 0, TAU); ctx.fill();
  const la = G.enemies && G.enemies.length ? p.look : p.face, lx = Math.cos(la) * 2.2, ly = Math.sin(la) * 2.2;
  const blink = !copy && cacheEyesShut() ? 0.12 : Math.floor(G.time * 10) % 37 === 0 ? 0.2 : 1;   // les yeux fermés pendant qu'on compte
  for (const s of [-1, 1]) {
    const ex = Math.cos(la) * 4 + Math.cos(la + Math.PI / 2) * s * 4.6, ey = Math.sin(la) * 4 + Math.sin(la + Math.PI / 2) * s * 4.6;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(ex, ey, 3.4, 3.8 * blink, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = C.graphite; ctx.beginPath(); ctx.arc(ex + lx * 0.6, ey + ly * 0.6, 1.7 * blink, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

function drawWorld() {
  const v = viewRect();
  ctx.save();
  const sh = G.calm ? 0 : G.cam.shake;
  ctx.translate(W / 2 + (sh ? vrnd(-sh, sh) : 0), H / 2 + (sh ? vrnd(-sh, sh) : 0));
  ctx.scale(ZOOM, ZOOM); ctx.translate(-G.cam.x, -G.cam.y);
  drawPage(v);
  const inView = (x, y, m = 80) => x > v.x0 - m && x < v.x1 + m && y > v.y0 - m && y < v.y1 + m;
  if (G.state === 'title' || (G.state === 'bestiaire' && G.bestFrom === 'title')) { for (const d of G.deco) if (inView(d.x, d.y)) drawEnemy(d); ctx.restore(); return; }
  if (G.trous) drawTrous(inView);   // les trous de la perforatrice : on y voit le pupitre
  // flaques
  for (const pd of G.puddles) { ctx.globalAlpha = 0.28 * Math.min(1, pd.life / pd.max * 2); ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(pd.x, pd.y, pd.r * (0.85 + 0.15 * Math.sin(pd.life * 6)), 0, TAU); ctx.fill(); }
  ctx.globalAlpha = 1;
  if (G.cafes) drawBrouillonGround(v);   // flaques de café
  drawJacShadows();   // l'ombre des ratures qui sautent à cloche-pied
  drawBilRond();   // la partie de billes : le rond à la craie, les billes et le calot, la pluie de billes
  drawChzGround();   // les chaises musicales : le tourne-disque, ses chaises et son bras
  drawChpGround();   // le chat perché : les empreintes, le terrain à la craie, les perchoirs et le fil de la pelote
  drawFrtGround();   // le furet : le rond de la ronde et la boucle de laine rouge
  drawChfGround();   // pierre, feuille, ciseaux : le terrain à la craie et ses trois cases
  drawTacGround();   // le tir à la corde : les traits de craie, la corde et son ruban rouge
  // cercles de flammes (POINT DE FEU)
  if (G.fires) for (const f of G.fires) {
    if (!inView(f.x, f.y, f.r + 40)) continue;
    const a = Math.min(1, f.life / f.max * 2.5, (f.max - f.life) * 6);
    ctx.save(); ctx.globalAlpha = 0.16 * a; ctx.fillStyle = C.fire; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, TAU); ctx.fill();
    ctx.globalAlpha = 0.75 * a; ctx.strokeStyle = C.fire; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.beginPath();
    const n = 14;
    for (let i = 0; i < n; i++) {
      const an = f.seed + i / n * TAU, h = 14 + 9 * Math.sin(G.time * 11 + i * 2.3), x = f.x + Math.cos(an) * f.r, y = f.y + Math.sin(an) * f.r;
      ctx.moveTo(x - 5, y + 3); ctx.quadraticCurveTo(x - 4, y - h * 0.5, x, y - h); ctx.quadraticCurveTo(x + 4, y - h * 0.5, x + 5, y + 3);
    }
    ctx.stroke(); ctx.restore();
  }
  // points en chute (ombre)
  for (const pt of G.points) if (!pt.done && pt.t > 0) { const k = pt.t / pt.fall; ctx.fillStyle = 'rgba(18,39,95,' + (0.1 + 0.25 * k) + ')'; ctx.beginPath(); ctx.ellipse(pt.x, pt.y, pt.r * (0.3 + 0.7 * k), pt.r * (0.3 + 0.7 * k) * 0.8, 0, 0, TAU); ctx.fill(); }
  if (G.sweeps) drawLignes();
  if (G.morpionFx) drawMorpion(v);
  if (G.labyFx) drawLaby(v);
  if (G.calcFx) drawCalc(v);
  if (G.marelleFx) drawMarelle(v);
  if (G.rimesFx) drawRimes(v);
  if (G.agendaFx) drawAgenda(v);
  if (G.colles) drawColles(v);
  if (G.motFx) drawMot(v);
  if (G.ctrlFx) drawCtrlFx();
  if (G.boites) drawChamboule();   // le stand du chamboule-tout, ses boîtes et le pompon du manège
  if (G.coloFx) drawColoriage(v);   // le coloriage magique, ses numéros et ses crayons
  if (G.oieVols) drawOieBoard(v);   // le jeu de l'oie : la spirale et le pion
  if (G.dedis) drawDedis(v);   // les dédicaces des copains
  // lettres
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const it of G.items) {
    if (!inView(it.x, it.y)) continue;
    const bob = Math.sin(it.t * 4) * 2, sz = it.rare ? 30 : 24;
    ctx.save(); ctx.translate(it.x, it.y + bob); ctx.rotate(it.rot);
    if (it.ch === G.dicteeWord[G.dicteeProg]) drawHighlight(-13, -10, 26, 20, C.hl);
    if (it.rare) drawHighlight(-14, -11, 28, 22, C.hlPink);
    if (it.date) { ctx.strokeStyle = DATEUR_INK; ctx.lineWidth = 2; ctx.strokeRect(-15, -14, 30, 28); }   // datée : elle compte double
    ctx.font = '700 ' + sz + 'px ' + FONT_MAIN; ctx.fillStyle = it.rare ? C.gold : C.ink; ctx.fillText(it.ch, 0, 1);
    ctx.restore();
  }
  if (G.songs) drawRefrain(v);
  if (G.fills) drawFigure();
  if (G.chests) drawTresor(v);
  if (G.glows) drawEnlu(v);
  if (G.stamps) drawSceau(v);
  if (G.trail) drawTrail();
  if (G.dates) drawDateurUnder();   // les empreintes fraîches du tampon dateur
  if (G.digits) drawCaletUnder();   // l'écran de la calculatrice, imprimé sur la page
  if (G.scotchs) drawSecUnder();   // les rubans de scotch collés à la page
  if (G.sauces) drawCantUnder();   // les flaques de sauce et les ronds où elle va tomber
  if (G.oeufs) drawFermeUnder();   // les œufs dans l'herbe
  if (G.noix) drawVergUnder();   // les flaques de jus et les ronds où retombent les noisettes
  drawCueillette();   // les pommes talées, la confiture et le pommier à secouer, sous les ratures
  if (G.abaisses) drawCuisUnder();   // la pâte étalée, la bande du rouleau et les ronds des emporte-pièces
  drawRecette();   // le saladier et les ingrédients de la tarte, sous les ratures
  drawBrevet();   // le couloir du brevet, le plot de départ et le mur à toucher
  drawPiscUnder();   // le rond où le Requin Gonflable va sauter
  drawPatUnder();   // la glace neuve, les couloirs du pingouin et de la Surfaceuse, la visée des crosses
  drawPatTrail();   // les rayures des patins (et le sillage doré du tour d'honneur)
  drawSlalom();   // les portes du slalom
  drawSolo();   // la lumière du solo et son faisceau
  drawScUnder();   // le rond de la marionnette, celui du tambour et le couloir du Dragon
  if (G.baves) drawPotUnder();   // la bave d'escargot, les taupinières et la terre qui se fendille
  drawJardin();   // le carré à semer et ses légumes, sous les ratures
  drawTroupeau();   // l'enclos et les moutons à rentrer, sous les ratures
  drawSelf();   // le tapis du self et ses assiettes, sous les ratures (et le rang deux par deux)
  drawDactylo();   // la machine à écrire et son clavier géant, sous les ratures (pour qu'on les voie passer dessus)
  // ennemis
  for (const e of G.enemies) if (inView(e.x, e.y, e.r + 300)) drawEnemy(e);
  // lunes
  if (G.S && G.S.moons) {
    const R = 74 + 6 * G.S.moons;
    for (let i = 0; i < G.S.moons; i++) {
      const a = G.moonA + i / G.S.moons * TAU, mx = G.p.x + Math.cos(a) * R, my = G.p.y + Math.sin(a) * R;
      const rousse = lvl('LUNE_ROUSSE');   // la lune rousse : orange, avec une traîne de feu
      ctx.strokeStyle = rousse ? 'rgba(232,116,44,0.3)' : 'rgba(29,58,138,0.18)'; ctx.lineWidth = rousse ? 9 : 6; ctx.beginPath(); ctx.arc(G.p.x, G.p.y, R, a - (rousse ? 0.8 : 0.5), a); ctx.stroke();
      ctx.font = '700 34px ' + FONT_MAIN; ctx.fillStyle = rousse ? C.fire : C.ink; ctx.fillText('o', mx, my - 3);
    }
  }
  // gouttes
  ctx.lineCap = 'round';
  for (const s of G.shots) {
    ctx.strokeStyle = 'rgba(29,58,138,0.35)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(s.x - s.vx * 0.03, s.y - s.vy * 0.03); ctx.lineTo(s.x, s.y); ctx.stroke();
    ctx.fillStyle = s.copie ? '#8b8b92' : s.neige ? '#7fb3e0' : s.copain ? s.copain : s.voisin ? VOISIN.ink : s.echo ? C.inkLight : G.S.burn ? '#2b4fb5' : C.ink; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU); ctx.fill();
    if (G.S.burn) { ctx.fillStyle = C.fire; ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 0.45, 0, TAU); ctx.fill(); }
  }
  if (G.quotes) drawCitations();
  // traits rouges du boss
  ctx.strokeStyle = C.red; ctx.lineWidth = 4;
  for (const b of G.ebul) { if (b.note || b.deg || b.cork || b.blot || b.ink || b.fleur || b.crayon || b.copeau || b.sheet || b.sun || b.bead || b.eq || b.agrafe || b.vers || b.heure || b.lettre || b.tampon || b.lettreT || b.epine || b.etoile || b.zz || b.craie || b.gum || b.glace || b.neige || b.aig || b.reflet || b.defn || b.pageV || b.interc || b.postit || b.pois || b.bulle || b.paille || b.grain || b.pepin || b.jus || b.pomPep || b.pate || b.miette || b.farineB || b.goutteP || b.crepon || b.confetti || b.palet || b.glacon || b.givre) continue; const n = Math.hypot(b.vx, b.vy) || 1; ctx.beginPath(); ctx.moveTo(b.x - b.vx / n * 9, b.y - b.vy / n * 9); ctx.lineTo(b.x + b.vx / n * 9, b.y + b.vy / n * 9); ctx.stroke(); }
  drawNoteBullets();
  drawDegBullets();
  if (G.waves) drawWaves();
  if (G.lines) drawLines();
  if (G.tents) drawCarteFx();
  if (G.strokes) drawCalliFx(v);
  if (G.ribbons) drawGardeFx();
  if (G.tapes) drawBrouillonFx();
  if (G.lobs) drawVacancesFx();
  if (G.tables) drawTablesFx();
  if (G.sifflets) drawRecreFx();
  if (G.pieds) drawPoesieFx();
  if (G.agendaFx) drawTextesFx();   // aiguilles, douze heures, réveils et cocottes
  if (G.ctrlFx) drawBulletinFx();   // le couloir des zéros qui visent
  if (G.vols) drawCampFx();   // le piqué des moustiques, épines, étoiles et « z » (de jour)
  if (G.boites) { drawKermesseFx(); drawMoulinets(); }   // là où les sacs retombent, et les moulinets gagnés
  if (G.motFx) drawCarnetFx();   // ombre du tampon, lettres, encre, enveloppes ouvertes
  if (G.enemies) drawPhotoFx();   // vitre, lumière et feuilles de la photocopieuse
  if (G.agrafes) drawAgrafFx();   // agrafes en vol, plantées, et ratures clouées
  if (G.confettis) drawPerfoFx();   // là où la perforatrice va retomber, et ses confettis
  if (G.enemies) drawTailleFx();   // le cercle et la spirale du taille-crayon électrique
  if (G.dates) drawDateurFx();   // le cadre du tampon dateur, et les ratures datées
  if (G.digits) drawCaletFx();   // les chiffres annoncés en pointillés, et le « hELLO »
  if (G.vivants) drawVivants();   // les dessins coloriés qui ont pris vie
  if (G.oieVols) drawOieTop();   // le dé, et l'oie qui s'envole
  if (G.oeufs) drawFermeFx();   // paille, grains de blé et le vent de la girouette
  if (G.noix) drawVergFx();   // noisettes et pommes en l'air, gouttes de jus et pépins
  drawCueilTop();   // les pommes qui tombent du pommier
  drawRecTop();   // l'ingrédient qu'on porte, et les parts de tarte qui volent
  drawSillage();   // les bulles du crawl et l'anneau de la grande vague
  drawPiscFx();   // les gouttes d'eau et les vagues du Requin
  drawPatFx();   // les palets, les glaçons et la neige de la Surfaceuse
  drawScFx();   // les flammes en crépon, les confettis et le BOUM des tambours
  drawRoses();   // la pluie de roses en papier
  if (G.abaisses) drawCuisFx();   // pâte, miettes, farine, emporte-pièces en l'air, et les nuages de farine par-dessus tout
  if (G.baves) drawPotFx();   // pépins, vrilles et papillons
  drawJardFx();   // les légumes qui volent du panier
  drawTroupFx();   // l'onde de laine et les ratures emmitouflées
  if (G.platees) drawCantFx();   // petits pois, bulles, sauce en vol, opercules et couvercle
  if (G.anneaux) drawSecFx();   // intercalaires, post-its en vol et anneaux du classeur
  if (G.chuts) drawBibFx();   // mots du dictionnaire, pages qui volent et cercles de silence
  if (G.foyers) drawSciFx();   // aigrettes, reflets, le saut des grenouilles et les rayons de la Loupe
  if (G.avalanches) drawNeigeFx();   // éclats de glace, boules de neige, la claque et l'avalanche
  if (G.crisses) drawDernierFx();   // craies, chewing-gum, courant d'air, brosse et cercles de craie
  for (const e of G.enemies) if (e.type === 'soupir' && e.phase === 'fade') {   // là où le soupir va se poser
    ctx.save(); ctx.strokeStyle = C.pencil; ctx.globalAlpha = 0.7; ctx.setLineDash([5, 6]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(e.bx, e.by, 14 + 8 * (e.pt / 0.65), 0, TAU); ctx.stroke(); ctx.restore();
  }
  drawDouble();
  drawFarandole();   // les copains du dernier jour
  drawBonhomme();   // la boule qui roule et le bonhomme de neige
  drawRangement();   // l'étagère, les livres à ranger et le livre animé
  drawHaricot();   // le bocal, l'arrosoir, le nuage de pluie et le haricot magique
  drawVoisin();
  drawPlayer();
  drawPlayerPin();
  drawColoHeld();   // le crayon de couleur en main
  drawCerf();   // le cerf-volant, par terre ou en l'air au bout de son fil
  drawScoub();   // le scoubidou : les fils par terre, le fil tressé, les nœuds et les ratures ficelées
  drawCoc();   // la cocotte en papier, ses pastilles, l'oiseau plié et les prédictions en cours
  drawCocFortune();   // la prédiction, sur son billet
  drawCache();   // le cache-cache : la bosse sous la page, le chaud et le froid, le « coucou » et les gommettes collées
  drawBil();   // les billes : la visée, les billes gagnées qui sautent dans le sac, le compte au-dessus de la goutte
  drawJac();   // « Jacques a dit » : le pantin de papier, sa bulle et la flèche de l'ordre
  drawChz();   // les chaises musicales : les chapeaux de fête, les notes, le « STOP ! » et le disque-frisbee
  drawChp();   // le chat perché : les oreilles, les perchées qui comptent, la pelote de laine
  drawFrt();   // le furet : les poings de la ronde, l'anneau qui court, les paroles et le petit furet
  drawChf();   // pierre, feuille, ciseaux : la main qui hésite, « chi-fou-mi ! », le score et le coup gagnant qui s'envole
  drawTac();   // le tir à la corde : le rond du « hisse », la jauge du ruban, les étoiles des ratures tombées
  for (const pt of G.points) {
    if (pt.done) { const k = (pt.t - pt.fall) / 0.6; ctx.strokeStyle = 'rgba(18,39,95,' + (1 - k) + ')'; ctx.lineWidth = 6 * (1 - k) + 1; ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r * ease(k), 0, TAU); ctx.stroke(); continue; }
    if (pt.t < 0) continue;
    const k = pt.t / pt.fall, h = (1 - k) * 420, pr = pt.r * 0.32; ctx.fillStyle = C.inkDeep; ctx.beginPath(); ctx.arc(pt.x, pt.y - h, pr, 0, TAU); ctx.fill();
    if (pt.comma) { ctx.beginPath(); ctx.moveTo(pt.x + pr * 0.9, pt.y - h + pr * 0.1); ctx.quadraticCurveTo(pt.x + pr * 0.6, pt.y - h + pr * 2.2, pt.x - pr * 0.9, pt.y - h + pr * 2.4); ctx.quadraticCurveTo(pt.x + pr * 0.1, pt.y - h + pr * 1.4, pt.x - pr * 0.2, pt.y - h + pr * 0.6); ctx.fill(); }
  }
  // ondes (PLUME AU VENT, mots composés)
  if (G.rings) for (const r of G.rings) {
    const k = r.t / r.dur; ctx.save(); ctx.globalAlpha = 1 - k; ctx.strokeStyle = r.color; ctx.lineWidth = 7 * (1 - k) + 1.5;
    ctx.setLineDash([18, 10]); ctx.beginPath(); ctx.arc(r.x, r.y, r.r * ease(k * 1.4), 0, TAU); ctx.stroke(); ctx.restore();
  }
  // particules
  for (const q of G.parts) { ctx.globalAlpha = Math.min(1, q.life / q.max * 1.5); ctx.fillStyle = q.color; ctx.fillRect(q.x - q.size / 2, q.y - q.size / 2, q.size, q.size); }
  ctx.globalAlpha = 1;
  if (G.chapter && CH().paper === 'neige' && G.state !== 'title') drawNeigeFlocons(v);   // il neige sur la page
  for (const t of G.texts) txt(t.text, t.x, t.y - t.t * 40, t.size, { color: t.color, alpha: 1 - t.t / t.dur, hl: C.hl });
  ctx.restore();
}

function drawStamp(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.09); ctx.globalAlpha = 0.86;
  ctx.strokeStyle = C.red; ctx.lineWidth = 2.5 * s; roundRect(-78 * s, -27 * s, 156 * s, 54 * s, 8 * s); ctx.stroke();
  ctx.lineWidth = 1 * s; roundRect(-72 * s, -21 * s, 144 * s, 42 * s, 5 * s); ctx.stroke();
  ctx.fillStyle = C.red; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '700 ' + (22 * s) + 'px ' + FONT_MAIN; ctx.fillText('itération n° ' + GAME_META.iteration, 0, -4 * s);
  ctx.font = '400 ' + (15 * s) + 'px ' + FONT_MAIN; ctx.fillText(frDate(GAME_META.date), 0, 13 * s);
  ctx.restore();
}
function frDate(iso) { const m = ['janv.', 'févr.', 'mars', 'avril', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']; const [y, mo, d] = iso.split('-').map(Number); return d + ' ' + m[mo - 1] + ' ' + y; }
function mmss(t) { t = Math.max(0, Math.floor(t)); return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); }

function drawHUD() {
  const p = G.p, s = U, top = SAFE.t + 14 * s, left = SAFE.l + 18 * s, right = W - SAFE.r - 18 * s, bottom = H - SAFE.b - 14 * s;
  // cœurs = gouttes
  for (let i = 0; i < p.maxHp; i++) {
    const x = left + 14 * s + i * 30 * s, y = top + 18 * s, full = i < p.hp;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-Math.PI / 2);
    ctx.beginPath(); ctx.moveTo(-20, 0); ctx.bezierCurveTo(-12, -3, -9, -10, 0, -10); ctx.arc(0, 0, 10, -Math.PI / 2, Math.PI / 2); ctx.bezierCurveTo(-9, 10, -12, 3, -20, 0);
    if (full) { ctx.fillStyle = C.ink; ctx.fill(); } ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
  }
  txt('niveau ' + G.level, left, top + 54 * s, 24 * s, { align: 'left', color: C.graphite });
  // chapitre + chrono
  txt((G.devoir ? 'Devoir du jour · chapitre ' : 'Chapitre ') + CH().num + (G.endless ? ' · page libre' : ''), W / 2, top + 12 * s, 22 * s, { color: G.devoir ? C.red : C.graphite, weight: 400 });
  txt(mmss(G.t), W / 2, top + 42 * s, 38 * s, { color: C.ink });
  // barre du boss
  if (G.boss) {
    const bw = Math.min(520 * s, W - 220 * s), bx = W / 2 - bw / 2, by = top + 72 * s, k = clamp(G.boss.hp / G.boss.maxHp, 0, 1);
    txt(CH().bossName, W / 2, by - 2 * s, 21 * s, { color: C.red });
    ctx.save(); ctx.strokeStyle = C.red; ctx.lineWidth = 2; ctx.strokeRect(bx, by + 12 * s, bw, 12 * s);
    ctx.fillStyle = 'rgba(200,66,74,0.75)'; ctx.fillRect(bx + 2, by + 14 * s, (bw - 4) * k, 12 * s - 4); ctx.restore();
  }
  // tampon d'itération
  const compact = G.input.touch && !G.demo;
  if (compact) drawStamp(right - 62 * s, top + 92 * s, s * 0.78); else drawStamp(right - 80 * s, top + 30 * s, s);
  // mots acquis
  let y = top + (compact ? 136 : 84) * s;
  // la liste se resserre quand elle s'allonge (mots composés), pour ne jamais descendre sur la dictée
  // (depuis l'itération 9, les lettres rapetissent avec l'interligne : vingt mots tiennent sans se chevaucher)
  const room = bottom - 110 * s - y, need = G.motOrder.reduce((n, k) => n + (isCompose(k) ? 34 : 40), 0) * s, sq = need > room ? Math.max(0.5, room / need) : 1;
  const fz = 21 * s * Math.min(1, 0.15 + sq), ds = s * Math.min(1, 0.1 + sq);
  for (const k of G.motOrder) {
    if (isCompose(k)) { txt(MOTS[k].label, right - 4 * s, y + 6 * ds, fz, { align: 'right', color: C.ink, hl: C.hlGold }); y += 34 * s * sq; continue; }
    txt(MOTS[k].label, right - 4 * s, y, fz, { align: 'right', color: C.ink });
    for (let i = 0; i < MOTS[k].max; i++) { ctx.fillStyle = i < lvl(k) ? C.ink : 'rgba(29,58,138,0.2)'; ctx.beginPath(); ctx.arc(right - 4 * s - (MOTS[k].max - 1 - i) * 9 * ds, y + 15 * ds, 3 * ds, 0, TAU); ctx.fill(); }
    y += 40 * s * sq;
  }
  // dictée
  const word = G.dicteeWord, fs = 30 * s, gap = 24 * s, dy = bottom - 56 * s;
  txt('Dictée :', W / 2 - (word.length * gap) / 2 - 16 * s, dy, 22 * s, { align: 'right', color: C.graphite, weight: 400 });
  for (let i = 0; i < word.length; i++) {
    const x = W / 2 - (word.length * gap) / 2 + i * gap + gap / 2;
    if (i === G.dicteeProg) drawHighlight(x - 11 * s, dy - 12 * s, 22 * s, 22 * s, C.hl);
    if (i < G.dicteeProg) txt(word[i], x, dy, fs, { color: C.ink });
    else { txt(i === G.dicteeProg ? word[i] : '_', x, dy, i === G.dicteeProg ? fs : fs * 0.8, { color: i === G.dicteeProg ? C.pencil : 'rgba(46,46,51,0.35)', alpha: i === G.dicteeProg ? 0.6 : 1 }); }
  }
  // barre d'expérience : une ligne qu'on écrit
  const bw = Math.min(W - 80 * s, 700 * s), bx = W / 2 - bw / 2, by = bottom - 18 * s;
  ctx.save(); ctx.strokeStyle = C.rule; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + bw, by); ctx.stroke();
  ctx.strokeStyle = C.ink; ctx.lineWidth = 5 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(bx, by);
  const k = clamp(G.xp / G.xpNext, 0, 1), steps = Math.max(1, Math.floor(k * 60));
  for (let i = 1; i <= steps; i++) ctx.lineTo(bx + bw * k * i / steps, by + Math.sin(i * 1.7) * 1.6 * s);
  ctx.stroke(); ctx.restore();
  // contrôles tactiles
  drawDevoirHUD();
  drawEmploiHUD();   // l'emploi du temps du chapitre XII
  drawCtrlHUD();   // la copie du contrôle surprise
  drawChambouleHUD();   // le ticket du chamboule-tout
  drawBocalHUD();   // le bocal de lucioles de la veillée
  drawFaraHUD();   // les six places de la farandole
  drawBhHUD();   // les trois boules du bonhomme de neige
  drawRgHUD();   // les trois livres à ranger
  drawDactyHUD();   // le mot à taper à la machine
  drawSelfHUD();   // le plateau du self
  drawTroupHUD();   // les moutons à rentrer
  drawCueilHUD();   // le panier de la cueillette
  drawRecHUD();   // la fiche de la recette
  drawBrevHUD();   // le brevet de natation, ses longueurs et ses écussons
  drawSlalomHUD();   // le slalom, ses portes et son chrono
  drawSoloHUD();   // le solo, son acte et ses étoiles
  drawJardHUD();   // le carré à semer
  drawHaHUD();   // les trois arrosages du haricot
  if (G.input.touch && !G.demo && !devoirHas('sansPate')) {
    const bxp = W - SAFE.r - 70 * s, byp = H - SAFE.b - 110 * s;
    ctx.save(); ctx.globalAlpha = p.dashCd > 0 ? 0.35 : 0.85; ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(bxp, byp, 40 * s, 0, TAU); ctx.fill(); ctx.restore();
    txt('pâté', bxp, byp, 24 * s, { color: C.paper });
    const j = G.input.joy;
    if (j && j.active) { ctx.save(); ctx.globalAlpha = 0.25; ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(j.ox, j.oy, 55 * s, 0, TAU); ctx.stroke(); ctx.globalAlpha = 0.5; ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(j.ox + clamp(j.x - j.ox, -55 * s, 55 * s), j.oy + clamp(j.y - j.oy, -55 * s, 55 * s), 18 * s, 0, TAU); ctx.fill(); ctx.restore(); }
  }
  if (G.demo) txt('démo automatique', left, bottom - 18 * s, 20 * s, { align: 'left', color: C.pencil, weight: 400 });
}

function drawCaptions() {
  let y = SAFE.t + (G.state === 'title' ? 60 : 150) * U;
  // écran étroit : les sous-titres passent au-dessus de la dictée, loin de la liste des mots
  if (W < 700 && G.state !== 'title') y = H - SAFE.b - (190 + 52 * (G.captions.length - 1)) * U;
  if (G.state === 'bestiaire') y = H - SAFE.b - (104 + 52 * (G.captions.length - 1)) * U;
  for (const c of G.captions) {
    const a = Math.min(1, c.t * 4, (c.dur - c.t) * 2.5);
    const hl = c.style === 'pink' ? C.hlPink : c.style === 'green' ? C.hlGreen : C.hl;
    ctx.font = '700 ' + (34 * U) + 'px ' + FONT_MAIN;
    const size = 34 * U * Math.min(1, (W - 40) / Math.max(1, ctx.measureText(c.text).width + 34 * U * 0.5));
    txt(c.text, W / 2, y, size, { color: C.inkDeep, alpha: a, hl, rot: -0.012 });
    y += 52 * U;
  }
}

function dimPage(a) { ctx.fillStyle = 'rgba(250,249,242,' + a + ')'; ctx.fillRect(0, 0, W, H); }

function cardRects() {
  const n = G.choices.length, vertical = W < 760;
  const out = [];
  if (vertical) {
    const cw = Math.min(W - 40, 460), ch = Math.min(150, (H - 220 * U) / n - 14);
    for (let i = 0; i < n; i++) out.push({ x: W / 2 - cw / 2, y: H * 0.5 - (n * (ch + 14)) / 2 + i * (ch + 14) + 40 * U, w: cw, h: ch, v: true });
  } else {
    const cw = Math.min(300 * U, (W - 100) / 3 - 20), ch = cw * 1.12;
    for (let i = 0; i < n; i++) out.push({ x: W / 2 - (n * (cw + 26) - 26) / 2 + i * (cw + 26), y: H / 2 - ch / 2 + 30 * U, w: cw, h: ch, v: false });
  }
  return out;
}
function drawLevelUp() {
  dimPage(0.72);
  const k = ease(G.stateT * 3.5);
  txt('Choisis un mot', W / 2, H / 2 - (W < 760 ? 0.36 * H : 230 * U), 58 * U, { font: FONT_CURSIVE, weight: 400, color: C.ink, alpha: k });
  const rects = cardRects();
  rects.forEach((r, i) => {
    const key = G.choices[i], M = MOTS[key], L = lvl(key), sel = i === G.sel;
    const yo = (1 - ease(G.stateT * 4 - i * 0.15)) * 60;
    ctx.save(); ctx.translate(r.x + r.w / 2, r.y + r.h / 2 + yo); ctx.rotate((i - 1) * 0.02 + (sel ? 0 : 0.004));
    ctx.globalAlpha = clamp(G.stateT * 4 - i * 0.15, 0, 1);
    ctx.shadowColor = 'rgba(40,40,30,0.25)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
    ctx.fillStyle = '#fffef9'; ctx.fillRect(-r.w / 2, -r.h / 2, r.w, r.h);
    ctx.shadowColor = 'transparent';
    // fiche bristol : une ligne rouge, des lignes bleues
    ctx.strokeStyle = C.margin; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-r.w / 2, -r.h / 2 + 46 * U); ctx.lineTo(r.w / 2, -r.h / 2 + 46 * U); ctx.stroke();
    ctx.strokeStyle = C.ruleMinor; ctx.lineWidth = 1;
    for (let yy = -r.h / 2 + 46 * U + 26 * U; yy < r.h / 2 - 6; yy += 26 * U) { ctx.beginPath(); ctx.moveTo(-r.w / 2, yy); ctx.lineTo(r.w / 2, yy); ctx.stroke(); }
    if (sel) { ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.strokeRect(-r.w / 2 - 5, -r.h / 2 - 5, r.w + 10, r.h + 10); }
    if (M.from) { ctx.strokeStyle = C.gold; ctx.lineWidth = 2; ctx.setLineDash([6, 5]); ctx.strokeRect(-r.w / 2 + 6, -r.h / 2 + 6, r.w - 12, r.h - 12); ctx.setLineDash([]); }
    ctx.restore();
    const cx = r.x + r.w / 2, top = r.y + yo;
    ctx.save(); ctx.globalAlpha = clamp(G.stateT * 4 - i * 0.15, 0, 1);
    txt(String(i + 1), r.x + 16 * U, top + 22 * U, 22 * U, { color: C.margin, align: 'left' });
    txt(M.from ? 'mot composé' : L ? 'niveau ' + (L + 1) : 'nouveau', r.x + r.w - 14 * U, top + 22 * U, 20 * U, { color: M.from ? C.gold : C.margin, align: 'right', weight: M.from ? 700 : 400 });
    const wordSize = Math.min(46 * U, r.w / (M.label.length * 0.62));
    txt(M.label, cx, top + (r.v ? 70 : 92) * U, wordSize, { color: C.ink, hl: M.from ? C.hlGold : sel ? C.hl : null });
    if (M.from && !r.v) txt(M.from.map(f => MOTS[f].label).join(' + '), cx, top + 124 * U, 18 * U, { color: C.gold, weight: 400 });
    ctx.restore();
    ctx.save(); ctx.globalAlpha = clamp(G.stateT * 4 - i * 0.15, 0, 1);
    wrap(M.desc, cx, top + (r.v ? 104 : M.from ? 156 : 142) * U, r.w - 30 * U, 22 * U, 26 * U, C.graphite, 400);
    if (!r.v) txt(M.eff(L), cx, top + r.h - 30 * U, 22 * U, { color: C.ink });
    ctx.restore();
  });
  txt(G.input.touch ? 'Touche une fiche' : 'Touches 1, 2, 3 ou clic', W / 2, H - SAFE.b - 30 * U, 22 * U, { color: C.pencil, weight: 400 });
}
function wrap(s, x, y, maxW, size, lh, color, weight = 700) {
  ctx.font = weight + ' ' + size + 'px ' + FONT_MAIN;
  const words = s.split(' '); let line = '', yy = y; const lines = [];
  for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
  lines.push(line);
  for (const l of lines) { txt(l, x, yy, size, { color, weight }); yy += lh; }
  return yy;
}

function drawTitle() {
  const s = U, t = G.stateT;
  dimPage(0.35);
  const reveal = ease(t / 1.7);
  const ty = H * 0.38 + (slipShown() ? 26 * s : 0);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W * 0.15 + W * 0.85 * reveal, H); ctx.clip();
  txt('Inachevé', W / 2, ty, Math.min(150 * s, W / 6.2), { font: FONT_CURSIVE, weight: 400, color: C.ink });
  ctx.restore();
  // soulignement
  if (t > 1.4) {
    const k = ease((t - 1.4) / 0.6), w = Math.min(560 * s, W * 0.7);
    ctx.save(); ctx.strokeStyle = C.margin; ctx.lineWidth = 3.5 * s; ctx.lineCap = 'round'; ctx.beginPath();
    for (let i = 0; i <= 40 * k; i++) { const x = W / 2 - w / 2 + w * i / 40, y = ty + 82 * s + Math.sin(i * 0.5) * 3 * s; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke(); ctx.restore();
  }
  const a = clamp((t - 1.2) * 2, 0, 1);
  txt('un jeu qui s’écrit tout seul, toutes les douze heures', W / 2, ty + 128 * s, Math.min(32 * s, W / 22), { color: C.graphite, weight: 400, alpha: a });
  txt(G.input.touch ? 'Touche l’écran pour commencer' : 'Appuie sur Entrée pour commencer', W / 2, ty + 196 * s, Math.min(38 * s, W / 18), { color: C.ink, alpha: a * (0.6 + 0.4 * Math.sin(G.time * 3)), hl: C.hl });
  if (!G.input.touch) txt('ZQSD, WASD ou flèches : bouger    Espace : pâté d’encre    Échap : pause    Tab : le bureau    N : voisin    J : devoir du jour    B : bestiaire    I : images    M : son', W / 2, ty + 252 * s, Math.min(22 * s, W / 40), { color: C.pencil, weight: 400, alpha: a });
  else txt('Glisse pour bouger, bouton « pâté » pour foncer', W / 2, ty + 252 * s, 22 * s, { color: C.pencil, weight: 400, alpha: a });
  const news = 'Nouveau : le chapitre XXIX, la patinoire ! Glisse entre les portes du slalom, et gare à la Surfaceuse.';
  txt(news, W / 2, ty + (G.best ? 322 : 290) * s, Math.min(22 * s, W / 30), { color: C.ink, weight: 400, alpha: a * 0.85 });
  const bn = bestCount(), un = unionCount(), keyI = G.input.touch ? ' (au bout du bestiaire)' : ' (touche I)';
  const bnews = !G.bonsPoints ? 'Nouveau : les bons points ! Chaque exploit en rapporte, et dix bons points font une image' + keyI + '.'
    : W < 760 ? 'Bestiaire : ' + bn + ' / ' + BEST_TYPES.size + ' · images : ' + imageCount() + ' / ' + IMAGES.length
    : 'Bestiaire : ' + bn + ' / ' + BEST_TYPES.size + ' · unions : ' + un + ' / ' + UNIONS.length + ' · ' + G.bonsPoints + ' bon' + (G.bonsPoints > 1 ? 's' : '') + ' point' + (G.bonsPoints > 1 ? 's' : '') + ', ' + imageCount() + ' image' + (imageCount() > 1 ? 's' : '') + ' sur ' + IMAGES.length + keyI;
  txt(bnews, W / 2, ty + (G.best ? 354 : 322) * s, Math.min(22 * s, W / 30), { color: C.margin, weight: 400, alpha: a * 0.9 });
  if (G.best) txt('meilleur score : ' + G.best, W / 2, ty + 290 * s, 22 * s, { color: C.margin, weight: 400, alpha: a });
  drawDevoirSlip(a);
  drawStamp(W - SAFE.r - 110 * s, SAFE.t + 48 * s, s * 1.1);
}

// « dictées · refrains · figures », selon ce que la partie a connu
function endTally() {
  const parts = [['dictées', G.dictees]];
  if (G.lignes) parts.push(['lignes', G.lignes]);
  if (G.refrains) parts.push(['refrains', G.refrains]);
  if (G.figures) parts.push(['figures', G.figures]);
  if (G.tresors) parts.push(['trésors', G.tresors]);
  if (G.enlus) parts.push(['lettrines', G.enlus]);
  if (G.sceaux) parts.push(['ex-libris', G.sceaux]);
  if (G.morpions) parts.push(['morpions', G.morpions]);
  if (G.labys) parts.push(['labyrinthes', G.labys]);
  if (G.calculs) parts.push(['calculs', G.calculs]);
  if (G.marelles) parts.push(['marelles', G.marelles]);
  if (G.immobiles) parts.push(['« soleil ! » tenus', G.immobiles]);
  if (G.poemes) parts.push(['poèmes', G.poemes]);
  if (G.agendas) parts.push(['devoirs cochés', G.agendas]);
  if (G.signatures) parts.push(['mots signés', G.signatures]);
  if (G.controles) parts.push(['contrôles réussis', G.controles]);
  if (G.chamboules) parts.push(['chamboule-tout gagnés', G.chamboules]);
  if (G.photos) parts.push(['photocopies', G.photos]);
  if (G.agrafPins) parts.push(['ratures agrafées', G.agrafPins]);
  if (G.tombees) parts.push(['ratures tombées', G.tombees]);
  if (G.taillees) parts.push(['ratures taillées', G.taillees]);
  if (G.datees) parts.push(['ratures datées', G.datees]);
  if (G.divisees) parts.push(['ratures divisées par deux', G.divisees]);
  if (G.coloriages) parts.push(['coloriages', G.coloriages]);
  if (G.bocaux) parts.push(['bocaux de lucioles', G.bocaux]);
  if (G.oies) parts.push(['parties de l’oie', G.oies]);
  if (G.rondes) parts.push(['rondes des copains', G.rondes]);
  if (G.bonshommes) parts.push(['bonshommes de neige', G.bonshommes]);
  if (G.haricots) parts.push(['haricots magiques', G.haricots]);
  if (G.contes) parts.push(['histoires du soir', G.contes]);
  if (G.dactys) parts.push(['mots tapés à la machine', G.dactys]);
  if (G.plateaux) parts.push(['plateaux du self', G.plateaux]);
  if (G.troupeaux) parts.push(['troupeaux rentrés', G.troupeaux]);
  if (G.slaloms) parts.push(['slaloms sans faute', G.slaloms]);
  if (G.solos) parts.push(['solos applaudis', G.solos]);
  if (G.brevets) parts.push(['brevets de natation', G.brevets]);
  if (G.tartes) parts.push(['tartes aux pommes', G.tartes]);
  if (G.cueillettes) parts.push(['paniers de pommes', G.cueillettes]);
  if (G.jardins) parts.push(['récoltes rentrées', G.jardins]);
  if (G.cerfs) parts.push(['cerfs-volants', G.cerfs]);
  if (G.scoubs) parts.push(['scoubidous', G.scoubs]);
  if (G.cocottes) parts.push(['cocottes', G.cocottes]);
  if (G.caches) parts.push(['parties de cache-cache', G.caches]);
  if (G.bilParties) parts.push(['parties de billes', G.bilParties]);
  if (G.jacs) parts.push(['« Jacques a dit » gagnés', G.jacs]);
  if (G.tacs) parts.push(['tirs à la corde gagnés', G.tacs]);
  if (G.chzs) parts.push(['chaises musicales gagnées', G.chzs]);
  if (G.chps) parts.push(['chats perchés gagnés', G.chps]);
  if (G.frts) parts.push(['parties de furet gagnées', G.frts]);
  if (G.chfs) parts.push(['parties de chifoumi gagnées', G.chfs]);
  if (parts.length > 4) parts.splice(1, parts.length - 4);   // la copie ne déborde plus : les dictées et les trois derniers exploits
  return parts.length > 1 ? [parts.map(q => q[0]).join(' · '), parts.map(q => q[1]).join(' · ')] : ['dictées réussies', G.dictees];
}
function drawEnd() {
  const win = G.state === 'victory', s = U, t = G.stateT;
  dimPage(Math.min(0.82, t * 1.6));
  const a = clamp(t * 2 - 0.3, 0, 1);
  const y0 = H * 0.2;
  const last = G.chapter >= CHAPTERS.length - 1;
  if (G.devoir) {   // la copie rendue : la note au stylo rouge, à droite (en haut à droite sur écran étroit)
    if (W >= 900) drawNote(W / 2 + Math.min(360 * s, W * 0.3), y0 + 250 * s, 1, t);
    else drawNote(W - SAFE.r - 122 * s, SAFE.t + 70 * s, 0.6, t);
  }
  const head = G.devoir ? (win ? 'Devoir rendu !' : 'Devoir rendu… un peu raturé.') : win ? CH().done : 'La page a été effacée.', phrase = '« ' + G.endPhrase + ' »';
  txt(head, W / 2, y0, fitFont(head, Math.min(66 * s, W / 11), FONT_CURSIVE, 400, W * 0.92), { font: FONT_CURSIVE, weight: 400, color: win ? C.ink : C.red, alpha: a });   // les longs titres (la classe verte) ne débordent plus
  txt(phrase, W / 2, y0 + 82 * s, fitFont(phrase, Math.min(32 * s, W / 26), FONT_MAIN, 400, W * 0.94), { color: C.graphite, weight: 400, alpha: a });
  const rows = [['temps', mmss((G.totalT || 0) + G.t)], ['ratures biffées', G.kills], ['lettres ramassées', G.letters], endTally(), ['niveau', G.level], ['score', G.score]];
  if (G.newCroquis) rows.splice(4, 0, ['nouveaux croquis', G.newCroquis]);
  if (G.bpRun) rows.splice(rows.length - 2, 0, ['bons points', G.bpRun + (imageCount() ? ' · ' + imageCount() + ' / ' + IMAGES.length + ' images' : '')]);
  if (G.newUnions) rows.splice(4, 0, ['nouvelles unions', G.newUnions]);
  if (G.v || G.voisinKills) rows.splice(2, 0, ['ton voisin de table', G.voisinKills + ' biffée' + (G.voisinKills > 1 ? 's' : '') + (G.voisinLends ? ' · ' + G.voisinLends + ' cœur' + (G.voisinLends > 1 ? 's' : '') + ' prêté' + (G.voisinLends > 1 ? 's' : '') : '')]);
  const rs = (rows.length > 7 ? 32 : 38) * s;   // un peu plus serré quand la partie a beaucoup à raconter
  rows.forEach(([k, v], i) => {
    const y = y0 + 150 * s + i * rs, aa = clamp(t * 3 - 1 - i * 0.25, 0, 1);
    txt(k, W / 2 - 14 * s, y, fitFont(k, 26 * s, FONT_MAIN, 400, W / 2 - 40 * s), { align: 'right', color: C.pencil, weight: 400, alpha: aa });
    txt(String(v), W / 2 + 14 * s, y, 30 * s, { align: 'left', color: C.ink, alpha: aa, hl: k === 'score' && G.newBest ? C.hl : null });
  });
  const by = y0 + 150 * s + rows.length * rs + 26 * s, ab = clamp(t * 2 - 2.2, 0, 1);
  if (G.newBest) txt('nouveau record !', W / 2, by, 26 * s, { color: C.margin, alpha: ab });
  const hint = G.devoir ? (G.input.touch ? 'Touche pour refaire le devoir' : 'Entrée : refaire le devoir    T : retour au titre') : win && !last ? (G.input.touch ? 'Touche pour tourner la page' : 'Entrée : tourner la page    R : recommencer')
    : win ? (G.input.touch ? 'Touche pour continuer en page libre' : 'Entrée : continuer en page libre    R : recommencer') : (G.input.touch ? 'Touche pour recommencer' : 'Entrée : recommencer');
  txt(hint, W / 2, by + 44 * s, 30 * s, { color: C.ink, alpha: ab, hl: C.hl });
  const foot = G.devoir ? 'Demain, un autre devoir. Le même pour tout le monde.' : win && !last ? 'Une autre page t’attend derrière celle-ci.' : win ? 'Le cahier s’arrête ici, pour l’instant. La suite s’écrit dans douze heures.' : 'La suite s’écrit dans douze heures. Itération n° ' + GAME_META.iteration + '.';
  txt(foot, W / 2, by + 92 * s, 22 * s, { color: C.pencil, weight: 400, alpha: ab });
}

function render() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.fillStyle = C.unwritten; ctx.fillRect(0, 0, W, H);
  const desk = G.state === 'bureau' || (G.state === 'bestiaire' && G.bestFrom === 'bureau');
  if (desk) drawBureau();   // le bureau remplace la page
  else {
    drawWorld();
    drawDevoirFx();   // courant d'air, brouillard de gomme
    drawLoupeScreen();   // ce qui est sous la Grande Loupe est vraiment grossi
    drawCerfWind();   // le vent du cerf-volant
    drawVacancesScreen();   // le coucher du Grand Soleil
    drawNuitScreen();   // la nuit de la colo
    drawSceneNoir();   // « Noir ! » : le Dragon de carton éteint la scène
    drawCacheScreen();   // la goutte compte jusqu'à dix, les yeux fermés
  }
  if (G.state === 'bestiaire') { if (G.bestFrom !== 'title' && !desk) drawHUD(); drawBestiaire(); }
  else if (G.state === 'title') drawTitle();
  else if (desk) { /* déjà dessiné */ }
  else {
    if (G.state === 'play' || G.state === 'levelup' || G.state === 'pause') drawPostitsEcran();   // les post-its collés sur l'écran
    drawHUD();
    drawRefrainArrow();
    drawFigureArrow();
    drawTresorArrow();
    drawEnluArrow();
    drawSceauArrow();
    drawLignesArrow();
    drawMorpionArrow();
    drawLabyArrow();
    drawCalcArrow();
    drawMarelleArrow();
    drawRimesArrow();
    drawAgendaArrow();
    drawMotArrow();
    drawCtrlArrow();
    drawChambouleArrow();
    drawColoArrow();
    drawOieArrow();
    drawCerfArrow();
    drawScoubArrow();
    drawCocArrow();
    drawBilArrow();
    drawTacArrow();
    drawChzArrow();
    drawChpArrow();
    drawFrtArrow();
    drawChfArrow();
    drawHaArrow();
    drawRgArrow();
    drawDactyArrow();
    drawSelfArrow();
    drawTroupArrow();
    drawJardArrow();
    drawCueilArrow();
    drawRecArrow();
    drawBrevArrow();
    drawSoloArrow();
    drawSlalomArrow();
    drawFaraArrow();
    drawBhArrow();
    drawVeilleeArrow();
    drawSoleilScreen();
    if (G.state === 'play') drawBestToast();
    if (G.state === 'levelup') drawLevelUp();
    else if (G.state === 'pause') { dimPage(0.7); txt('Pause', W / 2, H / 2 - 40 * U, 80 * U, { font: FONT_CURSIVE, weight: 400 }); txt(G.input.touch ? 'Touche pour reprendre' : 'Échap ou Entrée pour reprendre', W / 2, H / 2 + 40 * U, 30 * U, { hl: C.hl }); if (!G.input.touch) txt('B : ouvrir le bestiaire    I : mes images', W / 2, H / 2 + 92 * U, 22 * U, { color: C.pencil, weight: 400 }); }
    else if (G.state === 'gameover' || G.state === 'victory') drawEnd();
    else if (G.state === 'turn') drawTurn();
    if (G.state === 'play' || G.state === 'victory' || G.state === 'gameover') drawBonsToast();
  }
  if (G.state !== 'levelup') drawCaptions();
  // vignette douce
  const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.45, W / 2, H / 2, Math.hypot(W, H) * 0.62);
  g.addColorStop(0, 'rgba(60,50,30,0)'); g.addColorStop(1, 'rgba(60,50,30,0.16)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

/* ===================== La page qui se tourne ===================== */
const snapCv = document.createElement('canvas');
function snapPage() { snapCv.width = cv.width; snapCv.height = cv.height; snapCv.getContext('2d').drawImage(cv, 0, 0); }
// L'ancienne page se soulève par la droite et passe à gauche, en montrant son verso
function drawTurn() {
  const k = ease(clamp((G.stateT - 0.15) / (TURN_DUR - 0.35), 0, 1));
  if (k >= 1) return;
  const xf = W * (1 - k), sk = 70 * Math.sin(k * Math.PI), ft = xf + sk, fb = xf - sk, at = 2 * ft - W, ab = 2 * fb - W;
  ctx.save(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.max(0, at), 0); ctx.lineTo(Math.max(0, ab), H); ctx.lineTo(0, H); ctx.closePath(); ctx.clip();
  if (snapCv.width) ctx.drawImage(snapCv, 0, 0, W, H); else { ctx.fillStyle = C.paper; ctx.fillRect(0, 0, W, H); }
  ctx.restore();
  const sh = ctx.createLinearGradient(xf, 0, xf + 60, 0); sh.addColorStop(0, 'rgba(40,35,20,0.28)'); sh.addColorStop(1, 'rgba(40,35,20,0)');
  ctx.fillStyle = sh; ctx.beginPath(); ctx.moveTo(ft, 0); ctx.lineTo(ft + 70, 0); ctx.lineTo(fb + 70, H); ctx.lineTo(fb, H); ctx.closePath(); ctx.fill();
  const back = ctx.createLinearGradient(Math.min(at, ab), 0, xf, 0); back.addColorStop(0, '#f7f4ea'); back.addColorStop(0.75, '#ece8da'); back.addColorStop(1, '#d9d4c2');
  ctx.fillStyle = back; ctx.beginPath(); ctx.moveTo(at, 0); ctx.lineTo(ft, 0); ctx.lineTo(fb, H); ctx.lineTo(ab, H); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(60,55,40,0.35)'; ctx.lineWidth = 1.5; ctx.stroke();
}
