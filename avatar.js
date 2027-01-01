// Units match the campus mesh. Local axes are right, up, forward.
// The preview and both play cameras share the same clothing and joint positions.
function studentMesh(out,state){
 const {girl,kit,full,base,x,z,yaw,phase,walk,run,side,forward,seat,jumping,ground}=state
 const {cos,sin,sqrt,PI,abs,max,min}=Math,tau=PI*2
 const formal=kit==='formal',summer=kit==='polo',skirt=girl&&formal
 const white=0xf9fbff,green=0x208d77,dark=0x116f65,coat=0x25463e,khaki=0xc8ae93,
 skin=girl?0xffd7bc:0xf2bf9b,hair=girl?0x342c2b:0x282425,shoe=formal?0x29292e:0xe8eef1,ink=0x202630
 const rest=!seat?(1-walk)*(1-jumping):0
 const breath=(state.breath||0)*(1-walk)*(1-jumping),turnLag=state.turnLag||0
 const C=cos(yaw),S=sin(yaw),width=girl?.9:1
 let count=0,localHead=false
 // The eyes move over the chest as the neck and upper back flex. Keep the
 // simulation capsule stationary, offset the close-up mesh in camera space.
 const glance=full?0:min(1,max(0,((state.look??1.46)-.47)/.9))
 const eyeLead=full?0:.18+glance*(seat?.205:.391)
 function reserve(n){
  if(count+n<=out.length)return
  const larger=new Float32Array(max(count+n,2*out.length))
  larger.set(out);out=larger
 }
 function vert([u,h,v],c,q){
  if(count+4>out.length)reserve(4)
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
   // Blend both limb axes at the knee so no cap or seam crosses the leg.
   const cut=[[0,.081],[.22,.087],[.27,.094],[.29,.095],[.31,.092],[.55,.12],[.66,.123],[.85,.105],[.97,.111],[1,.111],[1.14,.127],[1.43,.154],[1.77,.175],[2.04,.178]]
   bands(cut,28,([v,w],a)=>{
    const A=v<1?shin:knee,B=v<1?knee:thigh,t=v<1?v:v-1
    const lo=Math.atan2(knee[2]-shin[2],knee[1]-shin[1])
    const rot=lo+(Math.atan2(thigh[2]-knee[2],thigh[1]-knee[1])-lo)*max(0,min(1,(v-.78)/.4))
    return [A[0]+(B[0]-A[0])*t+w*cos(a),A[1]+(B[1]-A[1])*t-w*sin(a)*sin(rot),A[2]+(B[2]-A[2])*t+w*sin(a)*cos(rot)]
   },r=>r[0]<=.29?ink:skin,a=>.868+.099*sin(a)+.057*s*cos(a))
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
 if(!skirt)loft(0,[[hip-.182,-.027,.038,.018],[hip-.15,-.027,.203,.107,k],
   [hip-.09,-.035,.354,.155,k],[hip+.118,-.025,.364,.174,k]],26)
 {
  // Exact garment surface: every stitch, badge and letter is projected onto
  // the same triangle mesh, not an approximate floating front/back plane.
  // Torso details follow lean and pitch in both viewing modes.
  const rows=formal?[[1.827,.001,.001],[1.827,.483,.323,coat],[2.12,.445,.302,coat],[2.39,.39,.263,coat],[2.88,.455,.276,coat],[3.13,.476,.245,coat],[3.246,.35,.196,coat],[3.3,.145,.147,coat]]:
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
  // The collar stands around the nape and rolls down toward the placket.
  if(full){
   const collar=formal?white:green
   const backing=formal?white:0xf3f6f4
   for(const side of [-1,1]){
    const p=(x,h,z)=>chest(x*side,h,z)
    const l=p(0,3.304,.236),r=p(.108,3.34,.137)
    face(l,r,p(.113,3.23,.222),p(0,3.16,.278),backing,.91,.97)
    const corner=p(.137,3.371,.106),notch=p(.035,3.292,.229)
    const tip=p(formal?.112:.115,formal?3.138:3.174,.303)
    const end=p(formal?.162:.246,formal?3.243:3.19,.252)
    const crease=p(formal?.131:.166,3.252,.241)
    face(corner,notch,crease,corner,collar,.8,.94)
    face(notch,tip,crease,notch,collar,.99,.9)
    face(crease,tip,end,crease,collar,.96,1.03)
    face(crease,end,corner,crease,collar,.92,.78)
    face(tip,end,p(formal?.162:.246,formal?3.236:3.183,.251),p(formal?.112:.115,formal?3.131:3.167,.302),formal?0xc2cac7:dark)
    if(!formal&&!summer){
     face(p(0,3.271,.248),p(.055,3.28,.233),p(.064,3.3,.218),p(0,3.29,.241),dark)
     face(p(0,3.141,.316),p(.009,3.154,.315),p(.116,3.168,.307),p(.115,3.179,.304),0xd2d9d6)
    }
    if(formal){
     face(p(0,3.268,.28),p(.058,3.268,.267),p(.034,3.127,.326),p(0,3.127,.329),0x23453b,side<0?.84:1.08,.95)
    }
   }
  }
 }
 if(full){
  const f=lean+.035,H=shift,neck=girl?.085:.101,neckTone=girl?0xf5c9b1:0xe6b28f
  bands([[3.19,.196,.158],[3.267,.159,.139],[3.337,neck+.018,neck+.021],[3.40,neck,neck+.004],
    [3.485,neck*.98,neck],[3.54,neck*1.02,neck],[3.64,neck*1.05,neck]],36,
    ([h,w,d],a)=>[w*cos(a),h+H,f-.023+d*sin(a)],()=>neckTone,a=>.86+.104*sin(a)+.065*cos(a))
  bands([[3.252,.19,.169],[3.354,neck+.042,neck+.051],[3.37,neck+.01,neck+.017]],36,
    ([h,w,d],a)=>[w*cos(a),h+H-.082*max(0,sin(a))**2,lean+d*sin(a)],()=>formal?white:green,a=>.84+.147*sin(a)+.071*cos(a))
  // Cache the rigid detail in head space. Keep animation out of the cache.
  const start=count,heads=studentMesh.heads??=[]
  if(heads[+girl]){
   reserve(heads[+girl].length)
   out.set(heads[+girl],count)
   count+=heads[+girl].length
  }else{
  localHead=true
  // Closed cranial rings, with separate jaw widths and cheek/temple contours.
  const profile=girl?[
   [3.484,.005,.154,.147],[3.49,.035,.176,.106],[3.504,.062,.187,.065],
   [3.535,.097,.192,.002],[3.568,.126,.19,-.065],[3.61,.151,.19,-.119],
   [3.655,.164,.193,-.174],[3.7,.167,.19,-.204],[3.75,.165,.192,-.217],
   [3.81,.164,.187,-.21],[3.87,.151,.16,-.19],[3.93,.119,.117,-.154],
   [3.973,.073,.059,-.092],[3.99,0,-.018,-.018]
  ]:[
   [3.484,.006,.161,.146],[3.49,.042,.182,.106],[3.504,.067,.193,.068],
   [3.535,.114,.194,.001],[3.568,.142,.189,-.063],[3.61,.152,.188,-.117],
   [3.655,.164,.19,-.169],[3.7,.171,.187,-.201],[3.75,.174,.192,-.214],
   [3.81,.174,.187,-.214],[3.87,.16,.161,-.194],[3.93,.124,.116,-.153],
   [3.973,.072,.059,-.092],[3.99,0,-.018,-.018]]
  const gauss=(x,y)=>Math.exp(-x*x-y*y),sat=t=>max(0,min(1,t))
  const tint=(a,b,t)=>{
   t=sat(t)
   const m=k=>Math.round((a>>k&255)*(1-t)+(b>>k&255)*t)
   return m(16)*65536+m(8)*256+m(0)
  }
  const eyeX=girl?.069:.073,eyeY=girl?3.693:3.701
  function relief(x,h){
   const u=abs(x),e=u-eyeX
   return -.014*gauss(e/.049,(h-eyeY)/.027)
      +(girl?.006:.011)*gauss(e/.061,(h-eyeY-.041)/.025)
      +.014*gauss((u-.098)/.047,(h-3.64)/.04)
      +(girl?.02:.024)*gauss(u/.022,(h-3.656)/.059)
      +(girl?.026:.03)*gauss(u/.022,(h-3.613)/.019)
      +.013*gauss((u-.022)/.012,(h-3.605)/.011)
      +.009*gauss(u/.052,(h-3.561)/.025)
      -.003*gauss(u/.03,(h-3.531)/.008)
  }
  function slice(h){
   let i=1
   while(i<profile.length-1&&profile[i][0]<h)i++
   const a=profile[i-1],b=profile[i],t=sat((h-a[0])/(b[0]-a[0]))
   const mix=j=>a[j]+t*(b[j]-a[j])
   return [mix(1),mix(2),mix(3)]
  }
  function depthAt(u,h){
   const [w,n,b]=slice(h),f=max(0,1-(u/max(w,.00001))**2)
   return (n+b)*.5+(n-b)*.5*f**.385+relief(u,h)*sqrt(f)
  }
  // Interpolated colours follow model-space contours; no projected portrait.
  function grid(cols,rows,fn){
   let last
   for(let j=0;j<=rows;j++){
    const rim=[]
    for(let i=0;i<=cols;i++){
     rim.push(fn(i/cols,j/rows))
     if(j&&i)for(const p of [last[i-1],rim[i-1],rim[i],last[i-1],rim[i],last[i]])vert(...p)
    }
    last=rim
   }
  }
  const complexion=girl?0xffddcb:0xfac8a8
  grid(84,72,(s,t)=>{
   const h=3.484+.506*(t<.63?t*.841:.52983+(t-.63)*1.27073)
   const [w,n,b]=slice(h),a=s<.75?Math.asin(s/.375-1):PI/2+(s-.75)*PI*4
   const x=w*sin(a),p=cos(a),u=abs(x),z=p>0?depthAt(x,h):(n+b+(n-b)*p)*.5
   let q=.8+.085*sin(a),c=complexion
   if(p>.001){
    const dx=(depthAt(x+.001,h)-depthAt(x-.001,h))/.002
    const dy=(depthAt(x,h+.001)-depthAt(x,h-.001))/.002
    const light=(.78+.32*dx-.51*dy)/Math.hypot(1,dx,dy)
    q=.758+.277*max(-.12,light)+.042*p
    q-=.07*gauss((u-eyeX)/.049,(h-eyeY-.009)/.02)+.11*gauss(x/.032,(h-3.598)/.009)
    q-=.09*sat((h-3.746)*13)
    c=tint(c,0xf68f82,(girl?.36:.22)*gauss((u-.097)/.048,(h-3.642)/.026)+.2*gauss(u/.028,(h-3.612)/.02))
    c=tint(c,0xa86453,.37*gauss((u-eyeX)/.052,(h-eyeY-.012)/.012))
   }
   return [[x,h,z],c,q]
  })
  // Almond-shaped openings, curved corneas, layered irises, lids and brow arcs.
  for(const side of [-1,1]){
   const ew=girl?.038:.036,eh=girl?.016:.0139
   const axis=t=>eyeY+(girl?.0035:.0015)*t
   const rim=(t,upper)=>axis(t)+(upper?1:-.72)*eh*max(0,1-t*t)**.73
   const ex=t=>side*(eyeX+t*ew)
   const cornea=(t,h)=>depthAt(ex(t),h)+.004+.010*max(0,1-t*t-((h-axis(t))/(eh*1.22))**2)
   grid(24,8,(s,v)=>{
    const t=2*s-1,y=rim(t,false)*(1-v)+rim(t,true)*v
    return [[ex(t),y,cornea(t,y)],0xfff5ee,.844+.157*sin(v*PI)-.11*abs(t)**4]
   })
   const iris=(cx,cy,r,outer,inner,offset)=>{
    grid(24,5,(s,v)=>{
     const x=cx+r*v*cos(tau*s),y=cy+r*v*sin(tau*s),t=(x*side-eyeX)/ew
     const h=max(rim(t,false),min(rim(t,true),y))
     return [[x,h,cornea(t,h)+offset],tint(inner,outer,v**4),.9-.29*sin(tau*s)*v]
    })
   }
   const ix=side*(eyeX-.001),iy=eyeY-.0002,ir=girl?.0165:.0146
   iris(ix,iy,ir,0x211a1b,girl?0x925338:0x714127,.001)
   iris(ix,iy,ir*.61,0x1d1316,0x130e12,.002)
   iris(ix-.0047,iy+.005,.0034,0xffffff,0xffffff,.003)
   iris(ix+.005,iy-.005,.00155,0xffdfb4,0xffdfb4,.003)
   for(const upper of [true,false])grid(26,3,(s,v)=>{
    const t=2*s-1,l=rim(t,upper),g=upper?1:-1
    const y=l+g*v*(upper?.01:.006)*sin(PI*s)**.52
    return [[ex(t),y,(1-v)*(cornea(t,l)+.001)+v*(depthAt(ex(t),y)+.001)],upper?0xe5a686:complexion,.92+.07*v]
   })
   for(const mode of [0,1,2,3])grid(30,2,(s,v)=>{
    const brow=mode===3,t=s*2-1,q=sin(s*PI)**.48
    const x=brow?side*(eyeX+.004+t*.052):ex(t)
    let h,depth,c
    if(brow){
     h=eyeY+(girl?.034:.036)+.011*sin(PI*s*.95)+(girl?.002:.006)*t-.009*s**6+(v-.5)*(girl?.008:.015)*(1-.76*s**3)*(.51+.49*q)
     depth=depthAt(x,h)+.003+.002*sin(PI*v)
     c=girl?0x553a32:0x352722
    }else{
     h=rim(t,mode!==1)+(mode===2?.009:0)+(v-.5)*[girl?.005:.0037,.0019,.0017][mode]*q
     depth=mode===2?depthAt(x,h)+.002:cornea(t,rim(t,!mode))+.004
     c=[0x332125,0xb57560,0xbe806b][mode]
    }
    return [[x,h,depth],c,.84+.13*v]
   })
   grid(12,2,(s,v)=>{
    const x=side*(.012+s*.016),h=3.6025+.002*s+.001*sin(s*PI)+(v-.5)*.004*sin(s*PI)
    return [[x,h,depthAt(x,h)+.0015],0x9c5842,.95]
   })
   oval(side*.166,3.653,-.002,.031,.048,.03,0xedac8d,18)
   oval(side*.173,3.655,.016,.017,.031,.016,0xd98b73,14)
  }
  for(const mode of [0,1,2])grid(28,4,(s,v)=>{
   const t=2*s-1,x=t*(girl?.046:.05),f=max(0,1-t*t)**.8,g=3.56+(girl?.01:.004)*t*t
   const h=g+(mode===0?v*f*((girl?.009:.007)+.003*sin(abs(t)*6)):mode===1?-v*.012*f:(v-.5)*.0029*sqrt(f))
   const z=depthAt(x,h)+.001+f*(mode===2?.009:.006*(1-v)+.003*sin(PI*v))
   return [[x,h,z],mode===0?(girl?0xc55451:0xc3705b):mode===1?(girl?0xf6897b:0xea9278):0x823f39,mode===1?.94+.14*sin(PI*v):.93]
  })

  // Hair flows from the parting over the skull. The layers share a scalp
  // but have independent tips, widths, curvature and highlights.
  const root=girl?0x2a2224:0x211e20,mid=girl?0x493b38:0x393236
  const arc=(t,a,pad=0)=>[(.195+pad)*sin(t)*sin(a),3.754+(.259+pad)*cos(t),-.019+(.242+pad)*sin(t)*cos(a)]
  const edge=a=>1.93-(girl?.748:.585)*max(0,cos(a))**1.25+.63*max(0,-cos(a))
  grid(64,15,(s,v)=>{
   const a=s*tau
   return [arc(v*edge(a),a),root,.83+.11*cos(17*a)+.15*(1-v)]
  })
  for(let j=0;j<38;j++){
   const a=(j+.3)*tau/38,front=max(0,cos(a)),sign=sin(a)<0?-1:1
   const tip=edge(a)+(girl&&front>.45?-.093:.065+.066*sin(43*j)+.039*cos(j*21))
   grid(7,12,(s,v)=>{
    const u=2*s-1,t=.04+v*(tip-.04)
    const bend=girl?sign*front*.32*sin(PI*v): .27*sin(PI*v+j*.16)-.13*v
    const w=(.17+.028*sin(j*6.8))*(1-v**5)/max(.37,sin(t))
    const pad=(.005+.014*(1-u*u)+.003*cos(j*5))*(1-v**4)
    const p=arc(t,a+bend+u*w,pad)
    const l=.74+.26*(1-u*u)+.16*sin(8*s+j)+.26*gauss((v-.53)/.17,u*.67)
    return [p,tint(root,mid,.32+.17*cos(j*4)+.28*(1-u*u)),l]
   })
  }
  function strand(path,w,colour,twist,flat=1){
   grid(9,13,(s,t)=>{
    const u=2*s-1,v=1-t,sw=w*(.17+.83*sin(.33+t*2.8)**.82)*(1-t**6)
    const p=path[0].map((n,i)=>n*v**3+3*path[1][i]*t*v*v+3*path[2][i]*t*t*v+path[3][i]*t**3)
    const a=twist+.22*sin(PI*t),z=(1-u*u)*sw*.56*flat
    p[0]+=sw*u*cos(a)+z*sin(a)
    p[2]+=z*cos(a)-sw*u*sin(a)
    return [p,colour,.69+.29*(1-u*u)+.13*sin(13*s)+.28*gauss((t-.44)/.16,u*.55)]
   })
  }
  if(girl){
   grid(48,16,(s,t)=>{
    const a=s*tau,r=.195+.025*sin(8*t)+.019*t
    return [[cos(a)*r,3.79-t*(.64+.022*cos(9*a)),-.117-.155*t+(.13-.05*t)*sin(a)],root,.84+.11*cos(a*12)]
   })
   for(let j=-10;j<=10;j++){
    const t=j/10,q=abs(t)
    strand([[.125*t,3.93,-.15],[.26*t,3.77,-.307+.088*q],[.17*t,3.39,-.401+.094*q],[.25*t+.013*sin(j),3.054+.088*q+.038*sin(j*5),-.354+.142*q]],.039,tint(root,mid,.42+.18*cos(j)),PI-.65*t)
   }
   for(const side of [-1,1]){
    for(let i=0;i<9;i++){
     const t=i/8
     strand([[.025*side,3.998,.061-.125*t],[side*(.284-.035*t),3.935,.16-.28*t],[side*(.145+.064*t),3.49,.065-.262*t],[side*(.245-.035*t+.021*cos(i*7)),3.273+.084*cos(i*4),-.014-.245*t]],.044,tint(root,mid,.38+.27*sin(i)),side*(.76+1.48*t))
    }
    for(let j=0;j<4;j++){
     const t=j/3
     strand([[side*.004,3.942,.124],[side*(.068+.026*t),3.904,.227],[side*.139,3.764,.21],[side*(.177+.018*t),3.659+.068*t,.073+.023*t]],.038+.008*t,tint(root,mid,.55+.12*j),side*.52)
    }
   }
  }else{
   // Short, swept crown pieces and a few loose ends above the hairline.
   for(let i=0;i<8;i++){
    const t=i/7
    strand([[-.056+.08*t,3.977,.073],[.033,4.066-.04*t,.101],[.084+.066*t,4.033-.058*t,.128],[.133+.05*t,3.93-.036*t,.101]],.018+.004*t,mid,.72)
   }
   for(let j=-7;j<=7;j++){
    const t=j/7,q=abs(t)
    strand([[.043+t*.101,3.969-q*.05,.098],[t*.138+.038,3.955,.234-.085*q*q],[t*.21+.002,3.86,.242-.108*q*q],[t*.177-.017,3.789-.043*q*q+.033*sin(j*4.46),.212-.116*q*q]],.03+.009*cos(j*4),tint(root,mid,.56+.2*sin(j)),t*.83)
   }
   for(let side of [-1,1])for(let j=0;j<6;j++){
    const t=j/5
    strand([[.052*side,3.994,.044-.089*t],[.145*side,4.033,.11-.23*t],[.219*side,3.879,.143-.27*t],[side*(.185+.024*cos(j)),3.692+.094*t,.101-.232*t]],.029,mid,side*1.05)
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
   const h=(out[i+1]-3.54)*1.045-.029,tip=girl&&out[i+2]<-.07?min(1,max(0,-h*2.4))**2:0
   const u=out[i]*1.035+sway*tip,v=out[i+2]*1.022-.042*walk*tip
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
  taper(2.51,3.235,.014,.167,white,.020)
  // Shirt/tie sit on top of lapels, with a small knot and pointed tip.
  taper(2.61,3.154,.052,.029,0x1c4036,.031)
  shape([[-.052,2.61],[.052,2.61],[0,2.56]],0x215047,.029)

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
  line(-.175,2.917,-.351,2.943,.036,0x183b33,.015)
  line(-.175,2.926,-.351,2.952,.017,0x365951,.018)
  for(const s of [-1,1]){
   line(.197*s,2.624,.249*s,2.302,.006,0x1c3c34,.009)
   line(.228*s,2.17,.29*s,1.9,.006,0x36574e,.009)
  }
  line(0,1.852,0,3.24,.009,0x1c403a,.010,true)
  return {panels,lettered:true}
 }
 if(summer){
  label('NO.9 Middle School',0,3.015,.68,.118,true,u=>-.62*u*u)
  // The two diagonal green bands are part of the shirt mesh; the back is white.
  taper(2.99,3.242,.035,.056,white,.013)
  line(.027,2.99,.027,3.18,.005,0xdde2df,.019)
  for(const y of [3.15,3.057])circle(0,y,.014,.005,0xc3cdc7,.024)
  line(-.36,1.953,.36,1.953,.004,0xcbd5ce,.013)
  line(-.36,1.970,.36,1.970,.006,0xdde2df,.013)
  return {panels,lettered:true}
 }
 // Continuous centre zipper: cloth tapes, chain teeth and a metal slider.
 line(0,1.947,0,3.145,.042,0xe6efec,.016)
 line(0,1.955,0,3.145,.014,0xf8fbff,.024)
 for(let y=2.02;y<3.10;y+=.047)rect(-.009,y,.009,y+.006,0xaec1bf,.032)
 rect(-.015,3.067,.015,3.146,0x637a7d,.046)
 rect(-.009,3.078,.009,3.112,0xd1dad9,.049)
 for(const s of [-1,1]){
  line(.01*s,2.69,.37*s,2.825,.005,0xd1dcd9,.01)
  line(.01*s,2.038,.321*s,2.038,.006,0x176d61,.011)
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
;
// The 3.6 tracksuit uses a separate indexed stream and shares campus depth.
const Track36=(()=>{
 const limited43=typeof navigator!=="undefined"&&(navigator.maxTouchPoints>0||navigator.deviceMemory<=4)
 let data,studio,mirror,failed=false,free43
 function closeFit(){
  cancelStock82()
  if(limited43)free43?.()
 }
 const kits={"bp":{"nv":197792,"ni":1020000,"mesh":"ffd42267d2acb04074c105b63ed653e0867630a733e01f4293a8a34c92a247c4","image":"bp-dd1160307720.jpg","jpgBytes":2354973,"jpg":"dd11603077200be37aaa5fe8b561ed493ce79c4396c07507313b96533b5e3b89","parts":[["bp-0a1b5b243cb5.bin",2097152,"0a1b5b243cb5a23bdf7faf15c5143e20d4a7f713ebb4613056ca2e398230577a"],["bp-b10ceaa9a32f.bin",2097152,"b10ceaa9a32f1ca5ed7e1883b2651c5c9014fa34dbe826e220316faa376e4a02"],["bp-83e66e23e63e.bin",218671,"83e66e23e63e9d1a3ba97e3baaafba8ac87e6df96c7993c68625a6567793c0eb"]],"face":null},"gt":{"nv":206455,"ni":1020000,"mesh":"f79c0773a93d6363c994b089f84e6e30111d25b30304d35a1e80beebbd120917","image":"gt-f13c502bd121.jpg","jpgBytes":2999349,"jpg":"f13c502bd121548814d1f95f0eaa4ddd5d493a808f3fed87d0fad337daed374a","parts":[["gt-c94f62d413a3.bin",2097152,"c94f62d413a3e9b82a2a3edfa14e8981a1fe6ef762329fd832206c53804b1bae"],["gt-89ad46b46fdf.bin",2097152,"89ad46b46fdf698b587d00fe0a98eee592ee341a20b4757052d0bb5fd599246c"],["gt-987d345342ff.bin",453258,"987d345342ff257695b475b23becd708f7516d33991d8cb450dd0d8509b27c07"]],"face":null},"gf":{"nv":215411,"ni":1020000,"mesh":"d845740c600d5c54ff28d48fec68bdf51987fffeb6f31bae07c4c4a8a6ea5b0b","image":"gf-5f33e25e52d3.jpg","jpgBytes":2257143,"jpg":"5f33e25e52d374fad42071a4caf08812a87588da6d257409c4f0a739ce1a60f3","parts":[["gf-a962960cbffc.bin",2097152,"a962960cbffce23987beb15ada1dac9836e871554e376ceab0e0f6348fbf195b"],["gf-589f47aa416a.bin",2097152,"589f47aa416ac635a51ba7a16ca72cccf95c8c27b3aabb56326abea711684a47"],["gf-9b34ff4ead21.bin",635319,"9b34ff4ead216bc1f9a92d69d6238e7f9f8b8b1e2f1f78d43edbcdf49abf95c5"]],"face":null},"gp":{"nv":1032780,"ni":5995362,"mesh":"5051a5fa28ea6ad028550e23305432b9454dd6c69425f37f5c29af6e1f537d48","image":"gp-43971b52d4e9.webp","jpgBytes":6472070,"jpg":"43971b52d4e987b44a2ddf221ac94619f0d6a78350dd552b0795c289705d04b3","parts":[["gp-e9f110c44f4a.bin",2097152,"e9f110c44f4a84408b55534a17ad70a3ad48fb6bfa95e84c443d66f671136353"],["gp-25767c9ac3a7.bin",2097152,"25767c9ac3a74ac6588a2a6ebc66f0057077c941e98a8bebe49a5693f1844585"],["gp-d91256e31aa3.bin",2097152,"d91256e31aa33d16bdba6b5c6ffd87db5141525ae04d45d4d3ac32597e786d59"],["gp-d58c3c7b1460.bin",2097152,"d58c3c7b1460e0e8dc7b066cc6120c1fe0877a362407181ef6c5704fa88e7cb4"],["gp-c8f1e48d2d6d.bin",2097152,"c8f1e48d2d6d3bbbd577f2ebec44d0fe0c2886495840ce5f5542f12fe238b384"],["gp-2414010f8468.bin",2097152,"2414010f8468fb57d70c9a3c2a3d831cdfc5d7057133379277702bba38a8b5ea"],["gp-4595f5a3fc0f.bin",2097152,"4595f5a3fc0f2b5ddfad5c05a9f6f6cd19ad31b76e736a670f101211718676b4"],["gp-abf79fb07f3a.bin",2097152,"abf79fb07f3aeba2627a434a98ca91f10b639c98c2ffdb706112f25411e2fd85"],["gp-6444a62b2d1c.bin",2097152,"6444a62b2d1c035e2e5535a679dcab2899789c9230a6764bf707aad8dce332ab"],["gp-8432a3441615.bin",2097152,"8432a3441615a37ab828a88ebacbf376762bb75abfd160b593319809aa30b60b"],["gp-8602dfa3b76a.bin",2097152,"8602dfa3b76ad78c2a42ffdaf7077bb2469b7d60cd3df52b6088c4c7d59f3ab5"],["gp-ed42fb7c94cf.bin",1832847,"ed42fb7c94cfb29ac15825a4a2e2423d1f11b5b2d0b381fd0e78b53a1a495334"]],"face":null},"bf":{"nv":1166495,"ni":6206811,"mesh":"074fdb62c412e7899510f01bfd2cc4fdbf428d52d1461e9e347752b20d4fa446","image":"bf-e536cafd84ff.webp","jpgBytes":6119000,"jpg":"e536cafd84ff6bf499f49203860cab4d728f8da63075743863a045d50717c077","parts":[["bt-fb48ccdeb14e.bin",2097152,"fb48ccdeb14e72d10b200362ea2074981c6adb361942f4a0fb5c003e24934778"],["bt-9f639b361bda.bin",2097152,"9f639b361bda2dde6f15da696a7429496071566d03326347bdbbe88a2db52f24"],["bt-d0e3b445c982.bin",2097152,"d0e3b445c982c396ccdac237f200670b186cfe7ea0aaccc1fc29ab8cf9e28f14"],["bt-d0ad936d5309.bin",2097152,"d0ad936d5309f9870d559b8015376e1faf3347a00ddb7d43a17f8c46be462573"],["bt-8ed26a56cd56.bin",2097152,"8ed26a56cd569295f4015e334d4bdf55410bf12b366c1576a26400d99bbf78e7"],["bt-e84da7102c12.bin",2097152,"e84da7102c1244bd97dafd7b3324d1debe6d0b675d1c4312db05305c388c9c80"],["bt-68fb1157c01b.bin",2097152,"68fb1157c01b4fb0ae9bf52d4a0aaab09b043481fd9340c37ff169fa4a23eb37"],["bt-975a39887ae7.bin",2097152,"975a39887ae7d08c482558949ace0f5b531617fa132d4f84880c4ee1ab960ede"],["bt-cf4853bf661a.bin",2097152,"cf4853bf661ac744b88a13bd7a542f67a6a4e93e4629c10189825ececff15843"],["bt-f9fff2141bad.bin",2097152,"f9fff2141bad3ed5aa15ec9194692f1549e61c9dc1048ec61e82153a1e762a86"],["bt-7a08ae08c70b.bin",2097152,"7a08ae08c70bd20e15822c7bf2e16cedfa0277218e0baf3ffb75ad99d86282f8"],["bt-a1fec62a6c31.bin",1663577,"a1fec62a6c315670c9fd9985370cbc45f595317b69956f55f62c490c6a9efc3b"],["bf-2356e045c6dc.bin",2097152,"2356e045c6dcd7b5e2c214657d21295694fb89620e3afe3e801b25acbaab994a"],["bf-313da150a3fa.bin",1119109,"313da150a3faf252e7dab01d0df69ad895b47bf9aa442df05b70b15dc29665a1"],["bf-97d58c841c96.bin",1949316,"97d58c841c96d9eac74c68a1d7c1e98b7b0408116ef689a184178af9fc3ca0a2"]],"face":["bf-c92b8da60d29.webp",6744292,"c92b8da60d29d8b63f7ac37d610ec0b257e5bb96f3fc41d4f0883a123f99e0e7"],"n":137394,"m":583743,"headCount":12},"bt":{"nv":1223646,"ni":6667821,"mesh":"084b3eac88583d1e7d053a7de1340405af706ded01189a6c6b77de6ff18d0e60","image":"bt-a17fb12aca91.webp","jpgBytes":6259422,"jpg":"a17fb12aca916efaa7642312975f0d02d9a87295d1e8733f522c9f98d0ab0381","parts":[["bt-fb48ccdeb14e.bin",2097152,"fb48ccdeb14e72d10b200362ea2074981c6adb361942f4a0fb5c003e24934778"],["bt-9f639b361bda.bin",2097152,"9f639b361bda2dde6f15da696a7429496071566d03326347bdbbe88a2db52f24"],["bt-d0e3b445c982.bin",2097152,"d0e3b445c982c396ccdac237f200670b186cfe7ea0aaccc1fc29ab8cf9e28f14"],["bt-d0ad936d5309.bin",2097152,"d0ad936d5309f9870d559b8015376e1faf3347a00ddb7d43a17f8c46be462573"],["bt-8ed26a56cd56.bin",2097152,"8ed26a56cd569295f4015e334d4bdf55410bf12b366c1576a26400d99bbf78e7"],["bt-e84da7102c12.bin",2097152,"e84da7102c1244bd97dafd7b3324d1debe6d0b675d1c4312db05305c388c9c80"],["bt-68fb1157c01b.bin",2097152,"68fb1157c01b4fb0ae9bf52d4a0aaab09b043481fd9340c37ff169fa4a23eb37"],["bt-975a39887ae7.bin",2097152,"975a39887ae7d08c482558949ace0f5b531617fa132d4f84880c4ee1ab960ede"],["bt-cf4853bf661a.bin",2097152,"cf4853bf661ac744b88a13bd7a542f67a6a4e93e4629c10189825ececff15843"],["bt-f9fff2141bad.bin",2097152,"f9fff2141bad3ed5aa15ec9194692f1549e61c9dc1048ec61e82153a1e762a86"],["bt-7a08ae08c70b.bin",2097152,"7a08ae08c70bd20e15822c7bf2e16cedfa0277218e0baf3ffb75ad99d86282f8"],["bt-a1fec62a6c31.bin",1663577,"a1fec62a6c315670c9fd9985370cbc45f595317b69956f55f62c490c6a9efc3b"],["bt-7e9a1146dc40.bin",2097152,"7e9a1146dc40905f33a6d5eeb989b5e1494e8f014994850a016a117ccc4dff86"],["bt-1d974008a86e.bin",2097152,"1d974008a86e88402ef3b19492b74eb2ef6e5603b244a7000187565e69510623"],["bt-f53dea12a9a6.bin",1327630,"f53dea12a9a6fbb5d357dca9890f379252e867cbe01fbed924f203abb527becd"]],"face":["bf-c92b8da60d29.webp",6744292,"c92b8da60d29d8b63f7ac37d610ec0b257e5bb96f3fc41d4f0883a123f99e0e7"],"n":191505,"m":1027473,"headCount":12}}
 const previousDraft81={"bp":["bp-1229a02ac35a.bin",454898,"1229a02ac35a6aca2a7dd39e511278e49b2a3880f1e746f4ad5961cf0ad100ab"],"gt":["gt-f065765ed712.bin",480022,"f065765ed712fa17a814674c09570fdef9f3d336581c33db6e7709015c9847cf"],"gf":["gf-592c82cd6611.bin",473870,"592c82cd661115674e880d466dc03221414106440ee4edce69e6f1168422951b"],"gp":["gp-64e9f02c9ee3.bin",460960,"64e9f02c9ee367be438589841a19be69f5a97add7b8d042f5f3137a2e077d410"],"bf":["bf-492ce0ad0727.bin",983909,"492ce0ad0727a45d0d4f259b44d5a59aa70be71c569a04d19e1fbdf94178ab51"],"bt":["bt-8e67f96afa08.bin",1310602,"8e67f96afa088514506439c010bf0da912d6573d9e1f30a0c7de60300af98f2e"]}
 const legacy81={"bp":[["bp-347dab0d0eee.bin",2097152,"347dab0d0eee1acc55f0fb419c5b7ad392fdfa906c0971d442089af66bd2aef7"],["bp-013e014d87b2.bin",2097152,"013e014d87b283a1811a09f8f8191f67fe8064b34cb906b229d4c9d4ec763944"],["bp-b066e0697c9e.bin",470659,"b066e0697c9ea8ee093b912623ba891d4e24834f7a4353fca6d01f5829c6c8a4"]],"gt":[["gt-7ddb0983ebbf.bin",2097152,"7ddb0983ebbf6b8645f2eb715219074bc8c1a139590da9f859665174990f2108"],["gt-ba6898ff1a97.bin",2097152,"ba6898ff1a9708d840aa5fad3a8945e11a1014020e3bc812230cb33c1d8526ff"],["gt-43a502d480ca.bin",722962,"43a502d480ca65f505a898bb64f950d70e1a2ac0aa2566b2f45b3ea89394d866"]],"gf":[["gf-07ea7809165a.bin",2097152,"07ea7809165a84f2b7b752246e34bae7457727dac7ffd58a27f1e77110104395"],["gf-0d45fd840d6c.bin",2097152,"0d45fd840d6c071790b8428072776fa30f7a82ed0e350ca647d326c64e556400"],["gf-5d9041f6c07f.bin",914714,"5d9041f6c07fdc4316edb0eb42e4b0b8a4396f0a79b20a60f614774e76515d1a"]],"gp":[["gp-f9f26ea9a613.bin",2097152,"f9f26ea9a6134fb76c4eaa3300ac2dd02735e3023f2479ff5289363d75e7abce"],["gp-6cab2cd84a0a.bin",2097152,"6cab2cd84a0a9f4275eb35b2b98c471480e6fd275618f0d170bc91b62a583632"],["gp-eb7d868a3b03.bin",2097152,"eb7d868a3b034bbfdb4469191fc31975125ff2f3c998a8b73852cdc7415ff8a2"],["gp-556a89d5eeb8.bin",2097152,"556a89d5eeb80b0ec1a67648695729bb7198402ba5b1c16c3420efc8f586c741"],["gp-7a5c5bc0a179.bin",2097152,"7a5c5bc0a17943519a2f8a91f0fbb76799c124eb9c89e70c9f3f5141105000d3"],["gp-eab42b9111cb.bin",2097152,"eab42b9111cb966e645822af621d50f0a493cafbd0826d86a8cdfca64a123ed5"],["gp-96c74b322ba9.bin",2097152,"96c74b322ba94cd19b16ee71cffcff370fd8b2aa5e860d1d57d485defa6ab068"],["gp-fe489485a2fb.bin",2097152,"fe489485a2fb16dc6211763737cb9e4a9caa35fc0946807227492a73a6c23044"],["gp-cac046f3f1f8.bin",2097152,"cac046f3f1f88e4c2ed9f5855396b8c7700df14a1e6971748bac6384f7e6b04e"],["gp-96dede560efc.bin",2097152,"96dede560efc53a35ec17edecfe204a0f4ca5213a7d028349efd0f5dbdd2553f"],["gp-c686bc2739a2.bin",2097152,"c686bc2739a269fb6f121f7e6dd734b42c2883dd21e0d34af19290df70743a99"],["gp-2ae9e1b3778b.bin",2097152,"2ae9e1b3778b4b5c448534afd2e19616a83f47c7fcabcdd88d0ecdb8d9ab6d71"],["gp-8457f56c1ea7.bin",2097152,"8457f56c1ea7bed160f369236e0e7bc2caecaf237c1ac8b9690973742b51bcf9"],["gp-d08e1929e18b.bin",287168,"d08e1929e18b49d63a2a9f6f953bd254827526b53a0378b430360ea537b680dc"]],"bt":[["bt-fb48ccdeb14e.bin",2097152,"fb48ccdeb14e72d10b200362ea2074981c6adb361942f4a0fb5c003e24934778"],["bt-9f639b361bda.bin",2097152,"9f639b361bda2dde6f15da696a7429496071566d03326347bdbbe88a2db52f24"],["bt-d0e3b445c982.bin",2097152,"d0e3b445c982c396ccdac237f200670b186cfe7ea0aaccc1fc29ab8cf9e28f14"],["bt-d0ad936d5309.bin",2097152,"d0ad936d5309f9870d559b8015376e1faf3347a00ddb7d43a17f8c46be462573"],["bt-8ed26a56cd56.bin",2097152,"8ed26a56cd569295f4015e334d4bdf55410bf12b366c1576a26400d99bbf78e7"],["bt-e84da7102c12.bin",2097152,"e84da7102c1244bd97dafd7b3324d1debe6d0b675d1c4312db05305c388c9c80"],["bt-38a47fb17f28.bin",2097152,"38a47fb17f289c55b6d6d0c075d430589a5bdcea8f076eb44f0075b54fbd5915"],["bt-0ef6cf030bd4.bin",2097152,"0ef6cf030bd42e5fb11254fce97d8d5d6ac245d822a032319b2c40d768bdcd56"],["bt-05a1b044b901.bin",2097152,"05a1b044b90198cd8054072f2836b279ffe08978203b2362c81f94ccf0de0fdb"],["bt-d71b6a8b7f36.bin",2097152,"d71b6a8b7f36ec56e6184a68603fa03773c451c7f22a8386ba075557e2dcc1c6"],["bt-1d83cd0efccf.bin",2097152,"1d83cd0efccf9823bf69e0990b2073befbe52f8e8d80dbbc062e5376f51be994"],["bt-6de2e22756d2.bin",2097152,"6de2e22756d2d283a5a9f52098b5ebac3071da402ce698ba3b71aeb5d88f2da7"],["bt-7fb490e857d1.bin",2059766,"7fb490e857d12c1c179b4c993a34ee4732756b975ab2bf8caed419b59e0fc699"]]}
 const key=s=>(s.girl?'g':'b')+s.kit[0]
 const active=s=>key(s)==='bt'||!!kits[key(s)]
 let diagnostic80='',resume80=false
 // Invalidate callbacks before aborting outstanding requests. Keep decoded
 // assets and verified cache entries for the restored renderer.
 function suspend80(){
  cancelStock82()
  generation++;stop41('');resume80=true
  globalThis.early44?.ctl.abort();delete globalThis.early44
  studio=free43=mirror=null
 }
 let selected='bt',generation=0
 const pending=new Map();let lastHead
 function select(s){
  const next=key(s)
  if(selected===next)return
  cancelStock82()
  stop41(next);resume80=false;diagnostic80="";if(detail56)globalThis.trace56=[];selected=next;generation++;failed=false;data=resident41.get(next)||drafts.get(next)||null
 }
 // Model axes: +Z forward, +X character left, Y measured from soles.
 // The shared rig runs once per pose. Both cameras, shadows and terrain use its footprints.
 const sat=t=>Math.max(0,Math.min(1,t))
 const ease=t=>sat(t)**2*(3-2*sat(t))
 function motion(s){
  const walk=s.walk,run=s.run,jump=s.jumping,sit=s.seat,fold=s.fold78??(sit?1:0)
  const pace=sat(run/Math.max(.001,walk))
  const beat=(s.phase/Math.PI+16)%1
  const stance=.55-.20*pace
  const flight=.034*run*Math.sin(Math.PI*sat((beat-.70)/.30))**2
  const contact=.5+.5*Math.cos(2*s.phase-.80)
  const drop=fold*(sit+.163-1.98)+(1-fold)*(
    walk*(-.030-.047*contact)+run*(-.028-.022*contact)+flight-.085*jump-(s.landing||0)-.59*(s.crouch||0))
  // Rest-space outsole extent relative to each ankle. The margin covers toe roll.
  const [heel,front,width]=({bt:[.207,.47,.15],bp:[.205,.46,.145],bf:[.19,.444,.144],
    gt:[.162,.468,.141],gp:[.158,.511,.138],gf:[.167,.418,.128]})[selected]
  const foot=side=>{
   const t=(s.phase/(Math.PI*2)+(side>0?.5:0)+8)%1
   const u=sat((t-stance)/(1-stance)),k=Math.sin(u*Math.PI)
   // A planted sole moves back by the distance travelled during support.
   const swing=t<stance?1-2*t/stance:2*ease(u)-1
   const drive=walk*swing-run*.23*k*(1-u)
   const stride=stance*(s.stairs?(s.tread77||14/12):1.35+.8*pace)
   const dz=drive*s.forward*stride+jump*(.10+.18*side)
   const drift=-s.side*drive*.152
   // Widen the leading foot for a side-step without crossing ankles.
   const x=side*((selected[0]==="g"?.196:selected==="bt"?.248:.233)-(selected[0]==="g"?.028:.043)*walk-.008*run+.137*Math.abs(s.side)*walk)+drift
   const z=fold*(s.bench?1.127:.903)+(1-fold)*(-.051+dz)
   const toe=(walk*.19+run*.34)*k*(1-u)-.092*walk*Math.sin(Math.PI*u**3)
   const lift=walk*k*(.139+(s.stairs?.228:0))+(s.stairs?.115:.185)*run*k*(1.31-u)+flight+jump*(.28+.13*side)
   let ground=0
   if(s.floorAt){
    // Sample both edges and the central line. Rotating about the ankle lowers
    // the toe when the heel comes up. Include that in the support height.
    const c=Math.cos(toe),sn=Math.sin(toe)
    let support=-Infinity
    for(const along of [-heel,-.095,.04,.158,.277,front-.064,front]){
     const across=along===front?.085:along<-.15?.102:width
     const f=z+along*c-.22*sn+Math.sign(along)*.07*Math.abs(sn)
     const offset=.22*(1-c)-Math.max(.012-heel,Math.min(front-.014,along))*sn
     for(const edge of [-across,0,across]){
      const y=s.floorAt(x+edge*side+.033*side*along,f)
      if(Number.isFinite(y))support=Math.max(support,y-offset)
     }
    }
    if(Number.isFinite(support))ground=support-s.base+(s.girl&&s.kit!=='polo'&&s.stairs?.006:0)
   }
   const y=.22+.010+lift+(jump?Math.max(0,ground):ground)
   const shoulder=Math.cos(2*Math.PI*(t+.023+.053*pace))*s.forward
   const arm=.042-.249*walk*shoulder-run*(.224+.092*shoulder)+jump*(.14-.20*side)
   const elbow=.14*walk+run*(.84-.096*shoulder)+.45*jump
   return {x,z,y,toe,arm:-.10*fold+(1-fold)*(arm+.38*(s.crouch||0)),elbow:.90*fold+(1-fold)*(elbow+.64*(s.crouch||0)),lift,ground}
  }
  const left=foot(1),right=foot(-1)
  return {left,right,drop}
 }
 const vs=`
 precision highp float;
 attribute vec3 pos,nor;
 attribute vec2 uv;
 uniform vec4 camera,dir,proj,model,gait,action,stepH,leftFoot,rightFoot,anglePair;
 varying vec3 normal;
 varying vec2 st;
 varying float distanceZ,hideHead,neckBlend; varying vec2 stitch; varying vec4 anchor;
 mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
 void main(){
  vec3 v=pos,n=nor;hideHead=0.;
  

  float side=sign(v.x),ax=abs(v.x),h=v.y;
  float walk=gait.x,run=gait.y,jump=gait.z,sit=gait.w;
  float phase=action.x;
  float shift=action.w;
  vec4 foot=side<0.?rightFoot:leftFoot;
  if(stepH.y==5.&&h>1.68){
   float w=smoothstep(-.18,.18,v.x);
   foot.yz=mix(rightFoot.yz,leftFoot.yz,w);
  }
  vec2 flex=side<0.?anglePair.zw:anglePair.xy;
  float wrist=1.-smoothstep(2.056,2.30,h);
  float arm=mix(smoothstep(.346,.413,ax),smoothstep(.378,.398,ax),wrist)
      *(1.-smoothstep(3.04,3.31,h))*smoothstep(1.66,1.693,h);
  if(stepH.y>.5){
   float boundary=mix(.438,.35,smoothstep(2.06,2.62,h));
   float feather=mix(.004,.086,smoothstep(2.46,2.86,h));
   if(stepH.y>1.5&&stepH.y<2.5)boundary=mix(.456,.351,clamp((h-1.94)*1.65,0.,1.));
   if(stepH.y==3.){
    boundary=mix(.444,.331,smoothstep(2.035,2.68,h));
    feather=mix(.009,.071,smoothstep(2.17,2.47,h));
   }
   if(stepH.y==4.){
    boundary=mix(.456,.293,smoothstep(2.16,2.68,h));
    feather=mix(.006,.067,smoothstep(2.63,2.90,h));
   }
   if(stepH.y==5.){
    boundary=clamp(.442-(h-2.15)*.302,.30,.514);
    feather=mix(.003,.082,smoothstep(2.39,2.82,h));
   }
   arm=smoothstep(boundary-feather,boundary+feather,ax)*smoothstep(1.45,1.53,h)*(1.-smoothstep(2.96,3.26,h));
  }
  float leg=(1.-smoothstep(1.67,2.00,h))*(1.-arm);
  if(camera.w<.5){
   if(stepH.y==5.&&h>1.64&&ax<.512){
    float skirt=smoothstep(1.64,1.74,h);
    // During a crouch carry the hem through the thigh rotation.
     // Blend toward the waist above the pleats, not across the leg opening.
     float bend=stepH.x*(1.-smoothstep(.43,.50,ax));
     leg=mix(leg*(1.-skirt*(.75*(1.-sit))),(1.-arm)*(1.-smoothstep(1.74,2.03,h)),(1.-sit)*bend);
   }
   if(leg>0.){
    // Rotate each shoe in its own ankle space, keeping the original trouser seam.
    float cuff=1.-smoothstep(.235,.57,h);
    vec2 pivot=vec2(side*(stepH.y>=3.?.196:stepH.y>0.?.233:.248),-.051);
    v.xz=pivot+rot(side*(stepH.y==0.?.158:0.)*cuff)*(v.xz-pivot);
    n.xz=rot(side*(stepH.y==0.?.158:0.)*cuff)*n.xz;
    vec2 ankle=foot.yz,hip=vec2(1.98+shift,0.);
    vec2 d=hip-ankle;
    vec2 knee=(hip+ankle)*.5+normalize(vec2(-d.y,d.x))*sqrt(max(.0001,.88*.88-dot(d,d)*.25));
    knee=mix(knee,vec2(max(hip.x,ankle.x+.806),.887),sit);
    float upper=clamp((h-.915)/.37,0.,1.),shoe=1.-smoothstep(.235,.40,h);
    vec2 low=mix(ankle,knee,(h-.22)/.88);
    vec2 high=mix(knee,hip,(h-1.10)/.88);
    float a=mix(atan(knee.y-ankle.y,knee.x-ankle.x),atan(hip.y-knee.y,hip.x-knee.x),upper);
    // Round the knee through the bend to avoid a sharp fold in the side stripes.
    vec2 center=mix(low,high,upper)+upper*(1.-upper)*.21*((ankle+hip)*.5-knee);
    vec2 axis=center+rot(a)*vec2(0.,v.z+.051*(1.-smoothstep(.4,1.3,h)));
    axis=mix(axis,ankle+rot(foot.w)*vec2(h-.22,v.z+.051),shoe);
    v.yz=mix(v.yz+vec2(shift,0.),axis,leg);
    if(stepH.y==5.&&sit>0.&&h>1.61&&ax<.515){
     float top=1.-smoothstep(1.725,2.23,h);
     float drape=smoothstep(1.61,1.715,h);
     vec2 cloth=vec2(1.98+shift+pos.z*.62+.016, .54*top+.26*pos.z);
     v.yz=mix(v.yz,cloth,top*drape*sit);
    }
    if(stepH.y==5.&&sit==0.&&ax<.50)v.z+=smoothstep(1.64,1.74,h)*(1.-smoothstep(1.74,2.,h))*(.14*jump+.05*run+stepH.x*.018);
    if(stepH.y==5.&&sit==0.&&ax<.50){
     float hem=smoothstep(1.55,1.64,h)*(1.-smoothstep(1.68,2.04,h))*(1.-smoothstep(.43,.50,ax));
     float front=smoothstep(.01,.17,pos.z);
     float flare=1.-smoothstep(1.67,2.2,h);
     vec2 cloth=vec2(h+shift+.07*front*flare,pos.z+(.03+.05*front)*flare);
     v.yz=mix(v.yz,cloth,stepH.x*smoothstep(1.565,1.654,h)*(1.-smoothstep(.435,.5,ax)));
     // Smooth the joined front pleats across the two leg transforms.
     float panel=smoothstep(1.647,1.69,h)*(1.-smoothstep(1.76,2.01,h))*(1.-smoothstep(.39,.49,ax));
     float raised=clamp(max(leftFoot.y,rightFoot.y)*1.35,0.,1.);
     float carry=panel*smoothstep(.138,.218,pos.z)*max(walk,jump)*(1.-stepH.x);
     vec2 skirtPos=vec2(h+shift+.036*run+.055*jump+.041*raised,pos.z+.073*walk+.038*run+.116*jump+.081*raised);
     v.yz=mix(v.yz,skirtPos,carry);
     // Keep the rear folds together in flight (A6 Blender rear group).
     float rear=smoothstep(.085,.185,-pos.z)*(1.-smoothstep(.38,.49,ax))*smoothstep(1.54,1.665,h)*(1.-smoothstep(1.86,2.02,h));
     v.yz=mix(v.yz,vec2(h+shift,pos.z),rear*jump*(1.-stepH.x));
     float inside=smoothstep(1.29,1.48,h)*(1.-smoothstep(1.657,1.71,h))*(1.-smoothstep(.37,.43,ax));
     v.z-=inside*max(0.,v.z-(.285+.082*raised+.072*jump))*max(walk,jump);
     v.z+=hem*front*(.035*run);
    }
    n.yz=rot(leg*mix(a,foot.w,shoe))*n.yz;
    v.x+=leg*(foot.x-pivot.x)*(1.-smoothstep(.32,1.86,h));
   }else v.y+=shift;
   if(arm>0.){
    // Rotate forearm around the bent elbow, then carry it with the upper arm.
    vec2 shoulder=vec2(3.068+shift,-.035),elbow=vec2(2.533+shift,-.058);
    float f=flex.y*(1.-smoothstep(2.395,2.65,h))*arm;
    v.yz=elbow+rot(-f)*(v.yz-elbow);
    v.yz=shoulder+rot(-flex.x*arm)*(v.yz-shoulder);
    n.yz=rot(-flex.x*arm-f)*n.yz;
    v.x+=arm*side*(.017*wrist-sit*(stepH.y>.5?.142*(1.-smoothstep(1.96,2.64,h)):.155*wrist)+.019*walk+.048*jump+.025*run-.047*run*wrist);
   }
   float above=smoothstep(1.83,3.04,h);
   float twist=(.06*walk+.033*run)*cos(phase+.19)*action.y*(1.-smoothstep(3.06,3.48,h));
   v.xz=rot(twist*above)*v.xz;
   n.xz=rot(twist*above)*n.xz;
   v.x+=(.033*walk-.017*run)*sin(phase)*smoothstep(.3,2.2,h);
   v.z+=max(h-2.,0.)*((.027*walk+.136*run)*action.y+.056*jump);
   // Keep the weight over the supporting foot through the squat.
   v.z-=stepH.x*.129*smoothstep(.37,1.95,h);
   v.z+=stepH.x*.388*smoothstep(1.9,3.37,h);
   v.y+=stepH.z*.009*smoothstep(2.1,3.4,h);
   if(proj.w>.5){
    hideHead=h;
    v.z-=stepH.w;
   }
  }
  v.xz=rot(-model.w)*(-v.xz);
  n.xz=rot(-model.w)*(-n.xz);
  stitch=vec2(-1.);
  neckBlend=0.;
  anchor=vec4(pos,stepH.y==0.?2.:stepH.y); st=uv;
  if(camera.w>.5){
   normal=n;
   gl_Position=vec4(v.x*proj.x,(v.y-proj.z)*proj.y,-v.z*.8,1.);
   distanceZ=0.;
  }else{
   normal=vec3(n.x*dir.x-n.z*dir.y,n.y,n.x*dir.y+n.z*dir.x);
   vec3 p=v+model.xyz-camera.xyz;
   float back=dot(p.xz,dir.yx);
   distanceZ=-back*dir.w-p.y*dir.z;
   gl_Position=vec4(vec2(p.x*dir.x-p.z*dir.y,p.y*dir.w-back*dir.z)*proj.xy,distanceZ-2.*proj.z,distanceZ);
  }
 }`
 const material76={"bp":"\n   if(hideHead>3.20)discard;vec3 N=normalize(normal);\n   vec3 albedo=texture2D(cloth,separateFace?vec2(st.x*2.,st.y):st).rgb;\n   if(separateFace && st.x>.5)albedo=texture2D(letters,vec2(st.x*2.-1.,st.y),-2.35).rgb;\n   if(anchor.w==3.){\n    float y=anchor.y,x=abs(anchor.x),z=anchor.z;\n    float tissue=smoothstep(.40,.78,albedo.r)*smoothstep(.05,.16,albedo.r-albedo.b);\n    if(y>3.30){\n     float fringe=smoothstep(.252,.259,z+.99*x*x+max(0.,3.741-y)*.27*smoothstep(.044,.079,x))*smoothstep(3.659,3.682,y);\n     float outer=smoothstep(.158,.178,x)*smoothstep(.116,.163,z)*smoothstep(3.616,3.676,y);\n     float lock=smoothstep(.161,.167,x)*smoothstep(.096,.114,z)*(1.-smoothstep(.13,.17,z))*smoothstep(3.575,3.615,y)*(1.-smoothstep(3.672,3.71,y));\n     float back=(1.-smoothstep(-.052,-.028,z))*smoothstep(.09,.108,x)*smoothstep(3.324,3.375,y);\n     float hair=max(fringe,max(lock,back))*smoothstep(.215,.49,albedo.r);\n     albedo=mix(albedo,vec3(.111,.074,.070)+.055*albedo.r,hair);\n     float tone=tissue*(1.-hair)*(1.-smoothstep(3.465,3.525,y)*(1.-smoothstep(.125,.159,x)));\n     albedo=mix(albedo,vec3(.91,.734,.695)+(albedo-vec3(.925,.716,.668))*.54,tone*.68);\n    }else if(x>.32 && y>1.1 && y<2.0){\n     albedo=mix(albedo,vec3(.91,.73,.688)+.65*(albedo-vec3(.938,.70,.65)),tissue*.73);\n    }\n   }\n\n\n   // Local rest-space material corrections. Keep mask fixed through animation.\n   if(anchor.w>3.5 && anchor.y>3.34 && anchor.y<3.68){\n    vec3 q=anchor.xyz;\n    float x=q.x, y=q.y, z=q.z;\n    if(anchor.w<4.5){\n     float line=smoothstep(.062,.088,x)*(1.-smoothstep(.115,.143,x))*(1.-smoothstep(-.005,.006,z))*smoothstep(3.35,3.39,y)*(1.-smoothstep(3.51,3.55,y));\n     albedo=mix(albedo,vec3(.161,.108,.105)+.028*albedo.r,line);\n    }else{\n     x=abs(x); float neck=smoothstep(.06,.09,x)*(1.-smoothstep(.117,.149,x))*(1.-smoothstep(.034,.061,z))*smoothstep(3.35,3.4,y)*(1.-smoothstep(3.497,3.535,y))*smoothstep(.28,.58,albedo.r);\n     albedo=mix(albedo,vec3(.928,.706,.664)-vec3(.10)*smoothstep(.0,.06,-z),neck);\n     float spot=1.-smoothstep(.55,1.,length((q-vec3(.13,3.495,.083))/vec3(.017,.021,.022)));\n     albedo=mix(albedo,vec3(.909,.697,.658),spot);\n     float ear=(1.-smoothstep(.69,1.,length((q-vec3(.163,3.602,.056))/vec3(.043,.06,.033))))*(1.-smoothstep(.21,.69,albedo.r));\n     albedo=mix(albedo,vec3(.69,.39,.32)+albedo*.20,ear);\n    }\n   }\n\n\n   if(anchor.w>.5 && anchor.w<2.5 && anchor.y>3.32){\n    vec3 q=anchor.xyz;\n    float redness=smoothstep(.22,.52,albedo.r-albedo.g)*smoothstep(.45,.87,albedo.r);\n    float eye=smoothstep(3.53,3.57,q.y)*(1.-smoothstep(3.68,3.72,q.y))*smoothstep(.08,.14,q.z);\n    albedo=mix(albedo,vec3(.685,.47,.424)+.23*albedo.g,redness*eye*.89);\n\n   }\n\n   \n\n\n   if(abs(anchor.w-2.)<.25){\n    float x=abs(anchor.x),y=anchor.y;\n    float bare=max(smoothstep(3.25,3.37,y),smoothstep(.34,.41,x)*smoothstep(1.38,1.51,y)*(1.-smoothstep(1.88,2.04,y)));\n    float skin59=bare*smoothstep(.40,.72,albedo.r)*smoothstep(.06,.17,albedo.r-albedo.b);\n    albedo+=skin59*vec3(.008,.018,.019);\n    float mouth=length(vec2(x/.062,(y-3.502)/.015));\n    albedo+=vec3(.004,-.022,-.017)*(1.-smoothstep(.65,1.14,mouth))*smoothstep(.16,.21,anchor.z);\n   }\n   if(abs(anchor.w-4.)<.25){\n    vec3 q=anchor.xyz;\n    float e=length((vec2(abs(q.x),q.y)-vec2(.083,3.649))/vec2(.068,.044));\n    float weight=(1.-smoothstep(.8,1.24,e))*smoothstep(.083,.146,q.z);\n    float red=smoothstep(.112,.39,albedo.r-albedo.g)*smoothstep(.25,.57,albedo.r);\n    albedo=mix(albedo,vec3(.73,.518,.475)+vec3(.17,.29,.28)*albedo.g,weight*red*.80);\n   \n    float iris=length((vec2(abs(q.x),q.y)-vec2(.081,3.651))/vec2(.027,.026));\n    float ring=smoothstep(.26,.72,iris)*(1.-smoothstep(.80,1.06,iris));\n    albedo+=vec3(.121,.066,.034)*ring*weight*(1.-smoothstep(.15,.37,albedo.r))*smoothstep(3.647,3.663,3.655+(3.652-q.y));\n   }\n   if(abs(anchor.w-2.)<.25){\n    vec3 a=anchor.xyz;\n    float skin=smoothstep(.22,.54,albedo.r)*smoothstep(.048,.15,albedo.r-albedo.b);\n    if(st.x>.5) {\n     albedo+=vec3(.137,.13,.131)*skin;\n     vec2 iris61=vec2(abs(a.x)-.076,a.y-3.648);\n     float e=length(iris61/vec2(.044,.022));\n     float eye=(1.-smoothstep(.84,1.17,e))*smoothstep(.145,.175,a.z);\n     float dark=1.-smoothstep(.18,.38,albedo.r);\n     float iris=1.-smoothstep(.012,.018,length(iris61));\n     albedo+=eye*iris*dark*vec3(.102,.065,.038)*(1.-smoothstep(-.008,.002,iris61.y));\n     albedo=mix(albedo,vec3(.99,.963,.93),.87*eye*(1.-smoothstep(.0017,.0042,length(iris61-vec2(-.005,.004)))));\n     albedo.gb+=eye*smoothstep(.16,.35,albedo.r-albedo.g)*vec2(.052,.049);\n     float white=smoothstep(.44,.71,albedo.r)*(1.-smoothstep(.057,.14,albedo.r-albedo.b));\n     albedo=mix(albedo,vec3(.986,.969,.953),.55*eye*white);\n     \n    }\n    float ring=3.376+.038*(1.-smoothstep(-.112,.013,a.z));\n    float band=(1.-smoothstep(.009,.062,abs(a.y-ring)))*(1.-smoothstep(.102,.132,a.z));\n    albedo=mix(albedo,vec3(.944,.766,.701),band*(1.-smoothstep(.012,.04,abs(a.y-ring))*(1.-skin*.88)));\n   }\n\n   if(abs(anchor.w-4.)<.25){\n    vec3 a=anchor.xyz;float ax=abs(a.x);\n    float rear=(1.-smoothstep(-.025,.012,a.z))*smoothstep(.05,.078,ax)*smoothstep(3.225,3.32,a.y)*(1.-smoothstep(3.568,3.584,a.y));\n    float fringe=smoothstep(.155,.176,ax)*smoothstep(.056,.09,a.z)*smoothstep(3.60,3.625,a.y)*smoothstep(.213,.239,a.z+ax*ax*2.9)*(1.-smoothstep(3.7,3.74,a.y));\n    float loose=smoothstep(.162,.177,ax)*smoothstep(.069,.085,a.z)*smoothstep(3.554,3.58,a.y)*(1.-smoothstep(3.65,3.68,a.y));\n    fringe=max(fringe,loose);\n    float crimson=smoothstep(.16,.31,albedo.r-albedo.g)*smoothstep(.13,.16,ax)*smoothstep(3.635,3.65,a.y);\n    fringe=max(fringe,crimson);\n    vec3 hair=vec3(.14,.091,.083)+.061*albedo.r;\n    albedo=mix(albedo,hair,max(rear,fringe)*smoothstep(.11,.22,albedo.r));\n   }\n   if(abs(anchor.w-1.)<.25){\n    vec3 a=anchor.xyz;\n    vec2 q=vec2(a.x-sign(a.x)*.0807,a.y-3.6280);\n    float local=(1.-smoothstep(.93,1.28,length(q/vec2(.043,.023))))*smoothstep(.124,.166,a.z);\n    float skin=smoothstep(.055,.195,albedo.r-albedo.b)*smoothstep(.40,.63,albedo.r);\n    albedo=mix(albedo,vec3(.875,.626,.557)+.36*(albedo.g-.53),skin*local*.49);\n    float white=(1.-smoothstep(.038,.155,albedo.r-albedo.b))*smoothstep(.47,.79,albedo.g);\n    albedo=mix(albedo,vec3(.845,.822,.803),white*local*.63);\n    float lid=(1.-smoothstep(.004,.010,abs(q.y+.019-.005*pow(min(1.,abs(q.x)/.033),2.))))*(1.-smoothstep(.025,.042,abs(q.x)));\n    albedo=mix(albedo,vec3(.92,.689,.603),lid*local*skin*.49);\n    vec2 iris=q/vec2(.0165,.0158);\n    float radius=length(iris);\n    float pigment=(1.-smoothstep(.36,.65,albedo.r))*(1.-smoothstep(.97,1.12,radius));\n    float top=(1.-smoothstep(.006,.0105,q.y))*smoothstep(-.0165,-.0133,q.y);\n    float edge=1.-smoothstep(.91,1.,radius);\n    float brown=smoothstep(.36,.57,radius)*(1.-smoothstep(.75,.99,radius))*(1.-smoothstep(-.85,.65,iris.y)*.8);\n    vec3 shade=vec3(.087,.057,.052)+brown*vec3(.31,.158,.079)+.12*albedo.rgb;\n    shade+=vec3(.82,.84,.83)*(1.-smoothstep(.068,.158,length(iris-vec2(-.282,.28))));\n    albedo=mix(albedo,shade,local*max(edge*top,pigment*.91));\n   }\n\n\n   float key=max(dot(N,normalize(vec3(.55,.69,.63))),0.);\n   float fill=max(dot(N,normalize(vec3(-.76,.16,.5))),0.);\n   float rim=pow(1.-abs(clamp(N.z,-1.,1.)),3.)*max(N.y+.35,0.);\n   vec3 rgb=albedo*(vec3(.749,.762,.79)+vec3(.318,.291,.273)*key+.151*fill+.044*N.y)+.062*rim;\n   float skin=smoothstep(.02,.095,albedo.r-albedo.b)*smoothstep(.3,.58,albedo.r);\n   rgb=mix(rgb,vec3(.875,.69,.634)*(.93+.08*key),.79*neckBlend*skin);\n   gl_FragColor=vec4(rgb,1.);\n  ","gt":"\n   if(hideHead>3.20)discard;vec3 N=normalize(normal);\n   vec3 albedo=texture2D(cloth,separateFace?vec2(st.x*2.,st.y):st).rgb;\n   if(separateFace && st.x>.5)albedo=texture2D(letters,vec2(st.x*2.-1.,st.y),-2.35).rgb;\n   if(anchor.w==3.){\n    float y=anchor.y,x=abs(anchor.x),z=anchor.z;\n    float tissue=smoothstep(.40,.78,albedo.r)*smoothstep(.05,.16,albedo.r-albedo.b);\n    if(y>3.30){\n     float fringe=smoothstep(.252,.259,z+.99*x*x+max(0.,3.741-y)*.27*smoothstep(.044,.079,x))*smoothstep(3.659,3.682,y);\n     float outer=smoothstep(.158,.178,x)*smoothstep(.116,.163,z)*smoothstep(3.616,3.676,y);\n     float lock=smoothstep(.161,.167,x)*smoothstep(.096,.114,z)*(1.-smoothstep(.13,.17,z))*smoothstep(3.575,3.615,y)*(1.-smoothstep(3.672,3.71,y));\n     float back=(1.-smoothstep(-.052,-.028,z))*smoothstep(.09,.108,x)*smoothstep(3.324,3.375,y);\n     float hair=max(fringe,max(lock,back))*smoothstep(.215,.49,albedo.r);\n     albedo=mix(albedo,vec3(.111,.074,.070)+.055*albedo.r,hair);\n     float tone=tissue*(1.-hair)*(1.-smoothstep(3.465,3.525,y)*(1.-smoothstep(.125,.159,x)));\n     albedo=mix(albedo,vec3(.91,.734,.695)+(albedo-vec3(.925,.716,.668))*.54,tone*.68);\n    }else if(x>.32 && y>1.1 && y<2.0){\n     albedo=mix(albedo,vec3(.91,.73,.688)+.65*(albedo-vec3(.938,.70,.65)),tissue*.73);\n    }\n   }\n\n\n   // Local rest-space material corrections. Keep mask fixed through animation.\n   if(anchor.w>3.5 && anchor.y>3.34 && anchor.y<3.68){\n    vec3 q=anchor.xyz;\n    float x=q.x, y=q.y, z=q.z;\n    if(anchor.w<4.5){\n     float line=smoothstep(.062,.088,x)*(1.-smoothstep(.115,.143,x))*(1.-smoothstep(-.005,.006,z))*smoothstep(3.35,3.39,y)*(1.-smoothstep(3.51,3.55,y));\n     albedo=mix(albedo,vec3(.161,.108,.105)+.028*albedo.r,line);\n    }else{\n     x=abs(x); float neck=smoothstep(.06,.09,x)*(1.-smoothstep(.117,.149,x))*(1.-smoothstep(.034,.061,z))*smoothstep(3.35,3.4,y)*(1.-smoothstep(3.497,3.535,y))*smoothstep(.28,.58,albedo.r);\n     albedo=mix(albedo,vec3(.928,.706,.664)-vec3(.10)*smoothstep(.0,.06,-z),neck);\n     float spot=1.-smoothstep(.55,1.,length((q-vec3(.13,3.495,.083))/vec3(.017,.021,.022)));\n     albedo=mix(albedo,vec3(.909,.697,.658),spot);\n     float ear=(1.-smoothstep(.69,1.,length((q-vec3(.163,3.602,.056))/vec3(.043,.06,.033))))*(1.-smoothstep(.21,.69,albedo.r));\n     albedo=mix(albedo,vec3(.69,.39,.32)+albedo*.20,ear);\n    }\n   }\n\n\n   if(anchor.w>.5 && anchor.w<2.5 && anchor.y>3.32){\n    vec3 q=anchor.xyz;\n    float redness=smoothstep(.22,.52,albedo.r-albedo.g)*smoothstep(.45,.87,albedo.r);\n    float eye=smoothstep(3.53,3.57,q.y)*(1.-smoothstep(3.68,3.72,q.y))*smoothstep(.08,.14,q.z);\n    albedo=mix(albedo,vec3(.685,.47,.424)+.23*albedo.g,redness*eye*.89);\n\n   }\n\n   \n\n\n   if(abs(anchor.w-2.)<.25){\n    float x=abs(anchor.x),y=anchor.y;\n    float bare=max(smoothstep(3.25,3.37,y),smoothstep(.34,.41,x)*smoothstep(1.38,1.51,y)*(1.-smoothstep(1.88,2.04,y)));\n    float skin59=bare*smoothstep(.40,.72,albedo.r)*smoothstep(.06,.17,albedo.r-albedo.b);\n    albedo+=skin59*vec3(.008,.018,.019);\n    float mouth=length(vec2(x/.062,(y-3.502)/.015));\n    albedo+=vec3(.004,-.022,-.017)*(1.-smoothstep(.65,1.14,mouth))*smoothstep(.16,.21,anchor.z);\n   }\n   if(abs(anchor.w-4.)<.25){\n    vec3 q=anchor.xyz;\n    float e=length((vec2(abs(q.x),q.y)-vec2(.083,3.649))/vec2(.068,.044));\n    float weight=(1.-smoothstep(.8,1.24,e))*smoothstep(.083,.146,q.z);\n    float red=smoothstep(.112,.39,albedo.r-albedo.g)*smoothstep(.25,.57,albedo.r);\n    albedo=mix(albedo,vec3(.73,.518,.475)+vec3(.17,.29,.28)*albedo.g,weight*red*.80);\n   \n    float iris=length((vec2(abs(q.x),q.y)-vec2(.081,3.651))/vec2(.027,.026));\n    float ring=smoothstep(.26,.72,iris)*(1.-smoothstep(.80,1.06,iris));\n    albedo+=vec3(.121,.066,.034)*ring*weight*(1.-smoothstep(.15,.37,albedo.r))*smoothstep(3.647,3.663,3.655+(3.652-q.y));\n   }\n   if(abs(anchor.w-2.)<.25){\n    vec3 a=anchor.xyz;\n    float skin=smoothstep(.22,.54,albedo.r)*smoothstep(.048,.15,albedo.r-albedo.b);\n    if(st.x>.5) {\n     albedo+=vec3(.137,.13,.131)*skin;\n     vec2 iris61=vec2(abs(a.x)-.076,a.y-3.648);\n     float e=length(iris61/vec2(.044,.022));\n     float eye=(1.-smoothstep(.84,1.17,e))*smoothstep(.145,.175,a.z);\n     float dark=1.-smoothstep(.18,.38,albedo.r);\n     float iris=1.-smoothstep(.012,.018,length(iris61));\n     albedo+=eye*iris*dark*vec3(.102,.065,.038)*(1.-smoothstep(-.008,.002,iris61.y));\n     albedo=mix(albedo,vec3(.99,.963,.93),.87*eye*(1.-smoothstep(.0017,.0042,length(iris61-vec2(-.005,.004)))));\n     albedo.gb+=eye*smoothstep(.16,.35,albedo.r-albedo.g)*vec2(.052,.049);\n     float white=smoothstep(.44,.71,albedo.r)*(1.-smoothstep(.057,.14,albedo.r-albedo.b));\n     albedo=mix(albedo,vec3(.986,.969,.953),.55*eye*white);\n     \n    }\n    float ring=3.376+.038*(1.-smoothstep(-.112,.013,a.z));\n    float band=(1.-smoothstep(.009,.062,abs(a.y-ring)))*(1.-smoothstep(.102,.132,a.z));\n    albedo=mix(albedo,vec3(.944,.766,.701),band*(1.-smoothstep(.012,.04,abs(a.y-ring))*(1.-skin*.88)));\n   }\n\n   if(abs(anchor.w-4.)<.25){\n    vec3 a=anchor.xyz;float ax=abs(a.x);\n    float rear=(1.-smoothstep(-.025,.012,a.z))*smoothstep(.05,.078,ax)*smoothstep(3.225,3.32,a.y)*(1.-smoothstep(3.568,3.584,a.y));\n    float fringe=smoothstep(.155,.176,ax)*smoothstep(.056,.09,a.z)*smoothstep(3.60,3.625,a.y)*smoothstep(.213,.239,a.z+ax*ax*2.9)*(1.-smoothstep(3.7,3.74,a.y));\n    float loose=smoothstep(.162,.177,ax)*smoothstep(.069,.085,a.z)*smoothstep(3.554,3.58,a.y)*(1.-smoothstep(3.65,3.68,a.y));\n    fringe=max(fringe,loose);\n    float crimson=smoothstep(.16,.31,albedo.r-albedo.g)*smoothstep(.13,.16,ax)*smoothstep(3.635,3.65,a.y);\n    fringe=max(fringe,crimson);\n    vec3 hair=vec3(.14,.091,.083)+.061*albedo.r;\n    albedo=mix(albedo,hair,max(rear,fringe)*smoothstep(.11,.22,albedo.r));\n   }\n{\n vec3 q=anchor.xyz;\n float flesh=smoothstep(.36,.74,albedo.r)*smoothstep(.021,.101,albedo.r-albedo.b);\n float face=smoothstep(3.24,3.5,q.y)*smoothstep(-.09,.025,q.z);\n float lip=smoothstep(.235,.36,albedo.r-albedo.g);\n albedo+=vec3(-.015,-.057,-.081)*flesh*face*(1.-.85*lip);\n}\n{vec3 p=anchor.xyz;\n  float inner=1.-smoothstep(.003,.010,length(p.xy*vec2(sign(p.x),1.)-vec2(.049,3.636)));\n  albedo=mix(albedo,vec3(.863,.556,.478),inner*smoothstep(.16,.19,p.z)*.82);\n  }\n{vec3 p=anchor.xyz;float a=abs(p.x),y=p.y,z=p.z;\n vec3 hair69=vec3(.126,.088,.080)+.044*min(albedo.r,.24);\n \n  float wisps=smoothstep(.149,.163,a)*smoothstep(3.564,3.602,y)*(1.-smoothstep(.093,.106,z))*smoothstep(.047,.06,z);\n  float bang=smoothstep(.209,.218,z)*smoothstep(.09,.103,a)*smoothstep(3.669,3.676,y);\n  float crown=smoothstep(.244,.253,z+a*a*1.38)*smoothstep(3.656,3.674,y);\n  float temple=smoothstep(.163,.176,a)*smoothstep(3.625,3.633,y)*(1.-smoothstep(.10,.153,z));\n  float t=max(max(wisps*(1.-smoothstep(.48,.81,albedo.r)),bang),max(crown*(1.-smoothstep(.42,.78,albedo.r)),temple));\n  albedo=mix(albedo,hair69,t*smoothstep(.152,.30,albedo.r));\n  float sideburn=smoothstep(.151,.16,a)*smoothstep(.059,.069,z)*(1.-smoothstep(.077,.086,z))*smoothstep(3.572,3.599,y)*(1.-smoothstep(3.63,3.652,y));\n  albedo=mix(albedo,hair69,sideburn*(1.-smoothstep(.62,.86,albedo.r)));\n  float corner=1.-smoothstep(.004,.012,length(vec2(a-.048,y-3.636)));\n  albedo=mix(albedo,vec3(.921,.735,.687),corner*smoothstep(.182,.20,z)*.74);\n  float lower=1.-smoothstep(.0015,.006,abs(y-3.623-.16*(a-.083)));\n  float ring=lower*smoothstep(.046,.064,a)*(1.-smoothstep(.093,.106,a))*smoothstep(.173,.20,z);\n  albedo=mix(albedo,vec3(.905,.664,.582),ring*.93);\n  }\n   float key=max(dot(N,normalize(vec3(.55,.69,.63))),0.);\n   float fill=max(dot(N,normalize(vec3(-.76,.16,.5))),0.);\n   float rim=pow(1.-abs(clamp(N.z,-1.,1.)),3.)*max(N.y+.35,0.);\n   vec3 rgb=albedo*(vec3(.749,.762,.79)+vec3(.318,.291,.273)*key+.151*fill+.044*N.y)+.062*rim;\n   float skin=smoothstep(.02,.095,albedo.r-albedo.b)*smoothstep(.3,.58,albedo.r);\n   rgb=mix(rgb,vec3(.875,.69,.634)*(.93+.08*key),.79*neckBlend*skin);\n {vec3 p=anchor.xyz; float a=abs(p.x), y=p.y, z=p.z;\n  float arch=3.67-6.*(a-.082)*(a-.082);\n  float upper=smoothstep(.002,.008,y-arch)*(1.-smoothstep(.011,.02,y-arch))*smoothstep(.042,.064,a)*(1.-smoothstep(.11,.127,a))*smoothstep(.177,.2,z);\n  rgb=mix(rgb,vec3(.975,.756,.684),upper*.71*smoothstep(.34,.78,albedo.r));\n  float line=3.624+4.1*(a-.075)*(a-.075);\n  float lower=(1.-smoothstep(.001,.005,abs(y-line)))*smoothstep(.045,.063,a)*(1.-smoothstep(.091,.109,a))*smoothstep(.17,.2,z);\n  rgb=mix(rgb,vec3(.922,.682,.605),lower*.8);\n  float stray=smoothstep(.173,.191,a)*smoothstep(3.644,3.66,y)*(1.-smoothstep(.074,.102,z));\n  rgb=mix(rgb,vec3(.13,.092,.085),stray*smoothstep(.231,.48,albedo.r));\n  }\n {vec3 p=anchor.xyz;float a=abs(p.x),y=p.y,z=p.z;\n  float d=a-.082;\n  float hi=3.664+.085*d-11.7*d*d;\n  float lo=3.628+.15*d+7.5*d*d;\n  float w=smoothstep(.026,.047,a)*(1.-smoothstep(.116,.135,a))*smoothstep(.156,.19,z);\n  float top=smoothstep(.000,.004,y-hi)*(1.-smoothstep(.010,.023,y-hi));\n  float lower=(1.-smoothstep(-.0008,.0012,y-lo))*smoothstep(-.014,-.004,y-lo);\n  vec3 base=vec3(.987,.782,.716);\n  rgb=mix(rgb,base-vec3(.065,.17,.157)*exp(-abs(y-hi)/.007),w*top*.89);\n  rgb=mix(rgb,base-vec3(.052,.165,.139)*exp(-abs(y-lo)/.005),w*lower*.88);\n  float corner=(1.-smoothstep(.004,.013,length(vec2(a-.043,y-3.638))))*smoothstep(.18,.20,z);\n  rgb=mix(rgb,vec3(.955,.762,.707),corner*.96);\n  }\n {vec3 p=anchor.xyz;\n  float a=abs(p.x),d=a-.049;\n  float h=3.6435+1.23*d-17.*d*d;\n  float m=smoothstep(.179,.193,p.z)*smoothstep(.033,.046,a)*(1.-smoothstep(.058,.074,a))*smoothstep(3.630,3.639,p.y)*(1.-smoothstep(3.664,3.673,p.y));\n  float t=p.y-h;\n  vec3 lid=mix(vec3(.846,.52,.445),vec3(.995,.778,.705),smoothstep(.001,.009,t));\n  float gap=smoothstep(.046,.055,a)*smoothstep(3.632,3.638,p.y);\n  vec3 under=mix(vec3(.972,.776,.718),vec3(.959,.924,.918),gap);\n  vec3 color=mix(under,lid,smoothstep(-.002,.002,t));\n  float liner=(1.-smoothstep(.0001,.0023+.0015*smoothstep(.049,.065,a),abs(t+.0008)))*smoothstep(.046,.055,a);\n  m*=1.-smoothstep(.004,.012,abs(t));\n  float rad=length(vec2(a-.081,p.y-3.649));\n  m*=max(1.-smoothstep(.056,.061,a),max(smoothstep(-.005,-.001,t),smoothstep(.020,.023,rad)));\n  color=mix(color,vec3(.134,.066,.056),(1.-smoothstep(.018,.021,rad))*(1.-smoothstep(-.003,.0,t)));\n  \n  rgb=mix(rgb,mix(color,vec3(.091,.046,.043),liner),m);\n  float bottom=3.628+.13*(a-.081)+7.0*(a-.081)*(a-.081);\n  float edge=smoothstep(.045,.060,a)*(1.-smoothstep(.108,.123,a))*smoothstep(.165,.192,p.z)*smoothstep(-.009,-.003,p.y-bottom)*(1.-smoothstep(-.001,.001,p.y-bottom));\n  rgb=mix(rgb,vec3(.966,.715,.644),edge*.83);\n  }\n   gl_FragColor=vec4(rgb,1.);\n  ","gf":"\n   if(hideHead>3.20)discard;vec3 N=normalize(normal);\n   vec3 albedo=texture2D(cloth,separateFace?vec2(st.x*2.,st.y):st).rgb;\n   if(separateFace && st.x>.5)albedo=texture2D(letters,vec2(st.x*2.-1.,st.y),-2.35).rgb;\n   if(anchor.w==3.){\n    float y=anchor.y,x=abs(anchor.x),z=anchor.z;\n    float tissue=smoothstep(.40,.78,albedo.r)*smoothstep(.05,.16,albedo.r-albedo.b);\n    if(y>3.30){\n     float fringe=smoothstep(.252,.259,z+.99*x*x+max(0.,3.741-y)*.27*smoothstep(.044,.079,x))*smoothstep(3.659,3.682,y);\n     float outer=smoothstep(.158,.178,x)*smoothstep(.116,.163,z)*smoothstep(3.616,3.676,y);\n     float lock=smoothstep(.161,.167,x)*smoothstep(.096,.114,z)*(1.-smoothstep(.13,.17,z))*smoothstep(3.575,3.615,y)*(1.-smoothstep(3.672,3.71,y));\n     float back=(1.-smoothstep(-.052,-.028,z))*smoothstep(.09,.108,x)*smoothstep(3.324,3.375,y);\n     float hair=max(fringe,max(lock,back))*smoothstep(.215,.49,albedo.r);\n     albedo=mix(albedo,vec3(.111,.074,.070)+.055*albedo.r,hair);\n     float tone=tissue*(1.-hair)*(1.-smoothstep(3.465,3.525,y)*(1.-smoothstep(.125,.159,x)));\n     albedo=mix(albedo,vec3(.91,.734,.695)+(albedo-vec3(.925,.716,.668))*.54,tone*.68);\n    }else if(x>.32 && y>1.1 && y<2.0){\n     albedo=mix(albedo,vec3(.91,.73,.688)+.65*(albedo-vec3(.938,.70,.65)),tissue*.73);\n    }\n   }\n\n\n   // Local rest-space material corrections. Keep mask fixed through animation.\n   if(anchor.w>3.5 && anchor.y>3.34 && anchor.y<3.68){\n    vec3 q=anchor.xyz;\n    float x=q.x, y=q.y, z=q.z;\n    if(anchor.w<4.5){\n     float line=smoothstep(.062,.088,x)*(1.-smoothstep(.115,.143,x))*(1.-smoothstep(-.005,.006,z))*smoothstep(3.35,3.39,y)*(1.-smoothstep(3.51,3.55,y));\n     albedo=mix(albedo,vec3(.161,.108,.105)+.028*albedo.r,line);\n    }else{\n     x=abs(x); float neck=smoothstep(.06,.09,x)*(1.-smoothstep(.117,.149,x))*(1.-smoothstep(.034,.061,z))*smoothstep(3.35,3.4,y)*(1.-smoothstep(3.497,3.535,y))*smoothstep(.28,.58,albedo.r);\n     albedo=mix(albedo,vec3(.928,.706,.664)-vec3(.10)*smoothstep(.0,.06,-z),neck);\n     float spot=1.-smoothstep(.55,1.,length((q-vec3(.13,3.495,.083))/vec3(.017,.021,.022)));\n     albedo=mix(albedo,vec3(.909,.697,.658),spot);\n     float ear=(1.-smoothstep(.69,1.,length((q-vec3(.163,3.602,.056))/vec3(.043,.06,.033))))*(1.-smoothstep(.21,.69,albedo.r));\n     albedo=mix(albedo,vec3(.69,.39,.32)+albedo*.20,ear);\n    }\n   }\n\n\n   if(anchor.w>.5 && anchor.w<2.5 && anchor.y>3.32){\n    vec3 q=anchor.xyz;\n    float redness=smoothstep(.22,.52,albedo.r-albedo.g)*smoothstep(.45,.87,albedo.r);\n    float eye=smoothstep(3.53,3.57,q.y)*(1.-smoothstep(3.68,3.72,q.y))*smoothstep(.08,.14,q.z);\n    albedo=mix(albedo,vec3(.685,.47,.424)+.23*albedo.g,redness*eye*.89);\n\n   }\n\n   \n\n\n   if(abs(anchor.w-2.)<.25){\n    float x=abs(anchor.x),y=anchor.y;\n    float bare=max(smoothstep(3.25,3.37,y),smoothstep(.34,.41,x)*smoothstep(1.38,1.51,y)*(1.-smoothstep(1.88,2.04,y)));\n    float skin59=bare*smoothstep(.40,.72,albedo.r)*smoothstep(.06,.17,albedo.r-albedo.b);\n    albedo+=skin59*vec3(.008,.018,.019);\n    float mouth=length(vec2(x/.062,(y-3.502)/.015));\n    albedo+=vec3(.004,-.022,-.017)*(1.-smoothstep(.65,1.14,mouth))*smoothstep(.16,.21,anchor.z);\n   }\n   if(abs(anchor.w-4.)<.25){\n    vec3 q=anchor.xyz;\n    float e=length((vec2(abs(q.x),q.y)-vec2(.083,3.649))/vec2(.068,.044));\n    float weight=(1.-smoothstep(.8,1.24,e))*smoothstep(.083,.146,q.z);\n    float red=smoothstep(.112,.39,albedo.r-albedo.g)*smoothstep(.25,.57,albedo.r);\n    albedo=mix(albedo,vec3(.73,.518,.475)+vec3(.17,.29,.28)*albedo.g,weight*red*.80);\n   \n    float iris=length((vec2(abs(q.x),q.y)-vec2(.081,3.651))/vec2(.027,.026));\n    float ring=smoothstep(.26,.72,iris)*(1.-smoothstep(.80,1.06,iris));\n    albedo+=vec3(.121,.066,.034)*ring*weight*(1.-smoothstep(.15,.37,albedo.r))*smoothstep(3.647,3.663,3.655+(3.652-q.y));\n   }\n   if(abs(anchor.w-2.)<.25){\n    vec3 a=anchor.xyz;\n    float skin=smoothstep(.22,.54,albedo.r)*smoothstep(.048,.15,albedo.r-albedo.b);\n    if(st.x>.5) {\n     albedo+=vec3(.137,.13,.131)*skin;\n     vec2 iris61=vec2(abs(a.x)-.076,a.y-3.648);\n     float e=length(iris61/vec2(.044,.022));\n     float eye=(1.-smoothstep(.84,1.17,e))*smoothstep(.145,.175,a.z);\n     float dark=1.-smoothstep(.18,.38,albedo.r);\n     float iris=1.-smoothstep(.012,.018,length(iris61));\n     albedo+=eye*iris*dark*vec3(.102,.065,.038)*(1.-smoothstep(-.008,.002,iris61.y));\n     albedo=mix(albedo,vec3(.99,.963,.93),.87*eye*(1.-smoothstep(.0017,.0042,length(iris61-vec2(-.005,.004)))));\n     albedo.gb+=eye*smoothstep(.16,.35,albedo.r-albedo.g)*vec2(.052,.049);\n     float white=smoothstep(.44,.71,albedo.r)*(1.-smoothstep(.057,.14,albedo.r-albedo.b));\n     albedo=mix(albedo,vec3(.986,.969,.953),.55*eye*white);\n     \n    }\n    float ring=3.376+.038*(1.-smoothstep(-.112,.013,a.z));\n    float band=(1.-smoothstep(.009,.062,abs(a.y-ring)))*(1.-smoothstep(.102,.132,a.z));\n    albedo=mix(albedo,vec3(.944,.766,.701),band*(1.-smoothstep(.012,.04,abs(a.y-ring))*(1.-skin*.88)));\n   }\n\n   if(abs(anchor.w-4.)<.25){\n    vec3 a=anchor.xyz;float ax=abs(a.x);\n    float rear=(1.-smoothstep(-.025,.012,a.z))*smoothstep(.05,.078,ax)*smoothstep(3.225,3.32,a.y)*(1.-smoothstep(3.568,3.584,a.y));\n    float fringe=smoothstep(.155,.176,ax)*smoothstep(.056,.09,a.z)*smoothstep(3.60,3.625,a.y)*smoothstep(.213,.239,a.z+ax*ax*2.9)*(1.-smoothstep(3.7,3.74,a.y));\n    float loose=smoothstep(.162,.177,ax)*smoothstep(.069,.085,a.z)*smoothstep(3.554,3.58,a.y)*(1.-smoothstep(3.65,3.68,a.y));\n    fringe=max(fringe,loose);\n    float crimson=smoothstep(.16,.31,albedo.r-albedo.g)*smoothstep(.13,.16,ax)*smoothstep(3.635,3.65,a.y);\n    fringe=max(fringe,crimson);\n    vec3 hair=vec3(.14,.091,.083)+.061*albedo.r;\n    albedo=mix(albedo,hair,max(rear,fringe)*smoothstep(.11,.22,albedo.r));\n   }\n{\n   vec3 pt=anchor.xyz;\n   float red=smoothstep(.129,.295,albedo.r-albedo.g)*smoothstep(.18,.4,albedo.r);\n   float scalp=smoothstep(3.73,3.758,pt.y)*smoothstep(.028,.10,pt.z);\n   float ear=smoothstep(.116,.155,abs(pt.x))*(1.-smoothstep(-.055,.028,pt.z))*smoothstep(3.32,3.48,pt.y);\n   vec3 warmth=vec3(.958,.761,.699)*(.86+.14*albedo.r);\n   albedo=mix(albedo,warmth,clamp(red*max(scalp,ear)*1.45,0.,1.));\n   }\n{vec3 p=anchor.xyz;\n  float ear68=smoothstep(.105,.131,abs(p.x))*smoothstep(3.43,3.50,p.y)*(1.-smoothstep(3.552,3.594,p.y))*smoothstep(-.04,-.009,p.z)*(1.-smoothstep(.077,.113,p.z));\n  float lobe=smoothstep(.146,.16,abs(p.x))*smoothstep(.025,.05,p.z);\n  albedo=mix(albedo,vec3(.958,.738,.669)*(.956+.052*albedo.r),ear68*max(smoothstep(.35,.58,albedo.r)*.95,lobe*.78*smoothstep(3.512,3.532,p.y)*(1.-smoothstep(.177,.186,abs(p.x)))));\n  }\n{vec3 p=anchor.xyz;float a=abs(p.x),y=p.y,z=p.z;\n vec3 hair69=vec3(.126,.088,.080)+.044*min(albedo.r,.24);\n \n  float ear=smoothstep(.14,.157,a)*(1.-smoothstep(.19,.204,a))*smoothstep(.018,.04,z)*(1.-smoothstep(.089,.109,z))*smoothstep(3.533,3.55,y)*(1.-smoothstep(3.611,3.642,y));\n  float nape=smoothstep(.082,.105,a)*(1.-smoothstep(.149,.17,a))*(1.-smoothstep(-.014,.04,z))*smoothstep(3.43,3.48,y)*(1.-smoothstep(3.57,3.62,y));\n  albedo=mix(albedo,vec3(.965,.775,.70),nape*smoothstep(.27,.60,albedo.r));\n  albedo=mix(albedo,vec3(.934,.692,.625)+.038*albedo.r,ear*.79*smoothstep(.19,.37,albedo.r));\n  float fringe=smoothstep(.254,.265,z+1.10*a*a)*(1.-smoothstep(.44,.81,albedo.r))*smoothstep(3.674,3.715,y);\n  float tip=smoothstep(.176,.194,a)*smoothstep(3.61,3.63,y)*smoothstep(.072,.09,z);\n  albedo=mix(albedo,hair69,max(fringe,tip)*smoothstep(.158,.32,albedo.r));\n  }\n   float key=max(dot(N,normalize(vec3(.55,.69,.63))),0.);\n   float fill=max(dot(N,normalize(vec3(-.76,.16,.5))),0.);\n   float rim=pow(1.-abs(clamp(N.z,-1.,1.)),3.)*max(N.y+.35,0.);\n   vec3 rgb=albedo*(vec3(.749,.762,.79)+vec3(.318,.291,.273)*key+.151*fill+.044*N.y)+.062*rim;\n   float skin=smoothstep(.02,.095,albedo.r-albedo.b)*smoothstep(.3,.58,albedo.r);\n   rgb=mix(rgb,vec3(.875,.69,.634)*(.93+.08*key),.79*neckBlend*skin);\n {vec3 p=anchor.xyz; float a=abs(p.x), y=p.y, z=p.z;\n  float ear70=smoothstep(.142,.16,a)*(1.-smoothstep(.187,.202,a))*smoothstep(.021,.043,z)*(1.-smoothstep(.081,.104,z))*smoothstep(3.513,3.55,y)*(1.-smoothstep(3.614,3.642,y));\n  float hollow=length(vec2((a-.174)/.018,(y-3.595)/.029));\n  vec3 peach=mix(vec3(.82,.533,.447),vec3(.979,.76,.688),smoothstep(.07,1.28,hollow));\n  rgb=mix(rgb,peach,ear70*.56*smoothstep(.22,.40,albedo.r));\n  float roots=smoothstep(.163,.188,a)*smoothstep(3.645,3.69,y)*(1.-smoothstep(.07,.162,z));\n  rgb=mix(rgb,vec3(.14,.096,.088),roots*smoothstep(.22,.45,albedo.r));\n  }\n {vec3 p=anchor.xyz;float a=abs(p.x),y=p.y,z=p.z;\n  float h=y-3.591,u=(a-.181)*.65-(z-.049)*.76;\n  float w=smoothstep(.143,.16,a)*(1.-smoothstep(.208,.222,a))*smoothstep(.001,.016,z)*(1.-smoothstep(.079,.10,z))*(1.-smoothstep(.037,.055,abs(h)))*smoothstep(.30,.55,albedo.r);\n  float r=length(vec2((u-.20*h+.003*sin(110.*h))/(.034+.118*h),h/.049));\n  float shell=exp(-pow(abs(r-.78)/.14,2.));\n  float hollow=exp(-dot(vec2((u+.004)/.014,(h+.005)/.018),vec2((u+.004)/.014,(h+.005)/.018)));\n  float ridge=exp(-pow(abs(r-.45)/.122,2.))*smoothstep(-.014,.008,u+h*.31);\n  vec3 skin=vec3(.974,.762,.693)+vec3(.032,.048,.044)*shell-vec3(.149,.255,.221)*hollow+vec3(.05,.085,.081)*ridge-vec3(.074,.161,.142)*exp(-pow(abs(r-.605)/.138,2.));\n  rgb=mix(rgb,skin,.66*w);\n  float edge=.0305+.18*h-11.*h*h;\n  float curl=1.-smoothstep(.001,.006,abs(u+.007+.27*h-.007*sin(120.*h)));\n  rgb=mix(rgb,vec3(.993,.763,.683),curl*w*.45);\n  float rear=(1.-smoothstep(.015+8.*h*h,.022+8.*h*h,z))*smoothstep(.148,.165,a)*(1.-smoothstep(.043,.064,abs(h)))*smoothstep(-.063,-.04,z);\n  rgb=mix(rgb,vec3(.135,.096,.09),rear*smoothstep(.268,.49,albedo.r));\n  }\n   gl_FragColor=vec4(rgb,1.);\n  ","gp":"if(hideHead>3.20)discard;\n vec3 N=normalize(normal);\n vec3 albedo=texture2D(cloth,st).rgb;\n float key=max(dot(N,normalize(vec3(.55,.69,.63))),0.);\n float fill=max(dot(N,normalize(vec3(-.76,.16,.5))),0.);\n float rim=pow(1.-abs(clamp(N.z,-1.,1.)),3.)*max(N.y+.35,0.);\n vec3 rgb=albedo*(vec3(.749,.762,.79)+vec3(.318,.291,.273)*key+.151*fill+.044*N.y)+.062*rim;\n gl_FragColor=vec4(rgb,1.);\n","bf":"\n   if(hideHead>3.20)discard;vec3 N=normalize(normal);\n   vec3 albedo=texture2D(cloth,separateFace?vec2(st.x*2.,st.y):st).rgb; if(separateFace&&st.x>.5)albedo=texture2D(letters,vec2(st.x*2.-1.,st.y)).rgb;\n   if(anchor.w==3.){\n    float y=anchor.y,x=abs(anchor.x),z=anchor.z;\n    float tissue=smoothstep(.40,.78,albedo.r)*smoothstep(.05,.16,albedo.r-albedo.b);\n    if(y>3.30){\n     float fringe=smoothstep(.252,.259,z+.99*x*x+max(0.,3.741-y)*.27*smoothstep(.044,.079,x))*smoothstep(3.659,3.682,y);\n     float outer=smoothstep(.158,.178,x)*smoothstep(.116,.163,z)*smoothstep(3.616,3.676,y);\n     float lock=smoothstep(.161,.167,x)*smoothstep(.096,.114,z)*(1.-smoothstep(.13,.17,z))*smoothstep(3.575,3.615,y)*(1.-smoothstep(3.672,3.71,y));\n     float back=(1.-smoothstep(-.052,-.028,z))*smoothstep(.09,.108,x)*smoothstep(3.324,3.375,y);\n     float hair=max(fringe,max(lock,back))*smoothstep(.215,.49,albedo.r);\n     albedo=mix(albedo,vec3(.111,.074,.070)+.055*albedo.r,hair);\n     float tone=tissue*(1.-hair)*(1.-smoothstep(3.465,3.525,y)*(1.-smoothstep(.125,.159,x)));\n     albedo=mix(albedo,vec3(.91,.734,.695)+(albedo-vec3(.925,.716,.668))*.54,tone*.68);\n    }else if(x>.32 && y>1.1 && y<2.0){\n     albedo=mix(albedo,vec3(.91,.73,.688)+.65*(albedo-vec3(.938,.70,.65)),tissue*.73);\n    }\n   }\n\n\n   // Local rest-space material corrections. Keep mask fixed through animation.\n   if(anchor.w>3.5 && anchor.y>3.34 && anchor.y<3.68){\n    vec3 q=anchor.xyz;\n    float x=q.x, y=q.y, z=q.z;\n    if(anchor.w<4.5){\n     float line=smoothstep(.062,.088,x)*(1.-smoothstep(.115,.143,x))*(1.-smoothstep(-.005,.006,z))*smoothstep(3.35,3.39,y)*(1.-smoothstep(3.51,3.55,y));\n     albedo=mix(albedo,vec3(.161,.108,.105)+.028*albedo.r,line);\n    }else{\n     x=abs(x); float neck=smoothstep(.06,.09,x)*(1.-smoothstep(.117,.149,x))*(1.-smoothstep(.034,.061,z))*smoothstep(3.35,3.4,y)*(1.-smoothstep(3.497,3.535,y))*smoothstep(.28,.58,albedo.r);\n     albedo=mix(albedo,vec3(.928,.706,.664)-vec3(.10)*smoothstep(.0,.06,-z),neck);\n     float spot=1.-smoothstep(.55,1.,length((q-vec3(.13,3.495,.083))/vec3(.017,.021,.022)));\n     albedo=mix(albedo,vec3(.909,.697,.658),spot);\n     float ear=(1.-smoothstep(.69,1.,length((q-vec3(.163,3.602,.056))/vec3(.043,.06,.033))))*(1.-smoothstep(.21,.69,albedo.r));\n     albedo=mix(albedo,vec3(.69,.39,.32)+albedo*.20,ear);\n    }\n   }\n\n\n   if(anchor.w>.5 && anchor.w<2.5 && anchor.y>3.32){\n    vec3 q=anchor.xyz;\n    float redness=smoothstep(.22,.52,albedo.r-albedo.g)*smoothstep(.45,.87,albedo.r);\n    float eye=smoothstep(3.53,3.57,q.y)*(1.-smoothstep(3.68,3.72,q.y))*smoothstep(.08,.14,q.z);\n    albedo=mix(albedo,vec3(.685,.47,.424)+.23*albedo.g,redness*eye*.89);\n\n   }\n\n   \n\n\n   if(anchor.w==2.){\n    float x=abs(anchor.x),y=anchor.y;\n    float bare=max(smoothstep(3.25,3.37,y),smoothstep(.34,.41,x)*smoothstep(1.38,1.51,y)*(1.-smoothstep(1.88,2.04,y)));\n    float skin59=bare*smoothstep(.40,.72,albedo.r)*smoothstep(.06,.17,albedo.r-albedo.b);\n    albedo+=skin59*vec3(.008,.018,.019);\n    float mouth=length(vec2(x/.062,(y-3.502)/.015));\n    albedo+=vec3(.004,-.022,-.017)*(1.-smoothstep(.65,1.14,mouth))*smoothstep(.16,.21,anchor.z);\n   }\n   if(anchor.w==4.){\n    vec3 q=anchor.xyz;\n    float e=length((vec2(abs(q.x),q.y)-vec2(.083,3.649))/vec2(.068,.044));\n    float weight=(1.-smoothstep(.8,1.24,e))*smoothstep(.083,.146,q.z);\n    float red=smoothstep(.112,.39,albedo.r-albedo.g)*smoothstep(.25,.57,albedo.r);\n    albedo=mix(albedo,vec3(.73,.518,.475)+vec3(.17,.29,.28)*albedo.g,weight*red*.80);\n   \n    float iris=length((vec2(abs(q.x),q.y)-vec2(.081,3.651))/vec2(.027,.026));\n    float ring=smoothstep(.26,.72,iris)*(1.-smoothstep(.80,1.06,iris));\n    albedo+=vec3(.121,.066,.034)*ring*weight*(1.-smoothstep(.15,.37,albedo.r))*smoothstep(3.647,3.663,3.655+(3.652-q.y));\n   }\n   if(anchor.w==2.){\n    vec3 a=anchor.xyz;\n    float skin=smoothstep(.22,.54,albedo.r)*smoothstep(.048,.15,albedo.r-albedo.b);\n    if(st.x>.5) {\n     albedo+=vec3(.137,.13,.131)*skin;\n     vec2 iris61=vec2(abs(a.x)-.076,a.y-3.648);\n     float e=length(iris61/vec2(.044,.022));\n     float eye=(1.-smoothstep(.84,1.17,e))*smoothstep(.145,.175,a.z);\n     float dark=1.-smoothstep(.18,.38,albedo.r);\n     float iris=1.-smoothstep(.012,.018,length(iris61));\n     albedo+=eye*iris*dark*vec3(.102,.065,.038)*(1.-smoothstep(-.008,.002,iris61.y));\n     albedo=mix(albedo,vec3(.99,.963,.93),.87*eye*(1.-smoothstep(.0017,.0042,length(iris61-vec2(-.005,.004)))));\n     albedo.gb+=eye*smoothstep(.16,.35,albedo.r-albedo.g)*vec2(.052,.049);\n     float white=smoothstep(.44,.71,albedo.r)*(1.-smoothstep(.057,.14,albedo.r-albedo.b));\n     albedo=mix(albedo,vec3(.986,.969,.953),.55*eye*white);\n     \n    }\n    float ring=3.376+.038*(1.-smoothstep(-.112,.013,a.z));\n    float band=(1.-smoothstep(.009,.062,abs(a.y-ring)))*(1.-smoothstep(.102,.132,a.z));\n    albedo=mix(albedo,vec3(.944,.766,.701),band*(1.-smoothstep(.012,.04,abs(a.y-ring))*(1.-skin*.88)));\n   }\n\n\n   if(!separateFace && st.x>.5 && anchor.z>.105){\n   vec3 t=anchor.xyz;\n   float m=smoothstep(3.36,3.44,t.y)*(1.-smoothstep(3.76,3.82,t.y));\n   m*=smoothstep(.075,.15,albedo.r-albedo.b)*smoothstep(.4,.68,albedo.r);\n   m*=smoothstep(.022,.049,length(vec2(abs(t.x)-.076,t.y-3.648)));\n   m*=smoothstep(.026,.051,length(vec2(.58*t.x,t.y-3.504)));\n   albedo=mix(albedo,vec3(.934,.742,.685),.54*m);\n   }\n   float key=max(dot(N,normalize(vec3(.55,.69,.63))),0.);\n   float fill=max(dot(N,normalize(vec3(-.76,.16,.5))),0.);\n   float rim=pow(1.-abs(clamp(N.z,-1.,1.)),3.)*max(N.y+.35,0.);\n   vec3 rgb=albedo*(vec3(.749,.762,.79)+vec3(.318,.291,.273)*key+.151*fill+.044*N.y)+.062*rim;\n   float skin=smoothstep(.02,.095,albedo.r-albedo.b)*smoothstep(.3,.58,albedo.r);\n   rgb=mix(rgb,vec3(.875,.69,.634)*(.93+.08*key),.79*neckBlend*skin);\n   gl_FragColor=vec4(rgb,1.);\n  ","bt":"\n   if(hideHead>3.20)discard;vec3 N=normalize(normal);\n   vec3 albedo=texture2D(cloth,separateFace?vec2(st.x*2.,st.y):st).rgb; if(separateFace&&st.x>.5)albedo=texture2D(letters,vec2(st.x*2.-1.,st.y)).rgb;\n   if(anchor.w==2.){\n    vec3 a=anchor.xyz;\n    float skin=smoothstep(.22,.54,albedo.r)*smoothstep(.048,.15,albedo.r-albedo.b);\n    if(st.x>.5) {\n     albedo+=vec3(.137,.13,.131)*skin;\n     vec2 iris61=vec2(abs(a.x)-.076,a.y-3.648);\n     float e=length(iris61/vec2(.044,.022));\n     float eye=(1.-smoothstep(.84,1.17,e))*smoothstep(.145,.175,a.z);\n     float dark=1.-smoothstep(.18,.38,albedo.r);\n     float iris=1.-smoothstep(.012,.018,length(iris61));\n     albedo+=eye*iris*dark*vec3(.102,.065,.038)*(1.-smoothstep(-.008,.002,iris61.y));\n     albedo=mix(albedo,vec3(.99,.963,.93),.87*eye*(1.-smoothstep(.0017,.0042,length(iris61-vec2(-.005,.004)))));\n     albedo.gb+=eye*smoothstep(.16,.35,albedo.r-albedo.g)*vec2(.052,.049);\n     float white=smoothstep(.44,.71,albedo.r)*(1.-smoothstep(.057,.14,albedo.r-albedo.b));\n     albedo=mix(albedo,vec3(.986,.969,.953),.55*eye*white);\n     \n    }\n}\n{\n vec3 q=anchor.xyz;\n float skin65=smoothstep(.36,.62,albedo.r)*smoothstep(.055,.16,albedo.r-albedo.b);\n if(anchor.w==6. && st.x>.5){\n albedo+=skin65*vec3(.137,.145,.15);\n vec2 iris=vec2(abs(q.x)-.078,q.y-3.660);\n albedo=mix(albedo,vec3(.98,.956,.933),.93*(1.-smoothstep(.0015,.0046,length(iris-vec2(-.005,.005))))*smoothstep(.14,.185,q.z));\n float eye=(1.-smoothstep(.023,.045,abs(q.y-3.65)))*smoothstep(.15,.19,q.z);\n albedo.gb+=vec2(.078,.071)*eye*smoothstep(.13,.31,albedo.r-albedo.g);\n }\n float band=(1.-smoothstep(.013,.071,abs(q.y-3.366)))*(1.-smoothstep(.119,.144,length(q.xz+vec2(0.,.015))));\n albedo=mix(albedo,vec3(.923,.722,.661),band*smoothstep(.21,.48,albedo.r)*smoothstep(-.035,.07,albedo.r-albedo.g));\n}\n\n{\n vec3 q=anchor.xyz;\n float r=length(q.xz+vec2(0.,.014));\n float mask=smoothstep(3.271,3.31,q.y)*(1.-smoothstep(3.405,3.426,q.y))*(1.-smoothstep(.09,.117,q.z))*smoothstep(-.162,-.135,q.z);\n float edge=.118-.007*smoothstep(3.32,3.358,q.y)+.019*(1.-smoothstep(3.301,3.355,q.y));\n float inner=1.-smoothstep(edge-.002,edge+.002,r);\n vec3 silk=vec3(.923,.724,.669)-.054*smoothstep(.103,.15,r);\n albedo=mix(albedo,silk,mask*inner*.94);\n float fold=smoothstep(.09,.112,abs(q.x))*(1.-smoothstep(.16,.18,r))*(1.-smoothstep(.036,.08,q.z));\n albedo=mix(albedo,vec3(.12,.407,.349),mask*fold*(1.-inner)*.985);\n}\nif(st.x<.000002 && st.y<.000002)albedo=vec3(.923,.724,.669);\n\n   if(!separateFace && st.x>.5 && anchor.z>.105){\n   vec3 t=anchor.xyz;\n   float m=smoothstep(3.36,3.44,t.y)*(1.-smoothstep(3.76,3.82,t.y));\n   m*=smoothstep(.075,.15,albedo.r-albedo.b)*smoothstep(.4,.68,albedo.r);\n   m*=smoothstep(.022,.049,length(vec2(abs(t.x)-.076,t.y-3.648)));\n   m*=smoothstep(.026,.051,length(vec2(.58*t.x,t.y-3.504)));\n   albedo=mix(albedo,vec3(.934,.742,.685),.54*m);\n   }\n   float key=max(dot(N,normalize(vec3(.55,.69,.63))),0.);\n   float fill=max(dot(N,normalize(vec3(-.76,.16,.5))),0.);\n   float rim=pow(1.-abs(clamp(N.z,-1.,1.)),3.)*max(N.y+.35,0.);\n   vec3 rgb=albedo*(vec3(.749,.762,.79)+vec3(.318,.291,.273)*key+.151*fill+.044*N.y)+.062*rim;\n   float skin=smoothstep(.02,.095,albedo.r-albedo.b)*smoothstep(.3,.58,albedo.r);\n   rgb=mix(rgb,vec3(.875,.69,.634)*(.93+.08*key),.19*neckBlend*skin);\n   float neck68=smoothstep(3.24,3.32,anchor.y)*(1.-smoothstep(3.415,3.49,anchor.y))*(1.-smoothstep(.09,.142,anchor.z))*skin;\n   rgb=mix(rgb,vec3(.93,.72,.656)*(.89+.119*key+.046*fill-.04*smoothstep(3.36,3.43,anchor.y)),neck68*.81);\n   gl_FragColor=vec4(rgb,1.);\n  "}
 function renderer(gl,log){
  const variants=new Map()
  let body
  function render(s,cam,angles,projection,restore){
   if(!data)return false
   if(body!==variants.get(selected)){
    body?.release()
    body=null
   }
   if(!body){
    try{
     body=variants.get(selected)||partRenderer(gl,log,selected)
     variants.set(selected,body)
    }catch(e){console.warn(e);return false}
   }
   const drawn=body(data,s,cam,angles,projection,restore)
   if(drawn)data.reduced=body.reduced
   return drawn
  }
  return Object.assign(render,{release(){body?.release()}})
 }
 function partRenderer(gl,log,kit){
  const uintIndices=!!gl.getExtension('OES_element_index_uint')
  const fs=(log?'#extension GL_EXT_frag_depth : enable\n':'')+`
  precision highp float;
  varying vec3 normal; varying vec2 st; varying float distanceZ,hideHead,neckBlend; varying vec2 stitch; varying vec4 anchor;
  uniform sampler2D cloth,letters; uniform bool separateFace;
  void main(){`+material76[kit]+(log?'gl_FragDepthEXT=min(.999998,log2(1.+max(distanceZ,.00001))/log2(8193.));':'')+'}'
  const pg=gl.createProgram()
  for(const [type,code] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
   const shader=gl.createShader(type);gl.shaderSource(shader,code);gl.compileShader(shader)
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
   gl.attachShader(pg,shader);gl.deleteShader(shader)
  }
  const attrs=['pos','nor','uv']
  attrs.forEach((name,i)=>gl.bindAttribLocation(pg,i,name));gl.linkProgram(pg)
  if(!gl.getProgramParameter(pg,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pg))
  const loc=Object.fromEntries(['camera','dir','proj','model','gait','action','stepH','leftFoot','rightFoot','anglePair','cloth'].map(k=>[k,gl.getUniformLocation(pg,k)]))
  const vertex=gl.createBuffer(),indices=gl.createBuffer(),texture=gl.createTexture()
  const print=gl.getUniformLocation(pg,'letters')
  const separateFace=gl.getUniformLocation(pg,'separateFace')
  let portrait=null
  let count=0,resident
  let slices76=[]
  function drawPart(data,s,cam,angles,projection,restore){
   gl.activeTexture(gl.TEXTURE0)
   const old=restore?gl.getParameter(gl.TEXTURE_BINDING_2D):null
   gl.bindTexture(gl.TEXTURE_2D,texture)
   gl.bindBuffer(gl.ARRAY_BUFFER,vertex);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices)
   if(resident!==data){
    const begin56=performance.now()
    for(let i=0;i<4&&gl.getError();i++){}

    const [nv,ni]=new Uint32Array(data.bin,0,2)
    const verts=new Float32Array(data.bin,8,nv*8),faces=new Uint32Array(data.bin,8+nv*32,ni)
    if(uintIndices){
     gl.bufferData(gl.ARRAY_BUFFER,verts,gl.STATIC_DRAW)
     gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,faces,gl.STATIC_DRAW)
    }else{
     // Preserve triangle order. Rebase each batch to local unsigned-short indices.
     const map=new Int32Array(nv),ids=new Uint16Array(ni),source=new Uint32Array(ni)
     slices76=[];let start=0,base=0,total=0
     for(let j=0;j<ni;j+=3){
      if(total-base>65532){slices76.push([base,start,j-start]);start=j;base=total}
      for(let t=j;t<j+3;t++){
       const x=faces[t]
       if(map[x]<=base){source[total++]=x;map[x]=total}
       ids[t]=map[x]-base-1
      }
     }
     slices76.push([base,start,ni-start])
     gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ids,gl.STATIC_DRAW)
     gl.bufferData(gl.ARRAY_BUFFER,total*32,gl.STATIC_DRAW)
     const strip=new Float32Array(8192*8)
     for(let j=0;j<total;j+=8192){
      const len=Math.min(8192,total-j)
      for(let i=0;i<len;i++)for(let c=0;c<8;c++)strip[i*8+c]=verts[source[j+i]*8+c]
      gl.bufferSubData(gl.ARRAY_BUFFER,j*32,strip.subarray(0,len*8))
     }
    }
    if(gl.getError())throw Error("角色显存不足")
    // Validate actual level zero on upload. Complete geometry can still sample black.
    let reduced76=false
    function upload62(target,img){
     gl.bindTexture(gl.TEXTURE_2D,target)
    const cap=gl.getParameter(gl.MAX_TEXTURE_SIZE)
    const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height
    const prev=gl.getParameter(gl.FRAMEBUFFER_BINDING)
    let ok=false,err
    for(const limit of [cap,cap,Math.min(2048,cap),Math.min(1024,cap)]){
     const fb=gl.createFramebuffer()
     try{
      if(gl.isContextLost()||!fb||!w||!h)throw Error('WebGL 纹理不可用')
      const factor=Math.min(1,limit/Math.max(w,h)),W=Math.round(w*factor),H=Math.round(h*factor)
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false)
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)
      for(let t=0;t<4&&gl.getError();t++){}
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
      if(!err&&factor===1)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
      else{
       const tmp=document.createElement('canvas')
       tmp.width=W;tmp.height=H
       const ctx=tmp.getContext('2d',{willReadFrequently:true})
       ctx.drawImage(img,0,0,W,H)
       const buf=new Uint8Array(ctx.getImageData(0,0,W,H).data.buffer)
       tmp.width=tmp.height=1
       gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,buf)
      }
      if(gl.getError())throw Error('纹理上传失败')
      gl.bindFramebuffer(gl.FRAMEBUFFER,fb)
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,target,0)
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('纹理不完整')
      const px=new Uint8Array(4)
      const read56=performance.now();let valid=false
      for(const [x,y] of [[.5,.5],[.25,.25],[.75,.75],[.5,.25],[.25,.75],[.75,.25]]){
       gl.readPixels(x*W|0,y*H|0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
       if(px[0]+px[1]+px[2]>24){valid=true;break}
      }
      record56("read",read56)
      if(!valid||gl.getError())throw Error('纹理读回无颜色')
      gl.bindFramebuffer(gl.FRAMEBUFFER,prev)
      if(factor<1)reduced76=true
      ok=true;break
     }catch(e){err=e;console.warn(e)}
     finally{gl.bindFramebuffer(gl.FRAMEBUFFER,prev);gl.deleteFramebuffer(fb)}
    }
    if(!ok)throw err
    }
    if(portrait){gl.deleteTexture(portrait);portrait=null}
    if(data.face){
     portrait=gl.createTexture()
     if(!portrait)throw Error('portrait allocation')
     upload62(portrait,data.face)
    }
    upload62(texture,data.img)
    record56(data.draft?"previewGPU":reduced76?"compatGPU":"hdGPU",begin56)
    if(data.draft&&globalThis.preview82&&!globalThis.preview82.gpu)globalThis.preview82.gpu=performance.now()-begin56
    count=ni;resident=data;render43.reduced=reduced76

   }
   gl.useProgram(pg);gl.enable(gl.DEPTH_TEST)
   for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===2?2:3,gl.FLOAT,false,32,12*i)}
   const U=(k,...v)=>gl.uniform4f(loc[k],...v)
   gl.uniform1i(loc.cloth,0)
   let foliage
   gl.uniform1i(separateFace,data.face?1:0)
   if(data.face){
    gl.activeTexture(gl.TEXTURE1)
    foliage=gl.getParameter(gl.TEXTURE_BINDING_2D)
    gl.bindTexture(gl.TEXTURE_2D,portrait)
    gl.uniform1i(print,1);gl.activeTexture(gl.TEXTURE0)
   }else gl.uniform1i(print,0)
   U('camera',...cam);U('proj',...projection);U('dir',...angles)
   U('model',s.x,s.base,s.z,s.yaw)
   U('gait',s.walk,s.run,s.jumping,s.fold78??(s.seat?1:0))
   const {left:L,right:R,drop}=s.motion||motion(s)
   U('action',s.phase,s.forward,s.side,drop)
   U('leftFoot',L.x,L.y,L.z,L.toe)
   U('rightFoot',R.x,R.y,R.z,R.toe)
   U('anglePair',L.arm,L.elbow,R.arm,R.elbow)
   U('stepH',s.crouch||0,({bp:1,bf:2,gt:3,gp:4,gf:5}[selected]||0),s.breath||0,s.compensate||0)
   if(uintIndices)gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,0);else for(const [base,start,len] of slices76){
    for(let i=0;i<3;i++)gl.vertexAttribPointer(i,i===2?2:3,gl.FLOAT,false,32,base*32+12*i)
    gl.drawElements(gl.TRIANGLES,len,gl.UNSIGNED_SHORT,start*2)
   }
   if(data.face){
    gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,foliage);gl.activeTexture(gl.TEXTURE0)
   }
   if(restore){
    gl.disableVertexAttribArray(1);gl.disableVertexAttribArray(2)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,null);gl.bindTexture(gl.TEXTURE_2D,old);gl.useProgram(restore)
   }
  }
  let blocked
  function render43(...args){
   if(!args[0]||blocked===args[0])return false
   const previous=args[5]?gl.getParameter(gl.TEXTURE_BINDING_2D):null
   try{drawPart(...args);return true}catch(e){
    blocked=args[0];resident=null;console.warn(e)
    gl.activeTexture(gl.TEXTURE0)
    gl.disableVertexAttribArray(1);gl.disableVertexAttribArray(2)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,null)
    if(args[5]){gl.bindTexture(gl.TEXTURE_2D,previous);gl.useProgram(args[5])}
    return false
   }
  }
  render43.release=()=>{
   resident=blocked=null
   if(gl.isContextLost())return
   gl.activeTexture(gl.TEXTURE0)
   gl.bindTexture(gl.TEXTURE_2D,texture)
   if(portrait){gl.deleteTexture(portrait);portrait=null}
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
   for(const [type,buf] of [[gl.ARRAY_BUFFER,vertex],[gl.ELEMENT_ARRAY_BUFFER,indices]]){
    gl.bindBuffer(type,buf);gl.bufferData(type,0,gl.STATIC_DRAW)
   }
  }
  return render43
 }
 // Lossless transport. Same GPU buffers and same original JPEG after unpacking.
 async function verified(bytes,hash){
  if(globalThis.crypto?.subtle){
   const sum=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))
   const hex=Array.from(sum,b=>b.toString(16).padStart(2,'0')).join('')
   if(!hex.startsWith(hash))throw Error('资源校验失败')
  }
  return bytes
 }
 let decoder76
 async function inflateMesh76(parts){
  const blob=new Blob(parts)
  if(typeof DecompressionStream==='function'&&blob.stream)try{
   return await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  }catch{}
  if(!globalThis.inflate76){
   if(!decoder76)decoder76=new Promise((ok,no)=>{
    const tag=document.createElement('script')
    tag.src='./inflate76.js';tag.onload=ok;tag.onerror=no;document.head.appendChild(tag)
   }).catch(e=>{decoder76=null;throw e})
   await decoder76
  }
  const a=globalThis.inflate76(new Uint8Array(await blob.arrayBuffer()))
  return a.buffer.slice(a.byteOffset,a.byteOffset+a.byteLength)
 }
function unpack76(bytes,p,out,start,n,nv,base=0){
 let high=0,prev=0
 for(let j=0;j<n;j++){
  let code=bytes[p++],x
  if(code===0)x=high
  else if(code<=32){if(code>j)throw Error('index');x=out[start+j-code]-base}
  else{
   let q=code-33
   if(code===255){let shift=0,u;do{if(shift>28)throw Error('index');u=bytes[p++];q+=(u&127)<<shift;shift+=7}while(u&128)}
   x=prev+((q>>>1)^-(q&1))
  }
  if(!(x>=0&&x<nv))throw Error('index')
  high=Math.max(high,x+1);out[start+j]=x+base;prev=x
 }
 return p
}
 async function unpack(parts,transport,dest=null,predict=true){
  const {nv,ni}=transport
  if(transport.headCount){
   const {n,m,headCount}=transport,H=1029101,T=1874356*3
   const patch=nv===n+H
   // Decode into the final vertex and index ranges; no duplicate 55 MB head.
   const result=new Uint32Array(2+nv*8+ni)
   result.set([nv,ni])
   await unpack(parts.slice(0,headCount),{nv:H,ni:T},{result,vertex:2+n*8,index:2+nv*8+m,base:n},predict)
   parts.fill(null,0,headCount)
   if(patch){
    const edits=new Uint32Array(await inflateMesh76(parts.slice(-1)))
    for(let j=0;j<edits.length;j+=2)result[2+n*8+edits[j]]=edits[j+1]
   }
   const body=new Uint32Array(await unpack(parts.slice(headCount,patch?-1:undefined),{nv:nv-H,ni:ni-T},null,false))
   result.set(body.subarray(2,2+n*8),2)
   
   result.set(body.subarray(2+n*8,2+(nv-H)*8+m),2+(n+H)*8)
   
   for(let j=m;j<ni-T;j++)result[2+nv*8+T+j]=body[2+(nv-H)*8+j]+H
   return verified(result.buffer,transport.mesh)
  }
  const bytes=new Uint8Array(await inflateMesh76(parts))
  if(bytes.length<32*nv+ni)throw Error('模型数据不完整')
  const out=dest?.result||new Uint32Array(2+8*nv+ni)
  if(!dest){out[0]=nv;out[1]=ni}
  let p=0
  function plane(start,stride,n){
   let v=0
   for(let i=0;i<n;i++){
    const j=p+i,a=bytes[j]|bytes[j+n]<<8|bytes[j+2*n]<<16|bytes[j+3*n]<<24
    v=(v+((a>>>1)^-(a&1)))>>>0
    out[start+i*stride]=v
   }
   p+=4*n
  }
  const vertex=dest?.vertex??2
  for(let i=0;i<8;i++){
   if(i===5&&predict){
    // Restore the exact Float32 bits with a signed residual and original sign.
    const f=new Float32Array(out.buffer),one=new Float32Array(1),bits=new Uint32Array(one.buffer)
    for(let t=0;t<nv;t++){
     const j=p+t,a=bytes[j]|bytes[j+nv]<<8|bytes[j+2*nv]<<16|bytes[j+3*nv]<<24
     const k=vertex+t*8,X=f[k+3],Y=f[k+4]
     one[0]=Math.sqrt(Math.max(0,1-X*X-Y*Y))
     out[k+5]=(bits[0]+((a>>>2)^-((a>>>1)&1)))|(a<<31)
    }
    p+=4*nv
   }else plane(vertex+i,8,nv)
   if(limited43&&(i===3||i===5||i===7)&&nv>500000)await new Promise(ok=>setTimeout(ok,0))
  }
  if(unpack76(bytes,p,out,dest?.index??(2+8*nv),ni,nv,dest?.base??0)!==bytes.length)throw Error("index")
  return transport.mesh?verified(out.buffer,transport.mesh):out.buffer
 }
 const draft81={"bp":["bp-b9d5ae5f7355.bin",378324,"b9d5ae5f7355c998f5cbafc1a718bfc68177136f5aee78e3542ac43fa25a0b08"],"gt":["gt-eb37a50c01dd.bin",409375,"eb37a50c01dd7fee7c7fa5bcffa0d740f8a25141a01884b7175062271603c691"],"gf":["gf-2fb5b4549f5a.bin",406592,"2fb5b4549f5a2631be0d1f4a93556f1ceef8dce0f84cde83189a0fab36ca8091"],"gp":["gp-f8ae0f2a144e.bin",387340,"f8ae0f2a144e723b6814b0c8525c50f6caecc88365702839e03bf565e909736d"],"bf":["bf-fc1ac7e8032c.bin",843318,"fc1ac7e8032c21eb6b642a3c04fe55b61c65ae65188ae23ff9d23eb343612b24"],"bt":["bt-69cd1289e1d2.bin",1065155,"69cd1289e1d250bfe7bbc021a3dfc70a1ba35f363cd5fdc2514670adb65b8cda"]}
 const stages={"bt":["bt-eb1591ac1a21.bin",609428,"eb1591ac1a2146f270e24bdd2ca22d0073f0a4ab6d0b153d868d8606ffa76d93"],"bf":["bf-fa7995252319.bin",373795,"fa799525231915dfb2afc51d384e8c3daae85929a2387bdc899e80e4d6eb2fee"],"gp":["gp-449d4ef8b11f.bin",180816,"449d4ef8b11f91f448fe992da7c3414ba6f0e86c329d7be1bbd6da57fa4907e7"],"gf":["gf-f0d44990a993.bin",185293,"f0d44990a993401d9205b42b0c21e382798b04e44689d1984b1cfa5f0464075d"],"gt":["gt-c962bd19ba14.bin",187394,"c962bd19ba148858ceed2ba17b2b3361a9cd284b741aff884bac4854e3aa9972"],"bp":["bp-27ec576a0398.bin",172198,"27ec576a039899d2fb653476614c6cb4b320b3e462909d663d5addb32b2bd118"]}
 // Keep at most two active HTTP transfers across both halves and all selections.
 const resident41=new Map(), drafts=new Map(), jobs=new Map(), waiters=[]
 let busy=0
 // Give a stalled connection room to recover. Never loosen verification
 // or extend a request after an outfit change.
 let congestedUntil79=0
 function slots78(){
  const net=globalThis.navigator?.connection
  if(net?.saveData||/2g/.test(net?.effectiveType||''))return 1
  if(Date.now()<congestedUntil79)return 2
  // High RTT on Pages makes sequential waves expensive. Bound memory on mobile.
  return /3g/.test(net?.effectiveType||'')?3:limited43?5:6
 }
 function pump(){
  if(stocking82&&busy>=1)return
  const limit=stocking82?1:slots78()
  while(busy<limit&&waiters.length){
   const j=waiters.shift()
   if(j.signal.aborted){j.reject(Error('已切换'));continue}
   busy++
   j.fn().then(j.resolve,j.reject).finally(()=>{busy--;pump()})
  }
 }
 function scheduleIO(signal,fn,front=false){
  if(signal.aborted)return Promise.reject(Error("已切换"))
  if(front)return fn()
  return new Promise((resolve,reject)=>{waiters.push({signal,fn,resolve,reject});pump()})
 }
 const detail56=typeof location!=='undefined'&&new URLSearchParams(location.search).has('trace')
 const record56=(id,t)=>{if(detail56)(globalThis.trace56??=[]).push(id+':'+Math.round(t)+'+'+Math.round(performance.now()-t))}
 const cold41=typeof location!=='undefined'&&new URLSearchParams(location.search).get('timing')==='cold'
 async function read41(k,entry,signal,progress,raw=false,stat=null){
  const [name,size,hash]=entry,url='./'+name
  const pending=globalThis.early44
  if(pending){
   delete globalThis.early44
   if(pending.url!==url)pending.ctl.abort()
  }
  const ahead=pending?.url===url?pending:null
  if(ahead?.split){ahead.progress=progress;progress(ahead.received)}
  if(ahead)signal.addEventListener('abort',()=>ahead.ctl.abort(),{once:true})
  if(raw&&!cold41&&stock82.has(k)){
   if(stat)stat.cache=true
   ahead?.ctl.abort();progress(size);return stock82.get(k)
  }
  const cache=await store41(name===kits.bf.face[0]?'bf':[...kits.bt.parts.slice(0,kits.bt.headCount),...legacy81.bt].some(p=>p[0]===name)?'bt':k)
  async function check(r){
   if(!r?.ok)throw Error(name)
   const buf=await r.arrayBuffer()
   if(buf.byteLength!==size)throw Error('资源长度错误')
   return verified(buf,hash)
  }
  if((!cold41||resume80)&&cache)try{
   const buf=await timeout41((async()=>{
    const hit=await cache.match(url)
    if(hit||!raw)return check(hit)
    // V80 has the same ordered triangles, attributes and texture in a different packing.
    // An upgrade should not wait for a replacement preview before using cached HD.
    const [prevName,prevSize,prevHash]=draft81[k]
    const cached=await cache.match('./'+prevName)
    if(cached?.ok&&globalThis.crypto?.subtle){
     const b=await cached.arrayBuffer()
     if(b.byteLength===prevSize)return verified(b,prevHash)
    }
    const [oldName,oldSize,oldHash]=previousDraft81[k]
    const prior=await cache.match('./'+oldName)
    if(!prior?.ok||!globalThis.crypto?.subtle)throw Error('cache miss')
    const bytes=await prior.arrayBuffer()
    if(bytes.byteLength!==oldSize)throw Error('cache size')
    return verified(bytes,oldHash)
   })(),1000)
   ahead?.ctl.abort();if(stat)stat.cache=true
   if(!raw&&globalThis.hd88?.k===k&&!signal.aborted)globalThis.hd88.cached+=size
   progress(size);return buf
  }catch{}
  const link=globalThis.navigator?.connection
  const prev=globalThis.preview82
  const slow=prev?.end-prev?.start>2300||link?.downlink<3
  if(!raw&&!signal.aborted&&slow&&/\.webp$/.test(name)&&size>5000000&&slots78()>1&&globalThis.crypto?.subtle){
   const stop=new AbortController(),cancel=()=>stop.abort()
   signal.addEventListener('abort',cancel,{once:true})
   if(signal.aborted)cancel()
   try{
    const out=new Uint8Array(size)
    let got=0
    await Promise.all([0,1,2].map(i=>scheduleIO(stop.signal,async()=>{
     const lo=Math.floor(i*size/3),hi=Math.floor((i+1)*size/3)
     const r=await timeout41(fetch(url,{signal:stop.signal,headers:{Range:'bytes='+lo+'-'+(hi-1)},credentials:'omit',referrerPolicy:'no-referrer'}),22000)
     if(r.status!==206||r.headers.get('Content-Range')!=='bytes '+lo+'-'+(hi-1)+'/'+size||r.headers.get('Content-Encoding'))throw Error('range')
     const reader=r.body.getReader()
     let at=lo
     for(;;){
      const {value,done}=await timeout41(reader.read(),22000)
      if(done)break
      if(at+value.length>hi)throw Error('range size')
      out.set(value,at);at+=value.length;got+=value.length;progress(got)
     }
     if(at!==hi)throw Error('range short')
    })))
    const buf=await verified(out.buffer,hash)
    if(signal.aborted)throw Error('已切换')
    if(cache)try{cache.put(url,new Response(buf)).catch(()=>{})}catch{}
    return buf
   }catch(e){
    cancel()
    if(signal.aborted)throw e
    progress(0)
    if(globalThis.hd88?.k===k)globalThis.hd88.retries++
   }finally{signal.removeEventListener('abort',cancel)}
  }
  return scheduleIO(signal,async()=>{
   const routes=[url,url,url],began=performance.now()
   const part=kits[k].parts.findIndex(p=>p[0]===name)+1||(legacy81[k]||legacy81.bt).findIndex(p=>p[0]===name)+1
   const item=raw?'预览':part?'分片'+part:'贴图'
   let pos=0,encoded=false
   const bytes=new Uint8Array(size)
   for(let i=0;i<routes.length;i++){
    if(signal.aborted)throw Error('已切换')
    const ctl=(i===0&&ahead)?ahead.ctl:new AbortController(),abort=()=>ctl.abort()
    signal.addEventListener('abort',abort)
    let stage='响应头',code=0
    try{
     const t56=i===0&&ahead?.start||performance.now()
     if(stat)Object.assign(stat,{start:t56,attempt:i+1,url,headers:0})
     let r=await timeout41(i===0&&ahead?ahead.response:fetch(routes[i],{headers:pos?{Range:'bytes='+pos+'-'}:{},priority:raw?'high':'auto',cache:i||cold41?'reload':'force-cache',credentials:'omit',referrerPolicy:'no-referrer',signal:ctl.signal}),Math.min(60000,15000+size/200+(raw?0:i*9000)))
     const headers56=i===0&&ahead?.headers||performance.now()
     if(stat)stat.headers=headers56
     code=r?.status||0
     if(!r?.ok)throw Error('资源请求失败')
     stage='传输'
     let result44
     if(r.body?.getReader){
      encoded=!!r.headers?.get?.('Content-Encoding')
      if(r.status===206){
       if(r.headers.get('Content-Range')!=='bytes '+pos+'-'+(size-1)+'/'+size){pos=0;throw Error('分片范围错误')}
      }else pos=0
      const reader=r.body.getReader(),buf=bytes
      while(true){
       const {value,done}=await timeout41(reader.read(),(raw&&ahead?.split?45000:14000)*(raw?1:i+1))
       if(done)break
       buf.set(value,pos);pos+=value.length;if(i||!ahead?.split)progress(pos)
      }
      if(pos!==size)throw Error('资源不完整')
      if(stat)stat.end=performance.now()
      stage='校验'
      await timeout41(verified(buf.buffer,hash),45000)
      result44=buf.buffer
     }else result44=await timeout41(check(r),45000)
     record56(name.slice(0,7)+"."+i+"@"+Math.round(headers56-t56),t56)
     const buf=result44
     progress(size)
     if(signal.aborted)throw Error('已切换')
     if(cache)try{cache.put(url,new Response(buf)).then(()=>{
      if(raw&&k==='bt')try{localStorage.setItem('yc9.preview88',name)}catch{}
     }).catch(()=>{})}catch{}
     return buf
    }catch(e){
     abort()
     if(!signal.aborted&&e.message==='下载超时')congestedUntil79=Date.now()+30000
     if(detail56&&!signal.aborted)record56('retry-'+name.slice(0,7)+'.'+i+'-'+pos,performance.now())
     // HTTP byte ranges refer to the encoded representation, not decoded stream offsets.
     if(encoded||pos>=size||ahead?.split)pos=0
     if(!raw&&globalThis.hd88?.k===k&&!signal.aborted)globalThis.hd88.retries++
     if(signal.aborted)throw e
     if(i===routes.length-1){
      // Only fixed labels, status codes and elapsed time are shown locally.
      const net=globalThis.navigator,kind=net?.connection?.effectiveType
      const hint=net?.onLine===false?'离线':['slow-2g','2g','3g','4g'].includes(kind)?'估计'+kind:'网络未知'
      const reason=e.message==='下载超时'?'超时':code>=400?' HTTP '+code:'失败'
      const err=Error('加载失败')
      err.summary80=k+' '+item+' '+stage+reason+' · '+(i+1)+'次 · '+Math.round(performance.now()-began)+'毫秒 · '+hint
      throw err
     }
    }finally{signal.removeEventListener('abort',abort)}
   }
  },raw)
 }
 async function timeout41(p,ms){
  let timer
  try{return await Promise.race([p,new Promise((_,no)=>{timer=setTimeout(()=>no(Error('下载超时')),ms)})])}
  finally{clearTimeout(timer)}
 }
 const stores=new Map()
 function store41(k){
  if(!stores.has(k))stores.set(k,(async()=>{try{return await timeout41(caches.open('yc9-tracksuit-'+kits[k].mesh.slice(0,12)),850)}catch{}})())
  return stores.get(k)
 }
 async function image41(file){
  const jpeg56=performance.now(),img=new Image(),src=URL.createObjectURL(new Blob([file],{type:new Uint8Array(file,0,1)[0]===82?'image/webp':'image/jpeg'}))
  try{
   await timeout41(new Promise((ok,no)=>{
    img.onload=()=>ok();img.onerror=()=>no(Error('纹理错误'));img.src=src
    if(img.decode)img.decode().then(ok,()=>{})
   }),15000)
   return img
  }finally{record56("jpeg",jpeg56);URL.revokeObjectURL(src)}
 }
 // Opt-in only. Keep compressed previews, never six decoded HD models.
 const stock82=new Map()
 let stocking82
 function cancelStock82(){
  if(stocking82){stocking82.abort();stocking82=null;pump()}
 }
 async function prepare82(button){
  if(stocking82){cancelStock82();button.textContent='预存已暂停 · 继续';return}
  if(!globalThis.crypto?.subtle){button.textContent='当前浏览器不支持预存';return}
  if(!data){button.textContent='当前人物显示后再点';return}
  const ctl=stocking82=new AbortController()
  const choices=Object.keys(stages).filter(k=>k!==selected&&!drafts.has(k)&&!resident41.has(k)&&!stock82.has(k)).sort((a,b)=>stages[a][1]-stages[b][1])
  let left=choices.length,errors=0
  function report(){button.textContent='预存 '+(6-left-errors)+'/6 · 点击暂停'}
  report()
  async function lane(){
   while(choices.length&&!ctl.signal.aborted){
    const k=choices.shift(),e=stages[k],storage=await store41(k)
    if(ctl.signal.aborted)return
    const child=new AbortController(),stop=()=>child.abort()
    ctl.signal.addEventListener('abort',stop,{once:true})
    const timer=setTimeout(stop,85000)
    try{
     let bytes
     if(storage)try{
      for(const [name,len,hash] of [e,draft81[k],previousDraft81[k]]){
       const match=await timeout41(storage.match('./'+name),750)
       if(!match?.ok)continue
       const b=await timeout41(match.arrayBuffer(),1200)
       if(b.byteLength===len){bytes=await verified(b,hash);break}
      }
     }catch{}
     if(!bytes){
      const u='./'+e[0]
      const r=await fetch(u,{signal:child.signal,priority:'high',credentials:'omit',referrerPolicy:'no-referrer',cache:'force-cache'})
      if(!r.ok)throw Error('preview')
      const b=await r.arrayBuffer()
      if(b.byteLength!==e[1])throw Error('size')
      bytes=await verified(b,e[2])
      if(storage)try{storage.put(u,new Response(bytes)).catch(()=>{})}catch{}
     }
     stock82.set(k,bytes)
    }catch{errors++}
    finally{clearTimeout(timer);ctl.signal.removeEventListener('abort',stop)}
    if(ctl.signal.aborted)return
    left--;report()
   }
  }
  await Promise.all([lane(),lane(),lane()])
  if(ctl.signal.aborted){
   if(!stocking82)button.textContent='预存已暂停 · 继续'
   return
  }
  stocking82=null;pump()
  button.textContent=errors?'还有 '+errors+' 套 · 点此重试':'六套预览已就绪'
 }
 async function first41(k,signal,progress){
  const stat={k,entered:performance.now()}
  globalThis.preview82=stat
  const e=stages[k],compressed=await read41(k,e,signal,n=>progress(n/e[1]),true,stat)
  stat.decode=performance.now()
  if(signal.aborted)throw Error('已切换')
  const b=await timeout41(inflateMesh76([compressed]),12000)
  const [nv,ni]=new Uint32Array(b,0,2),u=new Uint8Array(b)
  const bin=new ArrayBuffer(8+32*nv+4*ni)
  new Uint32Array(bin,0,2).set([nv,ni])
  const v=new Float32Array(bin,8,8*nv)
  for(let j=0;j<8;j++){
   let a=0
   for(let i=0;i<nv;i++){
    const p=8+j*2*nv+i,q=u[p]|u[p+nv]<<8
    a=(a+((q>>>1)^-(q&1)))<<16>>16
    v[8*i+j]=a/(j<3?7000:j<6?32767:30000)
   }
  }
  const end=unpack76(u,8+16*nv,new Uint32Array(bin),2+nv*8,ni,nv)
  const img=await image41(b.slice(end))
  stat.ready=performance.now()
  return {bin,img,draft:true}
 }
 async function full41(k,signal,progress){
  let m=kits[k],predict=true
  // Reuse a complete V80 cache. Cold visitors only fetch the smaller encoding.
  if(!cold41){
   const id=m.headCount?'bt':k,prior=legacy81[id]
   try{
    const store=await store41(id)
    if(store){
     const names=new Set((await timeout41(store.keys(),650)).map(r=>r.url.split('/').pop()))
     if(prior.every(p=>names.has(p[0]))&&!m.parts.slice(0,m.headCount||m.parts.length).every(p=>names.has(p[0]))){
      m={...m,parts:m.headCount?[...prior,...m.parts.slice(m.headCount)]:prior,headCount:m.headCount?prior.length:0}
      predict=false
     }
    }
   }catch{}
  }
  const {parts,nv,ni,jpgBytes,jpg,mesh}=m
  const total=parts.reduce((s,p)=>s+p[1],jpgBytes)+(m.face?.[1]||0),loaded=[]
  const metrics={k,total,loaded:0,cached:0,retries:0,slots:slots78()}
  if(!signal.aborted)globalThis.hd88=metrics
  const advance=(i,n)=>{metrics.loaded+=n-(loaded[i]||0);loaded[i]=n;progress(metrics.loaded/total)}
  async function geometry(){
   const buffers=[]
   // Keep available slots busy when a texture completes. The shared
   // scheduler caps all parts and garments together, including retries.
   const order=parts.map((_,i)=>i).sort((i,j)=>parts[j][1]-parts[i][1])
   let next=0
   async function lane(){
    while(next<parts.length){
     const i=order[next++]
     buffers[i]=await read41(k,parts[i],signal,n=>advance(i,n))
    }
   }
   await Promise.all(Array.from({length:Math.min(parts.length,slots78())},lane))
   const d56=performance.now()
   const out=await timeout41(unpack(buffers,m,null,predict),30000)
   metrics.decode=performance.now()-d56;record56("mesh",d56);return out
  }
  const [img,bin,face]=await Promise.all([read41(k,[m.image,jpgBytes,jpg],signal,n=>advance(parts.length,n)).then(image41),geometry(),
   m.face?read41(k,m.face,signal,n=>advance(parts.length+1,n)).then(image41):null])
  return {bin,img,face}
 }
 function required41(id){return [id]}
 function stop41(id){
  for(const [key,j] of jobs)if(!required41(id).includes(key.slice(1))){jobs.delete(key);j.ctl.abort()}
 }
 function request41(k,fast,cb){
  const cache=fast?drafts:resident41,tag=(fast?'L':'H')+k
  if(cache.has(k)&&!(fast&&resident41.has(k))){cb(1);return Promise.resolve(cache.get(k))}
  if(fast&&resident41.has(k)){cb(1);return Promise.resolve(resident41.get(k))}
  if(jobs.has(tag)){const j=jobs.get(tag);j.cb=cb;cb(j.n);return j.promise}
  const j={ctl:new AbortController(),cb,n:0}
  jobs.set(tag,j)
  j.promise=(fast?first41:full41)(k,j.ctl.signal,n=>{j.n=n;j.cb(n)}).then(result=>{
   if(!j.ctl.signal.aborted){
    cache.set(k,result)
    if(fast&&cache.size>6)cache.delete(cache.keys().next().value)
    if(!fast&&cache.size>(limited43?1:3))for(const old of cache.keys())if(!required41(selected).includes(old)){cache.delete(old);break}
   }
   return result
  }).catch(err=>{j.ctl.abort();throw err}).finally(()=>{if(jobs.get(tag)===j)jobs.delete(tag)})
  return j.promise
 }
 async function load(done,progress=()=>{}){
  failed=false
  globalThis.preview82={k:selected,cache:true,memory:true}
  const ticket=++generation,keys=required41(selected),started=performance.now()
  diagnostic80=''
  globalThis.hd88=null
  // Only publish a verified, complete mesh. A partial outfit never enters the renderer.
  async function pair(fast){
   let last=-1,lastBytes=0,lastTime=0
   const body=await request41(selected,fast,n=>{
    const p=Math.min(99,Math.floor(100*n))
    const now=performance.now(),bytes=globalThis.hd88?.loaded||0
    if(ticket===generation&&(p!==last||(!fast&&bytes!==lastBytes&&now-lastTime>250))){
     last=p;lastTime=now;lastBytes=bytes;progress(p,fast)
    }
   })
   if(ticket===generation){
    data=body
    if(fast)progress(0,false)
   }
  }
  if(!data&&!resident41.has(selected)){
   try{await pair(true)}catch(e){if(ticket===generation)console.warn(e)}
  }
  if(ticket!==generation)return
  try{await pair(false)}catch(e){if(ticket===generation){failed=true;resume80=true
   diagnostic80=e.summary80||selected+' 资源处理失败 · '+((performance.now()-started)/1000).toFixed(1)+'秒'
   console.warn(diagnostic80)}}
  if(ticket===generation)done()
 }

 function fit(canvas,angle,portrait){
  if(!data)return false
  if(!studio){
   mirror=document.createElement('canvas')
   mirror.width=canvas.width;mirror.height=canvas.height
   const gl=mirror.getContext('webgl',{antialias:true,alpha:true})
   if(!gl)return false
   const draw=renderer(gl,false)
   free43=draw.release
   mirror.addEventListener("webglcontextlost",()=>{studio=free43=null})
   studio=(s,p)=>{
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    if(!draw(s,[0,0,0,1],[1,0,0,1],p))return false
    const g=canvas.getContext('2d');g.clearRect(0,0,canvas.width,canvas.height);g.drawImage(mirror,0,0);return true
   }
  }
  let scale=portrait?1.47:.463
  return studio({yaw:angle,x:0,z:0,base:0,walk:0,run:0,phase:0,side:0,forward:1,look:0,jumping:0,seat:0},[scale*canvas.height/canvas.width,scale,portrait?3.41:2,0])
 }
 return {prepare82,limited81:limited43,motion,load,renderer,suspend80,get diagnostic80(){return diagnostic80},get reduced(){return !!data?.reduced},select,fit,closeFit,rebind(){if(data)data={...data}},active,get ready(){return !!data&&!data.draft},get visible(){return !!data},get failed(){return failed}}
})()
