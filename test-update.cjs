const fs=require('fs'),vm=require('vm'),assert=require('assert')
process.chdir(__dirname)
const html=fs.readFileSync('index.html','utf8')
const inline=html.split('<script>').pop().split('</script>')[0]
let now=500,rev='a'.repeat(40),clock,dom={"#busy":{style:{}}},events={},dest,ready=false
const scripts=[],timers=[],frames=[]
const ctx={location:{hostname:'test.github.io',href:'https://test.github.io/game/',replace:u=>dest=u},URL,AbortController,Date:{now:()=>now},
 document:{querySelector:q=>dom[q]??={},createElement:()=>({remove(){}}),body:{appendChild:s=>scripts.push(s)},addEventListener:(n,f)=>events[n]=f},
 window:{yc9SavePoint:()=>ready,addEventListener(){},removeEventListener(){}},
 requestAnimationFrame:f=>frames.push(f),setTimeout:(f,d)=>{timers.push([d,f]);clock=f},clearTimeout(){},setInterval:(f,d)=>{assert.equal(d,60000);events.poll=f},addEventListener:(n,f)=>events[n]=f,
 fetch:()=>{throw Error('Network requested before first frame')}}
;(async()=>{
 const template=html.split('id="campus-source">')[1].split('</script>')[0]
 const bundle=template.replace(/\{% include_relative (scene-cache\.js|avatar\.js|campus\.js) %\}/g,(_,name)=>fs.readFileSync(name,'utf8'))
 assert(bundle.includes('function studentMesh(')&&bundle.includes('function drawScene('))
 new vm.Script(bundle)
 dom['#campus-source']={textContent:bundle,remove(){}}
 vm.runInNewContext(inline.replace(/\{\{ site.github.build_revision \}\}/g,rev),ctx)
 while(frames.length)frames.shift()()
 assert.equal(scripts.length,1)
 assert.equal(scripts[0].textContent,bundle)
 assert(!scripts[0].src && !events.poll)
 assert.equal(ctx.window.yc9VersionQuery,'?v='+rev)
 ctx.window.yc9FirstFrame()
 assert.equal(dom['#busy'].style.display,'none')
 // Raw local checkout still starts both files in source order.
 const local=[]
 const localCtx={...ctx,addEventListener(){},window:{...ctx.window},location:{hostname:'localhost',href:'http://localhost/'},
  document:{...ctx.document,querySelector:q=>q==='#campus-source'?{textContent:template}:{style:{}},body:{appendChild:s=>local.push(s)}}}
 vm.runInNewContext(inline,localCtx)
 while(frames.length)frames.shift()()
 assert.deepEqual(local.map(s=>s.src),['./scene-cache.js','./avatar.js','./campus.js'])
 assert(local.every(s=>s.async===false))
 ctx.fetch=async()=>({ok:true,text:async()=>rev})
 console.log('Embedded startup without a network request passed')
 now+=3000;await events.poll();assert(!dest)
 rev='b'.repeat(40);await events.visibilitychange();assert(!dest)
 ready=true;events.pointerdown();clock();assert(!dest);now+=3000;clock();assert(dest.endsWith(rev))
 console.log('Revision, cache, idle and deferred update checks passed')
 let saved
 global.sessionStorage={getItem:()=>saved,setItem:(k,v)=>saved=v,removeItem:()=>saved=undefined}
 const head=fs.readFileSync('test13.cjs','utf8').split('eval(src')[0].split('\n').slice(1).join('\n')
 eval(head+'\neval(src+"\\n keys.add(\'KeyW\');assert(!window.yc9SavePoint());keys.clear();walk(18);angle=1.357;assert(window.yc9SavePoint())");eval(src+"\\n assert.equal(spot,18);assert.equal(angle,1.357);console.log(\'Position restored\',spot,level)")')
})()
