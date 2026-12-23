// Le bestiaire : une page du cahier qui se remplit d'un croquis à chaque nouvelle rature biffée.
// Une page par chapitre ; les croquis sont les vraies ratures, dessinées en direct et immobiles sous leur bout de scotch.
'use strict';

// [type, nom, note au crayon]
const BESTIAIRE = [null,
  [
    ['gribouillis', 'le gribouillis', 'Né d’un stylo qui s’ennuie. Fonce droit sur toi, sans réfléchir.'],
    ['gouttelette', 'la gouttelette', 'Tombe des taches qu’on biffe. Toute petite, mais très pressée.'],
    ['biffure', 'la biffure', 'Vise, puis barre tout sur son passage. Méfie-toi du trait rouge.'],
    ['tache', 'la tache', 'Lente et têtue. Biffée, elle se divise en gouttelettes.'],
    ['gomme', 'la gomme', 'Efface l’encre de la page et mord fort : deux cœurs d’un coup.'],
    ['boss', 'la Grande Rature', 'Un seul œil, et des traits rouges plein les poches.']
  ],
  [
    ['croche', 'la croche', 'Sautille en rythme. Compte les temps pour l’esquiver.'],
    ['soupir', 'le soupir', 'Disparaît, puis se pose près de toi : guette le cercle en pointillés.'],
    ['metronome', 'le métronome', 'Tic, tic, tic… au quatrième tic, son onde part.'],
    ['fausse', 'la Fausse Note', 'Jamais dans le ton. Dans ses portées, cherche la respiration.']
  ],
  [
    ['segment', 'le segment', 'Fait des moulinets. Deux bouts, aucune idée derrière.'],
    ['equerre', 'l’équerre', 'Trace un angle droit qui passe par toi. Sors de la ligne !'],
    ['compas', 'le compas', 'La pointe ne pique pas. C’est la mine qu’il faut éviter.'],
    ['rapporteur', 'le rapporteur', 'Mesure ses angles, puis tire en éventail, deux fois.'],
    ['regle', 'la Règle de fer', 'Toujours droite, jamais tendre. Quand elle se lève, file.']
  ],
  [
    ['mouette', 'la mouette', 'Tourne autour de toi, s’arrête une seconde… et pique.'],
    ['crabe', 'le crabe', 'Marche de travers, mais il finit toujours par arriver.'],
    ['tourbillon', 'le tourbillon', 'T’attire vers son centre. Un pâté d’encre t’en sort.'],
    ['bouteille', 'la bouteille à la mer', 'Le message dit « à l’aide ». Les bouchons disent « aïe ».'],
    ['pieuvre', 'la Pieuvre-Buvard', 'Boit ton encre, puis te la recrache. Très mal élevée.']
  ],
  [
    ['delie', 'le délié', 'Fin comme un cheveu, il zigzague. Un seul trait, et il s’efface.'],
    ['plumeoie', 'la plume d’oie', 'Vise, prend son élan… et crache trois gouttes d’encre.'],
    ['arabesque', 'l’arabesque', 'Fait des boucles autour de toi. Son encre fraîche brûle encore.'],
    ['majuscule', 'la majuscule', 'Toujours en tête de phrase. Sa couronne de fleurons s’envole.'],
    ['paraphe', 'le Grand Paraphe', 'Signe la page d’un seul trait. Lis la ligne avant qu’il la trace.']
  ],
  [
    ['marbrure', 'la marbrure', 'Une goutte de couleur qui tourne en rond. Elle finit toujours par arriver.'],
    ['signet', 'le signet', 'Il garde ta page… et la fait claquer. Ne reste pas dans l’axe du ruban.'],
    ['peigne', 'le peigne à marbrer', 'Il file tout droit et laisse quatre sillons d’encre fraîche.'],
    ['tampon', 'le tampon', 'Saute, retombe, et marque « VU » sur tout ce qu’il trouve dessous.'],
    ['cartable', 'le Cartable', 'Lourd de tout le cahier. Quand son ombre te suit, cours !']
  ],
  [
    ['trombone', 'le trombone', 'Avance par bonds, comme un ressort. Tout petit, jamais seul.'],
    ['cafe', 'la tache de café', 'Renverse des flaques qui collent aux pattes. Biffée, elle se renverse encore.'],
    ['taillecrayon', 'le taille-crayon', 'Aspire tes lettres et crache ses copeaux. Biffé, il rend tout.'],
    ['blanco', 'le blanco', 'Roule tout droit en déroulant son ruban. Tant qu’il est humide, il brûle.'],
    ['stylo', 'le Stylo Rouge', 'Corrige tout ce qui bouge. Dans son zéro, cherche l’ouverture.']
  ],
  [
    ['coquillage', 'le coquillage', 'Roule par à-coups, comme poussé par les vagues. Il y en a toujours un de plus.'],
    ['pointille', 'le pointillé', 'Des points à relier qui se sont reliés tout seuls. Seule la tête, le 1, craint tes gouttes.'],
    ['ballon', 'le ballon de plage', 'Vise, puis file en rebondissant sur les bords et les murs des labyrinthes.'],
    ['cornet', 'le cornet de glace', 'Lance sa boule là où tu vas. Vide, il se sauve en attendant qu’elle repousse.'],
    ['soleil', 'le Grand Soleil', 'Rayons, marée, coucher de soleil : il a tout l’été devant lui.']
  ],
  [
    ['chiffre', 'le chiffre', 'Trottine en comptant ses pas. Il y en a de 1 à 9, et ils se ressemblent tous un peu.'],
    ['fois', 'le signe fois', 'Vise en croix, puis en plus, et tire dans ses quatre directions.'],
    ['egal', 'le signe égal', 'Garde ses distances, puis lance ses deux traits côte à côte.'],
    ['retenue', 'la retenue', 'Saute sur une autre rature et s’y ajoute : + 1, elle compte double.'],
    ['boulier', 'le Boulier', 'Perles, tables de Pythagore, billes : il compte tout, sauf sur toi.']
  ],
  [
    ['calot', 'le calot', 'Une grosse bille qui ne sait pas freiner. Elle te dépasse, puis elle revient.'],
    ['toupie', 'la toupie', 'Titube, s’emballe, puis crache ses gouttes en spirale.'],
    ['corde', 'la corde à sauter', 'Quand elle frappe le sol, saute par-dessus d’un pâté. Biffe le nœud du milieu.'],
    ['avion', 'l’avion en papier', 'Plie dans une feuille de cahier. Il vise, puis il pique tout droit.'],
    ['sifflet', 'le Grand Sifflet', 'Un, deux, trois… soleil ! Quand il se retourne, ne bouge plus.']
  ],
  [
    ['ver', 'le ver', 'Un ver de terre en béret, qui avance en accordéon. Un vers, deux vers…'],
    ['rime', 'les rimes jumelles', 'Elles vont par deux, de part et d’autre de toi. Quand elles se répondent, sors d’entre elles.'],
    ['exclam', 'le point d’exclamation', 'Se dresse, vise, puis tombe de tout son long. Couché, il reprend son souffle.'],
    ['corbeau', 'le corbeau', 'Croâ ! Il lâche son fromage. Une fois tombé, ramasse-le : miam.'],
    ['alexandrin', 'le Grand Alexandrin', 'Douze pieds, des rimes croisées, une césure : il a tout du vers parfait.']
  ],
  [
    ['reveil', 'le réveil', 'Trottine, s’arrête, tremble… et sonne. Son onde part de lui : écarte-toi.'],
    ['cocotte', 'la cocotte en papier', 'Une salière pliée en quatre. Elle s’ouvre, compte jusqu’à quatre… et pince.'],
    ['horloge', 'la Grande Horloge', 'Aiguilles, cadran, sonnerie : c’est elle qui décide de l’heure de la récré.']
  ],
  [
    ['colle', 'le bâton de colle', 'Avance en se dandinant. Ses flaques collent aux pattes : contourne-les.'],
    ['enveloppe', 'l’enveloppe', 'Volette à distance, s’ouvre… et t’écrit trois lettres d’un coup.'],
    ['grandtampon', 'le Grand Tampon', 'Saute, retombe, et met des « VU » partout. Son ombre te dit où.']
  ],
  [
    ['zeropointe', 'le zéro pointé', 'Vise en reculant, puis roule tout droit. Le trait rouge dit où : écarte-toi.'],
    ['note20', 'la note sur vingt', 'Biffée, elle se coupe en deux notes sur dix, plus petites et plus vives.'],
    ['grandbulletin', 'le Grand Bulletin', 'S’ouvre en grand, lance ses notes en éventail et des murs de « peut mieux faire ».']
  ],
  [
    ['canard', 'le canard de la pêche', 'Va par quatre, en file indienne. Le chef porte la couronne ; biffe toute la file pour un lot.'],
    ['sac', 'la course en sac', 'S’accroupit, puis bondit vers toi. Le rond de pointillés dit où il retombe.'],
    ['manege', 'le Grand Manège', 'Ses chevaux de bois lancent des lettres en tournant. Attrape le pompon : il a le tournis.']
  ],
  [
    ['moustique', 'le moustique', 'S’arrête, vise… et pique en piqué. Le pointillé rouge dit où. La nuit, il sort en nombre.'],
    ['herisson', 'le hérisson', 'Se roule en boule et lance ses épines tout autour. En boule, il ne craint presque rien.'],
    ['ourse', 'la Grande Ourse', 'Descend du ciel avec la nuit : étoiles filantes, constellation qui se referme et berceuse en « z ».']
  ],
  [
    ['chewing', 'le chewing-gum', 'Souffle une bulle rose qui éclate en morceaux. Il colle aux pattes : un pâté pour s’en défaire.'],
    ['feuille', 'la feuille volante', 'Flotte vers toi… et file tout droit quand souffle le courant d’air. Les traits disent dans quel sens.'],
    ['tableau', 'le Grand Tableau', 'Lance ses craies, fait foncer sa brosse et crisse en cercles de craie. Passe par le trou !']
  ],
  [
    ['flocon', 'le flocon', 'Flotte en zigzag, puis tourne de plus en plus vite… et éclate en six éclats de glace.'],
    ['boule', 'la boule de neige', 'Grossit en roulant : plus lente, plus solide, et elle mord deux fois. Grosse, elle se casse en deux.'],
    ['moufle', 'la Grande Moufle', 'Lance des boules en éventail, retombe à plat sur toi et déclenche des avalanches. Passe par le trou !']
  ],
  [
    ['tetard', 'le têtard', 'Frétille vers toi. Laisse-le grandir seize secondes, et ses pattes poussent : il devient grenouille.'],
    ['grenouille', 'la grenouille', 'Saute là où tu vas, et retombe en éclaboussant. Le rond rouge dit où elle atterrit.'],
    ['pissenlit', 'le pissenlit', 'Gonfle les joues et souffle ses aigrettes en éventail. Biffé, il les lâche toutes d’un coup.'],
    ['loupe', 'la Grande Loupe', 'Concentre le soleil en un point qui brûle, grossit les ratures qu’elle regarde et lance des reflets.']
  ],
  [
    ['marquepage', 'le marque-page', 'Glisse sous la page en faisant une bosse, puis jaillit là où tu étais. Le rond rouge dit où.'],
    ['livre', 'le livre volant', 'Bat des couvertures, s’ouvre en grand… et claque : ses pages s’envolent vers toi.'],
    ['poussiere', 'le mouton de poussière', 'Gonfle, gonfle… atchoum ! Tout ce qui est trop près est soufflé.'],
    ['dico', 'le Grand Dictionnaire', 'Lance ses mots, feuillette ses pages en spirale et dit « CHUT ! » : dans le cercle, ta plume se tait.']
  ],
  [
    ['elastique', 'l’élastique', 'Se tend, se tend… et se tire tout seul en ligne droite. Les pointillés disent par où.'],
    ['scotch', 'le rouleau de scotch', 'Se déroule à toute allure : son ruban colle aux pattes. Attire les ratures dessus, il les colle aussi !'],
    ['postit', 'le bloc de post-it', 'Lance ses petits mots, qui se collent sur ton écran. Un pâté les décolle tous.'],
    ['classeur', 'le Grand Classeur', 'Lance ses intercalaires, referme ses anneaux sur toi et appelle les machines du secrétariat à la rescousse.']
  ],
  [
    ['cosse', 'la cosse de petits pois', 'S’ouvre en grand et crache ses petits pois en éventail. Ils rebondissent sur les bords de la page !'],
    ['puree', 'la purée', 'Se gonfle, puis lance sa sauce en cloche. Sors du rond avant le « plouf » ; la flaque colle aux pattes.'],
    ['yaourt', 'le pot de yaourt', 'Sautille, soulève son opercule… et le lance. Il revient comme un boomerang : attention au retour !'],
    ['marmite', 'la Grande Marmite', 'Lance la soupe en couronne, fait bouillir ses bulles en spirale, et son couvercle revient toujours. « À table ! »']
  ],
  [
    ['poule', 'la poule', 'Picore par à-coups et s’arrête pour pondre. Ramasse ses œufs avant qu’ils n’éclosent !'],
    ['poussin', 'le poussin', 'Sorti de l’œuf, il sautille vers toi en zigzag. Petit, mais il pique.'],
    ['jars', 'le jars', 'Broute tranquillement… puis tend le cou et te court après. Il tourne mal : fais-lui un pas de côté.'],
    ['epouvantail', 'l’épouvantail', 'Lève les bras et tourne sur son bâton en lançant sa paille dans deux directions.'],
    ['girouette', 'la Grande Girouette', 'Le coq de fer du toit. « Cocorico ! », le coup de vent qui pousse, et son grain semé aux quatre vents.']
  ],
  [
    ['escargot', 'l’escargot', 'Glisse lentement en bavant. Sa bave colle aux pattes, et il adore la salade de ton potager.'],
    ['taupe', 'la taupe', 'Creuse sous la page. Quand la terre se fendille sous tes pieds, écarte-toi : elle sort !'],
    ['chenille', 'la chenille', 'Ondule vers tes semis. Tout son corps pique, de la tête jusqu’au bout de la queue.'],
    ['potiron', 'le Grand Potiron', 'Roule tout droit (sors de la ligne !), crache ses pépins en éventail et fait jaillir ses vrilles de terre.']
  ],
  [
    ['guepe', 'la guêpe', 'Bourdonne en zigzag, fait du surplace… et pique tout droit. Elle adore les pommes tombées.'],
    ['ecureuil', 'l’écureuil', 'Garde ses distances en sautillant, et lance ses noisettes en cloche là où tu vas.'],
    ['pie', 'la pie voleuse', 'Chipe les lettres qui brillent, et même une pomme de ton panier. Biffée, elle rend tout.'],
    ['pressoir', 'le Grand Pressoir', 'Serre sa vis (sors du cercle rouge !), lance ses pommes en cloche et arrose tout de jus.']
  ],
  [
    ['fouet', 'le fouet', 'Tourne autour de toi en touillant, puis projette sa pâte en cercle. Passe entre les gouttes !'],
    ['farine', 'le sachet de farine', 'Quand il gonfle, éloigne-toi : pouf ! Son nuage blanc cache tout ce qu’il y a dessous.'],
    ['minuteur', 'le minuteur', 'Compte « 3, 2, 1… » en s’approchant tout doucement, puis sonne : son onde fait mal.'],
    ['rouleau', 'le Grand Rouleau', 'Roule tout droit dans sa bande rouge (sors-en !), lance ses emporte-pièces et souffle sa farine.']
  ],
  [
    ['bouee', 'la bouée canard', 'File tout droit et rebondit sur les bords du bassin. Couic ! À chaque rebond, elle se tourne un peu vers toi.'],
    ['frite', 'la frite en mousse', 'Prend son élan, puis balaie tout le rond rouge devant elle. Recule, ou passe derrière elle !'],
    ['pistolet', 'le pistolet à eau', 'Garde ses distances, vise en pointillés, puis tire un long jet tout droit. Écarte-toi de la ligne.'],
    ['requin', 'le Requin Gonflable', 'Plonge et surgit sous tes pieds (sors du rond rouge !), souffle ses gouttes et soulève des vagues : passe par le trou.']
  ],
  [
    ['marionnette', 'la marionnette', 'Danse au bout de ses fils, puis saute et retombe dans le rond rouge, là où tu étais. Bouge !'],
    ['chapeau', 'le chapeau de magicien', 'Garde ses distances. Abracadabra : il fait sortir trois foulards de soie.'],
    ['foulard', 'le foulard', 'Sort du chapeau du magicien et volette vers toi en zigzag. Un seul pâté suffit.'],
    ['tambour', 'le tambour', 'Lève ses baguettes… BOUM ! Tout le rond rouge tremble : sors-en avant le coup.'],
    ['dragon', 'le Dragon de carton', 'Fonce dans son couloir rouge, crache des flammes en crépon, et éteint la scène : « Noir ! »']
  ],
  [
    ['pingouin', 'le pingouin', 'Un pingouin d’apprentissage. Il se couche sur le ventre… et file tout droit dans son couloir rouge.'],
    ['crosse', 'la crosse de hockey', 'Garde ses distances, vise en pointillés et tire un palet qui rebondit sur la balustrade.'],
    ['patineuse', 'la patineuse', 'Glisse en grands arcs, puis pirouette en lançant des glaçons en spirale.'],
    ['surfaceuse', 'la Surfaceuse', 'Lisse la glace en fonçant dans son couloir, souffle sa neige et klaxonne : passe l’onde d’un pâté !']
  ]
];
// Les rares (itération 18) : les machines égarées, qui n'appartiennent à aucune page
const RARES = [
  ['photocopieuse', 'la photocopieuse', 'Copie tout ce qui passe dans sa lumière. Toi aussi, si tu oses.'],
  ['agrafeuse', 'l’agrafeuse', 'Cloue à la page tout ce qu’elle touche. Ses agrafes perdues clouent aussi les ratures.'],
  ['perforatrice', 'la perforatrice', 'Saute sur toi et troue la page. Les ratures qui marchent sur ses trous tombent à travers.'],
  ['taillelec', 'le taille-crayon électrique', 'Aspire les lettres, les ratures et la goutte. Biffé, son tiroir rend tout.'],
  ['dateur', 'le tampon dateur', 'Retombe de tout son poids : ce qu’il tamponne reste figé à sa date. Les lettres datées comptent double.'],
  ['calculette', 'la calculatrice', 'Ses chiffres géants brûlent la goutte et divisent les ratures par deux. Retournée : hELLO !']
];
const rarePage = () => CHAPTERS.length;
const bestList = n => n === rarePage() ? RARES : BESTIAIRE[n];
const BEST_TYPES = new Set(BESTIAIRE.slice(1).concat([RARES]).flat().map(b => b[0]));
// rayon apparent de chaque croquis, pour qu'il tienne dans sa case
const BEST_VIS = { surfaceuse: 160, pingouin: 40, crosse: 66, patineuse: 36, dragon: 175, marionnette: 70, chapeau: 40, foulard: 22, tambour: 40, requin: 190, bouee: 36, frite: 50, pistolet: 30, rouleau: 175, fouet: 32, farine: 34, minuteur: 30, pressoir: 190, guepe: 28, ecureuil: 36, pie: 36, potiron: 200, escargot: 36, taupe: 40, chenille: 70, girouette: 210, poule: 30, poussin: 18, jars: 34, epouvantail: 46, marmite: 175, cosse: 34, puree: 30, yaourt: 26, classeur: 175, elastique: 26, scotch: 30, postit: 30, dico: 175, marquepage: 30, livre: 30, poussiere: 30, loupe: 175, tetard: 26, grenouille: 30, pissenlit: 34, moufle: 170, flocon: 26, boule: 30, tableau: 165, chewing: 30, feuille: 26, ourse: 175, moustique: 26, herisson: 34, manege: 150, canard: 30, sac: 34, grandbulletin: 125, zeropointe: 32, note20: 32, grandtampon: 125, colle: 34, enveloppe: 30, horloge: 130, reveil: 30, cocotte: 28, alexandrin: 125, ver: 30, rime: 52, exclam: 34, corbeau: 36, sifflet: 120, calot: 22, toupie: 30, corde: 150, avion: 32, photocopieuse: 76, agrafeuse: 66, perforatrice: 64, taillelec: 70, dateur: 72, calculette: 70, boulier: 125, chiffre: 26, fois: 30, egal: 30, retenue: 26, soleil: 135, cornet: 34, ballon: 30, pointille: 70, coquillage: 24, stylo: 150, blanco: 32, taillecrayon: 30, cafe: 30, trombone: 24, cartable: 130, tampon: 38, peigne: 36, signet: 26, marbrure: 22, paraphe: 175, majuscule: 40, plumeoie: 30, arabesque: 36, delie: 30, boss: 92, fausse: 128, regle: 282, pieuvre: 150, metronome: 54, compas: 42, tourbillon: 34, equerre: 32, rapporteur: 32, bouteille: 34, crabe: 34, mouette: 24, tache: 30, gomme: 32 };
const BEST_TOAST = 3.4;

G.bestiary = {};
if (!CAPTURE) {
  try {
    const raw = JSON.parse(localStorage.getItem('inacheve.bestiaire') || '{}');
    if (raw && typeof raw === 'object') for (const k in raw) if (BEST_TYPES.has(k) && Number.isFinite(raw[k]) && raw[k] > 0) G.bestiary[k] = Math.floor(raw[k]);
  } catch (e) { G.bestiary = {}; }
}
G.bestToasts = []; G.bestPage = 1; G.bestFlip = 9; G.bestDir = 1;
function saveBestiaire() {
  if (CAPTURE) return;
  try { localStorage.setItem('inacheve.bestiaire', JSON.stringify(G.bestiary)); } catch (e) { /* rien */ }
}
const bestCount = () => Object.keys(G.bestiary).length;
const bestPageDone = n => bestList(n).every(b => G.bestiary[b[0]]);

// Une rature biffée : on la compte, et la première fois on la croque
function noteBestiaire(type) {
  if (!BEST_TYPES.has(type)) return;
  const first = !G.bestiary[type];
  G.bestiary[type] = (G.bestiary[type] || 0) + 1;
  if (!first) return;
  G.newCroquis = (G.newCroquis || 0) + 1;
  G.bestToasts.push({ type, t: 0 });
  AU.play('croquis');
  const page = RARES.some(b => b[0] === type) ? rarePage() : BESTIAIRE.findIndex(p => p && p.some(b => b[0] === type));
  if (bestPageDone(page)) caption(page === rarePage() ? 'Bestiaire : la page des rares est complète !' : 'Bestiaire : la page du chapitre ' + CHAPTERS[page].num + ' est complète !', 3.2, 'green');
  saveBestiaire();
}
function stepBestToasts(dt) {
  if (!G.bestToasts.length) return;
  G.bestToasts[0].t += dt;
  if (G.bestToasts[0].t >= BEST_TOAST) G.bestToasts.shift();
}

/* ----- ouvrir, feuilleter, refermer ----- */
function openBestiaire(page) {
  if (G.state === 'bestiaire' || G.state === 'levelup' || G.state === 'turn') return;
  if (G.state === 'play') { G.state = 'pause'; }
  G.bestFrom = G.state; G.bestFromT = G.stateT;
  G.state = 'bestiaire'; G.stateT = 0;
  G.bestPage = clamp(page || (G.bestFrom === 'bureau' ? bureauChapter() : G.p ? G.chapter || 1 : 1), 1, imagesPage()); G.bestFlip = 9;
  AU.play('turn');
  setUI();
}
function closeBestiaire() {
  if (G.state !== 'bestiaire') return;
  G.state = G.bestFrom || 'title'; G.stateT = G.bestFromT || 9;
  setUI();
}
function flipBestiaire(d) {
  const n = clamp(G.bestPage + d, 1, imagesPage());   // les deux dernières pages : le carnet des unions, puis les images
  if (n === G.bestPage) return;
  G.bestPage = n; G.bestDir = d; G.bestFlip = 0;
  AU.play('feuille');
}

/* ----- mise en page ----- */
function bestLayout() {
  const s = U, x = SAFE.l + 14 * s, y = SAFE.t + 12 * s, w = W - SAFE.l - SAFE.r - 28 * s, h = H - SAFE.t - SAFE.b - 24 * s;
  const narrow = w < 640, ml = narrow ? 34 * s : 70 * s;
  const uni = G.bestPage === unionPage(), img = G.bestPage === imagesPage(), n = img ? IMAGES.length : uni ? UNIONS.length : bestList(G.bestPage).length, cols = img ? (narrow ? 3 : 6) : narrow ? 2 : uni ? 4 : 3, rows = Math.ceil(n / cols);
  const gx = x + ml + 8 * s, gy = y + (narrow ? 112 : 124) * s, gw = w - ml - 22 * s, gh = h - (narrow ? 112 : 124) * s - 74 * s;
  const cells = [];
  for (let i = 0; i < n; i++) {
    const c = i % cols, r = Math.floor(i / cols), cw = gw / cols, ch = gh / rows;
    // la dernière ligne, si elle est incomplète, est centrée
    const inRow = r === rows - 1 ? n - r * cols : cols, off = (cols - inRow) * cw / 2;
    cells.push({ x: gx + off + c * cw, y: gy + r * ch, w: cw, h: ch });
  }
  const fy = y + h - 40 * s, bR = 26 * s;
  return { x, y, w, h, ml, narrow, cells, prev: { x: x + ml + 46 * s, y: fy, r: bR }, next: { x: x + w - 46 * s, y: fy, r: bR }, close: { x: x + w - 34 * s, y: y + 34 * s, r: bR }, fy };
}
function bestHit(x, y) {
  const L = bestLayout(), at = b => Math.hypot(x - b.x, y - b.y) < b.r * 1.5;
  if (at(L.close)) return 'close';
  if (at(L.prev) || x < W * 0.18) return 'prev';
  if (at(L.next) || x > W * 0.82) return 'next';
  return null;
}

/* ----- dessin ----- */
// une fausse rature, juste assez remplie pour que ses fonctions de dessin la croquent
function bestFake(type, i) {
  const T = ETYPES[type], t = G.time + i * 0.7;
  const e = { type, id: 900 + i, x: 0, y: 0, r: T.r, shape: i % 3, rot: 0, boilOff: i * 0.37, flash: 0, phase: 'walk', cx: 0, cy: 0, hp: 1, maxHp: 1, pt: 1, aimA: 0, hop: 0, ticks: 0, tickT: 0.5, sx: 0, sy: 0, srot: 0 };
  if (type === 'gribouillis' || type === 'gouttelette' || type === 'biffure' || type === 'tache' || type === 'gomme') e.rot = Math.sin(t * 0.8) * 0.35;
  else if (type === 'boss') e.rot = t * 0.3;
  else if (type === 'croche') e.hop = Math.abs(Math.sin(t * 4));
  else if (type === 'metronome') { const b = t * 2; e.ticks = Math.floor(b) % 3; e.tickT = 0.5 * (1 - (b % 1)); }
  else if (type === 'segment') e.rot = t * 1.6;
  else if (type === 'equerre') e.rot = Math.sin(t) * 0.3;
  else if (type === 'regle') e.rot = -0.12;
  else if (type === 'crabe') e.rot = -Math.PI / 2;
  else if (type === 'tourbillon') e.rot = t * 3;
  else if (type === 'bouteille') e.rot = Math.sin(t * 1.2) * 0.25;
  else if (type === 'delie') e.rot = -0.35 + Math.sin(t * 1.4) * 0.2;
  else if (type === 'arabesque') e.rot = t * 3;
  else if (type === 'plumeoie') e.rot = Math.sin(t * 1.3) * 0.25;
  else if (type === 'marbrure') e.rot = t * 2.5;
  else if (type === 'peigne') e.rot = -Math.PI / 2 + Math.sin(t) * 0.2;
  else if (type === 'cartable') e.open = Math.max(0, Math.sin(t * 0.9));
  else if (type === 'trombone') e.rot = Math.sin(t * 2) * 0.35;
  else if (type === 'cafe') e.rot = Math.sin(t * 1.5) * 0.2;
  else if (type === 'taillecrayon') { e.rot = t * 2; e.eaten = 3; }
  else if (type === 'stylo') e.write = Math.max(0, Math.sin(t * 1.3));
  else if (type === 'coquillage') e.rot = t * 2;
  else if (type === 'ballon') e.rot = t * 1.5;
  else if (type === 'pointille') e.x = 55;
  else if (type === 'cornet') e.rot = Math.sin(t * 2) * 0.15;
  else if (type === 'soleil') e.spinA = t * 0.4;
  else if (type === 'chiffre') { e.id = 7; e.rot = Math.sin(t * 3) * 0.15; }
  else if (type === 'fois') e.rot = t * 1.5;
  else if (type === 'egal') e.rot = Math.sin(t) * 0.12;
  else if (type === 'retenue') e.rot = Math.sin(t * 2) * 0.2;
  else if (type === 'boulier') e.count = t * 1.2;
  else if (type === 'calot') e.rot = t * 3;
  else if (type === 'toupie') e.rot = t * 9;
  else if (type === 'corde') { e.ang = 0; e.cyc = (t * 0.6) % 1; }
  else if (type === 'avion') e.rot = -0.5 + Math.sin(t) * 0.15;
  else if (type === 'sifflet') e.blow = Math.sin(t * 0.8) > 0.6 ? 1 : 0;
  else if (type === 'ver') { e.cyc = t * 0.8; e.rot = 0; }
  else if (type === 'rime') { e.pairI = 0; e.word = 0; e.twin = { dead: false }; }
  else if (type === 'exclam') e.phase = 'walk';
  else if (type === 'corbeau') { e.cheese = true; e.flap = t * 6; e.vx = 1; }
  else if (type === 'reveil') e.phase = Math.sin(t * 1.2) > 0.7 ? 'ring' : 'walk';
  else if (type === 'cocotte') { e.phase = Math.sin(t * 1.5) > 0.3 ? 'open' : 'walk'; e.pt = COCOTTE.open * 0.2; e.cyc = t; }
  else if (type === 'horloge') e.ring = Math.sin(t * 0.8) > 0.6 ? 1 : 0;
  else if (type === 'enveloppe') { e.phase = Math.sin(t * 1.3) > 0.4 ? 'open' : 'walk'; e.pt = ENVEL.open * 0.2; e.rot = Math.sin(t * 2) * 0.2; }
  else if (type === 'colle') e.rot = Math.sin(t * 3) * 0.15;
  else if (type === 'canard') { e.vx = 1; e.rot = Math.sin(t * 6) * 0.12; e.num = 1 + i % 4; e.lead = i % 4 ? {} : null; }
  else if (type === 'sac') { e.h = Math.max(0, Math.sin(t * 2.4)) * 30; e.phase = e.h > 1 ? 'hop' : 'walk'; e.pt = 0.2; }
  else if (type === 'manege') { e.ang = t * 0.8; e.phase = 'walk'; }
  else if (type === 'moustique') { e.phase = Math.sin(t * 1.5) > 0.5 ? 'aim' : 'walk'; e.rot = Math.sin(t) * 0.3; e.cx = 1; e.cy = 0; }
  else if (type === 'herisson') { e.phase = Math.sin(t * 0.9) > 0.3 ? 'curl' : 'walk'; e.pt = HERISSON.curl + HERISSON.bristle * 0.3; e.shot = false; e.spinA = t; e.face = 1; }
  else if (type === 'ourse') { e.phase = 'walk'; e.face = 1; }
  else if (type === 'chewing') { e.phase = Math.sin(t * 0.9) > 0.3 ? 'bulle' : 'walk'; e.pt = GUM.blow * (1 - ((t * 0.5) % 1)); e.rot = t; }
  else if (type === 'feuille') e.rot = Math.sin(t * 2) * 0.5;
  else if (type === 'tableau') e.phase = 'walk';
  else if (type === 'flocon') { e.phase = Math.sin(t * 1.2) > 0.4 ? 'eclat' : 'walk'; e.pt = FLOCON.spin * (1 - ((t * 0.7) % 1)); e.rot = t; }
  else if (type === 'boule') { e.r = 22; e.rot = t * 2; }
  else if (type === 'tetard') { e.rot = Math.sin(t) * 0.4; e.age = (t * 3) % 16; }
  else if (type === 'grenouille') { e.phase = Math.sin(t * 1.3) > 0.5 ? 'saut' : 'walk'; e.h = e.phase === 'saut' ? Math.abs(Math.sin(t * 4)) * 24 : 0; e.rot = -Math.PI / 2; }
  else if (type === 'pissenlit') { e.phase = Math.sin(t * 1.1) > 0.4 ? 'souffle' : 'walk'; e.pt = PISSENLIT.warn * (1 - ((t * 0.6) % 1)); }
  else if (type === 'marquepage') { e.rot = Math.sin(t) * 0.5; }
  else if (type === 'livre') { e.phase = Math.sin(t * 1.2) > 0.5 ? 'ouvre' : 'walk'; e.pt = LIVRE_V.warn; }
  else if (type === 'poussiere') { e.phase = Math.sin(t * 1.1) > 0.4 ? 'atchoum' : 'walk'; e.pt = ATCHOUM.warn * (1 - ((t * 0.6) % 1)); e.rot = t; }
  else if (type === 'fouet') { e.spinA = t * 10; e.phase = Math.sin(t * 0.9) > 0.6 ? 'touille' : 'walk'; }
  else if (type === 'farine') { const k = Math.sin(t * 0.9); e.phase = k > 0.5 ? 'gonfle' : 'walk'; e.pt = FARINE.swell * (1 - ((t * 0.8) % 1)); e.waddle = t * 7; }
  else if (type === 'minuteur') { e.phase = 'walk'; e.ring = Math.sin(t * 1.3) > 0.8 ? 0.3 : 0; }
  else if (type === 'rouleau') { e.phase = 'walk'; e.rollA = t; e.blink = 0; }
  else if (type === 'bouee') { e.face = 1; e.squeak = Math.sin(t * 2) > 0.85 ? 0.2 : 0; }
  else if (type === 'frite') { e.phase = 'walk'; e.fa = -0.5 + Math.sin(t) * 0.35; }
  else if (type === 'pistolet') { e.phase = 'walk'; e.aim = Math.sin(t * 0.7) * 0.3; }
  else if (type === 'pingouin') { e.phase = Math.sin(t * 0.9) > 0.5 ? 'vise' : 'walk'; e.aim = 0; e.face = 1; e.waddle = t; }
  else if (type === 'crosse') { e.phase = Math.sin(t * 1.1) > 0.5 ? 'arme' : 'walk'; e.pt = CROSSE.arme * 0.3; e.face = 1; e.swing = 0; }
  else if (type === 'patineuse') { e.phase = Math.sin(t * 0.8) > 0.4 ? 'pirouette' : 'walk'; e.spinA = t * 6; e.face = 1; }
  else if (type === 'surfaceuse') { e.phase = 'walk'; e.face = 1; e.walkT = t; e.blink = 0; }
  else if (type === 'marionnette') { e.phase = 'walk'; e.face = 1; e.dance = t; }
  else if (type === 'chapeau') { e.phase = Math.sin(t * 1.1) > 0.6 ? 'abra' : 'walk'; }
  else if (type === 'foulard') { e.fa = Math.sin(t) * 0.6; }
  else if (type === 'tambour') { e.phase = Math.sin(t * 1.2) > 0.4 ? 'arme' : 'walk'; e.pt = TAMB.arme * (1 - ((t * 0.7) % 1)); }
  else if (type === 'dragon') { e.x = 70; e.phase = 'walk'; e.face = 1; e.walkT = t; e.blink = 0; e.volley = Math.sin(t * 0.8) > 0.6 ? 1 : 0; }
  else if (type === 'requin') { e.phase = 'walk'; e.face = 1; e.swim = t; e.blink = 0; e.volley = 0; }
  else if (type === 'guepe') { const k = Math.sin(t * 0.9); e.phase = k > 0.5 ? 'vise' : 'walk'; e.da = 0; }
  else if (type === 'ecureuil') { e.face = 1; e.hopZ = Math.max(0, Math.sin(t * 5)); e.throwAnim = Math.sin(t * 1.3) > 0.8 ? 0.2 : 0; }
  else if (type === 'pie') { e.flap = t * 12; e.loot = Math.sin(t * 0.7) > 0 ? [{ ch: 'A' }, { ch: 'B' }] : []; }
  else if (type === 'pressoir') { const k = Math.sin(t * 0.8); e.phase = k > 0.6 ? 'serre' : 'walk'; e.pt = PRESS.serreWarn * (1 - ((t * 0.7) % 1)); e.screw = t; e.blink = 0; }
  else if (type === 'escargot') { e.crawl = t * 3; e.face = 1; }
  else if (type === 'taupe') { const k = Math.sin(t * 0.9); e.phase = k > 0.2 ? 'dehors' : k > -0.4 ? 'warn' : 'sous'; e.pt = e.phase === 'dehors' ? TAUPE.out * 0.5 : TAUPE.warn * (1 - ((t * 0.6) % 1)); }
  else if (type === 'chenille') { e.face = 1; }
  else if (type === 'potiron') { e.phase = 'walk'; e.spinR = Math.sin(t * 0.7) * 0.12; e.blink = Math.sin(t * 1.3) > 0.85 ? 0.2 : 0; }
  else if (type === 'poule') { e.phase = Math.sin(t * 0.9) > 0.6 ? 'pond' : 'walk'; e.peck = t * 7; e.face = 1; }
  else if (type === 'poussin') { e.hop = t * 12; e.face = 1; }
  else if (type === 'jars') { const k = Math.sin(t * 1.1); e.phase = k > 0.5 ? 'course' : k > 0.1 ? 'souffle' : 'walk'; e.ca = 0; e.face = 1; }
  else if (type === 'epouvantail') { e.phase = Math.sin(t * 0.8) > 0.3 ? 'tourne' : 'walk'; e.spinA = t * 1.5; e.hop = t * 3; }
  else if (type === 'girouette') { e.phase = 'walk'; e.hop = t * 4; e.dir = Math.sin(t * 0.6) * 0.8; e.crow = Math.sin(t * 1.2) > 0.6 ? 1 : 0; }
  else if (type === 'cosse') { e.phase = Math.sin(t * 1.2) > 0.4 ? 'ouvre' : 'walk'; e.pt = COSSE.warn * (1 - ((t * 0.6) % 1)); e.rot = Math.sin(t * 0.7) * 0.4; }
  else if (type === 'puree') { e.phase = Math.sin(t * 1.1) > 0.5 ? 'gonfle' : 'walk'; e.pt = PUREE.warn * (1 - ((t * 0.6) % 1)); }
  else if (type === 'yaourt') { e.phase = Math.sin(t * 1.3) > 0.5 ? 'vise' : 'walk'; e.pt = OPERC.warn * (1 - ((t * 0.7) % 1)); e.hop = t * 5; }
  else if (type === 'marmite') { e.phase = 'walk'; e.wave = t; e.h = 8 + Math.sin(t * 1.5) * 8; e.stir = t * 2; e.louche = Math.max(0, Math.sin(t * 0.9)); }
  else if (type === 'elastique') { e.phase = 'walk'; e.rot = Math.sin(t) * 0.4; }
  else if (type === 'scotch') { e.phase = 'walk'; e.rot = t * 2; }
  else if (type === 'postit') { e.phase = Math.sin(t * 1.2) > 0.5 ? 'colle' : 'walk'; e.pt = POSTIT_E.warn * (1 - ((t * 0.6) % 1)); e.rot = Math.sin(t) * 0.2; }
  else if (type === 'classeur') { e.phase = 'walk'; e.wave = t; e.h = 8 + Math.sin(t * 1.6) * 8; e.open = Math.max(0, Math.sin(t * 0.8)); e.atkN = Math.floor(t); }
  else if (type === 'dico') { e.phase = 'walk'; e.wave = t; e.h = 10 + Math.sin(t * 1.8) * 10; e.open = Math.max(0, Math.sin(t * 0.8)); }
  else if (type === 'loupe') { e.phase = 'walk'; e.wave = t; e.h = 8 + Math.sin(t * 2) * 8; }
  else if (type === 'moufle') { e.phase = 'walk'; e.wave = t; e.h = Math.max(0, Math.sin(t * 1.1)) * 30; }
  else if (type === 'zeropointe') { e.rot = t * 2; e.phase = 'walk'; }
  else if (type === 'note20') e.rot = Math.sin(t * 3) * 0.2;
  else if (type === 'grandbulletin') { e.open = Math.max(0, Math.sin(t * 0.9)); e.phase = e.open > 0.5 ? 'notes' : 'walk'; }
  else if (type === 'grandtampon') { e.h = Math.max(0, Math.sin(t * 1.2)) * 40; e.phase = e.h > 5 ? 'up' : 'walk'; }
  else if (type === 'alexandrin') e.quill = Math.sin(t) > 0.5 ? 1 : 0;
  else if (type === 'photocopieuse') { e.copied = new Set([1, 2]); e.lid = Math.max(0, Math.sin(t * 1.1)); }
  else if (type === 'agrafeuse') { e.lid = Math.max(0, Math.sin(t * 1.4)); e.clac = 0; e.ang = 0; }
  else if (type === 'perforatrice') { e.lever = Math.max(0, Math.sin(t * 1.3)); e.clac = 0; e.h = 0; }
  else if (type === 'calculette') { e.phase = Math.sin(t * 1.2) > 0.2 ? 'type' : 'walk'; e.num = { ds: [7, 3, 4] }; e.shown = 1 + Math.floor((t * 2) % 3); e.keyI = Math.floor(t * 5) % 16; e.keyT = e.phase === 'type' ? 0.1 : 0; }
  else if (type === 'dateur') { e.press = Math.max(0, Math.sin(t * 1.4)); e.h = Math.max(0, Math.sin(t * 1.4 + 2)) * 18; e.day = 0; e.roll = 0; }
  else if (type === 'taillelec') { e.hum = Math.max(0, Math.sin(t * 1.1)); e.spin = t * (2 + 20 * e.hum); e.ate = 5 + 3 * Math.sin(t * 0.4); e.drawer = 0; }
  return e;
}
function drawCroquis(type, i, cx, cy, R) {
  const vis = BEST_VIS[type] || ETYPES[type].r * 1.4, k = Math.min(2.4, R / vis);
  const saveP = G.p;
  G.p = { x: Math.cos(G.time * 0.9 + i) * 100, y: Math.sin(G.time * 1.3 + i) * 60 + 30 };   // les yeux suivent quelque chose d'invisible
  ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
  try { drawEnemy(bestFake(type, i)); } finally { ctx.restore(); G.p = saveP; }
}
function drawTape(x, y, w, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = 'rgba(236,226,180,0.72)'; ctx.fillRect(-w / 2, -8 * U, w, 16 * U);
  ctx.strokeStyle = 'rgba(160,150,110,0.35)'; ctx.lineWidth = 1; ctx.strokeRect(-w / 2, -8 * U, w, 16 * U); ctx.restore();
}
function drawBestCell(b, i, c, a) {
  const [type, name, note] = b, s = U, met = G.bestiary[type] || 0, boss = !!ETYPES[type].boss;
  const fs = Math.min(23 * s, c.w / 11), small = Math.min(19 * s, c.w / 14);
  const bw = Math.min(c.w * (c.w < 220 * s ? 0.8 : 0.62), c.h * 0.46 * 1.3), bh = Math.min(c.h * 0.46, bw * 0.8), bx = c.x + c.w / 2 - bw / 2, by = c.y + 10 * s;
  const tilt = ((i * 37) % 7 - 3) * 0.012;
  ctx.save(); ctx.globalAlpha = a;
  ctx.translate(bx + bw / 2, by + bh / 2); ctx.rotate(tilt);
  ctx.shadowColor = 'rgba(40,40,30,0.2)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
  ctx.fillStyle = met ? '#fffef9' : '#f1efe6'; ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
  ctx.shadowColor = 'transparent';
  if (boss) { ctx.strokeStyle = met ? C.gold : 'rgba(201,146,27,0.4)'; ctx.lineWidth = 2; ctx.setLineDash([6, 5]); ctx.strokeRect(-bw / 2 + 5, -bh / 2 + 5, bw - 10, bh - 10); ctx.setLineDash([]); }
  ctx.beginPath(); ctx.rect(-bw / 2 + 2, -bh / 2 + 2, bw - 4, bh - 4); ctx.clip();
  if (met) drawCroquis(type, i, 0, 3 * s, Math.min(bw, bh) * 0.44);
  else {   // une silhouette au crayon, pas encore croquée
    ctx.strokeStyle = 'rgba(109,109,116,0.35)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); for (let k = -6; k <= 6; k++) { ctx.moveTo(k * bh * 0.09 - bh * 0.3, bh * 0.32); ctx.lineTo(k * bh * 0.09 + bh * 0.3, -bh * 0.32); } ctx.stroke();
    txt('?', 0, 2 * s, bh * 0.55, { color: C.pencil, alpha: 0.75 });
  }
  ctx.restore();
  ctx.save(); ctx.globalAlpha = a;
  drawTape(bx + bw * 0.18, by + 2 * s, bw * 0.3, -0.35 + tilt); drawTape(bx + bw * 0.82, by + 2 * s, bw * 0.3, 0.3 + tilt);
  const ty = by + bh + 20 * s;
  txt(met ? name : '? ? ?', c.x + c.w / 2, ty, fs, { color: met ? (boss ? C.red : C.ink) : C.pencil, hl: met && G.bestToasts.some(q => q.type === type) ? C.hl : null });
  if (met) {
    const yy = wrap(note, c.x + c.w / 2, ty + fs * 1.15, c.w - 18 * s, small, small * 1.15, C.graphite, 400);
    if (yy < c.y + c.h - 2) txt(met === 1 ? 'biffé·e une fois' : 'biffé·e ' + met + ' fois', c.x + c.w / 2, Math.min(yy + 2 * s, c.y + c.h - small * 0.6), small, { color: C.margin, weight: 400 });
  } else txt(G.bestPage === rarePage() ? 'rôde quelque part dans le cahier' : Math.max(G.unlocked, G.p ? G.chapter || 1 : 1) >= G.bestPage ? 'pas encore croisé·e' : 'se cache plus loin dans le cahier', c.x + c.w / 2, ty + fs * 1.15, small, { color: C.pencil, weight: 400 });
  ctx.restore();
}
function drawBestiaire() {
  const s = U, L = bestLayout(), uni = G.bestPage === unionPage(), img = G.bestPage === imagesPage(), rare = G.bestPage === rarePage(), page = img ? [] : bestList(G.bestPage), ch = CHAPTERS[G.bestPage];
  dimPage(0.55);
  const open = ease(clamp(G.stateT * 4, 0, 1));
  ctx.save(); ctx.globalAlpha = open; ctx.translate(0, (1 - open) * 30 * s);
  // la feuille
  ctx.shadowColor = 'rgba(30,30,20,0.3)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
  ctx.fillStyle = C.paper; ctx.fillRect(L.x, L.y, L.w, L.h); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = C.ruleMinor; ctx.lineWidth = 1;
  ctx.beginPath(); for (let y = L.y + 36 * s; y < L.y + L.h - 4; y += 32 * s) { ctx.moveTo(L.x, y); ctx.lineTo(L.x + L.w, y); } ctx.stroke();
  ctx.strokeStyle = C.margin; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(L.x + L.ml, L.y); ctx.lineTo(L.x + L.ml, L.y + L.h); ctx.stroke();
  // trous de classeur
  for (let k = 0; k < 3; k++) { ctx.fillStyle = C.unwritten; ctx.beginPath(); ctx.arc(L.x + L.ml * 0.42, L.y + L.h * (0.2 + k * 0.3), Math.min(9 * s, L.ml * 0.2), 0, TAU); ctx.fill(); }
  // en-tête
  const cxh = L.x + L.ml + (L.w - L.ml) / 2;
  txt(img ? 'Mes images' : uni ? 'Carnet des unions' : 'Bestiaire des ratures', L.narrow ? cxh - 22 * s : cxh, L.y + (L.narrow ? 36 : 44) * s, Math.min(44 * s, (L.w - L.ml - 110 * s) / 10), { font: FONT_CURSIVE, weight: 400, color: C.ink });
  txt(img ? 'Dix bons points font une image · ' + G.bonsPoints + ' bon' + (G.bonsPoints > 1 ? 's' : '') + ' point' + (G.bonsPoints > 1 ? 's' : '') + ' gagné' + (G.bonsPoints > 1 ? 's' : '') : uni ? 'Les mots qui se tiennent la main' : rare ? 'Les rares · machines égarées, d’aucune page' : 'Chapitre ' + ch.num + ' · ' + ch.name, cxh, L.y + (L.narrow ? 80 : 92) * s, Math.min(24 * s, L.w / 22), { color: C.graphite, weight: 400 });
  if (!L.narrow) txt(img ? imageCount() + ' / ' + IMAGES.length + ' images' : uni ? unionCount() + ' / ' + UNIONS.length + ' unions' : bestCount() + ' / ' + BEST_TYPES.size + ' croquées', L.x + L.w - 70 * s, L.y + 92 * s, 21 * s, { color: C.margin, weight: 400, align: 'right' });
  // les cases (glissent un peu quand on tourne la page)
  const fk = ease(clamp(G.bestFlip / 0.35, 0, 1)), dx = (1 - fk) * 60 * s * G.bestDir;
  ctx.save(); ctx.translate(dx, 0);
  if (img) drawImagesPage(L, fk);
  else if (uni) UNIONS.forEach((k, i) => drawUnionCell(k, i, L.cells[i], fk));
  else page.forEach((b, i) => drawBestCell(b, i, L.cells[i], fk));
  ctx.restore();
  // un bon point quand la page est complète
  if (img) { if (!L.narrow && imageCount() < IMAGES.length) drawBonsGauge(L.x + L.ml + 110 * s, L.y + 56 * s, 1); }
  else if (uni ? unionCount() === UNIONS.length : bestPageDone(G.bestPage)) {
    ctx.save(); ctx.translate(L.narrow ? L.x + L.w - 48 * s : L.x + L.ml + 80 * s, L.narrow ? L.fy - 64 * s : L.y + 56 * s); ctx.rotate(0.14); ctx.globalAlpha = 0.85 * fk;
    ctx.strokeStyle = C.gold; ctx.fillStyle = 'rgba(240,200,90,0.25)'; ctx.lineWidth = 2.5 * s;
    ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = (k % 2 ? 17 : 34) * s * (L.narrow ? 0.75 : 1); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.stroke();
    txt('bon point', 0, (L.narrow ? 34 : 46) * s, 18 * s, { color: C.gold });
    ctx.restore();
  }
  // pied de page : feuilleter, refermer
  const last = imagesPage();
  const btn = (b, label, on) => { ctx.save(); ctx.globalAlpha = on ? 1 : 0.25; ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, TAU); ctx.stroke(); ctx.restore(); txt(label, b.x, b.y - 2 * s, 32 * s, { color: C.ink, alpha: on ? 1 : 0.25 }); };
  btn(L.prev, '‹', G.bestPage > 1); btn(L.next, '›', G.bestPage < last); btn(L.close, '×', true);
  txt('page ' + G.bestPage + ' / ' + last, cxh, L.fy, 22 * s, { color: C.graphite, weight: 400 });
  if (!G.input.touch && !L.narrow) txt('← → ou Q D : tourner les pages    Échap : refermer', cxh, L.fy + 26 * s, 17 * s, { color: C.pencil, weight: 400 });
  ctx.restore();
}
// Une rature croquée pour la première fois : un petit polaroïd glisse depuis le bord gauche
function drawBestToast() {
  const q = G.bestToasts[0]; if (!q) return;
  const s = U, k = Math.min(ease(q.t * 3), ease((BEST_TOAST - q.t) * 3));
  const b = BESTIAIRE.concat([RARES]).flat().find(x => x && x[0] === q.type), w = 132 * s, h = 150 * s;
  const x = SAFE.l + 16 * s - (1 - k) * (w + 40 * s), y = H * 0.36;
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(-0.05);
  ctx.shadowColor = 'rgba(40,40,30,0.25)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 4;
  ctx.fillStyle = '#fffef9'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#f4f1e6'; ctx.fillRect(-w / 2 + 8 * s, -h / 2 + 8 * s, w - 16 * s, w - 30 * s);
  ctx.save(); ctx.beginPath(); ctx.rect(-w / 2 + 8 * s, -h / 2 + 8 * s, w - 16 * s, w - 30 * s); ctx.clip();
  drawCroquis(q.type, 0, 0, -h / 2 + 8 * s + (w - 30 * s) / 2, (w - 30 * s) * 0.36);
  ctx.restore();
  txt('croqué !', 0, h / 2 - 32 * s, 17 * s, { color: C.margin, weight: 400 });
  txt(b ? b[1] : q.type, 0, h / 2 - 13 * s, Math.min(19 * s, w / Math.max(6, (b ? b[1].length : 8) * 0.5)), { color: C.ink });
  ctx.restore();
  drawTape(x + w / 2, y + 2 * s, 54 * s, 0.04);
}
