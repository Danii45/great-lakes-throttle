'use strict';
const $=i=>document.getElementById(i),T=THREE,V3=T.Vector3,PI=Math.PI,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const TOUCH=matchMedia('(pointer:coarse)').matches,LOW=TOUCH||/[?#&]low/.test(location.href);
const S=18000,N=1024;
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// open-water fetch (km) beyond the map edge, for wind FROM N,NE,E,SE,S,SW,W,NW
const SITES={
 ontario:{name:'Lake Ontario',sub:'Toronto, the Bluffs, Port Credit',lat:43.615,lon:-79.385,lake:74.8,fetch:[0,25,220,70,48,45,12,0],wind:[24,230],deep:[.006,.036,.046],sss:[.02,.15,.14],abs:[.42,.13,.10],spawn:[-2600,-250,48],
  goals:[['CN Tower view, inner harbour',43.6365,-79.381],['Hanlan\'s Point',43.627,-79.398],['Humber Bay',43.627,-79.465],['Leslie Street Spit',43.612,-79.33],['Open lake',43.57,-79.40]]},
 niagara:{name:'Niagara River',sub:'Queenston gorge to Fort Niagara',lat:43.215,lon:-79.065,lake:74.8,fetch:[45,60,130,0,0,0,30,45],wind:[20,220],deep:[.006,.050,.052],sss:[.03,.20,.16],abs:[.5,.16,.17],spawn:[1000,-3000,185],current:1.9,
  goals:[['Queenston Heights and gorge',43.153,-79.0505],['River mouth, Fort Niagara',43.268,-79.068],['Niagara-on-the-Lake',43.255,-79.066],['Lake Ontario',43.288,-79.09]]},
 simcoe:{name:'Lake Simcoe',sub:'Albert\'s Marina, Barrie, Keswick',lat:44.33,lon:-79.42,lake:219,fetch:[18,14,6,0,0,2,3,14],wind:[22,320],deep:[.010,.042,.044],sss:[.04,.17,.12],abs:[.55,.22,.28],spawn:[-3300,600,40],
  goals:[['Snake Island',44.327,-79.448],['Georgina Island',44.372,-79.333],['Cook\'s Bay',44.262,-79.514],['Open lake',44.39,-79.45],['Jackson\'s Point',44.328,-79.37]]},
 tobermory:{name:'Tobermory',sub:'Flowerpot Island, Georgian Bay',lat:45.28,lon:-81.63,lake:176,fetch:[70,110,140,0,0,0,120,90],wind:[26,300],deep:[.003,.050,.085],sss:[.01,.26,.27],abs:[.32,.055,.042],spawn:[-900,900,20],
  goals:[['Flowerpot Island',45.292,-81.628],['Harbour mouth',45.268,-81.658],['Bear\'s Rump Island',45.306,-81.585],['Russel Island',45.267,-81.692],['Cove Island channel',45.30,-81.69]]}
};
// launch points: name, map window, metres east and south of that window's centre
const LAUNCH={"ontario":[["Downtown Toronto, Harbourfront","ontario",431,-2522,100,55],["Scarborough Bluffs, Bluffer's Park","bluffs",167,-1644,170,55],["Port Credit, Mississauga","credit",-2118,-571,80,55],["Lakefront Promenade, Mississauga","credit",-132,-2610,100,55],["Ashbridges Bay","ontario",5827,-4860,190,55],["Humber Bay","ontario",-7392,-1011,60,55]],"niagara":[["Niagara-on-the-Lake","niagara",114,-4649,350,55],["Queenston","niagara",1081,5546,350,55],["Youngstown, New York","niagara",1116,-3683,190,55]],"simcoe":[["Albert's Marina, Holland River","holland",-880,4279,84,0,"basin"],["Jackson's Point","simcoe",4052,114,30,55],["Keswick, Cook's Bay","keswick",501,870,240,55],["Barrie, Kempenfelt Bay","barrie",-5862,-870,80,55],["Friday Harbour","barrie",7269,-1696,120,55],["Innisfil Beach","barrie",6565,6231,150,55]],"tobermory":[["Little Tub Harbour","tobermory",-2540,2522,330,60],["Big Tub Harbour","tobermory",-3401,2610,40,60]]};
const MAPS={bluffs:{lat:43.690,lon:-79.235},credit:{lat:43.545,lon:-79.555},barrie:{lat:44.375,lon:-79.615},keswick:{lat:44.245,lon:-79.480},holland:{lat:44.175,lon:-79.505,narrow:1}};
const EXTRA={holland:[['Holland River Marina',44.1437,-79.5215],['The forks, East and West branch',44.1643,-79.5162],['River mouth, Cook\'s Bay',44.2030,-79.5160],['Cook\'s Bay',44.2240,-79.5030],['Bradford bridge, West branch',44.1145,-79.5450]],bluffs:[['Under the Bluffs',43.7115,-79.222],['Leslie Street Spit',43.622,-79.318],['Open lake',43.655,-79.20]],credit:[['Port Credit lighthouse',43.5485,-79.5795],['Lakeview pier',43.5665,-79.545],['Toward Toronto',43.585,-79.50],['Open lake',43.50,-79.52]],barrie:[['Kempenfelt Bay',44.385,-79.62],['Big Bay Point',44.402,-79.512],['Innisfil Beach',44.319,-79.528],['Open lake',44.35,-79.512]],keswick:[['Cook\'s Bay',44.255,-79.49],['Roches Point',44.295,-79.49],['Snake Island',44.315,-79.462],['Head of the bay',44.215,-79.485]]};
const loc=(s,la,lo)=>[(lo-s.lon)*111320*Math.cos(s.lat*PI/180),-(la-s.lat)*111320];
let site,world=null,sat=null;
/* ---------- noise ---------- */
const NT=256,noiseA=(()=>{const r=rng(7),a=new Float32Array(NT*NT);for(let i=0;i<a.length;i++)a[i]=r();return a})();
function vn(x,y){const xi=Math.floor(x),yi=Math.floor(y);let u=x-xi,v=y-yi;u=u*u*(3-2*u);v=v*v*(3-2*v);const g=(a,b)=>noiseA[(b&255)*NT+(a&255)];return mix(mix(g(xi,yi),g(xi+1,yi),u),mix(g(xi,yi+1),g(xi+1,yi+1),u),v)}
const fbm=(x,y,o=4)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*vn(x,y);x=x*2.03+17;y=y*2.03+9;a*=.5}return s};
/* ---------- world data: satellite photo, shoreline and elevation ---------- */
const url=p=>(window.ASSET||{})[p]||p;
const loadImg=u=>new Promise((y,n)=>{const i=new Image();i.onload=()=>y(i);i.onerror=()=>n(Error('image '+u.slice(0,40)));i.src=u});
const maps={};
async function loadMap(k){if(maps[k])return maps[k];const[li,si]=await Promise.all([loadImg(url('land_'+k+'.png')),loadImg(url('s_'+k+'.jpg'))]);const px=(im,n)=>{const c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=n!==im.width;g.drawImage(im,0,0,n,n);return g.getImageData(0,0,n,n).data};
 const d=px(li,1024),c=px(si,N),r=1024/N,mask=new Float32Array(N*N),elev=new Float32Array(N*N),shoal=new Float32Array(N*N),veg=new Float32Array(N*N),built=new Float32Array(N*N);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const q=j*N+i,o=((j*r|0)*1024+(i*r|0))*4,p=q*4;mask[q]=d[o]/255;if(d[o]>127)shoal[q]=d[o+2]/255;else elev[q]=d[o+1]+d[o+2]/255;
  const R_=c[p],G_=c[p+1],B_=c[p+2],l=(R_+G_+B_)/3,gr=G_-(R_+B_)/2;veg[q]=cl((gr-3)/11)*cl((112-l)/30);built[q]=cl((l-88)/50)*cl((14-Math.abs(R_-B_))/12+.3)*(1-veg[q])}
 return maps[k]={mask,elev,shoal,veg,built,sat:si}}
function edt(f,n){const d=new Float64Array(n),v=new Int32Array(n),z=new Float64Array(n+1),o=new Float64Array(n);
 const run=()=>{let k=0;v[0]=0;z[0]=-1e20;z[1]=1e20;for(let q=1;q<n;q++){let s;do{const r=v[k];s=(o[q]+q*q-o[r]-r*r)/(2*q-2*r)}while(s<=z[k]&&--k>-1);k++;v[k]=q;z[k]=s;z[k+1]=1e20}k=0;for(let q=0;q<n;q++){while(z[k+1]<q)k++;d[q]=(q-v[k])**2+o[v[k]]}};
 for(let x=0;x<n;x++){for(let y=0;y<n;y++)o[y]=f[y*n+x];run();for(let y=0;y<n;y++)f[y*n+x]=d[y]}
 for(let y=0;y<n;y++){for(let x=0;x<n;x++)o[x]=f[y*n+x];run();for(let x=0;x<n;x++)f[y*n+x]=d[x]}}
function sdfOf(mask){const n=N,A=new Float64Array(n*n),B=new Float64Array(n*n),o=new Float32Array(n*n);
 for(let i=0;i<n*n;i++){const w=mask[i];A[i]=w>.5?1e12:Math.max(0,.5-(1-w))**2;B[i]=w<=.5?1e12:Math.max(0,.5-w)**2}
 for(let i=0;i<n*n;i++){if(mask[i]>.5)B[i]=0;else A[i]=0}
 edt(A,n);edt(B,n);const px=S/n;for(let i=0;i<n*n;i++){const m=mask[i];let d=Math.sqrt(A[i])-Math.sqrt(B[i]);if(Math.abs(d)<=1)d=d*.5+(m-.5)*.9;o[i]=cl(d*px,-6000,6000)}
 // gentle blur so coast reads as a curve, not pixels
 const t=o.slice();for(let y=1;y<n-1;y++)for(let x=1;x<n-1;x++){const i=y*n+x;o[i]=(t[i]*4+2*(t[i-1]+t[i+1]+t[i-n]+t[i+n])+t[i-n-1]+t[i-n+1]+t[i+n-1]+t[i+n+1])/16}return o}
function heightAt(k,x,z,d){ // d = metres inland
 const n=fbm(x/420+31,z/420+12),n2=fbm(x/90,z/90,3);
 if(k==='ontario')return ss(0,14,d)*1.8+Math.min(d,1600)*.012*(.6+n)+ss(1500,4500,d)*45+n2*1.2;
 if(k==='niagara'){const esc=ss(6000,6500,z+(n-.5)*500),riv=x>-900&&x<2900?1:0;const bank=riv?ss(0,34,d)*(9+n*6):ss(0,20,d)*4+Math.min(d,900)*.008;return mix(bank+n2*1.6,ss(-4,150,d)*(88+n*14),esc)}
 if(k==='simcoe')return ss(0,20,d)*1.7+Math.min(d,3000)*.013*(.3+n*1.4)+n2*1.5;
 const cliff=ss(.42,.62,fbm(x/900+5,z/900+3));return ss(0,9,d)*2.2+ss(4,60,d)*cliff*16+Math.min(d,900)*.045*(.4+n*1.3)+n2*2.4}
function makeWorld(k,mp){const{mask,elev,shoal}=mp;
 const n=N,sd=sdfOf(mask),h=new Float32Array(n*n),px=S/n;
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const q=j*n+i,d=-sd[q],x=(i+.5)*px-S/2,z=(j+.5)*px-S/2;
  if(d>0){h[q]=Math.max(ss(0,16,d)*1.5,elev[q]*ss(0,k==='ontario'&&site.map!=='bluffs'?60:26,d))+fbm(x/70,z/70,3)*1.6*ss(15,60,d);const e=S/2-Math.max(Math.abs(x),Math.abs(z));h[q]=.4+h[q]*ss(-10,500,e)}
  else{const m={ontario:70,niagara:x>-900&&x<2900&&z>-6100?15:40,simcoe:24,tobermory:80}[k],sl={ontario:.03,niagara:.09,simcoe:.013,tobermory:.05}[k];h[q]=-Math.min(m,-d*sl*(.55+fbm(x/300,z/300,3)))*(1-.93*shoal[q])-.35}}
 return{k,sd,h,mp,wf:new Float32Array(n*n).fill(1)}}
function samp(a,x,z){const n=N;let u=(x/S+.5)*n-.5,v=(z/S+.5)*n-.5;u=cl(u,0,n-1.001);v=cl(v,0,n-1.001);const i=u|0,j=v|0,f=u-i,g=v-j,q=j*n+i;return(a[q]*(1-f)+a[q+1]*f)*(1-g)+(a[q+n]*(1-f)+a[q+n+1]*f)*g}
/* ---------- wind to waves ---------- */
const WEB=/*WEB*/false;
const NW=WEB?18:LOW?14:22,G=9.81;
const wind={u:6,dir:230,gust:7,cloud:.35,temp:null,rain:0,storm:0,hrs:9,prev:0,src:'typical'};
const waves={n:NW,a:new Float32Array(NW*4),b:new Float32Array(NW*4),hs:0,tp:1};
function extFetch(s,deg){const f=((deg%360+360)%360)/45,i=f|0;return mix(s.fetch[i%8],s.fetch[(i+1)%8],f-i)*1000}
function computeWaves(){ // JONSWAP fetch-limited growth
 const U=Math.max(.8,wind.u+.35*Math.max(0,wind.gust-wind.u)),dir=wind.dir*PI/180;
 const big=wind.hmax!=null?Math.max(0,wind.hmax/1.7-3):0;const M=96,wf=new Float32Array(M*M);let mx=1;
 for(let j=0;j<M;j++)for(let i=0;i<M;i++){const x0=(i+.5)/M*S-S/2,z0=(j+.5)/M*S-S/2;let F=0,W=0;
  if(samp(world.sd,x0,z0)>-150)for(let r=-2;r<=2;r++){const th=dir+r*.35,w=Math.cos(r*.35)**2,dx=Math.sin(th),dz=-Math.cos(th);let L=Math.max(0,samp(world.sd,x0,z0)),x,z,end=0;
   for(let s=0;s<60;s++){x=x0+dx*L;z=z0+dz*L;if(Math.abs(x)>S/2||Math.abs(z)>S/2){L+=extFetch(site,th*180/PI);break}const d=samp(world.sd,x,z);if(d<12)break;L+=Math.max(40,d*.9)}F+=L*w;W+=w}
  wf[j*M+i]=W?F/W:0;if(wf[j*M+i]>mx)mx=wf[j*M+i]}
 // use the typical exposed fetch as reference
 const so=Array.from(wf).filter(v=>v>0).sort((a,b)=>a-b),F0=Math.max(400,so[so.length*.9|0]||400);
 const Fd=U*U/G*Math.pow(G*wind.hrs*3600/(68.8*U),1.5),Fe=Math.min(F0,Math.max(300,Fd));
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){let u=(i+.5)/N*M-.5,v=(j+.5)/N*M-.5;u=cl(u,0,M-1.001);v=cl(v,0,M-1.001);const a=u|0,b=v|0,f=u-a,g=v-b,q=b*M+a,
  F=(wf[q]*(1-f)+wf[q+1]*f)*(1-g)+(wf[q+M]*(1-f)+wf[q+M+1]*f)*g,d=world.sd[j*N+i];world.wf[j*N+i]=mix(Math.sqrt(cl(F/Fe,.004,1)),.88+.12*Math.sqrt(cl(F/Fe,.004,1)),wind.hmax!=null?ss(500,2600,F):0)*ss(-6,70+big*15,d)}
 // a wind that only just arrived has not had time to use the whole fetch
 const xF=G*Fe/(U*U);let Hs=Math.hypot(Math.min(.0016*Math.sqrt(xF),.243)*U*U/G,Math.min(wind.prev,1.5)*Math.min(1,Math.sqrt(F0/3e4))),Tp=Math.min(.286*Math.cbrt(xF),7.7)*U/G;waves.auto=Hs*1.7;
 // chosen or witnessed height: biggest waves run about 1.7 times the average of the top third
 if(wind.hmax!=null){const q=ss(5,20,wind.hmax);Hs=wind.hmax/mix(1.7,1.22,q);Tp=Math.sqrt(2*PI*Math.max(Hs,.02)/(G*mix(.052,.066,q)))}const fp=1/Math.max(Tp,.9);
 const r=rng(11),W=[];let m0=0,f0=.72*fp;const rat=Math.pow(4.2/.72,1/NW);
 for(let i=0;i<NW;i++){const f1=f0*rat,f=f0*Math.pow(rat,r()),df=f1-f0,sg=f<fp?.07:.09;
  const Sf=Math.pow(f,-5)*Math.exp(-1.25*Math.pow(fp/f,4))*Math.pow(3.3,Math.exp(-((f-fp)**2)/(2*sg*sg*fp*fp)));m0+=Sf*df;
  const sp=mix(.32,1.0,cl((f/fp-1)/2.5)),th=dir+PI+(r()+r()+r()-1.5)*1.25*sp;W.push([f,Sf*df,th]);f0=f1}
 const tgt=(Math.max(Hs,.035)/4)**2;
 W.forEach(([f,e,th],i)=>{const w=2*PI*f,k=w*w/G;waves.a.set([Math.sin(th)*k,-Math.cos(th)*k,Math.sqrt(2*e/m0*tgt),w],i*4);waves.b.set([r()*2*PI,cl(k/(W[0][0]**2*4*PI*PI/G)/9),2*PI/k,0],i*4)});
 waves.hs=Math.max(Hs,.035);waves.top=wind.hmax??waves.hs*1.7;waves.tp=1/fp;waves.F=F0}
const _d=[0,0,0];
function disp(x,z,t,f,o){let a=0,b=0,c=0;const A=waves.a,B=waves.b;for(let i=0;i<NW;i++){const j=i*4,k1=A[j],k2=A[j+1],w=A[j+3],am=A[j+2]*mix(f,Math.sqrt(f),B[j+1]),p=k1*x+k2*z-w*t+B[j],s=Math.sin(p),ik=G/(w*w);b+=am*Math.cos(p);a-=k1*ik*am*s;c-=k2*ik*am*s}o[0]=a*.85;o[1]=b;o[2]=c*.85;return o}
const BK={on:0};
// a breaking crest stands up steeper: a hump on top and a hollow in front
function brkH(x,z){const B=BK,px=x-B.x,pz=z-B.z,w=-px*B.dz+pz*B.dx,r=2*w/B.W;if(r*r>=1)return 0;const u=(px*B.dx+pz*B.dz-(B.u0+B.u1*w+B.u2*w*w))/B.s;if(u>5||u<-5)return 0;return B.s*B.G*Math.pow(1-r*r,1.5)*(.42*Math.exp(-u*u/.8)-.42*Math.exp(-(u-1.35)*(u-1.35)/.75))}
function waterH(x,z,t){const h=waterH0(x,z,t);return BK.on?h+brkH(x,z):h}
function waterH0(x,z,t){const f=samp(world.wf,x,z);let px=x,pz=z;for(let i=0;i<2;i++){disp(px,pz,t,f,_d);px=x-_d[0];pz=z-_d[2]}return disp(px,pz,t,f,_d)[1]}
