/* ---------- curling waves: a big crest near you may pitch over, and it can hold you under ---------- */
const BKN=LOW?26:44,BKP=20,bkG=new T.BufferGeometry(),bkP=new Float32Array(BKN*BKP*3),bkA=new Float32Array(BKN*BKP*3);
bkG.setAttribute('position',new T.BufferAttribute(bkP,3).setUsage(T.DynamicDrawUsage));bkG.setAttribute('q',new T.BufferAttribute(bkA,3).setUsage(T.DynamicDrawUsage));bkG.setAttribute('normal',new T.BufferAttribute(new Float32Array(BKN*BKP*3),3).setUsage(T.DynamicDrawUsage));
{const ix=[];for(let i=0;i<BKN-1;i++)for(let j=0;j<BKP-1;j++){const a=i*BKP+j,b=a+BKP;ix.push(a,b,a+1,b,b+1,a+1)}bkG.setIndex(ix)}
const bkM=new T.Mesh(bkG,new T.ShaderMaterial({uniforms:shU(),side:T.DoubleSide,transparent:true,vertexShader:GS+'attribute vec3 q;varying vec3 wp,n_,q_;void main(){wp=position;n_=normal;q_=q;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
fragmentShader:GS+`varying vec3 wp,n_,q_;void main(){vec3 V=normalize(uCam-wp),n=normalize(n_);if(dot(n,V)<0.)n=-n;vec2 f=vec2(q_.x*.35,q_.y*2.2-uT*.35);float a=texture2D(uN,f*.5).a*.6+texture2D(uN,f*1.7+.3).a*.4;
 n=normalize(n+(vec3(texture2D(uN,f*.9).rg-.5,0.)).xzy*.5);float fr=.02+.98*pow(1.-max(dot(n,V),0.),5.);vec3 l=uAmb*.8+uSunC*.30*max(uSun.y,.08);
 vec3 body=mix(vec3(.010,.075,.085),vec3(.028,.205,.195),smoothstep(.25,.95,q_.y))*l*2.1+uSunC*vec3(.02,.12,.10)*pow(max(dot(-V,uSun),0.),3.)*.8;vec3 c=mix(body,skyR(reflect(-V,n)),fr*.85);
 float fo=smoothstep(.66,1.0,q_.y+a*.55-.18)+smoothstep(.62,.80,a)*.35+q_.z*1.2*smoothstep(.25,.6,a+q_.z*.3);c=mix(c,(uAmb*1.0+uSunC*.34*max(uSun.y,.1))*1.02,clamp(fo,0.,1.)*.93);
 gl_FragColor=vec4(fog(c,wp),clamp(1.-q_.z*.85,0.,1.));${OUT}}`}));bkM.frustumCulled=false;bkM.visible=false;bkM.renderOrder=3;scene.add(bkM);
let bkT=7,HOLD=null;
const bkPeak=()=>{let m=0;for(let i=1;i<NW;i++)if(waves.a[i*4+2]>waves.a[m*4+2])m=i;const j=m*4,k=Math.hypot(waves.a[j],waves.a[j+1]);return{dx:waves.a[j]/k,dz:waves.a[j+1]/k,c:waves.a[j+3]/k,L:2*PI/k}};
// find a real crest coming at you and take it over
function bkStart(){const p=P.p,w=bkPeak(),top=waves.top*Math.sqrt(samp(world.wf,p.x,p.z)),s=cl(top*.24,1.3,20);let best=0;const h=r=>waterH0(p.x-w.dx*r,p.z-w.dz*r,time),st=w.L/36;let a=h(s*3),b=h(s*3+st);
 for(let r=s*3+st*2;r<w.L*1.15+s*3;r+=st){const c=h(r);if(b>a&&b>=c&&b>top*.2){best=r-st;break}a=b;b=c}if(!best)return false;if(sd(p.x-w.dx*best,p.z-w.dz*best)<60)return false;
 Object.assign(BK,{on:1,x:p.x,z:p.z,dx:w.dx,dz:w.dz,c:w.c,L:w.L,s,W:s*(LOW?13:16),u0:-best,u1:0,u2:0,G:0,g:0,t:0,e:0,hit:0,pl:0});const an=Math.atan2(-w.dx,w.dz)-gHead,d=Math.atan2(Math.sin(an),Math.cos(an));toast('A big one is curling '+(Math.abs(d)<.6?'ahead':Math.abs(d)>2.5?'behind you':d<0?'on your left':'on your right')+'. Get out of the way!');return true}
function bkCrest(w,u){const st=BK.L/90,h=v=>waterH0(BK.x+BK.dx*v-BK.dz*w,BK.z+BK.dz*v+BK.dx*w,time);let b=h(u);for(let i=0;i<5;i++){const f=h(u+st),k=h(u-st);if(f>b&&f>=k){u+=st;b=f}else if(k>b){u-=st;b=k}else{const q=f-2*b+k;return u+(q?cl(.5*(k-f)/q,-1,1)*st:0)}}return u}
function breaker(dt){if(!world?.data)return;if(!BK.on){bkM.visible=false;U.uBs.value.set(0,1);if(!riding||HOLD||M!=='ride'||paused)return;if((bkT-=dt)<0){const top=waves.top*Math.sqrt(samp(world.wf,P.p.x,P.p.z));bkT=top>4.5&&Math.random()<.7&&bkStart()?9+Math.random()*14:3+Math.random()*4}if(!BK.on)return}
 const B=BK,s=B.s;B.t+=dt;B.u0+=B.c*dt;const w3=B.W*.36,k=Math.min(1,dt*3),c0=bkCrest(0,B.u0),c1=bkCrest(-w3,B.u0),c2=bkCrest(w3,B.u0),lim=B.L*.12;B.u0+=(c0-B.u0)*k;B.u1+=(cl((c2-c1)/(2*w3),-.5,.5)-B.u1)*k;B.u2+=(cl((cl(c1-c0,-lim,lim)+cl(c2-c0,-lim,lim))/(2*w3*w3),-.5/w3,.5/w3)-B.u2)*k;
 B.G+=(1-B.G)*Math.min(1,dt*1.1);if(B.e)B.G*=Math.exp(-dt*1.6);const px=P.p.x-B.x,pz=P.p.z-B.z,pu=px*B.dx+pz*B.dz,pw=-px*B.dz+pz*B.dx,du=pu-(B.u0+B.u1*pw+B.u2*pw*pw);
 // it starts to pitch when you are close in front, or by itself after a while
 if(B.t>1.5&&(B.pl||du<s*3.6+B.c*.35||B.t>45)){B.pl=1;B.g+=dt/(.85+s*.055)}if(B.g>1.25)B.e+=dt/1.7;if(B.e>1||B.t>60||(du<-B.L*.5&&B.t>4&&!B.pl)){B.on=0;bkM.visible=false;U.uBs.value.set(0,1);return}
 U.uBk.value.set(B.x,B.z,B.dx,B.dz);U.uBc.value.set(B.u0,B.u1,B.u2,B.W);U.uBs.value.set(s*B.G,s);
 // the lip: an arc thrown forward from the crest
 bkM.visible=B.g>.02;const near=Math.hypot(cam.position.x-(B.x+B.dx*B.u0),cam.position.z-(B.z+B.dz*B.u0))<900;
 for(let i=0;i<BKN;i++){const r=i/(BKN-1)*2-1,w=r*B.W*.5,tp=Math.pow(Math.max(0,1-r*r),.6),u=B.u0+B.u1*w+B.u2*w*w,g=cl(B.g*1.25-.32*Math.abs(r+.25)),R_=s*(.30+.70*tp)*ss(0,.25,g)*(1-.55*cl(B.e)),ox_=B.x-B.dz*w,oz=B.z+B.dx*w,yc=waterH(ox_+B.dx*u,oz+B.dz*u,time),cu=u+R_*.18,cy=yc-R_*.70,end=112-g*205;
  for(let j=0;j<BKP;j++){const v=j/(BKP-1),out=v<.5,q=out?v*2:2-v*2,an=(118+(end-118)*q)*PI/180,th=out?0:R_*.24*(1-q)*(1-q)+R_*.03,rx=(R_*1.12-th)*(1+.22*g*q),ry=R_*.78-th,X=cu+Math.cos(an)*rx,o=(i*BKP+j)*3;let y=cy+Math.sin(an)*ry;if(j===0||j===BKP-1)y-=R_*.12;
   bkP[o]=ox_+B.dx*X;bkP[o+1]=y;bkP[o+2]=oz+B.dz*X;bkA[o]=w/Math.max(2,s*.5);bkA[o+1]=q;bkA[o+2]=cl(B.e*1.1+(1-ss(0,.12,tp)))}
  const o=(i*BKP+(BKP>>1))*3;if(near&&tp>.2){const lx=bkP[o],ly=bkP[o+1],lz=bkP[o+2];if(g>.35&&Math.random()<.5)em(lx,ly,lz,B.dx*B.c*.9+rn(s*.12),1+rn(s*.15),B.dz*B.c*.9+rn(s*.12),.8+Math.random(),.08+s*.03*Math.random(),.8);
   if(g>.72&&Math.random()<(B.e?.35:.9)){const f=s*(.25+Math.random()*.5);em(lx+rn(s*.3),ly+s*.05,lz+rn(s*.3),B.dx*B.c*.8+rn(f*.7),1.5+f*Math.random()*1.1,B.dz*B.c*.8+rn(f*.7),1+Math.random()*1.1,.18+s*.055*Math.random(),.75,.9)}}}
 bkG.attributes.position.needsUpdate=bkG.attributes.q.needsUpdate=true;bkG.computeVertexNormals();if(B.g>.8&&!B.sn){B.sn=1;const d=Math.hypot(du,Math.max(0,Math.abs(pw)-B.W*.4));if(riding)boom(cl(1.3-d/(s*22),0,1))}if(!B.pl)B.sn=0;
 if(!B.hit&&B.g>.5&&B.g<1.35&&Math.abs(pw)<B.W*.40&&du>s*.1&&du<s*1.75&&P.p.y<waterH(P.p.x,P.p.z,time)+s*.7&&!HOLD&&riding){B.hit=1;if(M==='ride')takeUnder(s,B);else if(M==='swim'||M==='fall'){SW.sub=0;SW.D=cl(1.2+s*.16,1.4,4);SW.sT=2+s*.08;SW.in=1;SW.v.set(B.dx*B.c*.4,-2,B.dz*B.c*.4);SW.w.set(rn(5),rn(3),rn(5));if(M==='swim')setMode('fall');splash(1)}}}
function takeUnder(s,B){const dp=sd(P.p.x,P.p.z)>0?-bedH(P.p.x,P.p.z)-1:0;HOLD={t:0,T:cl(1.9+s*.13,2,4.6),D:Math.max(.5,Math.min(cl(1.4+s*.27,1.6,6.5),dp)),x:B.dx*B.c*.32,z:B.dz*B.c*.32,wx:-3.5-Math.random()*2,wz:rn(3),off:Math.random()<cl(.15+s*.03,0,.6)&&!CR.boat};P.v.multiplyScalar(.35);P.safe=1;splash(1);boom(1);shake=.12;toast('The wave took you under. Hold on!')}
// called inside the physics step: washing machine first, then the ski floats back up
function holdStep(dt){const H=HOLD;H.t+=dt;const k=H.t/H.T,wh=waterH(P.p.x,P.p.z,time),e=ss(0,.22,k)*ss(1.02,.6,k),y=wh-.2-H.D*e;P.v.y+=((y-P.p.y)*26-P.v.y*7.5+0)*dt+G*dt*.0;P.v.x+=(H.x*(1-k)-P.v.x)*Math.min(1,dt*2);P.v.z+=(H.z*(1-k)-P.v.z)*Math.min(1,dt*2);
 const tw=ss(0,.08,k)*ss(.62,.35,k);P.w.x+=(H.wx*tw-P.w.x)*Math.min(1,dt*3.5);P.w.z+=(H.wz*tw-P.w.z)*Math.min(1,dt*3.5);P.w.y*=1-dt*2;
 if(k>.45){a1.set(0,1,0).applyQuaternion(qi.copy(P.q).invert());const f=ss(.45,.8,k)*22;P.w.x+=a1.z*f*dt*1.0;P.w.z+=-a1.x*f*dt*1.0;if(a1.y<0&&Math.abs(a1.x)+Math.abs(a1.z)<.3)P.w.z+=dt*20;P.w.multiplyScalar(1-dt*2.2)}
 P.p.addScaledVector(P.v,dt);const wl=P.w.length();if(wl>1e-6)P.q.multiply(qi.setFromAxisAngle(a1.copy(P.w).divideScalar(wl),wl*dt)).normalize();fw.set(0,0,-1).applyQuaternion(P.q);rt.set(1,0,0).applyQuaternion(P.q);up.set(0,1,0).applyQuaternion(P.q);P.V=Math.hypot(P.v.x,P.v.z);P.wet=1;P.jet=true;P.air=0;P.slam=0;P.rpm+=(1400-P.rpm)*Math.min(1,dt*3);for(const p of pts)p.o=null;grip=1;RS.sy=null;RS.gap=0;RS.sw=[];
 if(H.off&&k>.5){HOLD=null;P.safe=0;throwOff('The wave ripped you off the ski.',Math.random()<.5?-1:1);SW.v.set(H.x,-1,H.z);SW.in=1;SW.sub=0;SW.D=Math.min(H.D,2.6);SW.sT=2.2;return}
 if(k>=1){HOLD=null;P.safe=0;P.v.y=Math.max(P.v.y,1);toast('You made it back up!')}}
