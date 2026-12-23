// Boucle, entrées clavier/souris/tactile, carnet de bord, démarrage et API de capture (window.__cap).
// Scripts classiques partagés : les déclarations de premier niveau sont visibles des fichiers chargés ensuite.
'use strict';

/* ===================== Boucle ===================== */
function initTitle() {
  G.state = 'title'; G.stateT = 0; G.deco = []; clearStains();   // une page propre pour le titre, même au retour d'une partie
  for (let i = 0; i < 16; i++) {
    const type = pick(['gribouillis', 'gribouillis', 'biffure', 'tache', 'gouttelette']);
    const T = ETYPES[type];
    G.deco.push({ type, x: WORLD.w / 2 + rnd(-900, 900), y: WORLD.h / 2 + rnd(-520, 520), vx: rnd(-30, 30), vy: rnd(-30, 30), r: T.r, shape: Math.floor(rnd(6)), rot: rnd(TAU), spin: rnd(-0.6, 0.6), boilOff: rnd(3), flash: 0, phase: 'walk', cx: 0, cy: 0 });
  }
  G.cam.x = WORLD.w / 2; G.cam.y = WORLD.h / 2;
  setUI();
}
function update(dt) {
  G.time += dt; G.stateT += dt;
  if (G.state !== 'levelup') { for (const c of G.captions) c.t += dt; G.captions = G.captions.filter(c => c.t < c.dur); }
  stepBonsPoints(dt);
  if (G.state === 'bureau') { stepBureau(dt); return; }
  if (G.state === 'title') {
    for (const d of G.deco) { d.x += d.vx * dt; d.y += d.vy * dt; d.rot += d.spin * dt; if (Math.abs(d.x - WORLD.w / 2) > 950) d.vx *= -1; if (Math.abs(d.y - WORLD.h / 2) > 560) d.vy *= -1; }
    G.cam.x = WORLD.w / 2 + Math.sin(G.time * 0.08) * 120; G.cam.y = WORLD.h / 2 + Math.cos(G.time * 0.06) * 60;
    return;
  }
  if (G.state === 'bestiaire') {
    G.bestFlip += dt;
    if (G.bestFrom === 'title') { for (const d of G.deco) { d.x += d.vx * dt; d.y += d.vy * dt; d.rot += d.spin * dt; } }
    return;
  }
  if (G.state === 'play') { stepPlay(dt); stepBestToasts(dt); }
  else if (G.state === 'levelup') {
    if (G.demo) {
      G.botPickT -= dt;
      const best = G.choices.map(k => BOT_PRIORITY.indexOf(k)).reduce((bi, v, i, arr) => v < arr[bi] ? i : bi, 0);
      if (G.botPickT < 0.7) G.sel = best;
      if (G.botPickT <= 0) chooseMot(best);
    }
  } else if (G.state === 'gameover' || G.state === 'victory') stepParticles(dt);
  else if (G.state === 'turn' && G.stateT >= TURN_DUR) { G.state = 'play'; G.stateT = 0; setUI(); }
  // caméra
  if (G.p && G.state !== 'title') {
    const vw = W / ZOOM, vh = H / ZOOM, m = 230;
    let tx = G.p.x, ty = G.p.y;
    tx = vw > WORLD.w + 2 * m ? WORLD.w / 2 : clamp(tx, vw / 2 - m, WORLD.w - vw / 2 + m);
    ty = vh > WORLD.h + 2 * m ? WORLD.h / 2 : clamp(ty, vh / 2 - m, WORLD.h - vh / 2 + m);
    const k = 1 - Math.exp(-dt * 7); G.cam.x = lerp(G.cam.x, tx, k); G.cam.y = lerp(G.cam.y, ty, k);
  }
  G.cam.shake = Math.max(0, G.cam.shake - dt * 40);
}
let lastT = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000 || 0.016); lastT = now;
  update(dt * G.speed); render();
  if (G.chapter >= 5 && G.state !== 'title' && !marbleCv) marbleWork(6);   // le papier marbré du chapitre VI se prépare en douce
  AU.tick(G.state === 'play' ? Math.min(1, G.t / 180) : 0.1, !!G.boss && G.state === 'play', musicChapter());
  requestAnimationFrame(frame);
}

/* ===================== Entrées & interface ===================== */
function setUI() {
  if (CAPTURE) { document.getElementById('ui').classList.add('hidden'); return; }
  const showUI = G.state === 'title' || G.state === 'pause' || G.state === 'gameover' || G.state === 'victory';
  document.getElementById('ui').classList.toggle('hidden', !showUI);
  document.getElementById('btnPause').classList.toggle('show', G.input.touch && G.state === 'play');
  document.getElementById('btnSound').textContent = 'Son : ' + (AU.muted ? 'coupé' : 'activé');
  document.getElementById('btnCalm').textContent = 'Secousses : ' + (G.calm ? 'non' : 'oui');
  document.getElementById('btnSpeed').textContent = 'Vitesse : ' + speedLabel();
  document.getElementById('btnVoisin').textContent = 'Voisin : ' + voisinLabel();
  document.getElementById('btnDevoir').classList.toggle('hidden', G.state !== 'title');
  document.getElementById('btnTitre').classList.toggle('hidden', !(G.state === 'pause' || G.state === 'gameover' || G.state === 'victory'));
  document.getElementById('btnBureau').classList.toggle('hidden', G.state !== 'title');
}
function primaryAction() {
  AU.init();
  if (G.state === 'title') newGame(false);
  else if (G.state === 'pause') { G.state = 'play'; setUI(); }
  else if ((G.state === 'gameover' || G.state === 'victory') && G.stateT > 0.8 && G.devoir) startDevoir(false);   // on refait le devoir
  else if (G.state === 'gameover' && G.stateT > 0.8) newGame(false, G.startChapter);
  else if (G.state === 'victory' && G.stateT > 0.8 && G.chapter < CHAPTERS.length - 1) turnPage();
  else if (G.state === 'victory' && G.stateT > 0.8) { G.state = 'play'; G.endless = true; G.nextWave = G.t + 20; G.nextBossAt = G.t + 180; caption('Page libre : jusqu’où iras-tu ?', 3); setUI(); }
}
function togglePause() {
  if (G.state === 'play') { G.state = 'pause'; G.stateT = 0; } else if (G.state === 'pause') G.state = 'play';
  setUI();
}
function restartRun() { if (G.devoir) startDevoir(false); else newGame(false, G.startChapter); }
function goTitle() { saveBestiaire(); G.devoir = null; G.p = null; G.chapter = 1; initTitle(); }
// vitesse du jeu (accessibilité) : 100 %, 80 % ou 60 %
const SPEEDS = [1, 0.8, 0.6];
try { G.speed = CAPTURE ? 1 : SPEEDS.includes(parseFloat(localStorage.getItem('inacheve.vitesse'))) ? parseFloat(localStorage.getItem('inacheve.vitesse')) : 1; } catch (e) { G.speed = 1; }
const speedLabel = () => Math.round(G.speed * 100) + '\u202f%';
function toggleSpeed() {
  G.speed = SPEEDS[(SPEEDS.indexOf(G.speed) + 1) % SPEEDS.length];
  try { localStorage.setItem('inacheve.vitesse', String(G.speed)); } catch (e) { /* rien */ }
  caption(G.speed === 1 ? 'Vitesse normale.' : 'Le jeu tourne à ' + speedLabel() + ' : tout le monde ralentit.', 2); setUI();
}
function toggleCalm() { G.calm = !G.calm; try { localStorage.setItem('inacheve.calme', G.calm ? '1' : '0'); } catch (e) { /* rien */ } caption(G.calm ? 'Secousses coupées : la page reste immobile.' : 'Secousses rétablies.', 1.8); setUI(); }
function toggleMute() { AU.init(); AU.setMuted(!AU.muted); try { localStorage.setItem('inacheve.muted', AU.muted ? '1' : '0'); } catch (e) { /* rien */ } setUI(); }

if (!CAPTURE) {
  addEventListener('keydown', e => {
    if (document.getElementById('journal').open) return;
    if (G.input.touch) { G.input.touch = false; setUI(); }
    keys[e.code] = true;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    AU.init();
    if (G.state === 'bestiaire') {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') flipBestiaire(-1);
      else if (e.code === 'ArrowRight' || e.code === 'KeyD') flipBestiaire(1);
      else if (e.code === 'Escape' || e.code === 'KeyB' || e.code === 'Enter' || e.code === 'Space' || e.code === 'Backspace') closeBestiaire();
      return;
    }
    if (e.code === 'Tab' && (G.state === 'title' || G.state === 'bureau')) e.preventDefault();
    if (G.state === 'bureau') {   // le bureau : choisir sa page
      const dg = /^(Digit|Numpad)([0-9])$/.exec(e.code), chk = dg ? parseInt(dg[2], 10) || 10 : e.code === 'Minus' ? 11 : e.code === 'Equal' ? 12 : 0, at = chk ? bureauItems().findIndex(it => it.kind === 'page' && it.n === chk) : -1;   // 0 : la page X ; les deux touches à droite du 0 : les pages XI et XII
      if (['ArrowLeft', 'ArrowUp', 'KeyA', 'KeyW'].includes(e.code)) bureauSelect(G.bureauSel - 1);
      else if (['ArrowRight', 'ArrowDown', 'KeyD', 'KeyS'].includes(e.code)) bureauSelect(G.bureauSel + 1);
      else if (e.code === 'Enter' || e.code === 'Space') bureauGo();
      else if (e.code === 'Escape' || e.code === 'Backspace' || e.code === 'Tab') closeBureau();
      else if (e.code === 'KeyB') openBestiaire();
      else if (e.code === 'KeyI') openBestiaire(imagesPage());
      else if (e.code === 'KeyJ') startDevoir(false);
      else if (e.code === 'KeyM') toggleMute();
      else if (e.code === 'KeyC') toggleCalm();
      else if (e.code === 'KeyV') toggleSpeed();
      else if (e.code === 'KeyN') toggleVoisin();
      else if (at >= 0) { bureauSelect(at); bureauGo(); }
      return;
    }
    if (e.code === 'Tab' && G.state === 'title') { openBureau(); return; }
    if (e.code === 'KeyB' && ['title', 'play', 'pause', 'gameover', 'victory'].includes(G.state)) { openBestiaire(); return; }
    if (e.code === 'KeyI' && ['title', 'pause', 'gameover', 'victory'].includes(G.state)) { openBestiaire(imagesPage()); return; }
    if (e.code === 'KeyM') toggleMute();
    if (e.code === 'KeyC') toggleCalm();
    if (e.code === 'KeyV') toggleSpeed();
    if (e.code === 'KeyN' && G.state !== 'levelup') toggleVoisin();
    if (e.code === 'KeyJ' && G.state === 'title') { startDevoir(false); return; }
    if (e.code === 'KeyT' && ['pause', 'gameover', 'victory'].includes(G.state)) { goTitle(); return; }
    if (G.state === 'levelup') {
      if (G.stateT < 0.3) return;
      if (e.code === 'Digit1' || e.code === 'Numpad1') chooseMot(0);
      else if (e.code === 'Digit2' || e.code === 'Numpad2') chooseMot(1);
      else if (e.code === 'Digit3' || e.code === 'Numpad3') chooseMot(2);
      else if (e.code === 'ArrowLeft' || e.code === 'ArrowUp' || e.code === 'KeyA' || e.code === 'KeyW') G.sel = (G.sel + G.choices.length - 1) % G.choices.length;
      else if (e.code === 'ArrowRight' || e.code === 'ArrowDown' || e.code === 'KeyD' || e.code === 'KeyS') G.sel = (G.sel + 1) % G.choices.length;
      else if (e.code === 'Enter' || e.code === 'Space') chooseMot(G.sel);
      return;
    }
    const dig = /^(Digit|Numpad)([02-9])$/.exec(e.code), chn = dig ? parseInt(dig[2], 10) || 10 : e.code === 'Minus' ? 11 : e.code === 'Equal' ? 12 : 0;   // touches 2 à 9, 0 pour le X et les deux touches à droite du 0 pour le XI et le XII : commencer plus loin dans le cahier
    if (chn && chn < CHAPTERS.length && G.state === 'title' && G.unlocked >= chn) { newGame(false, chn); return; }
    if (e.code === 'Enter' || (e.code === 'Space' && G.state !== 'play')) primaryAction();
    if ((e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') && G.state === 'play') G.input.dashQueued = true;
    if (e.code === 'Escape' || e.code === 'KeyP') togglePause();
    if (e.code === 'KeyR' && (G.state === 'victory' || G.state === 'gameover')) restartRun();
  });
  addEventListener('keyup', e => { keys[e.code] = false; });
  addEventListener('pagehide', saveBestiaire);
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; if (G.state === 'play') togglePause(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && G.state === 'play') togglePause(); });
  G.input.joy = { active: false };
  cv.addEventListener('pointerdown', e => {
    cv.focus(); AU.init();
    const touch = e.pointerType === 'touch'; if (touch !== G.input.touch) { G.input.touch = touch; setUI(); }
    const x = e.clientX, y = e.clientY;
    if (G.state === 'bestiaire') {
      const h = bestHit(x, y);
      if (h === 'close') closeBestiaire(); else if (h === 'prev') flipBestiaire(-1); else if (h === 'next') flipBestiaire(1);
      return;
    }
    if (G.state === 'bureau') {
      const h = bureauHit(x, y);
      if (h === 'close') closeBureau(); else if (h === 'go') bureauGo(); else if (h !== null) { if (h === G.bureauSel) bureauGo(); else bureauSelect(h); }
      return;
    }
    if (G.state === 'levelup') {
      if (G.stateT < 0.35) return;
      cardRects().forEach((r, i) => { if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) chooseMot(i); });
      return;
    }
    if (G.state !== 'play') { if (G.state === 'title' || touch || G.state === 'pause' || G.state === 'gameover' || G.state === 'victory') primaryAction(); return; }
    if (touch) {
      const bxp = W - SAFE.r - 70 * U, byp = H - SAFE.b - 110 * U;
      if (Math.hypot(x - bxp, y - byp) < 52 * U) { G.input.dashQueued = true; return; }
      if (!G.input.joy.active) { G.input.joy = { active: true, id: e.pointerId, ox: x, oy: y, x, y }; }
    } else { G.input.joy = { active: true, id: e.pointerId, ox: x, oy: y, x, y }; }
  });
  cv.addEventListener('pointermove', e => {
    const j = G.input.joy;
    if (G.state === 'bureau' && e.pointerType === 'mouse') { const h = bureauHit(e.clientX, e.clientY); if (typeof h === 'number') bureauSelect(h); }
    if (G.state === 'levelup') { cardRects().forEach((r, i) => { if (e.clientX >= r.x && e.clientX <= r.x + r.w && e.clientY >= r.y && e.clientY <= r.y + r.h) G.sel = i; }); }
    if (j && j.active && j.id === e.pointerId) { j.x = e.clientX; j.y = e.clientY; }
  });
  const endJoy = e => { const j = G.input.joy; if (j && j.id === e.pointerId) j.active = false; };
  cv.addEventListener('pointerup', endJoy); cv.addEventListener('pointercancel', endJoy);
  cv.addEventListener('contextmenu', e => e.preventDefault());

  const dlg = document.getElementById('journal');
  document.getElementById('btnJournal').addEventListener('click', () => { buildJournal(); if (G.state === 'play') togglePause(); dlg.showModal(); });
  document.getElementById('btnCloseJournal').addEventListener('click', () => dlg.close());
  dlg.addEventListener('close', () => cv.focus());
  document.getElementById('btnBest').addEventListener('click', () => { AU.init(); openBestiaire(); cv.focus(); });
  document.getElementById('btnSound').addEventListener('click', toggleMute);
  document.getElementById('btnCalm').addEventListener('click', toggleCalm);
  document.getElementById('btnSpeed').addEventListener('click', toggleSpeed);
  document.getElementById('btnVoisin').addEventListener('click', () => { toggleVoisin(); cv.focus(); });
  document.getElementById('btnDevoir').addEventListener('click', () => { AU.init(); if (G.state === 'title') startDevoir(false); });
  document.getElementById('btnTitre').addEventListener('click', () => { AU.init(); if (['pause', 'gameover', 'victory'].includes(G.state)) goTitle(); cv.focus(); });
  document.getElementById('btnBureau').addEventListener('click', () => { AU.init(); if (G.state === 'title') openBureau(); cv.focus(); });
  document.getElementById('btnPause').addEventListener('click', () => togglePause());
}
function videoFor(n) {
  const tag = 'iteration-' + String(n).padStart(3, '0');
  return {
    src: !LOCAL_VIDEOS ? null : n === GAME_META.iteration ? 'videos/' + tag + '.mp4' : HAS_REPO ? 'https://github.com/' + REPO + '/releases/download/' + tag + '/' + tag + '.mp4' : null,
    page: HAS_REPO ? 'https://github.com/' + REPO + '/releases/tag/' + tag : null
  };
}
function buildJournal() {
  const ol = document.getElementById('entries'); ol.innerHTML = '';
  if (HAS_REPO && !document.getElementById('allVideos')) {
    const p = document.createElement('p'); p.className = 'lede'; p.id = 'allVideos';
    const a = document.createElement('a'); a.href = 'https://github.com/' + REPO + '/releases'; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Toutes les vidéos et le code source sont sur GitHub.';
    a.style.color = 'var(--ink)'; p.appendChild(a); ol.before(p);
  }
  for (const j of JOURNAL.slice().reverse()) {
    const li = document.createElement('li'); li.className = 'entry';
    const h = document.createElement('h3'); h.textContent = 'Itération ' + j.iteration + ' : ' + j.title; li.appendChild(h);
    const t = document.createElement('time'); t.dateTime = j.date; t.textContent = frDate(j.date); li.appendChild(t);
    const ul = document.createElement('ul'); for (const n of j.notes) { const x = document.createElement('li'); x.textContent = n; ul.appendChild(x); } li.appendChild(ul);
    const vid = videoFor(j.iteration);
    const miss = document.createElement('p'); miss.className = 'novideo';
    if (vid.page) { const a = document.createElement('a'); a.href = vid.page; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Voir la vidéo de cette itération sur GitHub'; a.style.color = 'var(--ink)'; miss.appendChild(a); }
    else miss.textContent = 'La vidéo de cette itération est rangée avec le code source du jeu.';
    if (vid.src) {
      const v = document.createElement('video'); v.controls = true; v.preload = 'metadata'; v.playsInline = true; v.src = vid.src;
      v.addEventListener('error', () => { v.replaceWith(miss); });
      li.appendChild(v);
    } else li.appendChild(miss);
    ol.appendChild(li);
  }
}

/* ===================== Démarrage ===================== */
resize(); if (!CAPTURE) addEventListener('resize', resize);
makeTextures(); buildShapes();
initTitle();
const fontsReady = Promise.all([document.fonts.load('700 20px Main'), document.fonts.load('400 20px Main'), document.fonts.load('40px Cursive')]).catch(() => null);

// API de capture pour tools/record.mjs (image par image, déterministe)
window.__cap = {
  ready: fontsReady.then(() => true),
  meta: GAME_META,
  frames(n, dt = 1 / 30, quality = 0.86) {
    const out = [];
    for (let i = 0; i < n; i++) {
      CAPLOG.on = true; update(dt); CAPLOG.on = false; render(); out.push(cv.toDataURL('image/jpeg', quality));
      CAPLOG.states.push({ t: CAPLOG.t, i: G.state === 'play' ? Math.min(1, G.t / 180) : 0.1, b: !!G.boss && G.state === 'play', c: musicChapter() });
      CAPLOG.t += dt;
    }
    return out;
  },
  audio(duration) { return AU.renderCapture(duration); },
  skip(seconds, dt = 1 / 30) { const n = Math.round(seconds / dt); for (let i = 0; i < n; i++) update(dt); },
  title() { initTitle(); },
  jour(over) { devoirOver = over || null; },
  devoir(over) { if (over) devoirOver = over; startDevoir(true); },
  start(chapter) { newGame(true, chapter || 1); },
  caption(t, d) { caption(t, d); },
  state() { return { state: G.state, chapter: G.chapter || 1, t: G.t, boss: !!G.boss, bossDefeated: !!G.bossDefeated, level: G.level, hp: G.p ? G.p.hp : 0, enemies: G.enemies ? G.enemies.length : 0, kills: G.kills, mots: G.mots, refrains: G.refrains || 0, refrain: G.refrain ? G.refrain.prog : -1, figures: G.figures || 0, tresors: G.tresors || 0, tresor: G.tresor ? G.tresor.shown : -1, enlus: G.enlus || 0, enlu: G.enlu ? Math.round(100 * G.enlu.painted / G.enlu.cells.length) : -1, croquis: bestCount(), page: G.bestPage, unions: unionCount(), quotes: G.quotes ? G.quotes.length : 0, sceaux: G.sceaux || 0, sceau: G.sceau ? (G.sceau.carried ? 1 : 0) : -1, devoir: !!G.devoir, note: G.note ? G.note.n : -1, lignes: G.lignes || 0, ligne: G.ligne ? Math.round(100 * G.ligne.prog / G.ligne.len) : -1, morpions: G.morpions || 0, morpion: G.morpion ? G.morpion.cells.filter(c => c).length : -1, labys: G.labys || 0, laby: G.laby ? (G.laby.inEnt ? G.laby.trail.length : 0) : -1, calculs: G.calculs || 0, calcul: G.calc && !G.calc.end ? G.calc.wrong : -1, marelles: G.marelles || 0, marelle: G.marelle && !G.marelle.end ? G.marelle.prog : -1, ratees: G.marelle ? G.marelle.ratees : 0, soleil: G.soleil ? G.soleil.phase : '', bouges: G.bouges || 0, immobiles: G.immobiles || 0, poemes: G.poemes || 0, rimes: G.rimes && !G.rimes.end ? G.rimes.found : -1, rimesFaux: G.rimes ? G.rimes.wrong : 0, miams: G.miams || 0, agendas: G.agendas || 0, heure: G.hour || 0, agenda: G.agenda && !G.agenda.done ? (G.agenda.box ? G.agenda.need : G.agenda.got) : -1, signatures: G.signatures || 0, pates: G.abaisses || 0, mot: G.mot && !G.mot.done && !G.mot.lost ? Math.round(G.mot.prog * 100) : -1, colles: G.colles ? G.colles.length : 0, controles: G.controles || 0, ctrlN: G.ctrlN || 0, ctrl: G.ctrl && !G.ctrl.end ? G.ctrl.n : -1, vingts: G.vingts || 0, chamboules: G.chamboules || 0, stand: G.stand ? G.stand.n : -1, chambKills: G.chambKills || 0, peches: G.peches || 0, pompons: G.pompons || 0, moulinets: G.moulinets ? G.moulinets.length : 0, photos: G.photos || 0, copies: G.copies || 0, photoKills: G.photoKills || 0, double: G.double ? 1 : 0, agrafees: G.agrafees || 0, agrafPins: G.agrafPins || 0, agrafKills: G.agrafKills || 0, perfos: G.perfos || 0, tombees: G.tombees || 0, trous: G.trous ? G.trous.length : 0, perfoKills: G.perfoKills || 0, pin: G.p && G.p.pin > 0 ? 1 : 0, bureau: G.state === 'bureau' ? bureauChapter() : -1, records: Object.keys(G.pages).length, bonsPoints: G.bonsPoints, bpRun: G.bpRun || 0, images: imageCount(), voisin: G.v ? G.voisinMode : 0, voisinKills: G.voisinKills || 0, voisinLends: G.voisinLends || 0, voisinStops: G.voisinStops || 0, taillees: G.taillees || 0, tailleKills: G.tailleKills || 0, coloriages: G.coloriages || 0, coloriage: G.colo && !G.colo.end ? G.colo.done : -1, crayon: G.colo ? G.colo.held : 0, vivants: G.vivants ? G.vivants.length : 0, coloKills: G.coloKills || 0, nuit: G.nuit ? (G.nuit.end ? 0 : 1) : 0, nuits: G.nuits || 0, bocal: G.bocal || 0, bocaux: G.bocaux || 0, lucioles: G.lucioPrises || 0, luciKills: G.luciKills || 0, oies: G.oies || 0, oieCase: G.oie && !G.oie.end ? G.oie.pos : -1, deKicks: G.deKicks || 0, oieKills: G.oieKills || 0, copains: G.copains || 0, fara: G.fara ? G.fara.length : 0, copain: G.copain ? 1 : 0, ronde: G.ronde ? 1 : 0, rondes: G.rondes || 0, copainsOut: G.copainsOut || 0, faraKills: G.faraKills || 0, dedis: G.dedis ? G.dedis.length : 0, dateurs: G.dateurs || 0, datees: G.datees || 0, dateesP: G.dateesP || 0, dateurKills: G.dateurKills || 0, calets: G.calets || 0, divisees: G.divisees || 0, caletKills: G.caletKills || 0, calet: (() => { const c = G.enemies && G.enemies.find(e => e.type === 'calculette' && !e.dead); return c ? ['walk', 'type', 'show', 'leave'].indexOf(c.phase) : -1; })(), hellos: G.hellos ? G.hellos.length : 0, sansFaute: G.sansFaute || 0, hurtPage: G.hurtPage || 0, bonshommes: G.bonshommes || 0, bhStage: G.bh ? G.bh.stage : -1, bhRoll: G.bh && G.bh.ball ? Math.round(100 * G.bh.ball.roll / BH.need[G.bh.stage]) : -1, bhVivant: G.bh && G.bh.alive ? 1 : 0, bhKills: G.bhKills || 0, glaces: G.glaces ? G.glaces.length : 0, avalanches: G.avalanches ? G.avalanches.length : 0, cerfs: G.cerfs || 0, cerf: G.cerf ? ['pose', 'vol', 'loop', 'end'].indexOf(G.cerf.phase) : -1, cerfAlt: G.cerf ? Math.round(G.cerf.alt * 100) : -1, cerfSky: G.cerf ? Math.round(100 * G.cerf.sky / CERF.need) : -1, cerfKills: G.cerfKills || 0, dactys: G.dactys || 0, dacty: G.dacty ? (G.dacty.wave ? 9 : G.dacty.prog) : -1, dactyWord: G.dacty ? G.dacty.word : '', dactyKills: G.dactyKills || 0, scotchs: G.scotchs ? G.scotchs.length : 0, anneaux: G.anneaux ? G.anneaux.length : 0, classees: G.classees || 0, postits: G.postits ? G.postits.length : 0, collees: G.collees || 0, appels: G.appels || 0, contes: G.contes || 0, rgPlaced: G.rg ? G.rg.placed : -1, rgHeld: G.rg && G.rg.held ? 1 : 0, conte: G.rg && G.rg.conte ? 1 : 0, dormeurs: G.enemies ? G.enemies.filter(e => e.zzz && !e.dead).length : 0, chuts: G.chuts ? G.chuts.length : 0, muet: G.p && G.chuts ? (bibMuet() ? 1 : 0) : 0, haricots: G.haricots || 0, haStage: G.ha ? (G.ha.alive ? 3 : G.ha.stage) : -1, haWater: G.ha ? Math.round(G.ha.can.water * 100) : -1, haCan: G.ha && G.ha.can.carried ? 1 : 0, haVivant: G.ha && G.ha.alive ? 1 : 0, haKills: G.haKills || 0, foyers: G.foyers ? G.foyers.length : 0, grossies: G.enemies ? G.enemies.filter(e => e.big && !e.dead).length : 0, grenouilles: G.enemies ? G.enemies.filter(e => e.type === 'grenouille' && !e.dead).length : 0, scoubs: G.scoubs || 0, scoub: G.scoub ? ['pose', 'tresse', 'fin', 'end'].indexOf(G.scoub.phase) : -1, scoubKnots: G.scoub ? G.scoub.knots : -1, scoubTied: G.scoubTied || 0, scoubKills: G.scoubKills || 0, coc: G.coc ? ['pose', 'couleur', 'epelle', 'chiffre', 'ouvre', 'fin'].indexOf(G.coc.phase) : -1, cocottes: G.cocottes || 0, cocKills: G.cocKills || 0, cocFort: G.coc && G.coc.fort ? G.coc.fort.k : '', cocBird: !!G.cocBird, cache: G.cache ? CACHE_PHASES.indexOf(G.cache.phase) : -1, cacheFound: G.cache ? G.cache.found.length : -1, caches: G.caches || 0, cacheKills: G.cacheKills || 0, gommees: gommees(), bil: G.bil ? BIL_PHASES.indexOf(G.bil.phase) : -1, bilWon: G.bil ? G.bil.won : -1, bilShots: G.bil ? G.bil.shots : 0, bilParties: G.bilParties || 0, bilKills: G.bilKills || 0, bilRain: G.bilRain ? G.bilRain.length : 0, plateaux: G.plateaux || 0, self: G.self ? (G.self.rang ? 9 : G.self.got.filter(Boolean).length) : -1, rangees: G.rangees || 0, enRang: G.enemies ? G.enemies.filter(e => e.rang > G.t && !e.dead).length : 0, platees: G.platees ? G.platees.length : 0, sauces: G.sauces ? G.sauces.length : 0, opercs: G.opercs ? G.opercs.length : 0, ficelees: G.enemies ? G.enemies.filter(e => e.tieUntil > G.t && e.pin > 0 && !e.dead).length : 0, troup: G.troup ? (G.troup.end ? 9 : troupIn(G.troup)) : -1, troupeaux: G.troupeaux || 0, oeufs: G.oeufs ? G.oeufs.length : 0, oeufsPris: G.oeufsPris || 0, laineKills: G.laineKills || 0, laineees: G.laineees || 0, ventF: !!G.ventF, jard: G.jard ? (G.jard.end ? 9 : G.jard.phase === 'semis' ? 0 : 1) : -1, jardSown: G.jard ? G.jard.plants.filter(q => q.sown).length : 0, jardPicked: G.jard ? G.jard.plants.filter(q => q.picked).length : 0, jardins: G.jardins || 0, recoltes: G.recoltes || 0, grignotes: G.grignotes || 0, legKills: G.legKills || 0, baves: G.baves ? G.baves.length : 0, taupis: G.taupis ? G.taupis.length : 0, vrilles: G.vrilles ? G.vrilles.length : 0, potAppels: G.potAppels || 0, jac: G.jac ? JAC_PHASES.indexOf(G.jac.phase) : -1, jacK: G.jac ? G.jac.k : -1, jacOk: G.jac ? G.jac.ok : -1, jacs: G.jacs || 0, jacKills: G.jacKills || 0, jacHops: jacHopping(), tac: G.tac ? TAC_PHASES.indexOf(G.tac.phase) : -1, tacR: G.tac ? Math.round(G.tac.r * 100) / 100 : 0, tacHisses: G.tac ? G.tac.hisses : 0, tacs: G.tacs || 0, tacKills: G.tacKills || 0, tacFallen: G.enemies ? G.enemies.filter(e => !e.dead && e.tacFall && e.tacUntil > G.t).length : 0, chz: G.chz ? CHZ_PHASES.indexOf(G.chz.phase) : -1, chzRound: G.chz ? G.chz.round : 0, chzChairs: G.chz ? G.chz.chairs.length : 0, chzTeam: G.chz ? G.chz.team.length : 0, chzSeated: chzSeated() ? 1 : 0, chzs: G.chzs || 0, chzKills: G.chzKills || 0, chzOut: G.chzOut || 0, disque: G.chzDisque ? 1 : 0, musique: String(musicChapter()), chp: G.chp ? CHP_PHASES.indexOf(G.chp.phase) : -1, chpCaught: G.chp ? G.chp.caught : 0, chpTeam: G.chp ? G.chp.team.length : 0, chpPerched: G.chp ? G.chp.team.filter(m => m.st === 'perch').length : 0, chpPerches: G.chp ? G.chp.perches.reduce((a, P) => a + P.used, 0) : 0, chps: G.chps || 0, chpKills: G.chpKills || 0, chpTotal: G.chpCaught || 0, pelote: G.chpPelote ? 1 : 0, cueil: G.cueil ? (G.cueil.end ? 9 : G.cueil.phase === 'secoue' ? 0 : 1) : -1, cueilPris: G.cueil ? G.cueil.pris : 0, cueillettes: G.cueillettes || 0, pommesPrises: G.pommesPrises || 0, pommesVolees: G.pommesVolees || 0, talees: G.talees ? G.talees.length : 0, pieVols: G.pieVols || 0, confKills: G.confKills || 0, confiture: G.confiture ? 1 : 0, noix: G.noix ? G.noix.length : 0, jus: G.jus ? G.jus.length : 0, vergAppels: G.vergAppels || 0, rec: G.rec ? (G.rec.end ? 9 : G.rec.carry ? 1 : 0) : -1, recProg: G.rec ? G.rec.prog : 0, tartes: G.tartes || 0, ingrPortes: G.ingrPortes || 0, ingrLaches: G.ingrLaches || 0, partsKills: G.partsKills || 0, tartParts: G.tartParts ? G.tartParts.length : 0, abaisses: G.abaisses ? G.abaisses.length : 0, farines: G.farines ? G.farines.length : 0, cuisAppels: G.cuisAppels || 0,
    brev: G.brev ? (G.brev.end ? 9 : G.brev.phase === 'plot' ? 0 : 1) : -1, brevDone: G.brev ? G.brev.done : 0, brevets: G.brevets || 0, ploufKills: G.ploufKills || 0, bullesKills: G.bullesKills || 0, vagues: G.vagues ? G.vagues.length : 0, piscAppels: G.piscAppels || 0,
    solo: G.solo ? (G.solo.end ? 9 : G.solo.phase === 'attente' ? 0 : 1) : -1, soloProg: G.solo ? G.solo.prog : 0, solos: G.solos || 0, soloKills: G.soloKills || 0, rosesKills: G.rosesKills || 0,
    frt: G.frt ? FRT_PHASES.indexOf(G.frt.phase) : -1, frtRound: G.frt ? G.frt.round : 0, frtFound: G.frt ? G.frt.found : 0, frtMiss: G.frt ? G.frt.miss : 0, frtTeam: G.frt ? G.frt.team.length : 0,
    frts: G.frts || 0, frtKills: G.frtKills || 0, frtTotal: G.frtFound || 0, furetRun: G.frtRun ? 1 : 0,
    chf: G.chf ? CHF_PHASES.indexOf(G.chf.phase) : -1, chfMine: G.chf ? G.chf.mine : 0, chfHers: G.chf ? G.chf.hers : 0, chfThrows: G.chf ? G.chf.throws : 0,
    chfs: G.chfs || 0, chfKills: G.chfKills || 0, chfPoints: G.chfPoints || 0, chfFly: G.chfFly ? 1 : 0,
    noir: !!G.sceneNoir, scAppels: G.scAppels || 0, scFoulards: G.scFoulards || 0,
    slalom: G.slalom ? (G.slalom.end ? 9 : G.slalom.phase === 'attente' ? 0 : 1) : -1, slalomNext: G.slalom ? G.slalom.next : 0, slaloms: G.slaloms || 0, portes: G.portes || 0, honneur: G.honneur > 0 ? 1 : 0, honneurKills: G.honneurKills || 0, paletsTires: G.paletsTires || 0, patAppels: G.patAppels || 0, glaceNeuve: G.patGlace ? G.patGlace.length : 0 }; },
  bestiaire(page) { openBestiaire(page); },
  // les bons points : en donner sans toast (préparer le montage), puis ouvrir la page des images
  bonspoints(n) { G.bonsPoints = Math.max(0, n); },
  images() { openBestiaire(imagesPage()); },
  croque(types) { types.forEach((k, i) => { if (BEST_TYPES.has(k)) G.bestiary[k] = (G.bestiary[k] || 0) + 4 + (i * 37) % 90; }); },
  unir(keys) { keys.forEach(k => { if (UNIONS.includes(k)) G.unions[k] = 1; }); },
  feuilleter(d) { flipBestiaire(d); },
  refermer() { closeBestiaire(); },
  reprendre() { if (G.state === 'pause') togglePause(); },
  // montage : la photocopieuse arrive tout de suite, à 420 px du joueur
  photocopie() { if (G.state !== 'play') return; G.photoDone = true; const a = rnd(TAU); spawnPhotocopieuse(clamp(G.p.x + Math.cos(a) * 420, 80, WORLD.w - 80), clamp(G.p.y + Math.sin(a) * 420, 80, WORLD.h - 80)); },
  // montage : l'agrafeuse arrive tout de suite, à 380 px du joueur
  agrafeuse() { if (G.state !== 'play') return; G.agrafDone = true; const a = rnd(TAU); spawnAgrafeuse(clamp(G.p.x + Math.cos(a) * 380, 80, WORLD.w - 80), clamp(G.p.y + Math.sin(a) * 380, 80, WORLD.h - 80)); },
  // montage : la perforatrice arrive tout de suite, à 360 px du joueur
  perforatrice() { if (G.state !== 'play') return; G.perfoDone = true; const a = rnd(TAU); spawnPerforatrice(clamp(G.p.x + Math.cos(a) * 360, 80, WORLD.w - 80), clamp(G.p.y + Math.sin(a) * 360, 80, WORLD.h - 80)); },
  // montage : le taille-crayon électrique arrive tout de suite, à 380 px du joueur
  taillecrayon() { if (G.state !== 'play') return; G.tailleDone = true; const a = rnd(TAU); spawnTaillelec(clamp(G.p.x + Math.cos(a) * 380, 80, WORLD.w - 80), clamp(G.p.y + Math.sin(a) * 380, 80, WORLD.h - 80)); },
  // montage : le tampon dateur arrive tout de suite, à 360 px du joueur
  dateur() { if (G.state !== 'play') return; G.dateurDone = true; const a = rnd(TAU); spawnDateur(clamp(G.p.x + Math.cos(a) * 360, 80, WORLD.w - 80), clamp(G.p.y + Math.sin(a) * 360, 80, WORLD.h - 80)); },
  // montage : la calculatrice arrive tout de suite, à 360 px du joueur ; si elle est déjà là, k règle ce qui lui reste de PV (0 à 1)
  calculette(k) { if (G.state !== 'play') return; const c = G.enemies.find(e => e.type === 'calculette' && !e.dead); if (c) { if (k !== undefined) c.hp = Math.max(1, c.maxHp * k); return; } G.caletDone = true; const a = rnd(TAU); spawnCalet(clamp(G.p.x + Math.cos(a) * 360, 80, WORLD.w - 80), clamp(G.p.y + Math.sin(a) * 360, 80, WORLD.h - 80)); },
  // montage : le Grand Sifflet arrive tout de suite (sans attendre 3:00)
  sifflet() { if (G.state !== 'play' || G.boss || CH().boss !== 'sifflet') return; G.bossSpawned = true; const a = rnd(TAU), b = spawnEnemy('sifflet', clamp(G.p.x + Math.cos(a) * 520, 120, WORLD.w - 120), clamp(G.p.y + Math.sin(a) * 520, 120, WORLD.h - 120)); b.enter = 1; G.boss = b; caption(CH().bossIntro, 3.5, 'pink'); G.cam.shake = 14; AU.play(CH().bossSound); },
  // montage : le patron de la page arrive tout de suite (sans attendre 3:00)
  patron() { if (G.state !== 'play' || G.boss) return; G.bossSpawned = true; const a = rnd(TAU), b = spawnEnemy(CH().boss, clamp(G.p.x + Math.cos(a) * 520, 120, WORLD.w - 120), clamp(G.p.y + Math.sin(a) * 520, 120, WORLD.h - 120)); b.enter = 1; G.boss = b; caption(CH().bossIntro, 3.5, 'pink'); G.cam.shake = 14; AU.play(CH().bossSound); },
  // montage : la cloche sonne tout de suite (l'heure suivante, une autre matière)
  // montage : un mot à faire signer se pose tout de suite
  mot() { if (G.state === 'play' && CH().paper === 'carnet' && !G.mot) writeMot(); },
  // montage : un contrôle surprise commence tout de suite
  controle() { if (G.state === 'play' && CH().paper === 'bulletin' && !G.ctrl) startCtrl(); },
  // montage : un coloriage magique s'imprime tout de suite (n : le dessin, 0 poisson, 1 papillon, 2 soleil)
  // montage : la nuit tombe tout de suite sur la colo
  veillee() { if (G.state === 'play' && enCamp() && (!G.nuit || G.nuit.end)) { G.nuit = null; startNuit(false); } },
  coloriage(n) { if (G.state === 'play' || G.state === 'levelup') { G.colo = null; startColo(n); } },
  // montage : un copain arrive tout près, ou la farandole se remplit d'un coup (n copains), au dernier jour
  copain(n) { if (G.state !== 'play' || !enDernier() || G.ronde) return; for (let i = 0; i < (n || 0) && G.fara.length < FARA.max - 1; i++) { spawnCopain(); copainJoins(G.copain); } G.copain = null; spawnCopain(); const a = Math.atan2(G.copain.y - G.p.y, G.copain.x - G.p.x); G.copain.x = clamp(G.p.x + Math.cos(a) * 260, 90, WORLD.w - 90); G.copain.y = clamp(G.p.y + Math.sin(a) * 260, 90, WORLD.h - 90); },
  // montage : une boule de neige attend tout près, à la classe de neige (stage : boules déjà posées ; roll : boule déjà en partie roulée)
  // montage : au cahier de sciences, l'arrosoir déjà à la main (water : 0 à 1), le bocal à 380 px d'un côté, le nuage à 260 px de l'autre (stage : arrosages déjà faits)
  // montage : à la bibliothèque, l'étagère à 380 px et trois livres autour de la goutte (placed : déjà rangés ; held : le suivant déjà en main)
  rangement(placed, held) {
    if ((G.state !== 'play' && G.state !== 'levelup') || !enBib()) return;
    startRangement(clamp(placed | 0, 0, RG.need - 1), !!held); const R = G.rg, a = Math.atan2(R.shelf.y - G.p.y, R.shelf.x - G.p.x);
    R.shelf.x = clamp(G.p.x + Math.cos(a) * 380, 260, WORLD.w - 260); R.shelf.y = clamp(G.p.y + Math.sin(a) * 380, 320, WORLD.h - 240);
    R.slots.forEach((sl, i) => Object.assign(sl, rgSlot(R, i)));
    R.books.forEach((b, i) => { if (!b.placed && !b.carried) { const ba = a + Math.PI + (i - 1) * 0.9; b.x = clamp(G.p.x + Math.cos(ba) * 200, 80, WORLD.w - 80); b.y = clamp(G.p.y + Math.sin(ba) * 200, 80, WORLD.h - 80); } });
  },
  // montage : au potager, un carré à semer tout de suite (sown : graines déjà semées) ; près : le carré à 330 px au-dessus de la
  // goutte ; grow : les semis déjà poussés (de 0 à 0,97)
  // montage : au verger, un pommier à secouer tout de suite (pris : pommes déjà dans le panier, et le pommier déjà secoué) ;
  // près : le pommier à 200 px au-dessus de la goutte, pour que ses pommes tombent autour d'elle
  // montage : à l'atelier cuisine, une recette tout de suite (prog : ingrédients déjà dans le saladier) ; près : le saladier à
  // 260 px au-dessus de la goutte, et les ingrédients qui restent rangés en arc de cercle autour d'elle
  recette(prog, pres) {
    if ((G.state !== 'play' && G.state !== 'levelup') || !enCuisine()) return;
    G.rec = null; startRecette(prog | 0); const R = G.rec, p = G.p;
    if (pres) {
      R.x = clamp(p.x, 320, WORLD.w - 320); R.y = clamp(p.y - 260, 320, WORLD.h - 280);
      R.items.forEach((it, i) => { if (it.put) return; const a = Math.PI * 0.35 + (i - R.prog) * 0.75; it.x = clamp(R.x + Math.cos(a) * 380, 120, WORLD.w - 120); it.y = clamp(R.y + Math.sin(a) * 330, 120, WORLD.h - 120); });
    }
  },
  // montage : à la piscine, un brevet tout de suite (n : brevets déjà gagnés, qui fixe le nombre de longueurs) ; près : la goutte
  // posée dans le couloir, à 240 px du plot de départ
  brevet(n, pres) {
    if ((G.state !== 'play' && G.state !== 'levelup') || !enPiscine()) return;
    G.brevets = Math.max(G.brevets || 0, n | 0); G.brev = null; startBrevet(); const B = G.brev, p = G.p;
    if (pres) { p.x = B.plotX + B.dir * 240; p.y = B.y; p.vx = 0; p.vy = 0; G.cam.x = p.x; G.cam.y = p.y; }
  },
  // montage : au spectacle, un solo tout de suite (n : solos déjà applaudis, qui fixe l'acte) ; près : la lumière s'allume
  // à 200 px de la goutte
  solo(n, pres) {
    if ((G.state !== 'play' && G.state !== 'levelup') || !enScene()) return;
    G.solos = Math.max(G.solos || 0, n | 0); G.solo = null; startSolo(); const S = G.solo, p = G.p;
    if (pres) { S.x = clamp(p.x + (p.x < WORLD.w / 2 ? 200 : -200), SCN.x0 + 160, SCN.x1 - 160); S.y = clamp(p.y, SCN.y0 + 140, SCN.y1 - 120); S.tx = S.x; S.ty = S.y; }
  },
  // montage : à la patinoire, un slalom tout de suite (n : slaloms déjà réussis, qui fixe la manche et le nombre de portes)
  slalom(n) {
    if ((G.state !== 'play' && G.state !== 'levelup') || !enPatinoire()) return;
    G.slaloms = Math.max(G.slaloms || 0, n | 0); G.slalom = null; startSlalom();
  },
  // montage : le slalom suivant ne commence pas tout seul pendant la séquence filmée
  sansslalom(s) { if (!G.slalom) G.nextSlalom = G.t + (s || 999); },
  // montage : le solo suivant ne commence pas tout seul pendant la séquence filmée
  sanssolo(s) { if (!G.solo) G.nextSolo = G.t + (s || 999); },
  // montage : le brevet suivant ne commence pas tout seul pendant la séquence filmée
  sansbrevet(s) { if (!G.brev) G.nextBrev = G.t + (s || 999); },
  // montage : la recette avance d'un coup (n ingrédients dans le saladier ; il en manque toujours au moins un)
  ingredients(n) { const R = G.rec; if (R && !R.end) { R.carry = false; const k = Math.min(R.list.length - 1, n | 0); for (let i = R.prog; i < k; i++) R.items[i].put = true; R.prog = Math.max(R.prog, k); } },
  // montage : la recette suivante ne commence pas toute seule pendant la séquence filmée
  sansrecette(s) { if (!G.rec) G.nextRec = G.t + (s || 999); },
  cueillette(pris, pres) {
    if ((G.state !== 'play' && G.state !== 'levelup') || !enVerger()) return;
    G.cueil = null; startCueil(pris | 0); const C2 = G.cueil, p = G.p;
    if (pres) { C2.x = clamp(p.x, 380, WORLD.w - 380); C2.y = clamp(p.y - 200, 480, WORLD.h - 320); }
  },
  // montage : au verger, le panier se remplit d'un coup (n pommes ; il en manque toujours au moins une)
  panier(n) { const C2 = G.cueil; if (C2 && !C2.end && C2.phase === 'chute') C2.pris = Math.max(C2.pris, Math.min(C2.need - 1, n | 0)); },
  // montage : le prochain pommier ne pousse pas tout seul pendant la séquence filmée
  sanscueillette(s) { if (!G.cueil) G.nextCueil = G.t + (s || 999); },
  jardin(sown, pres, grow) {
    if ((G.state !== 'play' && G.state !== 'levelup') || !enPotager()) return;
    G.jard = null; startJardin(sown | 0); const J = G.jard, p = G.p;
    if (pres) { const nx = clamp(p.x, 400, WORLD.w - 400), ny = clamp(p.y - 330, 330, WORLD.h - 330), ox = nx - J.cx, oy = ny - J.cy; J.cx = nx; J.cy = ny; J.plants.forEach(pl => { pl.x += ox; pl.y += oy; }); }
    if (grow) J.plants.forEach(pl => { if (pl.sown) pl.g = clamp(grow, 0, 0.97); });
  },
  // montage : au potager, les semis poussent d'un coup (g : de 0 à 0,97 ; ils mûrissent ensuite tout seuls)
  murir(g) { if (G.jard && !G.jard.end) G.jard.plants.forEach(pl => { if (pl.sown && !pl.picked) pl.g = Math.max(pl.g, clamp(g, 0, 0.97)); }); },
  // montage : à la classe verte, des moutons à rentrer tout de suite (prog : déjà dans l'enclos) ; près : l'enclos à 380 px au-dessus
  // de la goutte, les moutons dispersés entre les deux
  troupeau(prog, pres) {
    if ((G.state !== 'play' && G.state !== 'levelup') || !enFerme()) return;
    G.troup = null; startTroupeau(prog | 0); const T = G.troup, p = G.p;
    if (!pres) return;
    T.cx = clamp(p.x, 400, WORLD.w - 400); T.cy = clamp(p.y - 380, 330, WORLD.h - 330); T.g = Math.atan2(p.y - T.cy, p.x - T.cx);
    const out = T.sheep.filter(s => !s.in), m = out.length;
    T.sheep.filter(s => s.in).forEach((s, i) => { const a = i * 2.3; s.x = T.cx + Math.cos(a) * 60; s.y = T.cy + Math.sin(a) * 60; s.gx = s.x; s.gy = s.y; });
    out.forEach((s, i) => { const a = T.g + (i - (m - 1) / 2) * 0.75, d = TROUP.penR + 150 + (i % 2) * 70; s.x = T.cx + Math.cos(a) * d; s.y = T.cy + Math.sin(a) * d; s.gx = s.x; s.gy = s.y; s.vx = 0; s.vy = 0; });
  },
  // montage : à la cantine, le self posé à 260 px sous la goutte (prog : plats déjà sur le plateau), une bonne assiette qui arrive
  self(prog) {
    if ((G.state !== 'play' && G.state !== 'levelup') || !enCant()) return;
    G.self = null; startSelf(prog | 0); const S = G.self;
    S.x = clamp(G.p.x + 200, SELF.len / 2 + 120, WORLD.w - SELF.len / 2 - 120); S.y = clamp(G.p.y + 260, 320, WORLD.h - 260);
    S.plates = []; S.n = 1;
    for (let x = S.x - SELF.len / 2 + 60; x < S.x + SELF.len / 2 - 60; x += SELF.gap) S.plates.unshift(selfPlate(S, x, x > S.x - 560));
  },
  // montage : la sauce de la purée tombe en couronne autour de la goutte
  soupe() { if (G.state === 'play' && G.platees && G.p) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; lancePlatee(G.p.x + 300, G.p.y - 300, G.p.x + Math.cos(a) * 170, G.p.y + Math.sin(a) * 170, PUREE.R, 1 + i * 0.06); } },
  // montage : au secrétariat, la machine à écrire posée à 300 px au-dessus de la goutte (prog : lettres déjà tapées)
  machine(prog) {
    if ((G.state !== 'play' && G.state !== 'levelup') || !enSec()) return;
    G.dacty = null; startDactylo(prog | 0); const D = G.dacty;
    D.x = clamp(G.p.x, 420, WORLD.w - 420); D.y = clamp(G.p.y - 300, 360, WORLD.h - 200); D.keys = dactyKeys(D);
  },
  // montage : un post-it se colle tout de suite sur l'écran ; les anneaux du classeur s'ouvrent autour de la goutte
  postit(k) { if (G.state === 'play' && G.postits) postitColle({ col: POSTIT_COLS[(k | 0) % POSTIT_COLS.length], w: POSTIT_MOTS[(k | 0) % POSTIT_MOTS.length] }); },
  anneau() { if (G.state === 'play' && G.anneaux && G.p) { G.anneaux.push({ x: G.p.x, y: G.p.y, t: 0, done: false }); AU.play('anneauOuvre'); } },
  // montage : le Grand Dictionnaire dit « CHUT ! » tout de suite
  chut() { if (G.state === 'play' && G.chuts && G.p) { G.chuts.push({ x: G.p.x, y: G.p.y, t: 0 }); AU.play('chut'); } },
  haricot(stage, water) {
    if ((G.state !== 'play' && G.state !== 'levelup') || !enSci()) return;
    startHaricot(clamp(stage | 0, 0, HA.need - 1)); const H = G.ha, a = Math.atan2(H.spot.y - G.p.y, H.spot.x - G.p.x);
    H.spot.x = clamp(G.p.x + Math.cos(a) * 380, 220, WORLD.w - 220); H.spot.y = clamp(G.p.y + Math.sin(a) * 380, 320, WORLD.h - 160);
    H.cloud.ox = clamp(G.p.x - Math.cos(a) * 260, 260, WORLD.w - 260); H.cloud.oy = clamp(G.p.y - Math.sin(a) * 260, 320, WORLD.h - 200); H.cloud.ph = Math.PI / 2 - G.t * 0.35; stepNuagePluie(H);
    H.can.carried = true; H.can.x = G.p.x; H.can.y = G.p.y; H.can.water = clamp(water || 0, 0, 1);
  },
  bonhomme(stage, roll) { if (G.state !== 'play' || !enNeige()) return; startBonhomme(clamp(stage | 0, 0, 2)); const B = G.bh, a = Math.atan2(B.spot.y - G.p.y, B.spot.x - G.p.x); B.spot.x = clamp(G.p.x + Math.cos(a) * 430, 200, WORLD.w - 200); B.spot.y = clamp(G.p.y + Math.sin(a) * 430, 240, WORLD.h - 200); B.ball.x = clamp(G.p.x - Math.cos(a) * 170, 80, WORLD.w - 80); B.ball.y = clamp(G.p.y - Math.sin(a) * 170, 80, WORLD.h - 80); if (roll) { const k = clamp(roll, 0, 0.95); B.ball.roll = BH.need[B.stage] * k; B.ball.r = BH.r0 + (BH.r1[B.stage] - BH.r0) * k; } },
  // montage : un cerf-volant tombe tout près (sky : la part du ciel déjà gagnée, de 0 à 0,95)
  cerfvolant(sky) { if (G.state === 'play' || G.state === 'levelup') { G.cerf = null; startCerf(sky, 150); } },
  // montage : des fils de scoubidou tombent tout près (knots : les nœuds déjà faits, de 0 à 2)
  scoubidou(knots) { if (G.state === 'play' || G.state === 'levelup') { G.cerf = null; G.scoub = null; startScoub(knots, 150); } },
  // montage : une cocotte en papier tombe tout près (force : la prédiction imposée, 'or', 'coeur', 'temps', 'vent', 'deux', 'fete', 'toupie' ou 'ami')
  cocotte(force) { if (G.state === 'play' || G.state === 'levelup') { G.coc = null; startCoc(150, force); } },
  // montage : la prochaine cocotte ne tombe pas toute seule pendant la séquence filmée
  sanscocotte(s) { G.nextCoc = G.t + (s || 999); },
  // montage : une gommette propose une partie de cache-cache (found : combien sont déjà trouvées, de 0 à 2)
  cachecache(found) { if (G.state === 'play' || G.state === 'levelup') { G.cache = null; startCache(found); } },
  // montage : le prochain cache-cache ne commence pas tout seul pendant la séquence filmée
  sanscache(s) { G.nextCache = G.t + (s || 999); },
  // montage : une partie de billes se trace tout de suite (won : billes déjà gagnées, de 0 à 4 ; near : distance du rond)
  billes(won, near) { if (G.state === 'play' || G.state === 'levelup') { G.bil = null; startBil(won, near); } },
  // montage : la prochaine partie de billes ne commence pas toute seule pendant la séquence filmée
  sansbilles(s) { G.nextBil = G.t + (s || 999); },
  // montage : Jacques arrive tout de suite (prog : ordres déjà passés, de 0 à 5)
  jacques(prog) { if (G.state === 'play' || G.state === 'levelup') { G.jac = null; startJac(prog); } },
  // montage : Jacques ne revient pas tout seul pendant la séquence filmée
  sansjacques(s) { G.nextJac = G.t + (s || 999); },
  // montage : une corde de tir à la corde se pose tout de suite (r : où commence le ruban, de −0,8 à 0,8 ; near : distance du bout)
  tir(r, near) { if (G.state === 'play' || G.state === 'levelup') { if (G.tac) tacRelease(G.tac, 0); G.tac = null; startTac(r, near || 300); } },
  // montage : le prochain tir à la corde ne commence pas tout seul pendant la séquence filmée
  sanstir(s) { G.nextTac = G.t + (s || 999); },
  // montage : un tourne-disque et ses chaises se posent tout de suite (near : distance du disque)
  chaises(near) { if (G.state === 'play' || G.state === 'levelup') { if (G.chz) chzRelease(G.chz, 0); G.chz = null; startChz(near || 300); } },
  // montage : les prochaines chaises musicales ne commencent pas toutes seules pendant la séquence filmée
  sanschaises(s) { G.nextChz = G.t + (s || 999); },
  // montage : un serre-tête à oreilles de chat se pose tout de suite (near : distance du rond de craie)
  chatperche(near) { if (G.state === 'play' || G.state === 'levelup') { if (G.chp) chpRelease(G.chp, 0); G.chp = null; startChp(near || 300); } },
  // montage : le prochain chat perché ne commence pas tout seul pendant la séquence filmée
  sanschat(s) { G.nextChp = G.t + (s || 999); },
  // montage : une boucle de laine et son furet se posent tout de suite (near : distance du milieu ; misses : les manches que le pilote rate)
  furet(near, misses) { if (G.state === 'play' || G.state === 'levelup') { if (G.frt) frtRelease(G.frt, 0); G.frt = null; startFrt(near || 300, misses); } },
  // montage : le prochain furet ne commence pas tout seul pendant la séquence filmée
  sansfuret(s) { G.nextFrt = G.t + (s || 999); },
  // montage : un terrain de chifoumi se dessine tout de suite (near : distance ; misses : les coups que le pilote rate exprès ; perso : la manie de la rature)
  chifoumi(near, misses, perso) { if (G.state === 'play' || G.state === 'levelup') { if (G.chf) chfRelease(G.chf, 0); G.chf = null; startChf(near || 300, misses, perso); } },
  // montage : le prochain chifoumi ne commence pas tout seul pendant la séquence filmée
  sanschifoumi(s) { G.nextChf = G.t + (s || 999); },
  // montage : le prochain jeu de l'oie ne s'imprime pas tout seul pendant la séquence filmée
  sansoie(s) { if (!G.oie) G.nextOie = G.t + (s || 999); },
  // montage : le prochain coloriage magique ne s'imprime pas tout seul pendant la séquence filmée
  sanscoloriage(s) { if (!G.colo) G.nextColo = G.t + (s || 999); },
  // montage : un jeu de l'oie s'imprime tout de suite (pos : la case de départ du pion)
  oie(pos) { if (G.state === 'play' || G.state === 'levelup') { G.oie = null; startOie(pos); } },
  // montage : un chamboule-tout s'installe tout de suite
  chamboule() { if (G.state === 'play' && enKermesse() && !G.stand) startChamboule(); },
  sonnerie() { if (G.state === 'play' && CH().paper === 'textes' && !G.boss) ringBell(false); },
  heal() { if (G.p) G.p.hp = G.p.maxHp; },
  // le voisin de table : 0 non, 1 oui (il joue seul), 2 à deux ; coeurs(n) : te laisser n cœurs (pour qu'il t'en prête un)
  voisin(mode) { G.voisinMode = clamp(mode | 0, 0, 2); },
  coeurs(n) { if (G.p) G.p.hp = clamp(n, 1, G.p.maxHp); },
  // donne des mots d'un coup (montage) puis ouvre un choix : un mot composé prêt y est toujours proposé
  grant(mots) { for (const k in mots) { G.mots[k] = Math.max(lvl(k), mots[k]); if (!G.motOrder.includes(k)) G.motOrder.push(k); } computeStats(); G.pointCd = Math.min(G.pointCd, 1.5); },
  levelup() { if (G.state === 'play' || G.state === 'levelup') G.pendingLv++; },
  // montage : fixe le niveau affiché, puis tourne la page (chapitre suivant, mêmes mots)
  level(n) { G.level = n; G.xp = 0; G.xpNext = xpFor(n); },
  turn() { if (G.state === 'play' || G.state === 'victory') turnPage(); },
  // le bureau : l'ouvrir (depuis n'importe où), y déplacer la goutte, commencer la page choisie
  bureau(n) { if (G.state !== 'title') goTitle(); const i = n ? bureauItems().findIndex(it => it.kind === 'page' && it.n === n) : undefined; openBureau(i === -1 ? undefined : i); },
  choisir(d) { bureauSelect(G.bureauSel + d); },
  commencer() { bureauGo(true); },
  debloque(n) { G.unlocked = clamp(n, 1, CHAPTERS.length - 1); },
  pages(o) { for (const k in o) G.pages = Object.assign({}, G.pages, { [k]: o[k] }); }
};
if (!CAPTURE) { fontsReady.then(() => { lastT = performance.now(); requestAnimationFrame(frame); }); }
else render();
