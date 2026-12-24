const fs=require('fs'),vm=require('vm'),assert=require('assert')
process.chdir(__dirname)
const inline=fs.readFileSync('index.html','utf8').split('<script>').pop().split('</script>')[0]
let now=500,rev='a'.repeat(40),clock,dom={},events={},dest,ready=false
const ctx={location:{hostname:'test.github.io',href:'https://test.github.io/game/',replace:u=>dest=u},URL,AbortController,Date:{now:()=>now},document:{querySelector:q=>dom[q]??={},createElement:()=>({}),body:{appendChild:s=>dom.js=s},addEventListener:(n,f)=>events[n]=f},window:{yc9SavePoint:()=>ready},setTimeout:f=>clock=f,clearTimeout(){},setInterval:(f,d)=>{assert.equal(d,60000);events.poll=f},addEventListener:(n,f)=>events[n]=f,fetch:async()=>({ok:true,text:async()=>rev})}
;(async()=>{
 await vm.runInNewContext(inline,ctx)
 assert(dom.js.src.includes('avatar.js')&&dom.js.src.endsWith(rev))
 dom.js.onload()
 assert(dom.js.src.includes('campus.js')&&dom.js.src.endsWith(rev)&&dom['#materials'].src.endsWith(rev))
 now+=3000;await events.poll();assert(!dest)
 rev='b'.repeat(40);await events.visibilitychange();assert(!dest)
 ready=true;events.pointerdown();clock();assert(!dest);now+=3000;clock();assert(dest.endsWith(rev))
 console.log('Revision, cache, idle and deferred update checks passed')
 let saved
 global.sessionStorage={getItem:()=>saved,setItem:(k,v)=>saved=v,removeItem:()=>saved=undefined}
 const head=fs.readFileSync('test13.cjs','utf8').split('eval(src')[0].split('\n').slice(1).join('\n')
 eval(head+'\neval(src+"\\n keys.add(\'KeyW\');assert(!window.yc9SavePoint());keys.clear();walk(18);angle=1.357;assert(window.yc9SavePoint())");eval(src+"\\n assert.equal(spot,18);assert.equal(angle,1.357);console.log(\'Position restored\',spot,level)")')
})()
