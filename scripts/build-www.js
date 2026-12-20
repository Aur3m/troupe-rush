// Prépare le dossier www/ de l'application : le jeu, Three.js en local (aucun CDN, fonctionne hors ligne) et la politique de confidentialité.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), www = path.join(root, 'www');
fs.mkdirSync(www, { recursive: true });
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
html = html.replace('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', 'three.min.js');
fs.writeFileSync(path.join(www, 'index.html'), html);
fs.copyFileSync(path.join(root, 'node_modules/three/build/three.min.js'), path.join(www, 'three.min.js'));
if (fs.existsSync(path.join(root, 'privacy.html'))) fs.copyFileSync(path.join(root, 'privacy.html'), path.join(www, 'privacy.html'));
console.log('www prêt :', fs.readdirSync(www).join(', '));
