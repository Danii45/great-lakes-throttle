/* ---------- the two craft: jet ski, and a 4.67 x 2.16 m, 660 kg sport boat ---------- */
const boatG=new T.Group();boatG.visible=false;body.add(boatG);
let HPS=350,HPB=215;const bAcc=PM('#e03a06'),bGel=PM('#eceff0',{envMapIntensity:.5}),bDark=PM('#14171a'),bSeat=SM('#e6e4de',.8),bWheel=new T.Group();
{const bZ=t=>1.354*Z(t),bW=t=>1.08*Math.min(1,Math.pow(Math.max(t,0)/.5,.6))*(1-ss(.8,1,t)*.04),K=t=>1.45*KY(t),Gy=t=>mix(.50+.17*Math.pow(1-t,1.6),.13,ss(.925,.945,t)),chn=t=>mix(K(t)+.27,.50+.17*Math.pow(1-t,1.6)-.07,Math.pow(1-t,3)),B=m=>(boatG.add(m),m);
 B(grid(56,24,(t,v)=>{const w=bW(t),k=K(t);const[x,y]=sym(u=>poly([[0,k],[w*.33,k+.09],[w*.345,k+.075],[w*.63,k+.18],[w*.645,k+.165],[w*.92,chn(t)]],u),v);return[x,y,bZ(t)]},bGel));
 for(const s of[-1,1]){const side=(a,b,m,o=0)=>B(grid(60,8,(t,v)=>{const w=bW(t),c=chn(t),g=Gy(t),u=mix(a(t),b(t),v);return[s*(mix(w*.92,w,Math.pow(u,.55))+Math.sin(u*PI)*.02+o),mix(c,Math.max(g,c+.02),u),bZ(t)]},m));
  side(()=>0,()=>1,bGel);side(()=>.04,t=>mix(.50,.70,ss(.05,.8,t)),bDark,.005);side(t=>mix(.50,.70,ss(.05,.8,t)),t=>mix(.56,.80,ss(.05,.8,t)),bAcc,.006);
  B(grid(54,6,(t,v)=>{const a=v*PI*1.1-.2;return[s*(bW(t)+.012+Math.sin(a)*.03),Gy(t)-.01-Math.cos(a)*.03,bZ(t)]},mBlk));
  const rail=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[.78,.70,.55],[.80,.80,.75],[.80,.80,1.15],[.78,.70,1.35]].map(p=>new V3(s*p[0],p[1]-.08,p[2]))),20,.014,8),mSteel);rail.castShadow=true;B(rail);
  for(const z of[-1.7,1.75]){const c=new T.Mesh(new T.BoxGeometry(.035,.035,.17),mSteel);c.position.set(s*(z<0?.56:.96),z<0?.70:.55,z);B(c)}}
 const well=t=>ss(.43,.46,t)*(1-ss(.835,.86,t)),top=t=>Gy(t)+.05+.17*ss(.02,.36,t)*(1-ss(.86,.93,t)*.75)*(t<.5||t>.8?1:1);
 B(grid(80,30,(t,v)=>{const w=bW(t),g=Gy(t),q=well(t),c=mix(top(t),.02,q);const[x,y]=sym(u=>poly([[w,g],[w*.94,g+.035],[w*.85,g+.045],[w*.80,mix(g+.07,.05,q)],[w*.45,mix(mix(g,top(t),.8),.02,q)],[0,c]],u),v);return[x,y,bZ(t)]},bGel));
 B(grid(8,8,(t,v)=>[mix(-.82,.82,v),.028,mix(-.36,1.38,t)],mMat));
 B(grid(4,10,(t,v)=>[mix(-.96,.96,v),.192,mix(1.90,2.14,t)],mMat));
 // sloping coloured cowl on the foredeck, aft sun pad
 B(grid(26,16,(t,v)=>{const tt=mix(.09,.40,t),w=bW(tt)*.60*(1-Math.pow(1-t,3)*.35),u=v*2-1;return[u*w,mix(Gy(tt),top(tt),1-.42*u*u)+.012+.10*t*(1-u*u*.8)*ss(0,.2,1-Math.abs(u)),bZ(tt)]},bAcc));
 B(grid(8,20,(t,v)=>{const u=v*2-1,e=Math.pow(Math.sin(cl(t,.03,.97)*PI),.25)*Math.pow(1-Math.pow(Math.abs(u),10),.5);return[u*.80,.60+.10*e,mix(1.46,1.86,t)]},bAcc));
 const box=(w,h,d,r,m,x,y,z,rx=0)=>{const g=new T.ExtrudeGeometry(rr(w-.03,h-.03,r),{depth:d-.03,bevelEnabled:true,bevelSize:.015,bevelThickness:.015,bevelSegments:3}).translate(0,0,-(d-.03)/2);const e=new T.Mesh(g,m);e.position.set(x,y,z);e.rotation.x=rx;e.castShadow=e.receiveShadow=true;return B(e)};
 for(const s of[-1,1]){box(.50,.16,.50,.06,bSeat,s*.42,.30,.42,-.06);box(.42,.26,.40,.03,bDark,s*.42,.13,.44);box(.50,.60,.12,.15,bSeat,s*.42,.62,.70,-.20);box(.30,.44,.03,.10,bAcc,s*.42,.62,.63,-.20)}
 box(1.46,.16,.42,.06,bSeat,0,.33,1.20);box(1.44,.24,.34,.03,bDark,0,.14,1.20);box(1.46,.40,.10,.10,bSeat,0,.58,1.42,-.16);for(const s of[-1,1])box(.44,.28,.02,.08,bAcc,s*.36,.58,1.365,-.16);
 // dash, helm cowl, low tinted screen
 box(1.56,.30,.14,.06,bDark,0,.60,-.40,-.25);
 B(grid(16,18,(t,v)=>{const a=v*PI,r=Math.sin(cl(t,.02,.98)*PI/2+.0);return[.42-Math.cos(a)*.33*Math.pow(r,.6),.62+Math.sin(a)*.27*r,mix(-1.02,-.40,t)]},bAcc));
 B(grid(8,34,(t,v)=>{const a=(v-.5)*2.7;return[Math.sin(a)*mix(.93,.84,t),mix(.66,.99,t)-.05*Math.abs(Math.sin(a)),-.30-Math.cos(a)*mix(.58,.40,t)]},new T.MeshPhysicalMaterial({color:'#0c1418',roughness:.06,transparent:true,opacity:.42,clearcoat:1,side:T.DoubleSide,depthWrite:false})));
 bWheel.add(new T.Mesh(new T.TorusGeometry(.17,.017,10,36),mMat));for(const a of[0,2.09,4.19]){const s=limbMesh(.011,mSteel);setLimb(s,new V3(0,0,-.02),new V3(Math.sin(a+PI)*.165,Math.cos(a+PI)*.165,0));bWheel.add(s)}const hub=new T.Mesh(new T.CylinderGeometry(.045,.05,.04,18).rotateX(PI/2),bDark);bWheel.add(hub);bWheel.position.set(.42,.70,-.16);B(bWheel);
 const col=limbMesh(.03,mBlk);setLimb(col,new V3(.42,.62,-.34),new V3(.42,.69,-.18));B(col);const lev=limbMesh(.014,mSteel);setLimb(lev,new V3(.80,.55,.02),new V3(.78,.74,-.06));B(lev);const kn=new T.Mesh(new T.SphereGeometry(.032,12,10),mBlk);kn.position.set(.78,.75,-.065);B(kn);
 const pole=limbMesh(.012,mSteel);setLimb(pole,new V3(-.9,.6,1.55),new V3(-.9,1.35,1.55));B(pole);const lamp=new T.Mesh(new T.SphereGeometry(.03,10,8),new T.MeshStandardMaterial({color:'#fff',emissive:'#fff6d8',emissiveIntensity:1.4}));lamp.position.set(-.9,1.37,1.55);B(lamp);
 const nz=new T.Mesh(new T.CylinderGeometry(.09,.12,.2,18,1,true).rotateX(PI/2),mSteel);nz.position.set(0,-.22,2.2);B(nz);boatG.noz=nz;
 B(grid(10,12,(t,v)=>{const u=v*2-1,k=K(1);return[u*bW(1),mix(k+Math.abs(u)*.27,.14,t),bZ(1)-.004]},bGel))}
const SKI={boat:0,n:1,rx:1,ry:1,rz:1,L:1,W:1,H:1,sf:1,bank:.44,mass:512,I:[330,340,62],T:()=>HP===350?5450:4950,pw:()=>HP===350?178e3:162e3,lim:()=>P.plug?(HP===350?37.6:36.1):31.4,rpm:()=>HP===350?7000:6750},
 BOAT={boat:1,n:1.75,rx:4.6,ry:4.2,rz:6.5,L:1.354,W:1.78,H:1.45,sf:2.3,bank:.30,mass:900,I:[1500,1600,420],T:()=>({155:3300,215:4300,255:4900})[HPB],pw:()=>({155:88e3,215:128e3,255:152e3})[HPB],lim:()=>({155:21.4,215:26,255:28.3})[HPB],rpm:()=>({155:5900,215:6500,255:6500})[HPB]};
let CR=SKI;const HND=new V3(.335,.101,.058);
function setCraft(b){CR=b?BOAT:SKI;MASS=CR.mass;I.set(...CR.I);let i=0;for(const z of[-1.35,-.7,0,.7,1.35])for(const x of[-.4,0,.4]){const t=(z+1.85)/3.45;pts[i++].l.set(x*(z<-1?.55:1)*(b?1.95:1),KY(t)*(b?1.45:1)+(x?(b?.20:.12):0),z*CR.L)}
 wU.uHul.value.set(CR.W,CR.H,CR.L);HND.set(...(b?[.165,.02,.015]:[.335,.101,.058]));bar.rotation.set(0,0,0);if(!b)bar.position.set(0,BARY,BARZ);if(b){pod.position.set(.42,1.0,-.35);pod.rotation.x=-.30}else{pod.position.set(0,.80,-.60);pod.rotation.x=-.50}showCraft()}
function showCraft(){const b=CR.boat;boatG.visible=!!b;shell.forEach(c=>c.visible=!b&&!own);if(own)own.visible=!b}
