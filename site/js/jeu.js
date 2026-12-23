// Simulation : état, ratures, joueur et pilote automatique, collisions, niveaux, fins de partie.
// Scripts classiques partagés : les déclarations de premier niveau sont visibles des fichiers chargés ensuite.
'use strict';

/* ===================== État ===================== */
const G = {
  state: 'title', time: 0, stateT: 0, demo: false, t: 0,
  cam: { x: WORLD.w / 2, y: WORLD.h / 2, shake: 0 },
  captions: [], deco: [], best: 0, input: { touch: !CAPTURE && !!(window.matchMedia && matchMedia('(pointer: coarse)').matches) }
};
try { G.best = parseInt(localStorage.getItem('inacheve.best') || '0', 10) || 0; } catch (e) { G.best = 0; }
try { G.calm = !CAPTURE && localStorage.getItem('inacheve.calme') === '1'; } catch (e) { G.calm = false; }
// chapitre le plus loin atteint : une fois la Grande Rature battue, on peut commencer directement au chapitre II
try { G.unlocked = CAPTURE ? 1 : parseInt(localStorage.getItem('inacheve.chapitre') || '1', 10) || 1; } catch (e) { G.unlocked = 1; }
function unlockChapter(n) { if (G.demo || G.devoir || n <= G.unlocked) return; G.unlocked = n; try { localStorage.setItem('inacheve.chapitre', String(n)); } catch (e) { /* rien */ } }
let enemyId = 1;

function xpFor(level) { return Math.floor(5 + level * 3 + level * level * 0.3); }
function lvl(k) { return (G.mots && G.mots[k]) || 0; }
function computeStats() {
  const g = lvl('GUILLEMETS');
  G.S = {
    dmg: 1 + 0.3 * lvl('ENCRE'), rate: 2.8 * (1 + 0.18 * lvl('VIRGULE')), extra: g ? g + 1 : 0,
    bounce: lvl('ECHO'), pierce: lvl('ITALIQUE'), pspeed: 560 * (1 + 0.1 * lvl('ITALIQUE')),
    moons: lvl('LUNE'), burn: lvl('FEU'), point: lvl('POINT'), knock: lvl('VENT'),
    magnet: 135 * (1 + 0.45 * lvl('AIMANT')) * (devoirHas('aimant') ? 2 : 1), speed: 235 * (1 + 0.1 * lvl('PLUME')), dashCd: 2.1 * (1 - 0.13 * lvl('PLUME'))
  };
}

// Les chapitres du cahier. Le chapitre II (la portée) est décrit dans chapitre2.js, qui l'ajoute à la liste.
const CHAPTERS = [null, {
  num: 'I', name: 'Premier chapitre', done: 'Premier chapitre : écrit.', paper: 'seyes', notes: UNWRITTEN_NOTES, dictees: DICTEES,
  intro: 'Chapitre I : tiens la page jusqu’à la Grande Rature', boss: 'boss', bossName: 'La Grande Rature', bossIntro: 'La Grande Rature approche…', bossBack: 'Elle revient, plus épaisse.', bossSound: 'boss',
  scale: 0, rateOff: 0, rateCap: 5.5, waveCap: 'Une vague de gribouillis !', meet: {},
  pick(t, r) { if (t > 95 && r < 0.09) return 'gomme'; if (t > 60 && r < 0.22) return 'tache'; if (t > 25 && r < 0.42) return 'biffure'; return 'gribouillis'; },
  wave(t, i) { return t > 80 && i % 3 === 0 ? 'biffure' : 'gribouillis'; }
}];
const CH = () => CHAPTERS[G.chapter || 1];
const TURN_DUR = 1.7;

// devoir : le devoir du jour (devoir.js), dont la graine vient de la date
function newGame(demo, start = 1, devoir = null) {
  if (!CAPTURE && !devoir) { seed = (seed * 16807 + 12345) % 2147483647; }
  rand = mulberry32(devoir ? devoir.seed : seed);
  G.chapter = start; G.startChapter = start;
  Object.assign(G, {
    demo, devoir, note: null, state: 'play', stateT: 0, t: 0, kills: 0, letters: 0, dictees: 0, level: 1, xp: 0, xpNext: xpFor(1), pendingLv: 0,
    mots: {}, motOrder: [], enemies: [], shots: [], ebul: [], items: [], parts: [], puddles: [], points: [], texts: [], fires: [], rings: [], waves: [], seen: {}, totalT: 0,
    spawnAcc: 0, nextWave: 45, boss: null, bossSpawned: false, bossDefeated: false, endless: false, nextBossAt: 180,
    pointCd: 6, dicteeIdx: 0, dicteeWord: CH().dictees[0], dicteeProg: 0, choices: [], sel: 0, score: 0, comboN: 0, comboT: 0,
    moonA: 0, botPickT: 0, endPhrase: '', newBest: false,
    refrain: null, refrains: 0, nextRefrain: REFRAIN.first, songs: [], refrainSeen: false,
    lines: [], figure: null, figures: 0, nextFigure: FIGURE.first, fills: [], figureSeen: false,
    tents: [], drops: [], tresor: null, tresors: 0, nextTresor: TRESOR.first, chests: [], coins: [], tresorSeen: false, pullX: 0, pullY: 0,
    strokes: [], strokeN: 0, sigs: [], sigSeen: false, enlu: null, enlus: 0, nextEnlu: ENLU.first, glows: [], enluSeen: false,
    newCroquis: 0, bestToasts: [], trail: [], quotes: [], quoteCd: 1.5, newUnions: 0, bpRun: 0, bpToasts: [], imgToasts: [],
    ribbons: [], sceau: null, sceaux: 0, nextSceau: SCEAU.first, stamps: [], sceauSeen: false, jumpSeen: false,
    ligne: null, lignes: 0, nextLigne: LIGNES.first, sweeps: [], ligneSeen: false,
    cafes: [], tapes: [], tapeN: 0, fautes: [], bars: [], zeros: [], fauteSeen: false, zeroSeen: false,
    morpion: null, morpions: 0, nextMorpion: MORPION.first, morpionFx: [], morpionSeen: false, morpionLost: false,
    photoDone: false, double: null, photos: 0, copies: 0, photoKills: 0, photoSeen: false,
    agrafDone: false, agrafes: [], agrafees: 0, agrafPins: 0, agrafKills: 0, agrafSeen: false, agrafPinSeen: false,
    perfoDone: false, perfoAt: 0, trous: [], confettis: [], perfos: 0, tombees: 0, perfoKills: 0, perfoSeen: false, perfoFallSeen: false, perfoEdgeSeen: false,
    tailleDone: false, tailleAt: 0, taillees: 0, tailleKills: 0, tailleSeen: false, tailleEatSeen: false, tailleDumpSeen: false,
    dateurDone: false, dateurAt: 0, dates: [], dateurs: 0, datees: 0, dateesP: 0, dateurKills: 0, dateurSeen: false, dateeSeen: false, dateLSeen: false,
    caletDone: false, caletAt: 0, digits: [], hellos: [], calets: 0, divisees: 0, caletKills: 0, caletSeen: false, caletHitSeen: false, divSeen: false, hurtPage: 0, sansFaute: 0,
    lobs: [], rays: [], tides: [], dusk: null, raySeen: false, tideSeen: false, duskSeen: false,
    laby: null, labys: 0, nextLaby: LABY.first, labyFx: [], labySeen: false,
    tables: [], billes: [], beadSeen: false, tableSeen: false, plusSeen: false,
    calc: null, calculs: 0, nextCalc: CALC.first, calcFx: [], calcSeen: false,
    sifflets: [], balles: [], soleil: null, freeze: 0, bouges: 0, immobiles: 0, siffletSeen: false, balleSeen: false, soleilSeen: false, cordeSeen: false,
    marelle: null, marelles: 0, nextMarelle: MARELLE.first, marelleFx: [], marelleSeen: false,
    pieds: [], cesures: [], fromages: [], miams: 0, piedSeen: false, croisSeen: false, cesureSeen: false, fromageSeen: false,
    rimes: null, poemes: 0, nextRimes: RIMES.first, rimesFx: [], rimesSeen: false,
    hour: 0, nextBell: HEURE.len, bell: 0, agenda: null, agendas: 0, nextAgenda: AGENDA.first, agendaFx: [], agendaSeen: false, aiguilleSeen: false, heuresSeen: false,
    colles: [], mot: null, motN: 0, signatures: 0, pates: 0, nextMot: MOT.first, motFx: [], motSeen: false, pateSeen: false, tamponSeen: false, dateSeen: false,
    ctrl: null, ctrlN: 0, controles: 0, vingts: 0, nextCtrl: CTRL.first, ctrlFx: [], bulletin: [], ctrlSeen: false, wallSeen: false,
    stand: null, nextStand: CHAMB.first, boites: [], chambFx: [], moulinets: [], pompon: null, chamboules: 0, chambKills: 0, peches: 0, pompons: 0, standSeen: false, pomponSeen: false,
    colo: null, coloN: 0, nextColo: COLO.first, coloFx: [], vivants: [], coloriages: 0, coloKills: 0, coloSeen: false,
    nuit: null, nextNuit: VEIL.first, lucioles: [], vols: [], bocal: 0, nuits: 0, bocaux: 0, lucioPrises: 0, luciKills: 0, luciT: null, nuitSeen: false, constSeen: false,
    oie: null, nextOie: OIE.first, oieVols: [], oies: 0, oieKills: 0, deKicks: 0, oieSeen: false,
    copain: null, copainN: 0, dediN: 0, nextCopain: FARA.first, fara: [], fpath: [], partis: [], dedis: [], ronde: null, copains: 0, copainsOut: 0, rondes: 0, faraKills: 0, copainSeen: false, faraSeen: false,
    vent: null, brosse: null, crisses: [], gumSeen: false, ventSeen: false, brosseSeen: false, crisseSeen: false,
    glaces: null, claque: null, avalanches: [], glaceSeen: false, claqueSeen: false, avalSeen: false,
    bh: null, nextBh: BH.first, bonshommes: 0, bhKills: 0, bhSeen: false, bhRollSeen: false, bhSmallSeen: false,
    patGlace: [], patTrail: [], slalom: null, nextSlalom: SLAL.first, slaloms: 0, portes: 0, honneur: 0, honneurTick: 0, honneurKills: 0, jugesT: 0, paletsTires: 0, patAppels: 0, slalomSeen: false, patGlisseSeen: false, lisseSeen: false, klaxonSeen: false,
    boums: [], sceneNoir: null, roses: [], solo: null, nextSolo: SOLO.first, solos: 0, soloKills: 0, rosesKills: 0, scAppels: 0, scFoulards: 0, bravoT: 0, soloSeen: false, noirSeen: false, chargeSeen: false,
    vagues: [], sillage: [], plouf: null, brev: null, nextBrev: BREV.first, brevLast: -1, brevets: 0, bullesKills: 0, ploufKills: 0, piscAppels: 0, brevSeen: false, vagueSeen: false, surgitSeen: false,
    abaisses: [], farines: [], cuisLobs: [], tartParts: [], rec: null, nextRec: REC.first, tartes: 0, ingrPortes: 0, ingrLaches: 0, partsKills: 0, cuisAppels: 0, recSeen: false, lacheSeen: false, abaisseSeen: false, etaleSeen: false,
    noix: [], jus: [], talees: [], confiture: null, cueil: null, nextCueil: CUEIL.first, cueillettes: 0, pommesPrises: 0, pommesVolees: 0, pieVols: 0, confKills: 0, vergAppels: 0, cueilSeen: false, chuteSeen: false, pieSeen: false, jusSeen: false, serreSeen: false,
    baves: [], taupis: [], vrilles: [], papillons: [], jard: null, nextJard: JARD.first, jardins: 0, recoltes: 0, grignotes: 0, legVols: [], legKills: 0, potAppels: 0, baveSeen: false, rouleSeen: false, vrilleSeen: false, jardSeen: false, miamSeen: false,
    oeufs: [], ventF: null, troup: null, nextTroup: TROUP.first, troupeaux: 0, oeufsPris: 0, laineWave: null, laineKills: 0, laineees: 0, basseCour: 0, oeufSeen: false, ventFermeSeen: false, troupSeen: false,
    platees: [], sauces: [], opercs: [], self: null, nextSelf: SELF.first, plateaux: 0, rangees: 0, atables: 0, selfSeen: false, sauceSeen: false, lobSeen: false,
    scotchs: [], anneaux: [], postits: [], dacty: null, nextDacty: DACTY.first, dactys: 0, dactyKills: 0, classees: 0, collees: 0, appels: 0, dactySeen: false, scotchSeen: false, postitSeen: false, anneauSeen: false,
    chuts: [], rg: null, nextRg: RG.first, contes: 0, rgSeen: false, rgBookSeen: false, chutSeen: false, sleepSeen: false,
    foyers: [], zaps: [], ha: null, nextHa: HA.first, haricots: 0, haKills: 0, haSeen: false, haCanSeen: false, morphSeen: false, foyerSeen: false, grossiSeen: false,
    cerf: null, nextCerf: CERF.first, cerfs: 0, cerfKills: 0,   // les explications du cerf-volant (cerfSeen, cerfRunSeen) ne sont données qu'une fois par visite
    scoub: null, nextScoub: null, scoubLoops: [], scoubBits: [], scoubWave: null, scoubs: 0, scoubTied: 0, scoubKills: 0,   // le scoubidou (scoubSeen, scoubLoopSeen : une fois par visite)
    coc: null, nextCoc: null, cocBuff: {}, cocBird: null, cocSpin: null, cocWave: null, cocClock: null, cocFort: null, cocottes: 0, cocKills: 0,   // la cocotte en papier (cocSeen, cocColSeen, cocNumSeen : une fois par visite)
    cache: null, nextCache: null, cacheWave: null, gomVols: [], caches: 0, cacheKills: 0,   // le cache-cache des gommettes (cacheSeen, cacheSeekSeen : une fois par visite)
    bil: null, nextBil: null, bilRain: [], bilParties: 0, bilKills: 0,   // la partie de billes (bilSeen, bilAimSeen : une fois par visite)
    jac: null, nextJac: null, jacHopEnd: 0, jacs: 0, jacKills: 0,   // « Jacques a dit » (jacSeen : une fois par visite)
    tac: null, nextTac: null, tacFxEnd: 0, tacs: 0, tacKills: 0,   // le tir à la corde (tacSeen, tacPullSeen, tacHitSeen : une fois par visite)
    chz: null, nextChz: null, chzDisque: null, chzs: 0, chzKills: 0, chzOut: 0,   // les chaises musicales (chzSeen, chzStopSeen : une fois par visite)
    chp: null, nextChp: null, chpPelote: null, chpPaws: [], chps: 0, chpKills: 0, chpCaught: 0,   // le chat perché (chpSeen : une fois par visite)
    frt: null, nextFrt: null, frtRun: null, frts: 0, frtKills: 0, frtFound: 0,   // le furet (frtSeen, frtStopSeen : une fois par visite)
    chf: null, nextChf: null, chfFly: null, chfs: 0, chfKills: 0, chfPoints: 0,   // le chifoumi (chfSeen, chfRuleSeen, chfPeekSeen : une fois par visite)
    v: null, voisinKills: 0, voisinLends: 0, voisinStops: 0
  });
  const hp = demo ? 7 : 6;
  G.p = { x: WORLD.w / 2, y: WORLD.h / 2, vx: 0, vy: 0, r: 13, hp, maxHp: hp, inv: 1.2, dashCd: 0, dashT: 0, dx: 1, dy: 0, face: 0, fireCd: 0.5, look: 0, puddleT: 0, squash: 0, hidden: 0, gx: 0, gy: 0, pin: 0, moving: false };
  G.cam.x = G.p.x; G.cam.y = G.p.y;
  computeStats(); clearStains();
  if (start > 1) draft([0, 0, 19, 28, 37, 46, 52, 52, 52, 52, 52, 52, 52, 52, 52, 52, 52, 52, 52, 52, 52, 52, 52, 52, 52, 52, 52, 52][Math.min(start, 27)]);
  if (devoir) setupDevoir();
  else {
    caption(CH().intro, 4);
    if (start > 1) caption('Au brouillon : tes mots sont tirés au hasard', 4, 'green');
  }
  setUI();
}
// Brouillon : on commence plus loin dans le cahier, avec des mots choisis au hasard (comme une partie déjà jouée)
function draft(n) {
  // un mot composé ne compte que pour un demi-mot : il y en a huit depuis l'itération 9, ils mangeaient le brouillon
  for (let i = 0; i < n;) {
    const avail = Object.keys(MOTS).filter(k => !isCompose(k) && lvl(k) < MOTS[k].max && k !== 'SOUFFLE');
    const ready = Object.keys(MOTS).filter(composeReady);
    const k = ready.length && rand() < 0.5 ? pick(ready) : avail.length ? pick(avail) : null;
    if (!k) break;
    G.mots[k] = lvl(k) + 1; if (!G.motOrder.includes(k)) G.motOrder.push(k);
    i += isCompose(k) ? 0.5 : 1;
  }
  G.level = n + 1; G.xpNext = xpFor(G.level); computeStats();
}
// On tourne la page : le chapitre suivant commence, avec les mêmes mots et le même niveau
function turnPage() {
  if (G.chapter >= CHAPTERS.length - 1) return;
  snapPage();
  for (const it of G.items) G.xp += it.value;   // les lettres restées au sol comptent quand même
  Object.assign(G, {
    chapter: G.chapter + 1, state: 'turn', stateT: 0, totalT: G.totalT + G.t, t: 0, enemies: [], shots: [], ebul: [], items: [], parts: [], puddles: [], points: [], fires: [], rings: [], waves: [], texts: [],
    spawnAcc: 0, nextWave: 45, boss: null, bossSpawned: false, bossDefeated: false, victoryAt: 0, endless: false, nextBossAt: 180, pointCd: 3,
    dicteeIdx: 0, dicteeProg: 0, comboN: 0, newBest: false, captions: [], refrain: null, nextRefrain: REFRAIN.first, songs: [],
    lines: [], figure: null, nextFigure: FIGURE.first, fills: [],
    tents: [], drops: [], tresor: null, nextTresor: TRESOR.first, chests: [], coins: [],
    strokes: [], strokeN: 0, sigs: [], enlu: null, nextEnlu: ENLU.first, glows: [], trail: [], quotes: [],
    ribbons: [], sceau: null, nextSceau: SCEAU.first, stamps: [], ligne: null, nextLigne: LIGNES.first, sweeps: [],
    cafes: [], tapes: [], tapeN: 0, fautes: [], bars: [], zeros: [], morpion: null, nextMorpion: MORPION.first, morpionFx: [], photoDone: false, double: null, agrafDone: false, agrafes: [], perfoDone: false, perfoAt: 0, trous: [], confettis: [], tailleDone: false, tailleAt: 0, dateurDone: false, dateurAt: 0, dates: [], caletDone: false, caletAt: 0, digits: [], hellos: [], hurtPage: 0,
    lobs: [], rays: [], tides: [], dusk: null, laby: null, nextLaby: LABY.first, labyFx: [],
    tables: [], billes: [], calc: null, nextCalc: CALC.first, calcFx: [],
    sifflets: [], balles: [], soleil: null, freeze: 0, marelle: null, nextMarelle: MARELLE.first, marelleFx: [],
    pieds: [], cesures: [], fromages: [], rimes: null, nextRimes: RIMES.first, rimesFx: [],
    hour: 0, nextBell: HEURE.len, bell: 0, agenda: null, nextAgenda: AGENDA.first, agendaFx: [],
    colles: [], mot: null, nextMot: MOT.first, motFx: [],
    ctrl: null, nextCtrl: CTRL.first, ctrlFx: [], bulletin: [],
    stand: null, nextStand: CHAMB.first, boites: [], chambFx: [], moulinets: [], pompon: null,
    colo: null, nextColo: COLO.first, coloFx: [], vivants: [],
    nuit: null, nextNuit: VEIL.first, lucioles: [], vols: [], bocal: 0, luciT: null,
    oie: null, nextOie: OIE.first, oieVols: [],
    copain: null, nextCopain: FARA.first, fara: [], fpath: [], partis: [], dedis: [], ronde: null, vent: null, brosse: null, crisses: [],
    glaces: null, claque: null, avalanches: [], bh: null, nextBh: BH.first, cerf: null, nextCerf: CERF.first,
    scoub: null, nextScoub: null, scoubLoops: [], scoubBits: [], scoubWave: null,
    coc: null, nextCoc: null, cocBuff: {}, cocBird: null, cocSpin: null, cocWave: null, cocClock: null, cocFort: null,
    cache: null, nextCache: null, cacheWave: null, gomVols: [],
    bil: null, nextBil: null, bilRain: [],
    jac: null, nextJac: null, jacHopEnd: 0,
    tac: null, nextTac: null, tacFxEnd: 0,
    chz: null, nextChz: null, chzDisque: null,
    chp: null, nextChp: null, chpPelote: null, chpPaws: [],
    frt: null, nextFrt: null, frtRun: null,
    chf: null, nextChf: null, chfFly: null,
    foyers: [], zaps: [], ha: null, nextHa: HA.first, chuts: [], rg: null, nextRg: RG.first,
    scotchs: [], anneaux: [], postits: [], dacty: null, nextDacty: DACTY.first,
    platees: [], sauces: [], opercs: [], self: null, nextSelf: SELF.first,
    oeufs: [], ventF: null, troup: null, nextTroup: TROUP.first, laineWave: null,
    baves: [], taupis: [], vrilles: [], papillons: [], jard: null, nextJard: JARD.first, legVols: [],
    noix: [], jus: [], talees: [], confiture: null, cueil: null, nextCueil: CUEIL.first,
    abaisses: [], farines: [], cuisLobs: [], tartParts: [], rec: null, nextRec: REC.first,
    vagues: [], sillage: [], plouf: null, brev: null, nextBrev: BREV.first,
    boums: [], sceneNoir: null, roses: [], solo: null, nextSolo: SOLO.first, bravoT: 0,
    patGlace: [], patTrail: [], slalom: null, nextSlalom: SLAL.first, honneur: 0, jugesT: 0
  });
  G.dicteeWord = CH().dictees[0];
  const p = G.p; Object.assign(p, { x: WORLD.w / 2, y: WORLD.h / 2, vx: 0, vy: 0, hp: p.maxHp, inv: 2.5, dashT: 0, hidden: 0, pin: 0 });
  G.cam.x = p.x; G.cam.y = p.y; clearStains();
  if (G.v) Object.assign(G.v, { x: clamp(p.x - 90, 40, WORLD.w - 40), y: p.y + 50, vx: 0, vy: 0, dizzy: 0 });   // le voisin tourne la page avec toi
  while (G.xp >= G.xpNext) { G.xp -= G.xpNext; G.level++; G.xpNext = xpFor(G.level); G.pendingLv++; }
  AU.play('turn');
  caption(CH().intro, 4.5);
  setUI();
}

function caption(text, dur = 2.5, style = 'hl') { G.captions.push({ text, t: 0, dur, style }); if (G.captions.length > 3) G.captions.shift(); }
function addText(x, y, text, color = C.ink, size = 22) { G.texts.push({ x, y, text, color, size, t: 0, dur: 1 }); }

/* ===================== Ennemis ===================== */
const ETYPES = {
  gribouillis: { r: 16, hp: 2.5, speed: 84, dmg: 1, xp: 1, agil: 3.5 },
  gouttelette: { r: 10, hp: 1, speed: 108, dmg: 1, xp: 1, agil: 5 },
  biffure:     { r: 17, hp: 6, speed: 55, dmg: 1, xp: 2, agil: 3 },
  tache:       { r: 24, hp: 14, speed: 42, dmg: 1, xp: 4, agil: 1.6 },
  gomme:       { r: 22, hp: 24, speed: 90, dmg: 2, xp: 6, agil: 2.2 },
  boss:        { r: 74, hp: 540, speed: 46, dmg: 2, xp: 60, agil: 1.2, boss: true },
  // chapitre II : la portée
  croche:      { r: 15, hp: 3, speed: 104, dmg: 1, xp: 1, agil: 4 },
  soupir:      { r: 16, hp: 7, speed: 62, dmg: 1, xp: 2, agil: 3 },
  metronome:   { r: 26, hp: 26, speed: 40, dmg: 1, xp: 5, agil: 1.5 },
  fausse:      { r: 70, hp: 1500, speed: 50, dmg: 2, xp: 80, agil: 1.2, boss: true },
  // chapitre III : le papier millimétré
  segment:     { r: 15, hp: 3.5, speed: 100, dmg: 1, xp: 1, agil: 4 },
  equerre:     { r: 22, hp: 9, speed: 62, dmg: 1, xp: 3, agil: 3 },
  compas:      { r: 17, hp: 20, speed: 72, dmg: 1, xp: 5, agil: 2.5 },
  rapporteur:  { r: 26, hp: 30, speed: 40, dmg: 1, xp: 6, agil: 1.5 },
  regle:       { r: 58, hp: 1700, speed: 44, dmg: 1, xp: 100, agil: 1.2, boss: true }
};
function spawnEnemy(type, x, y) {
  const T = ETYPES[type];
  const scale = T.boss ? 1 + (G.endless ? 0.6 * Math.floor((G.t - 180) / 180 + 1) : 0) : 1 + G.t / 190 + CH().scale + (G.endless ? (G.t - 180) / 100 : 0);
  const meet = CH().meet[type];
  const frail = devoirHas('double') && !T.boss ? 0.55 : 1;   // interligne double : plus nombreuses, plus fragiles
  if (meet && !G.seen[type]) { G.seen[type] = true; caption(meet, 3.2, 'green'); }
  const e = {
    id: enemyId++, type, isBoss: !!T.boss, x, y, vx: 0, vy: 0, r: T.r, hp: T.hp * scale * frail, maxHp: T.hp * scale * frail, speed: T.speed * (1 + Math.min(0.35, G.t / 600)),
    dmg: T.dmg, xp: T.xp, agil: T.agil, shape: Math.floor(rnd((SHAPES[type] || [0]).length)), rot: rnd(TAU), spin: rnd(-1.5, 1.5),
    flash: 0, burn: 0, burnDps: 0, slow: 0, orbCd: 0, punchCd: 0, phase: 'walk', pt: rnd(1.5, 3), cx: 0, cy: 0, boilOff: rnd(3), atk: 2.5, atkN: 0, enter: 0
  };
  G.enemies.push(e);
  return e;
}
function spawnAround(type) {
  const viewR = Math.hypot(W, H) / ZOOM / 2 + 60;
  for (let i = 0; i < 10; i++) {
    const a = rnd(TAU), d = viewR + rnd(0, 120);
    const x = G.p.x + Math.cos(a) * d, y = G.p.y + Math.sin(a) * d;
    if (x > 30 && y > 30 && x < WORLD.w - 30 && y < WORLD.h - 30) return spawnEnemy(type, x, y);
  }
  // à défaut, depuis le bord de page le plus éloigné
  const x = G.p.x < WORLD.w / 2 ? WORLD.w - 40 : 40, y = rnd(40, WORLD.h - 40);
  return spawnEnemy(type, x, y);
}
function director(dt) {
  const t = G.t, ch = CH();
  if (G.boss && !G.endless) { G.spawnAcc += dt * 0.7; }
  else G.spawnAcc += dt * (devoirHas('double') ? 1.8 : 1) * Math.min(G.endless ? ch.rateCap + 3.5 : ch.rateCap, 0.9 + (t + ch.rateOff) * 0.03 + (G.endless ? (t - 180) * 0.02 : 0));
  while (G.spawnAcc >= 1) {
    G.spawnAcc -= 1;
    if (G.enemies.length > 240) break;
    spawnAround(ch.pick(t, rand()));
  }
  if (t >= G.nextWave && (!G.boss || G.endless)) {
    G.nextWave += 45;
    const n = 14 + Math.floor(t / 30) * 2;
    const ring = Math.min(W, H) / ZOOM * 0.62;
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU;
      const x = clamp(G.p.x + Math.cos(a) * ring, 30, WORLD.w - 30), y = clamp(G.p.y + Math.sin(a) * ring, 30, WORLD.h - 30);
      spawnEnemy(ch.wave(t, i), x, y);
    }
    caption(ch.waveCap, 2.2, 'pink');
  }
  if (!G.bossSpawned && t >= devoirBossT()) {
    G.bossSpawned = true;
    const b = spawnAround(ch.boss); b.enter = 1; G.boss = b;
    caption(ch.bossIntro, 3.5, 'pink'); G.cam.shake = 14; AU.play(ch.bossSound);
  }
  if (G.endless && G.bossDefeated && !G.boss && t >= G.nextBossAt) {
    G.nextBossAt += 180; const b = spawnAround(ch.boss); G.boss = b; caption(ch.bossBack, 3, 'pink'); AU.play(ch.bossSound);
  }
}

function hurtEnemy(e, dmg, src, kx = 0, ky = 0) {
  if (e.dead) return;
  if (e.tacTeam && e.tacUntil > G.t && src !== 'tac') return;   // au bout de la corde, elle tient bon : seule la chute lui fait mal
  if (e.chzUntil > G.t && src !== 'chz') return;   // aux chaises musicales, on joue : rien ne lui fait mal
  if (e.chpUntil > G.t && src !== 'chp') return;   // une souris du chat perché : seul le chat l'attrape
  if (e.frtUntil > G.t && src !== 'frt') return;   // dans la ronde du furet, on joue : rien ne lui fait mal
  if (e.chfUntil > G.t && src !== 'chf') return;   // au chifoumi, on joue : rien ne lui fait mal
  if (G.agenda && e.type === G.agenda.type && !G.agenda.box) dmg *= AGENDA.fragile;   // surlignée pour le devoir : plus fragile
  if (e.datee > 0) dmg *= DATEUR.mul;   // datée par le tampon : elle prend plus cher
  if (e.stun > 0) dmg *= MANEGE.stunMul;   // le Grand Manège étourdi par le pompon
  if (e.type === 'herisson') dmg *= campArmor(e);   // le hérisson en boule
  if (e.zzz) dmg *= RG.sleepMul;   // endormie par l'heure du conte
  if (e.rang) dmg *= rangMul(e);   // en rang deux par deux : sage, et fragile
  e.hp -= dmg; e.flash = 0.09;
  if (src === 'shot' && G.S.burn) { e.burn = 2.6; e.burnDps = 0.9 + 0.75 * G.S.burn; }
  if (G.S.knock && src === 'shot' && !e.isBoss) { const k = 70 + 60 * G.S.knock; e.vx += kx * k; e.vy += ky * k; }
  if (src !== 'burn' && src !== 'puddle' && src !== 'trail') AU.play('hit');
  if (e.hp <= 0) killEnemy(e);
}
function killEnemy(e) {
  e.dead = true; G.kills++;
  noteBestiaire(e.type);
  G.score += e.isBoss ? 2500 * G.chapter : Math.round(e.xp * 10);
  splat(e.x, e.y, e.r * (e.isBoss ? 1.6 : 0.9), C.ink, 0.16, e.isBoss ? 26 : 8);
  for (let i = 0; i < (e.isBoss ? 70 : 9); i++) {
    const a = rnd(TAU), s = rnd(60, e.isBoss ? 520 : 260);
    G.parts.push({ x: e.x, y: e.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rnd(0.3, 0.8), max: 0.8, size: rnd(1.5, 4.5), color: i % 3 ? C.ink : C.graphite, drag: 4 });
  }
  if (e.isBoss) {
    G.boss = null; G.cam.shake = 26; AU.play('win');
    for (let i = 0; i < 40; i++) dropLetter(e.x + rnd(-80, 80), e.y + rnd(-80, 80), i % 4 === 0 ? 5 : 2);
    if (!G.bossDefeated && !G.hurtPage) { G.sansFaute = (G.sansFaute || 0) + 1; caption('Sans faute ! Pas un seul coup sur toute la page.', 3.2, 'green'); }   // le bon point « sans faute »
    if (!G.bossDefeated) { G.bossDefeated = true; G.victoryAt = G.t + 1.6; unlockChapter(Math.min(CHAPTERS.length - 1, G.chapter + 1)); notePage(G.chapter, G.t); }
    return;
  }
  const paper = CH().paper;
  if (paper === 'portee') AU.play('noteKill', staffPitch(e.y)); else if (paper === 'milli') AU.play('mmKill'); else if (paper === 'carte') AU.play('carteKill'); else if (paper === 'calli') AU.play('calliKill'); else if (paper === 'garde') AU.play('gardeKill'); else if (paper === 'brouillon') AU.play('brouKill'); else if (paper === 'vacances') AU.play('vacKill'); else if (paper === 'tables') AU.play('tablesKill', e.type === 'chiffre' ? 1 + e.id % 9 : 5); else if (paper === 'recre') AU.play('recreKill', e.id); else if (paper === 'poesie') AU.play('poesieKill', e.id); else if (paper === 'textes') textesKill(e); else if (paper === 'carnet') AU.play('carnetKill', e.id); else if (paper === 'bulletin') AU.play('bulletinKill', e.id); else if (paper === 'kermesse') AU.play('kermesseKill', e.id); else if (paper === 'camp') AU.play('campKill', e.id); else if (paper === 'dernier') AU.play('dernierKill', e.id); else if (paper === 'neige') AU.play('neigeKill', e.id); else if (paper === 'sciences') AU.play('sciKill', e.id); else if (paper === 'biblio') AU.play('bibKill', e.id); else if (paper === 'secretariat') AU.play('secKill', e.id); else if (paper === 'cantine') AU.play('cantKill', e.id); else if (paper === 'ferme') AU.play('fermeKill', e.id); else if (paper === 'potager') AU.play('potKill', e.id); else if (paper === 'verger') AU.play('vergKill', e.id); else if (paper === 'cuisine') AU.play('cuisKill', e.id); else if (paper === 'piscine') AU.play('piscKill', e.id); else if (paper === 'scene') AU.play('scKill', e.id); else if (paper === 'glace') AU.play('patKill', e.id); else AU.play('kill');
  if (SCI_TYPES.has(e.type)) sciDeath(e);   // le pissenlit lâche ses aigrettes
  if (PAT_TYPES.has(e.type)) patDeath(e);   // un « pouet », une crosse cassée, une chute sur les fesses
  if (SC_TYPES.has(e.type)) scDeath(e);   // des fils emmêlés, un tour raté, un dernier « ploum »
  if (PISC_TYPES.has(e.type)) piscDeath(e);   // de l'air qui s'échappe, de la mousse ou une dernière goutte
  if (CUIS_TYPES.has(e.type)) cuisDeath(e);   // de la farine, du fil de fer, ou une dernière sonnerie
  if (VERG_TYPES.has(e.type)) vergDeath(e);   // des rayures, du poil roux, ou le butin de la pie
  if (POT_TYPES.has(e.type)) potDeath(e);   // une coquille, des mottes de terre, ou un papillon qui s'envole
  if (FERME_TYPES.has(e.type)) fermeDeath(e);   // des plumes, du duvet ou de la paille
  if (CANT_TYPES.has(e.type)) cantDeath(e);   // des petits pois, de la purée ou un yaourt
  if (SEC_TYPES.has(e.type)) secDeath(e);   // un élastique qui claque, un post-it classé
  if (BIB_TYPES.has(e.type)) bibDeath(e);   // des pages, de la poussière ou un bout de ruban
  if (NEIGE_TYPES.has(e.type)) neigeDeath(e);   // la boule éclate (et la grosse se casse en deux)
  if (DERNIER_TYPES.has(e.type)) dernierDeath(e);   // le chewing-gum laisse une tache rose
  if (G.ctrl) ctrlKill(e);   // le contrôle surprise : une question de biffée
  if (G.agenda) agendaKill(e);   // le devoir du cahier de textes
  if (BROU_TYPES.has(e.type)) brouillonDeath(e);   // le café se renverse, le taille-crayon rend ses lettres
  if (e.type === 'photocopieuse') photoDeath(e);   // bourrage papier : ses copies s'effacent
  if (e.type === 'agrafeuse') agrafDeath(e);   // sa dernière rafale cloue les ratures voisines
  if (e.type === 'perforatrice') perfoDeath(e);   // sa dernière perforation fait tomber les ratures voisines
  if (e.type === 'calculette') caletDeath(e);   // elle affiche 0,7734, se retourne et dit bonjour
  if (e.type === 'dateur') dateurDeath(e);   // son dernier coup de tampon date les ratures voisines
  if (e.type === 'taillelec') tailleDeath(e);   // son tiroir rend toutes les lettres qu'il a mangées
  if (e.type === 'note20') bulletinDeath(e);   // la note sur vingt se coupe en deux
  if (e.type === 'canard') kermesseDeath(e);   // une file de canards entière : un lot de lettres
  if (e.type === 'tache') { for (let i = 0; i < 2; i++) { const g = spawnEnemy('gouttelette', e.x + rnd(-10, 10), e.y + rnd(-10, 10)); g.vx = rnd(-150, 150); g.vy = rnd(-150, 150); } }
  let v = e.xp;
  const n = v <= 2 ? v : 2 + (v > 4 ? 1 : 0);
  for (let i = 0; i < n; i++) { const share = Math.max(1, Math.round(v / (n - i))); v -= share; dropLetter(e.x + rnd(-8, 8), e.y + rnd(-8, 8), share); }
}
function dropLetter(x, y, value) {
  if (G.items.length > 320) { G.xp += value; return; }
  let ch = pick(LETTER_POOL), rare = false, need = false;
  const target = G.dicteeWord[G.dicteeProg];
  if (target && rand() < 0.1) { ch = target; need = true; }
  if (rand() < (devoirHas('pluie') ? 0.25 : 0.025)) { rare = true; value += 5; }
  G.items.push({ x, y, vx: rnd(-90, 90), vy: rnd(-90, 90), ch, value, rare, need, t: rnd(TAU), pull: false, rot: rnd(-0.4, 0.4) });
}

/* ===================== Joueur & entrées ===================== */
const keys = {};
function moveInput() {
  if (G.demo) return jacFilter(botInput());   // « Jacques a dit » : le pilote obéit (ou se méfie)
  let x = 0, y = 0;
  const ar = !(G.voisinMode === 2 && voisinOn());   // à deux, les flèches sont au voisin de table
  if (keys.KeyA || (ar && keys.ArrowLeft)) x -= 1; if (keys.KeyD || (ar && keys.ArrowRight)) x += 1;
  if (keys.KeyW || (ar && keys.ArrowUp)) y -= 1; if (keys.KeyS || (ar && keys.ArrowDown)) y += 1;
  const j = G.input.joy;
  if (j && j.active) { const dx = j.x - j.ox, dy = j.y - j.oy, d = Math.hypot(dx, dy); if (d > 6) { const m = Math.min(1, d / (55 * U)); x = dx / d * m; y = dy / d * m; } }
  if (devoirHas('miroir')) x = -x;   // consigne du devoir : écrire en miroir
  const d = Math.hypot(x, y); if (d > 1) { x /= d; y /= d; }
  return { x, y, dash: !!G.input.dashQueued };
}
// Le pilote automatique des vidéos : teste 16 directions et prend la plus sûre (lettres et dictée en bonus)
function botInput() {
  const p = G.p, near = [], bul = [];
  for (const e of G.enemies) if (Math.abs(e.x - p.x) < 520 && Math.abs(e.y - p.y) < 520 && !(chzSafe(e) || chpSafe(e) || frtSafe(e) || chfSafe(e))) near.push(e);   // les danseuses des chaises musicales et les souris du chat perché ne mordent pas
  for (const b of G.ebul) if (Math.abs(b.x - p.x) < 320 && Math.abs(b.y - p.y) < 320) bul.push(b);
  let goal = null, gd = 1e9;
  const need = G.dicteeWord[G.dicteeProg];
  for (const it of G.items) { const d = Math.hypot(it.x - p.x, it.y - p.y) - (it.ch === need ? 160 : 0) - (it.rare ? 80 : 0); if (d < gd && d < 520) { gd = d; goal = it; } }
  if (soleilFreezeBot()) return { x: 0, y: 0, dash: false };   // « soleil ! » : on ne bouge plus
  const tb = tacBot(); if (tb) return tb;   // au bout de la corde : on tient, et un pâté sur chaque « hisse »
  const zb = chzBot(); if (zb) return zb;   // la musique s'est arrêtée : droit sur une chaise libre (et assise, on ne bouge plus)
  const pb = piscBot(); if (pb) return pb;   // une vague arrive : vite, le passage (ou la plage)
  const fb = frtBot(); if (fb) return fb;   // le furet : au milieu de la ronde, puis droit sur la rature qui le cache
  const hb = chfBot(); if (hb) return hb;   // le chifoumi : au milieu, puis sur le coup qui bat la main qui a hésité
  const cb = chpBot(); if (cb) return cb;   // chat perché : la souris est tout près, droit dessus avec un pâté
  const rn = tacTarget() || chzTarget() || chpTarget() || frtTarget() || chfTarget() || scoubRun() || cocRun() || cacheRun() || bilRun() || veilleeTarget() || farandoleTarget() || bonhommeTarget() || haricotTarget() || rangeTarget() || dactyTarget() || selfTarget() || troupTarget() || jardTarget() || cueilTarget() || recTarget() || brevTarget() || soloTarget() || slalomTarget() || coloTarget() || oieTarget() || scoubTarget() || cocTarget() || cerfTarget() || caletTarget() || dateurTarget() || photoTarget() || agrafTarget() || perfoTarget() || tailleTarget() || (G.refrain && G.refrain.notes[G.refrain.prog]) || figureTarget() || tresorTarget() || enluTarget() || sceauTarget() || lignesTarget() || morpionTarget() || labyTarget() || calcTarget() || marelleTarget() || rimesTarget() || agendaTarget() || motTarget() || ctrlTarget() || chambouleTarget();   // coloriage, machines égarées, refrain, figure, trésor, lettrine, sceau, lignes, morpion, labyrinthe, calcul, marelle, rimes, case à cocher, mot à signer, questions du contrôle, chamboule-tout et pompon passent avant les lettres
  const toSong = rn && Math.hypot(rn.x - p.x, rn.y - p.y) < 1600;
  const pull = toSong ? ((G.laby && !G.laby.end && rn === G.labyGoal) || rn === calcTarget() || (G.marelle && !G.marelle.end) || (G.rimes && !G.rimes.end) || rn === agendaTarget() || rn === motTarget() || rn === G.pompon || (G.colo && rn === G.colo.tgt) || (G.oie && rn === G.oie.de) || rn === G.cerf || tacPulls(rn) || chzPulls(rn) || chpPulls(rn) || frtPulls(rn) || chfPulls(rn) || scoubPulls(rn) || cocPulls(rn) || cachePulls(rn) || bilPulls(rn) || rn === G.luciT || rn === G.copain || (G.bh && (rn === G.bh.ball || rn === G.bh.spot)) || (rn && (rn.rg || rn.dacty || rn.self || rn.troup || rn.jard || rn.cueil || rn.rec || rn.brev || rn.solo || rn.slal)) || (G.ha && (rn === G.ha.can || rn === G.ha.spot || rn === G.ha.rain)) ? 5 : 3) : 1.5;   // le labyrinthe, la bonne réponse, la marelle, les rimes, la case à cocher et le mot attirent plus fort : il faut traverser la foule
  if (toSong) goal = rn;
  if (!goal) goal = { x: WORLD.w / 2 + Math.cos(G.t * 0.21) * 700, y: WORLD.h / 2 + Math.sin(G.t * 0.17) * 420 };
  const gdx = goal.x - p.x, gdy = goal.y - p.y, gl = Math.hypot(gdx, gdy) || 1;
  const prev = G.botDir || { x: 1, y: 0 };
  let best = prev, bestS = -1e9, close = false;
  for (const e of near) if (Math.hypot(e.x - p.x, e.y - p.y) - e.r < 30) close = true;
  const ink = G.strokes.length || G.sigs.length ? calliNear(p.x, p.y) : null;   // encre fraîche et signature annoncée
  const garde = CH().paper === 'garde';   // rubans tendus, ombres des tampons et du Cartable
  const brou = CH().paper === 'brouillon';   // café, ruban blanc, fautes, traits barrés, zéro pointé
  const vac = CH().paper === 'vacances';   // boules de glace, rayons, marée, pointillés, ballons
  const mix = CH().paper === 'textes';   // le cahier de textes : les ratures (et les coups) de toutes les matières
  const tab = CH().paper === 'tables' || mix;   // tables de Pythagore, billes, croix du signe fois, mauvaises réponses
  const rec = CH().paper === 'recre' || mix;   // ondes du sifflet, ballons, cordes, avions, caillou de la marelle
  const poe = CH().paper === 'poesie' || mix;   // pieds, césures, fromages, exclamations, rimes jumelles, fiches à ne pas retourner
  const car = CH().paper === 'carnet';   // coups de tampon, enveloppes ouvertes, flaques de colle
  const bltn = CH().paper === 'bulletin';   // le couloir des zéros qui roulent
  const ker = CH().paper === 'kermesse';   // là où les sacs retombent
  const dern = CH().paper === 'dernier';   // bulles de chewing-gum, courant d'air, brosse et cercles de craie
  const patn = CH().paper === 'glace';   // la glissade des pingouins, le couloir de la Surfaceuse et l'onde du klaxon
  const scn = CH().paper === 'scene';   // le saut des marionnettes, le BOUM des tambours, le couloir du Dragon
  const pisc = CH().paper === 'piscine';   // le balai des frites, le jet des pistolets, le saut du requin et ses vagues
  const cuis = CH().paper === 'cuisine';   // le pouf de la farine, la sonnerie du minuteur, la bande du rouleau et les emporte-pièces
  const verg = CH().paper === 'verger';   // la piqûre des guêpes, les noisettes, et le cercle du pressoir
  const pota = CH().paper === 'potager';   // les taupes qui sortent, les chenilles, la course du Potiron et ses vrilles
  const ferm = CH().paper === 'ferme';   // la course des jars
  const cant = CH().paper === 'cantine';   // les ronds de sauce, les opercules en boomerang et les flaques
  const sec = CH().paper === 'secretariat';   // la ligne des élastiques, le ruban du scotch et les anneaux du classeur
  const bib = CH().paper === 'biblio';   // la sortie des marque-pages, les éternuements et les cercles de silence
  const sci = CH().paper === 'sciences';   // le saut des grenouilles, les pissenlits qui soufflent, les rayons de la Loupe
  const nei = CH().paper === 'neige';   // les flocons qui éclatent, la claque de la Moufle, l'avalanche
  const camp = CH().paper === 'camp';   // les hérissons en boule et le piqué des moustiques
  const agr = G.enemies.some(e => e.type === 'agrafeuse');   // l'axe des agrafes
  const perf = G.trous.length > 0 || G.enemies.some(e => e.type === 'perforatrice');   // les trous, et là où la perforatrice va retomber
  const tll = G.enemies.some(e => e.type === 'taillelec');   // la bouche du taille-crayon électrique
  const dat = G.enemies.some(e => e.type === 'dateur');   // le cadre du tampon dateur
  const clt = G.digits.length > 0;   // les chiffres de la calculatrice
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * TAU, dx = Math.cos(a), dy = Math.sin(a);
    let sc = 0;
    for (const look of [60, 140]) {
      const x = p.x + dx * look, y = p.y + dy * look, w = look === 60 ? 1 : 0.6;
      for (const e of near) {
        let d = Math.hypot(e.x - x, e.y - y) - e.r;
        if (e.type === 'regle') d = regleDist(e, x, y);
        else if (e.ghost) continue;
        if (e.type === 'compas' && e.phase !== 'walk') d = Math.min(d, Math.abs(Math.hypot(e.cx - x, e.cy - y) - e.Rt) - 10);
        if (e.type === 'biffure' && e.phase !== 'walk') d -= 40;
        if (e.type === 'metronome' && e.ticks % 4 === 3) d -= 150;
        sc -= w * (e.isBoss ? 5 : e.type === 'gomme' || e.type === 'metronome' || e.type === 'tourbillon' ? 1.6 : 1) * 2900 / Math.pow(Math.max(8, d), 1.8);
      }
      for (const b of bul) sc -= w * (b.wait > 0 ? 300 : 600) / Math.pow(Math.max(6, Math.hypot(b.x - x, b.y - y)), 1.5);
      for (const l of G.lines) if (l.t < l.warn + l.act) for (const a of [l.a, l.a + l.side * Math.PI / 2]) sc -= w * 700 / Math.pow(Math.max(6, segDist(x, y, l.x, l.y, l.x + Math.cos(a) * l.len, l.y + Math.sin(a) * l.len)), 1.4);
      for (const wv of G.waves) { const rr = wv.r * ease(wv.t / wv.dur); if (wv.t < wv.dur && !wv.hit) sc -= w * 900 / Math.pow(Math.max(6, Math.abs(Math.hypot(wv.x - x, wv.y - y) - rr)), 1.4); }
      if (G.tents.length || G.drops.length) sc -= w * carteDanger(x, y);
      if (ink) sc -= w * calliDanger(x, y, ink);
      if (garde) sc -= w * gardeDanger(x, y);
      if (brou) sc -= w * brouillonDanger(x, y);
      if (vac) sc -= w * vacancesDanger(x, y);
      if (tab) sc -= w * tablesDanger(x, y);
      if (rec) sc -= w * recreDanger(x, y);
      if (poe) sc -= w * poesieDanger(x, y);
      if (mix) sc -= w * textesDanger(x, y);
      if (car) sc -= w * carnetDanger(x, y);
      if (bltn) sc -= w * bulletinDanger(x, y);
      if (ker) sc -= w * kermesseDanger(x, y);
      if (camp) sc -= w * campDanger(x, y);
      if (dern) sc -= w * dernierDanger(x, y);
      if (nei) sc -= w * neigeDanger(x, y);
      if (sci) sc -= w * sciDanger(x, y);
      if (bib) sc -= w * bibDanger(x, y);
      if (cuis) sc -= w * cuisDanger(x, y);
      if (pisc) sc -= w * piscDanger(x, y);
      if (scn) sc -= w * sceneDanger(x, y);
      if (patn) sc -= w * patDanger(x, y);
      if (verg) sc -= w * vergDanger(x, y);
      if (pota) sc -= w * potDanger(x, y);
      if (ferm) sc -= w * fermeDanger(x, y);
      if (cant) sc -= w * cantDanger(x, y);
      if (sec) sc -= w * secDanger(x, y);
      if (agr) sc -= w * agrafDanger(x, y);
      if (perf) sc -= w * perfoDanger(x, y);
      if (tll) sc -= w * tailleDanger(x, y);
      if (dat) sc -= w * dateurDanger(x, y);
      if (clt) sc -= w * caletDanger(x, y);
      const wm = Math.min(x, y, WORLD.w - x, WORLD.h - y);
      if (wm < 220) sc -= (220 - wm) * 0.03 * w;
    }
    sc += (dx * gdx + dy * gdy) / gl * pull;
    sc += (dx * prev.x + dy * prev.y) * 0.25;
    if (sc > bestS) { bestS = sc; best = { x: dx, y: dy }; }
  }
  G.botDir = best;
  if (cacheRun()) return { x: best.x, y: best.y, dash: close && p.dashCd <= 0 };   // pendant le cache-cache, on cherche avant de creuser, signer ou jouer au morpion
  const bg = bilRun() && bestS > -40 ? bilGoing() : null; if (bg) return bg;   // aux billes : on se place derrière le calot, puis on lui court dedans
  if (tresorDigging() && !close && bestS > -6) { const X = tresorTarget(); return { x: (X.x - p.x) / 80, y: (X.y - p.y) / 80, dash: false }; }   // on reste sur le X pour creuser
  if (labyGuiding()) { const X = labyTarget(), dx = X.x - p.x, dy = X.y - p.y, dd = Math.hypot(dx, dy) || 1; return { x: dx / dd, y: dy / dd, dash: close && p.dashCd <= 0 }; }   // dans le labyrinthe, on suit le chemin
  if (motHolding() && !close && bestS > -6) { const X = motTarget(); return { x: (X.x - p.x) / 70, y: (X.y - p.y) / 70, dash: false }; }   // on reste près du mot pendant qu'il se signe
  if (tacGoing() && !close && bestS > -40) { const X = tacTarget(), dx = X.x - p.x, dy = X.y - p.y, dd = Math.max(30, Math.hypot(dx, dy)); return { x: dx / dd, y: dy / dd, dash: false }; }   // le bout de la corde : on va le prendre
  if (frtGoing() && !close && bestS > -40) { const X = G.frt, dx = X.cx - p.x, dy = X.cy - p.y, dd = Math.max(30, Math.hypot(dx, dy)); return { x: dx / dd, y: dy / dd, dash: false }; }   // la laine du furet : on va au milieu
  if (chfGoing() && !close && bestS > -40) { const X = chfTarget(), dx = X.x - p.x, dy = X.y - p.y, dd = Math.max(30, Math.hypot(dx, dy)); return { x: dx / dd, y: dy / dd, dash: false }; }   // le terrain du chifoumi : on y entre
  if (chpGoing() && !close && bestS > -40) { const X = G.chp, dx = X.cx - p.x, dy = X.cy - p.y, dd = Math.max(30, Math.hypot(dx, dy)); return { x: dx / dd, y: dy / dd, dash: false }; }   // le serre-tête : on va le mettre
  if (chzGoing() && !close && bestS > -40) { const X = G.chz, dx = X.cx - p.x, dy = X.cy - p.y, dd = Math.max(30, Math.hypot(dx, dy)); return { x: dx / dd, y: dy / dd, dash: false }; }   // le tourne-disque : on va jouer
  if (brevGoing() && !close && bestS > -40) { const X = brevTarget(), dx = X.x - p.x, dy = (X.y - p.y) * 2.5, dd = Math.max(30, Math.hypot(dx, dy)); return { x: dx / dd, y: dy / dd, dash: false }; }   // le plot, puis le mur d'en face, au milieu du couloir
  if (slalomGoing() && !close && bestS > -60) { const X = slalomTarget(), dx = X.x - p.x, dy = X.y - p.y, dd = Math.max(30, Math.hypot(dx, dy)); return { x: dx / dd, y: dy / dd, dash: false }; }   // la porte suivante du slalom : on passe entre les fanions
  if (soloGoing() && !close && bestS > -60) { const X = soloTarget(), dx = X.x - p.x, dy = X.y - p.y, dd = Math.max(G.solo.phase === 'danse' ? 70 : 30, Math.hypot(dx, dy)); return { x: dx / dd, y: dy / dd, dash: false }; }   // la lumière du solo : on y entre, et on y reste
  if (recGoing() && !close && bestS > -40) { const X = recTarget(), dx = X.x - p.x, dy = X.y - p.y, dd = Math.max(30, Math.hypot(dx, dy)); return { x: dx / dd, y: dy / dd, dash: false }; }   // l'ingrédient suivant, ou le saladier : on y va droit
  if (cueilGoing() && !close && bestS > -40) { const X = cueilTarget(), dx = X.x - p.x, dy = X.y - p.y, dd = Math.max(30, Math.hypot(dx, dy)); return { x: dx / dd, y: dy / dd, dash: false }; }   // sous l'ombre de la pomme qui tombe : on y court
  if (jardGoing() && !close && bestS > -40) { const X = jardTarget(), dx = X.x - p.x, dy = X.y - p.y, dd = Math.max(40, Math.hypot(dx, dy)); return { x: dx / dd, y: dy / dd, dash: false }; }   // un trou à semer ou un légume mûr : on y va droit
  if (troupGoing() && !close && bestS > -40) { const X = troupTarget(), dx = X.x - p.x, dy = X.y - p.y, dd = Math.max(40, Math.hypot(dx, dy)); return { x: dx / dd, y: dy / dd, dash: false }; }   // derrière le mouton, on pousse droit
  if (coloGoing() && !close && bestS > -40) { const X = G.colo.tgt, dx = X.x - p.x, dy = X.y - p.y, dd = Math.max(60, Math.hypot(dx, dy)); return { x: dx / dd, y: dy / dd, dash: false }; }   // près du coloriage, on file droit au crayon ou à la zone
  if (morpionHolding() && !close && bestS > -6) { const X = morpionTarget(); return { x: (X.x - p.x) / 60, y: (X.y - p.y) / 60, dash: false }; }   // on reste dans la case pour poser son O
  return { x: best.x, y: best.y, dash: close && p.dashCd <= 0 };
}
function stepPlayer(dt) {
  const p = G.p, S = G.S, inp = chzInput(tacInput(moveInput(), dt));   // au bout de la corde, on tire sur place ; assise, on ne bouge plus
  p.ix = inp.x; p.iy = inp.y;   // où l'on veut aller (lu par « Jacques a dit »)
  G.input.dashQueued = false;
  p.moving = Math.hypot(inp.x, inp.y) > 0.15 || inp.dash;   // pour « un, deux, trois… soleil ! »
  const pinned = stepPin(p, inp, dt);   // agrafée à la page : on se secoue (ou un pâté) pour s'arracher
  if (inp.dash && p.dashCd <= 0 && !devoirHas('sansPate')) {
    let dx = inp.x, dy = inp.y; if (Math.hypot(dx, dy) < 0.2) { dx = Math.cos(p.face); dy = Math.sin(p.face); }
    const d = Math.hypot(dx, dy) || 1; p.vx = dx / d * 980; p.vy = dy / d * 980; p.dashT = 0.17; p.dashCd = S.dashCd; p.inv = Math.max(p.inv, 0.32); p.puddleT = 0;
    AU.play('dash'); G.cam.shake = Math.max(G.cam.shake, 3);
  }
  if (p.dashT > 0) {
    p.dashT -= dt; p.puddleT -= dt;
    if (p.puddleT <= 0) { p.puddleT = 0.045; G.puddles.push({ x: p.x, y: p.y, r: 30, life: 2.6, max: 2.6 }); splat(p.x, p.y, 16, C.ink, 0.07, 3); }
    if (p.dashT <= 0) endDash(p);
  } else if (!pinned) {
    const sl = (G.cafes.length ? cafeSlow(p.x, p.y) : 1) * (G.colles.length ? colleSlow(p.x, p.y) : 1) * dernierSlow() * scotchSlow(p) * cantSlow(p) * potSlow(p) * vergSlow(p) * cuisSlow(p) * piscSpeed(p);   // une flaque de café (ou de colle, ou un ruban de scotch) colle aux pattes
    const tx = inp.x * S.speed * sl * cocSpeed(), ty = inp.y * S.speed * sl * cocSpeed(), k = 1 - Math.exp(-dt * (G.glaces ? neigeGrip(p) : patGrip(p)));   // sur le verglas, ça glisse
    p.vx = lerp(p.vx, tx, k); p.vy = lerp(p.vy, ty, k);
  }
  const oy = p.y;
  labyMove(p, clamp(p.x + p.vx * dt, p.r, WORLD.w - p.r), clamp(p.y + p.vy * dt, p.r, WORLD.h - p.r));   // les murs du labyrinthe arrêtent la goutte
  trouPush(p);   // et les trous de la perforatrice aussi (sauf pendant un pâté)
  tacAnchor(p, dt);   // la goutte reste au bout de la corde
  chzAnchor(p, dt);   // assise sur sa chaise ; pendant la musique, on ne monte pas sur le disque
  if (CH().paper === 'portee') staffCross(oy, p.y);   // les lignes de la portée chantent quand on les traverse
  const sp = Math.hypot(p.vx, p.vy);
  if (sp > 20) { const f = Math.atan2(p.vy, p.vx); let df = f - p.face; while (df > Math.PI) df -= TAU; while (df < -Math.PI) df += TAU; p.face += df * Math.min(1, dt * 12); }
  p.squash = lerp(p.squash, Math.min(1, sp / 600), Math.min(1, dt * 10));
  p.inv = Math.max(0, p.inv - dt); p.dashCd = Math.max(0, p.dashCd - dt); p.hidden = Math.max(0, p.hidden - dt);
  if (rand() < sp / 600 * dt * 30) G.parts.push({ x: p.x - Math.cos(p.face) * 14, y: p.y - Math.sin(p.face) * 14, vx: rnd(-20, 20), vy: rnd(-20, 20), life: 0.5, max: 0.5, size: rnd(1, 2.6), color: C.ink, drag: 3 });
  // tir automatique sur la rature la plus proche
  p.fireCd -= dt;
  if (p.fireCd <= 0 && !bibMuet()) {   // « CHUT ! » : dans le cercle de silence, la plume se tait
    let tgt = null, bd = 600 * 600;
    for (const e of G.enemies) { let d = (e.x - p.x) ** 2 + (e.y - p.y) ** 2; if (e.ghost || (e.tacTeam && e.tacUntil > G.t) || (chzSafe(e) || chpSafe(e) || frtSafe(e) || chfSafe(e))) continue; if ((e.isBoss || ERRANTES.has(e.type)) && d < 480 * 480) d *= 0.15; else if (G.agenda && e.type === G.agenda.type && !G.agenda.box && d < 520 * 520) d *= 0.15; else if (e.q && d < 520 * 520) d *= 0.15; if (d < bd) { bd = d; tgt = e; } }
    const boite = chambouleAim(bd); if (boite) { tgt = boite; bd = boite.w; }   // le chamboule-tout : les boîtes à portée d'abord
    if (tgt) {
      p.fireCd = 1 / (S.rate * cocRate());   // « tu écriras deux fois plus vite »
      const lead = Math.sqrt(bd) / S.pspeed;
      const a = Math.atan2(tgt.y + tgt.vy * lead * 0.5 - p.y, tgt.x + tgt.vx * lead * 0.5 - p.x);
      p.look = a;
      const n = 1 + S.extra;
      for (let i = 0; i < n; i++) {
        const aa = a + (i - (n - 1) / 2) * 0.17;
        G.shots.push({ x: p.x + Math.cos(aa) * 12, y: p.y + Math.sin(aa) * 12, vx: Math.cos(aa) * S.pspeed, vy: Math.sin(aa) * S.pspeed, r: 5.5, life: 1.25, pierce: S.pierce, bounce: S.bounce, hit: new Set(), px: p.x, py: p.y });
      }
      AU.play('shoot');
    } else p.fireCd = 0.1;
  }
}
// Fin de pâté : les mots composés PLUME AU VENT et ENCRE SYMPATHIQUE y réagissent
function endDash(p) {
  if (lvl('PLUME_AU_VENT')) {
    const R = 175;
    G.rings.push({ x: p.x, y: p.y, t: 0, dur: 0.45, r: R, color: C.ink });
    query(p.x, p.y, R + 60, tmpA);
    for (const e of tmpA) {
      const dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy) || 1;
      if (e.dead || d > R + e.r) continue;
      hurtEnemy(e, 5 * G.S.dmg, 'gust');
      if (!e.isBoss) { e.vx += dx / d * 620; e.vy += dy / d * 620; }
    }
    for (const b of G.ebul) if ((b.x - p.x) ** 2 + (b.y - p.y) ** 2 < R * R) b.life = 0;
    for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; G.parts.push({ x: p.x + Math.cos(a) * 20, y: p.y + Math.sin(a) * 20, vx: Math.cos(a) * 520, vy: Math.sin(a) * 520, life: 0.4, max: 0.4, size: 2.5, color: C.inkLight, drag: 5 }); }
    AU.play('gust'); G.cam.shake = Math.max(G.cam.shake, 6);
  }
  if (lvl('ENCRE_SYMPATHIQUE')) {
    p.hidden = 2; p.gx = p.x; p.gy = p.y; AU.play('vanish');
    addText(p.x, p.y - 28, 'invisible', C.inkLight, 22);
  }
}
function hurtPlayer(n, fromX, fromY) {
  const p = G.p; if (p.inv > 0 || G.state !== 'play') return;
  p.hp -= n; p.inv = 1.1; G.cam.shake = 12; AU.play('hurt'); G.hurtPage = (G.hurtPage || 0) + 1;
  if (G.ctrl) ctrlHurt();
  splat(p.x, p.y, 20, C.ink, 0.2, 10);
  const dx = p.x - fromX, dy = p.y - fromY, d = Math.hypot(dx, dy) || 1; p.vx += dx / d * 380; p.vy += dy / d * 380;
  for (const e of G.enemies) { const ex = e.x - p.x, ey = e.y - p.y, ed = Math.hypot(ex, ey); if (ed < 120 && !e.isBoss) { e.vx += ex / ed * 260; e.vy += ey / ed * 260; } }
  if (p.hp <= 0) endRun(false);
}

/* ===================== Simulation ===================== */
let grid = new Map();
const CELL = 64;
function buildGrid() {
  grid = new Map();
  for (const e of G.enemies) { const k = ((e.x / CELL) | 0) + ((e.y / CELL) | 0) * 1000; let a = grid.get(k); if (!a) grid.set(k, a = []); a.push(e); }
}
function query(x, y, r, out) {
  out.length = 0; const x0 = ((x - r) / CELL) | 0, x1 = ((x + r) / CELL) | 0, y0 = ((y - r) / CELL) | 0, y1 = ((y + r) / CELL) | 0;
  for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) { const a = grid.get(cx + cy * 1000); if (a) for (const e of a) out.push(e); }
  return out;
}
const tmpA = [], tmpB = [];

function stepPlay(dt) {
  if (Math.floor(G.t + dt) > Math.floor(G.t)) dryStains(0.018);   // une fois par seconde
  G.t += dt;
  const p = G.p, S = G.S;
  stepPlayer(dt);
  stepVoisin(dt);   // le voisin de table
  director(dt);
  buildGrid();
  G.pullX = 0; G.pullY = 0;
  // ---- ennemis
  for (const e of G.enemies) {
    if (e.dead) continue;
    e.flash = Math.max(0, e.flash - dt); e.orbCd -= dt; e.punchCd -= dt;
    if (e.burn > 0) { e.burn -= dt; hurtEnemy(e, e.burnDps * dt, 'burn'); if (rand() < dt * 12) G.parts.push({ x: e.x + rnd(-e.r, e.r) * 0.6, y: e.y + rnd(-e.r, e.r) * 0.6, vx: 0, vy: rnd(-60, -20), life: 0.4, max: 0.4, size: rnd(2, 4), color: C.fire, drag: 1 }); if (e.dead) continue; }
    if (e.fall > 0) { stepFall(e, dt); continue; }   // elle tombe dans un trou de la perforatrice
    if (e.pin > 0) {   // agrafée à la page : elle ne bouge plus, mais elle mord encore
      e.pin -= dt; e.vx = 0; e.vy = 0;
      if (!e.ghost && !(chzSafe(e) || chpSafe(e) || frtSafe(e) || chfSafe(e)) && (p.x - e.x) ** 2 + (p.y - e.y) ** 2 < (e.r + p.r - 3) ** 2) hurtPlayer(e.dmg, e.x, e.y);
      continue;
    }
    if (G.freeze && !e.isBoss) {   // « soleil ! » : toute la cour se fige (elle mord encore si on la touche)
      e.vx = 0; e.vy = 0;
      if (!e.ghost && (p.x - e.x) ** 2 + (p.y - e.y) ** 2 < (e.r + p.r - 3) ** 2) hurtPlayer(e.dmg, e.x, e.y);
      continue;
    }
    let slow = 1;
    for (const pd of G.puddles) if ((e.x - pd.x) ** 2 + (e.y - pd.y) ** 2 < (pd.r + e.r * 0.5) ** 2) { slow = 0.55; break; }
    if (G.rg) slow *= bibSlow(e);   // l'heure du conte : endormie, elle traîne
    if (G.scotchs && G.scotchs.length) slow *= scotchSlowE(e);   // collée au ruban de scotch
    if (e.laine) slow *= laineSlow(e);   // emmitouflée dans la laine des moutons
    if (G.confiture) slow *= confSlow(e);   // collée dans la confiture du verger
    // invisible (encre sympathique) : les ratures foncent vers l'endroit où tu as disparu, puis tournent en rond
    // au carnet, une rature sur quatre fonce sur le mot à signer plutôt que sur toi
    const hid = p.hidden > 0, lure = G.mot ? motLure(e) : G.jard ? jardLure(e) : null;
    const aimX = lure ? lure.x : hid ? p.gx + Math.cos(G.t * 1.3 + e.id) * 90 : p.x, aimY = lure ? lure.y : hid ? p.gy + Math.sin(G.t * 1.1 + e.id) * 90 : p.y;
    const dx = aimX - e.x, dy = aimY - e.y, d = Math.hypot(dx, dy) || 1;
    let tx = dx / d * e.speed * slow, ty = dy / d * e.speed * slow, agil = e.agil;
    if (e.type === 'gribouillis' || e.type === 'gouttelette') { const w = Math.sin(G.t * 3 + e.id) * 0.5; tx += -dy / d * e.speed * w; ty += dx / d * e.speed * w; }
    if (e.type === 'biffure') {
      e.pt -= dt;
      if (e.phase === 'walk' && e.pt <= 0 && d < 520 && !hid) { e.phase = 'aim'; e.pt = 0.6; e.cx = dx / d; e.cy = dy / d; }
      else if (e.phase === 'aim') { tx = 0; ty = 0; e.cx = lerp(e.cx, dx / d, dt * 3); e.cy = lerp(e.cy, dy / d, dt * 3); if (e.pt <= 0) { e.phase = 'charge'; e.pt = 0.5; const n = Math.hypot(e.cx, e.cy) || 1; e.cx /= n; e.cy /= n; } }
      else if (e.phase === 'charge') { tx = e.cx * 430; ty = e.cy * 430; agil = 20; if (e.pt <= 0) { e.phase = 'walk'; e.pt = rnd(2, 3.4); } }
      else if (e.phase === 'walk' && e.pt <= 0) e.pt = 0.5;
      e.rot = Math.atan2(e.phase === 'walk' ? ty : e.cy, e.phase === 'walk' ? tx : e.cx);
    } else if (e.type === 'gomme') {
      if (rand() < dt * 20) eraseStain(e.x, e.y, 30);
      e.rot = Math.atan2(ty, tx) * 0.15 + Math.sin(G.t * 4 + e.id) * 0.12;
    } else if (e.type === 'regle') {
      stepRegle(e, dt, dx, dy, d, slow); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (e.type === 'pieuvre') {
      stepPieuvre(e, dt, dx, dy, d, slow); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (e.type === 'paraphe') {
      stepParaphe(e, dt, dx, dy, d, slow); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (e.type === 'cartable') {
      stepCartable(e, dt, dx, dy, d, slow); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (e.type === 'stylo') {
      stepStylo(e, dt, dx, dy, d, slow); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (e.type === 'soleil') {
      stepSoleil(e, dt, dx, dy, d, slow); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (e.type === 'boulier') {
      stepBoulier(e, dt, dx, dy, d, slow); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (e.type === 'sifflet') {
      stepSifflet(e, dt, dx, dy, d, slow); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (e.type === 'alexandrin') {
      stepAlexandrin(e, dt, dx, dy, d, slow); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (e.type === 'horloge') {
      stepHorloge(e, dt, dx, dy, d, slow); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (e.type === 'grandbulletin') {
      stepGrandBulletin(e, dt, dx, dy, d, slow); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (e.type === 'moufle') {
      stepMoufle(e, dt, dx, dy, d, slow); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (e.type === 'surfaceuse') {
      stepSurfaceuse(e, dt, dx, dy, d, slow); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (PAT_TYPES.has(e.type)) {
      stepPatEnemy(e, dt, dx, dy, d, slow, hid); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (e.type === 'dragon') {
      stepDragon(e, dt, dx, dy, d, slow); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (SC_TYPES.has(e.type)) {
      stepScEnemy(e, dt, dx, dy, d, slow, hid); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (e.type === 'requin') {
      stepRequin(e, dt, dx, dy, d, slow); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (PISC_TYPES.has(e.type)) {
      stepPiscEnemy(e, dt, dx, dy, d, slow, hid); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (e.type === 'rouleau') {
      stepRouleau(e, dt, dx, dy, d, slow); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (CUIS_TYPES.has(e.type)) {
      stepCuisEnemy(e, dt, dx, dy, d, slow, hid); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (e.type === 'pressoir') {
      stepPressoir(e, dt, dx, dy, d, slow); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (VERG_TYPES.has(e.type)) {
      stepVergEnemy(e, dt, dx, dy, d, slow, hid); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (e.type === 'potiron') {
      stepPotiron(e, dt, dx, dy, d, slow); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (POT_TYPES.has(e.type)) {
      stepPotEnemy(e, dt, dx, dy, d, slow, hid); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (e.type === 'girouette') {
      stepGirouette(e, dt, dx, dy, d, slow); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (FERME_TYPES.has(e.type)) {
      stepFermeEnemy(e, dt, dx, dy, d, slow, hid); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (e.type === 'marmite') {
      stepMarmite(e, dt, dx, dy, d, slow); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (CANT_TYPES.has(e.type)) {
      stepCantEnemy(e, dt, dx, dy, d, slow, hid); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (e.type === 'classeur') {
      stepClasseur(e, dt, dx, dy, d, slow); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (SEC_TYPES.has(e.type)) {
      stepSecEnemy(e, dt, dx, dy, d, slow, hid); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (e.type === 'dico') {
      stepDico(e, dt, dx, dy, d, slow); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (BIB_TYPES.has(e.type)) {
      stepBibEnemy(e, dt, dx, dy, d, slow, hid); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (e.type === 'loupe') {
      stepLoupe(e, dt, dx, dy, d, slow); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (e.type === 'tableau') {
      stepTableau(e, dt, dx, dy, d, slow); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (e.type === 'ourse') {
      stepOurse(e, dt, dx, dy, d, slow); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (e.type === 'manege') {
      stepManege(e, dt, dx, dy, d, slow); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (e.type === 'grandtampon') {
      stepGrandTampon(e, dt, dx, dy, d, slow); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (e.isBoss) {
      if (e.type === 'boss') stepBoss(e, dt, dx, dy, d); else stepFausse(e, dt, dx, dy, d);
      tx = e.phase === 'charge' ? e.cx * 520 : (e.phase === 'aim' ? 0 : dx / d * e.speed * slow);
      ty = e.phase === 'charge' ? e.cy * 520 : (e.phase === 'aim' ? 0 : dy / d * e.speed * slow);
      if (e.phase === 'charge') agil = 18;
      e.rot += dt * (e.hp < e.maxHp / 2 ? 1.6 : 0.8);
    } else if (e.type === 'croche' || e.type === 'soupir' || e.type === 'metronome') {
      stepPortee(e, dt, dx, dy, d, slow, hid); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (MILLI_TYPES.has(e.type)) {
      stepMilli(e, dt, dx, dy, d, slow, hid); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (CARTE_TYPES.has(e.type)) {
      stepCarte(e, dt, dx, dy, d, slow, hid); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (CALLI_TYPES.has(e.type)) {
      stepCalli(e, dt, dx, dy, d, slow, hid); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (GARDE_TYPES.has(e.type)) {
      stepGarde(e, dt, dx, dy, d, slow, hid); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (BROU_TYPES.has(e.type)) {
      stepBrouillon(e, dt, dx, dy, d, slow, hid); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (VAC_TYPES.has(e.type)) {
      stepVacances(e, dt, dx, dy, d, slow, hid); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (TABLES_TYPES.has(e.type)) {
      stepTables(e, dt, dx, dy, d, slow, hid); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (RECRE_TYPES.has(e.type)) {
      stepRecre(e, dt, dx, dy, d, slow, hid); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (POESIE_TYPES.has(e.type)) {
      stepPoesie(e, dt, dx, dy, d, slow, hid); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (TEXTES_TYPES.has(e.type)) {
      stepTextes(e, dt, dx, dy, d, slow, hid); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (BULLETIN_TYPES.has(e.type)) {
      stepBulletinEnemy(e, dt, dx, dy, d, slow, hid); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (NEIGE_TYPES.has(e.type)) {
      stepNeigeEnemy(e, dt, dx, dy, d, slow, hid); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (SCI_TYPES.has(e.type)) {
      stepSciEnemy(e, dt, dx, dy, d, slow, hid); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (DERNIER_TYPES.has(e.type)) {
      stepDernierEnemy(e, dt, dx, dy, d, slow, hid); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (CAMP_TYPES.has(e.type)) {
      stepCampEnemy(e, dt, dx, dy, d, slow, hid); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (KERMESSE_TYPES.has(e.type)) {
      stepKermesseEnemy(e, dt, dx, dy, d, slow, hid); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (CARNET_TYPES.has(e.type)) {
      stepCarnet(e, dt, dx, dy, d, slow, hid); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (e.type === 'photocopieuse') {
      stepPhotocopieuse(e, dt, dx, dy, d, slow, hid); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (e.type === 'agrafeuse') {
      stepAgrafeuse(e, dt, dx, dy, d, slow, hid); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (e.type === 'perforatrice') {
      stepPerforatrice(e, dt, dx, dy, d, slow, hid); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (e.type === 'taillelec') {
      stepTaillelec(e, dt, dx, dy, d, slow, hid); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (e.type === 'dateur') {
      stepDateurEnemy(e, dt, dx, dy, d, slow, hid); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else if (e.type === 'calculette') {
      stepCaletEnemy(e, dt, dx, dy, d, slow, hid); tx = MV.x; ty = MV.y; agil = MV.agil;
    } else e.rot += e.spin * dt;
    if (G.glaces) agil *= neigeEnemyGrip(e);   // les ratures glissent aussi sur le verglas
    const k = 1 - Math.exp(-dt * agil);
    e.vx = lerp(e.vx, tx, k); e.vy = lerp(e.vy, ty, k);
    // séparation
    query(e.x, e.y, e.r + 30, tmpA);
    for (const o of tmpA) {
      if (o === e || o.dead) continue;
      const ox = e.x - o.x, oy = e.y - o.y, od = ox * ox + oy * oy, rr = e.r + o.r;
      if (od < rr * rr && od > 0.01) { const dd = Math.sqrt(od), push = (rr - dd) / rr * (o.isBoss ? 600 : 160); e.vx += ox / dd * push * dt * 10; e.vy += oy / dd * push * dt * 10; }
    }
    e.x = clamp(e.x + e.vx * dt, -40, WORLD.w + 40); e.y = clamp(e.y + e.vy * dt, -40, WORLD.h + 40);
    // contact avec le joueur
    if (!e.ghost && (p.x - e.x) ** 2 + (p.y - e.y) ** 2 < (e.r + p.r - 3) ** 2) hurtPlayer(e.dmg, e.x, e.y);
  }
  applyPull(dt);   // tourbillons et Pieuvre-Buvard
  stepDevoir(dt);   // courant d'air, page propre
  // ---- gouttes du joueur
  for (const s of G.shots) {
    s.px = s.x; s.py = s.y; s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
    if (s.x < -50 || s.y < -50 || s.x > WORLD.w + 50 || s.y > WORLD.h + 50) s.life = 0;
    if (s.life <= 0) continue;
    query(s.x, s.y, s.r + 80, tmpA);
    for (const e of tmpA) {
      if (e.dead || e.ghost || (chzSafe(e) || chpSafe(e) || frtSafe(e) || chfSafe(e)) || s.hit.has(e.id)) continue;   // les danseuses des chaises musicales et les souris du chat perché : la plume passe au travers
      const rr = e.r + s.r; if ((e.x - s.x) ** 2 + (e.y - s.y) ** 2 > rr * rr) continue;
      const sp = Math.hypot(s.vx, s.vy) || 1;
      hurtEnemy(e, S.dmg * (s.k || 1), 'shot', s.vx / sp, s.vy / sp); s.hit.add(e.id);
      if (s.voisin && e.dead) G.voisinKills++;
      if (s.copain && e.dead) G.faraKills = (G.faraKills || 0) + 1;
      G.parts.push({ x: s.x, y: s.y, vx: rnd(-80, 80), vy: rnd(-80, 80), life: 0.3, max: 0.3, size: rnd(1.5, 3), color: C.ink, drag: 5 });
      if (s.bounce > 0) {
        s.bounce--; let nt = null, nd = 340 * 340;
        query(s.x, s.y, 340, tmpB);
        for (const o of tmpB) { if (o.dead || s.hit.has(o.id)) continue; const od = (o.x - s.x) ** 2 + (o.y - s.y) ** 2; if (od < nd) { nd = od; nt = o; } }
        if (nt) { const a = Math.atan2(nt.y - s.y, nt.x - s.x); s.vx = Math.cos(a) * sp; s.vy = Math.sin(a) * sp; s.life = Math.max(s.life, 0.7); continue; }
      }
      if (s.pierce > 0) { s.pierce--; continue; }
      s.life = 0; break;
    }
  }
  G.shots = G.shots.filter(s => s.life > 0);
  // ---- projectiles ennemis (traits de stylo rouge)
  for (const b of G.ebul) {
    if (G.freeze) break;   // « soleil ! » : les projectiles aussi s'arrêtent en l'air
    if (b.wait > 0) { b.wait -= dt; continue; }   // annoncée, pas encore partie
    b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
    if ((b.x - p.x) ** 2 + (b.y - p.y) ** 2 < (p.r + (b.postit ? 12 : b.bulle ? b.sz * 0.7 : b.pois ? 2 : b.palet ? 10 : b.givre ? b.sz * 0.6 : 5)) ** 2) { if (b.postit) postitColle(b); else { if (b.agrafe) agrafeHit(); hurtPlayer(1, b.x, b.y); } b.life = 0; }
  }
  G.ebul = G.ebul.filter(b => b.life > 0);
  for (const wv of G.waves) {   // ondes du métronome : on est touché quand le cercle passe sur soi
    wv.t += dt; const rr = wv.r * ease(wv.t / wv.dur);
    if (!wv.hit && wv.t < wv.dur && Math.abs(Math.hypot(p.x - wv.x, p.y - wv.y) - rr) < p.r + 9) { wv.hit = true; hurtPlayer(1, wv.x, wv.y); }
  }
  G.waves = G.waves.filter(wv => wv.t < wv.dur + 0.25);
  stepLines(dt);   // angles droits des équerres
  stepCarteFx(dt);   // tentacules et pluie de pâtés
  stepCalliFx(dt);   // l'encre fraîche des plumes (et des peignes)
  stepGardeFx(dt);   // les rubans des signets
  stepBrouillonFx(dt);   // café, ruban blanc, fautes, traits barrés, zéro pointé
  stepVacancesFx(dt);   // boules de glace, rayons, marée, coucher de soleil
  stepTablesFx(dt);   // tables de Pythagore et billes du Boulier
  stepRecreFx(dt);   // ondes du sifflet, ballons, « un, deux, trois… soleil ! »
  stepPoesieFx(dt);   // douze pieds, césures, fromages du corbeau
  stepCarnetFx(dt);   // les flaques de colle
  stepAgrafFx(dt);   // les agrafes qui se plantent, et celles qui clouent les ratures
  stepPerfoFx(dt);   // les trous de la perforatrice, et les ratures qui tombent dedans
  stepTailleFx(dt);   // l'aspiration du taille-crayon électrique
  stepDateurFx(dt);   // les empreintes du tampon dateur, et les ratures datées
  stepCaletFx(dt);   // les chiffres de la calculatrice, et son « hELLO »
  stepUnions(dt);   // CALLIGRAPHIE, CITATION, LUNE ROUSSE
  // ---- lunes en orbite
  if (S.moons) {
    G.moonA += dt * 2.7; const R = 74 + 6 * S.moons;
    for (let i = 0; i < S.moons; i++) {
      const a = G.moonA + i / S.moons * TAU, mx = p.x + Math.cos(a) * R, my = p.y + Math.sin(a) * R;
      query(mx, my, 90, tmpA);
      for (const e of tmpA) if (!e.dead && e.orbCd <= 0 && (e.x - mx) ** 2 + (e.y - my) ** 2 < (e.r + 13) ** 2) {
        e.orbCd = 0.33; hurtEnemy(e, (1.6 + 0.5 * S.moons) * S.dmg, 'moon', Math.cos(a), Math.sin(a));
        if (lvl('ECHO_DE_LUNE')) moonEcho(mx, my, e);
        if (lvl('LUNE_ROUSSE')) moonFire(e, mx, my);
      }
    }
  }
  // ---- flaques d'encre (pâtés)
  for (const pd of G.puddles) {
    pd.life -= dt;
    query(pd.x, pd.y, pd.r + 80, tmpA);
    for (const e of tmpA) if (!e.dead && (e.x - pd.x) ** 2 + (e.y - pd.y) ** 2 < (pd.r + e.r * 0.5) ** 2) hurtEnemy(e, 2.4 * S.dmg * dt, 'puddle');
  }
  G.puddles = G.puddles.filter(pd => pd.life > 0);
  // ---- POINT final
  if (S.point) {
    G.pointCd -= dt;
    if (G.pointCd <= 0 && G.enemies.length) {
      G.pointCd = Math.max(3, 8 - (S.point - 1) * 1.1);
      let best = null, bn = -1;
      for (let i = 0; i < 7; i++) { const e = pick(G.enemies); if (e.dead || Math.hypot(e.x - p.x, e.y - p.y) > 560) continue; const n = query(e.x, e.y, 110, tmpA).length; if (n > bn) { bn = n; best = e; } }
      if (best) {
        G.points.push({ x: best.x, y: best.y, t: 0, fall: 0.55, r: 88 + 14 * S.point, dmg: (7 + 4 * S.point) * S.dmg });
        if (lvl('POINT_VIRGULE')) {
          // la virgule tombe juste après, sur l'attroupement suivant
          let b2 = null, bn2 = -1;
          for (let i = 0; i < 7; i++) { const e = pick(G.enemies); if (e.dead || e === best || Math.hypot(e.x - best.x, e.y - best.y) < 140 || Math.hypot(e.x - p.x, e.y - p.y) > 600) continue; const n = query(e.x, e.y, 110, tmpA).length; if (n > bn2) { bn2 = n; b2 = e; } }
          const tx = b2 ? b2.x : best.x + rnd(-120, 120), ty = b2 ? b2.y : best.y + 150;
          G.points.push({ x: tx, y: ty, t: -0.35, fall: 0.55, r: (88 + 14 * S.point) * 0.8, dmg: (7 + 4 * S.point) * S.dmg * 0.8, comma: true });
        }
      }
    }
  }
  for (const pt of G.points) {
    pt.t += dt;
    if (!pt.done && pt.t >= pt.fall) {
      pt.done = true; G.cam.shake = Math.max(G.cam.shake, 10); AU.play('point'); splat(pt.x, pt.y, pt.r * 0.4, C.inkDeep, 0.3, 14);
      query(pt.x, pt.y, pt.r + 80, tmpA);
      for (const e of tmpA) { const d = Math.hypot(e.x - pt.x, e.y - pt.y); if (!e.dead && d < pt.r + e.r) hurtEnemy(e, pt.dmg, 'point', (e.x - pt.x) / (d || 1), (e.y - pt.y) / (d || 1)); }
      for (let i = 0; i < 26; i++) { const a = rnd(TAU), s = rnd(120, 420); G.parts.push({ x: pt.x, y: pt.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rnd(0.3, 0.7), max: 0.7, size: rnd(2, 5), color: C.inkDeep, drag: 4 }); }
      if (lvl('POINT_DE_FEU')) { G.fires.push({ x: pt.x, y: pt.y, r: pt.r * 0.85, life: 3, max: 3, seed: rnd(TAU) }); AU.play('fire'); }
    }
  }
  G.points = G.points.filter(pt => pt.t < pt.fall + 0.6);
  for (const f of G.fires) {
    f.life -= dt;
    query(f.x, f.y, f.r + 80, tmpA);
    for (const e of tmpA) if (!e.dead && (e.x - f.x) ** 2 + (e.y - f.y) ** 2 < (f.r + e.r * 0.5) ** 2) { hurtEnemy(e, 3.2 * S.dmg * dt, 'burn'); if (e.burn < 0.6) { e.burn = 1.2; e.burnDps = Math.max(e.burnDps, 1.5); } }
    if (rand() < dt * 30) { const a = rnd(TAU), rr = Math.sqrt(rand()) * f.r; G.parts.push({ x: f.x + Math.cos(a) * rr, y: f.y + Math.sin(a) * rr, vx: rnd(-10, 10), vy: rnd(-90, -40), life: 0.5, max: 0.5, size: rnd(2.5, 5), color: C.fire, drag: 1 }); }
  }
  G.fires = G.fires.filter(f => f.life > 0);
  for (const r of G.rings) r.t += dt;
  G.rings = G.rings.filter(r => r.t < r.dur);
  stepRefrain(dt);
  stepFigure(dt);
  stepTresor(dt);
  stepEnlu(dt);
  stepSceau(dt);
  stepLignes(dt);
  stepMorpion(dt);
  stepLaby(dt);
  stepCalc(dt);
  stepMarelle(dt);
  stepRimes(dt);
  stepEmploi(dt);   // la cloche, l'emploi du temps et le cahier de textes
  stepMot(dt);   // le mot à faire signer
  stepCtrl(dt);   // le contrôle surprise
  stepChamboule(dt);   // le chamboule-tout, ses boîtes, les moulinets et le pompon du manège
  stepPhoto(dt);   // la photocopieuse égarée, et la copie de la goutte
  stepAgraf(dt);   // l'agrafeuse égarée
  stepPerfo(dt);   // la perforatrice égarée
  stepTaille(dt);   // le taille-crayon électrique égaré
  stepDateur(dt);   // le tampon dateur égaré
  stepCalet(dt);   // la calculatrice égarée
  stepColo(dt);   // le coloriage magique, et les dessins qui ont pris vie
  stepVeillee(dt);   // la nuit de la colo, les lucioles et le bocal
  stepOie(dt);   // le jeu de l'oie, son dé et l'oie qui s'envole
  stepCerf(dt);   // le cerf-volant, sa queue et son looping
  stepScoub(dt);   // le scoubidou, son fil tressé et ses nœuds
  stepCoc(dt);   // la cocotte en papier et ses prédictions
  stepCache(dt);   // le cache-cache des gommettes
  stepBil(dt);   // la partie de billes, son calot et la pluie de billes
  stepJac(dt);   // « Jacques a dit » : le pantin, ses ordres, et les ratures à cloche-pied
  stepTac(dt);   // le tir à la corde : « Oh… hisse ! », et l'équipe des ratures à la renverse
  stepChz(dt);   // les chaises musicales : la musique s'arrête, vite une chaise ! et le disque-frisbee
  stepChp(dt);   // le chat perché : les souris, les perchoirs, et la pelote de laine
  stepFrt(dt);   // le furet : la ronde, l'anneau qui court, et le petit furet qui chatouille
  stepChf(dt);   // pierre, feuille, ciseaux : le terrain, le compte, et le coup gagnant qui s'envole
  stepDernierFx(dt);   // le chewing-gum aux pattes, le courant d'air, la brosse et les cercles de craie
  stepNeigeFx(dt);   // le verglas, la claque de la Moufle et les avalanches
  stepBonhomme(dt);   // la boule qui roule, le bonhomme de neige qui prend vie
  stepSciFx(dt);   // les aigrettes qui ondulent, les rayons de la Loupe
  stepHaricot(dt);   // l'arrosoir, le nuage de pluie et le haricot magique
  stepBibFx(dt);   // les cercles de silence, les pages qui tournoient
  stepRangement(dt);   // les livres à ranger et l'heure du conte
  stepSecFx(dt);   // le scotch, les anneaux du classeur et les post-its sur l'écran
  stepDactylo(dt);   // la machine à écrire et le retour du chariot
  stepCantFx(dt);   // les petits pois, la sauce en cloche, les flaques et les opercules
  stepSelf(dt);   // le self, et le rang deux par deux
  stepFermeFx(dt);   // les œufs qui éclosent et le vent de la girouette
  stepTroupeau(dt);   // les moutons à rentrer
  stepTroupFx(dt);   // l'onde de laine
  stepVergFx(dt);   // noisettes et pommes en cloche, flaques de jus, et la pie qui vole une pomme du panier
  stepCueil(dt);   // la cueillette, les pommes talées et la confiture
  stepPatFx(dt);   // la glace neuve de la Surfaceuse, les palets qui rebondissent
  stepSlalom(dt);   // le slalom, les rayures des patins et le tour d'honneur
  stepSceneFx(dt);   // le BOUM des tambours, les flammes en crépon et le noir du Dragon
  stepSolo(dt);   // le solo dans la lumière, et la pluie de roses
  stepPiscFx(dt);   // les vagues du Requin Gonflable
  stepBrevet(dt);   // le brevet de natation, le sillage de bulles et la grande vague
  stepCuisFx(dt);   // les emporte-pièces en cloche, les nuages de farine et la pâte étalée
  stepRecette(dt);   // la recette de la tarte, et ses parts qui volent
  stepPotFx(dt);   // la bave, les taupinières, les vrilles du Potiron et le corps des chenilles
  stepJardin(dt);   // le carré à semer
  stepJardFx(dt);   // les légumes qui volent du panier
  stepFarandole(dt);   // les copains, leurs dédicaces, la farandole et la ronde
  for (const c of G.coins) c.t += dt;
  G.coins = G.coins.filter(c => c.t < c.dur);
  for (const sg of G.songs) sg.t += dt;
  G.songs = G.songs.filter(sg => sg.t < sg.dur);
  G.enemies = G.enemies.filter(e => !e.dead);
  // ---- lettres
  G.comboT -= dt; if (G.comboT <= 0) G.comboN = 0;
  for (const it of G.items) {
    it.t += dt;
    const dx = p.x - it.x, dy = p.y - it.y, d = Math.hypot(dx, dy) || 1;
    if (d < S.magnet || it.pull) { it.pull = true; const s = 260 + (1 - Math.min(1, d / S.magnet)) * 600 + it.t * 40; it.vx = lerp(it.vx, dx / d * s, Math.min(1, dt * 9)); it.vy = lerp(it.vy, dy / d * s, Math.min(1, dt * 9)); }
    else if (it.t > 6) { const s = Math.min(70, (it.t - 6) * 12); it.vx = lerp(it.vx, dx / d * s, Math.min(1, dt * 3)); it.vy = lerp(it.vy, dy / d * s, Math.min(1, dt * 3)); } // les lettres oubliées veulent être écrites
    else { it.vx *= Math.exp(-dt * 4); it.vy *= Math.exp(-dt * 4); }
    it.x += it.vx * dt; it.y += it.vy * dt;
    if (d < p.r + 10) { it.got = true; collect(it); }
  }
  G.items = G.items.filter(it => !it.got);
  // ---- divers
  stepParticles(dt);
  if (G.victoryAt && G.t >= G.victoryAt) { G.victoryAt = 0; endRun(true); }
  if (G.pendingLv > 0 && G.state === 'play') openLevelUp();
}
// ÉCHO DE LUNE : la lune renvoie une goutte vers la rature voisine la plus proche
function moonEcho(x, y, from) {
  let nt = null, nd = 360 * 360;
  query(x, y, 360, tmpB);
  for (const o of tmpB) { if (o.dead || o === from) continue; const od = (o.x - x) ** 2 + (o.y - y) ** 2; if (od < nd) { nd = od; nt = o; } }
  if (!nt) return;
  const a = Math.atan2(nt.y - y, nt.x - x), sp = G.S.pspeed * 1.1;
  G.shots.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 4.5, life: 0.9, pierce: 0, bounce: 1 + Math.floor(G.S.bounce / 2), hit: new Set([from.id]), px: x, py: y, echo: true });
}
function stepBoss(e, dt, dx, dy, d) {
  if (e.enter > 0) { e.enter = Math.max(0, e.enter - dt * 0.5); }
  const enraged = e.hp < e.maxHp / 2;
  e.atk -= dt;
  if (e.phase === 'aim') { e.pt -= dt; e.cx = lerp(e.cx, dx / d, dt * 2); e.cy = lerp(e.cy, dy / d, dt * 2); if (e.pt <= 0) { e.phase = 'charge'; e.pt = 0.7; const n = Math.hypot(e.cx, e.cy) || 1; e.cx /= n; e.cy /= n; } return; }
  if (e.phase === 'charge') { e.pt -= dt; if (e.pt <= 0) { e.phase = 'walk'; } return; }
  if (e.atk <= 0) {
    e.atkN++;
    if (enraged && e.atkN % 3 === 0) { e.phase = 'aim'; e.pt = 0.8; e.cx = dx / d; e.cy = dy / d; e.atk = 1.9; caption('Elle charge !', 1.2, 'pink'); return; }
    if (enraged && e.atkN % 3 === 1) {
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + G.t; spawnEnemy('gribouillis', e.x + Math.cos(a) * 95, e.y + Math.sin(a) * 95); }
      e.atk = 2.1; return;
    }
    const n = enraged ? 16 : 11, off = rnd(TAU);
    for (let i = 0; i < n; i++) { const a = off + i / n * TAU; G.ebul.push({ x: e.x + Math.cos(a) * 60, y: e.y + Math.sin(a) * 60, vx: Math.cos(a) * 205, vy: Math.sin(a) * 205, life: 4, a }); }
    AU.play('bossShot'); e.atk = enraged ? 1.9 : 2.7;
  }
}
function collect(it) {
  G.letters++; G.xp += it.value; G.score += it.value * 3;
  G.comboN++; G.comboT = 1.1;
  const target = G.dicteeWord[G.dicteeProg];
  if (target && it.ch === target) {
    G.dicteeProg++; AU.play('dictee', G.dicteeProg);
    if (G.dicteeProg >= G.dicteeWord.length) {
      G.dictees++; G.score += 150 * G.dicteeWord.length; AU.play('dicteeDone');
      caption('Dictée réussie : ' + G.dicteeWord + ' !', 2.6, 'green');
      G.p.hp = Math.min(G.p.maxHp, G.p.hp + 1); G.xp += 6 + G.dicteeWord.length * 2;
      G.dicteeIdx++; G.dicteeWord = CH().dictees[G.dicteeIdx % CH().dictees.length]; G.dicteeProg = 0;
    }
  } else AU.play('pickup', Math.min(10, G.comboN >> 1));
  while (G.xp >= G.xpNext) { G.xp -= G.xpNext; G.level++; G.xpNext = xpFor(G.level); G.pendingLv++; }
}
function stepParticles(dt) {
  for (const q of G.parts) { q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; const k = Math.exp(-dt * (q.drag || 2)); q.vx *= k; q.vy *= k; }
  G.parts = G.parts.filter(q => q.life > 0);
  if (G.parts.length > 900) G.parts.splice(0, G.parts.length - 900);
  for (const t of G.texts) t.t += dt;
  G.texts = G.texts.filter(t => t.t < t.dur);
}

/* ===================== Niveaux ===================== */
function composeReady(k) { return isCompose(k) && !lvl(k) && MOTS[k].from.every(f => lvl(f) >= 2); }
function openLevelUp() {
  const avail = Object.keys(MOTS).filter(k => !isCompose(k) && lvl(k) < MOTS[k].max && !(k === 'SOUFFLE' && G.p.hp === G.p.maxHp && rand() < 0.5));
  const ready = Object.keys(MOTS).filter(composeReady);
  if (!avail.length && !ready.length) { G.pendingLv = 0; G.p.hp = G.p.maxHp; return; }
  const ch = [];
  // un mot composé disponible est toujours proposé (un seul à la fois), à une place au hasard
  const comp = ready.length ? pick(ready) : null;
  while (ch.length < (comp ? 2 : 3) && avail.length) { const i = Math.floor(rand() * avail.length); ch.push(avail.splice(i, 1)[0]); }
  if (comp) ch.splice(Math.floor(rand() * (ch.length + 1)), 0, comp);
  G.choices = ch; G.sel = 0; G.state = 'levelup'; G.stateT = 0; G.botPickT = 1.25; AU.play('level');
  for (let i = 0; i < 24; i++) { const a = rnd(TAU), s = rnd(100, 300); G.parts.push({ x: G.p.x, y: G.p.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.6, max: 0.6, size: rnd(2, 4), color: '#e8c22a', drag: 3 }); }
  setUI();
}
function chooseMot(i) {
  const k = G.choices[i]; if (!k) return;
  G.mots[k] = lvl(k) + 1; if (!G.motOrder.includes(k)) G.motOrder.push(k);
  if (k === 'SOUFFLE') { G.p.maxHp++; G.p.hp = G.p.maxHp; }
  computeStats();
  if (isCompose(k)) {
    AU.play('fusion'); G.cam.shake = Math.max(G.cam.shake, 8);
    caption('Mot composé : ' + MOTS[k].from.map(f => MOTS[f].label).join(' + ') + ' = ' + MOTS[k].label, 3.2, 'green');
    noteUnion(k);
    G.rings.push({ x: G.p.x, y: G.p.y, t: 0, dur: 0.7, r: 220, color: C.gold });
    for (let i = 0; i < 40; i++) { const a = rnd(TAU), sp = rnd(140, 420); G.parts.push({ x: G.p.x, y: G.p.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.9, max: 0.9, size: rnd(2, 5), color: i % 2 ? C.gold : C.ink, drag: 3 }); }
  } else AU.play('choose');
  addText(G.p.x, G.p.y - 30, MOTS[k].label + (G.mots[k] > 1 ? ' ' + G.mots[k] : ''), isCompose(k) ? C.gold : C.ink, 30);
  G.pendingLv--; G.state = 'play'; G.stateT = 0; G.p.inv = Math.max(G.p.inv, 0.6);
  if (G.pendingLv > 0) openLevelUp();
  setUI();
}
const BOT_PRIORITY = ['POINT_VIRGULE', 'CITATION', 'ECHO_DE_LUNE', 'LUNE_ROUSSE', 'POINT_DE_FEU', 'CALLIGRAPHIE', 'PLUME_AU_VENT', 'ENCRE_SYMPATHIQUE', 'LUNE', 'GUILLEMETS', 'VIRGULE', 'ENCRE', 'POINT', 'ECHO', 'FEU', 'SOUFFLE', 'ITALIQUE', 'PLUME', 'AIMANT', 'VENT'];

/* ===================== Fins de partie ===================== */
function phrase(win) {
  const weight = k => lvl(k) + (isCompose(k) ? 10 : 0);   // les mots composés ont la vedette
  const ws = G.motOrder.slice().sort((a, b) => weight(b) - weight(a)).map(k => MOTS[k].frag);
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  if (!ws.length) return 'Une page presque blanche.';
  if (ws.length === 1) return win ? cap(ws[0]) + ' tint bon, jusqu’au point final.' : 'Il ne restait que ' + ws[0] + '.';
  if (win && G.chapter === 29) return pick(['Grâce à ' + ws[0] + ', la Surfaceuse rentra au garage, et la glace brilla comme un miroir neuf.', cap(ws[0]) + ' et ' + ws[1] + ' passèrent toutes les portes du slalom, et les juges levèrent leurs cartons : six, zéro !']);
  if (win && G.chapter === 28) return pick(['Grâce à ' + ws[0] + ', le Dragon de carton salua le public, et sous le costume, quatre copains éclatèrent de rire.', cap(ws[0]) + ' et ' + ws[1] + ' dansèrent leur solo dans la lumière, et la salle applaudit jusqu’au dernier rappel.']);
  if (win && G.chapter === 27) return pick(['Grâce à ' + ws[0] + ', le Requin Gonflable se dégonfla tout doucement, et finit en bouée pour les petits.', cap(ws[0]) + ' et ' + ws[1] + ' nagèrent leurs longueurs sans toucher le fond, et toute la classe eut son brevet.']);
  if (win && G.chapter === 26) return pick(['Grâce à ' + ws[0] + ', le Grand Rouleau retourna dans le placard, tout fariné, et toute la classe goûta la tarte.', cap(ws[0]) + ' et ' + ws[1] + ' suivirent la recette à la lettre, et il y eut une part de tarte pour chacun.']);
  if (win && G.chapter === 25) return pick(['Grâce à ' + ws[0] + ', le Grand Pressoir rangea sa vis, et tout le verger goûta le jus de pomme.', cap(ws[0]) + ' et ' + ws[1] + ' rattrapèrent toutes les pommes, et il y eut de la confiture pour tout le monde.']);
  if (win && G.chapter === 24) return pick(['Grâce à ' + ws[0] + ', le Grand Potiron s’arrêta enfin de rouler, et retourna faire la sieste au fond du jardin.', cap(ws[0]) + ' et ' + ws[1] + ' gardèrent les semis des escargots, et la récolte remplit tous les paniers.']);
  if (win && G.chapter === 23) return pick(['Grâce à ' + ws[0] + ', la Grande Girouette retrouva le toit de la grange, et le vent tourna enfin du bon côté.', cap(ws[0]) + ' et ' + ws[1] + ' rentrèrent tous les moutons, et le car repartit à l’heure.']);
  if (win && G.chapter === 22) return pick(['Grâce à ' + ws[0] + ', la Grande Marmite servit enfin une soupe que tout le monde aima.', cap(ws[0]) + ' et ' + ws[1] + ' se mirent en rang deux par deux, et la cantine fut bien sage.']);
  if (win && G.chapter === 21) return pick(['Grâce à ' + ws[0] + ', le Grand Classeur rangea enfin chaque machine dans le bon tiroir.', cap(ws[0]) + ' et ' + ws[1] + ' tapèrent un mot à la machine, et le retour du chariot fit le ménage.']);
  if (win && G.chapter === 20) return pick(['Grâce à ' + ws[0] + ', le Grand Dictionnaire apprit un mot nouveau, et le rangea à la bonne lettre.', cap(ws[0]) + ' et ' + ws[1] + ' rangèrent tous les livres, et le Dictionnaire s’endormit avant la fin de l’histoire.']);
  if (win && G.chapter === 19) return pick(['Grâce à ' + ws[0] + ', la Grande Loupe vit enfin la page en entier, et la trouva très belle.', cap(ws[0]) + ' et ' + ws[1] + ' firent pousser un haricot jusqu’au plafond de la classe.']);
  if (win && G.chapter === 18) return pick(['Grâce à ' + ws[0] + ', la Grande Moufle retrouva sa jumelle et rentra au chalet.', cap(ws[0]) + ' et ' + ws[1] + ' firent un bonhomme de neige aussi grand que le chalet.']);
  if (win && G.chapter === 17) return pick(['Grâce à ' + ws[0] + ', le Grand Tableau écrivit enfin : « Bonnes vacances ! »', cap(ws[0]) + ' et ' + ws[1] + ' firent la ronde dans la cour vide, jusqu’à la dernière cloche.']);
  if (win && G.chapter === 16) return pick(['Grâce à ' + ws[0] + ', la Grande Ourse remonta se coucher dans le ciel.', cap(ws[0]) + ' et ' + ws[1] + ' veillèrent jusqu’au matin, un bocal de lucioles entre eux.']);
  if (win && G.chapter === 15) return pick(['Grâce à ' + ws[0] + ', le Grand Manège fit enfin son dernier tour.', cap(ws[0]) + ' et ' + ws[1] + ' gagnèrent tous les lots de la kermesse.']);
  if (win && G.chapter === 14) return pick(['Grâce à ' + ws[0] + ', le Grand Bulletin écrivit enfin : « Félicitations ».', cap(ws[0]) + ' et ' + ws[1] + ' passèrent ensemble dans la classe supérieure.']);
  if (win && G.chapter === 13) return pick(['Grâce à ' + ws[0] + ', le Grand Tampon posa enfin son « VU ».', cap(ws[0]) + ' et ' + ws[1] + ' rapportèrent le carnet, lu et signé.']);
  if (win && G.chapter === 12) return pick(['Grâce à ' + ws[0] + ', la Grande Horloge sonna enfin la sortie.', cap(ws[0]) + ' et ' + ws[1] + ' firent tous leurs devoirs, et même en avance.']);
  if (win && G.chapter === 11) return pick(['Grâce à ' + ws[0] + ', le Grand Alexandrin perdit enfin un pied.', cap(ws[0]) + ' et ' + ws[1] + ' rimaient si bien qu’on les apprit par cœur.']);
  if (win && G.chapter === 10) return pick(['Grâce à ' + ws[0] + ', le Grand Sifflet siffla la fin de la récré.', cap(ws[0]) + ' et ' + ws[1] + ' sautèrent jusqu’au Ciel sans toucher le caillou.']);
  if (win && G.chapter === 9) return pick(['Grâce à ' + ws[0] + ', le Boulier perdit enfin le compte.', cap(ws[0]) + ' et ' + ws[1] + ' savaient leurs tables sur le bout des doigts.']);
  if (win && G.chapter === 8) return pick(['Grâce à ' + ws[0] + ', le Grand Soleil alla enfin se coucher.', cap(ws[0]) + ' et ' + ws[1] + ' trouvèrent la sortie, juste avant la rentrée.']);
  if (win && G.chapter === 7) return pick(['Grâce à ' + ws[0] + ', le Stylo Rouge remit son capuchon.', cap(ws[0]) + ' et ' + ws[1] + ' gagnèrent la partie de morpion, et le brouillon avec.']);
  if (win && G.chapter === 6) return pick(['Grâce à ' + ws[0] + ', le Cartable rendit toutes ses affaires.', cap(ws[0]) + ' et ' + ws[1] + ' scellèrent la dernière page du cahier.']);
  if (win && G.chapter === 5) return pick(['Grâce à ' + ws[0] + ', le Grand Paraphe posa enfin sa plume.', cap(ws[0]) + ' et ' + ws[1] + ' signèrent la page, en pleins et en déliés.']);
  if (win && G.chapter === 4) return pick(['Grâce à ' + ws[0] + ', la Pieuvre-Buvard rendit toute son encre.', cap(ws[0]) + ' et ' + ws[1] + ' trouvèrent le trésor, juste sous le X.']);
  if (win && G.chapter === 3) return pick(['Grâce à ' + ws[0] + ', la Règle de fer plia enfin.', cap(ws[0]) + ' et ' + ws[1] + ' tracèrent le dernier trait, bien droit.']);
  if (win && G.chapter === 2) return pick(['Grâce à ' + ws[0] + ', la Fausse Note retrouva le ton.', cap(ws[0]) + ' et ' + ws[1] + ' jouèrent juste jusqu’à la dernière mesure.']);
  if (win) return pick([cap(ws[0]) + ' et ' + ws[1] + ' tinrent la page jusqu’au bout.', 'Grâce à ' + ws[0] + ', ' + ws[1] + ' eut le dernier mot.']);
  return pick(['Ici, ' + ws[0] + ' croisa ' + ws[1] + ', puis tout fut raturé.', cap(ws[0]) + ' et ' + ws[1] + ' ont presque suffi.', 'On devinait encore ' + ws[0] + ' sous la gomme.']);
}
function endRun(win) {
  G.state = win ? 'victory' : 'gameover'; G.stateT = 0;
  G.score += Math.floor(G.t) * 5;
  G.endPhrase = phrase(win);
  saveBestiaire();
  if (G.devoir) gradeDevoir(win);
  else if (!G.demo && G.score > G.best) { G.best = G.score; G.newBest = true; try { localStorage.setItem('inacheve.best', String(G.best)); } catch (e) { /* rien */ } }
  if (!win) { AU.play('lose'); splat(G.p.x, G.p.y, 50, C.ink, 0.35, 20); }
  setUI();
}
