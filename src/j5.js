/* ---------- physics ---------- */
const P={p:new V3,v:new V3,q:new T.Quaternion,w:new V3,thr:0,st:0,lean:0,brk:0,rpm:1400,fuel:62,wet:0,air:0,V:0,mode:2,t0:null,best:null,last:null,run:0,dist:0,slam:0,trim:0,vts:0};
const pts=[];for(const z of[-1.35,-.7,0,.7,1.35])for(const x of[-.4,0,.4]){const t=(z+1.85)/3.45;pts.push({l:new V3(x*(z<-1?.55:1),KY(t)+(x?.12:0),z),d:0,h:0,o:null})}
let MASS=512;const I=new V3(330,340,62),MODES=[['ECO',.5],['TOURING',.78],['SPORT',1]];
const f=new V3,F=new V3,TQ=new V3,a1=new V3,a2=new V3,qi=new T.Quaternion,fw=new V3,rt=new V3,up=new V3,cur=new T.Vector2;
let time=100;
function flow(x,z,o){o.set(0,0);if(site.current&&z>-6000){const d=sd(x,z);if(d<4)return o;const e=30;let gx=sd(x+e,z)-sd(x-e,z),gz=sd(x,z+e)-sd(x,z-e);const l=Math.hypot(gx,gz);let tx=0,tz=-1;if(l>8){tx=-gz/l;tz=gx/l;if(tz>0){tx=-tx;tz=-tz}tz=Math.min(tz,-.35)}const n=Math.hypot(tx,tz),s=site.current*ss(0,110,d)*(z>4500?1.35:1)*ss(-6300,-5200,z);o.set(tx/n*s,tz/n*s)}return o}
function place(x,z,h){P.p.set(x,waterH(x,z,time)+.2,z);P.v.set(0,0,0);P.w.set(0,0,0);P.q.setFromAxisAngle(new V3(0,1,0),-h);P.thr=P.st=0;pts.forEach(p=>p.o=null);trail.length=0;RS.sy=null;grip=1}
function step(dt,c){if(HOLD){holdStep(dt);return}
 P.st+=cl(c.steer-P.st,-dt*4.2,dt*4.2);P.thr+=cl(c.thr-P.thr,-dt*5,dt*3.6);P.brk+=cl(c.brk-P.brk,-dt*6,dt*5);P.lean+=cl(c.lean-P.lean,-dt*4,dt*4);
 fw.set(0,0,-1).applyQuaternion(P.q);rt.set(1,0,0).applyQuaternion(P.q);up.set(0,1,0).applyQuaternion(P.q);
 flow(P.p.x,P.p.z,cur);const vx=P.v.x-cur.x,vz=P.v.z-cur.y,V=vx*fw.x+P.v.y*fw.y+vz*fw.z,sp=Math.hypot(vx,vz);P.V=Math.hypot(P.v.x,P.v.z);
 F.set(0,-MASS*G,0);TQ.set(0,0,0);let wet=0,hb=0,hs=0,slam=0;
 for(const p of pts){a1.copy(p.l).applyQuaternion(P.q);const x=P.p.x+a1.x,y=P.p.y+a1.y,z=P.p.z+a1.z;p.h=waterH(x,z,time);p.d=p.h-y;p.r=a1.clone();if(p.l.z<-1)hb+=p.h/3;if(p.l.z>1)hs+=p.h/3}
 const sl=(hb-hs)/(2.7*CR.L),tr=fw.y-sl;
 for(const p of pts){const dd=p.o===null?0:cl((p.d-p.o)/dt,-9,9);p.o=p.d;if(p.d<=0)continue;const w=Math.min(p.d/.07,1);wet+=w/15;
  const rel=dd+Math.max(0,V)*tr;let N1=(2100*Math.min(p.d,.5)+w*cl((150+22*Math.abs(V))*rel,-260,3400))*CR.n;if(dd>1.6)slam=Math.max(slam,dd*w);
  // velocity of this point, for keel and chine grip
  a2.copy(P.w).applyQuaternion(P.q).cross(p.r).add(P.v);const lat=(a2.x-cur.x)*rt.x+a2.y*rt.y+(a2.z-cur.y)*rt.z;const g=-lat*(60+13.5*Math.abs(V))*w*(1+.28*p.l.z/(1.35*CR.L));const gg=cl(g,-600,600)*CR.n;
  f.set(up.x*N1*.55+rt.x*gg,N1*.45+up.y*N1*.55+rt.y*gg*.4,up.z*N1*.55+rt.z*gg);F.add(f);TQ.add(a1.copy(p.r).cross(f))}
 P.wet=wet;P.slam=Math.max(P.slam*.96,slam);
 const jet=pts.slice(9).some(p=>p.d>.0)||P.p.y-.2<pts[13].h+.02;P.jet=jet&&P.on;const md=MODES[P.mode][1],lim=CR.lim()*(P.mode==0?.62:P.mode==1?.86:1);
 let Tn=jet?Math.min(CR.T(),CR.pw()/Math.max(6,Math.abs(V)))*P.thr*mix(md,1,.12)*ss(lim+.5,lim-1.1,V):0;if(jet)Tn+=170;if(!P.on)Tn=0;
 if(P.brk>0&&jet&&P.on){Tn*=1-P.brk;Tn-=V>1.5?0:P.brk*1500*ss(-4.5,-2,V)}
 const an=P.st*.36*mix(1,.5,ss(12,30,V)),sf=(Math.max(Tn,P.on&&V>2?420+V*22:0)+(Tn<0?-Tn*.8:0))*Math.sin(an)*(Tn<0?-1:1)*CR.sf;F.addScaledVector(fw,Tn*Math.cos(an));a1.set(0,-.10,1.55*CR.L).applyQuaternion(P.q);f.set(0,0,0).addScaledVector(fw,Tn*Math.cos(an)*.55).addScaledVector(rt,-sf);TQ.add(a1.clone().cross(f));F.addScaledVector(rt,-sf*.4);
 // drag: hull + displacement hump + air, plus iBR-style bucket
 const Dg=wet>0?(1-.05*P.vts)*(1.9*V*V+34*Math.abs(V)+300*Math.exp(-(((Math.abs(V)-5)/2.2)**2)))*Math.min(1,.45+wet*.9)*Math.sign(V)*(P.on?1:2.1)*CR.n:0;F.addScaledVector(fw,-Dg-(P.brk>0&&V>1.5&&jet?P.brk*P.on*(1700+V*150):0));
 if(wet>.02&&P.st){const hr=Math.hypot(rt.x,rt.z)||1,ls=(vx*rt.x+vz*rt.z)/hr,k=-cl(ls*3.4,-12,12)*MASS*Math.min(1,Math.abs(P.st)*3)*ss(.02,.14,wet)/hr;F.x+=rt.x*k;F.z+=rt.z*k}
 const wx=P.v.x-U.uWind.value.x,wz=P.v.z-U.uWind.value.y,wa=Math.hypot(wx,wz)*.42;F.x-=wx*wa;F.z-=wz*wa;
 TQ.applyQuaternion(qi.copy(P.q).invert());
 const roll=Math.asin(cl(rt.y,-1,1)),want=-P.st*CR.bank*ss(3,14,Math.abs(V));const bb=.35+.65*Math.min(1,wet*3);
 TQ.z+=((want-roll)*3900*bb-P.w.z*(330+wet*500))*CR.rz;P.vts+=cl((CR.boat?0:P.trim)-P.vts,-dt*1.1,dt*1.1);TQ.x+=(Tn*(P.vts>0?.27+.30*P.vts:.27+.21*P.vts)*ss(46,10,V)+ss(10,26,V)*P.thr*bb*CR.rx*(P.vts>0?2250+900*P.vts:2250+1500*P.vts))*(jet?1:0)+(P.vts>.45&&wet>0?Math.sin(time*8.2)*650*(P.vts-.45)*ss(19,30,V)*P.thr:0);TQ.x+=(P.lean*620-P.w.x*(150+wet*1500)-(wet<.02?fw.y*560:0))*CR.rx;TQ.y+=-P.w.y*(60+wet*320)*CR.ry;
 // the carving hull: bars and lean ask for a yaw rate, capped by how much side force the hull can hold
 if(wet>.05&&V>1&&P.st){const ay=CR.boat?10:14,wt=-P.st*Math.min(CR.boat?.95:1.3,ay/Math.max(V,4))*ss(1,6,V)*(P.on?.55+.45*Math.min(1,P.thr*2.2):.3);TQ.y+=(wt-P.w.y)*I.y*46*Math.min(1,Math.abs(P.st)*4)*ss(.05,.2,wet)}
 P.w.x+=TQ.x/I.x*dt;P.w.y+=TQ.y/I.y*dt;P.w.z+=TQ.z/I.z*dt;P.w.clampLength(0,7);
 P.v.addScaledVector(F,dt/MASS);if(wet>0)P.v.y*=1-dt*.6;P.p.addScaledVector(P.v,dt);
 const wl=P.w.length();if(wl>1e-6)P.q.multiply(qi.setFromAxisAngle(a1.copy(P.w).divideScalar(wl),wl*dt)).normalize();
 if(up.y<.2)P.w.z+=(roll>0?-1:1)*dt*12;
 if(wet===0)P.air+=dt;else{if(P.air>.35){P.lastAir=P.air;if(P.air>.8&&M==='ride')toast('Air time '+P.air.toFixed(1)+' s')}P.air=0}
 seatStep(dt);
 // shore and map edge
 const d=sd(P.p.x,P.p.z);if(d<4.5){const e=12;let gx=sd(P.p.x+e,P.p.z)-sd(P.p.x-e,P.p.z),gz=sd(P.p.x,P.p.z+e)-sd(P.p.x,P.p.z-e);const l=Math.hypot(gx,gz)||1;gx/=l;gz/=l;P.p.x+=gx*(4.5-d)*.5;P.p.z+=gz*(4.5-d)*.5;const vn_=P.v.x*gx+P.v.z*gz;if(vn_<0){if(vn_<-9)throwOff('You hit the shore.',Math.random()<.5?-1:1);else if(vn_<-4){boom(cl(-vn_/20));toast('Shoreline. Keep off the rocks.')}P.v.x-=gx*vn_*1.25;P.v.z-=gz*vn_*1.25;P.v.x*=.7;P.v.z*=.7}}
 for(const ax of['x','z']){const lim_=8350;if(Math.abs(P.p[ax])>lim_){P.v[ax]-=Math.sign(P.p[ax])*dt*30;if(Math.abs(P.p[ax])>lim_+20)toast('Edge of the map. Turn back.')}}
 for(const o of props){const dx=P.p.x-o.x,dz=P.p.z-o.z,r=o.big?14:o.sail?3:1.6;if(o.big){const c_=Math.cos(o.r),s_=Math.sin(o.r),lx=dx*c_-dz*s_,lz=dx*s_+dz*c_;if(Math.abs(lx)<10.5&&Math.abs(lz)<56){const k=Math.sign(lx)*(10.5-Math.abs(lx));P.p.x+=c_*k;P.p.z-=s_*k;P.v.multiplyScalar(.9)}}else if(dx*dx+dz*dz<r*r){const l=Math.hypot(dx,dz)||1;P.p.x=o.x+dx/l*r;P.p.z=o.z+dz/l*r;const k=(P.v.x*dx+P.v.z*dz)/l;if(k<0){P.v.x-=dx/l*k*1.4;P.v.z-=dz/l*k*1.4;boom(.4)}}}
 {const kx=Math.floor(P.p.x/40),kz=Math.floor(P.p.z/40);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const L=obst.get((kx+i)+','+(kz+j));if(L)for(const o of L){const dx=P.p.x-o[0],dz=P.p.z-o[1],q=dx*dx+dz*dz;if(q<(CR.boat?4.8:3.6)&&P.p.y<1.2){const l=Math.sqrt(q)||1,R_=CR.boat?2.2:1.9;P.p.x=o[0]+dx/l*R_;P.p.z=o[1]+dz/l*R_;const k=(P.v.x*dx+P.v.z*dz)/l;if(k<0){P.v.x-=dx/l*k*1.3;P.v.z-=dz/l*k*1.3;if(k<-9)throwOff('You hit a dock.',1);else if(k<-3)boom(.4)}}}}}
 const lf=c.thr;P.rpm+=(((P.on?1500:0)+lf*mix(5200,CR.rpm(),md)+(jet?0:lf*350)-Math.min(0,Tn)*1.4)-P.rpm)*Math.min(1,dt*(lf>.1?5:3.2));P.fuel=Math.max(4,P.fuel-dt*(1.5+P.thr*88*md)/3600);
 P.dist+=P.V*dt;if(P.V<1)P.t0=0;if(P.t0!==null&&P.thr>.5){P.t0+=dt;if(P.V>(CR.boat?13.89:27.78)){P.last=P.t0;P.best=Math.min(P.best||99,P.t0);toast((CR.boat?'0 to 50':'0 to 100')+' km/h in '+P.t0.toFixed(1)+' s');P.t0=null}}
}
/* ---------- spray ---------- */
const SN=LOW?1200:3600,sp=new Float32Array(SN*3),sa=new Float32Array(SN*3),sv=[];let si=0;for(let i=0;i<SN;i++)sv.push({x:0,y:-99,z:0,vx:0,vy:0,vz:0,l:0,m:1,s:.1,a:0,g:1});
const sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(sp,3).setUsage(T.DynamicDrawUsage));sg.setAttribute('sa',new T.BufferAttribute(sa,3).setUsage(T.DynamicDrawUsage));
const spray=new T.Points(sg,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:shU({uPx:{value:800}}),vertexShader:GS+'attribute vec3 sa;uniform float uPx;varying float a,k;varying vec3 wp;void main(){a=sa.y;k=sa.z;wp=position;vec4 m=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(sa.x*uPx/max(.3,-m.z),260.);a*=smoothstep(.35,1.4,-m.z);}',
 fragmentShader:GS+`varying float a,k;varying vec3 wp;void main(){vec2 q=gl_PointCoord-.5;float r=length(q)*2.;if(r>1.)discard;float n=texture2D(uN,q*.045+vec2(k,k*7.3)).a*.75+texture2D(uN,q*.3+vec2(k*3.1,k)).a*.35;float d=k<.72?smoothstep(1.,.45,r):pow(1.-r,1.4)*smoothstep(.3,.75,n)*.75;vec3 v=normalize(wp-uCam);float fs=pow(max(dot(v,uSun),0.),5.);gl_FragColor=vec4(uAmb*1.0+uSunC*(.30+fs*.6-q.y*.12),d*a);${OUT}}`}));spray.frustumCulled=false;spray.renderOrder=5;scene.add(spray);
function em(x,y,z,vx,vy,vz,l,s,a,g=1){const o=sv[si++%SN];o.x=x;o.y=y;o.z=z;o.vx=vx;o.vy=vy;o.vz=vz;o.l=o.m=l;o.s=s;o.a=a;o.g=g;o.k=Math.random();if(o.k<.72){o.s=s*.055+.006;o.a=Math.min(1,a*1.3);o.l=o.m=l*1.15}else{o.s=s*2.1;o.a=a*.8;o.g=g*.45}}
const rn=(a=1)=>(Math.random()-.5)*2*a;let emA=0;
function emit(dt){const V=P.V,K=LOW?.4:.65;emA+=dt*60*K;const n=emA|0;emA-=n;if(!n)return;
 for(let k=0;k<n;k++){
  for(const s of[-1,1]){let bow=null;for(let i=0;i<5;i++){const p=pts[i*3+(s<0?0:2)];if(p.d>.0){bow=p;break}}if(bow&&V>3.5){const q=ss(3.5,22,V),c=(1+(s===Math.sign(P.st)?Math.abs(P.st)*1.6:-Math.abs(P.st)*.5))*q,m=Math.random()<c?6:2;for(let j=0;j<m*K+K;j++){const z=bow.l.z+Math.random()*1.3,o=.5+Math.random()*.9;a1.set(s*.5*CR.W,-.12,Math.min(z,1.4*CR.L)).applyQuaternion(P.q).add(P.p);em(a1.x,a1.y,a1.z,P.v.x*.62+rt.x*s*V*.15*o+rn(.5),.5+V*.066*o*Math.random()*(1+Math.abs(P.st)*.6),P.v.z*.62+rt.z*s*V*.15*o+rn(.5),.5+Math.random()*.5,.05+Math.random()*.17*(.5+q),.8)}}}
  if(P.jet&&P.thr>.12){const q=P.thr*ss(1,14,V+5);for(let j=0;j<8*K;j++){a1.set(rn(.07),-.12,1.75*CR.L).applyQuaternion(P.q).add(P.p);const b=(3+7*Math.random())*q;em(a1.x,Math.max(a1.y,waterH(a1.x,a1.z,time)),a1.z,P.v.x*.55-fw.x*b+rn(.7),(1.6+3.9*Math.random()*ss(6,24,V))*q,P.v.z*.55-fw.z*b+rn(.7),.55+Math.random()*.6,.06+Math.random()*.24,.8)}
   if(V>9&&Math.random()<.5){a1.set(rn(.5)*CR.W,.1,2.3*CR.L).applyQuaternion(P.q).add(P.p);em(a1.x,a1.y,a1.z,P.v.x*.4+rn(.6),1.2+Math.random(),P.v.z*.4+rn(.6),1.3,.9+Math.random()*.8,.13,.25)}}}
 if(P.slam>2.6&&!P.sl){P.sl=1;const m=Math.min(P.slam,8)*34*K;for(let j=0;j<m;j++){const s=Math.random()<.5?-1:1;a1.set(s*.5*CR.W,-.05,rn(1.3)*CR.L).applyQuaternion(P.q).add(P.p);const o=Math.random();em(a1.x,a1.y,a1.z,P.v.x*.6+rt.x*s*(2+o*5)+rn(1),1+Math.random()*P.slam*.7,P.v.z*.6+rt.z*s*(2+o*5)+rn(1),.6+Math.random()*.7,.14+Math.random()*.4,.65)}splash(cl(P.slam/7))}
 if(P.slam<1.4)P.sl=0}
function sprayStep(dt){const wx=U.uWind.value.x,wz=U.uWind.value.y;for(let i=0;i<SN;i++){const o=sv[i],j=i*3;if(o.l<=0){sa[j+1]=0;sp[j+1]=-99;continue}o.l-=dt;o.vy-=9.8*o.g*dt;const k=Math.min(1,dt*(1.3+.25/o.s));o.vx+=(wx*.6-o.vx)*k*.5;o.vz+=(wz*.6-o.vz)*k*.5;o.vy*=1-k*.2;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;const u=1-o.l/o.m;sp[j]=o.x;sp[j+1]=o.y;sp[j+2]=o.z;sa[j]=o.s*(1+u*1.5);sa[j+1]=o.a*Math.min(1,u*9)*(1-u);sa[j+2]=o.k}sg.attributes.position.needsUpdate=sg.attributes.sa.needsUpdate=true}
function wakeStep(){flow(P.p.x,P.p.z,cur);
 a1.set(0,0,1.3*CR.L).applyQuaternion(P.q).add(P.p);const l=trail[trail.length-1];const k=P.wet>.02?ss(.8,8,P.V)*(.65+.35*P.thr):0;if(!l||Math.hypot(a1.x-l.x,a1.z-l.z)>Math.max(.5,P.V*.028)){trail.push({x:a1.x,z:a1.z,t:time,k,rx:rt.x/Math.hypot(rt.x,rt.z),rz:rt.z/Math.hypot(rt.x,rt.z),d:P.dist,cx:cur.x,cz:cur.y});if(trail.length>WMAX-1)trail.shift()}
 const n=trail.length;if(n<2){wg.setDrawRange(0,0)}else{for(let i=0;i<=n;i++){const o=i<n?trail[i]:{x:a1.x,z:a1.z,t:time,k,rx:trail[n-1].rx,rz:trail[n-1].rz,d:P.dist,cx:0,cz:0},age=time-o.t,w=(CR.boat?1.2:.75)+Math.min(26,(P.dist-o.d)*.30+age*.35);for(let s=0;s<2;s++){const j=i*2+s,g=s?1:-1;wp[j*3]=o.x+o.cx*age+o.rx*w*g;wp[j*3+1]=0;wp[j*3+2]=o.z+o.cz*age+o.rz*w*g;wq.set([g,w,age,o.k],j*4)}}wg.setDrawRange(0,n*6);wg.attributes.position.needsUpdate=wg.attributes.q.needsUpdate=true}
 const px=WS/WK,cx=Math.round((P.p.x-fw.x*40)/px)*px,cz=Math.round((P.p.z-fw.z*40)/px)*px;wakeC.position.set(cx,5,cz);wakeC.lookAt(cx,0,cz);wU.uWc.value.set(cx,cz);const tm=R.toneMapping;R.toneMapping=T.NoToneMapping;R.setRenderTarget(wakeRT);R.setClearColor(0,0);R.clear();R.render(wakeS,wakeC);R.setRenderTarget(null);R.toneMapping=tm}
/* ---------- instrument screen: laid out like the 10.25 inch display ---------- */
const F1='"Saira",system-ui,sans-serif',CP=['N','NE','E','SE','S','SW','W','NW'],cp=d=>CP[Math.round((d%360+360)%360/45)%8];let gN=0,goal=0,gHead=0,GL=TOUCH?1:0,hours=350;
const D2=PI/180,GW=753,GHH=282;
function gauge(){const g=gx,K=1024/GW;hours+=.08/3600;g.setTransform(1,0,0,1,0,0);g.fillStyle='#070808';g.fillRect(0,0,1024,384);g.setTransform(K,0,0,K,0,0);g.textBaseline='alphabetic';g.lineCap='butt';
 const kmh=P.V*3.6,W='#fff',GR='#9b9d9f',OR='#ff7f1f',tx=(s,x,y,z,c=W,al='left',w=600,mw)=>{g.font=w+' '+z+'px '+F1;g.fillStyle=c;g.textAlign=al;mw?g.fillText(s,x,y,mw):g.fillText(s,x,y)};
 const go=site.goals[goal],gd=go.p?Math.hypot(go.p[0]-P.p.x,go.p[1]-P.p.z):0,gb=go.p?Math.atan2(go.p[0]-P.p.x,-(go.p[1]-P.p.z)):0,gear=!P.on?'N':P.brk>.1&&P.V<1.6?'R':P.thr>.03||P.V>1?'F':'N';
 const disc=(x,y,r)=>{const q=g.createRadialGradient(x,y,r*.2,x,y,r);q.addColorStop(0,'#050505');q.addColorStop(.78,'#17191a');q.addColorStop(.9,'#262829');q.addColorStop(.93,'#0b0c0c');q.addColorStop(1,'#1c1e1f');g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
 const arc=(x,y,r0,r1,a,b,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r1,a,b,a>b);g.arc(x,y,r0,b,a,a<=b);g.closePath();g.fill()};
 const tick=(x,y,a,r0,r1,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x+Math.cos(a)*r0,y+Math.sin(a)*r0);g.lineTo(x+Math.cos(a)*r1,y+Math.sin(a)*r1);g.stroke()};
 // speed runs clockwise from lower right, closing up past 120; revs run the other way
 const sa=v=>(60+(v<=120?v*1.5:180+(v-120)*.75))*D2,ra=n=>(90-(n-1)*180/7)*D2,rev=P.rpm/1000;
 const tach=(x,y,num)=>{disc(x,y,100);arc(x,y,52,92,ra(0),ra(cl(rev,.02,9.2)),'#ff7f1f55');arc(x,y,86,92,ra(0),ra(cl(rev,.02,9.2)),OR);if(!CR.boat)arc(x,y,88,92,ra(8.3),ra(9.2),'#e2281f');for(let n=0;n<=9;n++){const a=ra(n);tick(x,y,a,82,91,'#cfd1d2',1.6);tx(n,x+Math.cos(a)*71,y+Math.sin(a)*71+4.5,13,'#e4e5e6','center',500)}tx('X1000',x,y+106,9,'#8a8c8e','center',500)};
 const vts=(x,y,w,h)=>{if(CR.boat)return;const n=9,k=Math.round((1-(P.vts+1)/2)*(n-1));for(let i=0;i<n;i++){g.fillStyle=i===k?'#fff':'#55585a';g.fillRect(x,y+i*h/n,w,h/n-3.5)}
  g.strokeStyle='#e8e9ea';g.lineWidth=1.8;g.lineJoin='round';const X=x+w-30,Y=y-9;g.beginPath();g.moveTo(X-8,Y);g.lineTo(X+14,Y);g.lineTo(X+18,Y-5);g.lineTo(X+7,Y-7);g.lineTo(X+3,Y-3);g.lineTo(X-8,Y-3);g.closePath();g.stroke();g.beginPath();g.moveTo(X+23,Y-4);g.lineTo(X+26,Y-8);g.lineTo(X+29,Y-4);g.moveTo(X+23,Y-1);g.lineTo(X+26,Y+3);g.lineTo(X+29,Y-1);g.stroke()};
 const fuel=(x,y)=>{const v=P.fuel/70,n=10;g.strokeStyle=W;g.fillStyle=W;g.lineWidth=2;g.fillRect(x,y-16,10,17);g.fillStyle='#070808';g.fillRect(x+2,y-14,6,5);g.beginPath();g.moveTo(x+10,y-13);g.lineTo(x+15,y-9);g.lineTo(x+15,y-2);g.lineTo(x+11,y-2);g.lineTo(x+11,y-6);g.stroke();
  g.fillStyle='#e2281f';g.fillRect(x+25,y-19,1.6,22);g.fillStyle=W;g.fillRect(x+99,y-19,1.6,22);for(let i=0;i<n;i++){g.fillStyle=i/n<v-.03?(v<.15?'#ff4a38':W):'#3b3d3f';g.fillRect(x+28.5+i*7,y-17,5.6,17)}};
 const MN=!P.on?'NO KEY':CR.boat?'':['ECO','TOURING','SPORT'][P.mode];
 if(GL===1||GL===3){ // split screen: gauge on the left third, chart on the right
  const x=152,y=128;vts(206,42,40,178);tach(x,y);tx(MN,14,44,14,GR,'left',700);const q=g.createRadialGradient(x-30,y,10,x-30,y,80);q.addColorStop(0,'#070808f0');q.addColorStop(1,'#07080800');g.fillStyle=q;g.fillRect(0,40,212,160);
  tx(Math.round(kmh),x+22,y+17,62,W,'right',700);tx('km/h',x-14,y+37,14,'#c9cbcd','center',500);tx(gear,12,196,44,W,'left',700);fuel(12,238);GL===3?muPanel(g,256,8,488,236,tx):chart(256,8,488,236);
 }else{
  disc(122,126,100);for(let v=0;v<=200;v+=20){const a=sa(v);tick(122,126,a,82,91,'#cfd1d2',1.5);tx(v,122+Math.cos(a)*70,126+Math.sin(a)*70+4,v>120&&v<200?8.5:11,'#dcdddf','center',500)}
  arc(122,126,86,92,sa(0),sa(cl(kmh,2,200)),OR);arc(122,126,54,92,sa(0),sa(cl(kmh,0,200)),'#ff7f1f3a');
  tx(Math.round(kmh),122,150,68,W,'center',700);tx('km/h',122,176,14,'#c9cbcd','center',500);tx(Math.round(hours),84,232,19,W,'right',500);tx('h',89,232,13,'#c9cbcd');
  vts(698,36,51,184);tach(631,126);const q=g.createLinearGradient(470,0,600,0);q.addColorStop(0,'#070808');q.addColorStop(1,'#07080800');g.fillStyle=q;g.fillRect(470,20,130,170);
  tx(Math.round(P.rpm/50)*50,652,147,60,W,'right',700);tx('rpm',631,168,13,'#c9cbcd','center',500);
  tx(MN,207,197,15,GR,'left',700);fuel(204,231);
  tx(gear,378,232,54,W,'center',700);{g.strokeStyle=W;g.lineWidth=1.8;g.strokeRect(451,217,21,12);g.fillStyle=W;g.fillRect(454,213,4,3);g.fillRect(465,213,4,3);tx('-',454,227,11);tx('+',463.5,227,11);tx((P.on?13.6+Math.min(.6,rev*.08):12.4).toFixed(1),479,231,18,W,'left',500);tx('V',513,223,10)}
  const X=376,Y=120;if(GL===0){tx('COMPASS',X,50,12,'#d6d7d8','center',600);const q2=g.createRadialGradient(X,Y,8,X,Y,60);q2.addColorStop(0,'#26282a');q2.addColorStop(.86,'#0c0d0e');q2.addColorStop(1,'#303335');g.fillStyle=q2;g.beginPath();g.arc(X,Y,60,0,7);g.fill();for(let i=0;i<8;i++)tick(X,Y,i*PI/4,i%2?49:49,i%2?51:55,'#e4e5e6',1.6);
   ['N','E','S','W'].forEach((c,i)=>{const a=i*PI/2-gHead;g.save();g.translate(X,Y);g.rotate(a);g.fillStyle=i?'#e6e7e8':'#ff2d2d';g.font='700 19px '+F1;g.textAlign='center';g.fillText(c,0,-29);if(!i){g.beginPath();g.moveTo(0,-56);g.lineTo(-6,-47);g.lineTo(6,-47);g.fill()}g.restore()});
   if(go.p){g.save();g.translate(X,Y);g.rotate(gb-gHead);g.fillStyle=OR;g.beginPath();g.moveTo(0,-60);g.lineTo(-5,-68);g.lineTo(5,-68);g.fill();g.restore()}
   const q3=g.createLinearGradient(X-10,0,X+10,0);q3.addColorStop(0,'#fff');q3.addColorStop(1,'#a7a9ab');g.fillStyle=q3;g.beginPath();g.moveTo(X,Y-17);g.lineTo(X+11,Y+15);g.lineTo(X,Y+8);g.lineTo(X-11,Y+15);g.fill()
  }else{const dep=Math.max(0,-gH(P.p.x,P.p.z));tx('WATER DEPTH',X,58,12,'#d6d7d8','center',600);tx(dep>60?'60+':dep.toFixed(1),X,132,52,W,'center',700);tx('m',X,154,15,'#c9cbcd','center',500)}
 }
 // status bar
 g.fillStyle='#151617';g.fillRect(0,245,GW,37);const t=torTime(clock),H=t.h|0,mi=String(Math.floor((t.h-H)*60)).padStart(2,'0');g.strokeStyle='#e8e9ea';g.lineWidth=1.8;
 g.beginPath();g.moveTo(292,259);g.lineTo(303,259);g.moveTo(297,268);g.lineTo(311,268);g.stroke();g.beginPath();g.arc(307,259,3,0,7);g.stroke();g.beginPath();g.arc(294,268,3,0,7);g.stroke();for(let i=0;i<4;i++){g.fillStyle=W;g.fillRect(332+i*5,270-4-i*4,3.4,4+i*4)}
 tx((H%12||12)+':'+mi,391,270,18,W,'center',500);
 g.fillStyle=W;g.beginPath();g.moveTo(439,260);g.lineTo(443,260);g.lineTo(449,255);g.lineTo(449,273);g.lineTo(443,268);g.lineTo(439,268);g.fill();if(!muted){g.beginPath();g.arc(449,264,6,-.8,.8);g.stroke();g.beginPath();g.arc(449,264,10,-.8,.8);g.stroke()}
 for(let i=0;i<3;i++){g.beginPath();for(let u=0;u<=14;u++)g.lineTo(486+u,258+i*5.5+Math.sin(u*.9)*1.3);g.stroke()}{const m=t.m+t.d/31,wt=Math.max(1,Math.round(12.5-10.5*Math.cos((m-1.6)/12*2*PI)));tx(wt,507,270,17,W,'left',500);tx('°C',507+g.measureText(wt).width+1,264,9)}
 g.fillStyle=W;for(let i=0;i<4;i++)g.fillRect(727+(i&1)*9,256+(i>>1)*9,7.4,7.4);
 g.setTransform(1,0,0,1,0,0);if(camI===1||!riding||(gN=(gN+1)%4)===0)gTex.needsUpdate=true;
 function chart(x0,y0,w,h){g.save();g.beginPath();g.rect(x0,y0,w,h);g.clip();g.fillStyle='#1fa1f0';g.fillRect(x0,y0,w,h);const cx=x0+w*.56,cy=y0+h*.64,z=(site.narrow?.17:.105)*(kmh>60?.7:1);
  g.save();g.translate(cx,cy);g.rotate(-gHead);g.imageSmoothingEnabled=true;g.drawImage(miniC,-(P.p.x+S/2)*z,-(P.p.z+S/2)*z,S*z,S*z);
  g.strokeStyle='#0b3a5e90';g.lineWidth=1.6;g.beginPath();trail.forEach((o,i)=>{const x=(o.x-P.p.x)*z,y=(o.z-P.p.z)*z;i?g.lineTo(x,y):g.moveTo(x,y)});g.stroke();
  if(go.p){const X=(go.p[0]-P.p.x)*z,Y=(go.p[1]-P.p.z)*z,l=Math.hypot(X,Y),m=Math.min(1,400/l);g.setLineDash([7,5]);g.strokeStyle='#d4145a';g.lineWidth=2.4;g.beginPath();g.moveTo(0,0);g.lineTo(X*m,Y*m);g.stroke();g.setLineDash([]);if(m===1){g.fillStyle='#d4145a';g.beginPath();g.arc(X,Y,7,0,7);g.fill()}}
  g.restore();const cs=Math.cos(gHead),sn=Math.sin(gHead),st=36/z,at=(X,Z)=>{const a=(X-P.p.x)*z,b=(Z-P.p.z)*z;return[cx+a*cs+b*sn,cy-a*sn+b*cs]};
  for(let i=-9;i<=9;i++)for(let j=-7;j<=7;j++){const X=(Math.round(P.p.x/st)+i)*st,Z=(Math.round(P.p.z/st)+j+(i&1)*.5)*st;if(sd(X,Z)<25)continue;const d=-gH(X,Z),[a,b]=at(X,Z);if(a>x0+62&&a<x0+w&&b>y0&&b<y0+h&&Math.hypot(a-cx,b-cy)>18)tx(d<10?d.toFixed(1):Math.round(d),a,b,8.5,'#12344c','center',500)}
  for(const p of NET.peers.values())if(p.on){const[a,b]=at(p.x,p.z);g.fillStyle='#fff';g.beginPath();g.arc(a,b,6,0,7);g.fill();g.fillStyle=p.hex;g.beginPath();g.arc(a,b,4.5,0,7);g.fill();tx(p.name,a,b-9,11,'#12344c','center',700)}
  for(const o of props)if(o.sail||o.big){const[a,b]=at(o.x,o.z);g.fillStyle='#fff';g.beginPath();g.arc(a,b,3,0,7);g.fill()}
  g.shadowColor='#0007';g.shadowBlur=6;g.fillStyle='#fff';g.beginPath();g.arc(cx,cy,14,0,7);g.fill();g.shadowBlur=0;g.fillStyle='#3a9ce8';g.beginPath();g.moveTo(cx,cy-9);g.lineTo(cx+7,cy+7);g.lineTo(cx,cy+3);g.lineTo(cx-7,cy+7);g.fill();
  g.fillStyle='#1b1d1e';g.fillRect(x0,y0,56,h);g.fillStyle='#4a4d4f';g.fillRect(x0,y0,56,h/3-1);g.fillStyle='#070808';g.fillRect(x0,y0+h/3-1,56,1.5);g.fillRect(x0,y0+h*2/3-1,56,1.5);g.strokeStyle='#fff';g.lineWidth=1.7;
  {const X=x0+28,Y=y0+h/6;g.strokeRect(X-9,Y-7,18,14);g.beginPath();g.moveTo(X-3,Y-7);g.lineTo(X-3,Y+7);g.moveTo(X+3,Y-7);g.lineTo(X+3,Y+7);g.stroke();const Y2=y0+h/2;g.beginPath();g.arc(X+4,Y2-5,4,0,7);g.moveTo(X+4,Y2);g.lineTo(X+4,Y2+7);g.lineTo(X-7,Y2+7);g.stroke();const Y3=y0+h*5/6;g.beginPath();g.arc(X-2,Y3-2,6,0,7);g.moveTo(X+2.5,Y3+2.5);g.lineTo(X+8,Y3+8);g.stroke()}
  g.fillStyle='#1b1d1ee0';g.fillRect(x0+62,y0+h-25,w-68,20);tx(go[0].split(',')[0],x0+70,y0+h-10,12.5,W,'left',500,w-150);tx(gd>950?(gd/1000).toFixed(1)+' km':Math.round(gd)+' m',x0+w-12,y0+h-10,12.5,OR,'right',700);g.restore()}
}
/* ---------- sound ---------- */
let AC=null,snd={},muted=false,snd_bus=null;
function audio(){if(AC)return;try{AC=new(window.AudioContext||webkitAudioContext)();const m=AC.createGain();m.gain.value=.5;const cm=AC.createDynamicsCompressor();const uw=AC.createBiquadFilter();uw.type='lowpass';uw.frequency.value=20000;uw.Q.value=.6;m.connect(uw).connect(cm).connect(AC.destination);snd_bus=uw;
 const nb=AC.createBuffer(1,AC.sampleRate*3,AC.sampleRate),d=nb.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;b=b*.93+w*.07;d[i]=w*.4+b*2}
 const noise=(ty,f,q)=>{const s=AC.createBufferSource();s.buffer=nb;s.loop=true;const l=AC.createBiquadFilter();l.type=ty;l.frequency.value=f;l.Q.value=q;const g=AC.createGain();g.gain.value=0;s.connect(l).connect(g).connect(m);s.start(0,Math.random()*2);return{g:g.gain,f:l.frequency}};
 const lp=AC.createBiquadFilter();lp.type='lowpass';lp.Q.value=1.2;const eg=AC.createGain();eg.gain.value=0;const ws=AC.createWaveShaper(),c=new Float32Array(257);for(let i=0;i<257;i++)c[i]=Math.tanh((i/128-1)*2.4);ws.curve=c;lp.connect(ws).connect(eg).connect(m);
 const os=[[.333,.35,'sawtooth'],[.5,.4,'sawtooth'],[1,.6,'sawtooth'],[1.5,.22,'square'],[2.01,.2,'sawtooth']].map(([k,g,t])=>{const o=AC.createOscillator();o.type=t;const a=AC.createGain();a.gain.value=g;o.connect(a).connect(lp);o.start();return{o,k}});
 const wh=AC.createOscillator(),wg_=AC.createGain();wh.type='sine';wg_.gain.value=0;wh.connect(wg_).connect(m);wh.start();
 snd={uw:uw.frequency,ru:noise('lowpass',190,1),nb,ra:noise('highpass',1800,.3),m:m.gain,lp:lp.frequency,eg:eg.gain,os,wh:wh.frequency,wg:wg_.gain,wa:noise('bandpass',900,.5),wi:noise('bandpass',420,.7),ex:noise('bandpass',160,1),sp:noise('highpass',700,.4)}}catch(e){AC=null}}
function sound(){if(!AC||!snd.m)return;const t=AC.currentTime,s=(p,v,k=.05)=>p.setTargetAtTime(v,t,k),f=P.rpm/60*1.5,on=riding&&!paused;s(snd.m,muted||!on?0:.55,.08);for(const o of snd.os)s(o.o.frequency,f*o.k*(1+Math.random()*.006),.03);s(snd.lp,260+P.rpm*.16+P.thr*900);s(snd.eg,P.on?.10+P.thr*.17+(P.jet?0:.05):0);s(snd.uw,under?420:20000,under?.03:.09);s(snd.ru.g,under?1.5:0,under?.05:.12);s(snd.ra.g,wind.rain*.22);s(snd.wh,P.rpm*.42);s(snd.wg,P.thr*ss(3500,8000,P.rpm)*.022);s(snd.ex.g,P.on?.12+P.thr*.35:0);s(snd.wa.g,P.wet>0?ss(1,28,P.V)*.42:.03);s(snd.wa.f,500+P.V*45);s(snd.wi.g,cl(P.V/34)**2*.5+.03+wind.u*.004);s(snd.wi.f,260+P.V*16)}
function beep(){if(!AC||muted)return;const t=AC.currentTime+.05;for(const d of[0,.17]){const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=2350;g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(.12,t+d+.01);g.gain.setValueAtTime(.12,t+d+.09);g.gain.linearRampToValueAtTime(0,t+d+.1);o.connect(g).connect(snd_bus);o.start(t+d);o.stop(t+d+.12)}}
function thud(k){if(!AC||muted)return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(38,t+.16);g.gain.setValueAtTime(.55*k+.1,t);g.gain.exponentialRampToValueAtTime(.001,t+.26);o.connect(g).connect(snd_bus);o.start(t);o.stop(t+.3);splash(k*.5)}
function thunder(d){if(!AC||muted)return;const t=AC.currentTime+d/343,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),k=cl(1.25-d/5200,.25,1);s.buffer=snd.nb;s.loop=true;f.type='lowpass';f.frequency.setValueAtTime(mix(900,150,cl(d/4000)),t);f.frequency.exponentialRampToValueAtTime(70,t+4);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(k*1.5,t+.05);for(let i=1;i<9;i++)g.gain.linearRampToValueAtTime(k*(1.4-i*.15)*(.4+Math.random()*.7),t+i*.45);g.gain.linearRampToValueAtTime(0,t+5);s.connect(f).connect(g).connect(snd_bus);s.start(t,Math.random()*2);s.stop(t+5.1)}
function glug(){if(!AC||muted||!under)return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain(),f=180+Math.random()*340;o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*2.1,t+.09);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+.11);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+.12)}
function splash(k){if(!AC||muted)return;const g=snd.sp.g,t=AC.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(k*.75,t);g.setTargetAtTime(0,t+.05,.16)}
function boom(k){splash(k)}
