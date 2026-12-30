/* ---------- renderer & shared shader code ---------- */
const canvas=$('gl');const R=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.82;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
let DPR=Math.min(devicePixelRatio||1,1.25);R.setPixelRatio(DPR);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(62,1,.12,40000);scene.add(cam);
const U={uT:{value:0},uSun:{value:new V3(0,1,0)},uSunC:{value:new T.Color()},uCov:{value:.4},uWind:{value:new T.Vector2()},uW:{value:null},uN:{value:null},uCam:{value:new V3},uZen:{value:new T.Color()},uHor:{value:new T.Color()},uAmb:{value:new T.Color()},uVis:{value:15000},uSat:{value:null},uHasSat:{value:0},uSite:{value:0},uNight:{value:0},uStorm:{value:0},uRain:{value:0},uFlash:{value:0},uBolt:{value:new V3(0,.2,-1)},uSnow:{value:0},uFall:{value:0},uLamp:{value:new T.Vector4()},uLd:{value:new T.Vector2()},uUnder:{value:0},uSink:{value:0},uBk:{value:new T.Vector4(0,0,1,0)},uBc:{value:new T.Vector4(0,0,0,1)},uBs:{value:new T.Vector2(0,1)}};scene.fog=new T.FogExp2(0x0a3a40,0);
const GS=`precision highp float;
uniform float uT,uCov,uVis,uNight,uStorm,uRain,uFlash,uSnow,uFall;uniform vec3 uBolt;uniform vec4 uLamp;uniform vec2 uLd;uniform float uUnder,uSink;uniform vec4 uBk,uBc;uniform vec2 uBs;uniform vec3 uSun,uSunC,uCam,uZen,uHor,uAmb;uniform vec2 uWind;uniform sampler2D uW,uN;
const float SZ=${S}.;
float brk(vec2 x){vec2 p=x-uBk.xy;float w=dot(p,vec2(-uBk.w,uBk.z)),r=2.*w/uBc.w;if(r*r>=1.)return 0.;float u=(dot(p,uBk.zw)-(uBc.x+uBc.y*w+uBc.z*w*w))/uBs.y;return uBs.x*pow(1.-r*r,1.5)*(.42*exp(-u*u/.8)-.42*exp(-(u-1.35)*(u-1.35)/.75));}
vec4 world(vec2 p){return texture2D(uW,p/SZ+.5);}
float cl2(vec2 p){float a=texture2D(uN,p).a*.52+texture2D(uN,p*2.13+.3).a*.26+texture2D(uN,p*4.3+.7).a*.13+texture2D(uN,p*9.1).a*.07;return a;}
vec3 skyBase(vec3 d){float m=clamp(d.y,0.,1.);vec3 c=mix(uHor,uZen,1.-pow(1.-m,3.2));float s=max(dot(d,uSun),0.);
 float low=(1.-smoothstep(.0,.45,uSun.y))*(1.-uNight);c+=uSunC*(pow(s,6.)*.035+pow(s,60.)*.09)*(1.-uCov*.6);c=mix(c,c*vec3(1.25,.93,.72)+uSunC*.05,low*pow(1.-m,5.)*(.35+.65*s));return c;}
vec3 sky(vec3 d,float disc){d.y=max(d.y,.0015);vec3 c=skyBase(d);
 if(uNight>.05&&disc>.5){vec3 q=d*170.;vec3 ip=floor(q);float hh=fract(sin(dot(ip,vec3(12.99,78.23,37.72)))*43758.5);float sr=length(fract(q)-.5);c+=vec3(.8,.88,1.)*step(.986,hh)*smoothstep(.34,.0,sr)*uNight*(.25+fract(hh*917.)*.9)*smoothstep(0.,.25,d.y);}
 vec2 p=d.xz/(d.y+.11)*.085+uWind*uT*.00016;float n=cl2(p);float th=mix(mix(.64,.30,uCov),-.05,smoothstep(.78,.97,uCov));float sf=disc<.5?.16:0.;float k=smoothstep(th-sf,th+.17+sf,n);
 float n2=cl2(p+normalize(uSun.xz+1e-4)*.012);float lit=clamp(.62+(n-n2)*4.5,.0,1.);float thick=smoothstep(th+.05,th+.34,n);
 vec3 cc=mix(uAmb*1.05,uSunC*.36+uAmb*.85,lit)*mix(1.05,.62,thick*(.35+uCov*.5));float s=max(dot(d,uSun),0.);cc+=uSunC*pow(s,10.)*.25*(1.-thick);
 cc*=mix(1.,.10+1.5*n*n,uStorm);cc+=vec3(.75,.82,1.)*uFlash*(.25+1.6*pow(max(dot(d,uBolt),0.),5.));float fade=smoothstep(.0,.14,d.y);c=mix(c,cc,k*fade*.94);
 float vis=1.-k*fade*.9;c+=uSunC*disc*vis*(smoothstep(.99985,.99996,s)*30.+pow(s,1800.)*2.2);return c;}
vec3 skyR(vec3 d){d.y=max(d.y,.0015);vec3 c=skyBase(d);vec2 p=d.xz/(d.y+.11)*.085+uWind*uT*.00016;float n=texture2D(uN,p).a*.58+texture2D(uN,p*2.6+.3).a*.40;float th=mix(mix(.64,.30,uCov),-.05,smoothstep(.78,.97,uCov));float k=smoothstep(th-.16,th+.33,n);vec3 cc=(uSunC*.23+uAmb*.93)*mix(1.,.10+1.5*n*n,uStorm)+vec3(.75,.82,1.)*uFlash*.5;return mix(c,cc,k*smoothstep(.0,.14,d.y)*.94);}
vec3 uwc(vec3 d){vec3 l=uAmb*.55+uSunC*.10*max(uSun.y,.06);return vec3(.035,.30,.31)*l*(.34+1.0*pow(max(d.y*.5+.5,0.),2.2))+uSunC*vec3(.02,.08,.07)*pow(max(dot(d,uSun),0.),5.)*.5;}
vec3 fog(vec3 c,vec3 wp){vec3 v=wp-uCam;float d=length(v);if(uUnder>.5)return mix(c*exp(-d*vec3(.30,.07,.08)),uwc(v/d),1.-exp(-d*.24));float f=1.-exp(-pow(d/uVis,1.15));return mix(c,skyBase(normalize(vec3(v.x,max(v.y*.6,.0),v.z)+vec3(0.,.001,0.))),f);}
`;
const OUT='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
const shU=o=>Object.assign({},...Object.keys(U).map(k=>({[k]:U[k]})),o||{});
/* tiling noise + ripple normals: rg slope, b foam cells, a cloud noise */
U.uN.value=(()=>{const n=LOW?256:512,d=new Uint8Array(n*n*4),r=rng(3),wv=[];
 for(let i=0;i<46;i++){const m=2+Math.floor(Math.pow(r(),1.5)*26),th=(r()-.5)*2.6,kx=Math.round(Math.sin(th)*m),ky=Math.round(Math.cos(th)*m),l=Math.hypot(kx,ky)||1;wv.push([kx,ky,r()*6.28,1/Math.pow(l,.95)])}
 const pts=[];for(let i=0;i<150;i++)pts.push([r(),r()]);
 const lat=(p,rr)=>{const a=new Float32Array(p*p);for(let i=0;i<p*p;i++)a[i]=rr();return(x,y)=>{x*=p;y*=p;const i=x|0,j=y|0;let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const g=(a1,b1)=>a[(b1%p)*p+a1%p];return mix(mix(g(i,j),g(i+1,j),u),mix(g(i,j+1),g(i+1,j+1),u),v)}};
 const L=[4,8,16,32,64].map(p=>lat(p,r));
 const cell=new Map();for(const p of pts){const k=(p[0]*10|0)+','+(p[1]*10|0);(cell.get(k)||cell.set(k,[]).get(k)).push(p)}
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const X=x/n,Y=y/n;let sx=0,sy=0;for(const w of wv){const c=Math.cos(6.28318*(w[0]*X+w[1]*Y)+w[2])*w[3];sx+=c*w[0];sy+=c*w[1]}
  let d1=9,d2=9;const cx=X*10|0,cy=Y*10|0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const q=cell.get(((cx+a+10)%10)+','+((cy+b+10)%10));if(q)for(const p of q){let ex=Math.abs(p[0]-X),ey=Math.abs(p[1]-Y);ex=Math.min(ex,1-ex);ey=Math.min(ey,1-ey);const e=Math.hypot(ex,ey);if(e<d1){d2=d1;d1=e}else if(e<d2)d2=e}}
  let c=0,am=.5;for(const l of L){c+=l(X,Y)*am;am*=.5}
  const web=1-cl((d2-d1)*26),fo=cl(web*.75+L[4](X,Y)*.35+L[3](X,Y)*.25-.2),i=(y*n+x)*4;d[i]=cl(.5+sx*.075)*255;d[i+1]=cl(.5+sy*.075)*255;d[i+2]=fo*255;d[i+3]=cl((c-.2)*1.55)*255}
 const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t})();
/* ---------- sky ---------- */
const skyM=new T.Mesh(new T.SphereGeometry(20000,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,uniforms:shU(),vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}',fragmentShader:GS+'varying vec3 d;void main(){vec3 n=normalize(d);gl_FragColor=vec4(uUnder>.5?uwc(n):sky(n,1.),1.);'+OUT+'}'}));
skyM.frustumCulled=false;skyM.renderOrder=-10;scene.add(skyM);
const sun=new T.DirectionalLight(0xffffff,3);sun.castShadow=true;sun.shadow.mapSize.set(LOW?512:1024,LOW?512:1024);Object.assign(sun.shadow.camera,{left:-2.6,right:2.6,top:2.6,bottom:-2.6,near:1,far:30});sun.shadow.bias=-.0006;sun.shadow.normalBias=.012;scene.add(sun,sun.target);
const envS=new T.Scene();const envSky=new T.Mesh(new T.SphereGeometry(50,32,20),new T.ShaderMaterial({side:T.BackSide,uniforms:shU(),vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:GS+'varying vec3 d;void main(){vec3 n=normalize(d);vec3 c=n.y>0.?sky(n,0.):mix(uHor*.35,vec3(.02,.07,.09),clamp(-n.y*3.,0.,1.));gl_FragColor=vec4(c,1.);}'}));envS.add(envSky);
const pm=new T.PMREMGenerator(R);let envRT=null;
let clock=Date.now();
function sky2(ms,la,lo){const R_=PI/180,d=ms/864e5-10957.5,g=(357.529+.98560028*d)*R_,q=280.459+.98564736*d,L=(q+1.915*Math.sin(g)+.02*Math.sin(2*g))*R_,e=(23.439-36e-8*d)*R_,gm=(18.697374558+24.06570982441908*d)*15+lo;
 const pos=(lam,be)=>{const x=Math.cos(be)*Math.cos(lam),y=Math.cos(e)*Math.cos(be)*Math.sin(lam)-Math.sin(e)*Math.sin(be),z=Math.sin(e)*Math.cos(be)*Math.sin(lam)+Math.cos(e)*Math.sin(be),ra=Math.atan2(y,x),dc=Math.asin(z),H=gm*R_-ra,p=la*R_;return{alt:Math.asin(Math.sin(p)*Math.sin(dc)+Math.cos(p)*Math.cos(dc)*Math.cos(H)),az:Math.atan2(-Math.sin(H),Math.tan(dc)*Math.cos(p)-Math.sin(p)*Math.cos(H))}};
 const Mm=(134.963+13.064993*d)*R_,lm=(218.316+13.176396*d)*R_+6.289*R_*Math.sin(Mm),bm=5.128*R_*Math.sin((93.272+13.22935*d)*R_);return{sun:pos(L,0),moon:pos(lm,bm),ph:(1-Math.cos(lm-L))/2}}
let sunAlt=1;
function setSun(){const s=sky2(clock,site.lat,site.lon),el=s.sun.alt;sunAlt=el;const night=ss(.0,-.19,el),cv=wind.cloud,st=wind.storm,dim=(1-ss(.55,1,cv)*.86)*(1-st*.5);
 const moon=el<-.06&&s.moon.alt>.02,a=moon?s.moon:s.sun,e=Math.max(a.alt,.018);U.uSun.value.set(Math.sin(a.az)*Math.cos(e),Math.sin(e),-Math.cos(a.az)*Math.cos(e));U.uNight.value=night;U.uStorm.value=st;U.uRain.value=wind.rain;
 const l=ss(-.02,.55,el),day=mix(.004,1,ss(-.2,.24,el));
 if(el<-.06)U.uSunC.value.setRGB(.42,.52,.70).multiplyScalar(moon?(.08+.62*s.ph)*(1-cv*.85):.03);else U.uSunC.value.setRGB(4.2,mix(1.9,3.9,l),mix(.75,3.45,l)).multiplyScalar(dim*ss(-.06,.17,el));
 const gray=new T.Color(.40,.45,.50).multiplyScalar(1-st*.55);
 U.uZen.value.setRGB(mix(.10,.055,l),mix(.17,.20,l),mix(.36,.62,l)).lerp(gray,ss(.5,1,cv)*.85).multiplyScalar(day);U.uZen.value.r+=.0035;U.uZen.value.g+=.006;U.uZen.value.b+=.017;
 U.uHor.value.setRGB(mix(.95,.50,l),mix(.62,.68,l),mix(.40,.90,l)).lerp(gray.clone().multiplyScalar(1.18),ss(.5,1,cv)*.88).multiplyScalar(mix(.012,1,ss(-.24,.2,el)));U.uHor.value.r+=.011;U.uHor.value.g+=.017;U.uHor.value.b+=.029;
 U.uAmb.value.copy(U.uZen.value).lerp(U.uHor.value,.55);U.uCov.value=cv;U.uVis.value=mix(mix(17000,9000,cv),1500,Math.min(1,wind.rain*1.1));R.toneMappingExposure=mix(mix(.82,1.12,ss(.6,1,cv)),2.7,night);
 const m=torTime(clock).m,cold=wind.temp==null?false:wind.temp<4;U.uSnow.value=(m<=2||m===11)&&cold?.85:0;U.uFall.value=m===9?.8:m===10?.45:0;
 sun.color.copy(U.uSunC.value);const mxc=Math.max(sun.color.r,sun.color.b,.001);sun.color.multiplyScalar(1/mxc);sun.intensity=mxc;
 if(envRT)envRT.dispose();envRT=pm.fromScene(envS,0,.1,100);scene.environment=envRT.texture}
/* ---------- wake buffer ---------- */
const WK=LOW?512:1024,WS=190;const wakeRT=new T.WebGLRenderTarget(WK,WK,{type:T.HalfFloatType,depthBuffer:false,magFilter:T.LinearFilter,minFilter:T.LinearFilter});
const wakeS=new T.Scene(),wakeC=new T.OrthographicCamera(-WS/2,WS/2,WS/2,-WS/2,0,10);const WMAX=420;
const wg=new T.BufferGeometry(),wp=new Float32Array(WMAX*2*3),wq=new Float32Array(WMAX*2*4);wg.setAttribute('position',new T.BufferAttribute(wp,3).setUsage(T.DynamicDrawUsage));wg.setAttribute('q',new T.BufferAttribute(wq,4).setUsage(T.DynamicDrawUsage));
{const ix=[];for(let i=0;i<WMAX-1;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}wg.setIndex(ix)}
const wakeM=new T.Mesh(wg,new T.ShaderMaterial({side:T.DoubleSide,depthTest:false,depthWrite:false,uniforms:{uN:U.uN,uT:U.uT},blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendEquation:T.MaxEquation,
 vertexShader:'attribute vec4 q;varying vec4 v;varying vec2 w;void main(){v=q;w=position.xz;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec4 v;varying vec2 w;uniform sampler2D uN;uniform float uT;
 void main(){float x=v.x*v.y;float age=v.z,k=v.w;
 float n=texture2D(uN,w*.11).b*.6+texture2D(uN,w*.31).b*.55;float ax=max(0.,abs(x)+(texture2D(uN,w*.07).a-.5)*(.5+age*.9)+(n-.5)*.45);
 float core=1.-smoothstep(.10,.75+age*.34,ax);float fo=core*exp(-age*.21)*k*(.55+n*.9);
 float arm=exp(-pow((ax-v.y*.80)/(.22+age*.10),2.));fo=max(fo,arm*exp(-age*.9)*k*n*.95);
 float h=arm*.17*exp(-age*.22)*k-core*.12*exp(-age*.7)*k+cos(ax*3.2-age*2.)*.025*exp(-age*.3)*k*(1.-smoothstep(.7,1.,abs(v.x)));
 float e=1.-smoothstep(.93,1.,abs(v.x));gl_FragColor=vec4(fo*e,max(h,0.)*e,max(-h,0.)*e,1.);}`}));
wakeM.frustumCulled=false;wakeS.add(wakeM);wakeC.up.set(0,0,-1);
const trail=[];
/* ---------- water ---------- */
const wU=shU({uA:{value:waves.a},uB:{value:waves.b},uWk:{value:wakeRT.texture},uWc:{value:new T.Vector2()},uDeep:{value:new V3},uSss:{value:new V3},uAbs:{value:new V3},uVar:{value:.01},uGrid:{value:.02},uSki:{value:new T.Matrix4()},uPix:{value:.001},uHs:{value:1},uFl:{value:new T.Vector2()},uQ:{value:1},uHul:{value:new V3(1,1,1)},uRf:{value:null},uRm:{value:new T.Matrix4()},uRk:{value:0},uRy:{value:0},uPn:{value:0},uSk2:{value:[0,1,2].map(()=>new T.Matrix4())},uHu2:{value:[0,1,2].map(()=>new V3(1,1,1))}});
const VW=`
#define NLW ${LOW?6:9}
uniform vec4 uA[${NW}];uniform vec4 uB[${NW}];`;
const RINGS=LOW?180:270,SEG=LOW?176:320;
const waterG=(()=>{const g=new T.BufferGeometry(),p=[],ix=[],r0=.35,rr=Math.pow(24000/r0,1/RINGS);p.push(0,0,0);for(let i=0;i<=RINGS;i++){const r=r0*Math.pow(rr,i);for(let j=0;j<SEG;j++){const a=(j+(i&1)*.5)/SEG*2*PI;p.push(Math.sin(a)*r,0,Math.cos(a)*r)}}
 wU.uGrid.value=Math.max(rr-1,2*PI/SEG);for(let j=0;j<SEG;j++)ix.push(0,1+j,1+(j+1)%SEG);for(let i=0;i<RINGS;i++)for(let j=0;j<SEG;j++){const a=1+i*SEG+j,b=1+i*SEG+(j+1)%SEG,c=a+SEG,d=b+SEG;ix.push(a,c,b,b,c,d)}
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);return g})();
const waterMat=new T.ShaderMaterial({uniforms:wU,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:.6,polygonOffsetUnits:2,vertexShader:GS+VW+`uniform float uGrid;uniform vec2 uWc;uniform sampler2D uWk;varying vec2 p0;varying vec3 wp;varying vec4 lw;
void main(){lw=vec4(0.);vec2 p=position.xz+uCam.xz;float r=length(position.xz);p0=p;float f=world(p).b;vec3 o=vec3(0.);float cell=max(r*uGrid,.02);
for(int i=0;i<${NW};i++){vec4 a=uA[i],b=uB[i];float vis=1.-smoothstep(.16,.42,cell/b.z);if(vis<=0.)continue;float am=a.z*mix(f,sqrt(max(f,0.)),b.y)*vis;float ph=dot(a.xy,p)-a.w*uT+b.x;float ik=9.81/(a.w*a.w),cp=cos(ph),sn=sin(ph);o.y+=am*cp;o.xz-=a.xy*ik*am*sn*.85;if(i<NLW){lw.xy-=a.xy*am*sn;lw.z+=6.28318/b.z*am*cp;}}
for(int i=0;i<NLW;i++){vec4 a=uA[i],b=uB[i];float vis=1.-smoothstep(.16,.42,cell/b.z);float sl=6.28318/b.z*a.z*mix(f,sqrt(max(f,0.)),b.y);lw.w+=(1.-vis*vis)*sl*sl*.5;}
vec2 pd=p+o.xz,wu=(pd-uWc)/${WS}.*vec2(1.,-1.)+.5;if(length(pd-uCam.xz)<110.&&wu.x>0.&&wu.x<1.&&wu.y>0.&&wu.y<1.){vec4 w=texture2D(uWk,wu);o.y+=w.g-w.b;}
wp=vec3(p.x+o.x,o.y,p.y+o.z);if(uBs.x>0.){float b0=brk(wp.xz),e=uBs.y*.05;wp.y+=b0;lw.xy+=vec2(brk(wp.xz+vec2(e,0.))-b0,brk(wp.xz+vec2(0.,e))-b0)/e;}gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
fragmentShader:GS+VW+`uniform vec2 uWc,uFl;uniform sampler2D uWk,uSat;uniform float uHasSat,uVar,uPix,uHs;uniform vec3 uDeep,uSss,uAbs;uniform mat4 uSki;uniform float uQ;uniform vec3 uHul;uniform sampler2D uRf;uniform mat4 uRm;uniform float uRk,uRy;uniform int uPn;uniform mat4 uSk2[3];uniform vec3 uHu2[3];bool inHull(vec3 q){if(abs(q.z)<1.55&&q.y<.4&&q.y>-.34){float hw=.55*min(1.,pow(max((q.z+1.72)/1.45,0.),.6));float kt=(q.z+1.85)/3.45,ky=-.33+.60*pow(max(0.,1.-kt/.42),2.1);if(abs(q.x)<hw*.96&&q.y>ky+abs(q.x)*.36+.03)return true;}return false;}varying vec2 p0;varying vec3 wp;varying vec4 lw;
void main(){
 vec3 q=(uSki*vec4(wp,1.)).xyz/uHul; // keep water out of the footwells
 if(abs(q.z)<1.55&&q.y<.4&&q.y>-.34){float hw=.55*min(1.,pow(max((q.z+1.72)/1.45,0.),.6));float kt=(q.z+1.85)/3.45,ky=-.33+.60*pow(max(0.,1.-kt/.42),2.1);if(abs(q.x)<hw*.96&&q.y>ky+abs(q.x)*.36+.03)discard;}
 for(int i=0;i<3;i++){if(i>=uPn)break;if(inHull((uSk2[i]*vec4(wp,1.)).xyz/uHu2[i]))discard;}
 vec4 W=world(p0);if(W.r<-14.)discard;
 if(uUnder>.5){vec3 I=normalize(wp-uCam);vec2 e=texture2D(uN,p0*.21+uT*.05).rg+texture2D(uN,p0.yx*.09-uT*.03).rg-1.;vec3 n=normalize(vec3(-lw.x-e.x*.42,1.,-lw.y-e.y*.42));vec3 r=refract(I,-n,1.333);vec3 u;if(dot(r,r)>.01){float g=pow(max(dot(r,uSun),0.),90.);float ed=smoothstep(0.,.35,r.y);u=mix(uwc(I),skyR(r)*vec3(.62,.92,.93)+uSunC*g*.9,ed);}else u=uwc(reflect(I,-n))*1.25;gl_FragColor=vec4(fog(u,wp),1.);${OUT}return;}float f=W.b;vec3 V=uCam-wp;float dist=length(V);V/=dist;
 float fp=dist*uPix/max(V.y,.045);float fpx=dist*uPix;
 vec2 s=lw.xy;float jx=lw.z;float lost=lw.w;
 for(int i=NLW;i<${NW};i++){vec4 a=uA[i],b=uB[i];float am=a.z*mix(f,sqrt(max(f,0.)),b.y);float k=6.28318/b.z;float vis=1.-smoothstep(.22,.6,fp/b.z*.55);float sl=k*am;lost+=(1.-vis*vis)*sl*sl*.5;if(vis<=0.)continue;
  float ph=dot(a.xy,p0)-a.w*uT+b.x;s-=a.xy*am*sin(ph)*vis;jx+=sl*cos(ph)*vis;}
 // capillary ripples from the tiled normal map, drifting downwind, patchy with gusts
 float gu=texture2D(uN,p0*.0016-uWind*uT*.0009).a;float gust=mix(.45,1.35,smoothstep(.25,.75,gu));
 float amp=(.05+.05*uRain+.030*min(length(uWind),14.))*gust*mix(.55,1.,clamp(f,0.,1.));
 vec2 wd=normalize(uWind+1e-4);mat2 M=mat2(wd.y,-wd.x,wd.x,wd.y);vec2 fl=uFl*uT;
 vec2 c1=M*(p0-fl)*.21,c2=M*(p0-fl)*.067,c3=M*(p0-fl)*.61;vec2 d1=texture2D(uN,c1-vec2(0.,uT*.11)).rg-.5,d2=texture2D(uN,c2.yx*1.03+vec2(uT*.018,-uT*.05)).rg-.5,d3=texture2D(uN,c3+vec2(uT*.05,-uT*.22)).rg-.5;
 float dv=smoothstep(900.,60.,dist);vec2 det=(d1*1.0+d2*.9+d3*.75*smoothstep(120.,10.,dist));s+=(det*M)*amp*2.0*mix(.35,1.,dv);
 // wake
 float wf=0.;vec2 wu=(wp.xz-uWc)/${WS}.*vec2(1.,-1.)+.5;if(wu.x>0.&&wu.x<1.&&wu.y>0.&&wu.y<1.){vec4 w=texture2D(uWk,wu);wf=w.r;float e=1.6/${WK}.;vec4 wx=texture2D(uWk,wu+vec2(e,0.)),wy=texture2D(uWk,wu+vec2(0.,-e));float h0=w.g-w.b,m=e*${WS}.;vec2 ws=vec2(wx.g-wx.b-h0,wy.g-wy.b-h0)/m;s+=clamp(ws,-.7,.7)*smoothstep(110.,30.,dist);s+=det*clamp(wf,0.,1.)*.55;}
 vec3 Nn=normalize(vec3(-s.x,1.,-s.y));float nv=dot(Nn,V);if(nv<.02){Nn=normalize(Nn+V*(.03-nv));nv=.02;}
 float rough=.0035+uVar*gust*smoothstep(20.,1400.,dist)+lost*.8;
 float F=.02+.98*pow(1.-nv,5.);F/=1.+rough*14.*(1.-V.y);F=clamp(F,.02,1.);
 vec3 Rv=reflect(-V,Nn);Rv.y=abs(Rv.y)+rough*.9;Rv=normalize(Rv);
 {float e=texture2D(uN,(M*p0)*1.9+vec2(uT*.1,-uT*.35)).r-.5;Rv=normalize(Rv+vec3(e,0.,-e)*.35*smoothstep(45.,4.,dist));Rv.y=abs(Rv.y);}
 vec3 refl=skyR(Rv);
 ${LOW?'':`{float hit=0.;float st=14.;float t=st;vec3 o=vec3(wp.x,max(wp.y,.1),wp.z);vec3 Rs=reflect(-V,normalize(mix(vec3(0.,1.,0.),Nn,.22)));Rs.y=abs(Rs.y);if(uQ>.5&&uRk<.01&&Rs.y<.3&&W.r<450.&&dist<1500.)for(int i=0;i<6;i++){vec3 pp=o+Rs*t;vec4 w=world(pp.xz);float top=w.g+(w.r<-10.?w.a*11.:0.);if(w.r<0.&&pp.y<top){hit=smoothstep(0.,2.,top-pp.y);break;}st*=1.75;t+=st;}
 refl=mix(refl,(uAmb*.16+uSunC*.022)*vec3(.55,.75,.42),hit*.85);}`}
 float ra=0.;if(uRk>.01){vec4 m=uRm*vec4(wp.x,uRy,wp.z,1.);vec2 u=m.xy/m.w;float w=1./max(dist,1.);vec2 o=Nn.xz*vec2(.9,1.)*min(.055,1.5*w+.010);vec3 rc=vec3(0.);
  for(int i=0;i<4;i++){float t=float(i)*.33;vec2 v=u+o*(.35+t)-vec2(0.,t*(.012+rough*.35));if(v.x<.002||v.x>.998||v.y<.002||v.y>.998)continue;vec4 r=texture2D(uRf,v);r=min(r,vec4(8.));rc+=r.rgb*.25;ra+=r.a*.25;}ra*=uRk;refl=refl*(1.-ra)+rc*uRk;}
 // body colour: upwelling + light through crests
 float depth=max(-W.g,0.);vec3 up=(uAmb*.75+uSunC*max(uSun.y,.05)*.26);vec3 body=uDeep*up*2.1;
 float crest=clamp((wp.y/max(uHs,.12))*.8+.35,0.,1.6);float thr=pow(clamp(dot(V,-normalize(vec3(uSun.x,-.12,uSun.z)))*.5+.5,0.,1.),3.);
 body+=uSss*up*(.10+.42*crest*crest*(.25+thr)*clamp(uHs+.25,0.,1.));
 vec3 bed=mix(vec3(.36,.33,.25),vec3(.20,.21,.18),smoothstep(.35,.65,texture2D(uN,p0*.013).a));if(uHasSat>.5)bed=mix(bed,texture2D(uSat,p0/SZ+.5).rgb,.55);
 vec3 tr=exp(-uAbs*depth*2.3/max(.35,V.y*.4+.6));body=mix(body,bed*up*1.25,tr*.9);
 vec3 c=mix(body,refl,clamp(F+ra*.16,0.,1.));
 // sun glitter
 vec3 H=normalize(V+uSun);float nh=max(dot(Nn,H),1e-3);float a2=clamp(rough*1.6+.0012,.0012,.2);float tn=(1.-nh*nh)/(nh*nh);float Dg=exp(-tn/a2)/(3.1416*a2*nh*nh*nh*nh);float Fh=.02+.98*pow(1.-max(dot(H,V),0.),5.);
 c+=uSunC*min(Dg*Fh*.25/max(nv*1.3,.12),16.)*smoothstep(-.02,.06,uSun.y)*.55;
 // foam: breaking crests, shoreline wash, wake
 float ft=texture2D(uN,p0*.16+det*.03).b*.62+texture2D(uN,p0*.047-uT*.004).b*.6;float sea=clamp((length(uWind)-5.)/11.,0.,1.);
 float br=smoothstep(.36-.22*sea,.68-.26*sea,jx+gu*.12)*sea*f;float streak=smoothstep(.62,.95,texture2D(uN,(M*p0)*vec2(.05,.006)).b)*sea*sea*(.22+.5*uStorm);
 float sh=(1.-smoothstep(1.,7.+min(uHs,4.)*5.,W.r+sin(uT*.7+p0.x*.07+p0.y*.05)*1.8))*(.3+.7*clamp(uHs*1.6*f+.15,0.,1.));
 float fm=clamp(smoothstep(.72,1.12,br*.95+ft*.72)*br*1.5+streak*ft+smoothstep(.55,1.05,sh*.75+ft*.55)*sh+smoothstep(.42,.95,wf*.8+ft*.42)*min(wf*1.4,1.),0.,1.);
 vec3 fc=(uAmb*.78+uSunC*(.16+.13*max(dot(Nn,uSun),0.)))*.95;c=mix(c,fc,fm*.93);
 // shade under the craft
 float ell=length(vec2(q.x/.95,(q.z)/2.05));c*=mix(1.,smoothstep(.45,1.05,ell)*.5+.5,step(abs(q.y),1.)*(1.-fm*.5));
 if(uLamp.w>.01){vec2 ld=wp.xz-uLamp.xy;float l=length(ld);float co=smoothstep(.80,.985,dot(ld/max(l,.01),uLd));c+=vec3(.95,.97,1.)*uLamp.w*co*(.03+.55*fm+.25*clamp(s.x*uLd.x+s.y*uLd.y+.1,0.,1.))*exp(-l*.035)*smoothstep(.5,3.,l);}
 c=fog(c,wp);gl_FragColor=vec4(c,1.);${OUT}}`});
const water=new T.Mesh(waterG,waterMat);water.frustumCulled=false;water.renderOrder=2;scene.add(water);
/* ---------- land ---------- */
const landG=new T.Group();scene.add(landG);
const landMat=new T.ShaderMaterial({uniforms:shU(),vertexShader:GS+'varying vec3 wp;void main(){wp=position;if(uSink>0.&&wp.y<0.)wp.y-=uSink*sqrt(max(0.,world(wp.xz).b));gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}',
fragmentShader:GS+`uniform sampler2D uSat;uniform float uHasSat,uSite;varying vec3 wp;
void main(){float e=SZ/${N}.*1.2;vec4 W=world(wp.xz);float hx=world(wp.xz+vec2(e,0.)).g-world(wp.xz-vec2(e,0.)).g,hz=world(wp.xz+vec2(0.,e)).g-world(wp.xz-vec2(0.,e)).g;vec3 n=normalize(vec3(-hx,2.*e,-hz));
 float n1=texture2D(uN,wp.xz*.0021).a,n2=texture2D(uN,wp.xz*.019).a,n3=texture2D(uN,wp.xz*.13).a,dn=-W.r;
 vec3 forest=mix(vec3(.022,.045,.014),vec3(.060,.092,.026),n2)*(.65+n3*.7),grass=mix(vec3(.060,.092,.030),vec3(.125,.135,.058),n1);
 vec3 field=n1>.55?vec3(.19,.17,.08):n1>.42?vec3(.07,.105,.03):vec3(.11,.125,.045);
 vec3 rock=mix(vec3(.20,.19,.165),vec3(.34,.32,.275),n3*.75+.25*texture2D(uN,vec2(wp.y*.14,wp.x*.01)).a);vec3 sand=mix(vec3(.42,.37,.27),vec3(.30,.27,.21),n3);
 vec3 c=mix(grass,forest,clamp(W.a*1.35,0.,1.));
 if(uSite<.5){float urban=smoothstep(120.,500.,dn)*step(wp.z,-1700.+wp.x*-.1);c=mix(c,mix(vec3(.15,.145,.14),vec3(.27,.26,.25),n3)*mix(.7,1.1,n2),urban*.8*(1.-smoothstep(.55,.7,n1)));}
 else if(uSite<1.5||uSite<2.5&&uSite>1.5){c=mix(c,field,smoothstep(500.,1100.,dn)*step(.45,n1)*.8);}
 float steep=1.-smoothstep(.80,.95,n.y);
 if(uHasSat>.5){vec3 sc=texture2D(uSat,wp.xz/SZ+.5).rgb;float nr=1.-smoothstep(150.,900.,length(wp-uCam));sc*=mix(vec3(1.),vec3(.72+n3*.62),.45+.4*nr);c=mix(sc,c,.28*nr);steep*=.75;}
 if(uFall>.01)c=mix(c,c.ggg*vec3(1.9,1.05,.35),uFall*.55*clamp(W.a*1.4,0.,1.));if(uSnow>.01)c=mix(c,vec3(.74,.78,.84),uSnow*smoothstep(.55,.85,n.y)*(1.-.62*clamp(W.a,0.,1.))*smoothstep(.05,.4,n2+.25));
 c=mix(c,rock,steep);vec3 edge=uSite>2.5?rock*1.15:uSite<1.5&&uSite>.5?mix(rock*.7,forest,.4):mix(sand,rock,smoothstep(.45,.6,n1));
 c=mix(edge,c,smoothstep(uSite>2.5?13.:7.,uSite>2.5?22.:15.,dn+n3*7.));c*=mix(.42,1.,smoothstep(.1,1.1,wp.y)); // wet line
 float nl=max(dot(n,uSun),0.);vec3 o=c*(uSunC*nl*.95*(1.-uCov*.35)+uAmb*(.7+.4*n.y))*.92;
 if(uUnder>.5){float k=min(texture2D(uN,wp.xz*.23+uT*.021).b,texture2D(uN,wp.xz*.19-uT*.027).b);o*=.62+1.15*k;}
 gl_FragColor=vec4(fog(o,wp),1.);${OUT}}`});
const tmp=new T.Object3D();
function atlas(){const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d'),r=rng(21);
 const leaf=(x,y,s,l,h)=>{g.fillStyle=`hsl(${h+r()*16} ${24+r()*14}% ${l}%)`;g.beginPath();g.ellipse(x,y,s,s*.62,r()*3,0,7);g.fill()};
 for(let t=0;t<4;t++){const X=t*256+128;
  if(t<2){g.fillStyle='#3a2f26';g.fillRect(X-4,110,8,400);const W=t?78:100;for(let y=22;y<500;y+=3.4){const k=(y-22)/478,w=W*Math.pow(k,.82)*(.78+.22*Math.sin(y*.24+t))+3;for(let i=0;i<13;i++){const u=(r()*2-1);const x=X+u*w,yy=y+Math.abs(u)*w*.24+r()*7;leaf(x,yy,3.2+r()*3.5,8+(1-Math.abs(u))*4+(-u*.5+.5)*13+r()*8,88)}}}
  else{g.fillStyle='#4a4037';g.fillRect(X-5,400,10,112);const bl=[];for(let i=0;i<30;i++){const a=r()*6.28,q=Math.sqrt(r());bl.push([X+Math.cos(a)*q*(t==2?70:80),(t==2?245:262)+Math.sin(a)*q*(t==2?205:180),26+r()*26])}bl.sort((a,b)=>b[1]-a[1]);for(const b of bl)for(let i=0;i<330;i++){const a=r()*6.28,q=Math.sqrt(r())*b[2],dx=Math.cos(a)*q,dy=Math.sin(a)*q*.85;leaf(b[0]+dx,b[1]+dy,2+r()*3.1,13+(-dx-dy*1.5)/b[2]*7+(250-b[1])*.022+r()*9,76)}}}
 const x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;x.anisotropy=4;return x}
const treeMat=new T.ShaderMaterial({uniforms:shU({uTx:{value:atlas()}}),alphaToCoverage:true,vertexShader:GS+`attribute vec4 i0;attribute vec2 i1;varying vec2 u;varying vec3 wp;varying float sh,k_;
void main(){k_=i1.x;vec3 b=i0.xyz;vec2 v=normalize(uCam.xz-b.xz);float s=i0.w,k=i1.x;float w=k<2.?s*.50:s*.80;float sway=sin(uT*1.4+b.x)*.004*length(uWind)*position.y*position.y;
 wp=b+vec3(-v.y,0.,v.x)*(-1.)*(position.x*w+sway*s*.2)+vec3(0.,position.y*s-s*.10,0.);u=vec2((k+position.x+.5)*.25,position.y);sh=i1.y;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
fragmentShader:GS+`uniform sampler2D uTx;varying vec2 u;varying vec3 wp;varying float sh,k_;void main(){vec4 t=texture2D(uTx,u);if(t.a<.35)discard;vec3 v=normalize(uCam-wp);float fr=dot(normalize(v.xz),normalize(uSun.xz+1e-4))*.5+.5;
 if(k_>1.5){if(uSnow>.3&&t.a<.86)discard;t.rgb=mix(t.rgb,t.ggg*vec3(1.05,.92,.80),uSnow);float hh=fract(sh*37.);t.rgb=mix(t.rgb,t.ggg*mix(vec3(2.6,1.2,.25),vec3(2.4,.65,.25),hh),uFall);}else t.rgb=mix(t.rgb,vec3(.7,.74,.8)*(t.g*3.+.25),uSnow*.35);vec3 o=t.rgb*sh*(uSunC*(.20+.52*fr+.18*uSun.y)*(1.-uCov*.4)+uAmb*(.55+.45*u.y));gl_FragColor=vec4(fog(o,wp),smoothstep(.35,.6,t.a));${OUT}}`});
const treeQ=new T.BufferGeometry();treeQ.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3));treeQ.setIndex([0,1,2,0,2,3]);treeMat.side=T.DoubleSide;
// generic lit material for structures, with optional window grid
function solid(win){return new T.ShaderMaterial({uniforms:shU(),side:T.DoubleSide,vertexShader:`attribute vec3 col;varying vec3 wp,n,c;varying vec3 l;void main(){vec4 p=vec4(position,1.);vec3 nn=normal;c=vec3(1.);l=position;
#ifdef USE_INSTANCING
 p=instanceMatrix*p;mat3 m=mat3(instanceMatrix);vec3 s=vec3(length(m[0]),length(m[1]),length(m[2]));nn=m*(nn/(s*s));l*=s;
#ifdef USE_INSTANCING_COLOR
 c=instanceColor;
#endif
#else
 c=col;
#endif
 p=modelMatrix*p;wp=p.xyz;n=normalize(mat3(modelMatrix)*nn);gl_Position=projectionMatrix*viewMatrix*p;}`,
 fragmentShader:GS+`varying vec3 wp,n,c,l;void main(){vec3 N=normalize(n);if(!gl_FrontFacing)N=-N;vec3 a=c;float nl=max(dot(N,uSun),0.);vec3 V=normalize(uCam-wp);vec3 o;float w_=0.;
 ${win?`if(abs(N.y)<.5){float hx=abs(N.x)>.5?l.z:l.x;float d=length(uCam-wp);vec2 g=vec2(hx/3.2,l.y/3.7);vec2 fw=fwidth(g);vec2 fr=abs(fract(g)-.5);float pane=smoothstep(.40,.34,fr.x)*smoothstep(.42,.30,fr.y);pane=mix(pane,.55,clamp(max(fw.x,fw.y)*1.6-.3,0.,1.));
 float r=fract(sin(dot(floor(g),vec2(12.9,78.2)))*43758.5);r=mix(r,.5,clamp(max(fw.x,fw.y)*1.5,0.,1.));vec3 R=reflect(-V,N);R.y=abs(R.y)*.7+.05;vec3 gl=skyBase(normalize(R))*(.28+.22*r)+uSunC*pow(max(dot(normalize(R),uSun),0.),40.)*.8;
 gl+=vec3(1.,.72,.38)*step(.45,r)*uNight*.38;
 w_=pane;vec3 w=a*(uSunC*nl*.85+uAmb*.85);o=mix(w,gl*mix(vec3(1.),a*1.8,.35),pane);o+=vec3(1.,.72,.38)*uNight*.02;}else `:''}o=a*(uSunC*nl*.9*(1.-uCov*.3)+uAmb*(.75+.25*N.y));gl_FragColor=vec4(fog(o,wp),1.);${OUT}}`})}
const matW=solid(true),matS=solid(false);
