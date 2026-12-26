/* Run with: node scripts/update-offline-list.js   Lists every app file in sw.js so the whole app works offline.
   Run it after adding, renaming or changing files. */
const fs = require('fs'), path = require('path'), crypto = require('crypto'), root = path.join(__dirname, '..');
const files = ['index.html', 'install.html', 'manifest.webmanifest'], walk = d => fs.readdirSync(path.join(root, d)).sort().forEach(f => { const p = d + '/' + f; if (f.startsWith('.')) return; fs.statSync(path.join(root, p)).isDirectory() ? walk(p) : files.push(p); });
['css', 'js', 'assets'].forEach(walk);
const h = crypto.createHash('sha1'); files.forEach(f => h.update(f).update(fs.readFileSync(path.join(root, f))));
const version = h.digest('hex').slice(0, 10), out = `const CACHE = 'guitar-studio-${version}';\nconst FILES = ${JSON.stringify(files.filter(f => !/OFL/.test(f)))};`;
const sw = path.join(root, 'sw.js'), src = fs.readFileSync(sw, 'utf8'), next = src.replace(/\/\* list:start \*\/[\s\S]*?\/\* list:end \*\//, `/* list:start */\n${out}\n/* list:end */`);
if (process.argv.includes('--check')) { if (src !== next) { console.error('sw.js is out of date. Run: node scripts/update-offline-list.js'); process.exit(1); } console.log('Offline list is up to date.'); } else { fs.writeFileSync(sw, next); console.log(`Listed ${files.length} files, version ${version}.`); }
