// Units match the campus mesh. Local axes are right, up, forward.
// The preview and both play cameras share the same clothing and joint positions.
function studentMesh(out,state){
 const {girl,kit,full,base,x,z,yaw,phase,walk,run,side,forward,seat,jumping,ground}=state
 const {cos,sin,sqrt,PI,abs,max,min}=Math,tau=PI*2
 const formal=kit==='formal',summer=kit==='polo',skirt=girl&&formal
 const white=0xf9fbff,green=0x139e8f,dark=0x0c796f,coat=0x163e39,khaki=0xccae8e,
 skin=girl?0xffd7bc:0xf2bf9b,hair=0x28282d,shoe=formal?0x29292e:0xe8eef1,ink=0x202630
 const rest=!seat?(1-walk)*(1-jumping):0
 const breath=(state.breath||0)*(1-walk)*(1-jumping),turnLag=state.turnLag||0
 const C=cos(yaw),S=sin(yaw),width=girl?.9:1
 let count=0,localHead=false
 // The eyes move over the chest as the neck and upper back flex. Keep the
 // simulation capsule stationary, offset the close-up mesh in camera space.
 const glance=full?0:min(1,max(0,((state.look??1.46)-.47)/.9))
 const eyeLead=full?0:.18+glance*(seat?.205:.391)
 function vert([u,h,v],c,q){
  if(localHead){out[count++]=u;out[count++]=h;out[count++]=v}
  else{
  u+=(rest*(girl?.041:.023)-.033*walk*sin(phase))*sin(min(1,h/4)*PI*.89)
  h+=.008*breath*max(0,min(1,h-2.14))
  v-=eyeLead
  out[count++]=x+u*C-v*S
  out[count++]=base+h
  out[count++]=z-u*S-v*C
  }
  out[count++]=min(255,(c>>16)*q|0)+min(255,(c>>8&255)*q|0)*256+min(255,(c&255)*q|0)*65536
 }
 function face(a,b,c,d,k,u=1,v=u){
  vert(a,k,u);vert(b,k,u);vert(c,k,v);vert(a,k,u);vert(c,k,v);vert(d,k,v)
 }
 function bands(rows,n,point,material,lighting){
  let last
  for(let i=0;i<rows.length;i++){
   const row=rows[i],rim=[]
   for(let j=0;j<n;j++)rim.push(point(row,j*tau/n,j))
   if(i)for(let j=0;j<n;j++){
    const l=(j+1)%n
    face(last[j],rim[j],rim[l],last[l],material(row,j),lighting(j*tau/n,j),lighting(l*tau/n,l))
   }
   last=rim
  }
 }
 const shade=t=>.89+.095*cos(t-.58)+.04*sin(3*t)+(cos(t+.15)<-.32?-.1:.042)
 function loft(x,rows,n=14){
  bands(rows,n,([h,f,w,d],a)=>[x+w*cos(a),h,f+d*sin(a)],r=>r[4],shade)
 }
 function oval(x,y,f,w,h,d,k,n=10){
  const rows=[]
  for(let j=0;j<=6;j++){
   const t=PI*(j/6-.5)
   rows.push([y+h*sin(t),f,w*cos(t),d*cos(t),k])
  }
  loft(x,rows,n)
 }
 // Tapered sections perpendicular to the limb, including when bent to sit.
 function tube(a,b,rows,n=12,stripe=0){
  const dx=b[0]-a[0],dy=b[1]-a[1],df=b[2]-a[2],r=Math.hypot(dy,df)||1,L=Math.hypot(dx,r)
  bands(rows,n,([t,w],j)=>{
   const u=w*cos(j),v=w*sin(j)
   return [a[0]+dx*t+u*r/L,a[1]+dy*t-u*dx*dy/(r*L)+v*df/r,a[2]+df*t-u*dx*df/(r*L)-v*dy/r]
  },(row,j)=>stripe&&j===(stripe<0?n/2:0)?0xe3f1e9:row[2],shade)
 }
 const sitting=seat>0,hip=sitting?seat+.18:2.02-.053*walk*sin(phase)**2-.13*jumping
 const shift=hip-2.02,lean=sitting?.045:.095*walk+.108*run+.045*jumping
 const k=skirt?skin:formal?khaki:green
 for(let s of [-1,1]){
  const t=phase+(s<0?PI:0),step=-cos(t)*walk,up=max(0,sin(t))*walk
  const foot=sitting?.96:jumping?.15+s*.22:.104+(.028+.094*rest)*s+step*forward*(.54+.23*run)
  const u=s*((girl?.202:.234)+(girl?.004:.017)*rest)+step*side*.121
  let y=0
  if(!sitting&&!jumping&&ground){
   const h=ground(x+u*C-foot*S,z-u*S-foot*C)-base
   if(abs(h)<.47)y=h
  }
  y+=.012+up*(.19+.23*run+max(0,y)*.35)+jumping*(s<0?.19:.38)
  const shin=[u,y+.21,foot],thigh=[s*(girl?.181:.186),hip,-.041-.038*glance]
  const rise=hip-shin[1],length=Math.hypot(rise,foot)||1
  const bend=sqrt(max(.002,.897**2-length*length/4))
  const knee=[(u+thigh[0])*.5,sitting?1.17:(hip+shin[1])*.5+bend*foot/length,
    sitting?.89:foot*.5+bend*rise/length-.022]
  const stripe=formal?0:s
  if(skirt){
   tube(shin,knee,[[0,.092],[.46,.116,ink],[.8,.124,ink],[.83,.126,0x35363e],[.84,.119,skin],[1,.125,skin]],18)
   oval(...knee,.125,.124,.125,k,18)
   tube(knee,thigh,[[0,.123],[.2,.14,k],[.64,.184,k],[1.04,.185,k]],18)
  }else{
   // Tailored, continuous trouser leg. Blend each cross section toward
   // the thigh axis at the knee instead of overlapping two closed joints.
   const cut=[[0,.105,.10],[.087,.114,.113],[.093,.142,.138],[.147,.144,.141],
    [.18,.159,.157],[.24,.15,.145],[.31,.163,.166],[.57,.164,.177],[.78,.148,.155],
    [.88,.153,.16],[.98,.157,.173],[1.09,.166,.175],[1.18,.164,.179],
    [1.39,.178,.197],[1.65,.198,.215],[1.85,.206,.232],[2.04,.208,.226]]
   bands(cut,28,([v,w,d],a)=>{
    const A=v<1?shin:knee,B=v<1?knee:thigh,t=v<1?v:v-1
    const tilt=Math.atan2(knee[2]-shin[2],knee[1]-shin[1]),
     top=Math.atan2(thigh[2]-knee[2],thigh[1]-knee[1]),
     rot=tilt+(top-tilt)*max(0,min(1,(v-.78)/.40))
    const wrinkle=(.004+.009*Math.exp(-((v-.25)**2)*28)+.005*Math.exp(-((v-1)**2)*18))*sin(5*a+v*13+s)
    // Draw the trouser waistband inside the jacket, including at full downward pitch.
    const cutScale=(girl?.885+.068*min(1,v*.6):1)*(1-.2*max(0,min(1,(v-1.73)*4)))
    const r=(d+wrinkle)*sin(a)*cutScale
    return [A[0]+(B[0]-A[0])*t+(w+wrinkle)*cos(a)*cutScale,
      A[1]+(B[1]-A[1])*t-r*sin(rot),A[2]+(B[2]-A[2])*t+r*cos(rot)]
   },(row,j)=>row[0]<.09?white:stripe&&j===(s<0?14:0)?0xddeee9:k,
    a=>.86+.107*sin(a)+.098*s*cos(a)+.044*sin(5*a+s)-.11*max(0,-s*cos(a))**3)
  }
  loft(u,[[y,foot+.09,0,0],[y,foot+.09,.116,.301,0x424345],[y+.045,foot+.095,.131,.318,formal?ink:white],
   [y+.103,foot+.09,.133,.314,shoe],[y+.155,foot+.077,.124,.29,shoe],[y+.204,foot+.011,.119,.205,shoe],
   [y+.267,foot-.026,.109,.145,shoe],[y+.27,foot-.025,.002,.002,ink]],28)
  if(formal){
   loft(u,[[y+.145,foot+.104,.121,.156,ink],[y+.178,foot+.103,.115,.152,0x3d3b45],[y+.195,foot+.11,.105,.103,0x252632]],18)
   oval(u,y+.197,foot+.183,.095,.014,.028,0x393740,14)
  }else for(let i=0;i<4;i++){
   const v=foot+.271-.044*i,h=y+.177+.023*i
   oval(u,h,v,.081,.011,.015,0xc1ced5,12)
   oval(u,h+.005,v+.003,.073,.011,.011,white,12)
  }
 }
 if(skirt){
  // Pleats open out and drape over the knees in the seated pose.
  bands([0,.15,.72,.96,1],80,(v,a,j)=>{
   let pleat=[1,.99,.91,.93][j%4],q=v*pleat,f=sin(a)
   return [(.349+q*.176)*cos(a),hip+.15-v*(sitting?.128+.28*max(0,f)**4:.908)+v*max(0,f)*jumping*.37,
    (.255+.121*q)*f+v*(sitting?1.01:walk*.21)*max(0,f)]
  },()=>khaki,(a,j)=>shade(a)*[1,.98,.72,.87][j%4])
 }
 if(!skirt)loft(0,[[hip-.353,-.023,.006,.006],[hip-.249,-.044,.295,.159,k],
   [hip-.09,-.035,.366,.214,k],[hip+.118,-.02,.364,.206,k]],26)
 {
  // Shape cloth at hem, waist, shoulders and neckline. Curved yoke and polo stripes.
  const rows=formal?[[1.827,.001,.001],[1.827,.483,.323,coat],[2.12,.445,.302,coat],[2.39,.39,.263,coat],[2.88,.455,.276,coat],[3.13,.476,.245,coat],[3.246,.35,.196,coat],[3.3,.145,.147,white]]:
   summer?[[1.94,.01,.01],[1.94,.464,.294,white],[2.22,.437,.26,white],[2.48,.39,.25,white,1],[2.529,.396,.252,green,1],[2.575,.4,.254,white,1],[2.623,.404,.255,green,1],[3.04,.455,.264,white],[3.19,.438,.218,white],[3.29,.183,.164,white]]:
   [[1.94,.001,.001],[1.94,.394,.253,dark],[2.053,.409,.262,green],[2.09,.458,.292,0x118578],[2.16,.471,.296,green],[2.31,.448,.27,green],[2.52,.442,.273,green,1],[2.547,.442,.273,0xc0ded8,1],[2.71,.45,.28,white,1],[3.053,.473,.264,white],[3.178,.47,.236,white],[3.287,.19,.16,white]]
  // The jacket follows different shoulder, waist and hip profiles.
  const ahead=h=>lean*(h-2)/1.27
  const silhouette=h=>girl?.858+.139*max(0,min(1,(2.53-h)*2.3))+.035*max(0,1-abs(h-2.89)*5):1.043-.042*max(0,2.8-h)
  bands(rows,32,([h,w,d,k,m],a)=>{
   const dh=m?(summer?-.27*cos(a):.18*abs(cos(a))):0
   const tuck=.005*sin(a*9+h*3)+.004*cos(a*6-h*6)
   const hem=max(0,1-abs(h-1.94)*5)
   const depth=d+tuck+.031*hem-(girl?.03*max(0,1-abs(h-2.47)*2.6):0)
   return [(w+tuck)*silhouette(h)*cos(a),h+shift+dh+(h>3.09?.017-.032*abs(cos(a)):0),
    ahead(h+dh)+depth*sin(a)-glance*(.102-.075*hem)*max(0,sin(a))]
  },r=>r[3],a=>.864+.071*sin(a)+.034*cos(a*7)+.016*cos(a*11)-.101*abs(cos(a))**4+.085*cos(a-.56))
  const chest=(u,h,depth=.294)=>[u*width,h+shift,ahead(h)+depth-glance*(.102-.075*max(0,1-abs(h-1.94)*5))]
  if(formal){
   face(chest(-.198,3.26),chest(.198,3.26),chest(.018,2.52),chest(-.018,2.52),white)
   for(const s of [-1,1]){
    face(chest(.155*s,3.27,.31),chest(.299*s,3.09,.28),chest(.268*s,2.96,.296),chest(.003*s,2.476,.31),0x24504a)
    face(chest(.2*s,3.28,.32),chest(.003*s,3.25,.319),chest(.103*s,3.064,.324),chest(.14*s,3.084,.323),white)
    face(chest(.18*s,2.25,.26),chest(.37*s,2.25,.18),chest(.37*s,2.18,.18),chest(.18*s,2.18,.26),0x224842)
   }
   face(chest(-.028,3.174,.312),chest(.028,3.174,.312),chest(.061,2.59,.317),chest(-.061,2.59,.317),coat)
   face(chest(-.061,3.238,.327),chest(.061,3.238,.327),chest(.026,3.145,.321),chest(-.026,3.145,.321),0x24544a)
   for(const h of [2.43,2.16])oval(.015,h+shift,ahead(h)+(h>2.3?.271:.304)-glance*.102,.026,.026,.012,0x28272b)
  }else{
   if(!summer)for(const [i,row] of rows.entries()){
    if(!i||i===rows.length-1)continue
    const [h,,d]=row,[H,,D]=rows[i+1]
    face(chest(-.012,h,d+.012+.031*max(0,1-abs(h-1.94)*5)),chest(.012,h,d+.012+.031*max(0,1-abs(h-1.94)*5)),chest(.012,H,D+.012+.031*max(0,1-abs(H-1.94)*5)),chest(-.012,H,D+.012+.031*max(0,1-abs(H-1.94)*5)),white)
   }
   if(full){
   oval(-.234*width,3.005+shift,ahead(3.005)+.244,.076,.076,.018,dark,16)
   oval(-.234*width,3.005+shift,ahead(3.005)+.253,.061,.061,.016,white,16)
   oval(-.234*width,3.005+shift,ahead(3.005)+.269,.039,.037,.009,green,12)
   if(summer)for(let h of [3.086,2.992])oval(0,h+shift,ahead(h)+.268,.019,.019,.012,0xcccac1)
   for(const s of [-1,1]){
    const a=chest(.011*s,3.321,.202),b=chest(.128*s,3.351,.132)
    const c=chest(.18*s,3.242,.217),d=chest(.069*s,3.225,.248)
    face(a,b,c,d,green,.89,.95)
    face(d,c,chest(.229*s,3.177,.235),chest(.158*s,3.119,.274),green,.95,.92)
   }
   if(!summer)face(chest(-.018,3.268,.226),chest(.018,3.268,.226),chest(.015,3.171,.26),chest(-.015,3.171,.26),0x536e76)
   }
   if(full){
    const at=(u,v)=>[width*u,shift+v,ahead(v)-.287*sqrt(1-(u/.459)**2)-.008]
    for(const [l,b,r,t] of backPrint())face(at(l,b),at(l,t),at(r,t),at(r,b),0x187668)
   }
  }
 }
 if(full){
  // Local chin-to-crown measures 0.536 for a 4.02 standing height.
  const f=lean+.035,H=shift,neck=girl?.102:.129,neckTone=girl?0xeab696:0xdeaa88
  loft(0,[[3.116+H,lean,.252,.156],[3.237+H,lean,.195,.142,skin],
    [3.314+H,lean,neck+.019,neck+.009,0xd59675],[3.40+H,f-.03,neck*.93,neck*.964,neckTone],
    [3.536+H,f-.011,neck*.89,neck,neckTone],[3.64+H,f-.026,neck*1.05,neck,skin]],26)
  loft(0,[[3.245+H,lean,.205,.186],[3.35+H,lean,neck+.038,neck+.042,formal?white:dark],
    [3.36+H,lean,neck+.005,neck+.014,formal?white:green]],28)
  // Cache the rigid detail in head space. Keep animation out of the cache.
  const start=count,heads=studentMesh.heads??=[]
  if(heads[+girl]){
   out.set(heads[+girl],count)
   count+=heads[+girl].length
  }else{
  localHead=true
  // Profile stations: height, half breadth, facial plane and occiput.
  const profile=girl?[
   [3.484,.003,.153,.148],[3.493,.042,.177,.103],[3.512,.081,.188,.051],
   [3.551,.117,.191,-.008],[3.59,.143,.19,-.086],[3.64,.165,.191,-.154],
   [3.681,.169,.188,-.188],[3.738,.166,.19,-.208],[3.788,.168,.183,-.208],
   [3.851,.16,.165,-.188],[3.921,.134,.123,-.151],[3.972,.081,.069,-.095],[3.994,0,-.018,-.018]
  ]:[
   [3.484,.003,.151,.142],[3.49,.055,.184,.095],[3.512,.095,.196,.039],
   [3.541,.133,.193,-.023],[3.578,.155,.188,-.083],[3.658,.172,.19,-.17],
   [3.695,.174,.184,-.196],[3.752,.178,.195,-.214],[3.804,.18,.18,-.218],
   [3.875,.166,.148,-.196],[3.937,.133,.105,-.158],[3.982,.069,.039,-.082],[3.994,0,-.018,-.018]]
  const gauss=(x,y)=>Math.exp(-x*x-y*y)
  // Model the sockets, brow ridge, nose, cheeks, muzzle and chin on one mesh.
  function relief(x,h){
   const u=abs(x),eye=(u-(girl?.071:.075))
   return -.017*gauss(eye/.044,(h-3.695)/.026)
      +(girl?.008:.014)*gauss(eye/.057,(h-3.741)/.023)
      +.016*gauss((u-.101)/.048,(h-3.643)/.036)
      +(girl?.025:.032)*gauss(u/.021,(h-3.661)/.061)
      +(girl?.041:.048)*gauss(u/.024,(h-3.615)/.019)
      +.019*gauss((u-.026)/.012,(h-3.606)/.012)
      +.012*gauss(u/.063,(h-3.558)/.024)
      -.005*gauss(u/.037,(h-3.53)/.009)
  }
  function depthAt(x,h){
   let j=1
   while(j<profile.length-1&&profile[j][0]<h)j++
   const A=profile[j-1],B=profile[j],k=max(0,min(1,(h-A[0])/(B[0]-A[0]))),mix=i=>A[i]+(B[i]-A[i])*k
   const p=sqrt(max(0,1-(x/max(.0001,mix(1)))**2))
   return (mix(2)+mix(3))*.5+(mix(2)-mix(3))*.5*p**.72+relief(x,h)*p
  }
  const heights=[3.484,3.49,3.496,3.503,3.512,3.523,3.531,3.541,3.55,3.559,3.568,
   3.58,3.593,3.6,3.606,3.612,3.618,3.625,3.638,3.652,3.667,3.68,3.692,3.706,3.72,
   3.735,3.75,3.772,3.796,3.826,3.852,3.883,3.918,3.947,3.97,3.984,3.994]
  let previous
  for(const h of heights){
   let j=1
   while(profile[j][0]<h)j++
   const A=profile[j-1],B=profile[j],k=(h-A[0])/(B[0]-A[0]),mix=i=>A[i]+(B[i]-A[i])*k
   const rim=[]
   for(let m=0;m<60;m++){
    const t=m<=44?(m-22)*PI/44:PI/2+(m-44)*PI/16
    const u=m===44?mix(1):mix(1)*sin(t),z=m<=44?depthAt(u,h):(mix(2)+mix(3)+(mix(2)-mix(3))*cos(t))*.5
    let q=.78+.134*cos(t)
    if(m<=44&&abs(sin(t))<.989){
     const dx=(depthAt(u+.002,h)-depthAt(u-.002,h))/.004
     const dy=(depthAt(u,h+.002)-depthAt(u,h-.002))/.004
     q=.745+.27*max(-.44,(.78+.25*dx-.57*dy)/Math.hypot(dx,dy,1))-.085*gauss((abs(u)-.074)/.048,(h-3.696)/.024)
    }
    rim.push([[u,h,z],q])
   }
   if(previous)for(let m=0;m<60;m++){
    const l=(m+1)%60
    for(const p of [previous[m],rim[m],rim[l],previous[m],rim[l],previous[l]])vert(p[0],skin,p[1])
   }
   previous=rim
  }
  function lineOnSkin(x,h,w,d,bend,tilt,col,offset,taper=0){
   function p(i,s){
    const t=i/16-1,u=x+w*t,y=h+tilt*t+bend*(1-t*t)+s*d*sqrt(max(0,1-t*t))*(1+t*taper)
    return [u,y,depthAt(u,y)+offset]
   }
   for(let j=0;j<32;j++)face(p(j,-1),p(j,1),p(j+1,1),p(j+1,-1),col)
  }
  for(const s of [-1,1]){
   const u=s*(girl?.071:.075),h=girl?3.693:3.701,w=girl?.035:.033,d=girl?.012:.010
   oval(s*(girl?.165:.173),3.658,-.006,.024,.045,.029,0xd09070,16)
   oval(s*(girl?.173:.18),3.661,.012,.013,.028,.011,0xae6c55,12)
   lineOnSkin(u,h,w,d,.001,.004*s,0xede6db,.003)
   lineOnSkin(u,h,.012,d,0,0,0x382b26,.005)
   lineOnSkin(u,h+.001,.006,.007,0,0,0x1e1b1c,.006)
   lineOnSkin(u-.004,h+.004,.0028,.0026,0,0,white,.007)
   lineOnSkin(u,h,w+.002,.0027,d,s*.004,0x412e29,.007,.18*s)
   lineOnSkin(u,h+.012,w,.0016,d,s*.004,0xbd8065,.004)
   lineOnSkin(u,h-.002,w,.0015,-d,s*.004,0xba8165,.005)
   lineOnSkin(u+s*.003,h+(girl?.036:.035),girl?.047:.051,girl?.0055:.007,girl?.012:.008,s*(girl?.002:.003),0x49332e,.004,-.37*s)
   lineOnSkin(s*.021,3.602,.009,.003,-.002,s*.001,0x955a46,.004)
  }
  lineOnSkin(0,3.558,girl?.047:.049,.009,-.005,0,girl?0xb9695d:0xad6a55,.003)
  lineOnSkin(0,3.555,.043,.006,-.006,0,girl?0xd48072:0xc4816c,.005)
  lineOnSkin(0,3.559,.05,.0019,-.005,0,0x80463c,.007)
  const deep=0x19191c


  // Swept, fitted hair shell, with a lower nape and clear forehead.
  const hairR=girl?.192:.199
  bands([0,.12,.27,.44,.58,.72,.88,1],48,(v,a)=>{
   const front=sin(a),edge=3.596+(girl?.24:.203)*max(0,front)**1.8-.064*max(0,-front)
   const t=Math.asin((edge-3.761)/.258)*(1-v)+v*PI/2
   return [hairR*cos(a)*cos(t),3.761+.258*sin(t),-.017+.242*sin(a)*cos(t)]
  },()=>hair,a=>.93+.10*cos(9*a)+.13*sin(a))
  function lock(A,B,C,w,tone){
   bands([0,.15,.3,.5,.72,.9,1],8,(t,j)=>{
    const v=1-t,r=(.24+.76*sin(.54+2.58*t))*(1-t**4)*w
    const m=k=>v*v*A[k]+2*v*t*B[k]+t*t*C[k]
    return [m(0)+r*cos(j),m(1),m(2)+r*.59*sin(j)]
   },()=>tone,a=>.94+.24*sin(a)+.14*cos(a*2))
  }
  for(let j=-6;j<=6;j++){
   const t=j/6,q=abs(t),s=t<0?-1:1
   if(girl){
    lock([.046*t-.036,3.991,.087],[.15*t-.041,3.938,.291-.078*q],
      [s*(.124+.061*q),3.768-.126*q+.017*sin(j*8),.175-.105*q],.039,j%3?hair:deep)
   }else{
    lock([.086*t+.024,4.006-.039*q*q,.041],[.178*t+.047,3.902+.024*sin(j*2),.291-q*q*.092],
     [.162*t-.024,3.784-.018*q+.032*sin(3.61*j),.225-q*q*.079],.034,j%3?hair:deep)
   }
  }
  for(const s of [-1,1])for(let j=0;j<7;j++){
   const t=j/6
   lock([.092*s,3.988,.065-.121*t],[s*(.249+.007*sin(j)),3.848,.154-.33*t],
    [s*(.169+.016*sin(j*4)),girl?3.314+.121*t+.069*sin(j*4):3.669+.042*sin(j*2),.104-.283*t],
    .033+.006*t,j%3?hair:deep)
  }
  if(girl){
   bands([0,.1,.31,.55,.77,.92,1],40,(v,a)=>{
     const w=.174+.029*sin(PI*v)+.009*cos(8*a)
     return [w*cos(a),3.761-v*(.593+.019*sin(7*a)), -.121-.094*v+(.133-.04*v)*sin(a)]
   },()=>hair,a=>.98+.14*sin(a)+.11*cos(9*a))
   for(let j=-8;j<=8;j++){
    const t=j/8
    lock([.113*t,3.93,-.138],[.231*t,3.657,-.357+.121*t*t],
     [.183*t+.012*cos(j),3.072+.062*cos(j*3.7),-.291+.069*t*t],.043,j%3?hair:deep)
   }
  }


  localHead=false
  heads[+girl]=out.slice(start,count)
  }
  const sway=.06*walk*sin(phase-.43)+.05*turnLag
  const offset=(rest*(girl?.041:.023)-.033*walk*sin(phase))*sin(PI*.89)
  // Subtle resting tilt. Keep face detail anchored to the same skull.
  const tilt=(girl?-.024:.013)*(1-walk)+.012*walk*sin(phase),turn=.074*turnLag+.022*walk*cos(phase)
  for(let i=start;i<count;i+=4){
   const h=out[i+1]-3.54,tip=girl&&out[i+2]<-.07?min(1,max(0,-h*2.4))**2:0
   const u=out[i]+sway*tip,v=out[i+2]-.042*walk*tip
   const l=u*cos(tilt)+h*sin(tilt),w=offset+l*cos(turn)-v*sin(turn),d=v*cos(turn)+l*sin(turn)+f
   out[i]=x+w*C-d*S;out[i+1]=base+H+.008*breath+3.54+h*cos(tilt)-u*sin(tilt);out[i+2]=z-w*S-d*C
  }

 }
 // Alternating arm swing, articulated wrist and fingers. Raise forearms on takeoff.
 for(const s of [-1,1]){
  // Shoulder and elbow swing independently. The wrist trails the step.
  const drive=cos(phase-.19)*walk*s*forward,swing=cos(phase-.4)*walk*s*forward
  const upper=formal?coat:white,lower=summer?skin:formal?coat:green
  const shoulder=[s*(girl?.387:.46),3.048+shift+s*.011*rest,lean+.035*drive]
  const a=.49*drive+.1*run*drive-.135+.29*jumping
  const b=.24+.53*swing+.69*run+.56*jumping+.072*s*rest
  const elbow=[s*((girl?.473:.548)+.154*jumping+.017*rest),shoulder[1]-.681*cos(a),shoulder[2]+.681*sin(a)]
  const wrist=[s*((girl?.488:.537)-.082*max(0,swing)+.154*jumping+.018*s*rest),elbow[1]-.611*cos(b),elbow[2]+.611*sin(b)]
  if(!full&&!sitting){
   // At rest the hands hang outside the thighs. Their backs only come
   // into the lower corners of the view when looking down or swinging.
   wrist[0]+=.068*s+.058*turnLag
   wrist[2]+=.054+.016*s*rest+.063*walk+breath*.014
   wrist[1]+=.07*walk+.092*run
   elbow[2]+=.018
  }
  if(sitting){
   elbow[2]=.158;elbow[1]=1.74
   wrist[0]=s*.255;wrist[1]=1.448;wrist[2]=.56+.052*s
  }
  const cuff=summer?green:formal?coat:dark
  // A single sleeve/arm sweep. Blend tangent across the elbow so it
  // stays watertight while the wrist and shoulder move independently.
  const cap=summer?[
   [-.232,.004],[-.205,.074],[-.142,.114],[-.044,.141],[.121,.15],[.51,.156],[.596,.156],
   [.635,.155,green],[.67,.154,white],[.713,.154,green],[.715,.097,skin],[.91,.095,skin],
   [1,.092,skin],[1.18,.106,skin],[1.35,.101,skin],[1.72,.074,skin],[1.95,.062,skin],[2.05,.061,skin]]:
   [[-.232,.004],[-.205,.071],[-.142,.117],[-.044,.14],[.12,.149],[.37,.143],[.555,.141],
    [.59,.143,formal?coat:dark],[.82,.136,lower],[.94,.143,lower],[1,.131,lower],
    [1.09,.139,lower],[1.21,.15,lower],[1.41,.132,lower],[1.6,.138,lower],
    [1.765,.118,lower],[1.82,.129,lower],[1.855,.098,lower],[1.98,.097,cuff],[2,.078,white],[2.055,.062,skin]]
  const phi=Math.atan2(elbow[2]-shoulder[2],shoulder[1]-elbow[1])
  const psi=Math.atan2(wrist[2]-elbow[2],elbow[1]-wrist[1])
  bands(cap,22,([v,r],j)=>{
   const A=v<1?shoulder:elbow,B=v<1?elbow:wrist,t=v<1?v:v-1
   const rot=phi+(psi-phi)*max(0,min(1,(v-.8)/.4))
   const radius=(girl?.889:1)*r*(1+.026*sin(5*j+v*13))
   const o=radius*sin(j)
   return [A[0]+t*(B[0]-A[0])+radius*cos(j),A[1]+t*(B[1]-A[1])+o*sin(rot),A[2]+t*(B[2]-A[2])+o*cos(rot)]
  },([v,r,k],j)=>!formal&&v>0&&v<.57&&j===(s<0?11:0)?green:k||upper,
   j=>.851+.121*cos(j)*s+.052*sin(j)+.035*cos(3*j)-.072*max(0,-s*cos(j)))


  const [u,h,f]=wrist,angle=sitting?1.395:b*.72-.108+.061*swing
  const roll=sitting?-1.42:-.58-.12*swing-.11*run
  function hand(a,b,c){
   const l=a*cos(roll)+c*sin(roll),v=c*cos(roll)-a*sin(roll)
   return [u+s*l,h-b*cos(angle)+v*sin(angle),f+b*sin(angle)+v*cos(angle)]
  }
  bands([[0,.063,.068],[.073,.057,.081],[.144,.043,.089],[.197,.038,.078],[.202,.022,.056]],16,
   ([v,w,r],j)=>hand(w*cos(j),v,r*sin(j)),()=>skin,a=>.90+.09*cos(a))
  for(let j=0;j<4;j++){
   const m=(j-1.5)*.039,L=[.118,.156,.175,.151][j],curl=(sitting?.12:.34)+run*.45+.038*(3-j)
   const at=(t,w)=>hand(-L*curl*t*t+w,.178+L*t*(1-.29*curl),m*(1-.065*t))
   tube(at(0,0),at(.55,0),[[0,.022],[.52,.021,skin],[1.1,.019,skin]],8)
   tube(at(.52,0),at(1,0),[[0,.019],[.69,.017,skin],[.93,.014,skin],[1.04,0,skin]],8)
  }
  tube(hand(-.024,.066,.049),hand(-.06,.197,.112),[[0,.038],[.36,.034,skin],[.73,.026,skin],[.95,.021,skin],[1.06,.001,skin]],12)
 }
 if(count>out.length)throw Error('Character buffer capacity exceeded')
 return out.subarray(0,count)
}

// Bake curved lettering once, so no font files or network requests are required.
let printed
function backPrint(){
 if(printed)return printed
 printed=[]
 const g=document.createElement('canvas').getContext('2d')
 if(!g?.fillText)return printed
 g.canvas.width=176;g.canvas.height=23;g.font='bold 16px Arial';g.textAlign='center'
 g.fillText('NO.9 Middle School',88,18,166)
 const data=g.getImageData(0,0,176,23).data
 for(let y=0;y<23;y++)for(let x=0;x<176;x++){
  if(data[(176*y+x)*4+3]<96)continue
  let l=x
  while(x<176&&data[(176*y+x)*4+3]>=96&&x-l<4)x++
  const u=(l-88)*.0046,h=3.036-1.07*u*u-y*.0057
  printed.push([u,h-.006,(x-88)*.0046,h]);x--
 }
 return printed
}
