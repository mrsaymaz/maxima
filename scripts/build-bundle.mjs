#!/usr/bin/env node
// Bundles the game (dist/corridor-app.js, every module it imports and three.js) into one classic script,
// dist/solmaxima.bundle.js. Phones then load one file instead of about 150, and browsers without import maps
// (iPhones before iOS 16.4, older Android browsers) can run the game. The modules stay in dist as the source
// the tests run against. Run after changing any module: `npm run bundle` (it also refreshes the offline shell).
import {build} from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {DIST,BUNDLE,bundleHash} from './bundle-hash.mjs';

const {version}=JSON.parse(fs.readFileSync(path.join(DIST,'..','package.json'),'utf8'));
const hash=bundleHash();
await build({
 entryPoints:[path.join(DIST,'corridor-app.js')],bundle:true,format:'iife',minify:true,
 // Safari 15 is the oldest iPhone browser with WebGL 2; esbuild lowers newer syntax to what it understands.
 target:['es2020','safari15','chrome89'],
 alias:{'three':path.join(DIST,'vendor/three.module.min.js'),'three/addons/loaders/GLTFLoader.js':path.join(DIST,'vendor/loaders/GLTFLoader.js')},
 outfile:path.join(DIST,BUNDLE),legalComments:'none',charset:'utf8',logLevel:'warning',
 banner:{js:`/* solMaxima v${version} by Mr. Saymaz · bundle of sources ${hash} · three.js (MIT) by the three.js authors. */`},
 footer:{js:'window.solMaximaLoaded=true;'}
});
const html=path.join(DIST,'index.html');
fs.writeFileSync(html,fs.readFileSync(html,'utf8').replace(/solmaxima\.bundle\.js\?v=[\w.]+/,`${BUNDLE}?v=${hash}`));
console.log(`Bundle: ${BUNDLE} ${(fs.statSync(path.join(DIST,BUNDLE)).size/1024).toFixed(0)} KB, sources ${hash}`);
execFileSync(process.execPath,[path.join(DIST,'..','scripts','build-offline.mjs')],{stdio:'inherit'});
