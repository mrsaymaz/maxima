// 0.76.0: the game page runs one bundled classic script instead of ~150 modules behind an import map.
// iPhones only understand import maps from iOS 16.4 (older Android browsers not at all), so students on older
// phones saw a blank screen. scripts/build.mjs calls bundlePage() after building: it bundles src/corridor-app.js
// with everything it imports (three.js included) for Safari 15+, writes <out>/solmaxima.bundle.js, and rewrites
// <out>/index.html to load it behind a start-up guard (small patches for iOS 15.0-15.3, and a "could not start"
// message instead of a blank screen). src/index.html keeps the modules for development; the preview pages too.
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
import {build} from 'esbuild';
export const BUNDLE='solmaxima.bundle.js';
const threeAliases=src=>({name:'three-aliases',setup(b){
 b.onResolve({filter:/^three$/},()=>({path:path.join(src,'vendor/three.module.min.js')}));
 b.onResolve({filter:/^three\/addons\//},a=>({path:path.join(src,'vendor',a.path.slice('three/addons/'.length))}));
}});
const GUARD_CSS='<style>.boot-fail{position:fixed;inset:0;z-index:99999;display:grid;place-items:center;padding:24px;background:#102d31;color:#f4fbf7;font:16px/1.45 system-ui,-apple-system,sans-serif;text-align:center}.boot-fail[hidden]{display:none}.boot-fail div{max-width:420px}.boot-fail h2{margin:0 0 10px;font-size:22px}.boot-fail p{margin:0 0 14px}.boot-fail pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:12px;opacity:.7;margin:0 0 16px}.boot-fail button{border:0;border-radius:999px;padding:12px 22px;font:700 16px system-ui,sans-serif;background:#ffd25a;color:#102d31}</style>';
const GUARD='<div class="boot-fail" id="boot-fail" hidden role="alert"><div><h2>solMaxima could not start</h2><p></p><pre></pre><button type="button" onclick="location.reload()">Try again</button> <button type="button" style="background:transparent;color:#f4fbf7;box-shadow:inset 0 0 0 2px #f4fbf7" onclick="document.getElementById(\'boot-fail\').hidden=true">Continue anyway</button></div></div>'+
 '<script>/* Start-up guard: small patches for older phones, and a clear message instead of a blank screen. */'+
 '(function(){var d=function(o,k,v){if(o&&!o[k])try{Object.defineProperty(o,k,{value:v,writable:true,configurable:true});}catch(e){}};'+
 'var at=function(n){n=Math.trunc(n)||0;if(n<0)n+=this.length;return n<0||n>=this.length?undefined:this[n];};'+
 'var fl=function(f,t){for(var i=this.length-1;i>=0;i--)if(f.call(t,this[i],i,this))return this[i];};'+
 'var fli=function(f,t){for(var i=this.length-1;i>=0;i--)if(f.call(t,this[i],i,this))return i;return -1;};'+
 'var TA=Object.getPrototypeOf(Int8Array.prototype);[Array.prototype,String.prototype,TA].forEach(function(p){d(p,"at",at);});'+
 '[Array.prototype,TA].forEach(function(p){d(p,"findLast",fl);d(p,"findLastIndex",fli);});'+
 'd(Object,"hasOwn",function(o,k){return Object.prototype.hasOwnProperty.call(o,k);});'+
 'd(window,"structuredClone",function(v){return v===undefined?v:JSON.parse(JSON.stringify(v));});'+
 'var box=document.getElementById("boot-fail"),ready=false,seen=0;'+
 'function fail(msg,detail){if(ready)return;box.querySelector("p").textContent=msg;box.querySelector("pre").textContent=detail||"";box.hidden=false;}'+
 'window.solMaximaBootFail=fail;'+
 'try{if(!document.createElement("canvas").getContext("webgl2"))fail("This phone or browser cannot show the 3D world.","WebGL 2 is missing. Update the phone\'s software, or open the game in Chrome or Safari.");}catch(e){}'+
 'window.addEventListener("error",function(e){fail("Something went wrong while the game was loading.",(e.error&&e.error.message)||e.message||"");});'+
 'window.addEventListener("unhandledrejection",function(e){var r=e.reason;fail("Something went wrong while the game was loading.",String(r&&r.message||r||""));});'+
 'var poll=setInterval(function(){if(document.querySelector("#world canvas")&&window.solMaximaLoaded){if(++seen>=8){ready=true;clearInterval(poll);}}},1000);'+
 'setTimeout(function(){if(!window.solMaximaLoaded||!document.querySelector("#world canvas"))fail("Loading is taking too long.","Check the internet connection, then try again.");},60000);'+
 '})();</script>';
export async function bundlePage(src,out){
 const result=await build({entryPoints:[path.join(src,'corridor-app.js')],bundle:true,format:'iife',write:false,
  // Whitespace and syntax are minified but names are kept: three.js's KTX2Loader builds its texture worker from the
  // source text of one of its functions, which must still use the names the worker is given.
  minifyWhitespace:true,minifySyntax:true,minifyIdentifiers:false,
  // Safari 15 is the oldest iPhone browser with WebGL 2; esbuild lowers newer syntax to what it understands.
  target:['es2020','safari15','chrome89'],plugins:[threeAliases(src)],legalComments:'none',charset:'utf8',logLevel:'warning',
  banner:{js:'/* solMaxima by Mr. Saymaz · the game bundled for older phones (scripts/bundle-page.mjs) · three.js (MIT) by the three.js authors. */'},
  footer:{js:'window.solMaximaLoaded=true;'}});
 const code=result.outputFiles[0].contents,hash=crypto.createHash('sha256').update(code).digest('hex').slice(0,12);
 fs.writeFileSync(path.join(out,BUNDLE),code);
 const page=path.join(out,'index.html');let html=fs.readFileSync(page,'utf8');
 const map=/\s*<script type="importmap">[\s\S]*?<\/script>/,entry=/<script type="module" src="corridor-app\.js"><\/script>/;
 if(!map.test(html)||!entry.test(html))throw Error('src/index.html: expected the import map and <script type="module" src="corridor-app.js">');
 html=html.replace(map,'\n    '+GUARD_CSS).replace(entry,GUARD+`<script defer src="${BUNDLE}?v=${hash}" onerror="window.solMaximaBootFail&&solMaximaBootFail('The game file could not load.','Check the internet connection, then try again.')"></script>`);
 fs.writeFileSync(page,html);
 return {file:BUNDLE,bytes:code.length,hash};
}
