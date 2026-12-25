// Units match the campus mesh. Local axes are right, up, forward.
// The preview and both play cameras share the same clothing and joint positions.
function studentMesh(out,state){
 const {girl,kit,full,base,x,z,yaw,phase,walk,run,side,forward,seat,jumping,ground}=state
 const {cos,sin,sqrt,PI,abs,max,min}=Math,tau=PI*2
 const formal=kit==='formal',summer=kit==='polo',skirt=girl&&formal
 const white=0xf9fbff,green=0x198e81,dark=0x116f65,coat=0x234a43,khaki=0xc8ae93,
 skin=girl?0xffd7bc:0xf2bf9b,hair=girl?0x342c2b:0x282425,shoe=formal?0x29292e:0xe8eef1,ink=0x202630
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
  const u=s*((girl?.19:.208)+(girl?.004:.017)*rest)+step*side*.121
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
   tube(shin,knee,[[0,.092],[.26,.093,ink],[.29,.098,0x35363e],[.30,.096,skin],[.58,.129,skin],[.78,.12,skin],[1,.125,skin]],18)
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
   },(row,j)=>row[0]<.087?(formal?ink:white):stripe&&j===(s<0?14:0)?0xe2eee5:k,
    a=>.86+.107*sin(a)+.098*s*cos(a)+.044*sin(5*a+s)-.11*max(0,-s*cos(a))**3)
  }
  loft(u,[[y,foot+.09,0,0],[y,foot+.09,.116,.301,0x424345],[y+.045,foot+.095,.131,.318,formal?ink:white],
   [y+.103,foot+.09,.133,.314,shoe],[y+.155,foot+.077,.124,.29,shoe],[y+.204,foot+.011,.119,.205,shoe],
   [y+.267,foot-.026,.109,.145,shoe],[y+.27,foot-.025,.002,.002,ink]],28)
  if(formal){
   loft(u,[[y+.145,foot+.104,.121,.156,ink],[y+.178,foot+.103,.115,.152,0x3d3b45],[y+.195,foot+.11,.105,.103,0x252632]],18)
   if(girl)oval(u,y+.197,foot+.183,.095,.014,.028,0x393740,14)
   else for(let j=0;j<3;j++)oval(u,y+.19+j*.014,foot+.20-j*.036,.071,.007,.012,0x4b4846,10)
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
   return [(.349+q*.138)*cos(a),hip+.15-v*(sitting?.128+.28*max(0,f)**4:.771)+v*max(0,f)*jumping*.37,
    (.255+.121*q)*f+v*(sitting?1.01:walk*.21)*max(0,f)]
  },()=>khaki,(a,j)=>shade(a)*[1,.98,.72,.87][j%4])
 }
 if(!skirt)loft(0,[[hip-.283,-.035,.038,.018],[hip-.195,-.035,.223,.126,k],
   [hip-.09,-.035,.354,.155,k],[hip+.118,-.025,.364,.174,k]],26)
 {
  // Exact garment surface: every stitch, badge and letter is projected onto
  // the same triangle mesh, not an approximate floating front/back plane.
  // Face/head/limb skeleton and all pose equations are unchanged.
  const rows=formal?[[1.827,.001,.001],[1.827,.483,.323,coat],[2.12,.445,.302,coat],[2.39,.39,.263,coat],[2.88,.455,.276,coat],[3.13,.476,.245,coat],[3.246,.35,.196,coat],[3.3,.145,.147,white]]:
   summer?[[1.94,.01,.01],[1.94,.464,.294,white],[2.22,.437,.26,white],[2.48,.39,.25,white,1],[2.529,.396,.252,green,1],[2.575,.4,.254,white,1],[2.623,.404,.255,green,1],[3.04,.455,.264,white],[3.19,.438,.218,white],[3.29,.183,.164,white]]:
   [[1.94,.001,.001],[1.94,.394,.253,dark],[2.053,.409,.262,green],[2.09,.458,.292,0x17867b],[2.16,.471,.296,green],[2.31,.448,.27,green],[2.52,.442,.273,green,1],[2.534,.442,.273,white,1],[2.543,.442,.273,dark,1],[2.558,.443,.274,white,1],[2.71,.45,.28,white,1],[3.053,.473,.264,white],[3.178,.47,.236,white],[3.287,.19,.16,white]]
  const silhouette=h=>girl?.858+.139*max(0,min(1,(2.53-h)*2.3))+.035*max(0,1-abs(h-2.89)*5):1.043-.042*max(0,2.8-h)
  const torsoPoint=([h,w,d,k,m],a)=>{
   const dh=m?(summer?-.27*cos(a):.18*abs(cos(a))):0
   const tuck=.005*sin(a*9+h*3)+.004*cos(a*6-h*6)
   const hem=max(0,1-abs(h-1.94)*5)
   const depth=d+tuck+.031*hem-(girl?.03*max(0,1-abs(h-2.47)*2.6):0)
   // x,y,static z, coefficient of forward lean, coefficient of down-glance
   return [(w+tuck)*silhouette(h)*cos(a),h+dh+(h>3.09?.017-.032*abs(cos(a)):0),
     depth*sin(a),(h+dh-2)/1.27,-(.102-.075*hem)*max(0,sin(a))]
  }
  function dressPoint(p,offset=0){return [p[0],p[1]+shift,p[2]+lean*p[3]+glance*p[4]+offset]}
  bands(rows,32,(row,a)=>dressPoint(torsoPoint(row,a)),(row,j)=>
   summer&&row[3]===green&&sin((j+.5)*tau/32)<0?white:row[3],
   a=>.864+.071*sin(a)+.034*cos(a*7)+.016*cos(a*11)-.101*abs(cos(a))**4+.085*cos(a-.56))
  // Project only once per body/kit and reuse the fixed cloth detail mesh in
  // motion. Full body and first person share the same live surface coefficients.
  const key=kit+':'+(+girl)
  const cache=studentMesh.uniformDetails??=new Map()
  let details=cache.get(key)
  if(!details){
   details=makeUniformDetails(rows,torsoPoint,kit,girl,width,{white,green,dark,coat,khaki})
   // In a browser the lettering is baked once; in Node the canvas mock may
   // omit text but still exercises the same geometry and motion.
   cache.set(key,details)
  }
  for(const q of details.panels){
   const [a,b,c,d,k,o,back]=q
   if(back&&!full)continue
   face(dressPoint(a,o),dressPoint(b,o),dressPoint(c,o),dressPoint(d,o),k)
  }
  const ahead=h=>lean*(h-2)/1.27
  const chest=(u,h,depth=.294)=>[u*width,h+shift,ahead(h)+depth-glance*(.102-.075*max(0,1-abs(h-1.94)*5))]
  // Folded collars keep their existing collar volume, now matched to the
  // photographs (green for both sports sets; white shirt under the blazer).
  if(full){
   const lapel=formal?white:green
   for(const s of [-1,1]){
    const a=chest(.048*s,3.322,.183),b=chest(.136*s,3.35,.115)
    const c=chest(.18*s,3.242,.217),d=chest(.088*s,3.225,.248)
    face(a,b,c,d,lapel,.89,.95)
    face(d,c,chest(.215*s,3.16,.235),chest(.12*s,summer?3.114:3.167,.274),lapel,.95,.92)
   }
  }
 }
 if(full){
  // Local chin-to-crown measures 0.536 for a 4.02 standing height.
  const f=lean+.035,H=shift,neck=girl?.086:.109,neckTone=girl?0xeab696:0xdeaa88
  loft(0,[[3.116+H,lean,.252,.156],[3.237+H,lean,.195,.142,skin],
    [3.314+H,lean,neck+.019,neck+.009,0xd59675],[3.40+H,f-.03,neck*.93,neck*.964,neckTone],
    [3.536+H,f-.011,neck*.89,neck,neckTone],[3.64+H,f-.026,neck*1.05,neck,skin]],26)
  loft(0,[[3.245+H,lean,.205,.186],[3.364+H,lean,neck+.038,neck+.042,formal?white:dark],
    [3.37+H,lean,neck+.005,neck+.014,formal?white:green]],28)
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
   [3.681,.169,.188,-.188],[3.738,.166,.19,-.208],[3.788,.17,.183,-.208],
   [3.851,.16,.165,-.188],[3.921,.134,.123,-.151],[3.972,.081,.069,-.095],[3.994,0,-.018,-.018]
  ]:[
   [3.484,.003,.151,.142],[3.49,.041,.184,.095],[3.512,.079,.196,.039],
   [3.541,.114,.193,-.023],[3.578,.139,.188,-.083],[3.658,.172,.19,-.17],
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
  // 92 x 100 per-character colour samples baked in Blender. A wider
  // occipital arc keeps the detailed topology concentrated on the face.
  const atlas=atob(girl?'HhkWEQwJDQgFJSAdNCwqNS0rOjAvJhwbKyIgJyEeHBcUCQYDCwsGCgsGBwgDBgYEBgYEBQYBBQYBBgcCBwgDBwgDBwcCBgUCBQQCBAQBBgEATzw4dVhRfmJWiGlfjW1mi29kjXBlj3FmjnBljm9kkXBlkm9jkW1hkWtgkWldkmpel21hmnBknnJln3NmoHNln3FinW9gmGpbl2lZm25boHFfp3hltYZxw5N9zJyF1KSN2KiQ3K6S3a6V4LGY3bCV266U1aePy52EqIByEQQCCwkECAcCCgkEDQwHCgkECQcCDwwHEAwIEw4KGxUPGhMNHRIMQzYwQjUvQzcxLiQfGhEMIxoWKSAdMysoGxURGxUQKiMdHxoXDgkGHhkWNCwqNi4sNy0sKB4dJBoZLSQjJiEeFBANDAoGBgYCBQYBBQYBBQUDBQUDBQYBBQYBBwgDBwgDBQYBBQUBBwYCBwYCBQUBBgEAUj85d1lQgGJXjGpgjW1ki3Bki3BjjG5ij29jjWxgjWtfj2xgkm5imnRpoXlvo3txp31xqHxxqX1wqn5xr4J0sIJzsYN0s4V2r4FxroBwpnhooHFfonNgrH1ouYlzxZV+y5uE06SK2quS2qyT16uQ1KiOzKCHyZyEnnhrEAQDDAoFCQgDCQgDDAsGCwoFCwkEDgsGDgoFEw4JDwkDFxAKHBMOMyYgRjkzQjUvPjMvLyQgIxgVJx4bLyckKyMgHxcTMCgiHhkWEQwJMSknMyspMCgmMCYlHxUUKyEgJR4cJCAdDgoHCwgFBwcCBQYBBgcCBAQCBQUDBAYBBgcCBwgDBQYBBQYBBgYCCAcDBgUBBQUACgUAV0I9dVdOg2VZimhei2tiim5ijG9jjG1hi2tgjWxilXJnnXhsoHpvo3txp3xzqn92roJ3soZ7t4t+uYx+v5GCwpOExZaHxpeHwpODvY9/vpCAuIl5sIFvpHVhqXlluIhyvo54yJmB0aKK1qeQ16uR0aWMy56HxpmBnHdpEAQDCwkECAcCCwoFCwoFCAcCDAoFEQ4JDQkEEg0IFA4IEgsFHBMOIxgURTgyQzYwQzgyMicjKB4bJx0bLCIgNSspIRcUNCsmIRwZJBwaMiooNCwqMykoJR0bJR0bKSEfJyEfGhYTDQkGCQcDBQUBBgcCBAUBBAQCBQUDBAYBBgcCBwgDBgcCBgYCBwYCBwYCBgUCBgUBFAwHYEpEd1pQgWRXhmdcimthiWthiGpfi2pfknBmm3huoXtypX50p391qIB2r4R7tIl/vI2DwpSHxZeKyZuMzqCQ0qSU06SU1KSV1aWW06SU0qOTy5yKxpeFvY56r39rqHhkrHxnuIlyx5eB0KGL0qWNzqCJyp2GxJd/m3ZoEAUDCQcCCgkECgkECgkECQgDDQsGEQ4JDgoGDQgEFxIOFA8LGBELHBMOOzAsRDYzRTc0QTQuMickIRcVLCIgNCooKB8bNColIRkXMiooMCgmNCopLyclIRkXJiEeJSAdKCQhEAwJCwgFCAcDBwcDBQYBBAUABAQCBAQCBAUABAUABQYBBQYBBgYBBgUBBgQBCQUCCAQBIhgSZk9Jd1pPfGFTgmVahGZdh2hfjW1jmXdunnxzon92pX92qIF4rIR6sod+upCEvpKHxpiLzJ6RzqCR0qSU1aiX2qya36+d366d366d366d3ayb3Kua16eTzp6KxJWBuYp2sIFtqHljtYRvxJWAzJ+HyZuEx5mCwpN8m3ZnEgcECwkFCgkFCAcCCQgDCQgDDAoFEw8LDgoHDQkFFBALGBMPFQ0KFgwKLyQiRDk1QjQxSTw2PDEtJx0bKiAeMCUjMSYjNywoJR0bNCwqNy0sLiUkKSEfHxcVJyIfJiEeIBwZDAgFCggECAcDBQUBBAUABAUABAQCBQUDBAQCBAQCBAQCBgUDBgUDBgUCBwQBCAQCCAMBMCQdZ1BIdVlOe2FTgWVaiGpilnZvnHpyon11on52pYB4qoR8r4h+tIyCuY6FwJSJxpqPzZ+S06WW2Kqb2auc3a+e4rOg5LSg5bSg57Sh6baj57Sh5bWh4bGd2qqW0qOPyZqGwpN/toZyqHdjsIFswpN8xpeBxJZ/v5B5nnhoEggEDAoGCwoGCgkECQgDCAcCDQsGEQ4KEAsIDwsGDQoFFhMOFA8LGBANJRsZQDUxQTYyRzo0QDUwLyUjJxwaMiclNisoOi8rMCgmMCgmNCwqLSUjIBoXIBsYJB8cJyIfFxMQCQgECAcDCgsGBQUCBAQCBQUDBAMBBAMBBgUDBgUDBQQCBwYEBwUDCAQCCAQCCgUCDAMBQTQrZE9HdVlQfF9UiWximHtwoH92o393pn95p4B5qoR8roh/tI2EuZGHv5WJx5uQy5+U0aOV2Kqb3q+f37Cg47Oi57al6rmn6rqm6rql67ul67ul67il57Sh47Of3KyY1aaS0KKMxZaCuIl1qnplr3tou4x6wJN/vYx1pn1sEwkEDQoIDQkGDQoFCggDCgkECwoGEA4KEg4KDwsGCwcCEg0JFw8MGRALIRYSQDIvQzUyRzo0Rjo1OS8rJBsWLiYgOzEtOC0pNS0rMSknMSknLSUjFRANIh0aJSAdIh0aDgoHCQgECgoGCAkEBAUBBAQCBgYEBQQCBgUDBwYECAQDCAQDCAQDCQUECAQCCAUCBgYCEAgDVEI7Z09Id1pSjm5lmXtxnX50oX92o394poB6qYN8roiAs42DuZKIvZWKwpiMyJ6Qz6OW1qiZ3Kye4LGh4rKi5LOj6Lem7Lup7b2p77+q77+p7b2n7r6o67un57ej4bGd3K6X2auU0qOOxpiFuox2qndkq3xrs4ZzuYdwpn1tFAgEDwsIDQgEDAcDDAkECwkFCQgFEA0KFRANDwsHDgoFDgkFGhIPGA8KGg8LOy0qQjQxQzUyRTg1Qzk0Jx8aKyMdOzEsPC8sNCwqNCwqLSUjJBwaFhEOJB8cIh0aHRgVCgYDCgkFCQkFBwgDBAQBBAQCBgYEBAMBBgUDCAQBCQUECAMCCAICBwMCBwQDBgUBBgcCGhALZE5IcFVOkXBpm3hyn351oH92pIJ5poJ6qYN8rYh/soyDuJKIvpeMwpqOxZuNy6GT0qeX2quc3K2d4K+g4rGh6bem6rel7ruo8r+s8b+q8MCp8MCq77+p7Lym6bmj5Laf4LKb3a+Y1qeR0KKOyJqEvo15p3loo3ZjsIBqqIBvHAsHDwkFDQgEDQoFDwwHDgsGDgoGDgoIGRUVEAwKDQkFDQgEGhIPFw4JGA0JMygkQDIvQTMwRTc0Rzw4MSciKSAbNSsnQTUxMCglNy8tKiIgHhYUHRgVIRwZIx4bEw4LCQYDCQgEBwcDCgsGAgMBBAQCBQUDBQQCBgUDCAMABwQBBQMABQQCBQQBBgQBCwYCCQMBQTEreV1WkXJtmXdxnnt1oH51oYB3pYN6poN6q4Z+sIuCs46EuJOIvZaKwJiMw5yNy6GRz6SU16mZ2aub37Cg4rKh5rWk57ek7Lyo77+r77+p8MCp8MCp7r6o67ul6rqk5beg4rSd4LKb3a6X1KaQzaCKyJmDv5B/sYJwo3NfqYBvKBMOEAsGCQgECgoGBwcCCwoFCggDDAgEFxMQFxMQEg4JEAsHFw8MGQ8NGQ4KKh8bQDIvQTMwRzk2Rjk2PTMuKB8aLiQgRDc0MSkmMionJh4cGBMQIBsYIh0aGxcUDAgFCAYDCAcFCAcFBwcFAwMBAwQABwgDBwYCBwYCCQQCBQQABAUBBAcBBQYCDAgEEAMBPCgmiW5ql3hzmHhznHlzoXx2oX92o4F4qoV9rYiAr4qBso6DuJOHuJKGvpeKwJmKw5mLx52Ny6CQ0KWU2Kqa262d3a6d37Ce5baj57ik6run67ym7b2m7b2m7Lyl6ryk6Lqj5rih5beg47We37Ca2KqW1KaR0KKMx5iGw5SDuYl2pHlnQiYgEwoFDAoGCAkGCgwHCQoECwoCDAgCDQgEGxcTGBQPGBMPFQ0KGQ8NFQwHIBURPjMvOzAsRzo3Rjo2Rjw3KyIdLSEdQjQxMysoLCQhIxsYGBMQIh0aHBgVFREOBwMBCAYDBwYECQkHBQUDAwMABAUBBQYBBQQABgUBCAQBBQQABgcCAwQABwYCDgQCPSkmknNxmnh0mnlynXp0n3x2oX92p4J6qoV9rId+romAso2CtpCFt5GFuZOGvJWHvpeIwZeJw5eKxJmLyJqLy52N0KGR06ST1qaV3aya4LCc5LSg5rah6bmj6rqk6rqj6ryk6Lqi6Lqj5beg47We4bKb3K2a16qX1aeT0KCOyZiJxZWDu457l3NlIg8LEggDCwkHCAkHCwwIDQwFCgYADAgAEQ0HHBgUHRgUFw8MFw0LGhAOGg8LOzAsPTIuRDg0Rzo2SkA7MykkLyIfQDIvMysoKCAdIRkWGxYTHxoXGRUSDQkGDQkGCQcEBgUDCgkHBAQCBAUBBgcCBQYBBgUBBwYCBQQBBQQBCAUCCQUCDgQCOScjkXdynHp1nnt1n3x2nn12oYB3pYN6qIN7q4Z9sIuCsY6DtJCEt5GEuZOGuZKGuZGFupKGu5GFvpKHu4+DvIx+wpKEw5KDw5GCypaHzpuK06CO2qaT4K6Z5LSe5LSe5bef6buj5rig5rih5beg47Wf47Oe36+c262c1qiT0aGP0qGSzJuKxJaCu5B/jm1fHQgDEAcDCgcFCAkFCgkDCwcBCwcCCwgDFhIOHBcTJR0aFAwJHhQSGA0JNSomPzQwQDMvRzk2Sj46PDEtLSEdOy0qLSglJiAcGhQQHxoXHRgVEw8MCwcEDAkHBQQCCQgGCAcFBAQCBwcEBgcCBwYCBgUBBQUBBwgDCAYCDQUDEwYFSjUzmH56n4F7nH52n310n310oH92pYN6p4V8rYh/s46EtpKGt5OHuJOFt5GEuJGFtIyAt46Cs4l9rIB1rX91qnpvrHpsrXhrrnhqsHhrsHdpuX9xw4p6ypKBz5uI1aWP3a2X5LSd5reg57ui5Leg5Laf5bah5LSe4LGf3K6c1qiU2KiW06KT06KS0KGNyZiHw5SBqYV2GwYCDwUDCQcECwkGDAkECwcEDAgFDAcEFhENIRkWJR0aHBIQHBMOLiMfPjMvPC8sSTs4Rzs3SD05Kx4bOCkmJyMgHxsYGBQRHxsYGhYTDAoGDAsHBwYCBQQBCAgEBgcCAwMACAcDCAUCBwUBCAcFCAgGBgUDDgcEDwIAVEA8nIB7n395oH94n395oH95on95pIB5p4J6roh/soyBtY+EuJKFupSHu5WHt5GBto+Cs4p+rYN3qX5yqHltpW9lpmpgrWhfrWVcsWZcsmVctmhevXBkwXhsxH1yzpCA05yJ3aiS4a+Y5bef5Lqh47mh47ae47We4rOe4LCd3q+c3K2c2qub2qub2aqa1qeX1KWUz6KQx5mHrYd5OyQeFQoHCwcFDQgFCwYCDAoECQcCCwgDGRQQJBwZIRgTIhcTKR4aQjczOy8qRzk1SDs4RDg1OS0pNCYjJyMgGxcUGhYTHxoXFhIPDgoHDQwIBwYCBQQBCAcFBQUCAwIACAcEBwYDBgUCBQQCBQQCCgcEFQgHYEtImH16nYB7noF5oIF5o4B6o395pYF6qYR8rId/soyCtpCFupOHvZaJvJaJu5WIt5GEs4yBqYB2pnpvpHFopWlgqWBarVtXuVpXwV9cy2hkzWll0m5p0nBq0nRt0Xhw03901ot93JaH4KeT47Sc47ef5Lmh47Wg4rSf47Oe4LCc3q6b3K2c3a6e3q+f3K6e2aqa16mZ1KaW06WVyZ2QwJqRSS4nEwkFCgkEDwkGDQgEDAoFDAkEFhENFw8MLSQfIxgUJhsXPzQwPDArRDcyRDg1QDUxQjYyMCIfJiEeGhUSHRgVHhkWEw8MDwsICwkFBgQBBQQBCAcFBAMBBAMBCAcFBwcFBgYCBgUCCQUCDwcDVkRBmoB/nn99oYJ8oIJ6ooN7o394p4F6qIN7rId+sIuCtI6DupOHv5eLwZmNwJiMu5SItI2CrYN6o3RsnWdhm11Wn1VRpUtJtlJRxVxbzWNg02Zk1Wlm2Gxn3nNv3nZx43544oF54IF43od84JaH5aqV5LWe5Lih47Wg47Of4rCc3q6Z3a6a3a6c4LGg3rGf3a+f3a+f3K6e2qyc1quc1aaY0Z+SuZCEKRYODQkECwcFDwoGDQoFDQoFEAsHGxMQIRgTMSYiJhsXPzIvOCwnPjMuPzQwPTIuRDk1LSEdIBsYFxIPHhkWGhUSEQwJDgoHCAQBBQMABAMBBQQCBAMBBAMBBwcFCAgGBAQACwgFDwcEMyQgl4F9n4OAn4F8pIN9o4F6pIJ6poF5qoV8rYh/r4mAsoyCuJGHvZWJwJiMwJiMv5eLt4+ErIF5onFrklpWi0pHkEdDmERCpEZFr0lHt1JNwVxYxl5ayWFczGJd2W9p5n547IR97Id+6Yd95YR63od64ZqH6LGb47We47ag4rSe362Y3KuW3a6a3rCc4LKf37Kf37Gg4LKi3rCg3bCg27Ci3K2e26qX0aORjW1gFggEDQgFDAkFDgsGDAkEDAcDHRUSFQwHMygkKyAcPC4rPjEtOC0oQDUxPDEtRDk1LiEeHRgVGRQRIBsYFhEODwsIDwsIBgMABgUBBgYDBQQCBgQDBQMBBwcFBwcFBgYCCwQBFwoIhW5qnYN/nIB8ooWApIJ8p4J8poB5p4R7qod+sIqBs42EtY6Eu5OJvpaKwZmNvZWJuZGFq4J5k2ZfazczaCoocSsqey8ufSspgionhCckhygjiSgjjSkkjyolmjItpTs2skdDx1xXzmVd2XJp2XRq13pt2Yd3456M562Z3KmU1qWP1aOO2aeT3K2Z37Gd4bSg4rWh5Lak47Sj4bGg4bSj3rOj3bKh3a+a262azaOVUzgyEAcDDQsGDQoFDQoFDQgEGhQQGBALKiAcMSYiNykmPzIuNSolPTIuOS4qQjczMyYjGRQRGhYTHhkWEw4LDwsIDQkGBAMABgUBBgUCBAQCBwQDBgMCBgUDAwQBCAYCDwYDU0I/nIJ+oYWBoIR+o4R/pIJ9pYF7p4J7q4Z+roiAsYuCtI6FuJCHvZWLwZmOwJiMuZGFsYl9jGNYVikiajgzhk1KjlBNj01KkEpHlEhDlkZBnUM/nUI+oUQ/oEE8qUdBq0dCpkA8ojk1pj05pkA3pkI5o0U6pU1Crl1QzIV2xol3woh2y5aE1qWS3K2Z47Wg47Wg5bei5rek5bWi5bSj47Wl4rSj37Si3rOg3rGg2aucs4+EHw0GEAoEDQoFDQoFDAcDEAsHHhcRGxINNysnNCYjQjUxMCYgOS8rNCklQDUxOi0qFxMQGxcUHBgVEQ0KEAwJCQYDBAMABgUBBAUABAQBBQIBBgMCBQUCBQYBCAYBHhIPjnp2n4aAo4aBoYF8pYN/pIJ8pIN8qIV+rYaAsImCs42Eto+Hu5OLv5eNwpqQwJiNuJCFr4d8lWxijWRak2dfmWtloG9pn2tlomhjo2JdpF1YpVZSqFZRqVdRq1hTtmNbv2pixGxlwGdgxWxkxnBmzHVrznhuynputnBhkVBBm19OsHVlypSE1qST3q6b47Wg5Leh5rei5rej6Lej6LWk5ran5bak5Lak4bWl4bOj37Gh06udaEtDFwkFDQoFDAkEDAcDDgkFHRYQGhEMNykmNCYjQDUwMCchNi0oMSciPDEtPTAtFxEPHBYVGxYTDgoHEQ8LBwYCBAQACAcDAwMBBgUEBQMCBQQCBAUBBggDCgQBXk1KnIJ/pImEo4WApoSAp4N/pIF7p4R9q4Z/r4eBtIuEtY6GuZGIvpaNwpiPwZmPwpqQupOJtY6Dq4V6pH5zpn92p4B4rIN8roR9sYN8tYB5tHpztnRsuHZtvntwxoN3z4p80Ip90Ip+0oyA1pKG3Z2N4qCQ5aOT5KWU1pyKwYp5uoZ1wIt7z5yL2KiV4bGe5Lah57mj57mj6bml6bik6rim5ram5bal5rel5bem5Lal4ral2bChupWMHwkEEAkFDwcEDwoGDgsGGxMNHRIMLSEcOi0oPC8qMyojMCghLychNiwnQDMwFg8OHBUUGBIPDgoGEA8LBwcDBAQABwYCBAIABwQDBgQEBQQCBwcDCAcCIRgWjXd1o4WCpYiEpYaDpoWApoR/p4J9q4R+roZ/somDto6Hto6Fu5OJwZeOw5iOxp2Sx5+Uv5mNvJaKtpGGsYyCsIuCsYyEs42Gto+Iu5KKvZGIwJKGy5SJ1JuO4qeY56yb6a2b6Kua6a+f7LKk8bmp8ryq87+r77yo67ah4auZ2KOR0p+O06GQ16aU3q6a4rKe57ik6Lml57ik6bml6bml6bim6bqq57in57il6Lmm6Lqn5bio3rOn1qyiXEI8EQYCEQcECwUFDAkFGRAMIBYOJhwTPC8pOy0oOC0nKyMbLCUeMikkQzczEhAMGhcTFBAMDgsGEA0JCAcDCAUCBwQABwIABwIABwQBBwUCCwYDDAQCW0xJmYF+o4aEpYiEpoeEp4aBp4V/qYN9q4R9r4aAtIuFuZCJupGHwJeMxJiOxpuQyqCUy6OXxp+Tw5yQv5mNuZSJtpKItpOKuJOLupSMvpePwJWMw5aMz52Q26WX57Cf6rGf36WT56+b876r98Sx98Wz9MKw88Ku8cCs7Lum6baj5K+d3quZ3qua366b4rKc5bWh6rqm6run6run7Lyo6rqm67qm6bin6rqo6bqo6Lmo6Lqp5rqq4reo2q+kqouDEgQBEAYDCgUDEwwJEgkGIRkRIhgQPC4qOiwnPDErKCAZKiMcLiUgPjIuEhIMGRgTEQ4JEAsHDwsHBwYCCggEBgQABwUBBAIABgUCBgUCCgMBGQwMiHJwn4WBpImFpomFpYaDpoWAqIWAqoR9roaAsoiCt42HvpSLwpaMxZqPyJuPy5+TzqKW0KaZzaOWyqGUxJ2Sv5qPuZaLtpSKtZOKtJGItpGIupKIvZKIxpiK1aSW466e4qyb15+N5bGd9MKu9cey88Wx8MKv7sGt78Gu7b6q6rqm67el6LSi6LWi57Wh57ag67ql6rqm7Lyo67un7byo7Lqn7ruo67qn6rqn6bmn6rur6bus6r2u5bmq3rOkzquhNyQgDAQACwcDEggHEgoGHxkRHxUONCYjNyklPTIsJx8YKCEaKyIdNysnFRINGhYTEAoHEQsLDQkICAcFBgUDBgUDBgUEBAUEAgQCCggGFwwKUD8+lXx8pYmFpYuFpYeEpYaDp4aBqIR/rYWAsYeBuIyGv5KMwpWLx5mMypyPzp6S06OV1aaX1KeY1KmZ06eZzKOWwpyQt5OIso6Fqoh/qoh/qYR7q4N7sYZ9tIh+wZGG0JyQ0JuOy5aG6LSj77+t8MOw8cOw7sGu8MOw7cKv7L+s77+r7ruo77qo7rqm67ik7Lmm7ruo77yp77yp77yp77yp8byq8byq7rum7ruo6rmo67qs7r6w7L2u6r6u57ys27CliW9mKBsWDgkFEQcGDQQBHxkSHhQOMSMgOComNywmJx8YJB0WKB8aLyMfGREPGxMREQgJDwkJCwkICQgFCQUCCgUDCwQCCQQCCwQCDgUDTT48gG1snIaDpImFqIyHp4iFqIeCqISAq4WAsIaAt4uFvI+IwZOLx5iOy5uPzp6S06KU2aia2aia2qqc2Kma1qiZzqOWwJiNtI6EqIN7n3tzm3Zulm9omW5nm25ooXJrpXRsrnlvsnxxxY2A4KeZ67Sl7LWl7Lal77mn8L2q8cKu8MGt8MCs8L2q8Lyn8Lyn8Luo8Lyp77yp77yp8Lyr8bys8r2t8bys9b2t8r2r77uo7ruq7Lus7Lys7L6u7b+w7L6u5LWoy6iedl9WDQQBDwgFDQUCHRUQHhQNMCIfNCYiMichJx8YIBkSJBsWLSAdGREOFxAODgkGDgoJDAsHCgYCEAcEEAQCJRMNPSYeOiMcMBsXemVhj3p2nYeFpYuHqIuIqoiGqoeDqoV/rYaAtImDu42HwpOMx5ePzZyS0Z+U06GW2KSX3Kib26qc3Kud26ud2Kmaz6OVw5qOtI2Bo350lW9ni2Rdk2ljlmljkF9alWNcmGRcqHJns3tww4h81pqL36GS1ZWH0JGB4aWT67Kf8b6r8cCs77+r8L2q77yn77yn8b2q8bys8bys8bys8bys876u8r2t9r6v9b2u9Lys9r+u87+u776t7r6t7r+u7sCw7b+w67yt37aqt5iOEQQBCwgCDgUDHBINGxILMCIfLyIdLSIcKSEaHhcQIhkULSAdGhUPEAsHDAkEDg0JCwkEDQUBFggDRzMubE9HdlNHcE1EYUI8jnNvlX15oIqHpYqJqYqJqYaEqYWBrIaBsIeCuIyGv5GJx5ePzZuU0J+V1KGW2aWZ2qaZ3qqd36ue4K+h3q6g3Kud1aeZx52QtIyAoXtxj2hglW1nnnNtmmplgU9LfUhBlF5WsHdttXxxwIZ5wYN0oV9Ph0EypmJSy4t536OR8bqm9MCu8r+s8L2q8b6p8b6p8b2r8r2t876u9L+v876u9cCw97+w+MCz+b+y+b+x97+w9MCu8sGt8cGu78Cv78Cw7r+x7r6w4rWo1bClLyAbCwgDDwYDGw0JGxAJLyMcLSAZKh8ZLSUdHRYPIhoUKx8bGBMPEQwJDAgGDgoIEAoFJRYQZk1GaUpCd1FHdlBGakg/b1JMkHhzmIB8oYmFp4qIqomHqoeFrYWDsYaDtYmEvI6HwpKKyZeN0JuR1aCV2KOY2qaZ3amc3q2e4bCh4K+g4a+g4K2f2Kiby5+TuY+Eonpxlm5moHhwo3hxoXRunm9pmWtjqXZsuoN4wId7yI6BzpODwYJyoF1NxoV03aKO6K6a7bai9MCr8b6r8b6r8b6r8b6r8r+t8r+u9MCv9cCw+MGy+MCx+cGy+sCy+8Gz+cGy+cGy9r6t9b6t9b+v8r+u78Cv78Gx78Cx5rus3LiqX0hCEQQCDwMCFwsFIhYMIhcMLB4WKx0XKiIcGRQOIBkSKh8YGxMRDgkGCwcEEAkGJxkWX0hCXkE6ZkY9dFBGcU1DYkI6el9Zknl2mYF/o4mIqImHqoiGq4eGrISCsYWCt4mFv5CJxpeNzJqQ0p2T2KKX3Kaa4Kqe4a2f5LCi4rGi5LCi46+h4q6h2qqdzqKVvpOGp35zmXFooXlxpX11p3x1p3p0roF5uYd9xY2DypGF1JyO26KU4KOU6KeW7K6c77ai8Lil7LWh8byq77yp8b6r77yp8L2q8r+t9MCw9sGx9sGx+MOz98Ky+8O0+8O0+8O0+MKz+sKz+MCv+MCv98Cw9cGw8sGx8cKz78Gz6Lyx37Wqo31yXz0wYT8zTSwjNx0TKBIJLxsVKBkTKCAaGBMNHBUQKB0YHRMUEAoHCwYCIRYPWkRAVTcyXj83ZkU9Z0c9ZUQ6Wj01gmlklX16nISCpYmJqImHqoeGq4SCroSCs4eDuouGwpGKyZiO0J2S1qCV3KWZ36md4qyg466g5bGj5rOi5bGj5bGj5K+i362g1aeZxpqOroV6nHRroXlxp354rYJ8r4R+t4mCxZOJ0pyR2aOW5rKk67eo7rin8bak9Lmm9r2q9b6q77um8r2r7ruo8r2r9L+t9L+t9L+u9cCw98Ky+cS0+8a2+sW1/Me3+8a2/Me3+8a2+cS0+sKx+8Oy+cOx9sKw88Cw8cGx8MGz57uu47epypyLlWRRr31ptYVzsIZ5ZD82MRYNKRcQJRoUGxQPGxMPJxsXGRERFw8NFgoHRzQtVDo0VDcvYkQ8YEI6XkA3UzYtXUM8hW1pln18nIKBpYeHqomIrIaFrISCsoaDt4iEvo2HxpSMzZqP056S2qKX36ec4Kqe4aye466g5rGh5rGh6LOl5rGj5K+h4K6g16iayp2Qt4yCo3tyoHhwqH95roV/s4iDvo+IzJqQ3amd5LCi8b2v9sa29MOx9cCs+MGt9r+r97+u8Lup77qo8byq9L+t9cCu98Gu+MGw+sKz+cOz+MOz+8a2+8e3/cm7/Mi6/sq8+se2+sW1+sWz+sKx+MKw9cCv88Cv8sGx8MCv6byr5Linz6WTlWlWrH1os4JtwJF+wJSBe1pLJhAIJhgRGxMOHBQQJRoWFBAMGg4MPCcjSzErWD82Vz40Wz84VjgzVDcwTDIqZ05JiHBtl359nIKDpoeHq4iHrIaFr4eDtIiDu4uGwo+JyJSL0ZyR1qCU3KWY4Kmc466g4q2f5K+f5bCg6LOj6bSk6bSm6LOl5LGi2ama0aOVwJSKr4Z9o3tzp354r4aAtYqEwpOM0qCW46+j6bWo+Me4/9LB98i188Gt9sKt9r+r876s8Lup8r+s8r+s9cCu98Kw+MKv+cGw+cGy+8W1/Me3+se2/Mm4+8m6+sm6/s2++8q7+8i3+cS0+cSy+MOx9sGv9MCu88Cv9MGw7Lys5bmp0qublG1doXdltIZyw5R+wpV/onxrVTkvJRMLHBEKHRQPJRkVEQ0ILx8cQygkWDs1XEU7TzwxSDIqSzIsSi8pRSwmc1tWiXFul359n4SEp4eHqYWFrISDr4aBt4qFvo2HxZGKzZeN1J6S2qOW3aWX4auc5K+h5K+f56+g6rKj6bGi57Ki6LOl6bSm5K+h3Kuc06SXxpmOuY+HroZ+qoJ6sIV/tYqDwpOL1KKY46+i67ep9sS198m49MWy9cKu9cGs87+q8Lyn8b6r9cKv9cKv9cKv98Kw98Kw+MOx+MOy+sW1+se2+si4+sm6/Mu8+8y8/s+//M29+8q5+se2+MOx+cSy+MOx9cGu88Cu88Cw7Lyt57ip1aqcnnNjnG5erHxqv5B9tYh1onlpnXptMBcPIBEKHRINJBgTFQ0HQjErTDIuVDkySjQrQzEnPSskPyokPyghSjEremFdi3NwmX9+noKBpYWEqYSDroaEsIeCuoyGv46Hx5KLz5mO1J+S26WW4KiZ5K6e5K+f5K+f6bGi67Oi6bGi6rWl57Kk6LOl5bGj362f1qaZyp2RvpOIt4yDs4iBsYR+tomCwZKJ0qCV5bGj7bmr98W1+Mi39cSy98Ov9sCs9cGs9cGs98Sx9MSw9cSz9MOy98Sz+ca1+cW0+cWz+se2+8i3+8q6/Mu8/M29/9DA/M6/+8y8+8y6+8m4+sa0+sWz+cSy98Kw9MCt9MKx7b2u57mq1qubpnlpkWFQpXRhtoZ1qHppnnBgonhpdVhNHw0FHxIMJBgSHxILQjEqUTo0STEsOCMcOicgOyoiNCUdNyQcWUA6fGRfjXRxm4B/n4OCpIOCqIOCrYWCsYiCuoyGwZCJyZWM0ZqP2KKV3KeY4ama462d5LCf5K+f6LGi6bKh67Sl6bSk6rWn6LOl5LCi362f1qaZzqCUxJmPu5CHuY2Et4uCuYqCwpOJ0J+T5LCi7Lip98W0+Me29sSy+cOw+MOu9sKs98Sv98Sv9sez98a198a198a198a198az+ca0+Ma1+ci3+sq5/M28/M29/c/A/M6//M29/c68+sm4/Mm2+sa0+MOx9cGu9cGu88Gu6ryo47ej1a2bq4NxfVA9mWpXpXVij2BMhFRDi19QknBkRS8oHg4HKBoTJxkUOykiUjw3PygiOCMcNyQeOyokMiAdMyAbYEpEfGRfj3Rym359n4GBooGAqIOCrIOAs4d/vI6EwpGHyJWK0p6R1aKT26iX3qqa4q6c4LCb47Cd5bKf6LSi6LWi6LWk6Lal6Lem5rOk4a2g2Kib06SZyJuQwJSJvZGGuIyDuYyFwpOJ0KCU5LCi7Liq+ca1+se098Sx+sWz98Ov98Ou98Wy9say9sm2+Mq498i2+Mi0+ce09say98i098ez98ez+cm1+cm1+su4+867/M68/c28/c27/Mm2+8i0+cax+cWw98Ou9r+s876t7Luq5rel06eWtYt7cko5kWdWoHNie048cUY2ckk8imJWflxQLxUKLh0SJhgTLhwVRTArQCokOCQeNSQdNCIeNCIfNyMfZ09JfWNfjXFvl3p6m3x9on9/p4CArIOAtYmBvY6Ew5GGyZaKz52P0qGR2KaV26eX36qZ4aya4q2b5q6d6LCf5rGf6LOj6bSk57Oj57Ok4a+h3a2g06OYy5ySxpeNwJSJvJCHvJCHwpOJz5+T4rCi7Lir/Mi5+caz+MWy98Ow+MSw9saw98i0+Mm1+cy5+s2698i29cWx9cWx98ez9say+Maz+cay9cSv9cWx98ez+cq2+8y6/9G//9C8+8u1+8iz+caw98Ou+MOu98Ct8r2r6rim47Oh0qaVvJKCc0w7eU8/q4Bwb0EybUQ0aEE0cko+fVhMZ0k+OSQaJxkVJRUQMyAbRTMtOCYgMCAaLR0YMB8bQCwoa1NOfGFdi21rlXd1mHl3nXt5pH18qH98sIV8u4yCwJCExZSHypmLzpyM05+P2KKS26WU3KiW36uZ36uZ5LCe5rOg5LOh5bSj5bWk47Oi4rGh3Kyf1KWZzJ6SyJqNw5WIwpOJv4+HxJWL0aGV4bCi6riq+Ma398a098az98Sx9cWx9cez98m0+Mu4+cy5+cy59ce088Sx88Ow8sCs9MGt9MGs9MGs9cGs9sOu+MWx+cm0+8y4+sy3+8y3+8y1+8u0+cix+cav+MOt9b6q77um6Lai4rKe0aSUvJKCflZJYzwwf1ZKc0o/akM2YDwvYz4yZEE2dVZNTTUtIxgTJBYQJxcSPColOyslLh8aKBkULR0YQzApalJMfWBdiGpnknNwlXZzmnh1oHl2p356roN7tol+u4t/v4+CwpKDxpaGzJmJ0ZqL05yM05+N16KQ2qWT3amX362a5LOf47Sh5bWj4rOh4bKh3a6g1aeay52Qx5mMw5WIwZKIwZCJxpeN0qKW4rGj6rqr+cm498e09cWx98Wx9say9sm098q1+Mu4+cy59si19MSy8sGt776q7Lqm77yn77um8Lyn88Cq88Gr9sOu+Miy98mz+sy2+cu0+su1+8qz+cew+caw98Gs9L2o7rqk5bSf37Cbz6KQu5CDiWJWXTctcktBaUI5akU6XDktWzgtYD81WDszTzkyIhcSJhkUJBURNCQgNygjLyIcJRcSKhwXRjQtaFBJeV1Yg2VhjW1pkXFslXJtnHdxpHt1qX93sIR6tIV7tod6uIh6uYl6u4h5wYt8xox9y5GAz5WF1JqJ2J+O2J6O3aaU4auZ462c47Cf4LCf3K2e1aeZy52QxZeKw5WIw5OJwZGIxpeN1aWZ5LSl7Lyr+Mm2+Mq198iy9sWv9sax9Mey9sm098q39si288Oy772r67el6bai57Of5rOe6LSf7bei8ryn8r+p88Cq9sSu98ew98iy+cmy+8q0+8my+cew+MSu9sGr87ym7bii47Kb26uWy56NtYx9i2RZWzUsaEQ7YD00Z0Q6WjguVDUrTjMqTzcvPCghHxYRJxsYJxgVJhgUMSMfLSEbKBsVJxkUSjgxZU1Fc1hRfF9Yh2dhjm1mknBpmXRsnnhvonpyp3xzp3twqXtwrX9xqntsr31us31vtntsunxtunxtwIJzyYt8zY+A0ZaG2J2N2Z6O26aU2qqa16iZ1KWXy52PxJaIwJKEv5CFwJGHyJqN1aaY5ren7r+u+sy4+cy19Mew9MOs9MWw9Mey9Mey98m18sGw67im57Kg5Kya4qmX36eT3aWS36eT46qW5q2Z67Of7Lah8b2n9sGr98Su+8iy+sex+sew+saw98Ks9sGp8buj7Leg4K2X2aiSx5qJsId4jWZcUy8mZEI5a0lAYT82YEE4TTMpQi0kQi4mOSYfHhUQJhsXKhwZIxUSKBwYJxwXJRgSLR8aSTcvYUpBcFVNd1pRf19XhGNbjWxjlXBnmXNqmnRrnnVsn3RqnXFlnXBin3FiqHZosHpss3tsuH5uuYBvwoh3w4l5x418xIt6xo18yJB/yZSC1KSS1qaX0KGTxpiKv5GCvpCBvpCDvo+Fx5mM1qiZ6Lmo78Gu+My29sqy9Mev8sOs88St88aw9Max8cKu57Si3qmX156N0ZeFzpSBypB9yY17zI990paD2ZyJ3aKO4aaS566a7rWh8ryn9sGr9sGr98Ks98Gs9L6n8buj7bee57Kb26iS1KONwZKBq4JyiWNYTSkgYUA3Xj81VTUtVjkyPykgRTMqLRoSTDUvJxoYIxYUKh4bJBgUIhgTIxgUJBYSLiAcRDIrWkM6ak9Hc1ZNeVpQf15Vh2Vcjmlgk2xjlGphk2hfkmZcj2VZi2JVjWNXk2dbm2xhoXFmqHlspHNmqHZos4RzyZqJz6CPzJ6Ozp6O0J6O0aCR0qKTzp+RwZKEu41/uYt+uYqAvI2Ex5mL1qiZ5rmn7cKt+c639smy9Mau8cKr8sSt8MOs8sOv6Lel2KKQzZaCxIt3v4Ryv4RzwYVzyIt5y49/zpKC1piH2JuK2p+O4aeV6a+b67Kf8Lil8bqn9L2o87yn8buk6rSc57GY3qmS0p6KzZuHuIh4p3xtgVtPRiUbVTgwSi8nUTYuRC0kRDApMB0WNyUdSzMrKBsbJRgXJBkXJhwZIBYSHhMPIhQRMCIfRDMtUTszZElCcFJJdlZMellPf11ThWBXjGNbjWJZh1xTgFVLe1BGeVFIfVdOiGNalnJrgWFYYD80Zj82eU9GelNJeU1FmnFn1Leszayim29knm5e0qKSx5iIvI6Atol8s4Z6toh/u42EyJqM1KaX57yp88i0+8+59Mew8sSt8cKr8MKr676n6Lqm2quZ1aCPxot5xId1xIl6xox/xIp7xYx7ypOG0ZeK1puM26KS2qOU3aWU5aeV5aqX56ya6K+d6rKe7LSg5a+Z4quV3KaP0p6IyZeDwpF9q3xrnnRldE9DQyUbSC8oRC0nQCojOicdNyYfLBoTQS8mTTMpLiQkKR4dIxkXJRoYJxsYHxIPIxYRKBsWQzMsTjgwWj84ak1EcFFHclNIelhOf1pQflhNfltOck1BcEk/akM8YTs2fFlVlnh0iW9qOyMcSjIpRSwkNx0XRi0nXTs4ZkJAx7Gp28S8oHxwhldIx5iJvI5/tYl6sIR2r4N2sYV5uY2DxpiK1qiY6L2q88i0+s+588ew8cSt78Gq7b2n6rmj3q6Z1aSStoJysHZqs3putYF1sYBzi1xMglFBhFFFmWJWxZCCypiKxpeJ1aCT4KKS3qCN2JuH3qOO3KKO3qWR3KWQ1qGMzpqGxJN/uop3sIFuoXVlj2dabEs/OiAVPysiOScfNyQcPysjJxcQNCMbQywic1BGIx0eKyMjKR8eIBUUJBYVJBYTIhYRJRoUOioiTTgwUTcvZEc+ak1CbE5DdFRIeVdLe1dLbUo8TisgPx0UQyMdUDIvdVpZinNzY09PNiAeUjs4LyEbGQ0IEQYCGAoGPycikHhut56TZD8ypndouot9tYd4sIR0rYJyrYFzr4N1uIyAx5mK16mZ5ruo78Ww+c+48sav7cCp6ryl57ag4q+a1J2IzpSDoWpcjVtTroN9qYR6b0tBZD0weVBDeE5FflJJZDsvj2lc06+lyJ6Uuod5xIp3wYdzypF9zpWBzpWCzpmFyZWDwpB+uYh2q3xqo3RkkWhYhWJUYEM4NB4TLx0UKhwTOyojLBkTLR8XOCYdTjInjmFXNDEzJB4gJh0eKR4eIBMSJRgWKB0ZIhcTMiQdRDEqSzMsWT82YkY7Zkk+bU5CdVNHeVVJelRHaUU6Ty0kOh0WMBcUUz49emhoWElJKhoXLx8ZFQoEFQkGODEucmpnKBgSaVZMYEo+bUc7uYl7uIh6sIFyrX5wqn1urH5vr4Jzuot9xJaG1KeV5bqm7sSv9Mqz78Os6r2m5Leg3rCZ0qSNzpiCyY17r3dqf1NMxKKdbE5HQiMaa0tCQiQdLRQOQSghXEE5QCYdp4yFy6ylx6CVsH9wpnNirHdmtH5tuoRxuINxuod1s4JxrX5tmWtbkGRUglxOfV1SUzovLhoRKxoSNicfLh4XMR8YNCYeOyofbkxBi1ZNMzE0NTIzJR4fJRwdJx0cHhQSJBkWJx0ZKh4ZPiwmRC4oTzYvW0A3YUU7Z0k+clFGeFRIe1VJc01CaUY8Xjs0PB4aKxIPPy0pVUdEHxMOGQ0GEgkEDwYDNzQxQ0A8KhwXQiojPx8aqn10toV3s4J0rn5wq3tsqXprrH1usoJ0vIx+xpiI1KiV4rii5ryl68Gq6b6m5bih37Ga1qiSzJ6HxpR9wox4tH9xeUxCoXx3SiwlOBwUPicgFAYDEAsGHxgRKxsVKxURlXx5xqqnt5ePmG9mb0I2fEw+kV9QoW1drHlorXtqp3hnmWtch11PgFhLeldLbVFGMxwULBoTMCAZKhsVLR4ZMyMdNiYfUj80akU5iFBGMjAzMjAyMi8wIx4eIhsaJR0bGhEOIRgVKR0ZMyUhPislRS8oVDoyWj82YkY6bU1CeFNJeldMgFpPelRJa0M6aUE5WzoyPCAYIw0GHw0IGAgFEQoFFwkHFQgEFQoCOh8WfVBIpnRsuIR6tYV2s4N0r39wqntrqntrrX5usoJ0vI1+xpqI0aeS3rSe4rih6L6m6Lyk4rSe3KyX1qGO0ZqGyZN+xpJ9uIRyoXBie1FHRiggJg0GGwwGDQkELS8svr23LiMdGgcFpIyMtZiWjmxlRyEZUCcdekw/iVhKoG1dqHVkpnZlmGtbhVxNelVHd1VIblFGRy8mMB0WKRkTMCEbMCIcMiQfMSEbPywmUDowa0Q6h1FILCcrMS8wMC4vMC8tJiMiHxoXKCAeIRgWIxkXKx4cOCgkOyYgRS0mSjAoVzoyZ0Y9ck1Fe1VMgVtQimRXh2BQiF5OaUAxYjotelJJbkU9YzszVDIoYTgwdUpCflNHnGlcwY9/uol4uIl4tYZ2r4FxrH5urX9vrH5ur4FxtYd4v5GCyJ2L0KaQ2a+Z3bOc4raf4rWe3a6Z2aiU06CMypeCyJOBxo59wol2t4Bsp3dnZ0A2aEU+HAQCFAYGDgUGCwMAFwsGJBUOUUA8JQwGNxcNUisie09FnWxfom5gp3RjnmxclGdXelJCdFFEb1NGa1BDPCYbMB4VJRcQOConKx0aNykmMyYjNiYhUTw3VTwzaUM5hlRMKiYmKycoMCsvMi0wLSgsJyEjHBYWIhsaIhkXIxkWKh8bMSMfOyojOiggRS8lWT80aEtAd1VJglxRiWFWjmNXlmtcnnNjnnFhnm9gkmNUoXNjk2VVqHlqu4p7w5KDw5ODwJF/vo99toh3sIJyr4FxrX9vrH5urX9vsoR0uIp6wZODyJ2Mz6SS1quY2a2a3bCb3bCa3a6X1aWPz52HzZmDyZV/x5B7xI14wYp2u4Vxsnxso25ecEI0UywhQxwRSSIYTSQZWC4iZjotfk9BjlxMlGFQqHRjp3VhpXVhmmpYjWBRelFFbEk/ak1CUDkvOiQbMB0WKBkTNCchKh8ZMyYgMiUfNSciRTIvUTw4W0I8SC0oSTAqHxscKycoKSQoMSwwLiktKyUnJB4eHhcWJBwaIxoYJBoYLCAdNycjOiklNiIbRSwlWT41a01CfFlPhF1TjGNYl21gnnRmp31tsoV1tIZ2wpSEvI19wZKCypmIxZWEwZKAvY58uYp4sYRyqn9uqn5tq31trH5usIJys4V1uYt7xJaHyp+O0KWU1KmW16uY2q2Z3K6Z2aqV1qaQz56Iy5mCyJR+xpJ8xo96xI14xY56wY14v4t2tYBtpG5emGJSmWNUkFtLnWhYom1bqXJfsnpmvId1tIJuqXpmmWtZjmJRgVlLaUY6YEE4WD83NiAZMx8YLBsUMiQeMSUfKyAcMyYgMCMdQDIuRzczVEI+NyMeMh4ZNiQhJSEiHxscKycoKCMnLyssLScpLScnJR8eHBcUIRsYIxoZJx0bLSAdMCAdMyAcOiUgPiciUjcuaUpDeVdPhmJZk21jmnNooXlsrIJzsYV1tIh1uo17vY5+wpODu419uIt6s4V1sIJyp3trpntrpntrqH1trIFxsIV1t4l6wJKDx5mJzKGQ0KWU1quY16uY266a2qyY16iT06SNz5+JypqEyZeAxJJ7xJB6xpJ8w495xpJ9x5N+xpF8zJWBzJeCy5eDzpuHypeCzpyH06KMx5Z/wI54rHtol2xZiV9OglpLakc7VTguVz81NSEYLBoTKhkRLh8YNSgiKR4aLiMfMiQhPjErPC4qSDo3PzAtLB8cNiknMCUjGRUWKCQlJiIjLCgpJiIjMiwuKyUlKiQkIhwbGxYTIRsYJRwaKB0bLCAeMyQhMR4aPysnOyYfRi0nX0E9bk5Ig2JZkW5jmXRoontupn5vqIBurINzq4Jyq4Jypn1tpHtroHdooXdon3VmoHZmoHVlpHlpq4Bwsod3uY5+xpiIy52N0qSU06iV16yZ2KyZ2ayZ2ayY0qSQz6CMyZqFxpiBxJR+wpJ8xZN8xJF6xJF8x5R/xpN+yZWAypaBzpqGz5yJ0Z6L0J2LzZ2JxpaCv496soJtnnFehlxMfVhLb01CUjQrTjYuOCUcKxwTKBoTKx4WMichKR4YLCEdMCUhNiglOiwpPS8sTT89LiMhNCoqNi4uHhcVHBgZGRUWKycoJyMkKycoJiIhMy0tKSMjKSQhHRgUGhURIxwZJx4bKB4cLB8cMiMeMCAcPy4nOyYgOiIcSS4pWz83bU9GfV1Th2RZjGhbj2xci2dZjWlbjmlbimVYiWNXiWJXiGFViWFUjGJUlGpbnnRkq4BwtIl5v5SDyZuLz6GR1aiV1qmW266b3K+c2q2a2KuY1KaTy5yIxpiDv5J9vY56vo97vo55vo55wJB8xZWBwpJ/wZF9xJOAypqGypuIyJiGxZWExZSDwI9+tYV0oHJhhl1Nd1NFZkU7TC4mQScgNyMcMB8XKR0VKR4YLyQeLCIcJh0YLSIeMSYiOConOConSjw5QDIwNywrNy4uMiorHxkZLCgpFxMUGhYXKSUmKSUmKSUkIx0dLScnKiUiKCMfGhURHRYTJRwaJx0bKyAcLSEcLyIcNiYhQS4oPikkOiMdPSUeRSsjTTAnWTowWzowXT0xXT0yXz4zYkE2Yj81Z0I5bEc+bklAd05DgFZIi2FSn3RktIl5vpOCxZqJzZ+P06aT16qX16qX3K+c26+c2a2a2ayZ06aTyp2KwZSBr4JvpnlmpndlqntoqntpsIJxsoV0s4d2tIp3uI96vJF9wpaCu497u457t4l4roBvonRkgltNc1BFWToxOh8YNBsUNCAaNCIbLR4XKR0WLyYfLSQdJBsULSIcLiMfNiglOSsoRDYzTD48OCopOzAvNSwrKyIiGA8OJB8jLCgpFRMUHxscKSUkJiIhKiQkJR8fKiQkKyUkJiAfGhQRIRkXJBwZKR8dLCEeLSIdMCIcOyojQzAqQCwmPioiRC4mRCsiUTUtVjguVDYsUjQqUjQqWTkuXTsxZkI2cEo/dk9Eg1pOlmxeqoBxt419wpeGyJ2Mz6GR0KOQ1qmW16qX266b3bCd26+c27Cd26+c2q2a1aiVw5eFsIV0o3Vll2lZj2FRhFhIil9PiF5PimJTj2dXlGpanHBho3Zno3dopXlqpnxtlWxeflZIZkU7SzAmNyIXLxwSMiAYMiIaLiAZKh0WMSYhLiQfKR4aJxwWLCEbMSYgNikjPjErTT88QDQxOC0rOC0rLiQiFAoIFgwKHBcaJiQlKCYnFhQVJiIiJyMiKCIjJB4eKCEiKiEkLCMmJBscHBQTIhoYJhwaLSIgLSIdLiEaNCQdPiwlRjMtRjMsRzMqSzMsUzoyWz41XT81Y0U7YkQ5ako/d1VJi2VamHBkoHdrr4V4uI6AwJaHxpuLyp+Oz6KS0qWS1KeU2ayZ2q2a266b3K+c26+c27Cd27Cd3LCd2ayZzqKQy6CPvJGAqXtrkWZWglZJcEc6bUU4a0Q4Yj4zYkA1Yj80YT4zXz0yXDwxXT0yVDcsTTIoQCYfOCMbLx8VLyEWMCIZLSAYJxsTLCIaMCUgJhsXJhsXLCEbLyQeMCMdOi0nRTgySDs1NCclOjAvNy0rJRsYGxINFg0IKScnGRgWJyMkLCgpIh4gKiYpJiElJSEiIBsbJyEhKCEhKyMjIRgXHxUUJBoYKB4cLiUgLyIcLiEbNCQdPy0mSjcvTzgwYEc9aE1Ce15ThWVaimpfjm5jjWtfm3drsIp9tY2BuZCDvZOFxZuMyZ6Oz6KS0aOS06SS1aaU2KmV26yY3a6a3a6a3K+a3rGc3rGd37Kf3rCf3rCg2ayb1ayY0aaVyZuLvpCBrYJ0l29if1pOdlJGZ0Y6YEA0VzcsVDUqTjAnSzAmRy4kRS4lOyceOSUeMB8XMSEZNCUdNScfKBsTKh4XMSYgKR8aJx0YKh8bKyAcLyIcNikjPC8pSDo3Oy0qMyYkPTMxMSgmFw8MEwsIJBsZMjAwHRwaGRUWLSkqJyMkKycoJSEiJyMkIh0dIBoaKSEiKiEhKSAfJBoZIRcVJRsZKB4cLyIdLSAaLh8YOCcgQy8oTjcwVDoyZktBdVhNiWleknJllnZpmHZqkW1hqYN2uJGCuZGCwpiIxpuLyp+O0aWT06WT16iW2aqY26yY3K2Z3K2Z3a6a3K+a3K+a3rGc37Ke37Kf3rGf2q2d2a6d2K2c0aaVz6STx56OvJaHso1/q4d6mXdrhGNWcFBEYUI4YEQ6YEU8Vj42SDEpPCkfNyUeMiEZNigfMSIbLR8YKBwVLiMdKyAaKR8ZLCIeKh8bLCEdMSQeOSwmQDIvRTc0MSMgPTAuPDIwJh0aFAwJGxMQMCckNDIzKigpGBQVHBgZKycoJyMiNTEwJSEgJCAfHhkZIhsbLCQjKyIgKiAfIRcVKB4cJRsZLiEdLiEbLh8aMSAbPiwlRTEqUzszWD81aEtAeVlMiGhblHJml3Nlon1vkWlbtox+vJKDwZaGx5yLzaCP0qWS1KaU16iW2aqW26ya3K+c3a6a3a6a3K+a3K+a3rGc37Ke37Kf3rGe262c2Kqa16yb06mYz6eVyaKRvZeHtpGBsYx9o4BymHZpf15TdlhNbFFHYEc9UToyPCgfOCYeMyIaNCUeMSIbLiEZKh0WKBwWLiMdKR8aLiQfJxwYKB0ZLCEdNSgiPzEuQzUyPjAtOConPzMxOS8tGQ8NFQwJKiIfNi0qNzU4MS8wIh4fFhITHxsaKCQjJyMiMi4tJiIhJB8fHhgYIxwbLSQiLSMiKyEgIhgWJx0bJxwZMiQhLB4bLB0ZMyMeQCwmRjAqVj02WT0zYkQ5cVFEiWdbmnZomHNjn3hnmG5eroR0v5KCyp2KzqGO0qWR1qiT2KmV2KuW2q2a3K+c3K2Z3a6a3rGc37Kd3bCb3bCb3bCc3bCd3K+d1aeX06iX0qmXyqSRv5qItZB+poFxo35umnZnfVtOcVJGZko/XUU8TjcvPCghOScfMSAYMyQdMiMcLiEZKRwWKR0XMCUgJRsXLSQfKR8bKB0ZKh8bMSYiPjAtPC4rRjg1NykmQTMyPTMxMSclFgwKKiAeMSclOjAuMS8zNzU4LyssHBgZFREQIR0cLSkpKSUlMS0uJB8gIRscHRYVJx4cKB8eLSMiKR8eIhgXKR4cLCEeLiMfKx8bLh8bNiUfQS0nSzQuW0E5XEE1XkE1c1NGimZYmXRkmXJhmG5ekGZWt4t7wpWDy56L0aOP1aaS16iU2auW2KuW2q2Z37Cc3a6a37Kd37Kd37Kd3rGc3rGd266b1aiX0qeW0KWUyaCPvpeFso18on9tmXRllHBhe1hLcVFFZEY7WkA3RzEpOSceOykiNCMcMiMcMiQcMCMbKRwWKh4YLSIcKR4ZLSMeKyIdJBoVLCEdKyAcNyonPjAtPzEuQDIvPC8uRDk3QTc1HBMQJBoYMSclOC0rNCknKigtNzU4My8wJyMkFxMSEw8PKSUmKSQmLyssKiUmIBscIRoZIhoYJh4bKiAfLCIhJBoZKB0bKB4cLiQgLSIeLCAbMyMdPCkiRC4oUzwzWkA1XUE1ZEU5fVtMkWxclm9fpXxsnHRkn3Rkv5GBy56MzqCN1aaT16iU16iU2auX262Z3q+b2quX3K+a3bCb3rGc3rGd3bCd266c1aiXz6SUyZ+PwpiIs4x8p4FxlXBhimZZgF1Qbk5DaEpAYUU8TDUsPCkhPy4mMyIbMSIbNicgMSQcLB8XLB8ZLiIcLiIcLCEcMScjJRwXKR8bLiMfMCUhPjAtPjAtRTc0OiwqQjc1Qzg2NSspHhUTLyUjMiclNCknNCkmKScsMjAzODQ1LyssGxcXFhITFBASLCcrJiElMy8wJSAgIhsaHhYUHhYTJx0cKyEgKiAfJBkXJRsZKSAbLCMeKh4ZLiAaOCUgPykkRy8oUzwyXEI4XUE0cE9BhmFRkmxdnXZmpn9vkGVWtol5x5mJz6CP1KWS1aaS1qeT2aqW2quX3K2Z26yY3bCb3K+a3bCc3K+c2aya16mZz6SUxp2NwJiHtox8qH5wl3Bih2JVe1dNcVBFaUpAYUM7VjwzQCsiOykhNCMbLyAZNSYfMiMcMyYeKh0VLiEbMiUfLCAaMiciKyEcJRwXLSMeLyQgNCklQjQxOy0qRTc0OiwrRDk3Qzg2KyEfKB8cLiQiOjAtLiMgNywoMCwwKSYpOjY4MzAyKCMmFhITDwoNHRkbKycqKycqLyoqJR4dIRgWHBMRJxwbKh8eKh8fJhsaJBoYIxoWKiEdLiMeKh0XMyMdOScgQS0lTDUtVj01XD80YkI1fVhKiGJTl25gnnVnnnRlmm9fw5aGzJ6N0aKP1aaS2KmV2aqW2KqW2quX26yY3K+a266a2q2Z2a2a1qmY0KWUx52MvpWFt45+p39vmXFkiGJWfltQcVFHa0tCYUQ8Wj83QywjQS4mNiUdMCAYMiMcMyQdNiYfLB0WMSQdLiIcLCAaLyQfMCYhJRsXLSIeLiIeNiomOy4rPjAtQDIwQTMxPDAvRDo3OjAsJBoYLiUiNSspLyQiMSYjPTEuKiUpKiUpMCwwNjQ3MCsvHRkaFxMUEg4OJyQlJSIkMCssLCUkJRwaIxkYHBERKh8fKR4eKyEfIxkXJBoYKB0aLyQgKx8aLyEaNicfOyghQy0nTDQsXEA2Xj4zcU1AglxOjGNVlW1epn1tj2VUtop6y56Mz6GN1KWR16iU2aqW2KuV2aqW2quX2ayX2ayY2ayZ1amW0KaUyaCOvZSDtIp6qYBxmXJjiGJVf1xQc1JIaEpAZEY9XEI6TDUtQCwkOiggMiMbMSMbNCUeNyghMiEaMSIcLyIcLiMdLSIcNSslKSAbKiAbLiMfLyMfOi0pPjAtOConSDo4Oy0sQzg1Rj04KB8aKyEdLSMhNispLiMhNSooSz49MCsvLywvIiAjNDI1NDA0KiYnFhITFhITFhMVKCUnKSUmMCopKCAfJRwaHBIRJBoZKyEgKB4cJx0bJBoYJBoXKyAcLyMeLR8ZNCUeNiUeOyghQy8nUjkvWj4yYUE2fVlLg15PimRWoHhooXdmmW9dyp6MzZ+M06SQ16iU16iT2KqT16iT2KqU1qmU1qmV1aiV0KSTyZ+OwJeGtIt6qH9wm3RliWNVgFtPeVdNbU5EYUQ7XUA3VT00QCwjPy0kNCUdNCYeNCYfNSYfNSYfNCMcNCUgLiEbLiMdNSslMykjJBsWLSMfLSIeNSkkPjEsPS8rPC4rQzUyQDIwRjs3OjAsJh0YLSQfNy4qKyEfMSYkQTY0WUxLODQ4LSsuKigrKigrNjQ3MCwuJyMkFxMUExASIR8hJiMkMCsrKCIhJh8dIxoZGxIQKyEfKB4cKyEfKB4cIxkXJhsYLiMeLSEaLyEaNSYeNSUePiskSDMpWD40XD80a0o9fFlMf1xOmnRlo3pqkGZVvJB+yJqHz6CM1aaS1qiR16mS1aeQ16mS1aiT1aiU0KSSy5+PwpiIt41+p39wmHFjjmhaglxQfVlPc1JIZEc+XkI5XEE5RzIpQjEoOCcfNicgMyUeNCcgOSskMiMdOSkjLiEcMSUgNSolOTAqJx4YLiUgKiAbMSYiOi4pPTAqOCslRDYzPjAtRDc0ST46JxwYMigjMykkMCUiLCIfOi8tSz49VkhHLSsuMjAzLy0wJSMmMS8yMy4yLiorHxscFhMUEhASJCEiKCQlLigoKCIhIxwaIBgVIBcVKiAeJx0bKyEfKB4cIxkWKR8aMSUfLB8YNCYfMSIbNyYeRDAoUjoxWj40X0A1eFZKfFlNimVWoHdnmW9epnpox5mGzp+L06SQ1qiR1aeQ1KeQ06aQ0qWQ0aWRzKCOw5mJuY+ArYN2mnNmj2ldglxQfVhOdVRKbU5EXkI5XEI6UTgwQy8nPS0lNiggNikhOCskOy4oMCMdOCokMyYgMyYjMicjNy0oKSAbKyIdKyEcMCYiMiYjPjItOi0nPC8pQzUyQTQxQzg0OS4qKR4aNCklNCklKh8bMickRzs6VEZFVUdGIR8iNzU4MS8yLCotKCYpNjE1My4xKSMmGhYXDw4NHxwdKSYnLSgpKiUlJiEfJBwZHBQRKyEfKR8dJhwaKyEfJRsYJhwXLiIdLCAaMSMcMyQdNSUePywmSzYuVTszWj0ybExBdFJHhF9SmnNkonlplGlYv5J/yZuH0KGN06WP06WO0aWP0KSPzaGNy6CNw5iIu5CBsId5onltkGldgV1RfVlOeVZNcVJIY0Y9X0U9TjcvSTMrQzEpOSsjOSskOCslPDArMyciNSkkOy8qMiYhMickOS8rMCciLiUgMikkKiAcMiciOi4pPjErPjErRDcxQjQxQDUxSj87JxwYNSomMSYiLCEdLyQgPzMwTD89UkRDV0hHLy4xJCMlODc6Ly0wJyUoMSwwNTA0MCouIh0eFRMQFBIRJCAhLiorKycoKSMjJR0bIRkWIRcVLCIgLCIgJx0bKiEdJRsXKyEbLyQeLCAZMyUfNichNyYfSDQtTjYwXD82YUI4bU1Ce1hLjWhZontrk2hYtYl3xZiFzp+L0KGNz6KM0KSQzKKNyJ2LxZqJvJKCtIt9o3xvlW5ihWBUeFZLd1ZLclFIak1EXkM6Vz84SzcvSjcvRzYvPzIqOy4nPzItNSklOS4qPTIuNSomMygkOS8tOjEtLyYhOC8qKyIdMigkMygjQTUvPC8pQzUwRDYyRjo2RDk1Oi8sMCUhLiMfLCAcLyMfNCklRjo2UkRCTkA/XE1MNzc5JCQmMDAyMjAzLCotKiUpNTA0My0xKSQkGhcTEQ0LHxsbKCQlLSkqJyEhJx8dJBsZHhQSKB4cLCIgKR8dKiEdKSAbJhwXLyQeLSIcKx8ZNiokNScgQC8oTTgxVTszXUA2ZEY8c1JGhGBRm3Vlm3JhonZkxZiFypyIy5yIzZ+Ly6GOx52KwZeGvpODtIp7qIBzlm9jiWNXfVpPeFdMdFRKb1BGYEQ8XkU8SzUtTTozRjQsRTUuRDcwPjErPzItOSwpOzAsPjMvNColMykkQzk3MSclNi0pLCMeLSQfLyUhPDEsOy8pPjEsRDYzSTs4PzQwRjs4KyAeNSonKx4bMyUiMiYiPjIvTUA8TT88WUtJUEA+PDs+Ly4xHh0gNjQ3MS8xKCMmKSUnMi0wLyorIh4cFREQFxMSIx8fKSUlLCYmKCAgJh0cIhkXIBcULCIgLyUjJx0bLiQhJx0aKyAcLyUfLCIcLyQeNikjOyslSjcwTzcxXUI5XUE3bU1Cf1pNkWtdn3RllWlYvpB/yZuKyZqIyJqJxpyLwZeGuI5/s4l6qoF0nHVpjWhcfVtOdlZKcVJIbk9GaUxCXUE5VDw1Uj02SDUwRzUwSzo1QzUvRzo0PC8rPTEuPzQwOC0pOC4qRTs3OzItOC4rMSgkLyYhNCsmNy0oPTEtOi0pQzYySTs5QzUzRTo3NSspNConKB4aLSEdMyciOSwnSz46TD88TUA9W0xJRzg1NzU4OTc6KCYpIyEkNzU4MS0uKiYnKSUmMi4vLCgoHxsaEAwLHxsaIx8eLigoKSMjJRwcJh4bIBgVHxcULSQhMCYkJx0bLyUjKR8dLiUhLCMeLyQgNyslPC0oQzErTzs0VT42W0Q7ZUk+cU9DhWBTmG9gkmdXoHVkvpOCwZWEwpeGv5aEuI59r4V3qH9ynXVqjWhegF5UdFVKcFNIbVFGZUk+X0M6Vjw1UTs1Uj45TDs3UUI+STs2RDcxQTUwPzQwQDUxOzAsPDEtRjs5Rjs5PjUwOzItMyolNCsmMigjPzQwPTAtPzItTT89QTUzQDUzQTY0NCooKSAbLSIeMygkNSgiSTs3TT88T0E/WUtJSjs4Rjc0Mi8yOjg7MS8yIyEkKCYpMjAxMy8wKiYnKiUmMiwtKiUkGBQTEw8OGxcWIx8eLScnJB4eIxsZJBwZIhoXIxoXMCYkLyUjKiAeMCYkLSMgNCsmLyQgMicjPS8rQjItSjcxVEE5Uj42X0Y8aEtAe1tPi2dZjWZVjWVUsol3uI99uZB8tI16rYd0oXtrm3VnjWhbflxQdVZLbVBFaU1CYkc8Ykc+UzsxTDgvV0Q9Sjs0UUM+TUA7SDs2Rzs1PzQvPzQwRDk1MygkRDk1SD07Qjc1Qjk0NCsmNywoMCUhPzQwPzMuPjErTD85Rzs3RTo4RTo4NSspLCMeLSIeLyQgOConSDo3STs4UkRBUEJAUEA/Szk3RTQyLSktMzE0Ozk8MS8yGhgbMC4xMjAzLysvJR8iLCYoLikqJSEgFREQEQ0MHRkYKiYlKSUkJSAdIRkXIxsYIRgWLSMhLyUjLiQiLyUjMSYjMicjNCklMygkOConRzk0SDgzUD43VkQ8V0E5Z01DcFJHhGJWiWRUg15MoXposId1s4p4qYVxoX1qlXJikG1ffl1SdFVKbVBGZ0tAY0g+XkM6WUE3RzAoVUI7TTs0UUM9TUE7SD04Rjs3QTYyPDEtSD05NisnRjs3TkM/RDk1SD05OzAuPzQwNCklRTc0Oy4pQzYwSDs1TUA6QTUyQjg2OzEvLyYhKyIdMSYiNCYjRDYzSjs4TT88SD05VUZFTTw7QzAvTj07LSktMC4xOzk8NDI1KCYpHx0gNDI1Mi4yLCcqJCAhLysrKiYlIBwbFxMSFhIRJSEgLSkoJiAgIx4bIBgWJBwaJh0bMCYkNCooLiQiNCsnMikkNSwnMygkOS4qQjQxSj03Szw1T0A5V0U+YUlDaU1Fe1tQhmJUfVhHkWpaqX9vpn5ton9slnRjiGdYgWFUclNIbVBGZUlAYkc+XUI6W0E6TDMsSDIsU0A6Tj05Tj86RjkzRzo0Rjo1QDUxRzw4Oi8rRDk1UEVBST46S0A8Qzg0PzQyNSomPzQwOSwmRTgyQzYwT0I8Rjk0Qzg1PDIwNiwqJh0YMCUhLyQgPjAtSDk2TD06UkRBSz47T0A+STg3Qi4tVkRDOjY6KScqMC4xPDo9MC4xIiAjFxUYNDA0MCwuJyMkKCQkLiopJiIhIh4dEw8OGxcWKSUkKyUlJiAgJBwaHhYUKB8cLiQiMSclNiwqNCsnOC8qMyolOjEsOC0rQTYySz06TD85Sjw1VUQ+WkU/Z05HbE9FelhMfVhLg11OmnNkmnJjknBgiGhZeltOdVZLaUxCZklBYUY9XUM6VT00TjYvPichUTw3Szk1TT07Rjg1RTc0QjUwRjo1PjMvQjczOi8rTEE9TEE9TEE9ST46QTgzPDMuOzAsPTAqTkE7RDcxTkE7TT87QDQwQTYzMigmJhwaLyQgLyQgOiwpQzUySTs4VUVFSzw6UkRBSTo4PSwrSzk3Xk5MPzo+LiktLy0wNDI1NDI1KyksHx0gIBwgMy8yKigpIh8gKycnLCcnJiAgHRcXEQ0MJSEiKyUlJR8fJB8cJB0bIhkXKiAeNCsnOC8qOC8qNSwnPjUwOTArPDIwQTYyRzk2U0ZAUEI8TD04VkU/YExFZEpBbE5Db05CcExAi2VYjGZZhGNWfFxQaUtBZkg/ZEc/XEE5WkA5UzoyTTcuMx8YQS8oTz05QzUySDo3Qzg0PS8sRDcyPTEsST46NCklS0A8Rzw4Sj87T0RAQzo1Qzo1Ni0oPzQwRjkzRTgyTUA6UUM/SDw5PTIwPzQyJhsZLCEfLiMfNyokPjErRzk2T0FAUEJBSzw6Szw6PzEwPzAuTj88aFtZPDc7OTQ4JSAkMC4xODY5MzE0LyouIBsfKCUnLSwsKCUmIx8fKyYmLCYmJR8fGhQUFRERKSUmKSMjKCMgJR8cIBgWJh0aMCYjNi0oPDMuPDMsPDMuPjUwQTgzPTIuRjg1TUA6U0VARzo0Sjw1WEY/YkxEW0A1YUM4YkI2eFVKeVVKd1dNbk5FX0I3XUA3Vzw0WD02UzkySzMrOSUdNSQcRzgxQjUvPzMvQDcyNSwnPjMvOzArQTYxMygkRjs3Rzw4SD05ST46SD86RTw3NCsmPDIuRDkzUkU/UEM7UUQ9T0I9QjYzRjs5KiAeKyAeLSIgNCklPzIsQzYwSDo3U0VEPjAvUUJARjc1NicnRzk3WEpHcmdkQTpAPjc+MCsvKScqMDAyOjg5NTA0KyYqHRocLiwtLCosIiAjIh8hKSUmKiYlIhwcFQ8NHBgWKCQjKiQkKiQjJSAdHhcVKyIfMyknOzAtPTIuPzQwRz07PDIwSD05PjMvRTgySj03UkU/RjYwTDozVkI7Uz42TTctUTctY0U7akg/ZEg9W0A1UjgtUzovUDcvTTQtSDIqQS4kLRsUPy4qQTItOSwoQDUxNSwnNCsmOS4qOC0oNiwmOC8pQzo1RTw4Rz07TEJAQTc1PTQvOC8qQzcxUkM+UEE8UEE8VEZAST03QTcwNi0oJx0YMCMgNSckOiwpQTMwSDo3UkRBQzg0UkdDRjo2NyslPjAsTj88YVRTjYWESEFHOzY6PTg8IyEkLiwvMjAzOzk8LywvJSEjHxwdLy0uKigpHxwdIR0eKiYlKSQhIBoXEw4LIh4bKSMjKCMhKCMgJB4bIBcVMCYkNy0qPjMvQDUxQzk3SD48QTYyQjczQDMtQjUvT0E8Tz85QjApSjcwTTozRDEnQi4kRy0kVjoxUjgtSjEnRS8lRC8mRTApQiwmPiojKxoSMCIbQjQuNiglOC0pNiwqKiAeNSwnNywoNisnMykjPzYwRDs2Rj05ST89PDIwQDY0Ny4pRj04UUQ+UkU/VUhCVUhCUkU/Rjo1QDYyJRwXLiQgNSklNykmQDIvRDYzTT88TkA9Sj87Qzg0QDQvOColSzo3VkVEaFtauLGwTkhMQDs/OjU5MjAzHhwfMzE0MS80NzU6KygrJCAhJiIjMCwtKCQlIx8gHxsaKSQhJiEeHBcUFA8MJB8cKyYjKSQhKiQhKB8dIxkXNSsoOS4qPDEtQjg2SD48TUI+QTYyPzIsOCslPjAqT0A7RDQuNiUeOiojQDApNycfMh8YQislQy0lPCcgOCUeNyUeOSghOCYgLR0XIRMMOi4oMCYiMSciMigmIxsYLiYjMSclLCMeLiQgNy0pPzYxQjk0SD87QDY0PzUzNCooRDs2SkA8UkU/U0ZAWUtIU0VCSz47Qzg0KyEdKiEcMScjOi4qQTMwQDIvSDo3UkRBRTc0SDo3PDEtMyUhRTYyUUA+YE9OgnZ2wru8UUtPQTs/Pzo+NzU4JyUqJCInNTM4MS80MzAzKCQlIR0eLSkqLCgoJiIhHhoZHhoXKSUiJB8cGRQRFRANJSAdLSglKSMgLiUjJx0bJBoYNy0rPTMxQDY0Rjs3S0A8TkM/PzQwQTUwMyYgPzErTD04MyUgJhoUKR0XNSkiKhwWLBwWOSchLyAZKRsVKRwWKR0XKh0ZGAwIKiAbLyYiKCAdLyckIRkWKSEeKyMgKiIfLyUjMSclOTAsPTQvQzo1PzYxPTQvMCciQDcyTEM+UEVBVElFVElFUUZCSj87RTo2NisnJhwXMikkNy0oQDUxPTIuRzk2UEI/Rzk2Sjw5PS8sMyUiPC0pUkI+UkA/ZFVVqp+gsq2tVlBSSkRGPTg8OjU7NTI4HBofJyUqNDI2NTE1LSkrJCAhIR0eLioqLSkoIx8eHhoZHhoZKiUiJB8cGxYTGBMQKSQhLSckLCQiMCclJRsZIxkXNCooQjg2RDk1QTYyTEE9T0RAQzg0OC0oKR0XOSwmSDw3JhwXHRQPIBgTKiEcIBQQMCEdHxQNFQwHFAwGHRURFwwKHBMQLCUiIx4bKiUiIBsYIx4aJSAcKSEeJx8cLiYjNCsoOjAtPDMuOC8qNy4pMSgjQjk0SkE8TkNBVUpIVEtGUUhDRz45RTw3PTMvJRoWMygkNisnQzg0QTYyRTo2ST46TT88Rzk2QzUyNiglOSsoTD46UEA8YE9PdmhquK6wv7u+enF0UEpMRkBEOzQ7ODM5NjE1GxkcIB4hMjAzNTM2LSosIh4fIR0dJCAfKSUkIR0cHhoZHBcUKCMgJyIfIx4bHBcULSYkLSUjLCMhLyUjLiQiJBoYLyUjSD05Rjs3RTo2PzQwQjczUUdBLiQeJxsXKRwZNiwoKSIcGxMQGxMQIhgWIhcTGA8KDQYDEAsHEw4KGBIPJyAeIBwYJSEdHhkWIx4bKSQgHBcTIxsYKiIfNy8sOTEuOTAsMikkMCciLiUgRz45SUA7ST46UkdFVktJUEdCRTw3SD86MikkJRwXOjArOi0qSTs4RDYzST05SD05TUI+Rjs3QjQxNCYjPzEuUUI/TT46V0dFZldYopeatKyw0dDTqKGjV05RS0JHPTY9OzU5NzM1KCYnFhUUJyYoKyouMzAzKyYpIRwcIhwcKyUlJiAiJCAgGxYUHBcUJiEeJSAdIRwZIBoXMCgmLyclLSUjMyspMSclJhwaMCUhRjs3Sj87SD05RTo2OjItRT03LSMeIhcTJRsWJh0YIxsYGxMQHhQSKh8bGxIPFhENEg4KDgoHHBcUHRgVHxsYIRwZJSAdHhkWHRUSIxsYKCEbMSkmNy8sMSsnLykkKSAbKSAbQzo1Qjk0Rz45UEVBVktJT0RCSUA7TEM+KyIdKB8aOjArOi8rSj06RTc0TD46ST03TUI8RTo0RDkzNCkjOy4oT0A7SDk0STs2X1JOeG1tqJ6h0MrPy8rPysXIhH2AUklORj9ENDA0NjM1ODQ2MCosGBMWJCAkLSkrMy4xJiEjJB8gIRsdKCIjKSIjIx8cGxYTFhEOHxkWJyAeJR4bJBsZMCclMSknMiooMigmNy0rMCYhMSYiOi8rRjs3Qzg1PjQwQjkzPjQvLCEdHhQPHhUQHhcRHRQSHhUSKR8dHhUTDwgFEQwIFxIPGxcUIh0aJB8cGRIQHBQRIhoXIxsYKSEeLSYhLiciJiAcJh8cIhoXMyomOjEsRDs1SD86TUQ/UUdDS0E9S0E+SD46KyEdOzEsQDYxQjgzS0A7Rzs1Sj43Sj03TD87RTo1PzUvMygiOCwmSz04RjczSTo2XlBMaFtalouMyMHF0M7RzczQvry/ubO3XlVaSUNHPTk9LSsuNjE1ODA1KyQnGBQVKSUmLikrMi0vKSUmJB4gJB4eJR4fJiIfIx8cHRgVGxUSHRUTKyIgKB8dKyIfMSkmNi4sNSspNy0rNi0oNisnMicjOC0pPjIuQTYxMikiLyUfPDIuKyIdGhEMFQ4IFA4KEg0JJx0bJRsZHhYUHRcUIx4bIx4bGhUSFhEOHRgUIhwYIBoWKCEeLCQhKSEeHhYTHBQRIhoXMiklNy4pQTgzRj04TEM+TUQ/Qzo1S0I9Rj04LyQgPjMvRjs3QzgzTUI9S0A6SkA4ST82TUE7QzczQDUxNSwlOC0nSTw2RDUwRzg1W0xJZldVfXBxtKut087Rzs3Pzc3Oy8rNxsHFjIaKTUZLRkBENzM3LCcrMi0xMi4vJCAgFxMTLSkqLCgpMSwuKCIkIRscJB4eIx4dKCIhJyAfIRkYHRUTHRUTKyMgKyMgLyckMSkmOC4sOzIuPDMuOS4qNisnMygkMycjNSolOC8oNCslJx4ZKiEcKSAbJR4YEg0JFxIOJhwZHRQSHhYTHRcUFhEOFA8MGRQRHRgVHxoXIh0ZJSAcJiEdHxcUFw8MHBQRLSQiMiknNi0pQTgzRTw3SD86QTgzPjUwSkE8RTw3MCciQzgzSD04Sj86U0hCTUI8S0A6ST83TUM6Rjo0Oy4rNywoNi0mQzgyRjgzQzQvWktIYlNQa11dl4yO0cnNz8zQzs3Qzc3O0dHTwr/CwrzAYlleSUJGPjg8OjU5LiouLSorMC0sIR0dFhITKyYnKyUnMSstJR8hIRsdJR8gJB0dJx4fKCAfIxsZHhYTGxMQJyAbLygkMSkmNy4qPDMuQDcyRDk0QTYxNismNSkkMCUfKyIbLCMdLiUgKiEcIRkTHBUPFRAMFRAMIhkUHBUQFAwJGhQQHxoWHhkWHxoXIRwZIRwZHxoXGhUREg0KFQ0KIBgVLSQiMSclMyknQDYzQjk0Qzo1PTQvQjk0TkVAPDMuNSwnST87ST44T0Q+TkM9TkM9TUI8TUI8TUI8SD01PDArOi4qOC0pQTcwRDgyPzArU0M/X1BNY1VTfnNzw7y+0czRz83Szc3Qzc3O0dHTzs3QxsDEoJecTURJR0BEOjU5NjI2KykqKykoLisqHhoZFxISIBobLCYoLykrJB8hIRsdKB8hJh0eJR0cJh4cJBwaHhYTGxUQIx0YNCwpOjEsPzYxQTgySD03Sj85RTo0PjIsMychLCIbJx4YHxYRHBQOGRIMGBELEgwIEgoHIRoUIxwWDwcEDQcDDgkFEg0KEw4LEg0KDwoHDQgFDgkGGBMQJR0aKiIfMCYkOS8tOjAuOTAsPTQvOC8qQjk0QTgzMikkOjEsSkA7TkM/UUZBUUZAUUZATEE7TUM8TkI8Sj44PjIsPjItOzAsQDUxRDkzPC8pSjs2YFBNYVJRc2ZlqZ+g0s3RzszQzczRzs7Rzs7P0NDS0tLUw7/DysPIbGNoSEFFRD5CODU4MjAyKigoKicmLCcnHhkYGBISIBobKiUmLioqJiAhIBkaJRwdKSAgJx8dKCAdKSEeIxsYHhcTIhoXLSQfPzYxRTw1Rzw2S0A6TEE7TEA6RTkzNislKiAbJBsWHRUPGRIMFQ4IFAwJFg4LJh8ZJh8aGBANEAkGCgUCCwYDDgkGDwoHEQwJGBMQHBcUIRoYKSEeLyckMyknNiwqOC8sNy4qOTArQTgzNSwnNSwnPzYxSkA7S0A8U0hEVUpGUkdCUkdBTkM9TkM8Sj43QzYxPzItPTEsRjs3RTo1Oi8pRDcxW0xIWktKa19foZeX0cnM0c3Rz83Rzs3Szs7Rzs7P0M/S0NDS0tHUw7/CrqisTURJQDo+Pjo+MTAyMS8wKicoKiUlKyUkJSAeFRAOHBgXJyMiLikoJyEhIRoaJB0cJx8dJx8cKCAeKyMgKiIfJBwZJRwYKyIdPzYwTkM9TEE7S0A6Sz85Sz44Rzs1PzUwOC8qLyciKSIcJR4YIRgVIhkXKiMeIBgVHBQRGxQREg0KFRANGRQRHBcUIBkYJR4dJiAdLCQiLCQiMCglNy0rMigmMykmNi0oOjEsLyYhNCsmQjk0Rj04T0RAVktHVUpGVElGUUZCUEU/UEU/Sj44RDcxQTQvPzEuSDw5PTItOS4oQTUvVUhCWUpIZVhYloyQ1s/S0s3Rz83Pz83Rz87Sz8/Rz8/Q1M/T0dDS0dHTycjLycTIenF2Pzk9PTg8NjU3Li0vMS4wKiUlKSQiKCMgJiEeFREPFxMRJCAfLikpLykpJB0cJBwaJh4cKiEfKiEgLSQiLyckMSclLyYhLyYhOS4pS0A6UkdCVEdDUEM9Sz44RTk0PjQwNi4pNS0nMCgiLSMhJx0bJx8cFg4LGBEOGhQRHxoXIh0aJB8cJR8cJx8eKyIjKiEhLCQiLyclLSUiKyIgLyYkMiklLSUgKiEcNCsmPjUwRj04UEdCVElFVElFVUpGUEVDU0hETUI8Rjo0RDgyRzo1PzEuSTs5PjIvPTIsPzQuU0ZAVUhCXE1LfXByz8fN087U0c3S0M3Pz83Rz87Rz8/Qz8/P0s7R0c/R0dDT09HUxL/DvLa6aWFnPTU7NzI3NTI1LysuMi4vKCMjKCMiJyIgIRwZFRANGBMRHxoaKiUkLiooKCMhIx0bJx4cKyIgLSQiLyckMSclNConNi0oNywoOS4pQTYyRTo2TUA8TUE7Sj45Rjw3PzUxNSwoLCMfHRQRIRgUJh4bFw8MFRANGhUSHRgVHxkXIBsZIRsYIRoZIhsbJBwdKCEfKCEfKiIgKiIfJBsYIRgVJRwYMCcjPjQvSD45UUdDT0VAUkdDUUdCTkRAVUpHTEE9QzgzSDw3Sj44QDQuRzs2PjItPS8qRDcyUEI+VUdEWEpJZllawLe6087Sz87Sz87Rz87Q0M/R0M/S0NDRz9DR0c/Q0M7Q0c/S0tDT1dDUwrzBu7O6XlVcOjI4NzE1NC8yMCwtLSkpJyMiKCIiJyAeJh4cFxIPFxERHBgXHxsaLSgoLCclJR4bKCAdKyMgMCclNCooOS8sPjQvQzg0RTo2Qzg0PzUxNiwnNCkjOC0oMigkJBoWGxIOFw8MHhYTJyAaKiEfGREOEg0KEQwJGBMQIBoZIhwbIRwZIRsaIRsbIhwcIBsYHRgVHBQSHBQRIRcVJhwaMiclPDIvSD45TEI9T0RAUEVBTUI+UEZCUUhDS0A8RTo2SD05Sj87QjcyRDkzPDEqPDEoRDYvVkdDU0RBVUdHWk1PqJ2h083Rz83Qz8/R0NDSz8/R0NDSz8/Rz8/Rz8/R':'vbzBvbzBvbzBvr3CvbzBvbzBvr3CvLvAv73CvbvAvbzBu7q/u7q/vbzAvb2/v77BvbvAv73CvrzBvre81cXKw6mttZaVroyKqIeBn351mXdtl3JplXBnkm1kkm5ilW9kl3FmlW9klW1hk21gkWtejmdbjWRXiV9QhltLg1dHg1ZEglRBgFE/fk89fk87fk87fk46e0s1fks2hVI8kl5GqXNat4Fnx5F11J6C26aH4ayN5rGS6rSV67SW7rea9L2g9sGi98Kj+MKl+MKn+sSq+8as/NC/3snCwLm7wLvBvrvAuby9ur28u7q9u7u9u7u9u7u9vLy/u7q/u7q/u7q/u7u+u7u9u7u9vLy+vLy+vLy+urq8vbvAvbu+vbzBvbzBvbzBvLvAvLvAvbzBvLvAvbvAvbzBvbzBvr3CvLvAvbzBvLvAvbzBvrzBvr3Au7e608THwqiqtpaVro2IqIWAn310m3lvl3Jpk25llW9klnBlmHBklm5il29jlW1hk2tfj2dbi2JWjWNWkWZZkmdYlWhYl2lZmmxZmWpWnW5anG1ZnGxYnW1Xnm5YnWpVmWZRkmBJj1tDnWdPr3lfwYlvzpZ71p+C3aeJ5K6P6LKR7reY8Lmb9L2f98Gj9b+i+MKn+car+Miu+NG+3MnBvbm4vbvAu7zAub2+u7u9u7u9vLy+vb2/u7y+u7y/vLzAvLvAvLvAvLu/vLy+vLy/vLvAvLvAvLvAu7q/vry/vbu+vbzBvbzBvbzBvLvAvbzBvLvAvbzBvrzBvr3CvLvAvbzBvLvAvbzBvbzBvbzBv73Cvby/vbm81cbKwaiqtJSTrYyHp4R/n310nHdvmXNqlnBml3FmmXFmmHBkmXFlmXBjl21gkmpdk2tfnHJmnnNnnXFkmGxdm21dnnFfo3Rhp3liqXpkq3xlrn1nsH9psoFrtIJst4Rus4Fqrntkom5Wn2lRrXVcvYVrx4910pt/3aaH5K6O6LGT7baY8ruc9r+g98Kj+MOl+8Wq+ceu+c+/38fCv7i4vLvAu7u/urzAvbvAvLu9u7u9u7y+u7y+u7y/vLzAvLq/vLq/vby/vLy+vLy/vLvAvLvAvLvAu7q/vLy+vLy+vb3CvL3Bu7zAvbzBvbzBvLvAvbzBvr3CvLy+vb2/vLy+vb2/vr3Bvr3CvrzBvrzBvr3Cvbm91sfLwaertJOTrYyGpoR8on11nXZvmXFqmHBnmnJnmnJlmnNlmnJmlm9kmHFnnnhuo350n3hunHNom3BinnFho3Viq31osoJst4VwvYp1wo96xZF7yJJ9ypV/zJiBzJiAzZiAypR8xY93uoRqrHZcqnRbtH9mw4920pyC3KWI4quN67OV8LeZ9Lye9r+i+MGm+sap98as+tLA38fBv7i4urm+vLu+vLy+u7u9vLy+u7u9vLy+vLy+vLu/vbzBvLvAu7q/vbzBvbvAvbvAvbvAvbvAvbvAvbvAvb2/vb2/vL3BvL3BvLvAvbzBvbzBvLvAvbzBvr3Cvb2/vb2/vb2/vb3Avr3CvbzBvrzBvrzBvrzBvre91MXKwaeqtJSSrouFp4J6oXxznXZvmXNqmHJnmnRpm3VqmnRpmnRqpoB3rId+qIN6oXtxm3Rqm3JmoHZmqHxrsIJvtohyvYx2xpR+yZeAzpqE05yH16CL2KKK2qaO26eP3KaO26WN16GH052DyJJ4vYdvsXxksX1lwo510Z2C26SI5a6Q7LSV77eZ87yf98Ck9sKl98as+tLA38fBv7e3u7q+vLq9vLu9uru9vLy+u7u9vLy+vLy+u7u+vLvAvLvAvbzBvbvAvLq/vbvAvrzBvbvAvLq/vbvAvbzBvLy+vL3BvbzBvLvAvLvAvbzBvbzBvbzBvbzBvLvAvLvAvLvAvLvAvLvAu7q/vbzBvbvAvLq/v7i908LHwaWos5KProuEp4J5o351nnhvmnRpm3Vqm3Vsm3VtoHtzr4qCr4qCqYR8on10m3Zrm3Ron3ZoqX5ts4VzvI16wpR+x5aAz52G0Z+I1qKM26WN4qyU5K6W46+X46+X5bKX47CV4K2S3aqP1qOI0JyEypV9u4VttYBowY1z0p6C3aaJ5a6Q67SW8rue97+k98Gl98aq+9K/4MjBwLi5vLq+vrq9vbu+vL2/u7u9u7u9vLy+vLy+vLu/u7q/vLq/vbvAvLu+u7u9vLy+vLy+vLy+vLy+vLy+vLvAvLvAvbzBvbzBvLvAvLvAvbzBvbzBvLvAvLvAvbzBvLvAvLvAvbzBvLvAu7q/vLq/vLq/vbm/wbi/0sDFwaSms5CNromBp4J4pIB0nnhvnXdrnXdsnnlxrIeBsIyHrYqEpoR7oH51nHhum3Vpn3hqqX5usYVzvI56w5R/ypuE0J+H06GI2KaN3qqS462V5rCY67Wb7Lme7Lme67id6rea57SX5bKV4K2S26iN2aSLz5mBwo11toNqwY500ZyC4KmO56+U7rab87ug98Gl9sWp+tG/4MjBwLi4vLq+v7q+vrq+uru9vLy+vLy+vLy+vLy+vLu+vLq/vbvAvbvAvby/u7u9vLy+vb2/vb2/vLy+vLy+vr3CvbzBvr3CvbzBvLvAvLvAvLvAvLvAvbzBvrzBvbzBvr3CvbzBvLvAvbzBvbzBvbvAvbvAvLi9xb3B0L3Av6CitZGNrYiAqoR6pH92oXx0pH93so2Fs4+JrouHqYaBo4B6nHlwm3dunHZqoXprqYBvsod0u455w5V+ypuE0qKL16eN3KqP4a6T5bKX7bed8buh9MGm9cKn9MKn9MKk8r+i8L2g6rea6LWY5rOX4q2S3KaL1aCGzJmAwY11vYhw0JqC3qiO6LCW77eb876f9sSp+M+84MfAwLm3u7q9v7q+vrq+vLy+u7u9vLy+vLy+vLy+vLu/vLq/vLq/vbvAvby/vb2/vb2/vb2/vb2/vLy+vLy+vbzBvLvAvr3CvbzBvLvAvbzBvLvAvbzBvrzBvbvAvr3Cvr3Cvr3CvbzBvbzBvb3BvbzAvbu/vbm9yL/Dzrm9v6ChtJCLroiBq4V8pYB3rYmEuJKNso6JrYqEqYaAon94nXpynHdtn3hvoHlup35vrYNytYl1wJN8x5mBzp+H1aWO2qmQ4K2S5bKX67id8buh9L6k98Sp98Sp9cOo9MOm8sCk8r+i7rue67ia6LWX5rGU4qyQ26aK1qGH0JuCxpB4wYtz1J6F46yR7bWZ8bue9MCk+dC75MzEv7i2u7q9vrm9vbq9vLy/vLu/u7u+u7u+vLy/vLu/vLu+vLu+vby/vr3Avb2/vb2/vLy+vLy+vLy+vLy+vr3Cvr3Cvr3CvbzBvbzBvLvAvLvAvbzBvrzBvbvAvbzBvbzBvr3CvbzBvLzAvb2/vby/vry/vbm8y8LFyra5vZ2etI+KsImCq4Z9tpKLt5SRs42LrImGqIWAo4F5nXlwm3ZsnXZroXhto3ptqH9vr4VytYp0vpB5xpd/zp+G1aWN2qqP4q+U57SZ7Lme8buh872j9cKn9cKn9MKn88Gm8b+k8L6h7rue67iZ6baX57OU5a+R4auP26WL16GI0ZqDyZN8w41126WL6bGX7Laa9MCj9s255czEv7e2u7q9vbi8vrq+vLzAvLvAu7q/u7q/u7q/u7u+vLy+vLy+vLy+vb2/vb2/vLy+vLy+vLy+vLy+vLy+vb3AvbzAvLy/vbzAvbzAvLy/vLy/vby/vby/vbzAvbvAvbzBvrzBvby/vb2/vLy+vby/vbu+vrm8zsPGyrO1vp6esY6KroqFuZaRvpyXspCMromGqoeDpoJ8n3tynHdtm3RpoHhspHpupnxtqYFvr4VztYp2uo53wZR7yZqB0aKI2KaM4KyR6LGW67SZ7LWa8Lqf872j8r2j8b6j7ryh7bug7ryf7rue7bib6raX6bSV5rGS46yO36iM26SK16GI05yGypR9yZN84KuS67ac7b2g9su3587Fvre2uri7vLm8vLu9vLvAu7q/u7u+vLy/vbzBvLu/vLy/vb2/vLy+vb2/vLy+vLy+vLy+vLy+u7u+u7u+vLy+vbu+vLy+vLy+vLy+vby+vLu+vb2/vLy+vb2/vLvAvbvAvbu/vbu+vLy+vLy+vLu+v7vAwLi90cTGy7K0u5uZtZKQvJmXv52btpSRrYuHrImDpYJ8n3pynHdum3VqnXVpoHhspXtupn5uqoJwroRysoZztIlztopzvpB4xpV9zZqC1aCH26SK36eN5qyT6LCW57GX6rSa6rSa6baa67md67ic7Lec7Laa7LaY6bOU6LKT5a6Q4KmL3qaK2qOJ16GI0pyFzJWAzJeB4a6W6ruf9sm16s/Hvra3u7m9vLu8ury8vLvAvLu/vLy+vLy+vLy/vbzAvb2/vb2/vb2/vb2/vLy+vLy+vb2/u7u9vLu/vLvAvLy/vbu/vLy/u7u+u7u+vbu/vbu/vLu/vLy/vbzAvLy/vby/vbu/vru+vby+vLy+vLu+vbzAv7i908XJybCyu5qZwZ6cwJ2btpSRsZCLq4iDpoN9oX11nHdum3VrnHZqoHhro3tuqH5wp35uqYFvroJxr4Jxr4NwsIRwtYZxuYdyvot1xJF6y5R+zpZ/1ZuE156G26OK3qaN4qqR5bCT5rGV6bWY7beb7baa7reZ6rOV6LCS5q+Q4quN3qeK26SJ2KKJ2KGK1J6HzpmCz5uD4a6W9cWy7dHIv7W2vbm9vLq8vLu8vbvAvLy+vLy+vLy+vb2/vLy+vLy+vb2/vLy+vLy+vLy+vLy+vLy+vLy+vb2/vb3Au7q/vbvAvLvAvbzBvrzBvbvAvbvAvbvAvbzBvLvAu7y+u7u9vru+v7q+vry/vby/vLy+u7u9vLa61MPHw6qswaCgvZmYso+NsI+KrouFqYR9o352nXhwmnRrnXdroXltpX5vqH5uqX9vqoJwq4Rxq4Fwqn9vqX5up3tqqHlnqXZlqnZjrXlmsXpmtXtnv4Jtw4Zxx4tz0ZR62p2D36eJ5q+R6bSV7LeY7biZ7baY7LWX6LCT5KyO4KuL3qiL26WJ3KaL2qSL2qSM16GJ16GJ0ZuG5rak8NDFwra1u7q8u7u7vLq7vbvAvLy+u7u9u7u9vLy+vLy+vLy+vLy+vLy+vLy+vb2/vb2/vLy+vLy+vLy+vLy+vLvAvbvAu7q/u7q/vLq/vLq/vbvAvrzBvbzBvbzBu7y+vLy+vbu+v7q+vbu+vr2/vLy+vby+wLa61sPFwqaovJqatZKQsY6MrIuGqoeBpoB4oHtym3VrnHZroHptpX5vqYJxr4V1sYd3rod1rIZ0qYFwpnxsoXZmnnFin25fo2teo2laqGxap2hWsG1cs25cuXRfvnxlyoZv1pF64KGG5quP6rKV7rma77yd7ruc67eY6LKT5K6P4KuL3qiL3aeL3KaL3KaM26WM3KaO3KaO2aOO06OP68i7w7OvvLy6uru7vLq7u7q/vLy+vLy+vLy+vLy+vLy+vLy+u7u9vb2/vb2/vb2/vb2/vLy+vLy+vLy+vLy+u7q/vbvAu7q/vrzBvrzBvbvAvbvAvbvAvbvAvLvAvL2/vr7Avr3AvrzAvby/vb2+vry9wLu7w7a30bq8v6GhtpSSs5CNsI2JqoeDp4J8o3x1nXdunHZrnnhro3xtqIFxsIZ2tIt5tYx6s4x6rYd1p31toXNlm2xgm2ldn2Zapmdcq2lbt3JhvXVmw3hoyXtsz4Jw0IZx2Yx424974JiC6KWN7rGW8Lmb8Luc7rqb6baX5bGS4q2O4KuM4KuN4KqO3qiN4KmP36eP36eQ3qaP3aiS2KiS1a6eyLKsv7u5u7q6vLq7u7u/vLy+vb2/vb2/vLvAvLvAvLy/vLy+vb2/vb2/vb2/vb2/vb2/u7u9u7u9vLy+vLy+vbu+u7u9vbu+vbu+vbu+vry/vry/vry/vb2/vbzBvr3CvbzBvbzBvLy/u7q8vrq6wbi4ybi5xqusvZ2cupWTsIyIrImFp4SApH95oXpzn3lvnXdsoHhspX5vrIV0tIt5tYx6tYx4sIl1qIBuoHRlmmpdmGRZnGNZqGdetm1kwHNoynlt0H9z14F22oR34Yx/5JGC5JGD5JGD45OC5ZqH7KiR8bWZ8Lmb77mb6rWW5K+Q4q6P4KyN36mM36mO4KqQ46yS46uT4qqT4amS36mT3KqS266cza+nwLi2vbq7v7u8u7vAu7u9vLvAvbzBvbzBvbzBvr3CvbzBvr3Bvb2/vLy+vb2/vb2/vb2/vLy9vLy8vLy+vbu+vbu+vbu+vbu+vry/vry/v73Avry/vry/vrzBvbvAvr3Cvb3Cu7y/vby9v7q5xLi4y7a3wqWlvZuZuZORroqHqYaCpIF9o353n3lxnHZsnXdqo3xvqIFws4t4t458t415s4l2rIJwn3NjlWVXlGFVnGJapWZetW1mwnJryXRr2H924IV83IB34oZ965CH952U7paM7pWM7JSI6JaG5pyH7KuS7LKW67OW57CS46yO4KuM3quN4ayQ4qyR462T5K2U5KyV5KyV5KyV46yV36uT4K+b2bWrw7WywLm5v7m7u7u/u7q/vLvAvLvAvLvAvLvAvbzBvLvAvLvAvLy/vb2/vb2/vb2/vb2/vLy9vLy8u7q/vLvAvLy+vb2/v73Avry/vry/vry/vb2/vb2/vb7Avb2/vb3BvL3BvL3Avby9w7m5zrq7yq6ww6KjvJmZs5CPrImGpYR+on95onx1oXlxnXVroHlsp35uroRxtIl0tYl1uIt4sIFxmGhbg1FHg01FkldRnVtWp11ZsmFdtl9du2FavV5WwWJaxWNdyWVf13Rq5oN67o6F6YqB5op84Yp74ZKB5J2K6aiR56qR3KKG2aKD3KiJ3quO5LCU5rCW5rCW5a6V56+W5a2U5a2W5KyX5K2W4rCX5LWl1rawwri2vbq7vLy8vry/vLy+vLy+vLy+vb2/vb2/vb2/vb2/vLy+vLy+vb2/vLy+vLy+vLy+vLy+vbzBvbzBvLy+vr7Avry/v73Avry/vbu+vb2/vb2/vLy+vLy+vbzAvbzBvby/wby9x7m60bm7yq2uxKSlupeYr4uKqoeEpIF7oX52oHpyoHhwn3dto3lrqX9ur4RxtIp0sINuoXRhdEY2UyQXVCMaXioiZCsjbCwlciokdycieSQggCYhgiUeiCgiiygjlzAqnTYuoDounjkunDctnDcrmzwwnEQ2nVA+nFdClFU8k1k9yJFy2qaH4K2Q5bCV57GX6LKY57CW6LCX56+W6bGZ566Z5bCY5rCa57al4byzzLi0vrm5vbu+vbu+vbu+vLy+vLy+vLy+vb2/vb2/vLy+vLy+vLy+vLy+vLy+vb2/vb2/vLy+vLvAvr3Cvb2/vr7Avry/v73Avry/vbu+vLy+vLy+wL7Bvry/vrzAvbu/wLq9wre61sPE0ra5zK+vvaCgtZSUrYuJp4R/o4B6on11oHlwondvoXpsp31uqoFvr4Zys4lzrIJspXhlnW9fmGpalWdanGtfnGddlltSk1JJlk5Gm01GnkxGoUxGqFFItFpRwmRavl5SvV1Px2dZxWlayXBiznlq2ox76aKO25uFy491xYxw05t+4KqN47CT6LOY67Wb67Sb67Oa6rKZ67Oa6rCY7bCb6bSc6bKe6bWh6byt5MO7wre2vru/vLq9vLq9vbu+vLy+vb2/vb2/vLy+vb2/vb2/vb2/vb2/vb2/vLy+vLy+u7u9vr3CvrzBvr7Avb2/vry/vry/vry/vry/vb2/vb2/vb2/vL2/vb2/vbu+wLq9yLu+2sXH07i7ya2tu56es5OSq4iGpYB7on13oXtzo3pypXpwpnttqn9vr4V0sodzs4lztIp1sYRxroBwqX5uqYBxq4Byr4J1tIN3uYJ2t3xvu3ttvHpsyIV225aE7qeU5p2K3pSC4ZeF45uK8q6a+L6m+cKo9sCm7bie57KY5K+U5a6T6K+U6rOY67aa7Lab7bec7bab7bWb7bWb7bSa7LOZ7LKZ6rOd6bah7Lij7buo7se6zby3vru+vbu+vLq9vry/vbu+vLu+vLy+vLy+vb2/vb2/vLy+vLy+vLy+vLy+vLy+vLy+vrzBv73Cvr7Avb2/vbu+vry/vbu+vry/vr7Avb2/vb2/vb7Au7y+v77Awru+0MLG2MLH0La6xaqsuZybro2NqoWEpoB8pH52pHx0pHlwpXluqHxvroNzsIV0tIl2t4x3uIx5uYx6t4l5soh3r4d4sIl7sId6tYp8u41+wY9/zJWF2aGP7bag9L6k6bCV6K2T972m/sWx/sm0+sew+Mqv9sis88Sp8sOo7ryh7bqf7Lid77me8Lqf77mf8Lqf8Lqe8Lmd77ec7rab7rab77ab67OY7LSd6Leh7Lij772p8Mi43cO9wLq5u7m7vLq8vbu+vbu+vry/vLy+vb3AvLy/u7u+vLy+vLy+u7u9vLy+vLy+vLy+v73Cv73Cvr7Avr7Av73Avry/vry/vry/vr7Avb2/vb2/vb2/vLy+vr3Awbm91sfL2cPJz7W8waWqt5iZr4yNqoODpX14pHx1pHxzpXtvqX1xrYFxsYR1tYl4uY16vI98vI99vI5+u41+uYx9tYp8tIt+tIt/s4p+t41+u419x5aE1qWR6beh7Lqf3KmK2aSH77ui/cy2+su09Meu98eu+civ9sWs9MOq88Gn9MKo8L6k8r+l876k9L6k9L6j8ryg87ug8rqf8Lid8Lec77ab7bWa7rSd7Lah7rqk772p8sa47M7GwbWyvbq6vLq7vLq9vLq9vbu+vby/vr3Au7q/vLu/vLy+vLy+vLy+vLy+vLy+vLy+v73CvrzBvr7Avr7AwL7Bvry/vry/vry/vb2/vr7Av7u/vbu+vby/vbq9xLq/28jQ2MDJy7G7v6OptZaYq4iJqoOCpn15pX11pXtzpnxwrYF0soN1uYp8uYt7v5GAv5GAwZODvY9/vY+AvI2Auot/tIh9sod9rIN4rYJ2soV1uot4yJeG26eV462X16GE2KGE8ruj+sWv+Mau88Op9cSt98au98at+Miu9sas98Ws9cOq88Gp9cGn9b+l9sCl9L2i87ug8rqf8rme8bid7rWa8Lec8LWd8LSf7rmk776s9ca69NPLx7Wwvbm5vLq7vbu+vLq9vLq9vbu+vbu/u7q/vbzAu7u9vLy+vLy+u7u9vLy+vLy+vr3Avb3Avb6/vb7Avb7BvL3BvbzAvr3Bvr3Bv73BwbrAwbvAwLq/v7i8y73D3MjQ07/HyLC5v6GntJOTqYeFp4B9pXx3pnx1p3tyq39ysYN1tod4u4x8wZKAw5WCxZeDwpWCwJKCvY+AuYt9tYZ6soV6qoF2pnxxpHhso3VoqXpqtIR0xJCA1J6Jy5R71Z2D77ee9sCn+MOp98Sn9MWs9siw+Muz+Mqz+Mix+cev+ceu+Mas9sOp9sGn9sGm98Cl9b2i87ug8rme8bid8Lec8rif8bef8rah77ij8L6q9MS299PI1762vrm2vrq4vrm7wLq+vbq+vLq9vLu8vLzAu7rAvLu+u7q9uru9u7u+u7u+vLy/vLy+vb2/v729wLy/wLvBv7zBvb2/vb2+wLu9xL2+w76+xb6/w7y8wbm40sXH1sbLzr/EyLC3vJyhsZCPp4WApX95pn12pnt0qXxzsIJ1tIZ3u4x8wJF/w5SAx5mCyJqDxZeCwZODvI1/uIl7rH9yo3hrmXBkl2xgl2ldlWZal2lbnW5fp3Vls35stX1oxo1246uT7LWc77id9L2h98Sq98ev+cu0+cy2+Mmz+six+8mw9sSp98Wp98Wq+MOp98Cm97+k976j9Lug87qf8rme8rig8rig8rqi8rqj876p88Sy99DD5sa+xbi1xru6xbm4w7i6wLm8vru/u7u/vry+vbi8vbm/u7q9u7u8u7u9u7u+vLu/vbu+vry/vrq+vr3Avb2/vry9xbq5vqWkqYB/n2xpmmJemFxXklpWnnZ04MXJ1L7JzLnDvqittpiZroyJqIN9p4B4qH51q391sYJ3tYV3u4x8wpODxZaEypuHzZ+IzJyGyZmFxJODvIt8soJzn3Bij2JVjGBUjF1ThlVKiVdLi1pMillLjVlKkFpIoWZStnlk05aB2ZuF1JZ+z5B38LSa+sOq+smw+sy0+cuz+8my+sew+8eu+car98Sp+MOp+cKp+cCm976j972i9rqg9rqg87qf8rqh87ui8bmg876n9MOw982++9LGwIFrvnxezopq15R01Zl/0qmdybe1vbu8vLy+vbu+vLy+vby8vbq9vbq9vbu+vbu+vbu+vbvAu72/u7y9xLu8wqapr4ODq3dypG1in2dbpmhemF5VuZKN18HEz7zHyLS9u6Oms5OSq4eEqYJ8qX93rIB2sIF2tYV5u4p7v45+xJWDyJeGzZ2J0KCKz5+JzpuIyJWEv4t9s4Fznm5gjV5RiltPillPjFlPeUc6bj0vcD8wgk09k1tJrG5atnZgvXxmsXBZn11Fs3FXxoVq8red/cmu+cux+Mmy+cew+8iw+sau+cWs+8as/Mas+sOq+8Kp+L+l+L2j9bmf+Lyi9byh8rme87ui87ui9Lym9cOu9sm6/dLF3Z6G5qKA762H9bOR9raZ8LOe37Clzba4v7i9vby+vLy/urq+vLq9v7q+vru+vbu+vbu+vrrAvrq9xry9xK2vt5KUtYWFrnxzqHdon21en2dcmmdgzq6qzr3ByrrExK+3uZ6fso+NqoSAqYB5q4B2sIJ2s4N2uIZ5vo18x5WCyZiGzZ2Jzp6K1KGM06CL0Z6Ly5iHxI9/uYV1o3FjkmJVjV1SoG9lnGdehFBEajcpd0Q0mmNQqG9buntjwX9oxoRsnFg/iEUqv3pg356E56yS+8as+sqw+cqw+8my+8iw+sau/Miw+8at/Mas/MWr+sGp+sCn+L6j+76k97qh9Lue87qf87qf9Lqi87uk9cGs+Mm4/dDB77Kg9LOX+76f/MOn/cSr/L6l/sKr6byrzLavwru8vLu+ubq/u7vAvrm+vLi5vbu+vry/vLu+xLq7waqprIqJu5OTtoiFsHxzrXVponNlnW5lont20Li4zb3Cyri/wKuvuZubsYuJqoJ9qn93rH90soJ1uol7vop8xJF/yZaCzpuI0p+K06CL1aKN1qKN1aGM0JuJyZSCv4p7qndpm2tekmNYqnpwq3lupG9joWxdpW9ernZiuX1ox4du0I501pR63ZuB3Jl+56SI7q+U8LWa9sCm+seu+siv/sqy+sau/Miw/cmx/Miw/civ+8Wr+sOq+sGn/cKo+76l+ryj+Lyg97uf9Lqg9byh87qi9L+p9se1+82+9cKw77Wb/sKk/8So/8et/8Os+7+m+cOp5r+uyrSvxLm5vLq/u7q/vLm+v7q+vbu+vbq9xry9vKKipXt6qHd1tYWCs4eCrH51pXJmoW9lnG5otZKSz7m9zrnByrK4v6eptZaYsIiIrIJ8q4B3sIJ1t4Z4vo1+wY5+ypaDzZmEz5uG1KCL16OO2KSO16OO2KSP05+KzpmHxY9/tX9yo3Jmmm1jrIB2sYF2sn1ysHpst35uv4Vyyo141ZV84qCG56WL66uQ7q6S8bCU9Lme8Lid9sCm+8it/Mev/cev/smx+8iw/Mmw+8ev/Miw/Meu/cas/MSq/MKn+76k/L6k+r2h+Luf97uh9Lug9byj876n9sWx+cy7+sm57rOa/8Gf/8Kh/8Wk/sKi/r+e+7uf972o57ytzbSuwLe5vbzBvLq+vbu+v7u+yL/Bv6CjoHZ2n29qpnVssoN9rIB6p3hwpXJooG9ko3pzxqmqzbm+zbe+ya+zvKGjs5OVroaGqYB5rIB2s4R3vIt8wY5+x5KCy5eD0ZuG05yH16CL2aKN2qWP2qWP2KOP1aGM0Z2IypODu4R3qHlsmm9kpHlwsYJ4s4B1uoN2v4V3zZOB2ZyI7K2V76+Y9bef9Lac9bic+ruf9Lug8Lmd+MKo+8Wr/siw/siw/Mev/Miw/Miw/cmy/cmx+8ev/ciu/8et/sWq/8Kp/L6k/b2i+byg97uh+Lyi9Lqh9b+n9sWx+c27+dC787yf+76d/MOn/MSo/8Kh/riW/LSa9rCZ9rih4busx7e0vbq9vLu/urq80r3CvpqWoWljn2ZfmGJboWxksHtzqXZupHNqonJqm3NovpuXy66xz7m/ybW6xKyxu56hspCMrIV9rYJ5soN4uYd5wY1+xpF/zZaC0ZiF1p2K2KCJ2qKL3aON4KaQ3aWO3aSQ2KGO056MzZmHvox9sIBxpHZpn3Rrpnp0soJ8uIV9xY2C3aOS562Z77ul+8q4/9G/+sCq/L2j+Luh9ruh87ug+sSq/cmx/cmz/Miy/smz/8m0/sm0/sq1/cq0/cu0+8ix/civ/cas/sWr/cSp/sGl/cCk+r2h+7uf+byg9b2l9saw+c27+9C/9MGr7q6S/8Gh/8qp/86u/sGj/72g/KqO+KeM9bed4b2txrW1vbu/ubq+qIGBmWhjoGdgn2Zdm2JZmF9Vm2BWi1JIe0U6ckA0qIJ6vpuayq6zzrjAxrK5v6att5icsYyKrYR9sIJ4tYZ4vYt9xpKAy5SDz5eE1p2J2J+L2qOM3aaO3qaP4aiR4KiR3qWR26SQ15+Oz5qJw5CAtYR2qXpuoHRroXZwqnx2toN7x4+F2p+R5KqW9b2n+8ex/Max+76m/r6j+Lui9byh+cGm/Mas/cmx/Mmw+8iy+8iy/Miy/cmz/Mm0/Mq0/Mqz/cqz/sqy/8mw/cWs/cSp/sOo/cKn/L+j+76i+b2h+L6m98Ov+Mq5+NDA9MWu6qmM45d36Zt6+KqL86OH9qeK/bWW+q6P7qOH+Lek5Lqyw7azubq5mWJenmReqW9mlltRhko/g0U7hEY7hUo/gUtAmWler4qEvp+fzLG4y7a/xbC4vaOqtZSYr4mHr4R8soR4uYl7wY9/yZKBzpeD0pmG2J+K26KN2qSM3qiQ4KiR4amS36eQ4KeT3KSR16CN0ZqKxZKCuIZ4rH1xonduoHVvqHp0s4F5w46F2J2P5aiV972m/cWv+sKr+7+k/b6j+r6k+L+k/MSp/cet+8iw/Mux/Mu0/Mu0/cu0/cu1/cu1/cu1+8qz/sy1/suz/ciw/ceu/cat/sWq/MOo+8Gl/L+j+r2h+b+l+sSv+sq3+s68+Mix5aiN/raa+KqO9KGE75d58JZ275x7/LCR+6yO8aGG+72q07Oswri2nFtSp2xinWFWiEo+hUY7h0Y8iktBi1JKiVlRr4Z/lnRwvqGjzbW7yra+wq6zu6CktJOUr4iCsYR5tod5vYx+xZGAzJaD0ZqF1Z2I2KCJ3KSN3KeN36mQ4amS46uU4amS3aSQ3aWR2aKO0pyJxpKBuoh4rn9ypXpxoHVupXhxsYB4wIuC2Z6R6ayZ+b+n/8av+8Gp/L6j/L6i+sCk+sGm/MSp/ciu/Mqx/M2z/My0+8yz/Myz+8uz+8u0/My1+smy/cy1/su0+8ev/Mev+8es/car/MWq+8Oo/cGl+76i+b6l+cOt+8m0+8u5+Mmz4KiR+rqh+7ie/reb8Jl68ZNx8JRz8Jp8/7WV9qaE9aqQ8MCzzK+tpmJWp2xgkVFEiUg7iEc6iUg8jU9Hi1ZQpnt3kW5skXRwxKirz7i+yra+wq2wup6gs5CPr4Z+tId6uYl7wI5+yJSDz5qF1J2I16CJ2aKK26SN3aiO36mP4amR46uU5KyV4qmU3qiR26SP1J6LyZWDvox8sYF0p3pwonZvpXdwrn51v4p/1pyN56qX+L6m/MOt+b+n+76i+7+h+8Gk+8Oo/caq+ses/cux+sux+8yy+sux/Myy+8uy+8qy/cy0/cu0/cu0/suz/suy/sqy/suw/8mu/sit/car/8Wq/8On+8Gm+cOr+8m1+cu8+Mu536qW5KqU/cKm+7ma9qWF7pFx7pBw8JZ6+a2N/a+M8J+B/L6r4bWtq2pdn2VZj05Bi0k6iUc4i0s+kVVKkV9ZsYqHc1RSmHx7z7W5zbe/yre+wq2wt5ubso6LsId9t4l7u4t8wpCAyZWC0JqF1Z6J16GJ2qSM3KaO3aeN3qiO4KiP46uU46uU4auT36mR3aeR1qKNypaDwI58s4N0qXxwo3dvpXdvr35zwYx/152L6KuW972l+8Wu+8St/MCm/MCj/cKm/cWq/cer/Mmu/syx+8yy+8ux/Muy+8qx+siv/Mux+8mw+8mx+8iw/cmx/sqy/sqy/cmx/sqv/sqv/cet/sar/sWo/sWq98Kp+8m0+M2+9sy747KezJJ9/8Wq97CQ9J+B7pN1641u75Z3+aiJ/7OU855/9KuQ+8aysHJmnF9VkU5CjEg6jUs7j1BBj1NHjlxTpX55bExJlnt80La+0LrFxrK9v6mutpmbsYuJs4h/uIl7vIx9w5GByZWD0JqF05yH1J6G2aOL26WN3aaM3qeO36eO4amS4amS4auT36uT3KmR1qSMzpuFw5F+toV2q3xxpXdupnZtr350wYp915yJ6KuW9r+n/Miy+8aw+sCm/cGk/MOm+8Sp/cer/suw+8mu+cmv+ceu+8mw+seu+Mas+Mas+Mat+sau/Miw/ciw/cmx/Mmw+8iu/cqv/cqv/ciu/ser/sao/MSp+sar+Mex+cq598275belsHhl9bOe6ZmA9JZ67I5s6oxp7pVz96eI/7OW85p87pl5/8Cjq29komVgkFFGkE49jE48i00+kVFDkFtSZENBSDIwnIaIz7rBzrrExLK8v6iwtZWYsYqGsoZ9uIp8vYx9xI+AyZWFzJmGzZqF052I1p+G1aKF2qCK2KSJ2aaJ3aaL4KeN4KiP3qaP36WP3qWQ0Z2IxpN/uIh4rn9yqHpup3dtsH1yw4x915yJ6ayZ8r6m/Mqy/MWt/cKo+8Kl/cWn+8So+ses/Miw/Mqx+siv+sau98Oq9sGn98Go9MCo9sKs9sKs9sGp/cSs/8it/8mu/sep/8qr/cqt+8mu/Mir/cao/MOn+MSp/Mu0/M679sez7L+th1lKnmZX24104oFg5oVh7JBu8KF7962L/7iY8pd27Yxq+aqLq25hqG1qmGBVjVJEh00/ik5Aik9Bj2RdSjIzTDo6oIyOzLe+x7W9xbO8uqOpsZKTsYqFs4Z8tId4t4l5vot8wI99wJN+xJWByJN+zJJ8zZR6zpV9zZZ70pl82Z2D2p2G26KM3KWO2qSM16GL0J2Gx5V/uYp3rYBwpnpupndsr31xwot82p+M6q2a9cGq/cux/MWr/MKn/MSn+sOl/Maq+cap+ses+Mar9sOo9sCm87yi8bef8bSa7q+T7K2Q7q+S7rKU8rqb8r2e9MKm+ces/Mer/sqv+8qw/cuv/cis/cap/Mar+8iw+sy4+su268Kxf1pNaDwwyol12YZn65Rz9J9/+auK/rWV/a+P7Ypr7H5g7pF1o2FVp25qm2lflmJYi1RJiU9Agk9Af2FbQDAyRjU2ppKVzLi+x7W9xLG6t56ksJCQroiBsYV6sId4sYl4uIh4vot4wIx5wIt5wYp3wol1w4x0w4hwyYpyy4pzzo950ZWB0pmF06GKz6GH0KCI0J2Gx5Z/uIh1rYBwpXlspHdqrn1vwYx62p6L7bCd98Or/M2x/Mer/MSn+sOl+8Sl/ciq/Mms+MWo98Sn8rug77ec7rKY6KmQ356C4J1/35t8451+5qCA56SG6qmN7q+V8rab972i+8Wr/Mmw+8mw/cqv/sis+sSo+8at+su2+cy27si4eFlOYT82nmtb7aiO9amL+6+Q/7aW/LKS+qaI6X9h6HVY6YhtmlBCpWpjn25kmWlinGlikltOmnBjXklGPDE0RTQ0qpaax7S6xrK6wq22s5qfrY2MrIV+r4N5sIR3sIR1tIV0toZ1toZ1s4NztYNyuYJyvYZ0vopzyI95z5R/0JiDzpWB0paDz5V/0ZyBz5uCypaAxJF7toZzqn1tpnpspHZorHxtwo163KCM666Z98Or/M2x/cms+sOl+MOk+8an+sar+cas8b6j8b2h67OY46eL3p6D35qA3JZ93pmB3Zh/4p6D5qSJ5KOJ56aL6qmN7q2R7q6T9bqe+8Oo+car/Mmu/Mmu/Mas/cau+8q0+s237cm4gGRZWz84aUE17LCa76eK9q+P+bOU+ayN8pZ35XRW4XBQ54prk0U2nVxSn2pfmmpllmVflWNYj21mSjs8PDE1RDIzrZidw7C2xLG4vaiws5icqomHq4R8sIR6sIF2sYF0soN1rn9xqn1wp3xuqoB0toh7xZSGsYFvom1bpXFfyZqJ1qmX0Z6L05yH1Z2Fy5R9xo97v4p3sX5upndoo3VnpHRnrnxtxI563KKM8LSf98Wq/M+y/Mqs+cOk+8an+8am9sSr8L6n77ui57GY1ZyC1Jd+0JB40Y511ZR+1puF1ZyG3qiU67mn7Lyq6Lah4amS5KiO7KyS8LGV9rmc+8Gl+sSo+8it+8ev+8au+si0+8y48829h2lfVTo0UjAmz5qG7aaJ86mK8qWH9qOD5oNi4WlJ3GdG7o9ylUY1lk5BnmNXlGJbj19Zlmxjb1RSQDM3PDA0QC8wrpufwa60w7C3u6Wsr5OXq4qHqYF6q4F2rH90rX91pXtwnHNqnXZwqIV/tJWNupqRZ0M3a0ApfE43gVZBWzYlqIh81LGqzaSexZmTv42CpG5dtH9uq3hoo3RlnW5ioXFjrHpqwox526KM7bOd9ser/NCz+8qs+sSl+cSl98Cj8b6l5rKb67Sfz5aBzJV/zpWA1p6L1Z2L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')
  const heights=[3.484,3.49,3.497,3.505,3.512,3.522]
  for(let j=10;j<=78;j++)if(j%3===0||j>=39&&j<=60||j>=14&&j<=21||j>=26&&j<=33)heights.push(3.484+j*.0045)
  heights.push(3.851,3.883,3.918,3.947,3.97,3.984,3.994)
  let previous
  for(const h of heights){
   let j=1
   while(profile[j][0]<h)j++
   const A=profile[j-1],B=profile[j],k=(h-A[0])/(B[0]-A[0]),mix=i=>A[i]+(B[i]-A[i])*k
   const rim=[]
   for(let m=0;m<96;m++){
    const r=(m-40)/40,t=m<=80?Math.asin(r):PI/2+(m-80)*PI/16
    const u=m<=80?mix(1)*r:mix(1)*sin(t),z=m<=80?depthAt(u,h):(mix(2)+mix(3)+(mix(2)-mix(3))*cos(t))*.5
    const i=3*(92*Math.round((h-3.484)/.0045)+Math.round(45.5-u/.004))
    const f=m>80?0:min(1,max(0,(.90-abs(r))*5),max(0,(h-3.495)*22),max(0,(3.854-h)*22))
    const channel=n=>Math.round(f*atlas.charCodeAt(i+n)+(1-f)*(skin>>(16-n*8)&255))
    const col=f>0?channel(0)*65536+channel(1)*256+channel(2):skin
    rim.push([[u,h,z],col,.84+.16*max(0,cos(t))])
   }
   if(previous)for(let m=0;m<96;m++){
    const l=(m+1)%96
    for(const p of [previous[m],rim[m],rim[l],previous[m],rim[l],previous[l]])vert(...p)
   }
   previous=rim
  }
  for(const s of [-1,1]){
   oval(s*(girl?.165:.173),3.658,-.006,.024,.045,.029,0xdf9e80,16)
   oval(s*(girl?.173:.18),3.661,.012,.013,.028,.011,0xae6c55,12)
  }
  const deep=0x19191c


  // Swept, fitted hair shell, with a lower nape and clear forehead.
  const hairR=girl?.192:.199
  bands([0,.12,.27,.44,.58,.72,.88,1],48,(v,a)=>{
   const front=sin(a),edge=3.596+(girl?.293:.216)*max(0,front)**1.8-.064*max(0,-front)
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
    lock([.046*t,3.991,.087],[.178*t,3.952,.297-.078*q],
      [s*(.124+.061*q),3.794-.126*q+.017*sin(j*8),.175-.105*q],.039,j%3?hair:deep)
   }else{
    lock([.086*t+.024,4.006-.039*q*q,.041],[.178*t+.047,3.902+.024*sin(j*2),.291-q*q*.092],
     [.162*t-.024,3.79-.029*q+.02*sin(3.61*j),.225-q*q*.079],.034,j%3?hair:deep)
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
     const w=.193+.039*sin(PI*v)+.016*sin(9*v)+.009*cos(8*a)
     return [w*cos(a),3.761-v*(.593+.019*sin(7*a)), -.121-.147*v+(.133-.04*v)*sin(a)]
   },()=>hair,a=>.98+.14*sin(a)+.11*cos(9*a))
   for(let j=-8;j<=8;j++){
    const t=j/8
    lock([.113*t,3.93,-.138],[.231*t,3.657,-.357+.121*t*t],
     [.183*t+.012*cos(j),3.095+.092*t*t+.026*cos(j*3.7),-.35+.074*t*t],.043,j%3?hair:deep)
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
  const shoulder=[s*(girl?.366:.422),3.026+shift+s*.011*rest,lean+.035*drive]
  const a=.49*drive+.1*run*drive-.135+.29*jumping
  const b=.24+.53*swing+.69*run+.56*jumping+.072*s*rest
  const elbow=[s*((girl?.435:.486)+.154*jumping+.017*rest),shoulder[1]-.681*cos(a),shoulder[2]+.681*sin(a)]
  const wrist=[s*((girl?.464:.488)-.082*max(0,swing)+.154*jumping+.018*s*rest),elbow[1]-.611*cos(b),elbow[2]+.611*sin(b)]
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
  const sleevePoint=([v,r],j)=>{
   const A=v<1?shoulder:elbow,B=v<1?elbow:wrist,t=v<1?v:v-1
   const rot=phi+(psi-phi)*max(0,min(1,(v-.8)/.4))
   const radius=(girl?.889:1)*r*(1+.026*sin(5*j+v*13))
   const o=radius*sin(j)
   return [A[0]+t*(B[0]-A[0])+radius*cos(j),A[1]+t*(B[1]-A[1])+o*sin(rot),A[2]+t*(B[2]-A[2])+o*cos(rot)]
  }
  bands(cap,22,sleevePoint,([v,r,k],j)=>!formal&&!summer&&v>0&&v<.57&&Math.abs(Math.cos((j+.5)*tau/22)*s-1)<.29?green:k||upper,
   j=>.851+.121*cos(j)*s+.052*sin(j)+.035*cos(3*j)-.072*max(0,-s*cos(j)))
  if(formal){
   const ang=s>0?0:PI
   const radiusAt=v=>{
    let i=1;while(i<cap.length-1&&cap[i][0]<v)i++
    const A=cap[i-1],B=cap[i],t=(v-A[0])/(B[0]-A[0])
    return A[1]+t*(B[1]-A[1])
   }
   // Three dark horn buttons on each outer blazer cuff. The panel uses the
   // animated sleeve coordinate so it follows the articulated wrist.
   for(const v of [1.66,1.745,1.82]){
    const r=radiusAt(v),at=(t,j)=>sleevePoint([t,radiusAt(t)+.010],j)
    for(let i=0;i<8;i++){
     const a=i*PI/4,b=(i+1)*PI/4
     const p=t=>at(v+.023*cos(t),ang+.12*sin(t))
     face(at(v,ang),p(a),p(b),at(v,ang),0x323b34)
    }
   }
  }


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

// Small garment panels adhere to the actual torso triangle surface. A panel
// stores five interpolated coordinates; lean/glance deform it with the cloth.
// The photograph only establishes "dreams" on the partly covered front side;
// we deliberately do not invent the hidden word. The back reads precisely
// "NO.9 Middle School", and the other side "Achieve excellence".
function makeUniformDetails(rows,point,kit,girl,width,colors){
 const {white,green,dark,coat,khaki}=colors
 const formal=kit==='formal',summer=kit==='polo'
 const triangles=[],n=32
 const ring=rows.map(r=>Array.from({length:n},(_,j)=>point(r,j*Math.PI*2/n)))
 for(let i=1;i<ring.length;i++)for(let j=0;j<n;j++){
  const l=(j+1)%n,a=ring[i-1][j],b=ring[i][j],c=ring[i][l],d=ring[i-1][l]
  triangles.push([a,b,c],[a,c,d])
 }
 const hit=(x,y,back)=>{
  let best=null
  for(const [a,b,c] of triangles){
   const dx=b[0]-a[0],dy=b[1]-a[1],ex=c[0]-a[0],ey=c[1]-a[1],det=dx*ey-dy*ex
   if(Math.abs(det)<1e-10)continue
   const q=((x-a[0])*ey-(y-a[1])*ex)/det,r=(dx*(y-a[1])-dy*(x-a[0]))/det,p=1-r-q
   if(Math.min(p,q,r)<-1e-6)continue
   const z=a[2]*p+b[2]*q+c[2]*r
   if(!best||(back?z<best[2]:z>best[2]))
    best=[x,y,z,a[3]*p+b[3]*q+c[3]*r,a[4]*p+b[4]*q+c[4]*r]
  }
  return best
 }
 const panels=[]
 function quad(a,b,c,d,color,layer=.009,back=false){
  const p=[a,b,c,d].map(([x,y])=>hit(x*width,y,back))
  if(p.every(Boolean))panels.push([...p,color,back?-layer:layer,back])
 }
 function rect(l,b,r,t,color,layer=.009,back=false){
  quad([l,b],[l,t],[r,t],[r,b],color,layer,back)
 }
 function line(x,y,X,Y,w,color,layer=.012,back=false){
  const a=Math.atan2(Y-y,X-x),u=Math.sin(a)*w/2,v=-Math.cos(a)*w/2
  // Split long seams into short spans; avoid cutting across curved fabric.
  const count=Math.max(1,Math.ceil(Math.hypot(X-x,Y-y)/.035))
  for(let i=0;i<count;i++){
   const t=i/count,s=(i+1)/count,A=x+(X-x)*t,B=y+(Y-y)*t,C=x+(X-x)*s,D=y+(Y-y)*s
   quad([A+u,B+v],[A-u,B-v],[C-u,D-v],[C+u,D+v],color,layer,back)
  }
 }
 function circle(x,y,R,r,color,layer=.015,back=false){
  for(let j=0;j<20;j++){
   const a=j*Math.PI/10,b=(j+1)*Math.PI/10,p=(a,r)=>[x+r*Math.cos(a),y+r*Math.sin(a)]
   quad(p(a,R),p(b,R),p(b,r),p(a,r),color,layer,back)
  }
 }
 function shape(points,color,layer=.013,back=false){
  // Convex shapes fan-tessellated; large shirt panels split along rows below.
  for(let i=1;i<points.length-1;i++)quad(points[0],points[i],points[i+1],points[0],color,layer,back)
 }
 function taper(y0,y1,w0,w1,c,layer=.013,center=0){
  const n=Math.ceil(Math.abs(y1-y0)/.035)
  for(let i=0;i<n;i++){
   let t=i/n,s=(i+1)/n,a=y0+t*(y1-y0),b=y0+s*(y1-y0),v=w0+t*(w1-w0),w=w0+s*(w1-w0)
   quad([center-v,a],[center-w,b],[center+w,b],[center+v,a],c,layer)
  }
 }
 let lettered=false
 function label(text,x,y,w,h,back=false,curve=()=>0){
  const g=typeof document!=='undefined'?document.createElement('canvas').getContext('2d'):null
  if(!g?.fillText||!g.getImageData)return
  // Render letters as small attached strips, independent of any web font.
  const W=Math.max(60,Math.round(w/h*21)),H=23
  g.canvas.width=W;g.canvas.height=H
  g.font='bold 19px Arial, sans-serif';g.textAlign='center';g.textBaseline='middle'
  g.fillText(text,W/2,H/2,W-2)
  const pixels=g.getImageData(0,0,W,H).data
  const xx=u=>x+(u/W-.5)*w*(back?1:-1)
  const yy=(u,v)=>y+curve(xx(u),v)-h*v/H
  // Horizontal spans are bounded to 4 px so the adjacent triangles stay out of
  // the garment. No full rectangle backing and no overlapping shadow layer.
  for(let v=0;v<H;v++)for(let u=0;u<W;u++){
   if(pixels[(v*W+u)*4+3]<105)continue
   const a=u
   while(u<W&&u-a<4&&pixels[(v*W+u)*4+3]>=105)u++
   quad([xx(a),yy(a,v+1)],[xx(a),yy(a,v)],[xx(u),yy(u,v)],[xx(u),yy(u,v+1)],0x19786b,.012,back)
   u--
  }
  lettered=true
 }
 // Pockets, plackets and centre seams are visible at ordinary 3D viewing angles.
 if(formal){
  taper(2.51,3.235,.007,.187,white,.020)
  // Shirt/tie sit on top of lapels, with a small knot and pointed tip.
  taper(2.61,3.15,.052,.026,0x215047,.028)
  shape([[-.052,2.61],[.052,2.61],[0,2.56]],0x215047,.029)
  shape([[-.064,3.208],[.064,3.208],[.032,3.115],[-.032,3.115]],0x274c43,.034)
  for(const s of [-1,1]){
   // Notched lapels: sew in narrow bands to take the torso's curvature.
   line(.157*s,3.225,.292*s,3.05,.058,0x315a50,.022)
   line(.292*s,3.05,.246*s,2.98,.047,0x315a50,.022)
   line(.246*s,2.98,.023*s,2.505,.065,0x315a50,.022)
   line(.119*s,3.21,.087*s,3.151,.025,white,.026)
   const a=.205*s,b=.345*s
   line(a,2.25,b,2.25,.070,0x1c403a,.016)
   line(a,2.22,b,2.22,.009,0x31574e,.021)
  }
  line(-.011,1.85,-.011,2.51,.012,0x173a34,.012)
  for(const y of [2.43,2.16]){
   circle(.037,y,.023,0,0x252b29,.024)
   circle(.037,y,.012,.008,0x555650,.027)
  }
  line(.19,2.95,.37,2.95,.028,0x1e413b,.016)
  line(0,1.852,0,3.24,.009,0x1c403a,.010,true)
  return {panels,lettered:true}
 }
 if(summer){
  label('NO.9 Middle School',0,3.015,.68,.118,true,u=>-.62*u*u)
  // The two diagonal green bands are part of the shirt mesh; the back is white.
  taper(2.99,3.242,.035,.056,white,.013)
  line(0,2.99,0,3.18,.008,0xdde2df,.019)
  for(const y of [3.15,3.057])circle(0,y,.014,.005,0xc3cdc7,.024)
  line(-.36,1.970,.36,1.970,.008,0xdde2df,.013)
  return {panels,lettered:true}
 }
 // Continuous centre zipper: cloth tapes, chain teeth and a metal slider.
 line(0,1.947,0,3.247,.042,0xe6efec,.016)
 line(0,1.955,0,3.246,.014,0xf8fbff,.024)
 for(let y=2.02;y<3.17;y+=.047)rect(-.009,y,.009,y+.006,0xaec1bf,.032)
 rect(-.020,3.135,.020,3.21,0x637a7d,.031)
 rect(-.012,3.148,.012,3.183,0xd1dad9,.037)
 for(const s of [-1,1]){
  line(.245*s,2.115,.335*s,2.34,.034,0x126b62,.013)
  line(.236*s,2.12,.325*s,2.34,.009,0x80b6a9,.019)
 }
 // Badge is an original, simplified circular crest silhouette. The tiny
 // internal lines in the reference are indistinct, so no imaginary seal text.
 circle(-.228,3.075,.072,0,0xf4faf7,.015)
 circle(-.228,3.075,.070,.058,0x176f61,.023)
 circle(-.228,3.075,.045,.041,0x82a99d,.024)
 circle(-.228,3.085,.022,.012,0x19786b,.026)
 line(-.229,3.063,-.213,3.044,.010,0x19786b,.026)
 line(-.264,3.038,-.192,3.038,.006,0x19786b,.026)
 // In local space front character x decreases toward the screen's right,
 // while from the back x increases. This prevents mirrored words.
 label('dreams',.23,2.684,.19,.067,false,(u)=>.37*Math.abs(u))
 label('Achieve excellence',-.23,2.692,.34,.065,false,(u)=>.37*Math.abs(u))
 label('NO.9 Middle School',0,3.015,.68,.118,true,u=>-.67*u*u)
 return {panels,lettered}
}
