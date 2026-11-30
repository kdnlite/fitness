// node set-app.mjs fit|gym : sets name, id, window URL and icon source for one Windows app.
import fs from 'fs';
const app = process.argv[2] === 'gym' ? 'gym' : 'fit';
const p = 'src-tauri/tauri.conf.json', c = JSON.parse(fs.readFileSync(p, 'utf8'));
const A = app === 'gym'
  ? { name: 'KDN Gym Manager', id: 'com.kdnfitness.gymdesktop', url: 'https://kdnfitness.com/?app=gym', cat: 'Business', desc: 'KDN Gym Manager for Windows' }
  : { name: 'KDN Fitness', id: 'com.kdnfitness.desktop', url: 'https://kdnfitness.com/?app=desk', cat: 'HealthcareAndFitness', desc: 'KDN Fitness for Windows' };
c.productName = A.name; c.identifier = A.id; c.app.windows[0].title = A.name; c.app.windows[0].url = A.url;
c.bundle.category = A.cat; c.bundle.shortDescription = A.desc;
fs.writeFileSync(p, JSON.stringify(c, null, 2));
console.log('desktop app:', A.name, A.url);
