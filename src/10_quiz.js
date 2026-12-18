/* ================= Banque de culture générale : catégorie|difficulté|question|bonne réponse|faux 1|faux 2 ================= */
const QUIZ_RAW = `G|1|Capitale de l'Australie ?|Canberra|Sydney|Melbourne
G|1|Capitale du Canada ?|Ottawa|Toronto|Montréal
G|2|Capitale du Brésil ?|Brasilia|Rio|São Paulo
G|2|Capitale de la Turquie ?|Ankara|Istanbul|Izmir
G|2|Capitale de la Suisse ?|Berne|Zurich|Genève
G|2|Capitale du Maroc ?|Rabat|Casablanca|Marrakech
G|1|Capitale du Japon ?|Tokyo|Kyoto|Osaka
G|1|Capitale de l'Espagne ?|Madrid|Barcelone|Séville
G|1|Capitale de l'Italie ?|Rome|Milan|Naples
G|1|Capitale du Portugal ?|Lisbonne|Porto|Faro
G|1|Capitale de la Norvège ?|Oslo|Bergen|Stockholm
G|2|Capitale de la Pologne ?|Varsovie|Cracovie|Gdansk
G|1|Capitale de l'Égypte ?|Le Caire|Alexandrie|Louxor
G|1|Capitale de l'Argentine ?|Buenos Aires|Córdoba|Rosario
G|2|Capitale du Kenya ?|Nairobi|Mombasa|Kampala
G|3|Capitale de la Nouvelle-Zélande ?|Wellington|Auckland|Christchurch
G|2|Capitale du Vietnam ?|Hanoï|Saïgon|Da Nang
G|2|Capitale de l'Inde ?|New Delhi|Bombay|Calcutta
G|1|Capitale de la Belgique ?|Bruxelles|Anvers|Liège
G|1|Capitale de l'Irlande ?|Dublin|Cork|Belfast
G|2|Plus long fleuve de France ?|Loire|Seine|Rhône
G|1|Plus haut sommet des Alpes ?|Mont Blanc|Cervin|Mont Rose
G|1|Plus grand océan ?|Pacifique|Atlantique|Indien
G|1|Plus grand pays du monde ?|Russie|Canada|Chine
G|1|Plus grand désert chaud ?|Sahara|Gobi|Kalahari
G|1|Fleuve qui traverse Londres ?|Tamise|Seine|Severn
G|1|Fleuve qui traverse Le Caire ?|Nil|Congo|Niger
G|3|Pays où le romanche est langue nationale ?|Suisse|Autriche|Italie
G|1|Mer entre l'Europe et l'Afrique ?|Méditerranée|Mer Noire|Mer Rouge
G|2|Plus grande île du monde ?|Groenland|Madagascar|Bornéo
G|1|Pays du Taj Mahal ?|Inde|Pakistan|Népal
G|1|Ville de la Sagrada Família ?|Barcelone|Madrid|Valence
G|2|Préfecture de la Corse-du-Sud ?|Ajaccio|Bastia|Corte
G|2|Préfecture de la Gironde ?|Bordeaux|Arcachon|Libourne
G|1|Plus haut sommet du monde ?|Everest|K2|Kilimandjaro
G|2|Plus haut sommet d'Afrique ?|Kilimandjaro|Mont Kenya|Toubkal
G|2|Pays du rocher d'Uluru ?|Australie|Nouvelle-Zélande|Afrique du Sud
G|1|Ville surnommée la Ville rose ?|Toulouse|Lyon|Nice
G|2|Rivière qui rejoint le Rhône à Lyon ?|Saône|Isère|Durance
G|2|Capitale de l'Islande ?|Reykjavik|Akureyri|Nuuk
G|3|Pays le plus peuplé d'Afrique ?|Nigeria|Égypte|Éthiopie
G|2|Détroit entre la France et l'Angleterre ?|Pas de Calais|Gibraltar|Béring
G|2|Capitale du Pérou ?|Lima|Cuzco|Quito
G|2|Capitale du Chili ?|Santiago|Valparaíso|Lima
G|1|Capitale de la Grèce ?|Athènes|Thessalonique|Sparte
G|2|Capitale de la Hongrie ?|Budapest|Prague|Vienne
G|2|Capitale de la Finlande ?|Helsinki|Turku|Tallinn
G|2|Plus grand lac d'Afrique ?|Victoria|Tanganyika|Tchad
G|1|Montagnes entre la France et l'Espagne ?|Pyrénées|Alpes|Vosges
G|3|Volcan actif de La Réunion ?|Piton de la Fournaise|Etna|Stromboli
G|2|Capitale de l'Autriche ?|Vienne|Salzbourg|Graz
G|2|Capitale de la Suède ?|Stockholm|Göteborg|Oslo
G|3|Capitale du Kazakhstan ?|Astana|Almaty|Tachkent
H|1|Année de la prise de la Bastille ?|1789|1815|1848
H|1|Premier homme sur la Lune ?|Neil Armstrong|Buzz Aldrin|Youri Gagarine
H|2|Premier homme dans l'espace ?|Youri Gagarine|Neil Armstrong|John Glenn
H|1|Chute du mur de Berlin ?|1989|1991|1975
H|1|Empereur sacré en 1804 ?|Napoléon|Louis XVIII|Charlemagne
H|1|Dernière défaite de Napoléon ?|Waterloo|Austerlitz|Iéna
H|1|Fin de la Seconde Guerre mondiale ?|1945|1944|1918
H|1|Début de la Première Guerre mondiale ?|1914|1918|1939
H|1|Reine guillotinée en 1793 ?|Marie-Antoinette|Catherine de Médicis|Anne d'Autriche
H|1|La Pucelle d'Orléans ?|Jeanne d'Arc|Aliénor d'Aquitaine|Blanche de Castille
H|1|Le Roi-Soleil ?|Louis XIV|Louis XVI|Henri IV
H|1|Premier voyage de Colomb ?|1492|1515|1789
H|2|Bataille de 1515 ?|Marignan|Azincourt|Valmy
H|2|Pharaon au célèbre masque d'or ?|Toutânkhamon|Ramsès II|Khéops
H|1|Premier président de la Ve République ?|De Gaulle|Pompidou|Mitterrand
H|2|Lieu des Jeux olympiques antiques ?|Olympie|Delphes|Sparte
H|2|Imprimerie à caractères mobiles en Europe ?|Gutenberg|Léonard de Vinci|Galilée
H|2|Fondateur légendaire de Rome ?|Romulus|Jules César|Auguste
H|3|Premier empereur romain ?|Auguste|Jules César|Néron
H|1|Débarquement en Normandie ?|1944|1942|1945
H|1|Paquebot coulé en 1912 ?|Titanic|Lusitania|Britannic
H|3|Abolition définitive de l'esclavage en France ?|1848|1794|1905
H|2|Loi de séparation des Églises et de l'État ?|1905|1789|1958
H|2|Révolution d'Octobre en Russie ?|1917|1905|1923
H|1|Président américain assassiné en 1963 ?|Kennedy|Lincoln|Nixon
H|1|Premier président des États-Unis ?|Washington|Jefferson|Lincoln
H|1|Conquérant macédonien ?|Alexandre le Grand|Hannibal|Attila
H|2|Général carthaginois qui franchit les Alpes ?|Hannibal|Vercingétorix|Spartacus
H|1|Chef gaulois vaincu à Alésia ?|Vercingétorix|Brennus|Ambiorix
H|2|Couronné empereur en l'an 800 ?|Charlemagne|Clovis|Pépin le Bref
H|2|Roi des Francs baptisé à Reims ?|Clovis|Charlemagne|Dagobert
H|3|Édit de tolérance de 1598 ?|Édit de Nantes|Édit de Fontainebleau|Édit de Milan
H|3|Fin de la guerre de Cent Ans ?|1453|1415|1515
H|2|Traité européen de 1992 ?|Maastricht|Rome|Lisbonne
H|1|Arrivée des pièces et billets en euros ?|2002|1999|1992
H|3|Chute de Constantinople ?|1453|1492|1204
H|2|Première femme prix Nobel ?|Marie Curie|Rosalind Franklin|Ada Lovelace
H|1|Statue offerte par la France aux États-Unis ?|Statue de la Liberté|Golden Gate|Empire State Building
H|3|Dernier roi des Français ?|Louis-Philippe|Louis XVI|Charles X
H|2|Régime de Napoléon III ?|Second Empire|Premier Empire|Restauration
H|1|Armistice de la Grande Guerre ?|1918|1919|1914
H|1|Auteur de l'appel du 18 juin 1940 ?|De Gaulle|Jean Moulin|Pétain
H|2|Expédition du premier tour du monde ?|Magellan|Vasco de Gama|Marco Polo
H|1|Marchand vénitien parti en Chine ?|Marco Polo|Magellan|James Cook
H|2|Civilisation du Machu Picchu ?|Incas|Aztèques|Mayas
H|1|Ville détruite par le Vésuve en 79 ?|Pompéi|Rome|Naples
H|1|Reine d'Égypte alliée de César ?|Cléopâtre|Néfertiti|Hatchepsout
H|2|Construction du mur de Berlin ?|1961|1949|1989
S|1|Symbole chimique de l'or ?|Au|Ag|Or
S|2|Symbole chimique du fer ?|Fe|Fr|F
S|1|Planète la plus proche du Soleil ?|Mercure|Vénus|Mars
S|1|Plus grosse planète ?|Jupiter|Saturne|Neptune
S|1|La planète rouge ?|Mars|Vénus|Jupiter
S|2|Gaz le plus abondant dans l'air ?|Azote|Oxygène|CO2
S|1|Formule de l'eau ?|H2O|CO2|O2
S|2|Nombre d'os chez l'adulte ?|206|186|226
S|1|Organes qui produisent l'urine ?|Reins|Foie|Poumons
S|2|Vitesse de la lumière en km/s ?|300 000|30 000|3 000 000
S|2|Unité de la force ?|Newton|Joule|Watt
S|2|Unité de l'énergie ?|Joule|Newton|Pascal
S|1|Unité de la puissance ?|Watt|Volt|Ampère
S|2|Unité de la résistance électrique ?|Ohm|Volt|Tesla
S|1|Auteur de la relativité ?|Einstein|Newton|Bohr
S|1|Loi de la gravitation universelle ?|Newton|Galilée|Kepler
S|2|Auteur de L'Origine des espèces ?|Darwin|Lamarck|Mendel
S|1|Racine carrée de 144 ?|12|14|16
S|1|7 × 8 ?|56|54|64
S|1|Côtés d'un hexagone ?|6|8|5
S|1|Somme des angles d'un triangle ?|180°|360°|90°
S|1|π arrondi au centième ?|3,14|3,41|3,16
S|1|Planète aux anneaux les plus visibles ?|Saturne|Uranus|Jupiter
S|1|Satellite naturel de la Terre ?|La Lune|Phobos|Titan
S|2|Étoile la plus proche de la Terre ?|Le Soleil|Proxima|Sirius
S|1|Ébullition de l'eau au niveau de la mer ?|100 °C|90 °C|120 °C
S|1|Congélation de l'eau ?|0 °C|−10 °C|4 °C
S|2|Métal liquide à température ambiante ?|Mercure|Plomb|Étain
S|2|Plus grand organe du corps humain ?|Peau|Foie|Intestin
S|3|Donneur universel de sang ?|O−|AB+|A+
S|1|Animal terrestre le plus rapide ?|Guépard|Lion|Antilope
S|1|Plus grand mammifère ?|Baleine bleue|Éléphant|Cachalot
S|2|Chromosomes chez l'humain ?|46|23|48
S|2|Molécule de l'information génétique humaine ?|ADN|ATP|Glucose
S|1|Gaz rejeté par la photosynthèse ?|Oxygène|Azote|Hélium
S|2|Vaccin contre la rage ?|Pasteur|Koch|Jenner
S|2|Découverte de la pénicilline ?|Fleming|Pasteur|Curie
S|1|Lequel est premier ?|17|21|27
S|2|2 puissance 10 ?|1024|1000|2048
S|2|Minutes dans une journée ?|1440|1240|1640
S|1|Planètes du système solaire ?|8|9|7
S|1|Bleu + jaune en peinture ?|Vert|Violet|Orange
S|2|Os le plus long du corps ?|Fémur|Tibia|Humérus
S|2|Unité de fréquence ?|Hertz|Décibel|Lux
S|2|Particule de charge négative ?|Électron|Proton|Neutron
S|3|Symbole chimique du sodium ?|Na|So|S
S|3|Symbole chimique de l'argent ?|Ag|Au|Ar
S|2|Gaz des enseignes lumineuses ?|Néon|Azote|Chlore
S|1|Cavités du cœur humain ?|4|2|3
S|1|Ce que mesure un baromètre ?|Pression|Température|Humidité
S|2|Brevet du téléphone en 1876 ?|Graham Bell|Edison|Marconi
S|3|Racine carrée de 169 ?|13|17|15
P|1|Joueurs d'une équipe de football sur le terrain ?|11|10|12
P|1|Joueurs d'une équipe de basket sur le terrain ?|5|6|7
P|2|Joueurs au rugby à XV ?|15|13|11
P|1|Champion du monde de football 1998 ?|France|Brésil|Italie
P|1|Champion du monde de football 2018 ?|France|Croatie|Belgique
P|1|Pays des JO d'été 2024 ?|France|Japon|États-Unis
P|2|Ville des JO d'été 2012 ?|Londres|Pékin|Rio
P|2|Ville des JO d'été 2016 ?|Rio|Londres|Tokyo
P|1|Tournoi sur terre battue à Paris ?|Roland-Garros|Wimbledon|US Open
P|1|Tournoi sur gazon à Londres ?|Wimbledon|Roland-Garros|Open d'Australie
P|2|Distance d'un marathon en km ?|42,195|40|45
P|1|Sport de Teddy Riner ?|Judo|Lutte|Boxe
P|1|Sport de Tony Parker ?|Basket|Handball|Tennis
P|2|Sport de Sébastien Loeb ?|Rallye|Formule 1|Moto
P|1|Course au maillot jaune ?|Tour de France|Giro|Vuelta
P|2|Maillot du meilleur grimpeur du Tour ?|À pois|Vert|Blanc
P|2|Trous d'un parcours de golf standard ?|18|9|12
P|1|Sport du Super Bowl ?|Football américain|Baseball|Basket
P|1|Durée d'un match de football ?|90 min|80 min|100 min
P|2|Points d'un essai au rugby à XV ?|5|3|7
P|1|Discipline d'Usain Bolt ?|Sprint|Saut en longueur|Marathon
P|1|Anneaux olympiques ?|5|4|6
P|2|Pays d'origine du judo ?|Japon|Chine|Corée
P|1|Sport de Zinédine Zidane ?|Football|Rugby|Handball
P|1|Ballon ovale ?|Rugby|Volley|Handball
P|1|Sport de Michael Phelps ?|Natation|Athlétisme|Cyclisme
P|1|Sport de Serena Williams ?|Tennis|Golf|Basket
P|1|Sport de Lionel Messi ?|Football|Basket|Tennis
P|1|Club de football de Marseille ?|OM|OL|PSG
P|2|Joueurs de volley par équipe sur le terrain ?|6|5|7
P|2|Joueurs de handball sur le terrain, gardien compris ?|7|6|8
P|2|Longueur d'un bassin olympique ?|50 m|25 m|100 m
P|2|Tournois du Grand Chelem de tennis ?|4|3|5
P|1|Sport du Ballon d'or ?|Football|Rugby|Basket
P|2|Les 24 Heures du Mans ?|Course automobile|Cyclisme|Course à pied
P|1|Pays du sumo ?|Japon|Chine|Mongolie
P|3|Discipline du Fosbury flop ?|Saut en hauteur|Saut à la perche|Plongeon
P|1|Sport de Kylian Mbappé ?|Football|Athlétisme|Basket
P|3|Sets gagnants chez les hommes en Grand Chelem ?|3|2|4
P|2|Sport de Marie-José Pérec ?|Athlétisme|Natation|Tennis
P|3|Hauteur d'un panier de basket ?|3,05 m|2,75 m|3,50 m
P|1|Sport d'Antoine Dupont ?|Rugby|Football|Handball
P|2|Sport de Léon Marchand ?|Natation|Escrime|Cyclisme
P|3|Sport de Tony Estanguet ?|Canoë|Aviron|Voile
P|3|Arme d'escrime la plus lourde ?|Épée|Fleuret|Sabre
P|1|Sport avec un palet sur la glace ?|Hockey|Curling|Patinage
P|2|Pays organisateur de la Coupe du monde 1998 ?|France|États-Unis|Italie
P|3|Ville du siège du CIO ?|Lausanne|Genève|Paris
C|1|Réalisateur de Titanic ?|James Cameron|Spielberg|Ridley Scott
C|1|Réalisateur d'E.T. ?|Spielberg|George Lucas|James Cameron
C|1|Créateur de Star Wars ?|George Lucas|Spielberg|Coppola
C|2|Symphonie avec l'Ode à la joie ?|Beethoven|Mozart|Bach
C|2|Compositeur de La Flûte enchantée ?|Mozart|Verdi|Wagner
C|2|Compositeur des Quatre Saisons ?|Vivaldi|Bach|Haydn
C|1|Groupe de Bohemian Rhapsody ?|Queen|The Beatles|ABBA
C|1|Groupe de Liverpool des années 60 ?|The Beatles|Rolling Stones|Queen
C|1|Chanteuse de La Vie en rose ?|Édith Piaf|Dalida|Barbara
C|1|Le roi de la pop ?|Michael Jackson|Prince|Elvis Presley
C|1|Le King du rock ?|Elvis Presley|Johnny Cash|Chuck Berry
C|1|Instrument à 88 touches ?|Piano|Orgue|Accordéon
C|1|Cordes d'une guitare classique ?|6|4|7
C|1|Festival de cinéma sur la Croisette ?|Cannes|Venise|Berlin
C|2|Récompense du cinéma français ?|César|Oscar|Molière
C|1|Film d'animation avec Simba ?|Le Roi lion|Bambi|Tarzan
C|1|Sorcier à la cicatrice en éclair ?|Harry Potter|Merlin|Gandalf
C|1|Autrice de Harry Potter ?|J. K. Rowling|Tolkien|C. S. Lewis
C|1|Auteur du Seigneur des anneaux ?|Tolkien|Rowling|G. R. R. Martin
C|1|Acteur de Forrest Gump ?|Tom Hanks|Tom Cruise|Brad Pitt
C|2|Réalisateur de Pulp Fiction ?|Tarantino|Scorsese|Fincher
C|2|Studio de Mon voisin Totoro ?|Ghibli|Pixar|DreamWorks
C|2|Premier long métrage Pixar ?|Toy Story|Cars|Le Monde de Nemo
C|2|Chanteur de Ne me quitte pas ?|Jacques Brel|Aznavour|Brassens
C|1|Groupe suédois de Dancing Queen ?|ABBA|Roxette|Europe
C|1|Instrument de Jimi Hendrix ?|Guitare|Batterie|Basse
C|2|Genre musical de Daft Punk ?|Électro|Jazz|Reggae
C|2|Compositeur du Boléro ?|Ravel|Debussy|Satie
C|1|Film de 1999 avec Neo ?|Matrix|Inception|Blade Runner
C|2|Réalisateur d'Inception ?|Christopher Nolan|Ridley Scott|Villeneuve
C|1|Super-héros de Gotham ?|Batman|Superman|Spider-Man
C|1|Héros à la lampe magique ?|Aladdin|Sinbad|Ali Baba
C|1|Chanteur de Thriller ?|Michael Jackson|Prince|Madonna
C|1|Combien de notes de do à si ?|7|8|12
C|2|Clé la plus courante en musique ?|Clé de sol|Clé de fa|Clé d'ut
C|2|Pays d'origine du reggae ?|Jamaïque|Cuba|Brésil
C|2|Pays d'origine de la samba ?|Brésil|Argentine|Mexique
C|1|Couleur des Schtroumpfs ?|Bleu|Vert|Rouge
C|1|Créateur de Tintin ?|Hergé|Goscinny|Uderzo
C|2|Scénariste d'Astérix à l'origine ?|Goscinny|Hergé|Franquin
C|1|Chien de Tintin ?|Milou|Idéfix|Rantanplan
C|1|Chien d'Obélix ?|Idéfix|Milou|Pluto
C|1|Que la Force soit avec toi ?|Star Wars|Star Trek|Alien
C|2|Cuivre à pistons ?|Trompette|Flûte|Clarinette
C|2|Compositeur de Carmen ?|Bizet|Verdi|Puccini
C|1|Chanteuse de Like a Virgin ?|Madonna|Cher|Whitney Houston
C|2|Réalisateur des Dents de la mer ?|Spielberg|Hitchcock|Kubrick
C|2|Réalisateur de Psychose ?|Hitchcock|Kubrick|Polanski
C|3|Réalisateur de 2001, l'Odyssée de l'espace ?|Kubrick|Spielberg|Lucas
L|1|Pluriel de cheval ?|chevaux|chevals|chevaus
L|1|Pluriel de bijou ?|bijoux|bijous|bijou
L|2|Féminin de loup ?|louve|loupe|louvette
L|1|Contraire d'avare ?|généreux|riche|pauvre
L|2|Synonyme de rapide ?|véloce|lent|lourd
L|1|Auteur des Fables ?|La Fontaine|Perrault|Molière
L|2|Auteur de Candide ?|Voltaire|Rousseau|Diderot
L|2|Auteur de Germinal ?|Zola|Hugo|Flaubert
L|2|Auteur de Madame Bovary ?|Flaubert|Stendhal|Balzac
L|2|Auteur de L'Étranger ?|Camus|Sartre|Gide
L|1|Auteur du Tartuffe ?|Molière|Racine|Corneille
L|1|Auteur des Trois Mousquetaires ?|Dumas|Hugo|Verne
L|1|Auteur de Vingt mille lieues sous les mers ?|Jules Verne|Dumas|Hugo
L|2|Auteur des Fleurs du mal ?|Baudelaire|Rimbaud|Verlaine
L|1|Auteur de Notre-Dame de Paris ?|Victor Hugo|Zola|Dumas
L|1|Auteur des Misérables ?|Victor Hugo|Zola|Balzac
L|1|Auteur du Petit Prince ?|Saint-Exupéry|Camus|Pagnol
L|2|Auteur du Cid ?|Corneille|Racine|Molière
L|2|Auteur de Phèdre ?|Racine|Corneille|Molière
L|2|Participe passé de résoudre ?|résolu|résous|résoudu
L|1|Orthographe correcte ?|parmi|parmis|parmit
L|2|Orthographe correcte ?|néanmoins|néamoins|néanmoin
L|2|Orthographe correcte ?|sculpter|sculter|scultper
L|3|Ils se sont ___ les mains ?|lavé|lavés|lavées
L|1|Nature de « rapidement » ?|Adverbe|Adjectif|Verbe
L|2|« Je meurs de soif » : figure ?|Hyperbole|Litote|Métaphore
L|3|« Va, je ne te hais point » : figure ?|Litote|Hyperbole|Oxymore
L|3|« Obscure clarté » : figure ?|Oxymore|Litote|Anaphore
L|2|Syllabes d'un alexandrin ?|12|10|8
L|2|Poème de 14 vers ?|Sonnet|Ballade|Rondeau
L|1|Pluriel d'œil ?|yeux|œils|œuils
L|2|Pluriel de corail ?|coraux|corails|corailles
L|1|Qui craint le froid ?|frileux|fragile|glacial
L|2|Synonyme d'ébahi ?|stupéfait|énervé|fatigué
L|2|Contraire d'éphémère ?|durable|bref|fragile
L|1|Langue officielle du Brésil ?|Portugais|Espagnol|Brésilien
L|1|Nous (aller) au futur ?|irons|allerons|irions
L|2|Il faut que tu (venir) ?|viennes|viens|venais
L|2|Il a ___ son manteau ?|mis|mit|mie
L|3|Genre du mot espèce ?|Féminin|Masculin|Les deux
L|2|Genre du mot autoroute ?|Féminin|Masculin|Les deux
L|3|Genre du mot pétale ?|Masculin|Féminin|Les deux
L|3|Genre du mot tentacule ?|Masculin|Féminin|Les deux
L|1|Héros de Cervantès ?|Don Quichotte|Don Juan|Gargantua
L|1|Auteur de Roméo et Juliette ?|Shakespeare|Molière|Goethe
L|2|Auteur de Bel-Ami ?|Maupassant|Zola|Flaubert
L|2|Auteur français du Petit Chaperon rouge (1697) ?|Perrault|Grimm|Andersen
L|2|Auteur de La Petite Sirène ?|Andersen|Grimm|Perrault
L|2|« Onirique » se rapporte au…|rêve|feu|vent
L|1|Ville de l'Académie française ?|Paris|Lyon|Versailles
L|3|Auteur de Gargantua ?|Rabelais|Montaigne|Villon
L|3|Auteur des Essais ?|Montaigne|Pascal|Descartes
L|2|Auteur de Cyrano de Bergerac ?|Rostand|Musset|Hugo
L|1|Auteur des Contes du chat perché ?|Marcel Aymé|Pagnol|Prévert`;
const QCAT = { G: 'Géographie', H: 'Histoire', S: 'Sciences', P: 'Sport', C: 'Cinéma et musique', L: 'Langue française' };
const QUIZ = QUIZ_RAW.split('\n').map((l, id) => { const [c, d, q, r, a, b] = l.split('|'); return { id, c, d: +d, q, r, w: [a, b] }; });
