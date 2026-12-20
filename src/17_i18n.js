/* ================= Langues : français et anglais ================= */
// Le français est la langue du code ; en anglais, chaque texte affiché passe par cette table (exacte, puis motifs).
function LANG() { return SAVE.lang || ((navigator.language || 'fr').toLowerCase().startsWith('fr') ? 'fr' : 'en'); }
const EN = {
  'Jouer': 'Play', 'Retour': 'Back', 'Pause': 'Pause', 'Reprendre': 'Resume', 'Recommencer': 'Restart', 'Menu': 'Menu', 'Victoire !': 'Victory!', 'Défaite': 'Defeat',
  'Niveau suivant': 'Next level', 'Revivre': 'Revive', 'Pièces ×3': 'Coins ×3', '+1 clé': '+1 key', 'vidéo': 'video', 'Continuer': 'Continue', 'Réessayer': 'Try again', 'Revanche': 'Rematch', 'Rejouer': 'Play again',
  'Choisis un bonus': 'Pick a bonus', 'Valable jusqu\'à la fin du niveau': 'Lasts until the end of the level', 'Relancer': 'Reroll', 'Chargement...': 'Loading...',
  'Publicité (simulée)': 'Ad (simulated)', 'Toi': 'You', 'Rival': 'Rival', 'Combat final': 'Final battle', 'Ton armée': 'Your army', 'Fin de course': 'Run over', 'Duel gagné !': 'Duel won!', 'Duel perdu': 'Duel lost',
  'Infini': 'Endless', 'Duel': 'Duel', 'Battle royale': 'Battle royale', 'Culture G': 'Quiz', 'Quotidien': 'Daily', 'Armée': 'Army', 'Héros': 'Heroes', 'Plus': 'More',
  'Quêtes': 'Quests', 'Album': 'Album', 'Coffres': 'Chests', 'Caserne': 'Barracks', 'Route': 'Road', 'Maîtrise': 'Mastery', 'Labo': 'Lab', 'Boutique': 'Shop',
  'Grille': 'Grid', 'Bataille': 'Battle', 'Glisse le doigt pour choisir tes portes': 'Swipe to choose your gates', 'Souris ou flèches pour diriger · Espace : compétence': 'Mouse or arrows to steer · Space: skill',
  'Réglages': 'Settings', 'Son': 'Sound', 'Vibrations': 'Vibration', 'Qualité': 'Quality', 'Langue': 'Language', 'Confidentialité': 'Privacy', 'Donner mon avis': 'Send feedback',
  'Activé': 'On', 'Activées': 'On', 'Désactivé': 'Off', 'Coupé': 'Off', 'Coupées': 'Off', 'Couper': 'Turn off', 'Activer': 'Turn on', 'Changer': 'Change', 'Lire': 'Read', 'Écrire': 'Write', 'Effacer': 'Erase',
  'Automatique': 'Automatic', 'Haute': 'High', 'Moyenne': 'Medium', 'Économie': 'Battery saver', 'Efface toute la progression': 'Erases all progress', 'Effacer toute ta progression ?': 'Erase all your progress?',
  'Aucune donnée personnelle collectée': 'No personal data collected', 'Un e-mail avec la version du jeu': 'An e-mail with the game version', 'version': 'version', 'Version': 'Version', 'Niveau': 'Level',
  'Quitter le jeu ?': 'Quit the game?', 'Un problème est survenu, retour à l’accueil': 'Something went wrong, back to home', 'Nouveautés': 'What\'s new',
  'Nouvel univers médiéval': 'New medieval world', 'Épées, archers et boucliers': 'Swords, archers and shields', 'Campagne notée en étoiles': 'Campaign rated with stars', 'Combos et « sans faute »': 'Combos and flawless runs', 'Combats finaux en Duel et Battle royale': 'Final battles in Duel and Battle royale',
  'Culture générale': 'Quiz', 'Questions': 'Questions', 'Mixte': 'Mixed', 'Catégories': 'Categories', 'Ouvrir': 'Open', 'Puzzle du jour': 'Daily puzzle', 'Le même pour tout le monde aujourd’hui': 'The same for everyone today',
  'Missions du jour et récompenses': 'Daily missions and rewards', 'Ouvre tes coffres avec des clés': 'Open your chests with keys', 'Couleurs et casques de ton armée': 'Your army\'s colors and helmets', 'Route de la saison': 'Season road', 'Recrues produites hors ligne': 'Recruits produced offline',
  'Améliorations': 'Upgrades', 'Armurerie': 'Armory', 'Premium': 'Premium', 'Puissance': 'Power', 'Cadence': 'Fire rate', 'Défense': 'Defense', 'Recrues': 'Recruits', 'Butin': 'Loot',
  'Dégâts de tir, et tes épées frappent plus fort': 'Shot damage, and your swords hit harder', 'Tir plus rapide, et tes archers aussi': 'Faster shots, and stronger archers', 'Moins de pertes, et tes boucliers tiennent mieux': 'Fewer losses, and sturdier shields',
  '+5 épées au départ': '+5 swords at start', '+15 % de pièces': '+15% coins', 'Niv. max': 'Max lv.',
  'Arc court': 'Short bow', 'Arc long': 'Longbow', 'Arbalète à dispersion': 'Spread crossbow', 'Baliste': 'Ballista', 'Feu grégeois': 'Greek fire', 'Pluie de flèches': 'Arrow rain',
  'Capitaine': 'Captain', 'Volée enflammée': 'Fire volley', 'Artificière': 'Firebomber', 'Pots de feu': 'Fire pots', 'Paladin': 'Paladin', 'Aura sacrée': 'Holy aura', 'Berserker': 'Berserker', 'Fureur': 'Fury',
  'Prairie': 'Meadow', 'Dunes': 'Dunes', 'Neiges': 'Snowfields', 'Bourg': 'Village', 'Terres brûlées': 'Burnt lands',
  'Épées': 'Swords', 'Archers': 'Archers', 'Boucliers': 'Shields', 'épée': 'sword', 'archer': 'archer', 'bouclier': 'shield',
  'Tire sur la porte orange': 'Shoot the orange gate', 'Porte verte : arme améliorée': 'Green gate: better weapon', 'Cette porte change de valeur': 'This gate changes value', 'Tire sur la caisse': 'Shoot the crate',
  'Libère les prisonniers en tirant': 'Shoot to free the prisoners', 'Tire sur le tonneau': 'Shoot the barrel', 'Ramasse le pouvoir': 'Grab the power-up', 'Plus nombreux, tu passes': 'Outnumber them to pass',
  'Tire avant qu’ils arrivent': 'Shoot before they reach you', 'Choisis un bonus ': 'Pick a bonus', 'Vise le point faible': 'Aim for the weak spot', 'Une armée rivale arrive': 'A rival army is coming', 'Reste sur le pont': 'Stay on the bridge',
  'Le tapis te déporte': 'The belt pushes you', 'Passe par l’ouverture': 'Go through the gap', 'Évite le bloc': 'Dodge the block', 'Évite la lame': 'Dodge the blade', 'Évite la poutre': 'Dodge the beam', 'Évite le rouleau': 'Dodge the roller',
  'Passe entre deux coups': 'Pass between swings', 'Évite la fosse': 'Avoid the pit', 'Tire sur le baril': 'Shoot the barrel', 'Abats les artificiers de loin': 'Take bombers down from afar', 'Les squelettes ont un bouclier': 'Skeletons carry shields',
  'Les gobelins tirent à distance': 'Goblins shoot from afar', 'Vise les chauves-souris': 'Aim at the bats', 'Abats le porte-étendard': 'Take down the standard-bearer', 'Un troll arrive': 'A troll is coming', 'Attaque le rival devant toi': 'Attack the rival ahead',
  'Compare les trois portes': 'Compare all three gates', 'La route s’élargit': 'The road widens', 'Le dernier est éliminé': 'Last place is out', 'Vole des soldats au rival': 'Steal soldiers from the rival', 'Convertis avant de multiplier': 'Convert before you multiply',
  'Ton armée s’use avec le temps': 'Your army wears down', 'Compétence prête : touche le bouton': 'Skill ready: tap the button', 'Une voie de décalage par rangée': 'One lane shift per row', 'Brouillard : trois rangées visibles': 'Fog: three rows visible',
  'Bonne réponse ×2, mauvaise ÷2': 'Right answer ×2, wrong ÷2', 'Enchaîne les choix parfaits': 'Chain perfect choices', 'Les épées battent les archers': 'Swords beat archers', 'Les boucliers battent les épées': 'Shields beat swords',
  'Les archers battent les boucliers': 'Archers beat shields', 'Choix parfait : le combo monte': 'Perfect choice: combo up', 'Prépare ton armée pour la bataille': 'Prepare your army for battle',
  'Combo perdu': 'Combo lost', 'CHAMPION': 'CHAMPION', 'GRAND ARC': 'GREAT BOW', 'REMPART': 'RAMPART', 'COLOSSE': 'COLOSSUS', 'VÉTÉRAN': 'VETERAN', "L'OGRE": 'THE OGRE', 'LE BÉLIER': 'THE RAM', 'LE DRAGON': 'THE DRAGON', "L'ARAIGNÉE": 'THE SPIDER', 'LE GOLEM': 'THE GOLEM', 'PHASE 2': 'PHASE 2',
  'Les orcs du Val Noir': 'The Blackvale orcs', 'La horde de Grisemoux': 'The Greymoor horde', 'Les squelettes de Morteaux': 'The Deadwater skeletons', 'Les gobelins des Ronces': 'The Bramble goblins', 'La garde du Roi Pâle': 'The Pale King\'s guard',
  'Caisses et tonneaux': 'Crates and barrels', 'Premier boss : l’ogre': 'First boss: the ogre', 'Première grille : une voie par rangée': 'First grid: one lane per row', 'Portes vertes et prisonniers': 'Green gates and prisoners',
  'Bataille : épées, archers, boucliers': 'Battle: swords, archers, shields', 'Trois portes': 'Three gates', 'Premier duel': 'First duel', 'Gobelins archers': 'Goblin archers', 'Armées rivales': 'Rival armies', 'Chauves-souris et marteaux': 'Bats and hammers',
  'Battle royale et quatre portes': 'Battle royale and four gates', 'Porte-étendards et ponts': 'Standard-bearers and bridges', 'Trolls': 'Trolls', 'Brouillard': 'Fog', 'Cinq portes': 'Five gates', 'Nouveau boss': 'New boss',
  'Niveau suivant :': 'Next level:', 'Ennemis éliminés': 'Enemies defeated', 'Pièces': 'Coins', 'Multiplicateur': 'Multiplier', 'Score': 'Score', 'record': 'best', 'Record : ': 'Best: ', 'Trophées': 'Trophies', 'Note': 'Grade',
  'Nouveau record !': 'New record!', 'Défi du jour réussi !': 'Daily challenge done!', 'La foule rivale arrive !': 'The rival crowd is here!', 'Prisonniers +': 'Prisoners +', 'Nouveau héros :': 'New hero:', 'Mission terminée :': 'Mission complete:',
  'Récupérée': 'Claimed', 'Récupérer': 'Claim', 'Défi du jour :': 'Daily challenge:', 'Réussi aujourd’hui, reviens demain': 'Done today, come back tomorrow', 'Ouvrir la salle': 'Open the vault', 'Terminer': 'Finish', 'Fermer': 'Close',
  'Lancer la course': 'Start the run', 'Lancer un duel': 'Start a duel', 'Lancer une partie': 'Start a match', 'Couleurs': 'Colors', 'Couvre-chefs': 'Headgear', 'Traînées de balles': 'Arrow trails', 'Classement local': 'Local leaderboard',
  'Bouclier': 'Shield', 'Absorbe le prochain contact': 'Absorbs the next hit', 'Renforts': 'Reinforcements', '+30 % de soldats tout de suite': '+30% soldiers right away', 'Longue portée': 'Long range', '+30 % de portée': '+30% range',
  'Gâchette rapide': 'Quick trigger', '+25 % de cadence': '+25% fire rate', 'Balles perçantes': 'Piercing arrows', 'Chaque balle traverse une cible de plus': 'Each arrow pierces one more target', 'Recrutement': 'Recruiting', '+1 soldat toutes les 2 s': '+1 soldier every 2 s',
  '+20 % de dégâts': '+20% damage', 'Tir double': 'Double shot', 'Aimant': 'Magnet', 'Vitesse': 'Speed', 'Sans faute : tous tes choix étaient les meilleurs': 'Flawless: every choice was the best one',
  'Toi ': 'You ', 'Supprimer les pubs imposées': 'Remove forced ads', 'Déjà acheté': 'Already bought', 'Pack de départ': 'Starter pack', 'Pack de skins': 'Skin pack', 'Achats simulés pour l’instant : aucun paiement réel.': 'Simulated purchases for now: no real payment.',
  'Questions de culture générale': 'Quiz questions', 'Contre des bots': 'Against bots', 'Hors ligne, trophées et ligues': 'Offline, trophies and leagues', 'Occasionnel': 'Casual', 'En ligne, sans enjeu': 'Online, just for fun', 'Classé': 'Ranked', 'Bientôt': 'Soon', 'Bientôt disponible': 'Coming soon', 'Ramasse des objets et gêne tes rivaux': 'Grab items and hinder your rivals', 'Touche encore pour abandonner': 'Tap again to forfeit', 'Bois · Fer · Bronze · Argent …': 'Wood · Iron · Bronze · Silver …', 'Tir rapide': 'Rapid fire', 'Flèches perçantes': 'Piercing arrows', 'Traverse une cible de plus': 'Pierces one more target', 'Forêt': 'Forest', 'Se charge en éliminant des ennemis.': 'Charges as you defeat enemies.', 'Volée enflammée': 'Fire volley', 'Pots de feu': 'Fire pots', 'Aura sacrée': 'Holy aura', 'Fureur': 'Fury', 'Portes cachées': 'Hidden gates', 'Boss express': 'Boss rush', 'Sans améliorations d’arme, dégâts +25 %': 'No weapon upgrades, damage +25%', '1 clé': '1 key', 'Record !': 'Best!', 'Sans faute': 'Flawless',
  'Une course sans fin, de plus en plus rapide': 'An endless run, faster and faster', 'Un mini-boss tous les 300 m': 'A mini-boss every 300 m', 'Ton armée s’use : regagne des soldats': 'Your army wears down: keep recruiting',
  'Un rival fait le même parcours': 'A rival runs the same course', 'À l’arrivée, vos armées s’affrontent': 'At the finish, your armies clash', '4 armées sur le même parcours': '4 armies on the same course', 'Au portique rouge, le dernier sort': 'At each red gate, last place is out', 'Finale : un combat entre les 2 derniers': 'Final: a battle between the last 2', 'Bronze': 'Bronze', 'Argent': 'Silver', 'Or': 'Gold', 'Diamant': 'Diamond', 'Légende': 'Legend',
};
const EN_RE = [
  [/Niveau (\d+)/g, 'Level $1'], [/Niv\. (\d+)/g, 'Lv. $1'], [/Porte (\d+) : (.+?) donnait (.+?), tu as pris (.+?) \((.+?)\)/, 'Gate $1: $2 gave $3, you took $4 ($5)'],
  [/Il te manquait (\d+) boucliers?/, 'You were $1 shields short'], [/Il te manquait (\d+) archers?/, 'You were $1 archers short'], [/Il te manquait (\d+) épées?/, 'You were $1 swords short'],
  [/Combo (\d+) · \+/, 'Combo $1 · +'], [/Sans faute · \+/, 'Flawless · +'], [/Précision : (\d+) % de choix parfaits/, 'Accuracy: $1% perfect choices'], [/Bonnes réponses/, 'Correct answers'], [/Soldats/, 'Soldiers'],
  [/Élimination dans (\d+) m/, 'Elimination in $1 m'], [/Finale à (\d+)/, 'Final of $1'], [/Récupérer le jour (\d+)/, 'Claim day $1'], [/ · record (\d+) %/, ' · best $1%'], [/Fait aujourd’hui : (\d+) %/, 'Done today: $1%'],
  [/Aucune épée à convertir/, 'No sword to convert'], [/ éliminé \(dernier\)/, ' is out (last)'], [/Éliminé au point (\d+) !/, 'Out at gate $1!'], [/^(\d+)e$/, '#$1'], [/^1er !$/, '1st!'], [/✖ point (\d+)/, '✖ gate $1'], [/✖ finale/, '✖ final'],
  [/ te vole (\d+)/, ' steals $1 from you'], [/ volés à /, ' stolen from '], [/ attaque, bouclier !/, ' attacks, shielded!'], [/^\+(\d+) épées$/, '+$1 swords'], [/^\+(\d+) archers$/, '+$1 archers'], [/^\+(\d+) boucliers$/, '+$1 shields'],
  [/Amélioration disponible : /, 'Upgrade available: '], [/^(\d+) clés$/, '$1 keys'], [/^Note (\S+)$/, 'Grade $1'], [/^Record (\S+)$/, 'Best $1'], [/ pièces par heure, même hors jeu/, ' coins per hour, even offline'], [/ est battu/, ' is beaten'], [/ t’a battu/, ' beat you'], [/Trophées/, 'Trophies'], [/\bPuissance\b/, 'Power'], [/\bDéfense\b/, 'Defense'], [/\bRecrues\b/, 'Recruits'], [/\bButin\b/, 'Loot'], [/^Combat final$/, 'Final battle'],
  [/Arc d'or/, 'Golden bow'], [/Arc des maîtres/, 'Master bow'], [/Arbalète à fléchettes/, 'Dart crossbow'], [/Baliste à éclats/, 'Shrapnel ballista'], [/Souffle de dragon/, 'Dragon breath'], [/Tempête de flèches/, 'Arrow storm'], [/Fait évoluer ton arme :/, 'Evolves your weapon:'], [/Nouveau héros : /, 'New hero: '], [/^Portée$/, 'Range'], [/^Projectile$/, 'Projectile'], [/Clés : /, 'Keys: '], [/ pièces/g, ' coins'], [/ Pièces/g, ' Coins'],
];
function T(s) {
  if (LANG() !== 'en') return s; const k = String(s); if (EN[k]) return EN[k]; const t = k.trim(); if (EN[t]) return k.replace(t, EN[t]);
  let r = k; for (const [re, rep] of EN_RE) r = r.replace(re, rep); return r;
}
if (LANG() === 'en') {
  document.documentElement.lang = 'en';
  const i = TILES.findIndex(t => t[0] === 'culture'); if (i >= 0) TILES.splice(i, 1); // les questions n'existent qu'en français
  const tr = root => {
    if (!root || !root.nodeType) return; const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; const list = [];
    while ((n = w.nextNode())) if (/[A-Za-zÀ-ÿ]/.test(n.data)) list.push(n);
    for (const t of list) { const v = T(t.data); if (v !== t.data) t.data = v; }
  };
  tr(document.body);
  new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') { const v = T(m.target.data); if (v !== m.target.data) m.target.data = v; } else for (const nd of m.addedNodes) { if (nd.nodeType === 3) { const v = T(nd.data); if (v !== nd.data) nd.data = v; } else if (nd.nodeType === 1) tr(nd); } } })
    .observe(document.body, { subtree: true, childList: true, characterData: true });
}
