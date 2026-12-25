// Offline cache compiler. Run after changing campus geometry or collision assumptions.
// Uses the same scene, collision and lighting functions as the browser.
const fs=require('node:fs'),zlib=require('node:zlib'),assert=require('node:assert/strict');
process.chdir(__dirname);
let elements={},frames=[];
const el=()=>({children:[],style:{},append(e){this.children.push(e)},replaceChildren(){this.children=[]},replaceWith(c){elements.canvas=c},classList:{toggle(){}},setPointerCapture(){},addEventListener(){},getContext(type){return type==='webgl'?null:{createImageData:(w,h)=>({data:new Uint8Array(w*h*4)}),putImageData(){}}}});
global.document={querySelector:s=>elements[s]??=el(),createElement:el};
global.window=global;global.innerWidth=960;global.innerHeight=640;global.devicePixelRatio=1;
global.requestAnimationFrame=f=>frames.push(f);
const start=Date.now(),src=fs.readFileSync('avatar.js','utf8')+'\n'+fs.readFileSync('campus.js','utf8');
function encodeMap(map){
 let bytes=[],end=0,i=0;
 const variable=n=>{while(n>=128){bytes.push((n&127)|128);n=Math.floor(n/128)}bytes.push(n)};
 while(i<map.length){if(!map[i]){i++;continue}let from=i;while(i<map.length&&map[i])i++;variable(from-end);variable(i-from);end=i;}
 return Buffer.from(bytes).toString('base64');
}
eval(src+`{
const sig=sceneSignature();
let sourceHash=2166136261,sourceText=fs.readFileSync('campus.js','utf8').replace(/\\r\\n/g,'\\n').trim();
for(let i=0;i<sourceText.length;i++)sourceHash=Math.imul(sourceHash^sourceText.charCodeAt(i),16777619);
const data={signature:sig,sourceHash:(sourceHash>>>0).toString(16).padStart(8,'0'),vertices:V.length,furnishCount:furnish.length,maps:maps.map(encodeMap)};
const check=maps.map(map=>new Uint8Array(map.length));
assert(restoreCollision(check,data));
for(let i=0;i<maps.length;i++)assert(Buffer.from(maps[i]).equals(Buffer.from(check[i])),'map '+i);
const cache='// Generated from the source mesh; do not edit.\\nwindow.yc9CollisionCache='+JSON.stringify(data)+';\\n';
console.log('Collision cache compiled and all five grids verified byte-for-byte',sig,Buffer.byteLength(cache),'bytes',Date.now()-start,'ms');
fs.writeFileSync('scene-cache.js',cache);
const packed=packLighting();
const raw=Buffer.concat([Buffer.from('YC9L'+sig),Buffer.from(packed.data),Buffer.from(packed.contact)]);
const gzip=zlib.gzipSync(raw,{level:9});
assert(zlib.gunzipSync(gzip).equals(raw));
fs.writeFileSync('lighting.bin.gz',gzip);
console.log('Lighting cache compiled and round-tripped',gzip.length,'bytes',Date.now()-start,'ms');
}`);
