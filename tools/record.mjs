// Filme le jeu image par image (rendu déterministe) et produit site/videos/iteration-XXX.mp4
// Usage : node tools/record.mjs [--seed 7] [--out chemin.mp4] [--smoke]
//  --smoke : ne fait que charger le jeu, jouer 20 s en accéléré et vérifier qu'aucune erreur JS ne survient.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';
import { ensureFonts } from './fonts.mjs';

ensureFonts();

const args = process.argv.slice(2);
const arg = (name, def) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : def; };
const SMOKE = args.includes('--smoke');
const SEED_ARG = arg('seed', null);
const ROOT = path.resolve('site');
const FPS = 30;

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json', '.mp4': 'video/mp4' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

// Navigateur : celui du conteneur s'il existe, sinon celui installé par `npx playwright install chromium`
const candidates = [process.env.CHROMIUM_PATH, '/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].filter(Boolean);
const executablePath = candidates.find(p => fs.existsSync(p));
const browser = await chromium.launch({ executablePath, args: ['--disable-gpu', '--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

async function load(seed) {
  await page.goto(`http://127.0.0.1:${port}/index.html?capture=1&seed=${seed}`);
  await page.waitForFunction(() => window.__cap);
  await page.evaluate(() => window.__cap.ready);
}
// Coups de pouce du montage, appliqués à l'identique en simulation et au tournage.
// Chaque étape : `skip` secondes jouées sans filmer, une action éventuelle dans la page, un sous-titre, puis `play` secondes filmées.
// Montage (itération 15, « Le cahier de vacances ») : on ouvre directement le troisième cahier (chapitre VIII). Un labyrinthe
// s'imprime à 0:08 et le pilote le traverse (les murs l'arrêtent, les ratures passent par-dessus) ; on montre ensuite les
// ratures d'été vers 1:30, puis le Grand Soleil à 3:00 : rayons, marée et bouée, coucher de soleil.
// le montage : le bureau, une goutte qui saute d'onglet en onglet, trois pages ouvertes, puis le Grand Soleil
// Montage (itération 17, « La rentrée ») : le bureau accueille un quatrième cahier, puis on ouvre le chapitre IX. À 0:08,
// l'ardoise pose sa première multiplication et le pilote touche la bonne bulle ; on montre les ratures de calcul vers 1:30,
// puis le Boulier à 3:00 : perles, billes et table de Pythagore.
// Montage (itération 19, « La récré ») : le cahier neuf a une page de plus, on ouvre le chapitre X. À 0:08, la première
// marelle se dessine et le pilote saute de la Terre au Ciel ; les ratures de récré vers 1:30, puis le Grand Sifflet à 3:00
// (ondes, balle au prisonnier, « un, deux, trois… soleil ! »), et la nouvelle page du bestiaire.
// Montage (itération 20, « Le cahier de poésie ») : un cinquième cahier arrive sur le bureau, on ouvre le chapitre XI. À 0:08,
// les fiches des rimes sont distribuées face cachée et le pilote les retourne deux par deux jusqu'au poème complet ; les
// ratures de poésie vers 1:40 (le corbeau et son fromage), puis le Grand Alexandrin à 3:00 (douze pieds, rimes croisées, césure).
// Montage (itération 21, « Le cahier de textes ») : un sixième cahier arrive sur le bureau, on ouvre le chapitre XII. Le premier
// devoir s'écrit à 0:03 et le pilote coche sa case ; deux sonneries forcées montrent la matière qui change (ratures et musique),
// les réveils et les cocottes vers 1:30, puis la Grande Horloge à 3:00 (aiguilles, douze heures, sonnerie).
// Montage (itération 22, « La perforatrice ») : la page des rares a une case vide, puis le devoir du jour au brouillon avec la
// consigne « Feuille perforée » : la perforatrice arrive à 0:20, saute, troue la page, les ratures tombent dans les trous ;
// biffée, sa dernière perforation en fait tomber toute une foule. Elle revient vers 1:20, puis le Stylo Rouge à 3:00.
// Montage (itération 23, « Les bons points ») : la page des images est encore vide au bout du bestiaire. On ouvre le chapitre IX
// avec neuf bons points en poche : chaque calcul juste, chaque croquis en rapporte un, et le dixième fait gagner une image.
// Puis le Boulier à 3:00 (trois bons points d'un coup), et la page des images qui se remplit.
// Montage (itération 24, « Le carnet de correspondance ») : un septième cahier arrive sur le bureau, on ouvre le chapitre XIII.
// Le premier mot à faire signer se pose à 0:05 : le pilote reste près de lui et le défend pendant que la plume signe ;
// le bâton de colle et l'enveloppe vers 1:20, puis le Grand Tampon à 3:00 (coups de tampon, encre, « lu et approuvé »).
// Montage (itération 25, « Le voisin de table ») : l'écran titre annonce la touche N, puis la récré (chapitre X) avec le voisin.
// Il tire, arrête des coups et en reste étourdi ; à deux cœurs, il vient en prêter un. Puis le Grand Sifflet à 3:00.
// Montage (itération 27, « Le taille-crayon électrique ») : la page des rares a une case vide. Au chapitre I, à 0:30, le
// taille-crayon électrique arrive à côté de la goutte : il aspire les lettres, les ratures (taillées en copeaux) et la goutte,
// et lâche les gouttes qu'il aspire deux fois plus fort ; biffé, il rend tout en fontaine de lettres. Puis le devoir du jour au brouillon
// avec la consigne « Crayons à tailler » : il arrive dès 0:20 et revient toujours, jusqu'au Stylo Rouge à 3:00.
// Montage (itération 28, « La kermesse ») : un neuvième cahier arrive sur le bureau, on ouvre le chapitre XV. À 0:09, le premier
// chamboule-tout s'installe : le pilote fait tomber les six boîtes, qui roulent dans les ratures, et gagne un moulinet ; les canards
// et la course en sac vers 1:10, puis le Grand Manège à 3:00 (lettres en spirale, ronde, pompon qui l'étourdit).
// Montage (itération 29, « Le coloriage magique ») : sur trois pages, un coloriage s'imprime à côté de la goutte. Le pilote
// ramasse les crayons et colorie les zones par numéros : le poisson (chapitre VI), le papillon (chapitre II), puis le soleil
// (chapitre IV), qui prennent vie l'un après l'autre. Puis la Pieuvre-Buvard à 3:00.
// Montage (itération 30, « La veillée ») : un dixième cahier arrive sur le bureau, on ouvre le chapitre XVI (la colo). À 0:09,
// la nuit tombe : le pilote attrape les lucioles une à une (sa lumière grandit), le bocal plein s'ouvre et elles foncent sur
// les ratures. Les moustiques et les hérissons vers 1:10, puis la Grande Ourse à 3:00, avec la nuit qui dure tout le combat.
// Montage (itération 31, « Le jeu de l'oie ») : à la récré (chapitre X), un jeu de l'oie s'imprime à côté de la goutte ; le pilote
// fonce dans le dé, qui roule à travers les ratures, et le pion avance (oie, pont, labyrinthe). Puis à la kermesse (chapitre XV),
// le pion est presque au bout : l'arrivée fait s'envoler une grande oie de papier qui fauche les ratures. Puis le Grand Manège à 3:00.
// Montage (itération 32, « La farandole ») : un onzième cahier arrive sur le bureau, on ouvre le chapitre XVII (le dernier jour).
// Un copain attend tout près : le pilote va le voir, il écrit sa dédicace et rejoint la farandole. Puis la file se remplit
// (cinq copains), le sixième arrive, et c'est la ronde. Le chewing-gum et la feuille volante vers 1:10, puis le Grand Tableau à 3:00.
// Montage (itération 33, « Le tampon dateur ») : au chapitre I, à 0:12, le tampon dateur arrive à côté de la goutte. Il vise,
// saute et retombe : sous son cadre, tout reste figé à la date du jour. Les ratures datées ne bougent plus et prennent plus cher,
// les lettres datées comptent double, la goutte datée doit se secouer. Puis la Grande Rature à 3:00.
// Montage (itération 34, « La classe de neige ») : un douzième cahier arrive sur le bureau, on ouvre le chapitre XVIII. Une boule de
// neige attend tout près : le pilote la pousse, elle grossit, il la pose dans le rond ; puis le buste et la tête, et le bonhomme
// prend vie et lance des boules de neige. Le verglas, le flocon et la boule de neige vers 1:10, puis la Grande Moufle à 3:00.
// Montage (itération 35, « Le cerf-volant ») : le bureau range ses douze cahiers sur deux étagères. Au chapitre I, un cerf-volant
// tombe à côté de la goutte : le pilote le ramasse et court face au vent, il monte et sa queue fauche les ratures. Sur la carte
// au trésor, il est découpé dans la carte. À la kermesse (chapitre XV), il touche les nuages : grand looping. Puis le Grand Manège.
// Montage (itération 36, « Le cahier de sciences ») : un treizième cahier arrive sur le bureau, on ouvre le chapitre XIX. L'arrosoir
// à la main, le pilote le remplit sous le petit nuage de pluie et arrose le haricot dans son bocal ; une racine, deux feuilles, et
// le haricot magique pousse jusqu'au ciel et fouette les ratures. Les têtards, les grenouilles et les pissenlits vers 1:10, puis
// la Grande Loupe à 3:00 : sous son verre, la page est vraiment grossie.
// Montage (itération 37, « Le scoubidou ») : sur la portée (chapitre II), des fils de scoubidou tombent à côté de la goutte.
// Le pilote les ramasse : un fil tressé le suit. Il court en rond, le fil se recroise et la boucle serre les ratures, qui restent
// ficelées. Trois nœuds, et le scoubidou fini claque tout autour de lui. Puis au carnet de correspondance (chapitre XIII), un
// deuxième scoubidou, et le Grand Tampon à 3:00.
// Montage (itération 38, « La bibliothèque ») : un quatorzième cahier arrive sur le bureau, on ouvre le chapitre XX. Trois livres
// traînent par terre autour de la goutte : le pilote les ramasse un à un et les range dans la bonne case de l'étagère (A–H,
// I–P, Q–Z). Le dernier rangé, le livre animé s'ouvre : un château de papier se déplie et les ratures s'endorment. Les
// marque-pages, les livres volants et les moutons de poussière vers 1:10, puis le Grand Dictionnaire et son « CHUT ! » à 3:00.
// Montage (itération 39, « La calculatrice ») : à la rentrée (chapitre IX), une calculatrice s'échappe du bureau. Elle tape un
// nombre et l'affiche en grand sur la page, en chiffres à bâtons : le pilote sort des bâtons annoncés en pointillés, et les
// ratures prises dessous sont divisées par deux. Un chiffre, puis deux, puis trois. Biffée, elle affiche 0,7734, se retourne :
// hELLO ! Les ratures de calcul vers 1:30, puis le Boulier à 3:00.
// Montage (itération 40, « Le secrétariat ») : un quinzième cahier arrive sur le bureau, on ouvre le chapitre XXI. Une machine à
// écrire se pose au-dessus de la goutte : le pilote marche sur les touches géantes dans l'ordre et tape le mot ; « ding ! », et le
// retour du chariot balaie toute la ligne. Un post-it se colle sur l'écran, les anneaux du classeur se referment, le scotch et
// l'élastique vers 1:00, puis le Grand Classeur à 3:00, qui appelle les machines du secrétariat à la rescousse.
// Montage (itération 41, « La cocotte en papier ») : au chapitre I, une cocotte en papier tombe à côté de la goutte. Le pilote
// la ramasse, marche sur une couleur ; la cocotte l'épelle en s'ouvrant et se fermant, puis il choisit un chiffre et elle dit la
// bonne aventure : « Une cocotte viendra te voir ! », et un oiseau en papier plié tourne autour de lui en donnant des coups de bec.
// Puis trois autres pages, trois autres prédictions : la fête (une couronne de confettis), le temps qui s'arrête, le gage de la
// toupie. Et le Grand Classeur à 3:00, au secrétariat.
// Montage (itération 42, « La cantine ») : un seizième cahier arrive sur le bureau, on ouvre le chapitre XXII. Le tapis du self se
// pose sous la goutte : le pilote marche sur les bonnes assiettes quand elles passent et remplit son plateau. « Bon appétit ! »,
// coup de sifflet : les ratures se mettent en rang deux par deux, main dans la main. La sauce de la purée tombe en couronne vers
// 0:40, avec les petits pois et les opercules, puis la Grande Marmite à 3:00.
// Montage (itération 43, « Le cache-cache ») : au chapitre I, une étoile en gommette propose une partie de cache-cache. La goutte
// ferme les yeux et compte jusqu'à dix (la page s'assombrit), puis cherche sans flèche : « tu gèles… tu chauffes… tu brûles ! ».
// « Coucou ! » Le cœur se cache ensuite sur la page de garde, le rond à la cantine ; les trois trouvées, la planche de gommettes
// se colle sur les ratures alentour. Puis la Grande Marmite à 3:00.
// Montage (itération 44, « La classe verte ») : un dix-septième cahier arrive sur le bureau, on ouvre le chapitre XXIII. Des moutons
// se sont échappés dans le pré : ils ont peur de la goutte, le pilote passe derrière eux et les pousse jusqu'à l'enclos, par la
// barrière. Tous rentrés : « Bêêê ! », une onde de laine emmitoufle les ratures. Les poules qui pondent, les poussins et le jars
// qui charge vers 0:40, puis la Grande Girouette à 3:00 : « Cocorico ! », le coup de vent et le grain semé aux quatre vents.
// Montage (itération 45, « La partie de billes ») : sur la portée (chapitre II), un rond se trace à la craie sur un carré de terre battue, cinq
// billes de verre tombent dedans, et un calot d'agate attend la goutte. Le pilote se place derrière le calot, dans l'axe d'une
// bille, et lui court dedans : clac ! Les billes sortent du rond une à une et sautent dans la goutte. Les cinq gagnées, le sac
// déborde : une pluie de billes roule sur les ratures. Puis une deuxième partie à la classe de neige, et la Grande Moufle à 3:00.
// Montage (itération 46, « Le potager ») : un dix-huitième cahier arrive sur le bureau, on ouvre le chapitre XXIV. Un carré de
// potager s’installe au-dessus de la goutte : le pilote sème une graine dans chaque trou, puis tout pousse pendant que les
// escargots et les chenilles foncent sur les semis pour les grignoter. Mûr : il récolte en passant dessus, et le panier se
// renverse sur les ratures. La taupe qui sort sous la goutte et la bave qui colle vers 0:50, puis le Grand Potiron à 3:00.
// Montage (itération 47, « Jacques a dit ») : à la récré (chapitre X), un pantin de papier arrive à côté de la goutte et propose
// une partie. Six ordres qu'il mime en même temps (cours à gauche, vers le haut, la statue, un pâté…) ; le pilote obéit, sauf au
// premier piège où il se fait prendre : « Je n'ai pas dit « Jacques a dit » ! ». Quatre bonnes réponses, et « Jacques a dit :
// les ratures, à cloche-pied ! » : toute la cour saute trois fois sur place. Puis le Grand Sifflet et son « soleil ! » à 3:00.
// Montage (itération 48, « Le verger ») : un dix-neuvième cahier arrive sur le bureau, on ouvre le chapitre XXV. Un grand pommier
// pousse au-dessus de la goutte : le pilote touche son tronc pour le secouer, puis court sous l'ombre de chaque pomme qui tombe pour
// l'attraper. Les ratées se talent dans l'herbe (une guêpe en sort). Le panier plein : la confiture, où les ratures restent collées.
// L'écureuil et ses noisettes, la pie voleuse vers 0:50, puis le Grand Pressoir à 3:00.
// Montage (itération 49, « Le tir à la corde ») : à la classe verte (chapitre XXIII), une grosse corde se pose dans le pré, un
// ruban rouge au milieu, trois traits de craie. Le pilote prend le bout ; quatre ratures accourent à l'autre bout, avec un rond
// rouge à leurs pieds et deux petites mains sur la corde. « Oh… hisse ! » : il rate les cinq premiers « hisse » (le ruban file
// de leur côté), puis fait un pâté pile sur chacun : le ruban revient. On saute jusqu'au moment où il touche presque sa ligne :
// il la passe, et l'équipe tombe à la renverse en dominos, des étoiles au-dessus de la tête. Puis la Grande Girouette à 3:00.
// Montage (itération 50, « L’atelier cuisine ») : un vingtième cahier arrive sur le bureau, on ouvre le chapitre XXVI. Un grand
// saladier se pose au-dessus de la goutte, les ingrédients de la tarte en arc de cercle autour : le pilote les rapporte un par
// un dans l'ordre de la recette (et lâche tout quand il est touché). La recette finie : au four ! La tarte sort, toute fumante,
// et ses huit parts s'envolent en étoile à travers les ratures. Le fouet, la farine et le minuteur, puis le Grand Rouleau à 3:00.
// Montage (itération 51, « Les chaises musicales ») : à la récré (chapitre X), un tourne-disque géant se pose dans la cour, quatre
// chaises d'école sur le disque. Le pilote s'approche ; quatre ratures mettent un chapeau de fête et tournent avec lui autour du
// disque pendant que l'air des chaises joue. La musique s'arrête pour de vrai (celle de la page aussi) : « STOP ! », tout le monde
// court s'asseoir, et celle qui reste debout est éliminée. Une chaise de moins à chaque manche, jusqu'à la dernière : le disque
// s'envole comme un frisbee et fait trois grandes boucles à travers les ratures. Puis le Grand Sifflet à 3:00.
// Montage (itération 52, « La piscine ») : un vingt et unième cahier arrive sur le bureau, on ouvre le chapitre XXVII. Un couloir
// du bassin s'allume en jaune : le pilote monte sur le plot de départ, le sifflet part, et il nage sa longueur en laissant un
// sillage de bulles qui éclatent sur les ratures. Le mur touché : « Plouf ! », une grande vague en anneau emporte la page et un
// écusson se coud. Puis le brevet des 50 mètres (aller-retour), la bouée canard, la frite, le pistolet à eau, et le Requin à 3:00.
// Montage (itération 53, « Le chat perché ») : au dernier jour (chapitre XVII), pendant la dernière récré, un serre-tête à oreilles
// de chat attend dans un rond de craie. Le pilote le met : « Miaou ! », c'est lui le chat. Cinq ratures mettent des oreilles de
// souris et se sauvent sur un terrain tracé à la craie, avec trois perchoirs (un tabouret, un banc, une pile de dictionnaires).
// Il les poursuit, les coince, les touche (« Chat ! ») ; perchées, elles sont à l'abri trois secondes. Toutes attrapées : une
// pelote de laine roule à travers la page et déroule son fil rouge sur les ratures. Puis le Grand Tableau à 3:00.
// Montage (itération 54, « Le spectacle ») : un vingt-deuxième cahier arrive sur le bureau, on ouvre le chapitre XXVIII. Les trois
// coups : la poursuite s'allume sur la scène, le pilote entre dans la lumière et danse dedans pendant qu'elle se promène sur les
// planches (les ratures qui y entrent sont éblouies). Bravo : la salle applaudit et lance une pluie de roses en papier sur les
// ratures. Puis l'acte II, plus rapide, la marionnette, le tambour et le chapeau de magicien, et le Dragon de carton à 3:00
// (la charge dans son couloir, les flammes en crépon, et « Noir ! » : seuls ses yeux brillent).
// Montage (itération 55, « Le furet du bois joli ») : à la récré (chapitre X), une boucle de laine
// rouge attend par terre avec un anneau doré enfilé dessus. Le pilote va au milieu ; six ratures prennent la laine à deux mains
// et font la ronde autour de lui pendant que la chanson joue. L'anneau court de main en main, se cache dans des poings fermés,
// ressort. La chanson s'arrête : « Où est le furet ? », il touche la bonne rature (« Le voilà ! »). À la deuxième manche, il se
// trompe exprès (« Pas ici ! » : des mains vides), et retrouve le furet à la troisième. Gagné : un vrai petit furet s'échappe de
// l'anneau et bondit de rature en rature pour les chatouiller. Puis le Grand Sifflet à 3:00.
// Montage (itération 56, « La patinoire ») : un vingt-troisième cahier arrive sur le bureau, on ouvre le chapitre XXIX. La
// monitrice siffle : des portes de slalom se posent sur la glace, en zigzag. Le pilote glisse entre les fanions de chaque porte,
// du départ à l'arrivée ; les juges lèvent leurs cartons « 6,0 » et le tour d'honneur trace un sillage doré qui brûle les
// ratures. Puis la manche II, six portes, le pingouin qui file sur le ventre, la crosse et ses palets, la patineuse et ses
// glaçons, et la Surfaceuse à 3:00 (le couloir lissé, la neige soufflée, et les ondes du klaxon).
// Montage (itération 57, « Pierre, feuille, ciseaux ») : à la récré (chapitre X), un terrain de craie se dessine par terre,
// avec trois cases : une pierre, une feuille, des ciseaux. Le pilote y entre ; une rature vient le défier (la têtue). « Chi…
// fou… mi ! » : pendant le compte, sa main hésite et s'ouvre un instant sur son coup ; il va sur la case qui le bat. Il rate exprès
// le deuxième coup, puis gagne trois points à un : son dernier coup prend vie et file de rature en rature. Une revanche contre la
// maligne, puis le Grand Sifflet à 3:00.
const STEPS = [
  { act: () => { const c = window.__cap; c.voisin(0); c.start(10); c.sanscache(); c.sanscocotte(); c.sansbilles(); c.sansjacques(); c.sanstir(300); c.sanschaises(300); c.sanschat(300); c.sansfuret(300); c.sanscoloriage(300); c.sansoie(300); c.sanschifoumi(300); c.skip(8); c.chifoumi(300, [1], 'tetue'); }, cap: ['À la récré, trois cases à la craie : pierre, feuille, ciseaux…', 'On entre sur le terrain : une rature vient te défier !'], play: 3.2, need: r => r.chf >= 1 },
  { cap: ['« Chi… fou… mi ! » Regarde bien sa main : elle hésite…', '… et s’ouvre un instant sur le coup qu’elle va jouer !'], play: 3.4, need: r => r.chfMine >= 1 },
  { cap: ['Raté, cette fois : elle prend le point…'], play: 2.8, need: r => r.chfHers >= 1 },
  { cap: ['Elle, c’est la têtue : elle rejoue souvent le même coup', 'Plus vite à chaque point… trois points, gagné !'], play: 6.4, need: r => r.chfs >= 1 },
  { cap: ['Ton dernier coup prend vie et file à travers la page !'], play: 5 },
  { skip: 6, act: () => window.__cap.chifoumi(300, [0], 'maligne'), cap: ['Une revanche ? Cette fois, c’est la maligne…', '… elle joue ce qui bat ton dernier coup !'], play: 10, need: r => r.chfThrows >= 2 || r.chfs >= 2 }
];
const BOSS_AT = 180, BOSS_FILM = 20;   // le Grand Sifflet arrive à 3:00 ; secondes de combat filmées au plus (la suite est sautée)
const argOf = (st, s) => st.arg ? st.arg(s) : undefined;
// Joue tout le montage en accéléré (sans filmer) pour savoir comment se termine la partie avec la graine s
async function simulate(s) {
  await load(s);
  let ok = true;
  for (const st of STEPS) {
    await page.evaluate(n => window.__cap.skip(n), st.skip || 0); if (st.act) await page.evaluate(st.act, argOf(st, s)); await page.evaluate(n => window.__cap.skip(n), st.play);
    if (st.need && !st.need(await page.evaluate(() => window.__cap.state()))) ok = false;
  }
  const r = await page.evaluate(() => { for (let i = 0; i < 320; i++) { window.__cap.skip(1); const r = window.__cap.state(); if (r.state === 'victory' || r.state === 'gameover') return r; } return window.__cap.state(); });
  return { ...r, ok };
}
// une bonne graine : la première partie de chifoumi gagnée à l'écran, puis le Grand Sifflet tombe avant la fin du tournage
const good = r => r.ok && r.state === 'victory' && r.chapter === 10 && r.t <= BOSS_AT + 85;
let SEED = SEED_ARG ? parseInt(SEED_ARG, 10) : null;
if (SEED === null && !SMOKE) {
  let best = null;
  for (const s of [42, 7, 5, 99, 3, 11, 23, 64, 1, 8, 13, 21]) {
    const r = await simulate(s);
    console.log(`graine ${s} : ${r.state} à ${r.t.toFixed(0)} s (chapitre ${r.chapter}, niveau ${r.level}, ${r.hp} cœur(s), ${r.chfs} chifoumi(s) gagné(s), ${r.chfPoints} point(s), ${r.chfKills} rature(s) biffée(s), ok ${r.ok})`);
    const score = x => (good(x) ? 1e6 : 0) + (x.ok ? 1e5 : 0) + (x.state === 'victory' ? 5e4 - x.t : x.t);
    if (!best || score(r) > score(best.r)) best = { s, r };
    if (good(r)) break;
  }
  SEED = best.s;
}
await load(SMOKE ? 42 : SEED);
const meta = await page.evaluate(() => window.__cap.meta);
const fail = msg => { console.error('ÉCHEC : ' + msg); if (errors.length) console.error(errors.join('\n')); process.exitCode = 1; };

if (SMOKE) {
  await page.evaluate(() => { window.__cap.start(); window.__cap.skip(20); window.__cap.frames(3); window.__cap.start(2); window.__cap.skip(20); window.__cap.frames(3); window.__cap.start(3); window.__cap.skip(30); window.__cap.frames(3); window.__cap.start(4); window.__cap.skip(30); window.__cap.frames(3); window.__cap.start(5); window.__cap.skip(40); window.__cap.frames(3); window.__cap.grant({ PLUME: 2, ENCRE: 2, GUILLEMETS: 2, ITALIQUE: 2, LUNE: 2, FEU: 2, CALLIGRAPHIE: 1, CITATION: 1, LUNE_ROUSSE: 1 }); window.__cap.skip(15); window.__cap.frames(3); window.__cap.start(6); window.__cap.skip(100); window.__cap.frames(3); window.__cap.skip(90); window.__cap.frames(3); window.__cap.start(7); window.__cap.skip(100); window.__cap.frames(3); window.__cap.skip(100); window.__cap.frames(3); window.__cap.start(9); window.__cap.skip(12); window.__cap.frames(3); window.__cap.skip(170); for (let i = 0; i < 12; i++) { window.__cap.skip(1.5); window.__cap.frames(1); } window.__cap.bestiaire(9); window.__cap.frames(3); window.__cap.start(8); window.__cap.skip(12); window.__cap.frames(3); window.__cap.skip(90); window.__cap.frames(3); window.__cap.skip(95); for (let i = 0; i < 12; i++) { window.__cap.skip(1.5); window.__cap.frames(1); } window.__cap.bestiaire(8); window.__cap.frames(3); window.__cap.start(3); window.__cap.skip(10); window.__cap.photocopie(); for (let i = 0; i < 12; i++) { window.__cap.skip(1); window.__cap.frames(1); } window.__cap.agrafeuse(); for (let i = 0; i < 20; i++) { window.__cap.skip(1); window.__cap.frames(1); } window.__cap.perforatrice(); for (let i = 0; i < 16; i++) { window.__cap.skip(1); window.__cap.frames(1); } window.__cap.taillecrayon(); for (let i = 0; i < 16; i++) { window.__cap.skip(1); window.__cap.frames(1); } window.__cap.dateur(); for (let i = 0; i < 20; i++) { window.__cap.skip(1); window.__cap.frames(1); } window.__cap.calculette(); for (let i = 0; i < 20; i++) { window.__cap.skip(1); window.__cap.frames(1); } window.__cap.calculette(0.02); for (let i = 0; i < 8; i++) { window.__cap.skip(0.5); window.__cap.frames(1); } window.__cap.bestiaire(14); window.__cap.frames(3); window.__cap.feuilleter(1); window.__cap.frames(3); window.__cap.refermer(); window.__cap.start(7); window.__cap.skip(150); for (let i = 0; i < 10; i++) { window.__cap.skip(1); window.__cap.frames(1); } window.__cap.bestiaire(7); window.__cap.frames(3); window.__cap.feuilleter(1); window.__cap.frames(3); window.__cap.refermer();
    window.__cap.start(10); window.__cap.skip(14); window.__cap.frames(3); window.__cap.skip(60); window.__cap.frames(3); window.__cap.sifflet(); for (let i = 0; i < 16; i++) { window.__cap.skip(1); window.__cap.frames(1); } window.__cap.skip(60); window.__cap.frames(2); window.__cap.bestiaire(10); window.__cap.frames(3); window.__cap.feuilleter(1); window.__cap.frames(2); window.__cap.refermer();
    window.__cap.start(11); window.__cap.skip(14); window.__cap.frames(3); window.__cap.skip(95); window.__cap.frames(3); window.__cap.patron(); for (let i = 0; i < 16; i++) { window.__cap.skip(1); window.__cap.frames(1); } window.__cap.skip(60); window.__cap.frames(2); window.__cap.bestiaire(11); window.__cap.frames(3); window.__cap.feuilleter(1); window.__cap.frames(2); window.__cap.refermer();
    window.__cap.start(12); window.__cap.skip(12); window.__cap.frames(3); window.__cap.sonnerie(); window.__cap.skip(20); window.__cap.frames(3); window.__cap.sonnerie(); window.__cap.skip(70); window.__cap.frames(3); window.__cap.patron(); for (let i = 0; i < 20; i++) { window.__cap.skip(1); window.__cap.frames(1); } window.__cap.skip(60); window.__cap.frames(2); window.__cap.bestiaire(12); window.__cap.frames(3); window.__cap.feuilleter(1); window.__cap.frames(2); window.__cap.refermer();
    window.__cap.start(13); window.__cap.skip(10); window.__cap.frames(3); window.__cap.skip(60); window.__cap.mot(); window.__cap.skip(4); window.__cap.frames(3); window.__cap.patron(); for (let i = 0; i < 20; i++) { window.__cap.skip(1); window.__cap.frames(1); } window.__cap.skip(60); window.__cap.frames(2); window.__cap.bestiaire(13); window.__cap.frames(3); window.__cap.feuilleter(1); window.__cap.frames(2); window.__cap.refermer();
    window.__cap.start(14); window.__cap.skip(9); window.__cap.frames(3); window.__cap.skip(4); window.__cap.frames(3); window.__cap.skip(20); window.__cap.frames(2); window.__cap.controle(); window.__cap.skip(3); window.__cap.frames(2); window.__cap.patron(); for (let i = 0; i < 20; i++) { window.__cap.skip(1); window.__cap.frames(1); } window.__cap.skip(60); window.__cap.frames(2); window.__cap.bestiaire(14); window.__cap.frames(3); window.__cap.feuilleter(1); window.__cap.frames(2); window.__cap.refermer();
    window.__cap.start(15); window.__cap.skip(9); window.__cap.frames(3); window.__cap.skip(4); window.__cap.frames(3); window.__cap.skip(30); window.__cap.frames(2); window.__cap.chamboule(); window.__cap.skip(3); window.__cap.frames(2); window.__cap.patron(); for (let i = 0; i < 24; i++) { window.__cap.skip(1); window.__cap.frames(1); } window.__cap.skip(60); window.__cap.frames(2); window.__cap.bestiaire(15); window.__cap.frames(3); window.__cap.feuilleter(1); window.__cap.frames(2); window.__cap.refermer();
    window.__cap.start(16); window.__cap.skip(9); window.__cap.frames(3); window.__cap.veillee(); window.__cap.skip(3); window.__cap.frames(3); window.__cap.skip(14); window.__cap.frames(2); window.__cap.skip(40); window.__cap.frames(2); window.__cap.patron(); for (let i = 0; i < 24; i++) { window.__cap.skip(1); window.__cap.frames(1); } window.__cap.skip(60); window.__cap.frames(2); window.__cap.bestiaire(16); window.__cap.frames(3); window.__cap.feuilleter(1); window.__cap.frames(2); window.__cap.refermer();
    window.__cap.start(17); window.__cap.skip(9); window.__cap.frames(3); window.__cap.copain(0); window.__cap.skip(4); window.__cap.frames(3); window.__cap.copain(4); window.__cap.skip(6); window.__cap.frames(3); window.__cap.skip(60); window.__cap.frames(2); window.__cap.patron(); for (let i = 0; i < 24; i++) { window.__cap.skip(1); window.__cap.frames(1); } window.__cap.skip(60); window.__cap.frames(2); window.__cap.bestiaire(17); window.__cap.frames(3); window.__cap.feuilleter(1); window.__cap.frames(2); window.__cap.refermer();
    window.__cap.start(18); window.__cap.skip(9); window.__cap.frames(3); window.__cap.bonhomme(0); window.__cap.skip(6); window.__cap.frames(3); window.__cap.bonhomme(2, 0.9); window.__cap.skip(8); window.__cap.frames(3); window.__cap.skip(60); window.__cap.frames(2); window.__cap.patron(); for (let i = 0; i < 24; i++) { window.__cap.skip(1); window.__cap.frames(1); } window.__cap.skip(60); window.__cap.frames(2); window.__cap.bestiaire(18); window.__cap.frames(3); window.__cap.feuilleter(1); window.__cap.frames(2); window.__cap.refermer();
    window.__cap.start(19); window.__cap.skip(9); window.__cap.frames(3); window.__cap.haricot(0, 0); window.__cap.skip(8); window.__cap.frames(3); window.__cap.haricot(2, 1); window.__cap.skip(10); window.__cap.frames(3); window.__cap.skip(60); window.__cap.frames(2); window.__cap.patron(); for (let i = 0; i < 24; i++) { window.__cap.skip(1); window.__cap.frames(1); } window.__cap.skip(60); window.__cap.frames(2); window.__cap.bestiaire(19); window.__cap.frames(3); window.__cap.feuilleter(1); window.__cap.frames(2); window.__cap.refermer();
    window.__cap.start(20); window.__cap.skip(9); window.__cap.frames(3); window.__cap.rangement(0); window.__cap.skip(8); window.__cap.frames(3); window.__cap.rangement(2, true); window.__cap.skip(10); window.__cap.frames(3); window.__cap.chut(); window.__cap.skip(2); window.__cap.frames(2); window.__cap.skip(60); window.__cap.frames(2); window.__cap.patron(); for (let i = 0; i < 24; i++) { window.__cap.skip(1); window.__cap.frames(1); } window.__cap.skip(60); window.__cap.frames(2); window.__cap.bestiaire(20); window.__cap.frames(3); window.__cap.feuilleter(1); window.__cap.frames(2); window.__cap.refermer();
    window.__cap.start(21); window.__cap.skip(9); window.__cap.frames(3); window.__cap.machine(0); window.__cap.skip(8); window.__cap.frames(3); window.__cap.machine(4); window.__cap.skip(10); window.__cap.frames(3); window.__cap.postit(1); window.__cap.postit(2); window.__cap.frames(2); window.__cap.anneau(); window.__cap.skip(2); window.__cap.frames(2); window.__cap.skip(60); window.__cap.frames(2); window.__cap.patron(); for (let i = 0; i < 30; i++) { window.__cap.skip(1); window.__cap.frames(1); } window.__cap.skip(60); window.__cap.frames(2); window.__cap.bestiaire(21); window.__cap.frames(3); window.__cap.feuilleter(1); window.__cap.frames(2); window.__cap.refermer();
    window.__cap.start(22); window.__cap.skip(9); window.__cap.frames(3); window.__cap.self(0); window.__cap.skip(8); window.__cap.frames(3); window.__cap.self(2); window.__cap.skip(10); window.__cap.frames(3); window.__cap.soupe(); window.__cap.skip(2); window.__cap.frames(2); window.__cap.skip(60); window.__cap.frames(2); window.__cap.patron(); for (let i = 0; i < 30; i++) { window.__cap.skip(1); window.__cap.frames(1); } window.__cap.skip(60); window.__cap.frames(2); window.__cap.bestiaire(22); window.__cap.frames(3); window.__cap.feuilleter(1); window.__cap.frames(2); window.__cap.refermer();
    window.__cap.start(23); window.__cap.skip(9); window.__cap.frames(3); window.__cap.troupeau(0); window.__cap.skip(8); window.__cap.frames(3); window.__cap.troupeau(3, true); window.__cap.skip(12); window.__cap.frames(3); window.__cap.skip(60); window.__cap.frames(2); window.__cap.patron(); for (let i = 0; i < 30; i++) { window.__cap.skip(1); window.__cap.frames(1); } window.__cap.skip(60); window.__cap.frames(2); window.__cap.bestiaire(23); window.__cap.frames(3); window.__cap.feuilleter(1); window.__cap.frames(2); window.__cap.refermer();
    window.__cap.start(24); window.__cap.skip(9); window.__cap.frames(3); window.__cap.sanscache(); window.__cap.jardin(0); window.__cap.skip(8); window.__cap.frames(3); window.__cap.jardin(3, true, 0.95); window.__cap.skip(12); window.__cap.frames(3); window.__cap.skip(60); window.__cap.frames(2); window.__cap.patron(); for (let i = 0; i < 30; i++) { window.__cap.skip(1); window.__cap.frames(1); } window.__cap.skip(60); window.__cap.frames(2); window.__cap.bestiaire(24); window.__cap.frames(3); window.__cap.feuilleter(1); window.__cap.frames(2); window.__cap.refermer();
    window.__cap.start(25); window.__cap.skip(9); window.__cap.frames(3); window.__cap.sanscache(); window.__cap.cueillette(0); window.__cap.skip(8); window.__cap.frames(3); window.__cap.cueillette(3, true); window.__cap.skip(12); window.__cap.frames(3); window.__cap.skip(60); window.__cap.frames(2); window.__cap.patron(); for (let i = 0; i < 30; i++) { window.__cap.skip(1); window.__cap.frames(1); } window.__cap.skip(60); window.__cap.frames(2); window.__cap.bestiaire(25); window.__cap.frames(3); window.__cap.feuilleter(1); window.__cap.frames(2); window.__cap.refermer();
    window.__cap.start(26); window.__cap.skip(9); window.__cap.frames(3); window.__cap.sanscache(); window.__cap.recette(0); window.__cap.skip(8); window.__cap.frames(3); window.__cap.recette(3, true); window.__cap.skip(12); window.__cap.frames(3); window.__cap.skip(60); window.__cap.frames(2); window.__cap.patron(); for (let i = 0; i < 30; i++) { window.__cap.skip(1); window.__cap.frames(1); } window.__cap.skip(60); window.__cap.frames(2); window.__cap.bestiaire(26); window.__cap.frames(3); window.__cap.feuilleter(1); window.__cap.frames(2); window.__cap.refermer();
    window.__cap.start(27); window.__cap.skip(9); window.__cap.frames(3); window.__cap.sanscache(); window.__cap.brevet(0); window.__cap.skip(8); window.__cap.frames(3); window.__cap.brevet(1, true); window.__cap.skip(12); window.__cap.frames(3); window.__cap.skip(60); window.__cap.frames(2); window.__cap.patron(); for (let i = 0; i < 30; i++) { window.__cap.skip(1); window.__cap.frames(1); } window.__cap.skip(60); window.__cap.frames(2); window.__cap.bestiaire(27); window.__cap.frames(3); window.__cap.feuilleter(1); window.__cap.frames(2); window.__cap.refermer();
    window.__cap.start(28); window.__cap.skip(9); window.__cap.frames(3); window.__cap.sanscache(); window.__cap.solo(0); window.__cap.skip(8); window.__cap.frames(3); window.__cap.solo(2, true); window.__cap.skip(12); window.__cap.frames(3); window.__cap.skip(60); window.__cap.frames(2); window.__cap.patron(); for (let i = 0; i < 30; i++) { window.__cap.skip(1); window.__cap.frames(1); } window.__cap.skip(60); window.__cap.frames(2); window.__cap.bestiaire(28); window.__cap.frames(3); window.__cap.feuilleter(1); window.__cap.frames(2); window.__cap.refermer();
    window.__cap.start(29); window.__cap.skip(9); window.__cap.frames(3); window.__cap.sanscache(); window.__cap.slalom(0); window.__cap.skip(8); window.__cap.frames(3); window.__cap.slalom(2); window.__cap.skip(14); window.__cap.frames(3); window.__cap.skip(60); window.__cap.frames(2); window.__cap.patron(); for (let i = 0; i < 30; i++) { window.__cap.skip(1); window.__cap.frames(1); } window.__cap.skip(60); window.__cap.frames(2); window.__cap.bestiaire(29); window.__cap.frames(3); window.__cap.feuilleter(1); window.__cap.frames(2); window.__cap.refermer();
    for (const [chapter, n] of [[6, 0], [11, 1], [13, 2]]) { window.__cap.start(chapter); window.__cap.skip(3); window.__cap.coloriage(n); for (let i = 0; i < 30; i++) { window.__cap.skip(1); if (i % 5 === 0) window.__cap.frames(1); } }
    for (const [chapter, sky] of [[1, 0], [2, 0.5], [3, 0.8], [4, 0.2], [5, 0.9], [6, 0.6], [9, 0.85], [13, 0.4], [16, 0.7], [18, 0.9], [19, 0.5], [20, 0.6], [21, 0.4], [22, 0.7], [23, 0.5], [24, 0.3], [25, 0.6], [26, 0.4], [27, 0.7], [28, 0.5], [29, 0.6]]) { window.__cap.start(chapter); window.__cap.skip(3); if (chapter === 16) window.__cap.veillee(); window.__cap.cerfvolant(sky); for (let i = 0; i < 24; i++) { window.__cap.skip(1); if (i % 4 === 0) window.__cap.frames(1); } }
    for (const [chapter, knots] of [[1, 0], [2, 1], [3, 2], [4, 0], [5, 1], [6, 2], [7, 0], [8, 1], [10, 2], [12, 0], [15, 1], [17, 2], [19, 0], [20, 1], [21, 2], [22, 0], [23, 1], [24, 2], [25, 0], [26, 1], [27, 2], [28, 0], [29, 1]]) { window.__cap.start(chapter); window.__cap.skip(30); window.__cap.scoubidou(knots); for (let i = 0; i < 24; i++) { window.__cap.skip(1); if (i % 4 === 0) window.__cap.frames(1); } }
    for (const [chapter, force] of [[1, 'or'], [2, 'coeur'], [3, 'temps'], [4, 'vent'], [5, 'deux'], [6, 'fete'], [7, 'toupie'], [8, 'ami'], [10, 'temps'], [12, 'fete'], [15, 'ami'], [17, 'toupie'], [18, 'vent'], [19, 'deux'], [20, 'or'], [21, 'coeur'], [22, 'fete'], [23, 'ami'], [24, 'or'], [25, 'fete'], [26, 'coeur'], [27, 'vent'], [28, 'fete'], [29, 'ami']]) { window.__cap.start(chapter); window.__cap.skip(4); window.__cap.cocotte(force); for (let i = 0; i < 16; i++) { window.__cap.skip(1); if (i % 4 === 0) window.__cap.frames(1); } }
    for (let chapter = 1; chapter <= 29; chapter++) { window.__cap.voisin(chapter % 5 === 0 ? 1 : 0); window.__cap.start(chapter); window.__cap.skip(4); if (chapter === 16) window.__cap.veillee(); window.__cap.cachecache(chapter % 3); for (let i = 0; i < 26; i++) { window.__cap.skip(1); if (i % 5 === 0) window.__cap.frames(1); } }
    for (let chapter = 1; chapter <= 29; chapter++) { window.__cap.voisin(chapter % 4 === 0 ? 1 : 0); window.__cap.start(chapter); window.__cap.skip(4); if (chapter === 16) window.__cap.veillee(); window.__cap.sanscache(); window.__cap.billes(chapter % 5); for (let i = 0; i < 24; i++) { window.__cap.skip(1); if (i % 6 === 0) window.__cap.frames(1); } }
    for (let chapter = 1; chapter <= 29; chapter++) { window.__cap.voisin(chapter % 3 === 0 ? 1 : 0); window.__cap.start(chapter); window.__cap.skip(4); if (chapter === 16) window.__cap.veillee(); window.__cap.sanscache(); window.__cap.sansbilles(); window.__cap.jacques(chapter % 6); for (let i = 0; i < 26; i++) { window.__cap.skip(1); if (i % 6 === 0) window.__cap.frames(1); } }
    for (let chapter = 1; chapter <= 29; chapter++) { window.__cap.voisin(chapter % 4 === 1 ? 1 : 0); window.__cap.start(chapter); window.__cap.skip(4); if (chapter === 16) window.__cap.veillee(); window.__cap.sanscache(); window.__cap.sansbilles(); window.__cap.sansjacques(); window.__cap.sanscoloriage(90); window.__cap.tir(chapter % 3 === 0 ? 0.5 : 0, 200); for (let i = 0; i < 30; i++) { window.__cap.skip(1); if (i % 6 === 0) window.__cap.frames(1); } }
    for (let chapter = 1; chapter <= 29; chapter++) { window.__cap.voisin(chapter % 4 === 2 ? 1 : 0); window.__cap.start(chapter); window.__cap.skip(4); if (chapter === 16) window.__cap.veillee(); window.__cap.sanscache(); window.__cap.sansbilles(); window.__cap.sansjacques(); window.__cap.sanstir(); window.__cap.sanscoloriage(90); window.__cap.chaises(chapter % 3 === 0 ? 420 : 260); for (let i = 0; i < 40; i++) { window.__cap.skip(1); if (i % 8 === 0) window.__cap.frames(1); } }
    for (let chapter = 1; chapter <= 29; chapter++) { window.__cap.voisin(chapter % 4 === 3 ? 1 : 0); window.__cap.start(chapter); window.__cap.skip(4); if (chapter === 16) window.__cap.veillee(); window.__cap.sanscache(); window.__cap.sansbilles(); window.__cap.sansjacques(); window.__cap.sanstir(); window.__cap.sanschaises(); window.__cap.sanscoloriage(90); window.__cap.chatperche(260 + chapter * 4); for (let i = 0; i < 30; i++) { window.__cap.skip(1); if (i % 6 === 0) window.__cap.frames(1); } }
    window.__cap.start(5); window.__cap.skip(4); window.__cap.chatperche(250); window.__cap.skip(6); window.__cap.patron(); for (let i = 0; i < 6; i++) { window.__cap.skip(1); window.__cap.frames(1); }
    window.__cap.voisin(0); window.__cap.devoir({ chapter: 23, consigne: 'sansPate', pouce: 'perche', seed: 23 }); for (let i = 0; i < 90; i++) { window.__cap.skip(1); if (i % 10 === 0) window.__cap.frames(1); }
    window.__cap.devoir({ chapter: 2, consigne: 'miroir', pouce: 'perche', seed: 2 }); for (let i = 0; i < 90; i++) { window.__cap.skip(1); if (i % 10 === 0) window.__cap.frames(1); }
    for (let chapter = 1; chapter <= 29; chapter++) { window.__cap.voisin(chapter % 4 === 1 ? 1 : 0); window.__cap.start(chapter); window.__cap.skip(4); if (chapter === 16) window.__cap.veillee(); window.__cap.sanscache(); window.__cap.sansbilles(); window.__cap.sansjacques(); window.__cap.sanstir(); window.__cap.sanschaises(); window.__cap.sanschat(); window.__cap.sanscoloriage(90); window.__cap.furet(240 + chapter * 5, chapter % 3 === 0 ? [0, 1] : null); for (let i = 0; i < 44; i++) { window.__cap.skip(1); if (i % 8 === 0) window.__cap.frames(1); } }
    window.__cap.start(6); window.__cap.skip(4); window.__cap.furet(250); window.__cap.skip(9); window.__cap.patron(); for (let i = 0; i < 6; i++) { window.__cap.skip(1); window.__cap.frames(1); }
    window.__cap.voisin(0); window.__cap.devoir({ chapter: 20, consigne: 'sansPate', pouce: 'furet', seed: 20 }); for (let i = 0; i < 100; i++) { window.__cap.skip(1); if (i % 10 === 0) window.__cap.frames(1); }
    window.__cap.devoir({ chapter: 4, consigne: 'miroir', pouce: 'furet', seed: 4 }); for (let i = 0; i < 100; i++) { window.__cap.skip(1); if (i % 10 === 0) window.__cap.frames(1); }
    for (let chapter = 1; chapter <= 29; chapter++) { window.__cap.voisin(chapter % 4 === 2 ? 1 : 0); window.__cap.start(chapter); window.__cap.skip(4); if (chapter === 16) window.__cap.veillee(); window.__cap.sanscache(); window.__cap.sansbilles(); window.__cap.sansjacques(); window.__cap.sanstir(); window.__cap.sanschaises(); window.__cap.sanschat(); window.__cap.sansfuret(); window.__cap.sanscoloriage(90); window.__cap.chifoumi(240 + chapter * 5, chapter % 3 === 0 ? [0, 1, 2] : null, ['tetue', 'copieuse', 'maligne', 'reveuse'][chapter % 4]); for (let i = 0; i < 26; i++) { window.__cap.skip(1); if (i % 6 === 0) window.__cap.frames(1); } }
    window.__cap.start(7); window.__cap.skip(4); window.__cap.chifoumi(250); window.__cap.skip(6); window.__cap.patron(); for (let i = 0; i < 6; i++) { window.__cap.skip(1); window.__cap.frames(1); }
    window.__cap.voisin(0); window.__cap.devoir({ chapter: 22, consigne: 'sansPate', pouce: 'chifoumi', seed: 22 }); for (let i = 0; i < 100; i++) { window.__cap.skip(1); if (i % 10 === 0) window.__cap.frames(1); }
    window.__cap.devoir({ chapter: 3, consigne: 'miroir', pouce: 'chifoumi', seed: 3 }); for (let i = 0; i < 100; i++) { window.__cap.skip(1); if (i % 10 === 0) window.__cap.frames(1); }
    window.__cap.start(3); window.__cap.skip(4); window.__cap.chaises(250); window.__cap.skip(9); window.__cap.patron(); for (let i = 0; i < 6; i++) { window.__cap.skip(1); window.__cap.frames(1); }
    window.__cap.voisin(0); window.__cap.devoir({ chapter: 21, consigne: 'sansPate', pouce: 'chaises', seed: 21 }); for (let i = 0; i < 90; i++) { window.__cap.skip(1); if (i % 10 === 0) window.__cap.frames(1); }
    window.__cap.devoir({ chapter: 16, consigne: 'miroir', pouce: 'chaises', seed: 16 }); for (let i = 0; i < 90; i++) { window.__cap.skip(1); if (i % 10 === 0) window.__cap.frames(1); }
    window.__cap.voisin(0); window.__cap.devoir({ chapter: 10, consigne: 'sansPate', pouce: 'hisse', seed: 10 }); for (let i = 0; i < 80; i++) { window.__cap.skip(1); if (i % 10 === 0) window.__cap.frames(1); }
    window.__cap.devoir({ chapter: 19, consigne: 'miroir', pouce: 'hisse', seed: 19 }); for (let i = 0; i < 80; i++) { window.__cap.skip(1); if (i % 10 === 0) window.__cap.frames(1); }
    window.__cap.voisin(0); window.__cap.devoir({ chapter: 5, consigne: 'sansPate', pouce: 'jacques', seed: 5 }); for (let i = 0; i < 70; i++) { window.__cap.skip(1); if (i % 10 === 0) window.__cap.frames(1); }
    window.__cap.devoir({ chapter: 12, consigne: 'miroir', pouce: 'jacques', seed: 12 }); for (let i = 0; i < 70; i++) { window.__cap.skip(1); if (i % 10 === 0) window.__cap.frames(1); }
    window.__cap.voisin(0); window.__cap.devoir({ chapter: 14, consigne: 'courant', pouce: 'billes', seed: 14 }); for (let i = 0; i < 70; i++) { window.__cap.skip(1); if (i % 10 === 0) window.__cap.frames(1); }
    window.__cap.voisin(0); window.__cap.devoir({ chapter: 8, consigne: 'brouillard', pouce: 'gommettes', seed: 8 }); for (let i = 0; i < 50; i++) { window.__cap.skip(1); if (i % 8 === 0) window.__cap.frames(1); }
    window.__cap.start(9); window.__cap.skip(4); window.__cap.cocotte(); for (let i = 0; i < 12; i++) { window.__cap.skip(1); if (i % 4 === 0) window.__cap.frames(1); }
    window.__cap.devoir({ chapter: 11, consigne: 'miroir', pouce: 'cocotte', seed: 11 }); for (let i = 0; i < 40; i++) { window.__cap.skip(1); if (i % 8 === 0) window.__cap.frames(1); }
    window.__cap.devoir({ chapter: 9, consigne: 'double', pouce: 'fils', seed: 9 }); for (let i = 0; i < 40; i++) { window.__cap.skip(1); if (i % 8 === 0) window.__cap.frames(1); }
    window.__cap.devoir({ chapter: 7, consigne: 'courant', pouce: 'pluie', seed: 7 }); window.__cap.skip(3); window.__cap.cerfvolant(0.5); for (let i = 0; i < 16; i++) { window.__cap.skip(1); if (i % 4 === 0) window.__cap.frames(1); }
    for (const [chapter, pos] of [[1, 0], [8, 10], [16, 12], [7, 3]]) { window.__cap.start(chapter); window.__cap.skip(3); if (chapter === 16) window.__cap.veillee(); window.__cap.oie(pos); for (let i = 0; i < 30; i++) { window.__cap.skip(1); if (i % 5 === 0) window.__cap.frames(1); } }
    window.__cap.debloque(18); window.__cap.pages({ 1: { w: 2, t: 200 } }); window.__cap.bureau(); window.__cap.frames(3); for (let i = 0; i < 12; i++) { window.__cap.choisir(1); window.__cap.frames(2); } window.__cap.bureau(5); window.__cap.commencer(); window.__cap.skip(5); window.__cap.frames(2); window.__cap.debloque(1); window.__cap.bureau(4); window.__cap.commencer(); window.__cap.frames(2); window.__cap.bureau(); window.__cap.choisir(-1); window.__cap.commencer(); window.__cap.skip(5); window.__cap.frames(2);
    for (const [chapter, consigne, pouce] of [[1, 'miroir', 'pluie'], [1, 'sansPate', 'propre'], [4, 'courant', 'pluie'], [2, 'brouillard', 'souffle'], [6, 'double', 'aimant'], [3, 'presse', 'souffle'], [5, 'fragile', 'propre'], [7, 'courant', 'aimant'], [8, 'miroir', 'pluie'], [9, 'double', 'souffle'], [10, 'sansPate', 'aimant'], [11, 'courant', 'pluie'], [12, 'presse', 'propre'], [13, 'courant', 'souffle'], [14, 'presse', 'aimant'], [15, 'courant', 'pluie'], [16, 'presse', 'souffle'], [17, 'courant', 'aimant'], [18, 'presse', 'pluie'], [19, 'courant', 'souffle'], [20, 'double', 'aimant'], [21, 'courant', 'pluie'], [22, 'presse', 'cocotte'], [23, 'courant', 'gommettes'], [24, 'presse', 'billes'], [25, 'courant', 'jacques'], [27, 'miroir', 'chaises'], [29, 'courant', 'furet'], [2, 'taille', 'souffle'], [3, 'perfore', 'pluie'], [11, 'perfore', 'souffle'], [4, 'dateur', 'pluie'], [9, 'calculette', 'aimant']]) {
      window.__cap.devoir({ chapter, consigne, pouce, seed: chapter }); window.__cap.skip(25); window.__cap.frames(2);
    }
    window.__cap.bonspoints(9); window.__cap.start(9); window.__cap.skip(40); window.__cap.frames(3); window.__cap.images(); window.__cap.frames(2); window.__cap.feuilleter(-1); window.__cap.frames(2); window.__cap.bonspoints(500); window.__cap.feuilleter(1); window.__cap.frames(2); window.__cap.refermer();
    window.__cap.voisin(1); window.__cap.start(4); window.__cap.skip(20); window.__cap.coeurs(2); window.__cap.skip(4); window.__cap.frames(3); window.__cap.turn(); window.__cap.skip(5); window.__cap.frames(2); window.__cap.voisin(2); window.__cap.start(10); window.__cap.skip(190); window.__cap.frames(2); window.__cap.voisin(0); window.__cap.skip(2); window.__cap.frames(1);
    window.__cap.jour(null); window.__cap.devoir(); for (let i = 0; i < 300 && !['victory', 'gameover'].includes(window.__cap.state().state); i++) window.__cap.skip(1);
    window.__cap.skip(3); window.__cap.frames(2); window.__cap.title(); window.__cap.frames(2); });
  const st = await page.evaluate(() => window.__cap.state());
  console.log('smoke :', JSON.stringify(st));
  if (errors.length) fail('erreurs JavaScript'); else console.log('OK, aucune erreur.');
  await browser.close(); server.close();
  process.exit();
}

const out = arg('out', path.join(ROOT, 'videos', `iteration-${String(meta.iteration).padStart(3, '0')}.mp4`));
fs.mkdirSync(path.dirname(out), { recursive: true });
const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '28', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
const ffDone = new Promise(r => ff.on('close', r));
let total = 0;
async function grab(seconds) {
  let n = Math.round(seconds * FPS);
  while (n > 0) {
    const k = Math.min(15, n); n -= k;
    const frames = await page.evaluate(k => window.__cap.frames(k), k);
    for (const f of frames) { const ok = ff.stdin.write(Buffer.from(f.slice(f.indexOf(',') + 1), 'base64')); if (!ok) await new Promise(r => ff.stdin.once('drain', r)); }
    total += k;
  }
}
const state = () => page.evaluate(() => window.__cap.state());
const cap = (t, d) => page.evaluate(([t, d]) => window.__cap.caption(t, d), [t, d]);

/* ---------- Le « montage » : à adapter à chaque itération pour montrer les nouveautés ---------- */
console.log(`Tournage de l'itération ${meta.iteration} : « ${meta.title} » (graine ${SEED})`);
await page.evaluate(() => window.__cap.title());
await cap(`Itération ${meta.iteration} : ${meta.title}`, 3.4);
await grab(3.6);
for (const step of STEPS) {
  if (step.skip) await page.evaluate(n => window.__cap.skip(n), step.skip);
  if (step.act) await page.evaluate(step.act, argOf(step, SEED));
  for (const c of [].concat(step.cap || [])) await cap(c, 4);
  await grab(step.play);
}
let st = await state();
// avance rapide jusqu'au patron (le pilote joue vraiment, on ne filme simplement pas)
while (st.state !== 'gameover' && st.state !== 'victory' && st.t < BOSS_AT - 4) {
  await page.evaluate(() => { window.__cap.skip(1); const s = window.__cap.state(); if (s.state === 'levelup') window.__cap.skip(1.5); });
  st = await state();
}
if (st.state !== 'gameover' && st.state !== 'victory') {
  await cap('… 3:00 : le Grand Sifflet siffle la fin de la récré !', 2.6);
  await cap('Ondes, balle au prisonnier… et « un, deux, trois… soleil ! »', 5);
  for (let i = 0; i < BOSS_FILM && st.state !== 'victory' && st.state !== 'gameover'; i++) { await grab(1); st = await state(); }
  if (st.state !== 'victory' && st.state !== 'gameover') {   // la fin du combat est sautée, pour que la vidéo reste courte
    await page.evaluate(() => { for (let i = 0; i < 300; i++) { const s = window.__cap.state(); if (s.state === 'victory' || s.state === 'gameover') break; window.__cap.skip(0.5); } });
    st = await state();
    if (st.state === 'victory') await cap('Quelques pages plus tard…', 3);
  }
}
// l'écran de fin compte les parties de chifoumi gagnées
if (st.state === 'victory' || st.state === 'gameover') await grab(6.5);
else await grab(1);
// retour à l'écran titre
await page.evaluate(() => window.__cap.title());
await cap('Le cahier continue : la suite s’écrit dans douze heures', 3.4);
await grab(3.6);
/* ---------------------------------------------------------------------------------------------- */

ff.stdin.end();
await ffDone;
// bande-son : le synthé du jeu rejoue tous les sons de la capture, hors ligne
const dur = total / FPS;
try {
  const wav = await page.evaluate(d => window.__cap.audio(d), dur);
  const wavPath = out.replace(/\.mp4$/, '.wav'), tmp = out.replace(/\.mp4$/, '.tmp.mp4');
  fs.writeFileSync(wavPath, Buffer.from(wav, 'base64'));
  fs.renameSync(out, tmp);
  await new Promise((res, rej) => spawn('ffmpeg', ['-y', '-loglevel', 'error', '-i', tmp, '-i', wavPath, '-c:v', 'copy', '-af', `volume=8dB,alimiter=limit=0.9,afade=t=in:d=0.5,afade=t=out:st=${Math.max(0, dur - 2.5)}:d=2.5`, '-c:a', 'aac', '-b:a', '128k', '-shortest', '-movflags', '+faststart', out], { stdio: 'inherit' }).on('close', c => c === 0 ? res() : rej(new Error('mux ' + c))));
  fs.unlinkSync(tmp); fs.unlinkSync(wavPath);
} catch (e) { console.warn('Bande-son ignorée : ' + e.message); }
await browser.close(); server.close();
console.log(`Vidéo : ${out} (${(total / FPS).toFixed(1)} s, ${(fs.statSync(out).size / 1e6).toFixed(1)} Mo) · fin de partie : ${st.state} à ${st.t.toFixed(0)} s, niveau ${st.level}`);
if (errors.length) fail('erreurs JavaScript pendant le tournage');
