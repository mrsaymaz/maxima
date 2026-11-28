#!/usr/bin/env node
// Writes dist/offline-shell.json (the app shell the service worker caches on install) and stamps a content hash
// into sw.js (src/ and dist/) so browsers pick up each new build. Run after changing any shell file: `npm run offline`.
// `npm run build` (scripts/verify.mjs) fails when the list or the hash is out of date.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';

const DIST=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..','dist');
const PREVIEWS=new Set(['environment-preview.js','partner-preview.js','task-preview.js','sw.js']);
export function shellFiles(dist=DIST){
 // The game page runs one bundle plus config.js (0.76.0) and fair-play.js (0.76.1); the separate modules serve only the preview pages.
 const top=fs.readdirSync(dist).filter(f=>f.endsWith('.css')||f==='config.js'||f==='fair-play.js'||f==='solmaxima.bundle.js').sort();
 const walk=dir=>fs.readdirSync(path.join(dist,dir),{withFileTypes:true}).flatMap(d=>d.isDirectory()?walk(path.join(dir,d.name)):[path.join(dir,d.name)]);
 const vendor=walk('vendor/libs/basis').filter(f=>/\.(js|wasm)$/.test(f)),fonts=walk('assets/fonts').filter(f=>/\.(woff2?|ttf|otf)$/.test(f)),icons=walk('icons'),guide=walk('assets/guide').filter(f=>f.endsWith('.webp'));
 return['./','index.html','manifest.webmanifest','icon.svg','data/lesson-catalog.json',...top,...vendor,...fonts,...icons,...guide].map(f=>f.split(path.sep).join('/'));
}
export function shellHash(files,dist=DIST){
 const h=crypto.createHash('sha256');for(const f of files){if(f==='./')continue;h.update(f);h.update(fs.readFileSync(path.join(dist,f)));}
 return h.digest('hex').slice(0,12);
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const files=shellFiles(),hash=shellHash(files);
 fs.writeFileSync(path.join(DIST,'offline-shell.json'),JSON.stringify({hash,files},null,1)+'\n');
 // The hash goes into both the source and the built worker, so src/ and dist/ stay in step.
 for(const sw of[path.join(DIST,'sw.js'),path.join(DIST,'..','src','sw.js')]){if(!fs.existsSync(sw))continue;const source=fs.readFileSync(sw,'utf8').replace(/const SHELL_HASH = ?'[^']*';|const SHELL_HASH='[^']*';/,m=>m.replace(/'[^']*'/,`'${hash}'`));fs.writeFileSync(sw,source);}
 console.log(`Offline shell: ${files.length} files, hash ${hash}`);
}
