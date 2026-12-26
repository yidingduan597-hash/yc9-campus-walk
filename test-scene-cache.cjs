const fs=require('node:fs'),zlib=require('node:zlib'),assert=require('node:assert/strict');
process.chdir(__dirname);let elements={};
const el=()=>({children:[],style:{},append(e){this.children.push(e)},replaceChildren(){this.children=[]},replaceWith(c){elements.canvas=c},classList:{toggle(){}},setPointerCapture(){},addEventListener(){},getContext(type){return type==='webgl'?null:{createImageData:(w,h)=>({data:new Uint8Array(w*h*4)}),putImageData(){}}}});
global.document={querySelector:s=>elements[s]??=el(),createElement:el};global.window=global;
global.innerWidth=960;global.innerHeight=640;global.devicePixelRatio=1;global.requestAnimationFrame=()=>{};
eval(fs.readFileSync('scene-cache.js','utf8'));
let t=Date.now();
eval(fs.readFileSync('avatar.js','utf8')+'\n'+fs.readFileSync('campus.js','utf8')+`
{
assert(collisionCacheUsed,'Static cache invalid, run node build-scene-cache.cjs');
let sh=2166136261,st=fs.readFileSync('campus.js','utf8').replace(/\\r\\n/g,'\\n').trim();
for(let i=0;i<st.length;i++)sh=Math.imul(sh^st.charCodeAt(i),16777619);
assert.equal(window.yc9CollisionCache.sourceHash,(sh>>>0).toString(16).padStart(8,'0'),'Source changed: rerun cache builder');
const exact=maps.map(m=>new Uint8Array(m.length));buildCollision(exact);
for(let i=0;i<maps.length;i++)assert(Buffer.from(exact[i]).equals(Buffer.from(maps[i])),'collision map '+i);
const raw=zlib.gunzipSync(fs.readFileSync('lighting.bin.gz'));
assert.equal(raw.subarray(0,12).toString(),'YC9L'+sceneSignature());
assert.equal(raw.length,12+L*L*4+2048*2048);
const fail=maps.map(m=>new Uint8Array(m.length));
assert.equal(restoreCollision(fail,{...window.yc9CollisionCache,signature:'00000000'}),false);
const warn=console.warn,diagnostics=[];
try{
 console.warn=(...args)=>diagnostics.push(args);
 assert.equal(restoreCollision(fail,{...window.yc9CollisionCache,maps:['/w==',...window.yc9CollisionCache.maps.slice(1)]}),false);
}finally{console.warn=warn}
assert.equal(diagnostics.length,1);
assert.match(diagnostics[0][0],/Collision cache unavailable/);
assert.equal(diagnostics[0][1].message,'Invalid collision cache');
for(const m of fail)assert(!m.some(Boolean));
console.log('Five collision maps byte-equivalent, stale/corrupt cache fallback valid, lighting asset size and signature valid; '+(Date.now()-t)+' ms');
}`);
