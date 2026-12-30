/* ---------- the craft: original three-seat performance hull, 3.45 x 1.25 m ---------- */
const ski=new T.Group();scene.add(ski);const body=new T.Group();ski.add(body);
const PM=(c,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:.32,metalness:0,clearcoat:1,clearcoatRoughness:.06,side:T.DoubleSide,...o}),SM=(c,ro=.7,me=0)=>new T.MeshStandardMaterial({color:c,roughness:ro,metalness:me,side:T.DoubleSide});
const mGel=PM('#eef1f2',{envMapIntensity:.45,clearcoat:.6}),mAcc=PM('#d8321f'),mBlk=SM('#15181b',.55),mMat=SM('#23272a',.95),mSeat=SM('#1a1c1f',.82),mSteel=SM('#aeb6bb',.28,.9),mStripe=PM('#12212e');
function grid(nu,nv,fn,mat){const p=[],uv=[],ix=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const q=fn(i/nu,j/nv);p.push(...q);uv.push(i/nu,j/nv)}for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+1,c=a+nv+1,d=c+1;ix.push(a,b,c,b,d,c)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();const m=new T.Mesh(g,mat);m.castShadow=m.receiveShadow=true;return m}
const poly=(pts,u)=>{const n=pts.length-1,x=cl(u)*n,i=Math.min(n-1,x|0),f=x-i,a=pts[i],b=pts[i+1];return[mix(a[0],b[0],f),mix(a[1],b[1],f)]};
const Z=t=>-1.85+3.45*t,HW=t=>.605*Math.min(1,Math.pow(Math.max(t,0)/.47,.56))*(1-ss(.8,1,t)*.06),KY=t=>-.33+.60*Math.pow(Math.max(0,1-t/.42),2.1),GY=t=>.13+.20*Math.pow(1-t,1.7);
const sym=(f,v)=>{const s=v<.5?-1:1,u=Math.abs(v-.5)*2,[x,y]=f(u);return[s*x,y]};
{ // hull
 body.add(grid(56,28,(t,v)=>{const w=HW(t),k=KY(t),g=GY(t),ch=mix(k+.19,g-.05,Math.pow(1-t,3));const[x,y]=sym(u=>poly([[0,k],[w*.33,k+.075],[w*.345,k+.062],[w*.62,k+.135],[w*.635,k+.12],[w*.90,ch]],u),v);return[x,y,Z(t)]},mStripe));
 const side=(s,a,b,mat,o=0)=>body.add(grid(56,8,(t,v)=>{const w=HW(t),k=KY(t),g=GY(t),ch=mix(k+.19,g-.05,Math.pow(1-t,3));const u=mix(a(t),b(t),v),bul=Math.sin(u*PI)*.022;return[s*(mix(w*.90,w,Math.pow(u,.6))+bul+o),mix(ch,g,u),Z(t)]},mat));
 for(const s of[-1,1]){side(s,()=>0,()=>1,mGel);side(s,t=>mix(.55,.12,ss(.1,.95,t)),t=>mix(.62,.62,t),mAcc,.004);side(s,t=>.70,t=>mix(.70,.86,ss(.2,.9,t)),mStripe,.004);
  body.add(grid(50,6,(t,v)=>{const a=v*PI*1.1-.2;return[s*(HW(t)+.012+Math.sin(a)*.026),GY(t)+.012-Math.cos(a)*.026,Z(t)]},mBlk)); // bumper rail
  body.add(grid(12,8,(t,v)=>{const a=v*2*PI,z=mix(.82,1.5,t),r=Math.sin(Math.min(1,t*4)*PI/2)*.055;return[s*(HW((z+1.85)/3.45)+.02+Math.cos(a)*r),-.09+Math.sin(a)*r*1.1,z]},mBlk));} // sponsons
 // deck: bulwark, footwell, spine
 const spine=t=>mix(.17,.25,ss(.35,.6,t))*(1-ss(.93,1,t)*.2);
 const hood=t=>{const q=ss(0,.42,t);return mix(GY(t)+.035,.60,Math.pow(q,.9))*(1-ss(.42,.52,t)*.12)};
 body.add(grid(64,34,(t,v)=>{const w=HW(t),g=GY(t)+.02,well=ss(.36,.47,t)*(1-ss(.90,.95,t)),fl=mix(g+.02,-.10,well),sp=spine(t),top=mix(hood(t),.36,ss(.44,.54,t))*(1-ss(.86,.93,t))+ss(.86,.93,t)*.14;
  const front=[[w,g],[w*.93,g+.035],[w*.78,mix(g,top,.32)],[w*.60,mix(g,top,.60)],[w*.42,mix(g,top,.82)],[w*.2,mix(g,top,.96)],[0,top]],back=[[w,g],[w*.95,g+.07],[w*.86,g+.06],[w*.82,fl],[sp+.10,fl],[sp,mix(fl,top,.7)],[0,top]];
  const k=ss(.34,.46,t);const[x,y]=sym(u=>{const a=poly(front,u),b=poly(back,u);return[mix(a[0],b[0],k),mix(a[1],b[1],k)]},v);return[x,y,Z(t)]},mGel));
 for(const s of[-1,1])body.add(grid(20,4,(t,v)=>{const tt=mix(.47,.90,t),sp=spine(tt);return[s*mix(sp+.11,HW(tt)*.81,v),-.092,Z(tt)]},mMat));
 body.add(grid(4,10,(t,v)=>[mix(-.52,.52,v),.158,mix(1.29,1.585,t)],mMat));
 // hood panels, vents, light bar
 for(const s of[-1,1]){body.add(grid(24,8,(t,v)=>{const tt=mix(.05,.41,t),w=HW(tt),g=GY(tt)+.02,top=hood(tt),u=mix(.40,.74,v)-t*.08,a=poly([[w,g],[w*.93,g+.035],[w*.78,mix(g,top,.32)],[w*.60,mix(g,top,.60)],[w*.42,mix(g,top,.82)],[w*.2,mix(g,top,.96)],[0,top]],u);return[s*(a[0]+.004),a[1]+.012*Math.sin(v*PI)+.006,Z(tt)]},mAcc));
  body.add(grid(10,4,(t,v)=>{const tt=mix(.24,.36,t),w=HW(tt),g=GY(tt)+.02,top=hood(tt);return[s*w*mix(.70,.80,v),mix(g,top,mix(.45,.30,v))+.022,Z(tt)]},mBlk));
  const led=grid(10,3,(t,v)=>{const tt=mix(.035,.16,t);return[s*(HW(tt)*.985+.012),GY(tt)-.045-v*.022,Z(tt)]},new T.MeshStandardMaterial({color:'#fff',emissive:'#dff1ff',emissiveIntensity:1.6}));body.add(led);
  const mir=grid(12,10,(t,v)=>{const a=v*2*PI,r=Math.sqrt(Math.sin(cl(t,.02,.98)*PI));return[s*(.40+Math.cos(a)*.085*r),.60+Math.sin(a)*.045*r,-.72+t*.2]},mBlk);body.add(mir);const mg=new T.Mesh(new T.CircleGeometry(.07,20).scale(1,.55,1),new T.MeshStandardMaterial({color:'#cfe0ea',metalness:1,roughness:.04}));mg.position.set(s*.40,.60,-.515);body.add(mg);const st=limbMesh(.022,mBlk);setLimb(st,new V3(s*.28,.50,-.6),new V3(s*.37,.585,-.63));body.add(st)}
 // seat
 body.add(grid(40,18,(t,v)=>{const z=mix(-.42,1.24,t),end=Math.pow(Math.sin(cl(t,.012,.988)*PI),.28),w=mix(.15,.235,ss(0,.35,t))*end,y=.40+ss(0,.2,1-t)*0+ss(.42,.52,t)*.085+Math.pow(1-t,3)*.09;const a=v*PI;return[-Math.cos(a)*w*(1+.12*Math.sin(a)),.30+(y-.30)*Math.pow(Math.sin(a),.42)*end,z]},mSeat));
 for(const s of[-1,1])body.add(grid(30,3,(t,v)=>{const z=mix(-.25,1.12,t),w=mix(.16,.235,ss(0,.3,t));return[s*(w*1.005+.006),.325+v*.018+t*.03,z]},mAcc));
 const tub=(pts,r,m)=>{const e=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new V3(...p))),24,r,8),m);e.castShadow=true;body.add(e);return e};
 tub([[-.2,.36,1.18],[-.17,.46,1.34],[0,.48,1.38],[.17,.46,1.34],[.2,.36,1.18]],.018,mBlk);
 // jet nozzle and ride plate
 const noz=new T.Mesh(new T.CylinderGeometry(.075,.1,.2,20,1,true).rotateX(PI/2),mSteel);noz.position.set(0,-.16,1.66);body.add(noz);ski.noz=noz;
 body.add(grid(2,2,(t,v)=>[mix(-.2,.2,v),-.30,mix(1.2,1.68,t)],mSteel));
 body.add(grid(8,10,(t,v)=>{const u=v*2-1;return[u*.53,mix(-.30+Math.abs(u)*.18,.14,t),1.6]},mStripe));
 // side graphics
 const dc=document.createElement('canvas');dc.width=1024;dc.height=160;ski.decal=dc;const dt=new T.CanvasTexture(dc);dt.colorSpace=T.SRGBColorSpace;dt.anisotropy=8;ski.dt=dt;const dm=new T.MeshPhysicalMaterial({map:dt,transparent:true,roughness:.35,clearcoat:1,polygonOffset:true,polygonOffsetFactor:-2});
 for(const s of[-1,1]){const m=grid(20,4,(t,v)=>{const tt=mix(.44,.93,s<0?t:1-t),w=HW(tt),k=KY(tt),g=GY(tt),u=mix(.12,.70,v);return[s*(mix(w*.90,w,Math.pow(u,.6))+Math.sin(u*PI)*.022+.010),mix(k+.19,g,u),Z(tt)]},dm);if(s<0){}m.castShadow=false;body.add(m)}
}
function limbMesh(r,mat,r2=r){const m=new T.Mesh(new T.CylinderGeometry(r2,r,1,14,1).translate(0,.5,0),mat);m.castShadow=true;return m}
function setLimb(m,a,b){m.position.copy(a);const d=b.clone().sub(a);m.scale.set(1,d.length(),1);m.quaternion.setFromUnitVectors(new V3(0,1,0),d.normalize())}
// handlebar + display pod
const bar=new T.Group();let BARY=.66,BARZ=-.36;bar.position.set(0,BARY,-.36);body.add(bar);
const mk=(pts,r,m,par=bar)=>{const e=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new V3(...p))),24,r,10),m);e.castShadow=true;par.add(e);return e};
mk([[-.40,.10,.10],[-.24,.115,.03],[0,.09,-.02],[.24,.115,.03],[.40,.10,.10]],.014,mBlk);
for(const s of[-1,1]){mk([[s*.27,.114,.045],[s*.34,.108,.075],[s*.41,.099,.104]],.021,mMat);mk([[s*.25,.10,0],[s*.33,.095,.005],[s*.38,.09,.03]],.007,mSteel);const p=new T.Mesh(new T.BoxGeometry(.055,.045,.06),mBlk);p.position.set(s*.225,.12,.03);bar.add(p)}
{const p=new T.Mesh(new T.BoxGeometry(.11,.045,.08),mBlk);p.position.set(0,.08,.0);bar.add(p);const col=limbMesh(.06,mBlk,.045);setLimb(col,new V3(0,.40,-.40),new V3(0,.75,-.37));body.add(col)}
const pod=new T.Group();pod.position.set(0,.80,-.60);pod.rotation.x=-.50;body.add(pod);
function rr(w,h,r){const s=new T.Shape();s.moveTo(-w/2+r,-h/2);s.lineTo(w/2-r,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);s.lineTo(w/2,h/2-r);s.quadraticCurveTo(w/2,h/2,w/2-r,h/2);s.lineTo(-w/2+r,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);s.lineTo(-w/2,-h/2+r);s.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);return s}
{const h=new T.Mesh(new T.ExtrudeGeometry(rr(.40,.170,.025),{depth:.035,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:3}),mBlk);h.position.z=-.047;h.castShadow=true;pod.add(h);const st=new T.Mesh(new T.BoxGeometry(.16,.22,.1),mBlk);st.position.set(0,-.12,-.09);pod.add(st)}
const gc=$('g2'),gx=gc.getContext('2d'),gTex=new T.CanvasTexture(gc);gTex.colorSpace=T.SRGBColorSpace;gTex.anisotropy=8;gTex.generateMipmaps=true;gTex.minFilter=T.LinearMipmapLinearFilter;
{const s=new T.Mesh(new T.PlaneGeometry(.376,.141),new T.MeshBasicMaterial({map:gTex,toneMapped:false}));s.position.z=.0005;pod.add(s)}
// small clear windscreen
body.add(grid(12,8,(t,v)=>{const a=(v-.5)*1.7;return[Math.sin(a)*(.30-.03*t),.60+t*.15,-.70-Math.cos(a)*.14+t*.10]},new T.MeshPhysicalMaterial({color:'#0c1216',roughness:.08,transparent:true,opacity:.55,clearcoat:1,side:T.DoubleSide})));
/* rider */
// a gloved hand closed round the grip, which runs along x
const mGlove=SM('#4a525a',.75);function glove(s){const g=new T.Mesh(new T.SphereGeometry(.04,16,12).scale(1.12,.55,1.0).translate(0,.030,.018),mGlove),ad=(e,m=mGlove)=>{const o=new T.Mesh(e,m);o.castShadow=true;g.add(o)};
 for(let i=0;i<4;i++){const r=.0305-(i===3?.002:0);ad(new T.TorusGeometry(r,.0118,8,18,4.3).rotateZ(-2.2).rotateY(PI/2).translate(s*(-.036+i*.0235),0,0))}ad(new T.CapsuleGeometry(.0125,.045,4,10).rotateZ(PI/2).rotateY(s*.35).translate(-s*.052,-.012,.030));
 ad(new T.CylinderGeometry(.036,.040,.05,14).rotateX(PI/2-.35).translate(0,.034,.062));ad(new T.SphereGeometry(.026,12,8).scale(1.1,.35,.9).translate(0,.050,.012),mVest);return g}
const rider=new T.Group();body.add(rider);const mSuit=SM('#1b2127',.78),mVest=SM('#d8321f',.7),mSkin=SM('#b98768',.65),mHelm=PM('#f1f2f0'),mGog=PM('#101417',{roughness:.08});
const arms=[],torso=new T.Group();rider.add(torso);
{const ell=(prof,mat)=>{const m=grid(20,22,(t,v)=>{const[w,d,y]=prof(t),a=v*2*PI;return[Math.cos(a)*w,y,Math.sin(a)*d]},mat);torso.add(m);return m};
 ell(t=>{const s=Math.pow(Math.sin(cl(t,.02,.985)*PI),.35);return[mix(.155,.21,ss(.1,.8,t))*s,mix(.12,.125,t)*s,t*.56]},mSuit);
 ell(t=>{const s=Math.pow(Math.sin(cl(t,.05,.95)*PI),.16);return[mix(.178,.222,ss(.1,.85,t))*s,mix(.150,.158,t)*s,.09+t*.40]},mVest);
 for(const y of[.2,.33]){const b=new T.Mesh(new T.TorusGeometry(.175,.011,6,36).scale(1.12,.92,1).rotateX(PI/2),mBlk);b.position.y=y;torso.add(b)}
 torso.position.set(0,.47,.42);torso.rotation.x=-.30;
 const hd=new T.Group();hd.position.set(0,.66,0);torso.add(hd);const nk=limbMesh(.055,mSkin);setLimb(nk,new V3(0,-.12,0),new V3(0,.05,0));hd.add(nk);
 const h=new T.Mesh(new T.SphereGeometry(.128,28,20).scale(.94,1.05,1.12),mHelm);h.position.y=.10;h.castShadow=true;hd.add(h);const vz=new T.Mesh(new T.SphereGeometry(.131,24,10,0,PI,1.15,.72).scale(.95,1.05,1.13).rotateY(PI),mGog);vz.position.y=.10;hd.add(vz);const ch=new T.Mesh(new T.TorusGeometry(.092,.024,8,20,PI).rotateX(PI/2).scale(1,1,1.25).rotateY(PI),mAcc);ch.position.set(0,.02,-.03);hd.add(ch);const pk=grid(4,8,(t,v)=>{const a=(v-.5)*1.7;return[Math.sin(a)*(.115+t*.012),.185+t*.012-Math.abs(a)*.02,-Math.cos(a)*(.12+t*.07)]},mAcc);hd.add(pk);hd.rotation.x=.24;rider.hd=hd;
 for(const s of[-1,1]){const A=[limbMesh(.052,mSuit,.043),limbMesh(.043,mSuit,.032),new T.Mesh(new T.SphereGeometry(.05,14,10),mSuit),glove(s),new T.Mesh(new T.SphereGeometry(.065,14,10),mSuit)];A.forEach(m=>{m.castShadow=true;rider.add(m)});arms.push(A);
  const hip=new V3(s*.10,.52,.46),kn=new V3(s*.30,.44,.02),an=new V3(s*.36,-.02,.30);const th=limbMesh(.092,mSuit,.066);setLimb(th,hip,kn);const ca=limbMesh(.064,mSuit,.043);setLimb(ca,kn,an);const kb=new T.Mesh(new T.SphereGeometry(.068,14,10),mSuit);kb.position.copy(kn);const ft=new T.Mesh(new T.BoxGeometry(.09,.07,.25),mBlk);ft.position.set(s*.365,-.05,.24);for(const m of[th,ca,kb,ft]){m.castShadow=true;rider.add(m)}(rider.leg=rider.leg||[]).push({th,ca,kb,ft,s});}}
let LEAN0=-.30;function poseArms(fp,lean){bar.updateMatrix();torso.rotation.set(LEAN0+lean*.16,0,0);torso.updateMatrix();arms.forEach((A,i)=>{const s=i?1:-1;const h=new V3(s*HND.x,HND.y,HND.z).applyMatrix4(bar.matrix);const sh=fp?new V3(s*.23,.78,.42):new V3(s*.205,.49,-.01).applyMatrix4(torso.matrix);
 const m=sh.clone().add(h).multiplyScalar(.5),L=.30,d=sh.distanceTo(h)/2,q=Math.sqrt(Math.max(.0009,L*L-d*d));const el=m.add(new V3(s*.62,-.78,.12).normalize().multiplyScalar(q));setLimb(A[0],sh,el);const wr=new V3(0,.036,.072).applyQuaternion(bar.quaternion).add(h);setLimb(A[1],el,wr);A[2].position.copy(el);A[3].position.copy(h);A[3].quaternion.copy(bar.quaternion);A[4].position.copy(sh);A[4].visible=!fp})}
let HP=350,CI=0;const COL=[['Orange','#e03a06','#14181c'],['Blue','#0669b4','#e8edf0'],['Yellow and green','#f0b400','#06693a'],['White and red','#eef1f2','#d8321f'],['Lime green','#3f9e22','#14181c'],['Red','#b3121a','#14181c'],['Hot pink','#e0207e','#14181c'],['Light pink','#f08bb4','#eef1f2'],['Purple','#6a2fb8','#14181c'],['Navy','#17305f','#e8edf0'],['Sky blue','#3aa8e0','#eef1f2'],['Teal','#0c8f8a','#14181c'],['Mint','#7fd9b0','#14181c'],['Gold','#b8862b','#14181c'],['Silver','#a4abb1','#14181c'],['Black','#1a1d20','#e03a06'],['Your own','#ff5a00','#14181c']];
const mainHex=()=>CI===3?'#d8321f':COL[CI][1];
function livery(){const a=COL[CI][1],b=COL[CI][2];bAcc.color.set(CI===3?b:a);mGel.color.set(a);mAcc.color.set(b);mVest.color.set(CI===3?b:a);const g=ski.decal.getContext('2d');g.clearRect(0,0,1024,160);g.font='italic 700 118px "Saira Condensed",Arial Narrow,sans-serif';g.textBaseline='middle';g.fillStyle='#fff';g.strokeStyle='#12212e';g.lineWidth=9;g.lineJoin='round';g.strokeText('TEMPEST',250,84);g.fillText('TEMPEST',250,84);g.strokeText(HP,690,84);g.fillText(HP,690,84);ski.dt.needsUpdate=true}
