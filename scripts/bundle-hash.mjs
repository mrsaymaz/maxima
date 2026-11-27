// Which files go into dist/solmaxima.bundle.js, and a hash of them, so `npm run build` can tell when the
// bundle is older than the modules it was made from. No esbuild needed here (Netlify only verifies).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';

export const DIST=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..','dist');
export const BUNDLE='solmaxima.bundle.js';
// Not part of the game bundle: the worker, the League address (edited on the server), previews, the bundle itself.
const OUTSIDE=new Set([BUNDLE,'sw.js','config.js','environment-preview.js','partner-preview.js','task-preview.js']);
export function bundleSources(dist=DIST){
 const walk=dir=>fs.readdirSync(path.join(dist,dir),{withFileTypes:true}).flatMap(d=>d.isDirectory()?walk(path.join(dir,d.name)):[path.join(dir,d.name)]);
 const top=fs.readdirSync(dist).filter(f=>f.endsWith('.js')&&!OUTSIDE.has(f)).sort();
 return[...top,...walk('vendor').filter(f=>f.endsWith('.js')).sort()].map(f=>f.split(path.sep).join('/'));
}
export function bundleHash(dist=DIST){
 const h=crypto.createHash('sha256');for(const f of bundleSources(dist)){h.update(f);h.update(fs.readFileSync(path.join(dist,f)));}
 return h.digest('hex').slice(0,12);
}
