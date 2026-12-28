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
  if(limited43)free43?.()
 }
 const kits={"gp":{"nv":201100,"ni":1020000,"mesh":"cfa4419001034c4b38c76d6932878490c8bc3747efaf0b6efae83ac7387bf507","negativeZero":[18964,22627,42827,95435,95667,190555,308875,399210,718794,754578,756298,1043338,1123386,1143058,1602645],"image":"gp-1ca5e9e94355.jpg","jpg":"1ca5e9e94355351d23e8faf79e86eadc8fe03ad4e3662984b4f309ccfaee1edf","jpgBytes":2387887,"parts":[["gp-cd686296b585.bin",1000000,"cd686296b58593a9c8a9f2cbc92b0c841d7c6d7cf78c5025757543db1b292f3f"],["gp-c65ba7052a7e.bin",1000000,"c65ba7052a7e0fb76ba66d6eda2751d306800ecd2580b173fd1c5ef39114281c"],["gp-3a2d2e405b2f.bin",1000000,"3a2d2e405b2f432c2e1ec7cafac35df52521b8e92514d15738e31d58be1c412c"],["gp-58140b64503e.bin",715433,"58140b64503e86563c75e920b9dd797782bea592b7c14f737bc33a9bab0abd44"]],"q16":true},"gf":{"nv":215411,"ni":1020000,"mesh":"f11e2bbc9a9719163a2a0e674d50198266edac17bc05d90344b235b9de7cce7a","negativeZero":[30805,31651,48132,48148,55971,56637,94226,98570,218994,331554,731866,749938,891667,943747,1041418,1170570,1170578,1170594,1182906,1523396],"image":"gf-5f33e25e52d3.jpg","jpg":"5f33e25e52d374fad42071a4caf08812a87588da6d257409c4f0a739ce1a60f3","jpgBytes":2257143,"parts":[["gf-f7e5e9c99c05.bin",1000000,"f7e5e9c99c053ae3beb3575c3a853bc25f4a3f21b89fd9c525b9407a9eef4800"],["gf-32798d564fa1.bin",1000000,"32798d564fa1b01e4dc65d4b361c8653481857149a33827468db5d7b5f0f037e"],["gf-d70472dc2479.bin",1000000,"d70472dc24794c20e28efa3333433dbc8ff35f406354824916b933b993086ef8"],["gf-e97ea7f3e0d3.bin",938649,"e97ea7f3e0d39420274b25276f0b0f66a0aea01ac242141133268709ad76163e"]],"q16":true},"bp":{"nv":197792,"ni":1020000,"mesh":"b075dec708d2ee7e520da484234d56147a12f3c3e4ea061b169b06b2138c6174","image":"bp-dd1160307720.jpg","jpg":"dd11603077200be37aaa5fe8b561ed493ce79c4396c07507313b96533b5e3b89","jpgBytes":2354973,"parts":[["bp-d7b89736ec83.bin",1000000,"d7b89736ec830a8ed5da1e2aee03df13b761acdc58c54ee6526dfb6278aa15df"],["bp-22306fcd6f0d.bin",1000000,"22306fcd6f0d2119617474d88ccff430cc6968153dea66457662649fafc94165"],["bp-b2a1b609d38e.bin",1000000,"b2a1b609d38eec5f1e27e0a03b7bfa5cc5ebf28778a133f5ff851b70c4a24cc7"],["bp-67279f4bd893.bin",654327,"67279f4bd893c5b2b0bf47cbd8a0fdbec92b79e6cbe2580b4ebbd81bb6dd6058"]],"negativeZero":[22602,172426,220716,235772,235780,275221,278277,353179,373203,389187,404107,495922,502164,609000,614626,634064,748771,873232,905202,1079156],"q16":true},"bf":{"face":["bf-c28ac07ccfa4.jpg",2614705,"c28ac07ccfa43d5121abdc2299546cf8e10581fa88a97307ed92ceb537b449bb"],"nv":472003,"ni":2118261,"mesh":"21a221486c2df461e23adfacd9af174c9cb9d7c7a97fa8c4ab73bc8dbd9eb80b","image":"bf-6f07d87f527b.jpg","jpg":"6f07d87f527bc51f4c850fb750c95be7b71561dc8d83b6587fba91238369e347","jpgBytes":2556863,"parts":[["bf-c095c650c951.bin",1000000,"c095c650c951d3471c9ad27cbc806c9a09ff299a7a75ea70b7f0db74908b2c47"],["bf-dd59b2fd6e1b.bin",1000000,"dd59b2fd6e1b9629586ab90dcc219d71fc57be4871730664d56cefdcf319de6a"],["bf-26433a7fe1cc.bin",1000000,"26433a7fe1cc53c24555c5a292d696350e26cf39cb34fbcc2e1a945008fa7ec9"],["bf-58d594064e4c.bin",1000000,"58d594064e4c2df58b1a21a2f6bbd8428204a4cdde9757d1deadf8039c3d6d7f"],["bf-1e4fa058971c.bin",1000000,"1e4fa058971c3d6145a6fa19742476a2f59e72a86111ce84e438da03cd35629b"],["bf-e8326bfed4da.bin",1000000,"e8326bfed4dac0c9dc5e2811a0a95286a9104a8a4fc91944062ff7df2ab376d7"],["bf-fe3d9e3618ed.bin",1000000,"fe3d9e3618ed36350ff7e50ccac4a4df341035e303269c81e43b35850f78a80d"],["bf-d5422d01986d.bin",1000000,"d5422d01986ddfc19d19a9b49fd921de071010aed05899b569bfd1fc33de2f8b"],["bf-175a33654e9c.bin",426456,"175a33654e9c15354366f77a8e4dbb352ed414c06ad9dc09ef11b47a5de7fc2c"]],"negativeZero":[68770,112050,145658,159957,160021,887488,890544,890632,949373,1195402,1655605,1752675,1942765,2032099,2300034,2315620,2410856,2446965,2484604,2518416,2611148,2639355,2835972,2933176,2943884,2953832,2958136,3104675,3496476,3613323],"q16":true},"gt":{"nv":206455,"ni":1020000,"mesh":"32b3560c8c51d60e61e259ea03c5cb1c4457c18d5a8338ae66f72dfec1c03950","image":"gt-f13c502bd121.jpg","jpg":"f13c502bd121548814d1f95f0eaa4ddd5d493a808f3fed87d0fad337daed374a","jpgBytes":2999349,"parts":[["gt-68c61f53afab.bin",1000000,"68c61f53afaba0cb75a73d812181e4eab7c0413b160e9d45788d06de06c8b9ff"],["gt-d099fc392cec.bin",1000000,"d099fc392cecdba034aa1734770191515630bb8e072c8a23bc382afc7f31d149"],["gt-dc894cec424c.bin",1000000,"dc894cec424ce115c4a8f4fa2fbb586bdfb0f17177aca6a9dbbdbbc4878ebe02"],["gt-f82ed396144b.bin",818606,"f82ed396144bd6a4c8f5c57a82fb6a5f3eb6fbb63174aac366e8a75bfc6cfde7"]],"negativeZero":[12977,24291,253619,431800,472500,472580,479160,815373,1037573,1043788,1078002,1373464],"q16":true}}
 const key=s=>(s.girl?'g':'b')+s.kit[0]
 const active=s=>key(s)==='bt'||!!kits[key(s)]
 let selected='bt',generation=0
 const pending=new Map();let lastHead
 function select(s){
  const next=key(s)
  if(selected===next)return
  stop41(next);if(detail56)globalThis.trace56=[];selected=next;generation++;failed=false;data=resident41.get(next)||drafts.get(next)||null
 }
 // Model axes: +Z forward, +X character left, Y measured from soles.
 // The shared rig runs once per pose. Both cameras, shadows and terrain use its footprints.
 const sat=t=>Math.max(0,Math.min(1,t))
 const ease=t=>sat(t)**2*(3-2*sat(t))
 function motion(s){
  const walk=s.walk,run=s.run,jump=s.jumping,sit=s.seat
  const pace=sat(run/Math.max(.001,walk))
  const beat=(s.phase/Math.PI+16)%1
  const stance=.55-.20*pace
  const flight=.075*run*Math.sin(Math.PI*sat((beat-.70)/.30))**2
  const contact=.5+.5*Math.cos(2*s.phase-.80)
  const drop=sit?sit+.163-1.98:
    walk*(-.033-.076*contact)+run*(-.036-.035*contact)+flight-.085*jump-(s.landing||0)-.59*(s.crouch||0)
  // Rest-space outsole extent relative to each ankle. The margin covers toe roll.
  const [heel,front,width]=({bt:[.207,.47,.15],bp:[.205,.46,.145],bf:[.19,.444,.144],
    gt:[.162,.468,.141],gp:[.212,.466,.138],gf:[.167,.418,.128]})[selected]
  const foot=side=>{
   const t=(s.phase/(Math.PI*2)+(side>0?.5:0)+8)%1
   const u=sat((t-stance)/(1-stance)),k=Math.sin(u*Math.PI)
   // A planted sole moves back by the distance travelled during support.
   const swing=t<stance?1-2*t/stance:2*ease(u)-1
   const drive=walk*swing-run*.23*k*(1-u)
   const stride=stance*(s.stairs?14/12:1.35+.8*pace)
   const dz=drive*s.forward*stride+jump*(.10+.18*side)
   const drift=-s.side*drive*.152
   // Widen the leading foot for a side-step without crossing ankles.
   const x=side*((selected[0]==="g"?.196:selected==="bt"?.248:.233)-(selected[0]==="g"?.028:.043)*walk-.008*run+.137*Math.abs(s.side)*walk)+drift
   const z=sit?(s.bench?1.127:.903):-.051+dz
   const toe=(walk*.19+run*.55)*k*(1-u)-.092*walk*Math.sin(Math.PI*u**3)
   const lift=walk*k*(.139+(s.stairs?.228:0))+.45*run*k*(1.31-u)+flight+jump*(.28+.13*side)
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
   const arm=.042-.249*walk*shoulder-run*(.364+.286*shoulder)+jump*(.14-.20*side)
   const elbow=.14*walk+run*(1.196-.132*shoulder)+.45*jump
   return {x,z,y,toe,arm:sit?-.10:arm+.38*(s.crouch||0),elbow:sit?.90:elbow+.64*(s.crouch||0),lift,ground}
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
     leg=mix(leg*(1.-skirt*(sit>0.?0.:.75)),(1.-arm)*(1.-smoothstep(1.74,2.03,h)),sit>0.?0.:bend);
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
    if(sit>0.)knee=vec2(max(hip.x,ankle.x+.806),.887);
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
     v.yz=mix(v.yz,cloth,top*drape);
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
    v.x+=arm*side*(.017*wrist-float(sit>0.)*(stepH.y>.5?.142*(1.-smoothstep(1.96,2.64,h)):.155*wrist)+.019*walk+.048*jump+.025*run-.047*run*wrist);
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
  stitch=(stepH.y==3.)?vec2((pos.x+.317)/.279,(3.039-pos.y+.052*(-.18-pos.x))/.069):vec2(-1.);
  neckBlend=0.;
  anchor=vec4(pos,stepH.y); st=uv;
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
 function renderer(gl,log){
  const body=partRenderer(gl,log)
  return Object.assign((s,cam,angles,projection,restore)=>body(data,s,cam,angles,projection,restore),{release:body.release})
 }
 function partRenderer(gl,log){
  const uintIndices=!!gl.getExtension('OES_element_index_uint')
  const fs=(log?'#extension GL_EXT_frag_depth : enable\n':'')+`
  precision highp float;
  varying vec3 normal; varying vec2 st; varying float distanceZ,hideHead,neckBlend; varying vec2 stitch; varying vec4 anchor;
  uniform sampler2D cloth,letters; uniform bool separateFace;
  void main(){
   if(hideHead>3.20)discard;vec3 N=normalize(normal);
   vec3 albedo=texture2D(cloth,separateFace?vec2(st.x*2.,st.y):st).rgb;
   if(separateFace && st.x>.5)albedo=texture2D(letters,vec2(st.x*2.-1.,st.y),-2.35).rgb;
   if(anchor.w==3.){
    float y=anchor.y,x=abs(anchor.x),z=anchor.z;
    float tissue=smoothstep(.40,.78,albedo.r)*smoothstep(.05,.16,albedo.r-albedo.b);
    if(y>3.30){
     float fringe=smoothstep(.252,.259,z+.99*x*x+max(0.,3.741-y)*.27*smoothstep(.044,.079,x))*smoothstep(3.659,3.682,y);
     float outer=smoothstep(.158,.178,x)*smoothstep(.116,.163,z)*smoothstep(3.616,3.676,y);
     float lock=smoothstep(.161,.167,x)*smoothstep(.096,.114,z)*(1.-smoothstep(.13,.17,z))*smoothstep(3.575,3.615,y)*(1.-smoothstep(3.672,3.71,y));
     float back=(1.-smoothstep(-.052,-.028,z))*smoothstep(.09,.108,x)*smoothstep(3.324,3.375,y);
     float hair=max(fringe,max(lock,back))*smoothstep(.215,.49,albedo.r);
     albedo=mix(albedo,vec3(.111,.074,.070)+.055*albedo.r,hair);
     float tone=tissue*(1.-hair)*(1.-smoothstep(3.465,3.525,y)*(1.-smoothstep(.125,.159,x)));
     albedo=mix(albedo,vec3(.91,.734,.695)+(albedo-vec3(.925,.716,.668))*.54,tone*.68);
    }else if(x>.32 && y>1.1 && y<2.0){
     albedo=mix(albedo,vec3(.91,.73,.688)+.65*(albedo-vec3(.938,.70,.65)),tissue*.73);
    }
   }


   // Local rest-space material corrections. Keep mask fixed through animation.
   if(anchor.w>3.5 && anchor.y>3.34 && anchor.y<3.68){
    vec3 q=anchor.xyz;
    float x=q.x, y=q.y, z=q.z;
    if(anchor.w<4.5){
     float line=smoothstep(.062,.088,x)*(1.-smoothstep(.115,.143,x))*(1.-smoothstep(-.005,.006,z))*smoothstep(3.35,3.39,y)*(1.-smoothstep(3.51,3.55,y));
     albedo=mix(albedo,vec3(.161,.108,.105)+.028*albedo.r,line);
    }else{
     x=abs(x); float neck=smoothstep(.06,.09,x)*(1.-smoothstep(.117,.149,x))*(1.-smoothstep(.034,.061,z))*smoothstep(3.35,3.4,y)*(1.-smoothstep(3.497,3.535,y))*smoothstep(.28,.58,albedo.r);
     albedo=mix(albedo,vec3(.928,.706,.664)-vec3(.10)*smoothstep(.0,.06,-z),neck);
     float spot=1.-smoothstep(.55,1.,length((q-vec3(.13,3.495,.083))/vec3(.017,.021,.022)));
     albedo=mix(albedo,vec3(.909,.697,.658),spot);
     float ear=(1.-smoothstep(.69,1.,length((q-vec3(.163,3.602,.056))/vec3(.043,.06,.033))))*(1.-smoothstep(.21,.69,albedo.r));
     albedo=mix(albedo,vec3(.69,.39,.32)+albedo*.20,ear);
    }
   }


   if(anchor.w>.5 && anchor.w<2.5 && anchor.y>3.32){
    vec3 q=anchor.xyz;
    float redness=smoothstep(.22,.52,albedo.r-albedo.g)*smoothstep(.45,.87,albedo.r);
    float eye=smoothstep(3.53,3.57,q.y)*(1.-smoothstep(3.68,3.72,q.y))*smoothstep(.08,.14,q.z);
    albedo=mix(albedo,vec3(.685,.47,.424)+.23*albedo.g,redness*eye*.89);

   }

   


   if(abs(anchor.w-2.)<.25){
    float x=abs(anchor.x),y=anchor.y;
    float bare=max(smoothstep(3.25,3.37,y),smoothstep(.34,.41,x)*smoothstep(1.38,1.51,y)*(1.-smoothstep(1.88,2.04,y)));
    float skin59=bare*smoothstep(.40,.72,albedo.r)*smoothstep(.06,.17,albedo.r-albedo.b);
    albedo+=skin59*vec3(.008,.018,.019);
    float mouth=length(vec2(x/.062,(y-3.502)/.015));
    albedo+=vec3(.004,-.022,-.017)*(1.-smoothstep(.65,1.14,mouth))*smoothstep(.16,.21,anchor.z);
   }
   if(abs(anchor.w-4.)<.25){
    vec3 q=anchor.xyz;
    float e=length((vec2(abs(q.x),q.y)-vec2(.083,3.649))/vec2(.068,.044));
    float weight=(1.-smoothstep(.8,1.24,e))*smoothstep(.083,.146,q.z);
    float red=smoothstep(.112,.39,albedo.r-albedo.g)*smoothstep(.25,.57,albedo.r);
    albedo=mix(albedo,vec3(.73,.518,.475)+vec3(.17,.29,.28)*albedo.g,weight*red*.80);
   
    float iris=length((vec2(abs(q.x),q.y)-vec2(.081,3.651))/vec2(.027,.026));
    float ring=smoothstep(.26,.72,iris)*(1.-smoothstep(.80,1.06,iris));
    albedo+=vec3(.121,.066,.034)*ring*weight*(1.-smoothstep(.15,.37,albedo.r))*smoothstep(3.647,3.663,3.655+(3.652-q.y));
   }
   if(abs(anchor.w-2.)<.25){
    vec3 a=anchor.xyz;
    float skin=smoothstep(.22,.54,albedo.r)*smoothstep(.048,.15,albedo.r-albedo.b);
    if(st.x>.5) {
     albedo+=vec3(.137,.13,.131)*skin;
     vec2 iris61=vec2(abs(a.x)-.076,a.y-3.648);
     float e=length(iris61/vec2(.044,.022));
     float eye=(1.-smoothstep(.84,1.17,e))*smoothstep(.145,.175,a.z);
     float dark=1.-smoothstep(.18,.38,albedo.r);
     float iris=1.-smoothstep(.012,.018,length(iris61));
     albedo+=eye*iris*dark*vec3(.102,.065,.038)*(1.-smoothstep(-.008,.002,iris61.y));
     albedo=mix(albedo,vec3(.99,.963,.93),.87*eye*(1.-smoothstep(.0017,.0042,length(iris61-vec2(-.005,.004)))));
     albedo.gb+=eye*smoothstep(.16,.35,albedo.r-albedo.g)*vec2(.052,.049);
     float white=smoothstep(.44,.71,albedo.r)*(1.-smoothstep(.057,.14,albedo.r-albedo.b));
     albedo=mix(albedo,vec3(.986,.969,.953),.55*eye*white);
     
    }
    float ring=3.376+.038*(1.-smoothstep(-.112,.013,a.z));
    float band=(1.-smoothstep(.009,.062,abs(a.y-ring)))*(1.-smoothstep(.102,.132,a.z));
    albedo=mix(albedo,vec3(.944,.766,.701),band*(1.-smoothstep(.012,.04,abs(a.y-ring))*(1.-skin*.88)));
   }

   if(abs(anchor.w-4.)<.25){
    vec3 a=anchor.xyz;float ax=abs(a.x);
    float rear=(1.-smoothstep(-.025,.012,a.z))*smoothstep(.05,.078,ax)*smoothstep(3.225,3.32,a.y)*(1.-smoothstep(3.568,3.584,a.y));
    float fringe=smoothstep(.155,.176,ax)*smoothstep(.056,.09,a.z)*smoothstep(3.60,3.625,a.y)*smoothstep(.213,.239,a.z+ax*ax*2.9)*(1.-smoothstep(3.7,3.74,a.y));
    float loose=smoothstep(.162,.177,ax)*smoothstep(.069,.085,a.z)*smoothstep(3.554,3.58,a.y)*(1.-smoothstep(3.65,3.68,a.y));
    fringe=max(fringe,loose);
    float crimson=smoothstep(.16,.31,albedo.r-albedo.g)*smoothstep(.13,.16,ax)*smoothstep(3.635,3.65,a.y);
    fringe=max(fringe,crimson);
    vec3 hair=vec3(.14,.091,.083)+.061*albedo.r;
    albedo=mix(albedo,hair,max(rear,fringe)*smoothstep(.11,.22,albedo.r));
   }
   float key=max(dot(N,normalize(vec3(.55,.69,.63))),0.);
   float fill=max(dot(N,normalize(vec3(-.76,.16,.5))),0.);
   float rim=pow(1.-abs(clamp(N.z,-1.,1.)),3.)*max(N.y+.35,0.);
   vec3 rgb=albedo*(vec3(.749,.762,.79)+vec3(.318,.291,.273)*key+.151*fill+.044*N.y)+.062*rim;
   float skin=smoothstep(.02,.095,albedo.r-albedo.b)*smoothstep(.3,.58,albedo.r);
   rgb=mix(rgb,vec3(.875,.69,.634)*(.93+.08*key),.79*neckBlend*skin);
   gl_FragColor=vec4(rgb,1.);
  `+(log?'gl_FragDepthEXT=min(.999998,log2(1.+max(distanceZ,.00001))/log2(8193.));':'')+'}'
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
  const letters=gl.createTexture(),print=gl.getUniformLocation(pg,'letters')
  const separateFace=gl.getUniformLocation(pg,'separateFace')
  let portrait=null,stitched=false
  let count=0,resident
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
     gl.bufferData(gl.ARRAY_BUFFER,ni*32,gl.STATIC_DRAW)
     const strip=new Float32Array(8192*8)
     for(let j=0;j<ni;j+=8192){
      const len=Math.min(8192,ni-j)
      for(let i=0;i<len;i++)for(let c=0;c<8;c++)strip[i*8+c]=verts[faces[j+i]*8+c]
      gl.bufferSubData(gl.ARRAY_BUFFER,j*32,strip.subarray(0,len*8))
     }
    }
    if(gl.getError())throw Error("角色显存不足")
    // Validate actual level zero on upload. Complete geometry can still sample black.
    function upload62(target,img){
     gl.bindTexture(gl.TEXTURE_2D,target)
    const cap=gl.getParameter(gl.MAX_TEXTURE_SIZE)
    const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height
    const prev=gl.getParameter(gl.FRAMEBUFFER_BINDING)
    let ok=false,err
    for(const limit of [cap,Math.min(2048,cap),Math.min(1024,cap)]){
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
      if(!err&&!(W&(W-1))&&!(H&(H-1))){
       gl.generateMipmap(gl.TEXTURE_2D)
       if(!gl.getError())gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
      }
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
    record56(data.draft?"previewGPU":"hdGPU",begin56)
    count=ni;resident=data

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
   }else if(selected==='gt'){
    gl.activeTexture(gl.TEXTURE1)
    foliage=gl.getParameter(gl.TEXTURE_BINDING_2D)
    gl.bindTexture(gl.TEXTURE_2D,letters)
    if(!stitched){
     const patch=document.createElement('canvas')
     patch.width=512;patch.height=128
     const pen=patch.getContext('2d')
     pen.fillStyle='white';pen.font='italic bold 80px Georgia,serif';pen.textAlign='center'
     pen.fillText('Achieve excellence',256,90,477)
     gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,patch)
     gl.generateMipmap(gl.TEXTURE_2D);stitched=true
    }
    gl.uniform1i(print,1);gl.activeTexture(gl.TEXTURE0)
   }else gl.uniform1i(print,0)
   U('camera',...cam);U('proj',...projection);U('dir',...angles)
   U('model',s.x,s.base,s.z,s.yaw)
   U('gait',s.walk,s.run,s.jumping,s.seat)
   const {left:L,right:R,drop}=s.motion||motion(s)
   U('action',s.phase,s.forward,s.side,drop)
   U('leftFoot',L.x,L.y,L.z,L.toe)
   U('rightFoot',R.x,R.y,R.z,R.toe)
   U('anglePair',L.arm,L.elbow,R.arm,R.elbow)
   U('stepH',s.crouch||0,({bp:1,bf:2,gt:3,gp:4,gf:5}[selected]||0),s.breath||0,s.compensate||0)
   if(uintIndices)gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,0);else gl.drawArrays(gl.TRIANGLES,0,count)
   if(data.face||selected==='gt'){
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
 const original={"nv":246680,"ni":1331874,"parts":[["m36-f727b8a615fa.bin",786432,"f727b8a615fa5e31ec6cdac79b50579e94f0736e4fc3fddfc5615402a3174d41"],["m36-d81a63c069f9.bin",786432,"d81a63c069f9c371e6dbe424490df5e3b159f9022399874d683154ed9b5ff5b0"],["m36-512b5fd64448.bin",786432,"512b5fd6444814eb842fe514b3ec094c9bdc1186bd614783302dc540b050e618"],["m36-8228dc8211d0.bin",786432,"8228dc8211d066fc4493abad7dec7a8e89bdc14a70cbebb3775785d17186d1e1"],["m36-9de2c5b9599b.bin",786432,"9de2c5b9599b24843f81f76b3e7472d8bc14185fd45034c41d279296a3da70be"],["m36-af4b5182a68e.bin",786432,"af4b5182a68e8ec9918018b1cf55a377f873065a7524df4af7dfc497c3144767"],["m36-3057e6264024.bin",786432,"3057e62640244a57b5685618122d3015990edbb42546b13c57914776543fa2c2"],["m36-5c0cb5ffae23.bin",786432,"5c0cb5ffae2349c84b06355744488196d7e90fb2f6f4804cfa53500d996f75c5"],["m36-b6fb93443ab3.bin",786432,"b6fb93443ab3bba45d3336ba297efedfda708c8f953fe285a67088a9f7963adb"],["m36-bcdaf504d62a.bin",318573,"bcdaf504d62a2728a123f4c862170ef2e079eefcf617d4b260ee6fa639d1e9b9"]],"mesh":"043d90a37a9a80529fcea376242702284c5cda575b179e071d306d2a8c97fe2b","jpg":"4dbaaa8a43631628484a667d7e7214c8dff3545f6b6f44b8ae7dd9d1c5839d29","jpgBytes":2241707}
 async function verified(bytes,hash){
  if(globalThis.crypto?.subtle){
   const sum=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))
   const hex=Array.from(sum,b=>b.toString(16).padStart(2,'0')).join('')
   if(!hex.startsWith(hash))throw Error('资源校验失败')
  }
  return bytes
 }
 async function unpack(parts,transport){
  const {nv,ni}=transport
  const stream=new Blob(parts).stream().pipeThrough(new DecompressionStream('gzip'))
  const bytes=new Uint8Array(await new Response(stream).arrayBuffer())
  if(transport.q16){
   if(bytes.length!==16*nv+4*ni)throw Error('角色分片不完整')
   const bin=new ArrayBuffer(8+nv*32+ni*4)
   new Uint32Array(bin,0,2).set([nv,ni])
   const vertices=new Float32Array(bin,8,8*nv),indices=new Uint32Array(bin,8+nv*32,ni)
   const scale=[44000,16000,44000,32767,32767,32767,65535,65535]
   for(let c=0;c<8;c++){
    const p=c*2*nv,signed=c!==1&&c<6
    for(let i=0,v=0;i<nv;i++){
     v=(v+bytes[p+i]+(bytes[p+nv+i]<<8))&65535
     vertices[8*i+c]=(signed?v<<16>>16:v)/scale[c]
    }
   }
   const p=16*nv
   for(let i=0,v=0;i<ni;i++){
    v=(v+bytes[p+i]+(bytes[p+ni+i]<<8)+(bytes[p+ni*2+i]<<16)+(bytes[p+ni*3+i]<<24))>>>0
    if(v>=nv)throw Error('网格索引错误')
    indices[i]=v
   }
   // Delta-coded integers lose the sign bit of -0. Restore the exact source bytes before hashing.
   for(const offset of transport.negativeZero||[])vertices[offset]=-0
   return verified(bin,transport.mesh)
  }
  if(bytes.length!==32*nv+4*ni)throw Error('模型数据不完整')
  const out=new Uint32Array(2+8*nv+ni)
  out[0]=nv;out[1]=ni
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
  for(let i=0;i<8;i++)plane(2+i,8,nv)
  plane(2+8*nv,1,ni)
  return verified(out.buffer,transport.mesh)
 }
 const stages={"bt":["bt-3e9a89e77d43.bin",739188,"3e9a89e77d437cb8ed4528dabcf81d73303a46418cce87f3526ba7a2e3d90443","bt-043d90a37a9a.raw"],"gp":["gp-f99f6357c063.bin",581423,"f99f6357c063490c62777128f1810ecab8d413c6d9ae91c547c049558402bac4","gp-cfa441900103.raw"],"gf":["gf-50315346518e.bin",587584,"50315346518e2dbab3aaabce9d04e25278ef8943ae48c7dc519947220f5cbea9","gf-f11e2bbc9a97.raw"],"bp":["bp-fd8690ddba12.bin",578406,"fd8690ddba12d7c279cb98008e1f0a7176e24f42a8c037317c07b6cbd2b5b6b8","bp-b075dec708d2.raw"],"bf":["bf-4e15a8bfe0e7.bin",1064444,"4e15a8bfe0e795323673197ab776df4e5d0677522a0b8fe02fccf6d80bb45fd2","bf-21a221486c2d.raw"],"gt":["gt-d725ac3c9a7c.bin",589779,"d725ac3c9a7cfbb3e11380bc7bb1b14e36ec9d6ef3d0f4b702d4e3777ca7d6be","gt-32b3560c8c51.raw"]}
 // Keep at most two active HTTP transfers across both halves and all selections.
 const resident41=new Map(), drafts=new Map(), jobs=new Map(), waiters=[]
 let busy=0
 function pump(){
  while(busy<2&&waiters.length){
   const j=waiters.shift()
   if(j.signal.aborted){j.reject(Error('已切换'));continue}
   busy++
   j.fn().then(j.resolve,j.reject).finally(()=>{busy--;pump()})
  }
 }
 function scheduleIO(signal,fn){
  return new Promise((resolve,reject)=>{waiters.push({signal,fn,resolve,reject});pump()})
 }
 const detail56=typeof location!=='undefined'&&new URLSearchParams(location.search).has('trace')
 const record56=(id,t)=>{if(detail56)(globalThis.trace56??=[]).push(id+':'+Math.round(t)+'+'+Math.round(performance.now()-t))}
 const cold41=typeof location!=='undefined'&&new URLSearchParams(location.search).get('timing')==='cold'
 async function read41(k,entry,signal,progress,raw=false){
  const [name,size,hash]=entry,url='./'+name
  const pending=globalThis.early44
  if(pending){
   delete globalThis.early44
   if(pending.url!==url)pending.ctl.abort()
  }
  const ahead=pending?.url===url?pending:null
  const cache=await store41(k)
  async function check(r){
   if(!r?.ok)throw Error(name)
   const buf=await r.arrayBuffer()
   if(buf.byteLength!==size)throw Error('资源长度错误')
   return verified(buf,hash)
  }
  if(!cold41&&cache)try{
   const buf=await timeout41(cache.match(url).then(check),1000)
   ahead?.ctl.abort();progress(size);return buf
  }catch{}
  return scheduleIO(signal,async()=>{
   const ref='yidingduan597-hash/yc9-campus-walk',rev=k==='bt'?'4b70a6c506687dd0bb1a46fc28781043789dab9e':'1346419f022cd42ad7884fc5701caa264406cf6b'
   const routes=[url]
   if(k==='bt'&&!raw&&globalThis.crypto?.subtle&&globalThis.location?.protocol==='https:'&&!globalThis.navigator?.connection?.saveData)
    routes.push('https://cdn.jsdelivr.net/gh/'+ref+'@'+rev+'/'+name.split('?')[0],'https://raw.githubusercontent.com/'+ref+'/'+rev+'/'+name.split('?')[0])
   routes.push(url)
   for(let i=0;i<routes.length;i++){
    if(signal.aborted)throw Error('已切换')
    const ctl=(i===0&&ahead)?ahead.ctl:new AbortController(),abort=()=>ctl.abort()
    signal.addEventListener('abort',abort)
    try{
     const t56=i===0&&ahead?.start||performance.now()
     let r=await timeout41(i===0&&ahead?ahead.response:fetch(routes[i],{cache:i||cold41?'reload':'force-cache',credentials:'omit',referrerPolicy:'no-referrer',signal:ctl.signal}),9000)
     const headers56=i===0&&ahead?.headers||performance.now()
     if(!r.ok)throw Error(name+' '+r.status)
     let result44
     if(r.body?.getReader){
      const reader=r.body.getReader(),buf=new Uint8Array(size)
      let pos=0
      while(true){
       const {value,done}=await timeout41(reader.read(),14000)
       if(done)break
       buf.set(value,pos);pos+=value.length;progress(pos)
      }
      if(pos!==size)throw Error('资源不完整')
      await timeout41(verified(buf.buffer,hash),45000)
      result44=buf.buffer
     }else result44=await timeout41(check(r),45000)
     record56(name.slice(0,7)+"."+i+"@"+Math.round(headers56-t56),t56)
     const buf=result44
     progress(size)
     if(cache)try{cache.put(url,new Response(buf)).catch(()=>{})}catch{}
     return buf
    }catch(e){
     abort()
     if(signal.aborted||i===routes.length-1)throw e
    }finally{signal.removeEventListener('abort',abort)}
   }
  })
 }
 async function timeout41(p,ms){
  let timer
  try{return await Promise.race([p,new Promise((_,no)=>{timer=setTimeout(()=>no(Error('下载超时')),ms)})])}
  finally{clearTimeout(timer)}
 }
 const stores=new Map()
 function store41(k){
  if(!stores.has(k))stores.set(k,(async()=>{try{return await timeout41(caches.open('yc9-tracksuit-'+(kits[k]||original).mesh.slice(0,12)),850)}catch{}})())
  return stores.get(k)
 }
 async function image41(file){
  const jpeg56=performance.now(),img=new Image(),src=URL.createObjectURL(new Blob([file],{type:'image/jpeg'}))
  try{
   await timeout41(new Promise((ok,no)=>{
    img.onload=()=>ok();img.onerror=()=>no(Error('纹理错误'));img.src=src
    if(img.decode)img.decode().then(ok,()=>{})
   }),15000)
   return img
  }finally{record56("jpeg",jpeg56);URL.revokeObjectURL(src)}
 }
 async function first41(k,signal,progress){
  const e=stages[k],compressed=await read41(k,e,signal,n=>progress(n/e[1]),true)
  const b=await timeout41(new Response(new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),12000)
  const [nv,ni]=new Uint32Array(b,0,2),end=8+16*nv+2*ni
  const q=new Int16Array(b,8,8*nv),bin=new ArrayBuffer(8+32*nv+4*ni)
  new Uint32Array(bin,0,2).set([nv,ni])
  const v=new Float32Array(bin,8,8*nv)
  for(let i=0;i<v.length;i++)v[i]=q[i]/((i%8)<3?7000:(i%8)<6?32767:30000)
  new Uint32Array(bin,8+32*nv).set(new Uint16Array(b,8+16*nv,ni))
  return {bin,img:await image41(b.slice(end)),draft:true}
 }
 async function full41(k,signal,progress){
  const m=kits[k]||original,{parts,nv,ni,jpgBytes,jpg,mesh}=m
  const total=parts.reduce((s,p)=>s+p[1],jpgBytes)+(m.face?.[1]||0),loaded=[]
  const advance=(i,n)=>{loaded[i]=n;progress(loaded.reduce((s,x)=>s+x,0)/total)}
  const raw=()=>read41(k,[k==='bt'?'track36.bin?v=36':stages[k][3],8+32*nv+4*ni,mesh],signal,n=>advance(0,n*(total-jpgBytes-(m.face?.[1]||0))/(8+32*nv+4*ni)),true)
  async function geometry(){
   if(typeof DecompressionStream!=='function'||typeof Blob.prototype.stream!=='function')return raw()
   const buffers=[]
   // Keep the second slot productive after the texture finishes. The shared
   // scheduler caps all parts and garments together, including retries.
   let next=0
   async function lane(){
    while(next<parts.length){
     const i=next++
     buffers[i]=await read41(k,parts[i],signal,n=>advance(i,n))
    }
   }
   await Promise.all([lane(),lane()])
   const d56=performance.now();try{const out=await timeout41(unpack(buffers,m),20000);record56("mesh",d56);return out}catch(err){
    if(signal.aborted)throw err
    loaded.fill(0,0,parts.length)
    return raw()
   }
  }
  const [img,bin,face]=await Promise.all([read41(k,[m.image||'track36.jpg?v=36',jpgBytes,jpg],signal,n=>advance(parts.length,n)).then(image41),geometry(),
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
    if(!fast&&cache.size>(limited43?1:3))for(const old of cache.keys())if(!required41(selected).includes(old)){cache.delete(old);break}
   }
   return result
  }).catch(err=>{j.ctl.abort();throw err}).finally(()=>{if(jobs.get(tag)===j)jobs.delete(tag)})
  return j.promise
 }
 async function load(done,progress=()=>{}){
  failed=false
  const ticket=++generation,keys=required41(selected)
  let pendingHD
  async function pair(fast){
   let last=-1
   if(!fast&&pendingHD&&!jobs.has("H"+selected)){const saved=await pendingHD;if(ticket===generation)data=saved;return}
   const body=await request41(selected,fast,n=>{
    const p=Math.min(99,Math.floor(100*n))
    if(ticket===generation&&p!==last){last=p;progress(p,fast)}
   })
   if(ticket!==generation)return
   data=body
   if(fast)progress(0,false)
  }
  if(typeof DecompressionStream==='function'&&keys.every(k=>stages[k])&&!keys.every(k=>resident41.has(k))&&!data){
   const draft=pair(true).catch(()=>{})
   // Begin HD while preview bytes are in flight. Both share the existing two slots.
   if(!globalThis.navigator?.connection?.saveData&&!['slow-2g','2g'].includes(globalThis.navigator?.connection?.effectiveType)){
    pendingHD=request41(selected,false,()=>{});pendingHD.catch(()=>{})
   }
   await draft
  }
  if(ticket!==generation)return
  try{await pair(false)}catch(e){if(ticket===generation){failed=true;console.warn(e)}}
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
 return {motion,load,renderer,select,fit,closeFit,rebind(){if(data)data={...data}},active,get ready(){return !!data&&!data.draft},get visible(){return !!data},get failed(){return failed}}
})()
