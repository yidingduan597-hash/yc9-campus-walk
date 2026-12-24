// Units match the campus mesh. Local axes are right, up, forward.
// The preview and both play cameras share the same clothing and joint positions.
function studentMesh(out,state){
 const {girl,kit,full,base,x,z,yaw,phase,walk,run,side,forward,seat,jumping,ground}=state
 const {cos,sin,sqrt,PI,abs,max,min}=Math,tau=PI*2
 const formal=kit==='formal',summer=kit==='polo',skirt=girl&&formal
 const white=0xf9fbff,green=0x139e8f,dark=0x0c796f,coat=0x163e39,khaki=0xccae8e,
 skin=0xffd6bd,hair=0x302839,shoe=formal?0x29292e:0xe8eef1,ink=0x202630
 const rest=!seat?(1-walk)*(1-jumping):0
 const breath=(state.breath||0)*(1-walk)*(1-jumping),turnLag=state.turnLag||0
 const C=cos(yaw),S=sin(yaw),width=girl?.92:1
 let count=0
 // The eyes move over the chest as the neck and upper back flex. Keep the
 // simulation capsule stationary, offset the close-up mesh in camera space.
 const glance=full?0:min(1,max(0,((state.look??1.46)-.47)/.9))
 const eyeLead=full?0:.18+glance*(seat?.205:.391)
 function vert([u,h,v],c,q){
  u+=(rest*.054-.026*walk*sin(phase))*sin(min(1,h/4)*PI*.89)
  h+=.008*breath*max(0,min(1,h-2.14))
  v-=eyeLead
  out[count++]=x+u*C-v*S
  out[count++]=base+h
  out[count++]=z-u*S-v*C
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
  const u=s*(.226*width+.023*rest)+step*side*.153
  let y=0
  if(!sitting&&!jumping&&ground){
   const h=ground(x+u*C-foot*S,z-u*S-foot*C)-base
   if(abs(h)<.47)y=h
  }
  y+=.012+up*(.19+.23*run+max(0,y)*.35)+jumping*(s<0?.19:.38)
  const shin=[u,y+.21,foot],thigh=[s*.185*width,hip,-.041]
  const rise=hip-shin[1],length=Math.hypot(rise,foot)||1
  const bend=sqrt(max(.002,.907**2-length*length/4))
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
    const r=(d+wrinkle)*sin(a)
    return [A[0]+(B[0]-A[0])*t+(w+wrinkle)*cos(a),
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
   return [(.34+q*.21)*cos(a),hip+.15-v*(sitting?.128+.28*max(0,f)**4:.908)+v*max(0,f)*jumping*.37,
    (.263+.14*q)*f+v*(sitting?1.01:walk*.21)*max(0,f)]
  },()=>khaki,(a,j)=>shade(a)*[1,.98,.72,.87][j%4])
 }
 if(!skirt)loft(0,[[hip-.353,-.023,.006,.006],[hip-.249,-.044,.295,.159,k],
   [hip-.09,-.035,.366,.214,k],[hip+.118,-.02,.364,.206,k]],26)
 {
  // Shape cloth at hem, waist, shoulders and neckline. Curved yoke and polo stripes.
  const rows=formal?[[1.827,.001,.001],[1.827,.483,.323,coat],[2.12,.445,.302,coat],[2.39,.39,.263,coat],[2.88,.455,.276,coat],[3.13,.476,.245,coat],[3.246,.35,.196,coat],[3.3,.145,.147,white]]:
   summer?[[1.94,.01,.01],[1.94,.464,.294,white],[2.22,.437,.26,white],[2.48,.39,.25,white,1],[2.529,.396,.252,green,1],[2.575,.4,.254,white,1],[2.623,.404,.255,green,1],[3.04,.455,.264,white],[3.19,.438,.218,white],[3.29,.183,.164,white]]:
   [[1.94,.001,.001],[1.94,.394,.253,dark],[2.053,.409,.262,green],[2.09,.458,.292,0x118578],[2.16,.471,.296,green],[2.31,.448,.27,green],[2.52,.442,.273,green,1],[2.547,.442,.273,0xc0ded8,1],[2.71,.45,.28,white,1],[3.053,.473,.264,white],[3.178,.47,.236,white],[3.287,.19,.16,white]]
  const ahead=h=>lean*(h-2)/1.27
  bands(rows,32,([h,w,d,k,m],a)=>{
   const dh=m?(summer?-.27*cos(a):.18*abs(cos(a))):0
   return [(w+.007*sin(a*9+h*3))*width*cos(a),h+shift+dh,ahead(h+dh)+(d+.007*sin(a*9+h*3))*sin(a)-glance*.102*max(0,sin(a))]
  },r=>r[3],a=>.91+.08*sin(a)+.044*cos(a*7)+.028*cos(a*11)-.079*(abs(cos(a))>.86))
  const chest=(u,h,depth=.294)=>[u*width,h+shift,ahead(h)+depth-glance*.102]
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
    face(chest(-.016,h,d+.008),chest(.016,h,d+.008),chest(.016,H,D+.008),chest(-.016,H,D+.008),white)
   }
   if(full){
   oval(-.234*width,3.005+shift,ahead(3.005)+.244,.076,.076,.018,dark,16)
   oval(-.234*width,3.005+shift,ahead(3.005)+.253,.061,.061,.016,white,16)
   oval(-.234*width,3.005+shift,ahead(3.005)+.269,.039,.037,.009,green,12)
   if(summer)for(let h of [3.086,2.992])oval(0,h+shift,ahead(h)+.268,.019,.019,.012,0xcccac1)
   for(const s of [-1,1])face(chest(.02*s,3.25,.178),chest(.151*s,3.326,.118),chest(.276*s,3.155,.206),chest(.164*s,3.096,.262),green)
   }
   if(full){
    const at=(u,v)=>[width*u,shift+v,ahead(v)-.287*sqrt(1-(u/.459)**2)-.008]
    for(const [l,b,r,t] of backPrint())face(at(l,b),at(l,t),at(r,t),at(r,b),0x187668)
   }
  }
 }
 if(full){
  // Seven and a half heads tall. A tapered jaw, overlaid ink shapes on
  // the face, and swept locks with separate highlights and tapered tips.
  const f=lean+.029,H=shift
  loft(0,[[3.17+H,f,.098,.111],[3.34+H,f,.112,.117,skin],[3.56+H,f,.093,.108,0xeab09d]],24)
  loft(0,[[3.24+H,lean,.155,.169],[3.326+H,lean,.147,.148,formal?white:dark],[3.328+H,lean,.114,.121,white]],26)
  const start=count
  const jaw=[[3.468,.014,.028,.099],[3.49,.069,.073,.079],[3.535,.132,.127,.044],[3.601,.177,.176,.019],
   [3.649,.192,.196,.007],[3.724,.202,.206,0],[3.81,.206,.207,-.005],[3.884,.18,.182,-.015],[3.974,.086,.088,-.017],[3.99,0,0,0]]
  bands(jaw,36,([y,w,d,z],a)=>[w*cos(a),y,z+d*sin(a)],()=>skin,a=>.94+.061*sin(a)+.02*cos(a))
  function cheek(x,h,o=0){
   let j=1
   while(j<jaw.length-1&&jaw[j][0]<h)j++
   const A=jaw[j-1],B=jaw[j],t=(h-A[0])/(B[0]-A[0]),mix=i=>A[i]+(B[i]-A[i])*t
   return [x,h,mix(3)+mix(2)*sqrt(max(0,1-(x/mix(1))**2))+o]
  }
  function inkLine(x,h,w,d,bend,tilt,col,z,curve=0){
   for(let j=0;j<14;j++){
    const p=(i,s)=>{
     let t=i/7-1
     return cheek(x+w*t,h+tilt*t+bend*(1-t*t)+s*d*sqrt(max(0,1-t*t))*(1+t*curve),z)
    }
    face(p(j,-1),p(j,1),p(j+1,1),p(j+1,-1),col)
   }
  }
  for(let s of [-1,1]){
   const x=s*.085,h=3.681,d=girl?.028:.023
   oval(.19*s,3.635,.004,.027,.05,.027,0xe7a491)
   inkLine(x,h,.055,d,.002,s*.006,0xfff9f1,.004)
   inkLine(x,h+.002,d*.91,d+.001,0,0,0x332133,.006)
   inkLine(x,h-.007,d*.69,d*.62,0,0,girl?0xa46c42:0x745039,.008)
   inkLine(x,h+.005,d*.54,d*.67,0,0,0x281e2d,.009)
   inkLine(x-.009,h+.012,.007,.006,0,0,white,.012)
   inkLine(x+.008,h-.011,.004,.003,0,0,0xffdfb2,.012)
   inkLine(x+s*.004,h+.004,.062,.005,d-.002,s*.008,ink,.013,.48*s)
   inkLine(x+s*.003,h+.053,.058,.006,.008,s*(girl?.002:.014),0x40303a,.008)
   inkLine(x+s*.029,h-.047,.041,.011,0,s*.009,0xffb4a4,.005)
   if(girl)inkLine(x+s*.05,h+.014,.017,.003,0,s*.009,ink,.01)
  }
  inkLine(.002,3.608,.009,.004,0,-.003,0xca8378,.006)
  inkLine(0,3.557,.039,.003,-.009,.003,0x8c4e54,.006)
  inkLine(0,3.542,.017,.002,0,0,white,.006)
  const deep=0x191a2b,light=girl?0x544055:0x3c394f
  bands([0,.18,.37,.54,.75,.89,1],40,(v,a)=>{
   let t=v*1.57
   return [.226*cos(a)*cos(t),3.762+.266*sin(t)+(.171*sin(a)-.073)*(1-v)**2,-.02+.245*sin(a)*cos(t)]
  },()=>hair,a=>1+.15*sin(8*a))
  function lock(A,B,C,w,tone,gloss=true){
   const line=(t,j)=>{
    const v=1-t,r=(.2+.8*sin(.61+2.53*t))*(1-t**4)*w
    const m=k=>v*v*A[k]+2*v*t*B[k]+t*t*C[k]
    return [m(0)+r*cos(j),m(1),m(2)+r*.61*sin(j)]
   }
   bands([0,.16,.32,.41,.49,.65,.81,.94,1],9,line,()=>tone,a=>.9+.28*sin(a)+.15*cos(a*2))
   if(gloss)face(line(.31,1.46),line(.355,.77),line(.439,1.31),line(.38,1.82),light,1.32)
  }
  for(let j=-5;j<=5;j++){
   const t=j/5,q=abs(t),r=girl?.027:.048
   const h=3.732+.052*(1-q)+r*sin(j*2.11+.42)-(j===1?.059:0)
   lock([t*.085,4.006,.054],[.16*t-.054,3.943,.254-q*q*.052],
    [.205*t+.026*sin(j*1.7),h,.237-q*q*.105],.049+.012*cos(j*4),j%3?hair:deep)
  }
  for(let s of [-1,1])for(let j=0;j<7;j++){
   const t=j/6
   lock([.083*s,3.99,.071-.134*t],[s*(.284+.017*sin(j)),3.866,.187-.377*t],
    [s*(.188+.033*sin(j*4)),girl?3.234+.279*t+.052*sin(j*4):3.64+.046*sin(j*2),.163-.332*t],
    .044+.015*t,j%3?hair:deep,false)
  }
  for(let j=-6;j<=6;j++){
   const t=j/6
   lock([.087*t,3.979,-.101],[.186*t,3.76,-.305+.097*t*t],
    [.193*t+.018*cos(j),3.551+.037*cos(j*2.48),-.17+.06*t*t],.048,j%2?hair:deep,false)
  }
  if(girl){
   oval(.009,3.796,-.232,.082,.058,.069,dark,14)
   for(let j=-4;j<=4;j++){
    const t=j/4,sway=.066*walk*sin(phase+.24*t)
    lock([.017*t,3.82,-.258],[.14*t+sway,3.718,-.445-walk*.16],
     [.106*t+.048+sway*2,2.996+.075*sin(j)+.19*walk,-.359-.083*cos(j*3)-.27*walk],.052,j%2?deep:hair,false)
   }
  }
  // Subtle resting tilt. Keep face detail anchored to the same skull.
  const tilt=(girl?-.061:.032)*(1-walk),turn=(girl?.073:-.067)*(1-walk)
  for(let i=start;i<count;i+=4){
   const u=(out[i]-x)*C-(out[i+2]-z)*S,h=out[i+1]-base-3.54,v=-(out[i]-x)*S-(out[i+2]-z)*C
   const l=u*cos(tilt)+h*sin(tilt),w=l*cos(turn)-v*sin(turn),d=v*cos(turn)+l*sin(turn)+f
   out[i]=x+w*C-d*S;out[i+1]=base+H+3.54+h*cos(tilt)-u*sin(tilt);out[i+2]=z-w*S-d*C
  }

 }
 // Alternating arm swing, articulated wrist and fingers. Raise forearms on takeoff.
 for(const s of [-1,1]){
  // Shoulder and elbow swing independently. The wrist trails the step.
  const drive=cos(phase-.19)*walk*s*forward,swing=cos(phase-.4)*walk*s*forward
  const upper=formal?coat:white,lower=summer?skin:formal?coat:green
  const shoulder=[s*.45*width,3.085+shift+s*.013*rest,lean+.041*drive]
  const a=.49*drive+.1*run*drive-.135+.29*jumping
  const b=.24+.53*swing+.69*run+.56*jumping+.072*s*rest
  const elbow=[s*(.526+.18*jumping+.042*rest),shoulder[1]-.574*cos(a),shoulder[2]+.574*sin(a)]
  const wrist=[s*(.512-.091*max(0,swing)+.18*jumping+.018*s*rest),elbow[1]-.557*cos(b),elbow[2]+.557*sin(b)]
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
  oval(...shoulder,.154,.145,.159,upper,16)
  tube(shoulder,elbow,summer?[[0,.16],[.59,.174,white],[.65,.174,green],[.69,.175,white],[.75,.175,green],[.755,.11,skin],[1,.111,skin]]:
    [[0,.151],[.17,.157,upper],[.43,.156,upper],[.58,.162,upper],[.615,.163,formal?coat:dark],[.78,.148,lower],[.92,.16,lower],[1,.146,lower]],20,formal?0:s)
  oval(...elbow,summer?.111:.149,summer?.112:.146,summer?.11:.15,lower)
  tube(elbow,wrist,summer?[[0,.108],[.3,.108,skin],[.96,.074,skin],[1.08,.072,skin]]:
    [[0,.146],[.148,.158,lower],[.247,.137,lower],[.29,.147,lower],[.49,.142,lower],[.56,.131,lower],[.65,.145,lower],[.76,.131,lower],[.81,.141,lower],[.86,.108,lower],[.98,.104,cuff],[1,.085,white],[1.09,.076,skin]],20)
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
