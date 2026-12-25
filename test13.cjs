const fs=require('fs'),assert=require('assert')
let drawn=0,frames=[],size=0
const el=()=>({children:[],style:{},append(e){this.children.push(e)},replaceChildren(){this.children=[]},replaceWith(c){elements.canvas=c},classList:{toggle(){}},setPointerCapture(){},addEventListener(){},getContext(type){return type==='webgl'?null:{createImageData:(w,h)=>({data:new Uint8Array(w*h*4)}),putImageData(im){drawn++;size=im.data.length}}}})
let elements={}
global.document={querySelector:s=>elements[s]??=el(),createElement:el};global.window=global;global.innerWidth=1920;global.innerHeight=1080;global.devicePixelRatio=1.25;global.requestAnimationFrame=f=>frames.push(f)
if(fs.existsSync('scene-cache.js'))eval(fs.readFileSync('scene-cache.js','utf8'));
const src=fs.readFileSync('avatar.js','utf8')+'\n'+fs.readFileSync('campus.js','utf8')
eval(src+"\n"+fs.readFileSync("routes13.js","utf8").replace(/^\uFEFF/,""))
