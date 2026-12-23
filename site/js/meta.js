// Métadonnées de l'itération et carnet de bord. À mettre à jour à CHAQUE itération (lu par tools/meta.mjs et tools/check.mjs).
// Scripts classiques partagés : les déclarations de premier niveau sont visibles des fichiers chargés ensuite.
'use strict';

/* =====================================================================
   MÉTA : à mettre à jour à CHAQUE itération (lu par tools/record.mjs)
   ===================================================================== */
const GAME_META = { iteration: 57, date: '2026-12-23', title: 'Pierre, feuille, ciseaux', chapter: 'XXIX', chapterName: 'La patinoire' };
const JOURNAL = [
  { iteration: 1, date: '2026-10-09', title: 'Le premier brouillon',
    notes: [
      "Naissance du monde : une page de cahier à grands carreaux, entourée de marges que personne n'a encore écrites.",
      "Tu es une goutte d'encre. Ta plume tire toute seule ; toi, tu esquives et tu fais des pâtés.",
      "Quatre ratures veulent effacer la page : le gribouillis, la biffure, la tache et la gomme. Au bout du chapitre, la Grande Rature.",
      "Douze mots-pouvoirs à apprendre en montant de niveau, et des dictées à compléter lettre par lettre.",
      "Musique et bruitages générés en direct, sans aucun fichier son."
    ] },
  { iteration: 2, date: '2026-10-09', title: 'Les mots se tiennent la main',
    notes: [
      "Les mots composés arrivent : quand deux mots atteignent le niveau 2, ils peuvent s’unir sur une fiche dorée.",
      "Cinq unions à découvrir : POINT-VIRGULE, POINT DE FEU, ÉCHO DE LUNE, PLUME AU VENT et ENCRE SYMPATHIQUE, qui te rend invisible après un pâté.",
      "Sur téléphone, les sous-titres descendent au-dessus de la dictée et ne cachent plus tes mots.",
      "Nouveau réglage « Secousses » (bouton ou touche C) pour garder la page immobile quand ça cogne.",
      "Une nouvelle note au crayon est apparue dans la marge du haut. Sauras-tu la trouver ?"
    ] },
  { iteration: 3, date: '2026-10-10', title: 'On tourne la page',
    notes: [
      "Le chapitre II est écrit : quand la Grande Rature tombe, on tourne la page, et on garde ses mots et son niveau.",
      "La nouvelle page est une partition. Ses lignes chantent quand tu les traverses, et chaque rature biffée sonne une note.",
      "Trois ratures musicales : la croche qui sautille, le soupir qui disparaît et réapparaît, le métronome dont le cercle frappe au quatrième tic.",
      "Au bout de la portée t’attend la Fausse Note : gammes en spirale, accords, et des portées entières de notes où il faut trouver la respiration.",
      "L’encre sèche doucement : les vieilles taches pâlissent, la page reste lisible même après mille ratures."
    ] },
  { iteration: 4, date: '2026-10-10', title: 'Le refrain',
    notes: [
      "Au chapitre II, un refrain s’écrit sur la portée : quelques notes à toucher dans l’ordre, avant que la mélodie ne se perde.",
      "Quand le refrain est complet, la page chante : une onde de notes dorées balaie les ratures, efface les notes rouges et te rend un cœur.",
      "Chaque refrain réussi en appelle un autre, un peu plus long. Une flèche dorée montre où il t’attend.",
      "Une fois la Grande Rature battue, tu peux commencer directement au chapitre II, avec un brouillon de mots tirés au hasard.",
      "Dans la marge, la promesse du refrain est tenue. Une autre l’a remplacée…"
    ] },
  { iteration: 5, date: '2026-10-11', title: 'Tout se mesure',
    notes: [
      "Le chapitre III est écrit : derrière la Fausse Note, une page de papier millimétré où tout se mesure.",
      "Quatre ratures de géométrie : le segment qui fait des moulinets, l’équerre qui trace un angle droit sur toi, le compas qui dessine des cercles et le rapporteur qui tire en éventail.",
      "Relie les points A, B, C… dans l’ordre, puis reviens au point A : la figure fermée se hachure et frappe tout ce qu’elle enferme.",
      "Au bout de la page t’attend la Règle de fer : ses graduations s’envolent, elle fait des moulinets et s’abat de tout son long là où tu te tiens.",
      "Les compas et les règles laissent leurs traits de crayon sur la page, comme un vrai cahier de géométrie.",
      "Une fois la Fausse Note battue, tu peux commencer directement au chapitre III."
    ] },
  { iteration: 6, date: '2026-10-11', title: 'X marque l’endroit',
    notes: [
      "Le chapitre IV est écrit : derrière la Règle de fer, une carte au trésor, avec ses îles, sa mer, son petit navire et sa rose des vents.",
      "Suis les pointillés : ils se dessinent devant toi à mesure que tu avances, jusqu’à un X rouge. Reste dessus pour creuser, et le coffre s’ouvre dans une pluie de doublons.",
      "Quatre ratures venues du large : la mouette qui tourne puis pique, le crabe qui marche de travers, le tourbillon qui t’attire et la bouteille à la mer qui tire ses bouchons.",
      "Au bout de la carte t’attend la Pieuvre-Buvard : ses tentacules balaient la page, elle boit ton encre… puis te la recrache.",
      "Une musique de marin, à six temps, qui tangue comme un bateau.",
      "Une fois la Règle de fer battue, tu peux commencer directement au chapitre IV."
    ] },
  { iteration: 7, date: '2026-10-12', title: 'Le bestiaire',
    notes: [
      "Le cahier a maintenant son bestiaire : une page par chapitre, où chaque rature est croquée, scotchée et annotée au crayon.",
      "La première fois que tu biffes une rature, son croquis glisse au bord de l’écran. Il rejoint aussitôt le bestiaire, et il y reste d’une partie à l’autre.",
      "Les croquis bougent encore un peu : le métronome bat la mesure, le crabe pince, les yeux des patrons te cherchent.",
      "Chaque fiche compte combien de fois tu as biffé sa rature. Une page complète gagne un bon point doré.",
      "Ouvre le bestiaire avec la touche B, ou le bouton « Bestiaire » de l’écran titre, de la pause et de la fin de partie."
    ] },
  { iteration: 8, date: '2026-10-13', title: 'Pleins et déliés',
    notes: [
      "Le chapitre V est écrit : derrière la Pieuvre-Buvard, une page de calligraphie, avec ses lignes d’écriture et ses grandes lettres pâles.",
      "Une lettrine attend dans son cadre rouge et or. Passe et repasse dessus pour la couvrir de feuille d’or : une fois dorée, elle s’illumine et frappe toute la page autour d’elle.",
      "Quatre ratures à la plume : le délié qui zigzague, la plume d’oie qui crache son encre, l’arabesque dont les boucles brûlent tant qu’elles sont fraîches, et la majuscule et sa couronne de fleurons.",
      "Au bout de la page t’attend le Grand Paraphe : il annonce sa signature en pointillés, puis la trace d’un seul trait, et fait tomber de gros points sur les i.",
      "Une valse au clavecin accompagne la plume, et le bestiaire gagne une cinquième page.",
      "Une fois la Pieuvre-Buvard battue, tu peux commencer directement au chapitre V."
    ] },
  { iteration: 9, date: '2026-10-13', title: 'Entre guillemets',
    notes: [
      "Trois mots de plus savent s’unir. GUILLEMETS + ITALIQUE = CITATION : une phrase entre guillemets traverse la page, frappe tout ce qu’elle croise et coupe la parole aux traits rouges.",
      "PLUME + ENCRE = CALLIGRAPHIE : tu écris en marchant, en pleins et en déliés, et ton sillage brûle les ratures qui marchent dessus.",
      "LUNE + FEU = LUNE ROUSSE : tes lunes s’embrasent et mettent le feu à tout ce qu’elles cognent.",
      "Le bestiaire a une dernière page : le carnet des unions. Chaque mot composé que tu choisis y est rangé pour de bon ; les autres attendent, avec un indice.",
      "L’écran titre et la fin de partie comptent tes unions."
    ] },
  { iteration: 10, date: '2026-10-14', title: 'La page de garde',
    notes: [
      "Le chapitre VI est écrit : derrière le Grand Paraphe, la page de garde du cahier, en papier marbré, avec son étiquette « Nom : Inachevé ».",
      "Un sceau de cire t’attend sur la page : ramasse-le et porte-le jusqu’à l’ex-libris. Si une rature te touche en chemin, tu le lâches !",
      "Chaque sceau porte l’emblème d’une page déjà écrite : la plume, la croche, le compas, l’ancre, la lettrine… et la goutte d’encre, c’est toi.",
      "Quatre ratures de reliure : la marbrure qui tourne, le signet qui fait claquer son ruban, le peigne qui trace des sillons d’encre et le tampon qui saute pour marquer « VU ».",
      "Au bout du cahier t’attend le Cartable : il lance sa trousse, balaie la page de ses bretelles et saute pour retomber sur toi. La musique ? « Au clair de la lune », à la boîte à musique.",
      "Les citations parlent maintenant la langue de chaque page : « do, ré, mi » sur la portée, « X marque l’endroit » sur la carte…"
    ] },
  { iteration: 11, date: '2026-10-14', title: 'Le devoir du jour',
    notes: [
      "Chaque jour, un nouveau devoir : une page du cahier tirée de la date, la même pour tout le monde, avec les mêmes mots au départ.",
      "Le devoir a sa consigne (pas de pâtés, courant d’air, brouillard de gomme, interligne double…) et son coup de pouce (pluie de lettrines, page propre, grand aimant…).",
      "À la fin, la maîtresse rend la copie : une note sur 20 entourée au stylo rouge, et une appréciation. Ta meilleure note du jour reste épinglée sur l’écran titre.",
      "Lance le devoir avec la touche J, ou le bouton « Devoir du jour ». On peut le refaire autant de fois qu’on veut.",
      "Nouveau réglage « Vitesse » (bouton ou touche V) : le jeu peut tourner à 80 % ou 60 %, pour respirer un peu.",
      "Un bouton « Retour au titre » (ou la touche T) apparaît en pause et en fin de partie."
    ] },
  { iteration: 12, date: '2026-10-16', title: 'Cent lignes',
    notes: [
      "Le premier chapitre a enfin son exploit : des lignes à copier. Une phrase de punition s’écrit en pointillés sur la page.",
      "Recopie-la de gauche à droite en passant dessus. La plume a son rythme : si tu cours trop vite, elle ne suit plus.",
      "Attention aux gommes : elles effacent ce que tu as déjà écrit, et il faut le recopier.",
      "Ligne finie : la réglure balaie la page au-dessus et au-dessous de la phrase, des lettrines dorées tombent, et la phrase reste écrite sur le cahier.",
      "Nouvelle consigne pour le devoir du jour : « écrire en miroir », où la gauche et la droite sont inversées. Au chapitre I, ce sont les lignes copiées qui font la note."
    ] },
  { iteration: 13, date: '2026-10-16', title: 'Le cahier de brouillon',
    notes: [
      "Le premier cahier est plein : derrière la page de garde s’ouvre un deuxième cahier, le cahier de brouillon, couvert de calculs barrés et de petits dessins.",
      "Une partie de morpion se dessine sur la page. Reste un instant dans une case pour y poser ton O ; les X répondent au stylo rouge. Trois O alignés, et toute la page tremble !",
      "Quatre ratures de brouillon : le trombone qui bondit, la tache de café qui renverse des flaques collantes, le taille-crayon qui mange tes lettres et le blanco qui déroule son ruban brûlant.",
      "Au bout du brouillon t’attend le Stylo Rouge : il entoure les fautes, barre la page de trois traits et referme sur toi un grand zéro… dont il faut trouver l’ouverture.",
      "La musique ? « Frère Jacques », en canon. Le bestiaire gagne une septième page, et le devoir du jour peut maintenant tomber sur le brouillon."
    ] },
  { iteration: 14, date: '2026-10-19', title: 'La photocopieuse',
    notes: [
      "Clac, clac… Une photocopieuse s’est égarée dans le cahier. Vers 1:40, elle débarque sur chaque page, même au brouillon.",
      "Elle soulève son capot, annonce une bande de page en pointillés verts, puis la balaie de sa lumière : chaque rature prise dedans est photocopiée. Les copies sont plus pâles, plus fragiles, et portent un petit « bis ».",
      "Et si c’est toi qui passes dans la lumière ? Elle imprime une copie grise de la goutte, qui te suit et tire avec toi pendant douze secondes. À toi de choisir : fuir la lumière, ou plonger dedans.",
      "Après chaque passage, elle crache ses feuilles en éventail. Biffe-la : bourrage papier, et toutes ses copies s’effacent d’un coup. Sinon, à court de papier, elle finit par s’en aller.",
      "L’écran de fin compte maintenant tes photocopies."
    ] },
  { iteration: 15, date: '2026-10-19', title: 'Le cahier de vacances',
    notes: [
      "Le brouillon est plein : derrière le Stylo Rouge s’ouvre un troisième cahier, le cahier de vacances, couvert d’exercices en couleurs (relie les points, mots croisés, devinettes…).",
      "Un vrai labyrinthe s’imprime sur la page. Ses murs t’arrêtent, mais les ratures, elles, passent par-dessus ! Entre par « entrée », ressors par « sortie » : le soleil d’été balaie alors toute la page.",
      "Quatre ratures d’été : le coquillage qui roule, le pointillé (des points à relier, seule la tête craint tes gouttes), le ballon de plage qui rebondit sur les murs et le cornet de glace qui lance sa boule là où tu vas.",
      "Au bout des vacances t’attend le Grand Soleil : rayons qui tournent, marée qu’on ne traverse que par la bouée, et coucher de soleil où la page entière plonge dans la nuit.",
      "La musique ? Une petite chanson de plage au ukulélé. Le bestiaire gagne une huitième page, et le devoir du jour peut tomber sur le cahier de vacances."
    ] },
  { iteration: 16, date: '2026-10-20', title: 'Le bureau',
    notes: [
      "Nouveau : le bureau ! Les trois cahiers sont posés sur un vieux pupitre d’écolier, avec un onglet de couleur pour chaque page. Touche Tab (ou le bouton « Le bureau ») pour l’ouvrir.",
      "La goutte d’encre saute d’onglet en onglet, et chaque onglet joue la musique de sa page : la portée, la valse, « Frère Jacques », la chanson de plage…",
      "Chaque page débloquée révèle une phrase de l’histoire de la goutte. Lues dans l’ordre, elles racontent tout le cahier.",
      "Le bureau garde tes records : combien de fois tu as battu chaque patron, et en combien de temps au mieux. Une étoile dorée marque les pages gagnées.",
      "Le devoir du jour est punaisé sur le bureau, à côté d’une place vide… pour un quatrième cahier ?"
    ] },
  { iteration: 17, date: '2026-10-20', title: 'La rentrée',
    notes: [
      "Les vacances sont finies : derrière le Grand Soleil s’ouvre un quatrième cahier, tout neuf. Le chapitre IX se joue au dos de sa couverture, là où sont imprimées les tables de multiplication.",
      "Nouveau : le calcul mental ! Une ardoise pose une multiplication, et les réponses flottent dans des bulles autour d’elle. Touche la bonne : toute la page est frappée. Une mauvaise ? « Faux ! », et des chiffres s’échappent.",
      "Quatre ratures de calcul : le chiffre qui trottine, le signe fois qui tire en croix, le signe égal qui lance ses deux traits, et la retenue qui saute sur les autres ratures pour les rendre plus solides.",
      "Au bout de la rentrée t’attend le Boulier : des rangées de perles où une seule tringle est vide, des billes qui tombent du ciel, et une grande table de Pythagore dont la ligne et la colonne s’allument sous tes pieds.",
      "La musique ? Une petite marche de rentrée au glockenspiel, avec la cloche de l’école. Le bureau accueille le cahier neuf, et le bestiaire gagne une neuvième page."
    ] },
  { iteration: 18, date: '2026-10-21', title: 'L’agrafeuse',
    notes: [
      "Clac ! Une deuxième machine s’est échappée du bureau : l’agrafeuse. Vers 2:20, elle débarque sur chaque page, au brouillon comme dans le devoir du jour.",
      "Elle ouvre la mâchoire, montre deux rails de pointillés rouges… puis tire trois agrafes d’affilée. Une agrafe qui te touche te cloue à la page : débats-toi dans tous les sens, ou fais un pâté, pour t’arracher.",
      "Les agrafes qui ratent se plantent dans le papier. La première rature qui marche dessus reste clouée sur place un bon moment : à toi d’attirer les ratures sur le chemin des agrafes.",
      "Biffe-la, et elle lâche une dernière rafale : toutes les ratures autour d’elle sont agrafées à la page d’un seul coup.",
      "Le bestiaire ouvre une page pour les rares : les machines égarées qui n’appartiennent à aucun chapitre. La photocopieuse y a enfin son croquis, l’agrafeuse aussi."
    ] },
  { iteration: 19, date: '2026-10-21', title: 'La récré',
    notes: [
      "Driiing ! Derrière le Boulier, le cahier neuf s’ouvre sur le chapitre X : la récré. La page est restée par terre dans la cour, sur le bitume, couverte de dessins à la craie.",
      "Nouveau : la marelle ! Elle se dessine près de toi avec un caillou dans une case. Saute de la Terre jusqu’au Ciel, case après case, sans jamais marcher sur le caillou : au Ciel, toute la cour est frappée. Un pâté, c’est un saut : il passe par-dessus les cases.",
      "Quatre ratures de récré : le calot qui ne sait pas freiner, la toupie qui crache en spirale, la corde à sauter qu’on franchit d’un pâté quand elle frappe le sol, et l’avion en papier qui vise puis pique.",
      "Au bout de la récré t’attend le Grand Sifflet : des ondes de sifflet où il faut trouver l’ouverture, la balle au prisonnier… et « un, deux, trois, soleil ! ». Quand il se retourne, tout le monde se fige : toi aussi, ne touche plus à rien !",
      "La musique ? Une comptine de cour à la flûte, avec un jeu de mains. Sur le bureau, le cahier neuf a maintenant deux onglets, et la touche 0 ouvre directement la page X."
    ] },
  { iteration: 20, date: '2026-10-22', title: 'Le cahier de poésie', notes: [
      "Un cinquième cahier arrive sur le bureau : le cahier de poésie. Au chapitre XI, un dessin aux crayons de couleur à gauche, un poème recopié à droite.",
      "Nouveau : les rimes ! Des fiches sont posées face cachée sur la page. Marche dessus pour les retourner deux par deux : LUNE et PLUME riment, elles restent ouvertes ; GOMME et CHAT, non… et deux vers s’échappent.",
      "Toutes les paires trouvées, le poème est récité : ses mots s’envolent en couronne et frappent toute la page, puis il reste recopié sur le cahier.",
      "Quatre ratures de poésie : le ver en béret qui avance en accordéon, les rimes jumelles qui se répondent à travers toi, le point d’exclamation qui tombe de tout son long, et le corbeau qui lâche son fromage (une fois tombé, ramasse-le : miam !).",
      "Au bout du cahier t’attend le Grand Alexandrin : ses douze pieds qui marchent sur la page, ses rimes croisées, A, B, A, B… et sa césure qui coupe la page en deux.",
      "La musique ? Une berceuse à la harpe. Les citations parlent maintenant la langue des pages VII à XI, et la touche à droite du 0 ouvre directement la page XI."
    ] },
  { iteration: 21, date: '2026-10-22', title: 'Le cahier de textes', notes: [
      "Un sixième cahier arrive sur le bureau : le cahier de textes. Au chapitre XII, l’emploi du temps de la semaine est collé à gauche, les devoirs à faire sont écrits à droite.",
      "Driiing ! Toutes les 36 secondes, la cloche sonne et la matière change : calcul, musique, récré, géométrie, poésie… Les ratures de la page changent avec elle, et la musique aussi.",
      "Nouveau : à chaque heure, un devoir s’écrit dans le cahier de textes. Biffe les ratures surlignées (elles sont plus fragiles), puis va cocher la case : toute la page est frappée. Si la cloche sonne avant, le devoir est oublié.",
      "Deux ratures à soi : le réveil qui tremble puis sonne, et la cocotte en papier qui s’ouvre en quatre… et pince.",
      "À 16 h 30 t’attend la Grande Horloge : ses aiguilles qui balaient la page, ses douze heures qui se referment sur toi (sors par celle qui manque !), et sa sonnerie qui fait venir la matière suivante.",
      "Sur le bureau, la touche « = » (deux à droite du 0) ouvre directement la page XII, et la feuille du devoir du jour a retrouvé son titre en entier."
    ] },
  { iteration: 22, date: '2026-10-23', title: 'La perforatrice', notes: [
      "Clac ! Une troisième machine s’est échappée du bureau : la perforatrice. Vers 1:00, elle débarque sur chaque page, au brouillon comme dans le devoir du jour.",
      "Elle lève son levier, vise la goutte (un cercle de pointillés rouges)… puis saute et retombe dessus en perçant deux trous dans la page. Le rond de papier s’envole en confetti.",
      "Par les trous, on voit le bois du pupitre. La goutte s’arrête au bord (un pâté saute par-dessus), mais les ratures qui marchent dessus tombent à travers la page ! À toi de les attirer.",
      "Biffe-la, et sa dernière perforation troue la page sous toutes les ratures autour d’elle : elles tombent d’un coup. Au bout d’un moment, une rustine vient reboucher chaque trou.",
      "Le devoir du jour a une nouvelle consigne, « Feuille perforée » : la perforatrice arrive dès 0:20, et revient toujours. La page des rares du bestiaire a son troisième croquis."
    ] },
  { iteration: 23, date: '2026-10-23', title: 'Les bons points', notes: [
      "Comme à l’école : chaque exploit rapporte maintenant des bons points. Un refrain chanté, un trésor déterré, un calcul juste, trois dictées complètes, un nouveau croquis… et trois d’un coup quand un patron tombe.",
      "Dix bons points font une image ! Douze vignettes peintes à la gouache sont à gagner : le hibou savant, la montgolfière, le phare, la baleine, le moulin… Chacune bouge un peu, si on la regarde bien.",
      "Les images se rangent à la toute dernière page du bestiaire, « Mes images ». Touche I pour y aller directement, depuis l’écran titre ou la pause.",
      "Une petite étoile dorée glisse sur le bord de la page à chaque bon point gagné, avec dix étoiles pour savoir où tu en es. Les bons points sont gardés d’une partie à l’autre.",
      "La copie de fin de partie compte aussi les bons points gagnés pendant la partie."
    ] },
  { iteration: 24, date: '2026-10-25', title: 'Le carnet de correspondance', notes: [
      "Un septième cahier arrive sur le bureau : le carnet de correspondance. Au chapitre XIII, ses cases imprimées (« Mot des parents », « Absences et retards »…) sont déjà remplies à la main.",
      "Nouveau : des mots à faire signer ! Un mot de l’école se pose sur la page. Reste près de lui et la plume des parents le signe, trait après trait. Une fois signé, toute la page est frappée.",
      "Mais les ratures ont vu le mot, elles aussi : chacune qui le touche y fait un pâté, et la signature recule. Défends-le ! Un mot signé sans un seul pâté frappe encore plus fort.",
      "Deux nouvelles ratures : le bâton de colle, qui laisse des flaques où l’on avance deux fois moins vite, et l’enveloppe, qui s’ouvre et t’écrit trois lettres d’un coup.",
      "À 3:00 t’attend le Grand Tampon du directeur : il saute et retombe là où tu es (sors de son ombre !), éclabousse la page d’encre violette et t’envoie « LU ET APPROUVÉ », lettre par lettre.",
      "Le carnet a sa musique, une valse à l’accordéon, et sa page au bestiaire. Chaque mot signé rapporte un bon point."
    ] },
  { iteration: 25, date: '2026-10-26', title: 'Le voisin de table', notes: [
      "Touche N (ou bouton « Voisin ») : un voisin de table s’assied à côté de toi. C’est une goutte d’encre verte, avec un épi sur la tête, et il te suit de page en page.",
      "Sa plume tire toute seule sur les ratures. Il se met aussi en travers des coups qui te visent : il les arrête… et reste étourdi un moment, avec des étoiles autour de la tête.",
      "Quand il ne te reste que deux cœurs, il vient t’en prêter un (une fois de temps en temps, il n’en a pas tant que ça).",
      "Jouer à deux sur le même clavier : en mode « à deux », tu joues avec ZQSD et un ami dirige le voisin avec les flèches. S’il lâche les flèches un moment, le voisin rejoue tout seul.",
      "Il papote, aussi : « Copie pas sur moi ! ». Le devoir du jour, lui, se fait toujours seul, et la copie de fin dit ce que ton voisin a biffé."
    ] },
  { iteration: 26, date: '2026-10-27', title: 'Le bulletin', notes: [
      "Chapitre XIV : le bulletin de fin d’année, promis dans la marge du carnet de correspondance. Un huitième cahier rejoint le bureau, bleu comme les vrais bulletins.",
      "Contrôle surprise ! Cinq ratures deviennent des questions, entourées et numérotées au stylo rouge. Tu as vingt secondes pour les biffer toutes, et chaque coup reçu coûte trois points.",
      "Ta note s’écrit au stylo rouge dans le bulletin imprimé sur la page, avec une appréciation. Au-dessus de la moyenne, une onde balaie les ratures et la mention reste tamponnée ; à 16 et plus, un cœur en prime.",
      "Deux nouvelles ratures : le zéro pointé, qui vise puis roule tout droit, et la note sur vingt, qui se coupe en deux notes sur dix quand on la biffe.",
      "Le Grand Bulletin s’ouvre en grand pour lancer ses notes en éventail et des murs de « peut mieux faire » : il faut passer par le trou. En colère, il convoque le conseil de classe.",
      "Une marche de distribution des prix accompagne la page, et le bestiaire gagne une quatorzième page."
    ] },
  { iteration: 27, date: '2026-10-27', title: 'Le taille-crayon électrique', notes: [
      "Vrrrr ! Une quatrième machine s’est échappée du bureau : le taille-crayon électrique, grand frère branché de celui du brouillon. Vers 0:35, il débarque sur chaque page, son fil arraché traînant derrière lui.",
      "Quand son voyant passe au rouge, il aspire tout ce qui traîne autour de lui : les lettres, les ratures… et toi. Un pâté t’arrache à son souffle.",
      "Les ratures aspirées sont taillées en copeaux et remplissent son tiroir transparent. Quand il est plein, il le vide en crachant une couronne de copeaux.",
      "Tes gouttes d’encre sont aspirées, elles aussi : tire dans le tourbillon, elles frappent deux fois plus fort. Biffé, il rend en fontaine toutes les lettres qu’il a mangées, avec un bon point.",
      "Le devoir du jour a une nouvelle consigne, « Crayons à tailler », et la page des rares du bestiaire son quatrième croquis. Ton voisin de table, lui, n’aime pas du tout être aspiré."
    ] },
  { iteration: 28, date: '2026-10-28', title: 'La kermesse', notes: [
      "Chapitre XV : c’est la fête de fin d’année ! Un neuvième cahier, couleur de soleil, rejoint le bureau. La page est couverte de guirlandes de fanions, de confettis et du programme de la fête.",
      "Un chamboule-tout s’installe près de toi. Approche-toi : ta plume vise les boîtes. Chaque boîte touchée s’envole, fait tomber celles du dessus et roule à travers la page en bousculant les ratures.",
      "Toutes les boîtes par terre avant que le stand ferme ? Gagné : un moulinet de papier tourne autour de toi et fauche les ratures pendant quinze secondes (et parfois un cœur en prime).",
      "Deux nouvelles ratures : les canards de la pêche, qui vont par quatre en file indienne derrière leur chef couronné, et la course en sac, qui bondit vers toi et retombe dans un grand « boum ».",
      "À 3:00, le Grand Manège tourne en lançant des lettres en spirale. Quand le pompon descend, attrape-le : un tour gratuit, et le manège s’arrête avec le tournis. Une polka à l’orgue de barbarie accompagne la fête."
    ] },
  { iteration: 29, date: '2026-10-28', title: 'Le coloriage magique', notes: [
      "Sur toutes les pages, un coloriage magique s’imprime près de toi vers 0:20 : un dessin au crayon avec ses zones numérotées, sa légende, et trois crayons de couleur posés autour.",
      "Ramasse un crayon, puis reste dans les zones de son numéro : les traits de couleur les remplissent peu à peu. Le numéro du crayon que tu tiens est surligné ; une zone d’une autre couleur te le rappelle.",
      "Tout colorié avant que la gomme passe ? Le dessin prend vie ! Le poisson rouge nage autour de toi et croque les ratures, le papillon sème son pollen sur les plus proches, le soleil lance ses rayons sur toute la page.",
      "Chaque coloriage réussi fait trembler les ratures alentour, reste imprimé en couleur sur la page, rapporte un bon point, compte comme exploit au devoir du jour, et rend un cœur une fois sur deux.",
      "Trois dessins se suivent, toujours dans le même ordre : le poisson, le papillon, puis le soleil. Ton voisin de table, lui, trouve qu’ils sont trop beaux."
    ] },
  { iteration: 30, date: '2026-11-23', title: 'La veillée', notes: [
      "Un dixième cahier arrive sur le bureau : le carnet de colo, avec ses sapins au crayon, sa tente et le planning de la semaine. La note de marge « les grandes vacances ? » a enfin sa réponse : le chapitre XVI, la colo.",
      "Vers 0:25, puis toutes les cinquante secondes, la nuit tombe : c’est la veillée. La page s’assombrit, seule ta lumière éclaire autour de toi, et des étoiles filantes traversent le ciel.",
      "Huit lucioles s’allument dans le noir. Attrape-les : elles vont dans ton bocal, et ta lumière grandit. Bocal plein (ou au lever du jour), tu l’ouvres et les lucioles foncent sur les ratures. Un bocal plein rend un cœur et rapporte un bon point.",
      "Deux nouvelles ratures : le moustique, qui s’arrête, vise et pique en piqué (la nuit, ils sortent en nombre), et le hérisson, qui se roule en boule, hérisse ses piquants et les lance tout autour.",
      "À 3:00, la Grande Ourse descend du ciel, une constellation avec son morceau de nuit : pluie d’étoiles filantes, étoiles qui s’allument en cercle autour de toi avant de foncer, et une berceuse en « z ». Avec elle, la nuit dure jusqu’au matin.",
      "Une berceuse originale à la guitare, avec des grillons, accompagne la page, et la Grande Ourse a sa case au bestiaire."
    ] },
  { iteration: 31, date: '2026-11-24', title: 'Le jeu de l’oie', notes: [
      "Sur toutes les pages, vers 0:40, un petit jeu de l’oie s’imprime à côté de toi : une spirale de cases, un pion goutte d’encre et un gros dé posé tout près.",
      "Fonce dans le dé : il part en roulant à travers les ratures, les bouscule et les cogne, puis s’arrête sur un nombre. Avec un pâté, il roule encore plus loin.",
      "Ton pion avance d’autant de cases. Sur une case de l’oie, il avance encore du même nombre ; le pont le fait sauter plus loin, le labyrinthe le fait reculer.",
      "Arrivé au centre ? L’oie s’envole : une grande oie de papier en écharpe rouge traverse la page en fauchant les ratures. Un cœur, un bon point, et un exploit pour le devoir du jour.",
      "La vidéo de l’itération 30 n’a pas pu être tournée (la machine qui filme avait changé) : c’est réparé, le tournage reprend."
    ] },
  { iteration: 32, date: '2026-11-25', title: 'La farandole', notes: [
      "Un onzième cahier arrive sur le bureau, couleur brique, avec sa cloche : le dernier jour d’école. La note de marge « le dernier jour ? » a enfin sa réponse : le chapitre XVII.",
      "La dernière page du cahier se remplit de dédicaces : les copains de la classe arrivent un à un et te demandent : « Je peux écrire dans ton cahier ? » Va les voir avant qu’ils repartent !",
      "Chaque copain écrit son petit mot sur la page, puis te suit en farandole et tire sur les ratures avec sa plume. Attention : une rature qui le bouscule, et il lâche ta main.",
      "Six copains dans la file ? C’est la ronde ! Ils tournent autour de toi en se donnant la main, renversent les ratures et arrêtent les coups. À la fin : « Bonnes vacances ! », un cœur et un bon point.",
      "Deux nouvelles ratures : le chewing-gum, qui souffle des bulles et colle aux pattes, et la feuille volante, qui file tout droit quand souffle le courant d’air.",
      "À 3:00, le Grand Tableau se décroche du mur : volées de craies, brosse qui fonce, et cercles de craie qui crissent (passe par le trou !). Une chanson du dernier jour, avec claquements de mains, accompagne la page."
    ] },
  { iteration: 33, date: '2026-11-25', title: 'Le tampon dateur',
    notes: [
      "Tchac ! Une cinquième machine s’est échappée du bureau : le tampon dateur. Vers 1:20, il débarque sur chaque page, son gros bouton rouge plein d’yeux.",
      "Il vise la goutte, saute… et retombe de tout son poids. Un cadre en pointillés annonce le coup : sors-en vite, ou fais un pâté !",
      "Tout ce qu’il tamponne reste figé à la date du jour : les ratures datées ne bougent plus et prennent plus cher, les lettres datées comptent double. Attire les ratures sous son cadre !",
      "Il avance d’un jour à chaque coup, et ses empreintes violines restent un moment sur la page. Biffé, son dernier coup de tampon date toute la foule autour de lui.",
      "Le devoir du jour a une nouvelle consigne, « Tout est daté », et la page des rares du bestiaire son cinquième croquis. Ton voisin de table n’aime pas du tout qu’on lui tamponne le front."
    ] },
  { iteration: 34, date: '2026-11-26', title: 'La classe de neige', notes: [
      "Un douzième cahier arrive sur le bureau, bleu glacier, avec son flocon : la classe de neige. La note de marge « une classe de plus ? » a sa réponse : le chapitre XVIII.",
      "Il neige sur la page, et le papier est semé de plaques de verglas : dessus, tout glisse. La goutte comme les ratures ! Sers-t’en pour les semer.",
      "Une boule de neige t’attend : pousse-la, elle roule devant toi et grossit. Bien ronde, amène-la dans le rond « ici ». Trois boules (le ventre, le buste, la tête) font un bonhomme de neige.",
      "Le bonhomme prend vie, avec son bonnet, son écharpe et son nez en carotte : il lance des boules de neige sur les ratures, puis fond doucement. Un cœur et un bon point pour toi.",
      "Deux nouvelles ratures : le flocon, qui tourne de plus en plus vite et éclate en étoile de glace, et la boule de neige, qui grossit en roulant et se casse en deux.",
      "À 3:00, la Grande Moufle descend la piste : boules en éventail, claque à plat sur le rond annoncé, et avalanches à traverser par le trou. Une chanson de neige, avec ses grelots, accompagne la page."
    ] },
  { iteration: 35, date: '2026-11-27', title: 'Le cerf-volant', notes: [
      "Sur toutes les pages, vers 0:55, un cerf-volant tombe à côté de toi, avec sa bobine et sa queue à nœuds de surligneur. Il est découpé dans la page où tu joues : un bout de portée, de carte au trésor, de papier millimétré…",
      "Ramasse-le, puis cours face au vent : une flèche te montre la direction, et elle devient verte quand tu cours du bon côté. Le vent tourne de temps en temps !",
      "Si tu t’arrêtes, ou si tu cours avec le vent dans le dos, il redescend… et finit par piquer du nez. Une rature qui te touche fait détendre le fil.",
      "En vol, il se balance au bout de son fil, et lui comme sa queue fauchent les ratures qu’ils touchent. Assez de ciel, et il touche les nuages : un grand looping autour de toi balaie la page, avec un cœur et un bon point en prime.",
      "Sur le bureau, les douze cahiers ne tenaient plus sur une ligne : ils sont maintenant rangés sur deux étagères, bien plus lisibles, avec la place vide d’un treizième cahier."
    ] },
  { iteration: 36, date: '2026-11-27', title: 'Le cahier de sciences', notes: [
      "La place vide du bureau est prise : un treizième cahier, vert tendre avec sa feuille, le cahier de sciences. Chapitre XIX : une page d’observation avec des feuilles d’herbier scotchées, le cycle de l’eau et la métamorphose de la grenouille dessinés au crayon.",
      "L’expérience du jour : faire pousser un haricot dans le coton. Ramasse l’arrosoir, remplis-le sous le petit nuage de pluie qui se promène, puis arrose le bocal. Attention : si une rature te touche, l’eau se renverse !",
      "Trois arrosages : une racine, deux feuilles… et le haricot magique pousse jusqu’au ciel. Ses lianes fouettent les ratures autour de lui, avec un cœur et un bon point pour toi.",
      "De nouvelles ratures : le têtard, qui frétille et, si on le laisse grandir, devient une grenouille qui saute là où tu vas ; et le pissenlit, qui souffle ses aigrettes en éventail, même quand on le biffe.",
      "À 3:00, la Grande Loupe se penche sur la page. Sous son verre, tout est vraiment grossi ! Elle concentre le soleil en un point qui brûle, grossit les ratures qu’elle regarde et lance des reflets. Une petite chanson de printemps, avec ses oiseaux, accompagne la page."
    ] },
  { iteration: 37, date: '2026-11-27', title: 'Le scoubidou', notes: [
      "Sur toutes les pages, vers 1:05, un paquet de fils de scoubidou tombe à côté de toi : deux couleurs de plastique, comme ceux qu’on tresse à la récré.",
      "Ramasse-les : un long fil tressé se déroule derrière toi, partout où tu passes. Une rature qui te touche l’emmêle : il perd du temps, et son vieux bout casse !",
      "Cours en rond : quand ton fil se recroise, la boucle se ferme et serre tout ce qu’elle entoure. Les ratures prises dans le nœud restent ficelées un moment, et plus elles sont nombreuses, plus elles prennent cher.",
      "Trois nœuds pleins, et le scoubidou est fini : il claque tout autour de toi et balaie la page. Un cœur et un bon point en prime.",
      "Le devoir du jour a un nouveau coup de pouce, « Fils de scoubidou », qui les fait tomber dès 0:15. Ton voisin de table en voudrait bien un pour son cartable."
    ] },
  { iteration: 38, date: '2026-11-30', title: 'La bibliothèque', notes: [
      "Un quatorzième cahier arrive sur le bureau, couleur prune avec son livre ouvert : la bibliothèque. Chapitre XX : une page de vieux papier avec ses étagères dessinées au crayon, le coin lecture et son tapis rond, et le panneau « Chut ! ».",
      "Des livres traînent par terre, chacun avec une grande lettre sur le dos. Ramasse-les un par un et range-les dans la bonne case de l’étagère : A–H, I–P ou Q–Z. Attention : si une rature te touche, ton livre tombe.",
      "Les trois livres rangés, un livre animé s’ouvre devant l’étagère : un château de papier se déplie, la lune se lève, et « il était une fois… ». Les ratures qui écoutent l’histoire s’endorment : lentes, et plus fragiles. Un cœur et un bon point en prime.",
      "De nouvelles ratures : le marque-page, qui glisse sous la page et jaillit là où tu étais ; le livre volant, qui s’ouvre en grand et claque ses pages vers toi ; et le mouton de poussière, qui gonfle… atchoum !",
      "À 3:00, le Grand Dictionnaire s’ouvre en grand. Il lance ses mots, fait tourbillonner ses pages et dit « CHUT ! » : dans le cercle, ta plume se tait, il faut en sortir pour tirer. Une petite boîte à musique accompagne toute la page."
    ] },
  { iteration: 39, date: '2026-12-01', title: 'La calculatrice',
    notes: [
      "Bip bip ! Une sixième machine s’est échappée du bureau : la calculatrice. Vers 2:00, elle débarque sur chaque page, avec son panneau solaire et deux yeux sur son petit écran.",
      "Elle tape un nombre sur ses touches… et l’affiche en grand sur la page, en chiffres à bâtons comme sur son écran. Les bâtons qui vont s’allumer clignotent en pointillés : sors-en vite !",
      "Un bâton allumé fait mal à la goutte, mais il divise aussi par deux les ratures qui se trouvent dessous. Les plus petites n’y survivent pas : attire-les dans les chiffres !",
      "D’abord un chiffre, puis deux, puis trois côte à côte. Biffée, elle affiche 0,7734… puis se retourne : hELLO ! Elle dit bonjour, et toutes les ratures autour sont divisées par deux.",
      "Nouveau bon point « sans faute » : bats le patron d’une page sans prendre un seul coup. Et au devoir du jour, une nouvelle consigne : « Calculatrice autorisée »."
    ] },
  { iteration: 40, date: '2026-12-01', title: 'Le secrétariat',
    notes: [
      "Un quinzième cahier gris ardoise arrive sur le bureau : le secrétariat de l’école. Chapitre XXI : un papier à en-tête à petits carreaux, les casiers du courrier, une pendule bloquée sur 3 heures et un vieux téléphone à cadran. C’est d’ici que s’échappaient toutes les machines.",
      "Une machine à écrire se pose sur la page, avec un clavier géant. Marche sur les touches, dans l’ordre, pour taper le mot : clac, clac… ding ! Le retour du chariot balaie toute la ligne d’un grand trait qui biffe les ratures. Un cœur et un bon point en prime.",
      "De nouvelles ratures : l’élastique, qui se tend et se tire tout seul ; le rouleau de scotch, qui déroule un ruban collant (il colle aussi les ratures : attire-les dessus) ; et le bloc de post-it, dont les petits mots se collent… sur ton écran. Un pâté les décolle tous.",
      "À 3:00, le Grand Classeur ouvre ses anneaux. Il lance ses intercalaires de toutes les couleurs, referme ses anneaux autour de toi (sors du cercle avant le « clac ! »), et crie « Secrétariat ! » pour appeler les six machines à la rescousse, une à une.",
      "Quarantième passage : une petite musique de bureau, au rythme d’une machine à écrire, accompagne toute la page."
    ] },
  { iteration: 41, date: '2026-12-06', title: 'La bonne aventure',
    notes: [
      "Sur toutes les pages, vers 1:15, une cocotte en papier tombe à côté de toi. Pas celle du cahier de textes qui pince : celle-ci est gentille, elle dit la bonne aventure.",
      "Ramasse-la et choisis une couleur en marchant dessus. La cocotte l’épelle en s’ouvrant et se fermant, « R, O, U, G, E », puis c’est à toi de choisir un chiffre.",
      "Huit rabats, huit prédictions, mélangées à chaque cocotte : une pluie de lettrines d’or, un cœur, le temps qui s’arrête, la course du vent, la plume qui écrit deux fois plus vite, une fête de confettis qui balaie la page…",
      "… un gage (« tourne trois fois sur toi-même », et ta plume tire tout autour), et le jeu de mots de la fin : « Une cocotte viendra te voir ! » Un petit oiseau en papier plié vient alors tourner autour de toi et donner des coups de bec aux ratures.",
      "Le devoir du jour a un nouveau coup de pouce, « Cocotte bavarde ». Chaque bonne aventure rapporte un bon point, et ton voisin de table a toujours son avis sur la couleur à choisir."
    ] },
  { iteration: 42, date: '2026-12-07', title: 'La cantine',
    notes: [
      "Midi sonne : un seizième cahier rouge brique arrive sur le bureau, la cantine. Chapitre XXII : une toile cirée à carreaux, les longues tables et leurs bancs, l’horloge bloquée sur midi et l’ardoise du menu du jour, écrite à la craie. La marge du secrétariat l’avait promise !",
      "Le tapis du self se pose sur la page et les assiettes défilent. L’ardoise dit le menu : une entrée, un plat, un dessert. Marche sur les bonnes assiettes quand elles passent pour remplir ton plateau.",
      "Plateau complet : « Bon appétit ! », un cœur… et coup de sifflet : « En rang deux par deux ! » Les ratures alentour se mettent en rang, se donnent la main et restent sages un moment. Sages, mais plus fragiles.",
      "De nouvelles ratures : la cosse, qui crache des petits pois qui rebondissent sur les bords de la page ; la purée, qui lance sa sauce en cloche (sors du rond, et gare aux flaques qui collent) ; et le pot de yaourt, dont l’opercule revient comme un boomerang.",
      "À 3:00, la Grande Marmite sort de la cuisine. Elle lance la soupe en couronne autour de toi, fait bouillir ses bulles en spirale, et son couvercle revient toujours. En colère, elle crie « À table ! ». Une petite polka de midi accompagne toute la page."
    ] },
  { iteration: 43, date: '2026-12-08', title: 'Le cache-cache',
    notes: [
      "Sur toutes les pages, vers 1:25, une gommette brillante vient te voir : « On joue à cache-cache ? » Une étoile jaune d’abord, puis un cœur rose, puis un rond bleu.",
      "Ta goutte ferme les yeux et compte jusqu’à dix, la page s’assombrit un peu… et la gommette se glisse sous la page. « Prête ou pas, j’arrive ! »",
      "Pas de flèche, pas de pointillés : seulement « tu gèles… tu refroidis… tu chauffes… tu brûles ! », un petit thermomètre et un bip qui s’accélère. Tout près, on voit la page se soulever et on l’entend pouffer.",
      "Trouvée : « Coucou ! », et tout ce qui traîne autour prend le choc. La gommette se colle sur ta goutte, puis c’est la suivante qui se cache, un peu plus loin.",
      "Les trois trouvées, un cœur, et toute la planche de gommettes s’envole : chacune se colle sur une rature, qui reste figée un moment comme une image dans un cahier.",
      "Ton voisin de table triche un peu et montre la cachette du doigt. Le devoir du jour a un nouveau coup de pouce, « Gommettes coquines », et chaque partie gagnée rapporte un bon point."
    ] },
  { iteration: 44, date: '2026-12-08', title: 'La classe verte',
    notes: [
      "Le car n° 3 dépose la classe à la ferme : un dix-septième cahier, vert pré, arrive sur le bureau. Chapitre XXIII : un pré plein de pâquerettes, la grange rouge, la mare aux canards, les bottes de foin et le champ labouré de M. Martin.",
      "Des moutons se sont échappés ! Ils ont peur de ta goutte et s’écartent quand tu approches : passe derrière eux pour les pousser jusqu’à l’enclos, et seulement par la barrière.",
      "Tous rentrés : « Bêêê ! », un cœur, et une onde de laine emmitoufle les ratures alentour, qui traînent la patte un bon moment.",
      "Les poules pondent des œufs : ramasse-les avant qu’ils n’éclosent, sinon un poussin en sort. Le jars broute… puis tend le cou et te court après. L’épouvantail tourne sur son bâton en lançant sa paille.",
      "À 3:00, la Grande Girouette descend du toit de la grange : ses « cocorico » font des ondes, son coup de vent te pousse à travers la page, et elle sème son grain aux quatre vents.",
      "Une gigue de ferme accompagne la page, avec une clochette de vache. Le bestiaire a une nouvelle page, et chaque troupeau rentré rapporte un bon point."
    ] },
  { iteration: 45, date: '2026-12-09', title: 'La partie de billes',
    notes: [
      "Sur toutes les pages, vers 1:35, un rond se trace à la craie sur un carré de terre battue, et cinq billes de verre tombent dedans. À côté t’attend un gros calot d’agate.",
      "On ne touche pas les billes avec les doigts : cours dans ton calot pour le lancer. Il part entre la direction du choc et celle de ta course, et un petit pointillé te montre où il va.",
      "Les billes s’entrechoquent pour de vrai : celles qui sortent du rond sont gagnées et sautent dans ta goutte. Ton calot, lui, cogne les ratures qu’il croise en roulant.",
      "Les cinq gagnées avant la sonnerie, un cœur, et le sac déborde : une pluie de douze billes part dans tous les sens et roule sur les ratures.",
      "Ton sac de billes se garde d’une partie à l’autre. Le devoir du jour a un nouveau coup de pouce, « Billes plein les poches », ton voisin de table donne ses conseils, et chaque partie gagnée rapporte un bon point."
    ] },
  { iteration: 46, date: '2026-12-09', title: 'Le potager',
    notes: [
      "Bottes aux pieds : un dix-huitième cahier, couleur terre, arrive sur le bureau. Chapitre XXIV : le jardin de l’école, avec sa cabane à outils, le tipi de haricots, la brouette, le tonneau d’eau de pluie et l’hôtel à insectes.",
      "Un carré de potager s’installe : marche sur chaque trou pour semer une graine. Carottes, radis, salade, tomates, poireaux et potiron poussent ensuite sous tes yeux.",
      "Mais les escargots et les chenilles ont faim ! Ils foncent sur tes semis pour les grignoter : biffe-les avant qu’ils ne mangent tout, puis récolte chaque légume mûr en passant dessus.",
      "Toute la récolte rentrée, un cœur, et le panier se renverse : chaque légume vole sur une rature et lui fait « bonk ! ».",
      "Nouvelles ratures : l’escargot dont la bave colle aux pattes, la taupe qui creuse sous la page et sort sous tes pieds, la chenille dont tout le corps pique. À 3:00, le Grand Potiron roule, crache ses pépins et fait jaillir ses vrilles.",
      "Une ballade sifflée accompagne la page, avec un oiseau dans le tipi. Le bestiaire a une nouvelle page, et chaque récolte rapporte un bon point."
    ] },
  { iteration: 47, date: '2026-12-10', title: 'Jacques a dit',
    notes: [
      "Sur toutes les pages, vers 1:45, un pantin de papier arrive à côté de toi : un chapeau en papier journal, des attaches dorées aux épaules, une ficelle à tirer. Il s’appelle Jacques et veut jouer à « Jacques a dit ».",
      "Il donne six ordres l’un après l’autre : cours à gauche, cours vers le haut, fais la statue, fais un pâté… et il les mime en même temps.",
      "Mais attention : on n’obéit que si « Jacques a dit » ! Deux pièges se glissent dans la partie. Quand il dit seulement « Cours à droite ! », surtout, ne cours pas à droite.",
      "Quatre bonnes réponses, et tu gagnes un cœur. Jacques se tourne alors vers les ratures : « Jacques a dit : les ratures, à cloche-pied ! » Elles sautent trois fois sur place, et chaque retombée leur fait mal. Sans faute, il te lance aussi cinq lettrines d’or.",
      "Le devoir du jour a un nouveau coup de pouce, « Jacques bavard », ton voisin de table te souffle des conseils, et chaque partie gagnée rapporte un bon point."
    ] },
  { iteration: 48, date: '2026-12-11', title: 'Le verger',
    notes: [
      "Panier au bras : un dix-neuvième cahier, rouge pomme, arrive sur le bureau. Chapitre XXV : le verger de l’école en automne, ses rangées de pommiers, ses feuilles mortes, l’échelle couchée dans l’herbe, les cagettes et la cabane à fruits.",
      "La cueillette : un grand pommier attend qu’on le secoue. Touche son tronc, et les pommes se détachent une à une. Leur ombre grandit sur l’herbe là où elles vont tomber : mets-toi dessous pour les attraper !",
      "Une pomme ratée se tale dans l’herbe… et parfois une guêpe en sort. Le panier plein, un cœur, et on en fait de la confiture : les ratures restent collées dedans, et ça leur fait mal.",
      "Nouvelles ratures : la guêpe qui fait du surplace puis pique tout droit, l’écureuil qui lance ses noisettes en cloche, et la pie voleuse qui chipe tes lettres et même une pomme de ton panier (biffe-la, elle rend tout).",
      "À 3:00, le Grand Pressoir sort de la cabane : il serre sa vis (sors du cercle rouge !), lance ses pommes qui éclatent en pépins et arrose tout de jus collant.",
      "Une ronde d’automne à six temps accompagne la page. Le bestiaire a une nouvelle page, et chaque panier plein rapporte un bon point."
    ] },
  { iteration: 49, date: '2026-12-11', title: 'Le tir à la corde',
    notes: [
      "Sur toutes les pages, vers 1:55, une grosse corde se pose dans l’herbe : un ruban rouge noué au milieu, et trois traits de craie en travers. Prends le bout… et les ratures accourent pour tirer à l’autre !",
      "« Oh… hisse ! » : tire en arrière, et fais un pâté pile sur chaque « hisse » pour donner un grand coup. Un rond doré se resserre sur ta goutte pour te dire quand. À contretemps, ça glisse !",
      "Chaque « hisse » réussi repousse aussi les ratures qui s’approchent : au bout de la corde, on ne peut plus esquiver, alors on garde le rythme.",
      "De temps en temps, elles tirent fort tous ensemble. Si le ruban passe ta ligne, toute l’équipe tombe à la renverse, l’une après l’autre, et voit trente-six chandelles. Gagné vite, cinq lettrines d’or en prime.",
      "Le devoir du jour a un nouveau coup de pouce, « Gros bras », ton voisin de table t’encourage, et chaque tir à la corde gagné rapporte un bon point.",
      "Réparations : le grand zéro du Stylo Rouge a retrouvé son ouverture (on peut de nouveau s’y faufiler), les griffonnages du cahier de brouillon réapparaissent, et les longs titres de fin tiennent dans l’écran."
    ] },
  { iteration: 50, date: '2026-12-14', title: 'L’atelier cuisine',
    notes: [
      "Cinquantième passage ! Tablier noué : un vingtième cahier, jaune beurre, arrive sur le bureau. Chapitre XXVI : l’atelier cuisine, sa nappe à carreaux, le four qui rougeoie, la fiche de la recette, la balance et de la farine partout.",
      "La recette : un grand saladier attend sur la nappe, et les ingrédients de la tarte aux pommes sont éparpillés autour. Rapporte-les un par un, dans l’ordre : la farine, le beurre, le sucre… La fiche, en haut à gauche, les raye au fur et à mesure.",
      "Attention, on porte l’ingrédient dans ses bras : au moindre coup, on le lâche par terre, et il faut retourner le chercher.",
      "La recette finie, la tarte part au four… et en ressort toute fumante, découpée en huit. Les huit parts s’envolent en étoile à travers les ratures : une part pour chacune ! Un cœur et un bon point en prime.",
      "Nouvelles ratures : le fouet qui tourne autour de toi et projette sa pâte en cercle, le sachet de farine qui gonfle avant de faire « pouf ! », et le minuteur qui compte « 3, 2, 1… » avant de sonner. À 3:00, le Grand Rouleau descend du placard : il roule tout droit dans sa bande rouge et étale la pâte derrière lui.",
      "Une petite valse de cuisine accompagne la page, avec la cuillère en bois qui tape la mesure. Le bestiaire a une nouvelle page."
    ] },
  { iteration: 51, date: '2026-12-14', title: 'Les chaises musicales',
    notes: [
      "Sur toutes les pages, vers 2:05, un tourne-disque géant se pose par terre, avec quatre chaises d’école sur le disque. Approche-toi : des ratures mettent leur chapeau de fête pour jouer avec toi aux chaises musicales !",
      "Tant que la musique joue, on tourne autour du disque sans monter dessus, et les chaises tournent avec lui : marche pour rester près de l’une d’elles. Quand la musique s’arrête (celle de la page se tait aussi, pour de vrai !), vite, une chaise ! Un pâté peut te sauver la mise.",
      "Celle qui reste debout est éliminée, et on retire une chaise à chaque manche. Si c’est toi qui restes debout, on rejouera tout à l’heure.",
      "La dernière chaise gagnée, le disque s’envole comme un frisbee et fait trois grandes boucles à travers les ratures. Un cœur et un bon point en prime, et cinq lettrines d’or si tu t’es assise la première à chaque manche.",
      "Le devoir du jour a un nouveau coup de pouce, « Tourne-disque », qui fait venir les chaises musicales dès 0:40, et ton voisin de table s’en mêle."
    ] },
  { iteration: 52, date: '2026-12-15', title: 'La piscine',
    notes: [
      "Bonnet sur la tête : un vingt et unième cahier, bleu piscine, arrive sur le bureau. Chapitre XXVII : la piscine, son grand bassin à cinq couloirs, ses lignes de bouchons rouges et blancs, le plongeoir, la chaise du maître-nageur et des reflets qui dansent au fond de l’eau. Dans l’eau, la goutte glisse un peu ; sur le carrelage de la plage, elle accroche.",
      "Le brevet de natation : un couloir s’allume en jaune. Monte sur le plot de départ, le sifflet part, et nage jusqu’au mur d’en face avant que le chrono ne tourne trop. Dans ton couloir, tu nages le crawl : plus vite, avec un sillage de bulles qui éclatent sur les ratures.",
      "Le mur touché : « Plouf ! », une grande vague en anneau emporte toutes les ratures autour de toi. Un cœur, des lettres d’or, un bon point, et un écusson brodé cousu dans le coin de l’écran. Le brevet suivant demande deux longueurs, puis quatre.",
      "De nouvelles ratures : la bouée canard, qui file tout droit et rebondit sur les bords du bassin ; la frite en mousse, qui prend son élan et balaie tout le rond rouge ; et le pistolet à eau, qui vise en pointillés avant de tirer un long jet.",
      "À 3:00, le Requin Gonflable saute dans le grand bain. Il plonge et surgit sous tes pieds, souffle des éventails de gouttes et soulève des vagues d’un bout à l’autre du bassin : passe par le trou… ou sors de l’eau ! Une petite marche au marimba accompagne la page, et le bestiaire a une nouvelle page."
    ] },
  { iteration: 53, date: '2026-12-16', title: 'Le chat perché',
    notes: [
      "Sur toutes les pages, vers 2:15, un serre-tête à oreilles de chat attend dans un rond de craie. Mets-le : « Miaou ! », c’est toi le chat ! Pour une fois, ce n’est pas toi qu’on poursuit.",
      "Jusqu’à cinq ratures mettent des oreilles de souris en papier (et une queue en tire-bouchon) et se sauvent sur un grand terrain tracé à la craie. Touche-les pour les attraper : « Chat ! ». Elles courent presque aussi vite que toi, mais elles s’essoufflent : coince-les contre la craie, et un pâté fera le reste.",
      "Trois perchoirs sur le terrain : un tabouret, un banc et une pile de dictionnaires. Perchée, une souris est à l’abri… mais trois secondes seulement, et jamais deux fois de suite sur le même perchoir. Attends-la en bas !",
      "Toutes attrapées : une pelote de laine roule à travers la page, rebondit partout et déroule son fil rouge sur les ratures. Un cœur, un bon point, cinq lettrines d’or si tu es un chat très rapide, et ton meilleur temps est gardé dans ton cahier.",
      "Le devoir du jour a un nouveau coup de pouce, « Oreilles de chat », qui fait venir le chat perché dès 0:45, et ton voisin de table s’en mêle."
    ] },
  { iteration: 54, date: '2026-12-17', title: 'Le spectacle',
    notes: [
      "Toc, toc, toc ! Un vingt-deuxième cahier, rouge velours, arrive sur le bureau. Chapitre XXVIII : le spectacle de l’école. La page est une scène de théâtre : des planches cirées, deux grands rideaux rouges, une toile de fond peinte avec un château en carton et une lune au bout d’un bâton, la rampe et ses petites lampes, le trou du souffleur… et toute la salle qui te regarde.",
      "Ton solo : les trois coups retentissent et la poursuite s’allume sur la scène. Entre dans la lumière, la musique part, et la lumière se promène sur les planches : reste dedans assez longtemps avant que le rideau ne tombe. Les ratures qui y entrent sont éblouies.",
      "Bravo ! La salle applaudit (regarde les mains en bas) et lance une pluie de roses en papier qui retombent sur les ratures. Un cœur, des lettres d’or, un bon point et une étoile dorée collée dans le coin de l’écran. L’acte II va plus vite, l’acte III encore plus.",
      "De nouvelles ratures : la marionnette, qui saute au bout de ses fils et retombe dans le rond rouge ; le chapeau de magicien, qui fait sortir des foulards de soie (abracadabra !) ; et le tambour, qui lève ses baguettes avant un grand BOUM.",
      "À 3:00, le Dragon de carton entre en scène, avec quatre paires de baskets dessous. Il gratte le plancher puis fonce dans son couloir rouge, crache des flammes en papier crépon et crie « Noir ! » : toutes les lumières s’éteignent, et seuls ses yeux brillent dans le noir. Une petite valse à trois temps, comme une boîte à musique, accompagne la page."
    ] },
  { iteration: 55, date: '2026-12-18', title: 'Le furet du bois joli',
    notes: [
      "Sur toutes les pages, vers 2:25, une boucle de laine rouge attend par terre, avec un anneau doré enfilé dessus : le furet. Va te mettre au milieu, et des ratures prennent la laine à deux mains pour faire la ronde autour de toi.",
      "Tant que la chanson joue (« Il court, il court, le furet… »), la ronde tourne et l’anneau court de main en main. On le voit filer sur la laine, puis il disparaît dans des poings fermés… et ressort, ou repart en arrière. Attention aux fausses passes : certaines ratures agitent les poings pour rien !",
      "La chanson s’arrête pour de vrai : « Où est le furet ? » Va toucher la rature qui le cache. Gagné, elle quitte la ronde ; raté, elle ouvre des mains vides. Trois manches, de plus en plus vite, et la ronde change de sens à chaque fois.",
      "Deux furets trouvés : un cœur, un bon point, et un vrai petit furet s’échappe de l’anneau pour bondir de rature en rature et les chatouiller (guili-guili !). Les trois trouvés : cinq lettrines d’or en plus. Pendant la ronde, la laine te protège des ratures du dehors.",
      "Le devoir du jour a un nouveau coup de pouce, « Furet du bois », qui fait venir le furet dès 0:50, et ton voisin de table te souffle des indices… pas toujours justes."
    ] },
  { iteration: 56, date: '2026-12-23', title: 'La patinoire', notes: [
      "Lacets serrés, gants aux mains : un vingt-troisième cahier, bleu glacier, arrive sur le bureau. Chapitre XXIX : la sortie à la patinoire. La page est une grande piste de glace, avec ses lignes rouges et bleues, ses ronds, ses petites cages, la balustrade et sa main courante jaune. Tout autour : le comptoir de location des patins, la buvette du chocolat chaud et la table des juges.",
      "Sur la glace, ça glisse pour de vrai : prends ton élan, et anticipe tes virages. Tes patins laissent deux fines rayures derrière toi. Sur le tapis, autour de la piste, tu accroches de nouveau.",
      "Le slalom : la monitrice siffle, et des portes à deux fanions se posent sur la glace, en zigzag. Passe entre les fanions de chaque porte, dans l’ordre, du départ à l’arrivée, avant la fin du chrono. Trois manches, de plus en plus de portes.",
      "Arrivée ! Les trois juges lèvent leurs cartons : « 6,0 ! ». Un cœur, un bon point, et c’est le tour d’honneur : pendant sept secondes, tes lames tracent un sillage doré qui brûle toutes les ratures qui le traversent.",
      "De nouvelles ratures : le pingouin d’apprentissage, qui se couche sur le ventre et file tout droit ; la crosse de hockey, qui tire des palets qui rebondissent sur la balustrade ; la patineuse, qui pirouette en lançant des glaçons en spirale.",
      "À 3:00, la Surfaceuse entre sur la glace, son gyrophare allumé. Elle fonce dans son couloir en lissant la piste (derrière elle, la glace neuve glisse encore plus), souffle la neige de sa cuve et klaxonne : passe les ondes d’un pâté ! Un petit air de patinoire, avec ses grelots, accompagne la page."
    ] },
  { iteration: 57, date: '2026-12-23', title: 'Pierre, feuille, ciseaux',
    notes: [
      "Sur toutes les pages, vers 2:35, un terrain se dessine à la craie par terre, avec trois cases : une pierre, une feuille, des ciseaux. Entre sur le terrain, et une rature vient te défier.",
      "« Chi… fou… mi ! » Au « mi ! », la case où tu te tiens, c’est ton coup. La pierre casse les ciseaux, la feuille enveloppe la pierre, les ciseaux coupent la feuille. Égalité ? On rejoue.",
      "Le secret : pendant le compte, la rature hésite, et sa main s’ouvre une fraction de seconde sur le coup qu’elle va jouer. Ouvre l’œil, et cours sur la case qui le bat ! À chaque point, on compte un peu plus vite.",
      "Chaque rature a sa manie, écrite sous elle : la têtue rejoue souvent le même coup, la copieuse imite le tien, la maligne joue ce qui bat ton dernier coup, la rêveuse joue au petit bonheur.",
      "Trois points gagnent la partie : un cœur, un bon point, et ton dernier coup prend vie pour filer à travers la page. La pierre roule et cogne fort, la feuille enveloppe les ratures, les ciseaux vont plus loin : clac, clac ! Trois à zéro : cinq lettrines d’or en plus.",
      "Le devoir du jour a un nouveau coup de pouce, « Main leste », qui fait venir le chifoumi dès 0:55."
    ] }
];
window.GAME_META = GAME_META;
// Dépôt GitHub (rempli automatiquement par le workflow de publication) : sert à retrouver les vidéos des anciennes itérations
const REPO = '__REPO__';
const HAS_REPO = !REPO.startsWith('__');
const LOCAL_VIDEOS = true; // false dans la version artefact en fichier unique (tools/bundle.mjs) : les vidéos restent sur GitHub
