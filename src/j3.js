/* ---------- place content ---------- */
const props=[],obst=new Map();let miniC=null;
const inst=(geo,mat,list)=>{if(!list.length)return;const m=new T.InstancedMesh(geo,mat,list.length);list.forEach((o,i)=>{tmp.position.set(o.x,o.y,o.z);tmp.rotation.set(0,o.r||0,0);tmp.scale.set(o.w,o.h,o.d);tmp.updateMatrix();m.setMatrixAt(i,tmp.matrix);m.setColorAt(i,new T.Color(o.c))});m.frustumCulled=false;landG.add(m);return m};
const boxG=new T.BoxGeometry(1,1,1).translate(0,.5,0);boxG.deleteAttribute('uv');
const roofG=(()=>{const g=new T.BufferGeometry(),a=[-.55,0,.55],b=[.55,0,.55],c=[.55,0,-.55],d=[-.55,0,-.55],e=[-.55,1,0],f=[.55,1,0],q=[a,b,f,a,f,e,c,d,e,c,e,f,a,e,d,b,c,f];g.setAttribute('position',new T.Float32BufferAttribute(q.flat(),3));g.computeVertexNormals();return g})();
function solidMesh(parts,mat=matS){ // parts: [geometry,color]
 const P=[],N_=[],C=[];for(const[g0,c]of parts){const g=g0.index?g0.toNonIndexed():g0;if(!g.attributes.normal)g.computeVertexNormals();const k=new T.Color(c);P.push(...g.attributes.position.array);N_.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++)C.push(k.r,k.g,k.b)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N_,3));g.setAttribute('col',new T.Float32BufferAttribute(C,3));return new T.Mesh(g,mat)}
const cyl=(a,b,h,y,n=20,x=0,z=0)=>new T.CylinderGeometry(a,b,h,n).translate(x,y+h/2,z),bx=(w,h,d,x,y,z)=>new T.BoxGeometry(w,h,d).translate(x,y+h/2,z);
const gH=(x,z)=>samp(world.h,x,z),sd=(x,z)=>samp(world.sd,x,z);
// giant waves need a deeper lake, or the bottom would show in the troughs
const bedH=(x,z)=>{const h=gH(x,z);return h<0&&U.uSink.value?h-U.uSink.value*Math.sqrt(Math.max(0,samp(world.wf,x,z))):h};
function put(m,x,z,r=0,y=gH(x,z)){m.position.set(x,y,z);m.rotation.y=r;landG.add(m);return m}
function toShore(x,z,want){for(let i=0;i<60;i++){const d=sd(x,z);if(Math.abs(d-want)<6)break;const e=25,gx=sd(x+e,z)-sd(x-e,z),gz=sd(x,z+e)-sd(x,z-e),l=Math.hypot(gx,gz)||1;const st=cl(want-d,-120,120);x+=gx/l*st;z+=gz/l*st}return[x,z]}
function lighthouse(h,red='#b3261e'){return solidMesh([[cyl(1.7,2.7,h,0,6),'#f2f0ea'],[cyl(2.4,2.4,.5,h),red],[cyl(1.2,1.2,2,h+.5,8),'#8fa4ad'],[new T.ConeGeometry(1.8,1.6,8).translate(0,h+3.3,0),red]])}
function sailboat(c){const s=new T.Shape();s.moveTo(0,0);s.lineTo(0,10.5);s.quadraticCurveTo(2.2,4.5,3.7,.2);const j=new T.Shape();j.moveTo(0,0);j.lineTo(0,9);j.quadraticCurveTo(-1,3.4,-3.2,.1);
 const h=hullGeo(8.6,2.7,1.15);return solidMesh([[h,c],[bx(1.6,.5,3,0,.95,.2),'#e9e6dc'],[cyl(.06,.08,12,1),'#cfd3d6'],[new T.ShapeGeometry(s,8).rotateY(-PI/2+.35).translate(0,1.9,.1),'#f7f5ee'],[new T.ShapeGeometry(j,8).rotateY(-PI/2+.25).translate(0,1.4,-.1),'#efece2'],[bx(.09,.09,4,.65,1.8,1.9),'#cfd3d6']])}
function hullGeo(L,W,H){const p=[],ix=[],n=14,m=7;for(let i=0;i<=n;i++){const t=i/n,w=W/2*Math.min(1,Math.pow(t*1.9,.7))*(1-ss(.75,1,t)*.18);for(let j=0;j<=m;j++){const u=j/m*2-1,a=Math.abs(u);p.push(Math.sign(u)*w*Math.pow(a,.55),-.35+(H+.35)*Math.pow(a,1.9)+(1-t)**3*.55,(t-.5)*L)}}
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+1,c=a+m+1,d=c+1;ix.push(a,b,c,b,d,c)}const b0=p.length/3;for(let i=0;i<=n;i++){const a=i*(m+1);p.push(p[a*3],p[a*3+1]-.08,p[a*3+2],p[(a+m)*3],p[(a+m)*3+1]-.08,p[(a+m)*3+2])}for(let i=0;i<n;i++){const a=b0+i*2;ix.push(a,a+2,a+1,a+1,a+2,a+3)}
 for(let j=1;j<m;j++)ix.push(n*(m+1),n*(m+1)+j,n*(m+1)+j+1);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g}
function buoy(c){return solidMesh([[cyl(.75,.75,.5,-.25),c],[cyl(.32,.6,2,.25,10),c],[new T.SphereGeometry(.18,8,6).translate(0,2.5,0),'#fff6c8']])}
function float(m,x,z,r=0,o={}){m.position.set(x,0,z);m.rotation.y=r;landG.add(m);props.push({m,x,z,r,...o})}
function buildPlace(k){
 while(landG.children.length){const c=landG.children.pop();c.parent=null;if(c.geometry!==boxG&&c.geometry!==roofG)c.geometry.dispose();c.dispose?.()}props.length=0;obst.clear();
 const r=rng(99);const px=S/N,data=new Uint16Array(N*N*4),H=T.DataUtils.toHalfFloat,can=new Float32Array(N*N);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const q=j*N+i,x=(i+.5)*px-S/2,z=(j+.5)*px-S/2,d=-world.sd[q];let c=0;if(d>6){const n=fbm(x/330+3,z/330+40);
   c=world.mp.veg[q]*(.75+.5*n);c=cl(c)*ss(5,20,d)}can[q]=c;
   data[q*4]=H(world.sd[q]);data[q*4+1]=H(world.h[q]);data[q*4+2]=H(world.wf[q]);data[q*4+3]=H(c)}
 world.can=can;world.data=data;U.uW.value?.dispose();const tx=new T.DataTexture(data,N,N,T.RGBAFormat,T.HalfFloatType);tx.magFilter=tx.minFilter=T.LinearFilter;tx.needsUpdate=true;U.uW.value=tx;
 U.uSite.value=['ontario','niagara','simcoe','tobermory'].indexOf(k);
 // ground, in culled chunks
 const CH=9,Q0=LOW?28:42,cs=S/CH;for(let a=0;a<CH;a++)for(let b=0;b<CH;b++){let Q=Q0;{const X=a*cs-S/2,Z=b*cs-S/2,e=60;if(LAUNCH[k].some(l=>l[1]===site.map&&l[2]>X-e&&l[2]<X+cs+e&&l[3]>Z-e&&l[3]<Z+cs+e))Q=112;else if(site.narrow&&Z+cs>-3600){let w=0,n=0;for(let i=0;i<=20;i++)for(let j=0;j<=20;j++){sd(X+i/20*cs,Z+j/20*cs)>5?w++:n++}if(w>1&&n)Q=LOW?84:112}}const p=new Float32Array((Q+1)**2*3);let mx=-1;for(let j=0;j<=Q;j++)for(let i=0;i<=Q;i++){const x=(a+i/Q)*cs-S/2,z=(b+j/Q)*cs-S/2,h=gH(x,z),o=(j*(Q+1)+i)*3;p[o]=x;p[o+1]=h;p[o+2]=z;if(h>mx)mx=h}if(mx<0)continue;
  const ix=[];for(let j=0;j<Q;j++)for(let i=0;i<Q;i++){const o=j*(Q+1)+i,m=o+Q+1;if(Math.max(p[o*3+1],p[o*3+4],p[m*3+1],p[m*3+4])<-3)continue;ix.push(o,m,o+1,o+1,m,m+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setIndex(ix);g.computeBoundingSphere();landG.add(new T.Mesh(g,landMat))}
 // trees: densest beside the water, where you can see them
 const TN=LOW?12000:34000,cells={};let made=0;const ck=6;
 for(let t=0;t<TN*14&&made<TN;t++){const x=(r()-.5)*(S-900),z=(r()-.5)*(S-900),d=-sd(x,z);if(d<9||d>1500||r()>(d<260?1:.07))continue;const c=samp(can,x,z);if(r()>c*1.1)continue;const h=gH(x,z);if(Math.abs(gH(x+15,z)-h)+Math.abs(gH(x,z+15)-h)>(k==='niagara'?42:19))continue;
  const con=r()<{ontario:.12,niagara:.15,simcoe:.33,tobermory:.86}[k],kind=con?(r()<.5?0:1):(r()<.5?2:3),s=(con?8:9)+r()*(k==='tobermory'?6:9);
  const key=((x/S+.5)*ck|0)+','+((z/S+.5)*ck|0);(cells[key]||(cells[key]={a:[],b:[]})).a.push(x,h,z,s);cells[key].b.push(kind,.72+r()*.45);made++}
 for(const c of Object.values(cells)){const g=new T.InstancedBufferGeometry();g.index=treeQ.index;g.attributes.position=treeQ.attributes.position;g.setAttribute('i0',new T.InstancedBufferAttribute(new Float32Array(c.a),4));g.setAttribute('i1',new T.InstancedBufferAttribute(new Float32Array(c.b),2));g.instanceCount=c.b.length/2;
  const bb=new T.Box3();for(let i=0;i<c.a.length;i+=4)bb.expandByPoint(new V3(c.a[i],c.a[i+1]+8,c.a[i+2]));g.boundingSphere=bb.getBoundingSphere(new T.Sphere());g.boundingSphere.radius+=15;const m=new T.Mesh(g,treeMat);landG.add(m)}
 const L=(la,lo)=>loc(site,la,lo),B=[],HS=[],RF=[],DK=[];
 const inW=(x,z)=>Math.abs(x)<S/2-60&&Math.abs(z)<S/2-60,near=(x,z,m)=>!inW(x,z)||-sd(x,z)>m;const main=site.map===k;
 if(k==='ontario'){
  // [lat, lon, height m, width, tint]: published building heights, approximate positions
  const tw=[[43.6487,-79.3817,298,46,'#d9dbd8'],[43.6493,-79.3796,275,42,'#8a4a3c'],[43.6466,-79.3790,263,40,'#8fa7ae'],[43.6472,-79.3808,223,42,'#23262a'],[43.6478,-79.3803,183,40,'#23262a'],[43.6483,-79.3796,239,38,'#aab4b8'],[43.6593,-79.3826,272,34,'#7fa3b4'],[43.6693,-79.3867,300,30,'#9fb0b8'],[43.6418,-79.3785,237,28,'#a9c0ca'],[43.6416,-79.3806,234,26,'#b9c9d0'],[43.6413,-79.3811,202,26,'#b9c9d0'],[43.6409,-79.3811,224,24,'#9db7c2'],[43.6466,-79.3765,205,26,'#8fb0be'],[43.6456,-79.3806,208,38,'#7f98a4'],[43.6476,-79.3862,214,34,'#6f8fa3'],[43.6457,-79.3888,176,30,'#93aebb'],[43.6470,-79.3914,157,28,'#a5b9c2'],[43.6502,-79.3860,202,32,'#7d98a6'],[43.6400,-79.3937,140,28,'#a8bcc5'],[43.6393,-79.3960,132,26,'#9fb5c0'],[43.6451,-79.3702,165,28,'#93adba'],[43.6432,-79.3722,186,30,'#88a6b5']];
  for(const[a,o,h,w,c]of tw){const[x,z]=L(a,o);B.push({x,y:gH(x,z)-2,z,w,h,d:w*.92,r:.29,c})}
  const cols=['#8ea6b1','#a9b6ba','#6f8794','#b7b2a6','#94785f','#5f7480','#c3c6c4'];
  for(let i=0;i<620;i++){const la=43.6385+Math.pow(r(),1.4)*.042,lo=-79.4155+r()*.062,[x,z]=L(la,lo);if(!near(x,z,55))continue;const core=Math.exp(-(((lo+79.383)/.014)**2+((la-43.648)/.012)**2));const h=16+r()*46+core*r()*150+(r()<.12?70:0),w=18+r()*22;B.push({x,y:gH(x,z)-2,z,w,h,d:w*(.7+r()*.6),r:.29,c:cols[r()*cols.length|0]})}
  for(let i=0;i<34;i++){const[x,z]=L(43.6225+r()*.009,-79.4825+r()*.008);if(near(x,z,50))B.push({x,y:gH(x,z)-2,z,w:24+r()*8,h:75+r()*110,d:26,r:.5,c:cols[r()*3|0]})}
  for(let i=0;i<(main?1500:2600);i++){const x=-8800+r()*17600,z=main?-1700-r()*5600:-8800+r()*17600;if(!near(x,z,70)||samp(can,x,z)>.35||r()>.25+samp(world.mp.built,x,z))continue;const t=r()<(main?.05:.035);B.push({x,y:gH(x,z)-2,z,w:14+r()*26,h:t?35+r()*50:7+r()*12,d:14+r()*24,r:.29,c:['#9a8877','#8b5a48','#a7a49b','#77808a','#b9b3a4'][r()*5|0]})}
  const[cx,cz]=L(43.6426,-79.3871),pr=[[17,0],[11,25],[7.5,90],[5.6,200],[4.8,328],[9,333],[16.5,338],[17.5,344],[16.5,351],[11,356],[5,362],[4,400],[3.6,440],[6.2,444],[6.2,450],[2.8,455],[1.7,500],[1,530],[.35,553]];
  put(solidMesh([[new T.LatheGeometry(pr.map(p=>new T.Vector2(...p)),18),'#c3c0b8'],[cyl(17.8,17.8,3.4,341,24),'#39444c'],[cyl(16.9,16.9,2.4,349.5,24),'#39444c'],[bx(24,120,4,0,0,0),'#c3c0b8'],[bx(24,120,4,0,0,0).rotateY(2.094),'#c3c0b8'],[bx(24,120,4,0,0,0).rotateY(4.189),'#c3c0b8']]),cx,cz);
  const[sx,sz]=L(43.6414,-79.3894);const dm=new T.SphereGeometry(105,32,12,0,2*PI,0,PI/2).scale(1,.42,1).translate(0,38,0);put(solidMesh([[dm,'#e8e9e6'],[cyl(106,106,38,0,32),'#b8b3a7']]),sx,sz);
  const[gx,gz]=L(43.6128,-79.3853);if(inW(gx,gz))put(lighthouse(22),...toShore(gx,gz,-60));
 }
 if(k==='niagara'){
  const[bx1,bz]=L(43.1532,-79.0445);const y0=70;let xl=bx1,xr=bx1;while(sd(xl,bz)>-60&&xl>bx1-900)xl-=10;while(sd(xr,bz)>-60&&xr<bx1+900)xr+=10;
  const w=xr-xl,pt=[],arc=[];for(let i=0;i<=40;i++){const u=i/40*2-1;arc.push(new V3(u*w*.45,y0-4-(u*u)*46,0))}const cv=new T.CatmullRomCurve3(arc);
  const deck=[[new T.TubeGeometry(cv,60,2.2,6).translate(0,0,-6),'#4f6a5d'],[new T.TubeGeometry(cv,60,2.2,6).translate(0,0,6),'#4f6a5d'],[bx(w+500,3,17,0,y0,0),'#8f918c']];for(let i=1;i<20;i++){const u=i/20*2-1;const yb=y0-4-u*u*46;deck.push([bx(1.4,y0-yb,1.4,u*w*.45,yb,-6),'#5b766a'],[bx(1.4,y0-yb,1.4,u*w*.45,yb,6),'#5b766a'])}
  put(solidMesh(deck),(xl+xr)/2,bz,0,0);
  const[mx,mz]=L(43.1600,-79.0535);put(solidMesh([[bx(14,8,14,0,0,0),'#b8ad97'],[cyl(2.6,3.4,40,8,16),'#c4b9a2'],[bx(7,3,7,0,48,0),'#b8ad97'],[cyl(.8,1.1,5,51,8),'#8d8776']]),mx,mz);
  let[fx,fz]=toShore(...L(43.2628,-79.0605),-45);put(solidMesh([[bx(46,11,16,0,0,0),'#a59a86'],[bx(48,6,18,0,11,0).scale(1,1,1),'#5d5750'],[bx(120,4,5,0,0,30),'#8f8674'],[bx(5,4,60,-58,0,0),'#8f8674'],[bx(12,9,12,48,0,24),'#a59a86']]),fx,fz,.3);let[lx,lz]=toShore(...L(43.2615,-79.0630),-25);put(solidMesh([[cyl(2.4,3.6,17,0,8),'#c9c1ae'],[cyl(1.8,1.8,3,17,8),'#3b3f42'],[new T.ConeGeometry(2.4,2,8).translate(0,21,0),'#7a2e25']]),lx,lz);
 }
 if(k==='tobermory'){
  const[lx,lz]=toShore(...L(45.2578,-81.6735),-14);put(lighthouse(12),lx,lz);
  const F=L(45.3012,-81.6085);for(const a of[0,.35]){const[x,z]=toShore(F[0]+150,F[1]-a*600,-5);const p=[[2.6,-1],[2.9,.8],[1.9,2.2],[1.5,4],[2,6],[3.2,8.2],[3.7,10],[3,11.6],[1.4,12.4],[0,12.5]].map(([q,y])=>new T.Vector2(q*(1+.12*Math.sin(y*3)),y));const g=new T.LatheGeometry(p,11);const ps=g.attributes.position;for(let i=0;i<ps.count;i++){const n=vn(ps.getX(i)*.8+9,ps.getY(i)*1.3+ps.getZ(i)*.8+9)-.5;ps.setX(i,ps.getX(i)*(1+n*.35));ps.setZ(i,ps.getZ(i)*(1+n*.35))}g.computeVertexNormals();put(solidMesh([[g,'#a39a86'],[new T.IcosahedronGeometry(1.9,1).translate(0,13.2,0),'#31451f']]),x,z,a*4)}
  // island ferry
  const fr=solidMesh([[hullGeo(112,19,8).translate(0,-2,0),'#1f4f86'],[bx(17,6,92,0,6,4),'#f1f1ec'],[bx(15,4,62,0,12,2),'#f1f1ec'],[bx(16,3,10,0,16,-24),'#f1f1ec'],[bx(15.4,1,9,0,17,-25),'#26323a'],[cyl(2,2.6,8,16,12,0,18),'#1f4f86'],[bx(17.2,1.1,84,0,8.6,4),'#38444c'],[bx(15.2,1,58,0,13.6,2),'#38444c']]);float(fr,-1700,-1500,-.5,{big:1,vx:-Math.sin(-.5)*6.5,vz:-Math.cos(-.5)*6.5});
 }
 if(site.map==='holland'){bridge(133,5378,.29,150);bridge(-3267,6870,-.32,90);}
 // cottages and docks
 const nc={ontario:60,niagara:240,simcoe:760,tobermory:130}[k],hc=['#e9e4d6','#7b5b45','#a9b4b2','#5d6b66','#c9b896','#8d3f34','#dfe3e2'];
 for(let i=0,t=0;i<nc&&t<nc*60;t++){let x=(r()-.5)*17000,z=(r()-.5)*17000;const d0=sd(x,z);if(d0>0||d0<-700)continue;if(k==='ontario'&&main&&(z<-2600||z>200))continue;[x,z]=toShore(x,z,-34-r()*26);const h=gH(x,z);if(h>16||Math.abs(sd(x,z)+45)>40)continue;i++;if(site.narrow&&z>-2600&&(samp(world.mp.built,x,z)<.12&&r()<.9||Math.abs(x+930)<330&&Math.abs(z-4200)<230))continue;if(LAUNCH[k].some(l=>l[1]===site.map&&Math.hypot(l[2]-x,l[3]-z)<190))continue;
  const e=20,gx=sd(x+e,z)-sd(x-e,z),gz=sd(x,z+e)-sd(x,z-e),a=Math.atan2(gx,gz),w=11+r()*9,dd=9+r()*5,hh=3.6+(r()<.45?3:0),c=hc[r()*hc.length|0];HS.push({x,y:h-1,z,w,h:hh+1,d:dd,r:a,c});RF.push({x,y:h+hh-.02,z,w,h:2.4+r()*2,d:dd,r:a,c:['#3c3f42','#4d3a30','#5a605f','#2f3a36'][r()*4|0]});
  if(r()<.7){const l=Math.hypot(gx,gz)||1;let X=x,Z=z;for(let s=0;s<90&&sd(X,Z)<-1;s+=3){X+=gx/l*3;Z+=gz/l*3}const ln=site.narrow&&z>-2800?5:k==='simcoe'?22+r()*22:13+r()*9;for(let s=-6;s<ln*.92;s+=1.6){const ox_=X+gx/l*s,oz=Z+gz/l*s,kk=Math.floor(ox_/40)+','+Math.floor(oz/40);(obst.get(kk)||obst.set(kk,[]).get(kk)).push([ox_,oz])}DK.push({x:X+gx/l*ln*.42,y:.45,z:Z+gz/l*ln*.42,w:2,h:.22,d:ln,r:a,c:'#8a7a66'});for(const s of[.1,.4,.7])DK.push({x:X+gx/l*ln*s,y:-1.5,z:Z+gz/l*ln*s,w:2.2,h:2.1,d:.25,r:a,c:'#54483c'});
   if(r()<.45){const m=solidMesh([[hullGeo(6.2,2.3,.95),['#f3f3ef','#24374d','#8e1f24'][r()*3|0]],[bx(1.7,.7,.12,0,.8,-.5),'#5e7078'],[bx(1.6,.5,1,0,.55,1.4),'#d9cfbb'],[bx(.6,.9,.5,0,.2,3),'#22262a']]);float(m,X+gx/l*ln*.7+gz/l*2.8,Z+gz/l*ln*.7-gx/l*2.8,a)}}}
 inst(boxG,matW,B);inst(boxG,matW,HS);inst(roofG,matS,RF);inst(boxG,matS,DK);
 // boats under sail, and channel markers near the start
 const sp=site.spawn;for(let i=0,t=0;i<9&&t<300;t++){const a=r()*6.28,q=350+r()*3200,x=sp[0]+Math.sin(a)*q,z=sp[1]+Math.cos(a)*q;if(sd(x,z)<(k==='niagara'?90:220))continue;i++;const h=r()*6.28;float(sailboat(['#f4f4f0','#1d3a5c','#f4f4f0','#7c1f22'][i%4]),x,z,h,{vx:-Math.sin(h)*2.3,vz:-Math.cos(h)*2.3,sail:1})}
 site.goals.forEach(([n,a,o],i)=>{const[x,z]=toShore(...L(a,o),site.narrow?14:Math.max(70,sd(...L(a,o))));site.goals[i].p=[x,z];float(buoy(i%2?'#1c7a3e':'#c22a22'),x,z)});
 for(const l of LAUNCH[k])if(l[1]===site.map)l[6]?basin(r,l):marina(l[2],l[3],r,l);world.spawn=[sp[0],sp[1],site.head];
 wU.uDeep.value.set(...site.deep);wU.uSss.value.set(...site.sss);wU.uAbs.value.set(...site.abs);
 miniC=document.createElement('canvas');miniC.width=miniC.height=1024;const g=miniC.getContext('2d');const im=g.createImageData(1024,1024);for(let q=0;q<1048576;q++){const d=world.sd[q],h=-world.h[q];const c=Math.abs(d)<9?[58,78,60]:d<0?[158,196,44]:h<2.2?[205,234,250]:h<5?[140,208,250]:h<12?[76,184,248]:[31,161,240];im.data.set([c[0],c[1],c[2],255],q*4)}g.putImageData(im,0,0)
}
// docks and slips around a launch point; the lane down the middle stays clear
function marina(x,z,r,l){const h=l[4]*PI/180,d=l[5],nx=Math.sin(h),nz=-Math.cos(h);const tx=-nz,tz=nx,a=Math.atan2(nx,nz),sx=x-nx*(d+3),sz=z-nz*(d+3),pt=[],P0=(u,v)=>[sx+nx*u+tx*v,sz+nz*u+tz*v];
 const add=(g,u,v,c,ry=0)=>{const[X,Z]=P0(u,v);pt.push([g.clone().rotateY(a+ry).translate(X,0,Z),c])},wood=['#8f7d67','#85745f','#9a8870'],hull=['#f4f3ee','#f4f3ee','#1f3550','#8a2226','#e9e6dc'];
 const lane=[-46,-15,15,46],len=Math.min(58,d+14);for(const v of lane){const[X,Z]=P0(len*.8,v);if(sd(X,Z)<5)continue;add(bx(2.4,.28,len,0,.42,0),len/2,v,wood[r()*3|0]);
  for(let u=3;u<len;u+=7){for(const o of[-1.25,1.25]){add(cyl(.14,.14,2.3,-1,6),u,v+o,'#54483c')}if(u%2<1)add(bx(.3,.9,.3,0,.7,0),u,v+1,'#e8e8e4')}
  for(let u=-6;u<len;u+=1.6){const[ox,oz]=P0(u,v),k_=Math.floor(ox/40)+','+Math.floor(oz/40);(obst.get(k_)||obst.set(k_,[]).get(k_)).push([ox,oz])}
  const out=Math.abs(v)>20?[-1,1]:[Math.sign(v)];for(const o of out)for(let u=15;u<len-4;u+=11){const[bx1,bz1]=P0(u,v+o*6.2);if(sd(bx1,bz1)<5)continue;add(bx(7.4,.24,1,0,.42,0),u-4.6,v+o*4.6,wood[1]);if(r()<.82){const g=hullGeo(6.4+r()*1.6,2.4,1),c=hull[r()*5|0],ry=o*PI/2;add(g,u,v+o*5.4,c,ry);add(bx(1.7,.55,1.5,0,.75,.3),u,v+o*5.4,'#dfe4e6',ry);add(bx(1.5,.5,.1,0,1.25,-.5),u,v+o*5.4,'#5c737d',ry);
   if(l[0].includes('Port')||l[0].includes('Down')||r()<.3){add(cyl(.05,.07,9+r()*3,.9,5),u,v+o*5.6,'#d5d8da')}
   for(const w of[3.6,6.6]){const[ox,oz]=P0(u,v+o*w),k_=Math.floor(ox/40)+','+Math.floor(oz/40);(obst.get(k_)||obst.set(k_,[]).get(k_)).push([ox,oz])}}}}
 // ramp, harbour building, flagpole
 add(bx(9,.5,26,0,-.2,0).rotateX(.09),-5,0,'#a9a69e');const[hx,hz]=P0(-40,26);if(sd(hx,hz)<-12){const y=Math.max(.5,gH(hx,hz)-.6);const g=(w,h,dd,yy,c)=>pt.push([new T.BoxGeometry(w,h,dd).rotateY(a).translate(hx,y+yy+h/2,hz),c]);g(24,4.6,11,0,'#e6e1d3');g(26,.7,13,4.6,'#3b4a55');g(14,3.4,8,5.3,'#e6e1d3');g(16,.6,10,8.7,'#3b4a55');g(24.2,1.4,11.2,1.6,'#4f6b7a')}
 const[fx,fz]=P0(-9,9);const fy=Math.max(.4,gH(fx,fz));pt.push([new T.CylinderGeometry(.07,.1,10,6).translate(fx,fy+5,fz),'#eceeef'],[new T.BoxGeometry(.05,1.3,.65).rotateY(a).translate(fx+tx*.36,fy+9.2,fz+tz*.36),'#c8102e'],[new T.BoxGeometry(.05,1.3,1.3).rotateY(a+PI/2).translate(fx+tx*1.3,fy+9.2,fz+tz*1.3),'#f7f7f5'],[new T.BoxGeometry(.05,1.3,.65).rotateY(a).translate(fx+tx*2.3,fy+9.2,fz+tz*2.3),'#c8102e']);
 const m=solidMesh(pt);landG.add(m);l.head=h}
// Albert's Marina: slips along the real channels dug off the East Holland River
function basin(r,l){const pt=[],hull=['#f4f3ee','#f4f3ee','#1f3550','#8a2226','#e9e6dc','#23272a'],used=[];const ob=(x,z)=>{const k_=Math.floor(x/40)+','+Math.floor(z/40);(obst.get(k_)||obst.set(k_,[]).get(k_)).push([x,z])};
 for(let t=0;t<9000&&used.length<120;t++){let x=-1200+r()*480,z=4030+r()*340;const d0=sd(x,z);if(d0<-4||d0>45)continue;[x,z]=toShore(x,z,0);const e=9,nx0=sd(x+e,z)-sd(x-e,z),nz0=sd(x,z+e)-sd(x,z-e),q=Math.hypot(nx0,nz0);if(q<4||Math.abs(sd(x,z))>6||x>-700)continue;const nx=nx0/q,nz=nz0/q;if(sd(x+nx*17,z+nz*17)<12)continue;if(used.some(u=>Math.hypot(u[0]-x,u[1]-z)<8.5))continue;const sx=x+nx*6-l[2],sz=z+nz*6-l[3];if(Math.hypot(sx,sz)<14)continue;used.push([x,z]);const a=Math.atan2(nx,nz),tx=-nz,tz=nx,at=(g,u,v,c,ry=0)=>pt.push([g.rotateY(a+ry).translate(x+nx*u+tx*v,0,z+nz*u+tz*v),c]);
  at(bx(1.1,.22,13,0,.42,0),4.5,0,['#8f7d67','#85745f','#9a8870'][r()*3|0]);for(const u of[4,10.6])at(cyl(.12,.12,2.2,-1,6),u,.6,'#54483c');for(let u=0;u<11.5;u+=1.8)ob(x+nx*u,z+nz*u);
  if(r()<.85){const L=5.5+r()*2.4,big=r()<.3;at(hullGeo(L,2.4,big?1.35:1),L/2+4.2,3.1,hull[r()*6|0],PI);at(bx(1.7,big?1.1:.5,big?2.4:1.4,0,.85,.2),L/2+4.2,3.1,'#dfe4e6',PI);at(bx(1.74,.4,1,0,big?1.35:1.05,-.4),L/2+4.2,3.1,'#4c5f68',PI);for(let u=1.5;u<L;u+=1.8)ob(x+nx*(u+3.6)+tx*3.1,z+nz*(u+3.6)+tz*3.1)}}
 const g=(w,h,d,x,y,z,c,ry=.08)=>pt.push([new T.BoxGeometry(w,h,d).rotateY(ry).translate(x,Math.max(.4,gH(x,z))+y+h/2,z),c]);
 let[hx,hz]=toShore(-1085,4215,-26);g(26,4.4,12,hx,-.3,hz,'#e8e3d6');g(28,.8,14,hx,4.1,hz,'#7a2f28');g(26.2,1.3,12.2,hx,1.2,hz,'#4f6b7a');g(9,.12,18,hx+30,.12,hz,'#c9ccca');g(6,.14,13,hx+30,.16,hz,'#3fb4cf');g(18,6,24,hx-34,-.3,hz+4,'#b9bfc0');g(19,.7,25,hx-34,5.7,hz+4,'#5f686d');
 landG.add(solidMesh(pt));l.head=l[4]*PI/180}
function bridge(x,z,ry,len,w=11,y=5){const p=[[bx(len,.9,w,0,y,0),'#a7a59d'],[bx(len,.8,.25,0,y+.9,w/2),'#8d8f8c'],[bx(len,.8,.25,0,y+.9,-w/2),'#8d8f8c']];for(let u=-len/2+12;u<len/2-6;u+=24)p.push([bx(1.4,y+4,w*.8,u,-4,0),'#908d84']);for(const s of[-1,1])p.push([bx(60,y+.4,w+2,s*(len/2+29),0,0),'#7d7f6e']);const m=solidMesh(p);m.position.set(x,0,z);m.rotation.y=ry;landG.add(m)}
function pushWaves(){for(let i=0;i<N*N;i++)world.data[i*4+2]=T.DataUtils.toHalfFloat(world.wf[i]);U.uW.value.needsUpdate=true;
 const t=(wind.dir+180)*PI/180;U.uWind.value.set(Math.sin(t)*wind.u,-Math.cos(t)*wind.u);wU.uVar.value=.003+.00512*wind.u*.5;wU.uHs.value=waves.hs;U.uSink.value=Math.max(0,waves.hs-1.5)*1.25;waterMat.uniformsNeedUpdate=true}
