console.log('triangles',V.length/12)
for(let i=0;i<places.length;i++){walk(i);assert(free(cx,cz),places[i][0])}
assert(!src.includes('暂定')&&!src.includes('跨栏'))
function go(x,z){
 keys.clear();speed=0;keys.add('KeyW')
 for(let n=0;n<2500;n++){
 let d=Math.hypot(x-cx,z-cz)
 if(d<.14)break
 angle=Math.atan2(cx-x,cz-z)
 advance(Math.min(1/60,d/21))
 }
 keys.clear();advance(.11)
 assert(Math.hypot(x-cx,z-cz)<.15,'stuck at '+[cx,cz,level]+' target '+[x,z])
}
function dash(ang){
 angle=ang;keys.add('KeyW');keys.add('ShiftLeft')
 for(let j=0;j<4;j++)advance(.25)
 keys.clear();advance(.1)
}
for(let pace0 of [2,6]){
setPace(pace0)
for(let [i,[a,b,z]] of classrooms.entries()){
 let t=a+27
 walk(2);cx=t;cz=z+28
 go(t,z+10)
 for(let f=0;f<5;f++){
 assert(Math.abs(level-floors[f])<.001)
 go(a+49.2,z+10);go(a+49.2,z-3);go(a+49.2,z+10)
 if(i===3&&f===2){go(768,1226.45);dash(0);assert(cz>1222&&cz<1225);go(768,z+10)}
 if(f===1&&i<3){go(bridges[i],z+10);go(bridges[i],classrooms[i+1][2]+10);go(bridges[i],z+10)}
 go(a+59,z+10);dash(0);assert(cz>=z+5.5,[i,f,cx,cz,level,z].join());dash(Math.PI);assert(cz<=z+14.5)
 go(a+59,z+10);go(t,z+10)
 if(f<4){go(t,z-12);go(t+7.25,z-12);go(t+7.25,z+10)}
 }
 for(let f=4;f>0;f--){
 go(t+7.25,z+10);go(t+7.25,z-12);go(t,z-12);go(t,z+10)
 assert(Math.abs(level-floors[f-1])<.002)
 }
 go(t,z+26);console.log('roundtrip',hallNames[i],pace0)
}}
walk(19);go(387,542);go(387,557);assert(level===.24);go(387,532);assert(level===1.37)
walk(21);go(628.5,489);sit();assert(seated);sit();assert(!seated&&free(cx,cz))
walk(11);jump();advance(.22);assert(air&&feet>1);advance(.55);assert(!air)
walk(5);setPace(6)
for(let f=0;f<2;f++){
 go(716,1223);go(716,1202);go(723.25,1202);go(723.25,1224)
 assert(Math.abs(level-floors[f+1])<.002)
}
go(768,1226.45);assert(Math.abs(level-17.2)<.002)
assert($('#sub').textContent.includes('三楼'))
console.log($('#sub').textContent,'PASS')


walk(7)
setPace(2)
assert(!bob&&picture.fov===82&&picture.turn===55)
keys.add('KeyW')
const origin=eye
for(let i=0;i<120;i++){advance(1/60);assert(Math.abs(eye-origin)<1e-8)}
keys.clear();advance(.1);const stop=cz;advance(.1);assert(stop===cz)
const heading=angle;keys.add('ArrowLeft');advance(.5);keys.clear();assert(angle-heading>.34&&angle-heading<.41)
let stored={}
global.localStorage={setItem:(key,v)=>stored[key]=v}
options.showModal=()=>options.open=true;options.close=()=>options.open=false
$('#settings').onclick()
window.onkeydown({code:'KeyW',key:'w'});jump();assert(!air&&!keys.size)
$('#turn').oninput({target:{value:'55'}});$('#fov').oninput({target:{value:'92'}})
$('#reticle').onchange({target:{checked:true}})
assert(!$('#aim').hidden&&picture.fov===92&&picture.turn===55)
const oldgpu=gpu
gpu=()=>{}
let widths=[]
for(const q of ['smooth','hd','fine']){$('#'+q).onclick();widths.push(Math.round(renderScale()*innerWidth))}
assert.deepEqual(widths,[1920,2400,3264])
assert(JSON.parse(stored['yc9.stable12.view']).quality==='fine')
assert(Math.round(renderScale(true)*innerWidth)===3840)
console.log('resolution presets for 1920 x 1080 @ 125%',widths)
$('#resetView').onclick();$('#done').onclick();assert(!options.open&&picture.turn===55&&!$('#aim').hidden)
window.onkeydown({code:'KeyB',key:'b'});assert(bob);window.onkeydown({code:'KeyB',key:'b'});assert(!bob)
gpu=oldgpu
walk(5);setPace(6)
let change=0,previous=eye
function stairTest(x,z) {
 let delta=Math.hypot(cx-x,cz-z)
 for(let j=0;delta>.08&&j<1400;j++){
  angle=Math.atan2(cx-x,cz-z);keys.add('KeyW');advance(Math.min(1/60,delta/25))
  delta=Math.hypot(cx-x,cz-z);change=Math.max(change,Math.abs(eye-previous));previous=eye
 }
 keys.clear();advance(1);previous=eye;assert(delta<=.08)
}
for(let i=0;i<4;i++){
 stairTest(716,1202);stairTest(723.25,1202);stairTest(723.25,1224);stairTest(716,1224)
}
console.log('largest camera height change per frame at 60Hz',change)
assert(change<.12)
walk(9);innerWidth=360;innerHeight=240;paint();assert(drawn>0)
console.log('Flat ground, stop, turn, menu, jump guard, preferences, stair transitions and compatibility renderer PASS')


let calls8=[],tiles8=[],download8=false
document.createElement=tag=>tag==='canvas'?{getContext:()=>({drawImage:(c,x,y)=>tiles8.push([x,y])}),toBlob(cb){cb(new Blob(['png']))}}:{click(){download8=this.download}}
global.setTimeout=()=>{}
innerWidth=1920;innerHeight=1080
gpu=(...params)=>calls8.push(params)
$('#export8').onclick()
assert.strictEqual(download8,'银川九中_7680x4320.png')
for(let j=0;j<9;j++){
 let x=j%3,y=Math.floor(j/3)
 assert.deepEqual(calls8[j],[7680,4320,x*2560,y*1440])
 assert.deepEqual(tiles8[j],[x*2560,(2-y)*1440])
}
assert.strictEqual(calls8.length,10)
assert.strictEqual(picture.quality,'hd')
console.log('Export 9 tiles, placement and live resolution restore OK',calls8[9])
document.createElement=el;console.log(places.map(p=>p[0]));gallery11.showModal=()=>gallery11.open=true;gallery11.close=()=>gallery11.open=false;show11();for(let j=0;j<5;j++){browse11(j);$("#go11").onclick();console.log(spot,places[spot][0],level)}


for(let hz of [30,60,120]){
 walk(7);let a=angle;keys.add('ArrowRight')
 for(let i=0;i<hz;i++)advance(1/hz)
 keys.clear();let stop=angle
 for(let i=0;i<hz;i++)advance(1/hz)
 assert(!turning()&&Math.abs(angle-stop)<.022)
 console.log(hz,(a-angle)*180/Math.PI,'tail',(stop-angle)*180/Math.PI)
 queueLook(999,888,false);advance(1/hz);assert(Math.abs(angle-stop)<.1)
 window.onblur();assert(!turning())
}
$('#calm').onclick();walk(7);let old=angle
for(let repeat of [false,true])window.onkeydown({code:'ArrowLeft',repeat,preventDefault(){}})
assert(Math.abs(angle-old-Math.PI/12)<1e-6)
queueLook(4,0,false);advance(.016);assert(!turning())
console.log('comfort pass')

setPace(6)
walk(25)
for(let f=0;f<2;f++){
 go(409.8,542.75);go(409.8,530);go(415.4,530);go(415.4,542.75)
 assert(Math.abs(level-meals[f+1])<.001);go(387,542.75);go(387,531);go(387,542.75)
 console.log('meal',level)
}
for(let f=1;f>=0;f--){
 go(415.4,542.75);go(415.4,530);go(409.8,530);go(409.8,542.75)
 assert(Math.abs(level-meals[f])<.001)
}
go(387,542.75);go(387,554)
walk(13);go(598,412);go(598,347);go(664.49,347);assert(level>14);go(598,347);go(598,441)
walk(30);go(668.51,347);assert(level>12);go(702,347)
console.log('Gym pass')
for(let t of flights){
 walk(13);cx=t.x;cz=t.front+1
 console.log('front',t.x,t.front,free(cx,cz))
 go(t.x,t.front-t.n*t.depth+.64)
 assert(Math.abs(level-.24-t.n*t.r)<.01)
 go(t.x,t.front+1)
}
for(let [a,b,m] of classrooms)for(let F=0;F<5;F++){
 walk(4);cx=a+50.6;cz=m-.5;level=floors[F];go(a+48.5,cz);assert(Math.abs(level-floors[F]-.36)<.001)
 go(a+50.6,cz);assert(level===floors[F])
}
console.log('platforms pass')
for(const hz of [30,60,120])for(const pace0 of [1,3,6])for(const shift of [false,true]){
 setPace(pace0)
 for(const [i,x,z,head,l] of [[30,696,347,P/4,.24],[29,637,347,-P/4,2.4],[25,409.8,542,0,1.37],[5,716,1217,0,.24],[13,598,434,0,.24]]){
  walk(i);cx=x;cz=z;level=l;angle=head;keys.add('KeyW');if(shift)keys.add('ShiftLeft')
  const v=3.25*pace0*(shift?1.75:1)
  speed=v
  for(let j=0;j<Math.floor(6*hz/v);j++){advance(1/hz);assert(Math.abs(speed-v)<1e-5)}
  assert(Math.hypot(cx-x,cz-z)>6-v/hz-.01)
  walk(i);cx=x;cz=z;level=l;angle=head;keys.add('KeyW');if(shift)keys.add('ShiftLeft')
  jump();let ymax=l
  for(let j=0;j<hz;j++){advance(1/hz);ymax=Math.max(ymax,level+feet);if(!air)break}
  assert(!air&&ymax>l+.7&&level>l,[hz,pace0,shift,i,level,l,ymax])
 }
}
console.log('90 sprint and 90 jump trials OK')



for(const i of [5,25,29,30,31,27]){
 walk(i);keys.add('KeyW');pitch=1.36
 for(let j=0;j<29;j++){
  if(j===9)jump()
  advance(1/60)
  const body=pose13();assert(body.length>3000&&body.length<limbs.length&&body.every(Number.isFinite))
 }
}
console.log('leg poses pass')

// Each point on the stand backdrop must have a single material at the wall depth.
{
 const plane=668,faces=[]
 for(let i=0;i<V.length;i+=12){
   if(V[i]!==plane||V[i+4]!==plane||V[i+8]!==plane)continue
   const y=V[i+1],z=V[i+2],a=V[i+5]-y,b=V[i+6]-z,c=V[i+9]-y,d=V[i+10]-z,det=a*d-b*c
   if(Math.abs(det)<1e-6)continue
   faces.push((Y,Z)=>{
     const u=((Y-y)*d-(Z-z)*c)/det,v=(a*(Z-z)-b*(Y-y))/det
     return u>0&&v>0&&u+v<1
   })
 }
 let probes=0,duplicates=0,gaps=0
 for(let y=3.121;y<28;y+=.334)for(let z=271.137;z<423;z+=1.13){
   const hit=faces.filter(inside=>inside(y,z)).length
   probes++;if(!hit)gaps++;if(hit>1)duplicates++
 }
 console.log('Stand backdrop probes',probes,'overlaps',duplicates,'gaps',gaps)
 assert.strictEqual(duplicates+gaps,0,'Missing or overlapping gym wall faces')
}

// Student model, interaction and collision regression tests.
{
 const all=Array.from(new Set(Array.from(tops.values()).flat()))
 function setup(p,front){
  walk(4);cx=p.x;cz=p.z+front*(p.d+.58);angle=front>0?0:Math.PI;level=smoothY=p.base;setPace(1)
  assert(terrain(cx,cz)>0,'start '+p.kind)
 }
 for(const kit of swatches)for(const girl of [true,false]){
  Object.assign(student,{girl,kit})
  walk(11)
  for(const full of [true,false])for(const look of [0,1.475]){
   pitch=look
   const mesh=pose13(full)
   assert(mesh.length>30000&&mesh.length<limbs.length&&mesh.every(Number.isFinite))
   if(full){
    let maxY=-Infinity,minY=Infinity
    for(let j=1;j<mesh.length;j+=4){maxY=Math.max(maxY,mesh[j]);minY=Math.min(minY,mesh[j])}
    assert(maxY-minY>3.91&&maxY-minY<4.13)
   }
  }
 }
 for(const kind of ['desk','chair','meal','stool']){
  const bases=kind==='desk'||kind==='chair'?floors:meals
  for(const base of bases){
   const p=all.find(o=>o.kind===kind&&o.base===base)
   assert(p,kind+base)
   setup(p,-1)
   keys.add('KeyW');advance(.3)
   assert(level===base&&cz<p.z-p.d,'side '+kind)
   jump()
   for(let i=0;i<90;i++){
    advance(1/90)
    if(cz>p.z-.09)keys.clear()
   }

   assert(!air&&Math.abs(level-p.top)<.01,'landing '+kind)
   if(p.face!==null){
    sit();assert(seated&&occupied.kind===kind)
    assert(pose13(true).every(Number.isFinite));sit();assert(!seated)
   }
   keys.add('KeyS');advance(.95);keys.clear();advance(.5)
   assert(!air&&level===base,'drop '+kind)
  }
 }
 for(const kind of ['canopy','lane','piano','chair','stool']){
  const p=all.find(o=>o.kind===kind)
  walk(4);cx=p.x;cz=p.z;level=smoothY=p.top
  sit();assert(seated&&occupied.kind===kind,kind)
  keys.add('KeyW');advance(.05);assert(!seated)
 }
 walk(9);pitch=.16;student.third=true
 const initial=[cx,cz,eye,pitch]
 // In the software harness all six HD outfits wait for WebGL without drawing a placeholder.
 for(const girl of [false,true])for(const kit of swatches){
  const prev={...student}
  Object.assign(student,{girl,kit})
  assert(Track36.active(student)&&awaitingTrack())
  withCamera(()=>assert(!renderedBody&&!trackPose))
  const ready=Object.getOwnPropertyDescriptor(Track36,'ready')
  const beforeGPU=gpu, beforeDraw=trackDraw
  Object.defineProperty(Track36,'ready',{value:true,configurable:true})
  gpu=true;trackDraw=()=>{}
  withCamera(()=>assert(trackPose.full&&trackPose.motion&&Math.hypot(cx-initial[0],cz-initial[1])>4))
  student.third=false;pitch=Math.PI/2
  withCamera(()=>assert(!trackPose.full&&trackPose.motion&&!renderedBody))
  pitch=initial[3];gpu=beforeGPU;trackDraw=beforeDraw
  Object.defineProperty(Track36,'ready',ready)
  Object.assign(student,prev)
 }
 // Exercise the original procedural camera path independently.
 const activeHD=Track36.active
 Track36.active=()=>false
 withCamera(()=>{assert(renderedBody&&Math.hypot(cx-initial[0],cz-initial[1])>4)})
 Track36.active=activeHD
 assert.deepEqual(initial,[cx,cz,eye,pitch])
 assert(cameraHit(663,8,347,1,0,0,12)<5.1)
 assert(terrain(330,547)<0&&terrain(668,347)<0)
 assert(softLeaves.length>100)
 let probes=0
 for(const [a,b] of softLeaves)for(let i=a;i<b;i+=4){
  if(V[i+1]<3.81&&terrain(V[i],V[i+2])>0)probes++
 }
 assert(probes>500)
 console.log('Student meshes, furniture, seating, walls and camera OK. Low willow points open:',probes)
}

// Each contact owns its own direction. Lifting the jump finger must not stop a run.
{
 function trial(code,rate,keyboard=false,warm=true){
  walk(9);cx=816;cz=344;angle=0;level=smoothY=.24;setPace(rate)
  const pad=el(),touch={pointerId:21,preventDefault(){}}
  const press=code=>window.onkeydown({code,preventDefault(){}})
  bindPad(pad,code)
  if(keyboard){press(code);press('ShiftLeft')}
  else pad.onpointerdown(touch)
  if(warm)advance(.42)
  const origin=cz
  if(keyboard){press('Space');window.onkeyup({code:'Space'})}
  else leap.onpointerdown({...touch,pointerId:22})
  assert(air)
  let peak=0
  for(let i=0;i<120;i++){advance(1/120);peak=Math.max(peak,feet)}
  assert(!air && (origin-cz)*(code==='KeyW'?1:-1)>1.85)
  if(keyboard){window.onkeyup({code});window.onkeyup({code:'ShiftLeft'})}
  else pad.onpointerup(touch)
  assert(!keys.size&&!padTouches.size)
  return peak
 }
 const still=trial('KeyW',1,false,false),walkPeak=trial('KeyS',1)
 const run=trial('KeyW',6),back=trial('KeyS',6),sprint=trial('KeyW',1,true)
 assert(Math.abs(still-1.926)<.005&&Math.abs(walkPeak-still)<.005)
 for(const h of [run,back,sprint])assert(h>still*1.29&&h<2.51)
 console.log('Simultaneous direction and jump OK. Normal / running apex:',still,run)
}

// Recreate the height crossing that used to switch off polished reflections.
{
 let cases=0
 for(const [left,right,z] of classrooms)for(const y of floors){
  walk(4);keys.clear();cx=left+81;cz=z+10;angle=-Math.PI/2
  level=smoothY=y;setPace(6);keys.add('KeyW')
  const initial=cx
  advance(.34);jump();assert(air)
  let highest=0
  for(let i=0;i<64;i++){
   advance(1/60)
   highest=Math.max(highest,eye-y)
   assert(indoors(cx,cz))
   assert(Math.abs(level-y)<.01,'floor support '+[left,y,cx,level])
   assert(reflectionPlane(cx,cz,level)<0)
  }
  keys.clear()
  assert(!air&&cx>initial+4&&highest>6,'sprint '+[left,y,highest,cx-initial])
  cases++
 }
 console.log('Classroom corridor jump tests passed:',cases)
 const state={girl:true,kit:'polo',full:true,x:0,z:0,base:0,yaw:0,phase:0,walk:0,run:0,side:0,forward:1,seat:0,jumping:0}
 const tiny=studentMesh(new Float32Array(32),state)
 const normal=studentMesh(limbs,state)
 assert.deepStrictEqual(tiny,normal)
 console.log('Dynamic mesh growth preserves every vertex')
}
