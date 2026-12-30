/* ---------- music: what is playing on the rider's own Spotify, through their claude.ai connector ---------- */
const MU={st:'off',msg:'',play:false,name:'',by:'',dur:0,pos:0,at:0,dev:'',uri:''};let muApi=null,muT=0,muN=0,muBusy=false,muBack=0,muFail=0;
const muOK=()=>MU.st==='on'&&!!MU.name,muPos=()=>Math.min(MU.dur||1e12,MU.pos+(MU.play?performance.now()-MU.at:0));
const MUERR={server_not_connected:'Spotify is not connected in Claude. Add it in Settings, Connectors.',needs_reauth:'Spotify signed out. Reconnect it in Claude, Settings, Connectors.',selection_required:'Pick which Spotify connection to use in Claude, then try again.',not_in_manifest:'Spotify is not allowed for this game. Tap Connect to try again.',approval_required:'Spotify needs your OK. Tap Connect to try again.',consent_required:'Spotify needs your OK. Tap Connect to try again.',blocked_by_policy:'Spotify is not available here.'};
function muSay(){const e=$('mus');e.textContent=MU.st==='wait'?'Connecting…':MU.st==='err'?MU.msg:MU.st==='on'?(MU.name?(MU.play?'Playing on Spotify: ':'Paused on Spotify: ')+MU.name+(MU.by?', '+MU.by:''):'Connected. Play something in Spotify and it shows up on the screen.'):'Show and control your Spotify on the screen.';$('sp').textContent=MU.st==='on'?'Disconnect':'Connect Spotify';$('sp').disabled=MU.st==='wait';gT=0}
// the reply's exact fields are read loosely: anything missing is simply left off the screen
const muNum=(o,...k)=>{for(const n of k){const v=o?.[n];if(v!=null&&v!==''&&isFinite(+v))return+v}return 0};
function muRead(p){if(!p||typeof p!=='object')return;const it=p.item||p.current_item||p.track||p.entity||{},s=String(p.playback_status||'').toUpperCase(),was=muOK(),old=MU.uri;
 if(s==='PLAYING'&&!it.name&&!it.title)it.name='Song name not shared';if(s==='NONE'||!(it.name||it.title)){MU.play=false;MU.name=MU.by=MU.uri='';if(was&&GL===3)GL=muBack;return}
 MU.name=String(it.name||it.title);const c=it.creators||it.artists||[];MU.by=(Array.isArray(c)?c.map(a=>typeof a==='string'?a:a?.name).filter(Boolean).join(', '):String(c))||String(it.parent?.name||'');MU.uri=String(it.uri||MU.name);
 MU.dur=muNum(it.playback,'duration_ms')||muNum(it,'duration_ms')||muNum(p,'duration_ms');MU.pos=muNum(p,'progress_ms','position_ms')||muNum(p.progress,'position_ms','progress_ms','ms')||(typeof p.progress!=='object'?muNum(p,'progress'):0);MU.at=performance.now();MU.play=s==='PLAYING';MU.dev=String((p.device||p.active_device)?.name||'');
 if(!was&&MU.play&&GL!==3){muBack=GL;GL=3}if(MU.uri!==old&&MU.play&&riding)toast('Now playing: '+MU.name)}
function muNext(ms){clearTimeout(muT);if(MU.st==='on')muT=setTimeout(muPull,ms)}
async function muPull(){if(!muApi||MU.st==='off')return;if(document.hidden){muNext(5000);return}const n=++muN;
 try{const r=await muApi.callTool('Spotify','get_playback_state',{},{cache:{refresh:true}});if(n!==muN)return;MU.st='on';muFail=0;let p=r.payload;if(typeof p==='string')try{p=JSON.parse(p)}catch(e){}muRead(p);const left=MU.play&&MU.dur?MU.dur-muPos()+1200:1e9;muNext(Math.max(2500,Math.min(15000,left)))}
 catch(e){if(n!==muN)return;const m=MUERR[e?.code];if(m||MU.st==='wait'){MU.st='err';MU.msg=m||'Spotify did not answer. Try again in a minute.';MU.play=false;MU.name=MU.by=MU.uri='';if(GL===3&&riding)GL=muBack}else muNext(Math.max(e?.retryAfterMs||0,Math.min(120000,15000*2**++muFail)))}
 muSay()}
async function muConnect(){if(MU.st==='wait')return;MU.st='wait';muSay();muApi=await Promise.race([Promise.resolve(window.claude?.use?.('mcp')).catch(()=>null),new Promise(r=>setTimeout(r,15000,null))]);
 if(MU.st!=='wait')return;if(!muApi){MU.st='err';MU.msg='Spotify only works when you open this game in Claude, signed in to your account.';muSay();return}await muPull();if(MU.st==='on')store.set('spot',1)}
function muOff(){clearTimeout(muT);muN++;Object.assign(MU,{st:'off',play:false,name:'',by:'',uri:''});if(GL===3)GL=0;store.set('spot',0);muSay()}
async function muDo(k){if(MU.st!=='on'){muConnect();return}if(muBusy)return;if(!MU.name){toast('Play something in Spotify first');return}muBusy=true;const tool=k==='play'?(MU.play?'pause_playback':'resume_playback'):k==='next'?'skip_to_next':'skip_to_previous';
 if(k==='play'){MU.pos=muPos();MU.at=performance.now();MU.play=!MU.play}gT=0;clearTimeout(muT);muN++;
 try{await muApi.callTool('Spotify',tool,{})}catch(e){toast(MUERR[e?.code]||'Spotify did not do that. Check it is open and playing.')}
 muBusy=false;muNext(1300);muSay()}
const muHit=(x,y)=>y<160||x<380||x>620?'':x<465?'prev':x<535?'play':'next';
function muPanel(g,x0,y0,w,h,tx){g.save();g.beginPath();g.rect(x0,y0,w,h);g.clip();g.fillStyle='#121314';g.fillRect(x0,y0,w,h);const W='#fff',GR='#9b9d9f';
 if(!muOK()){tx('MUSIC',x0+w/2,y0+62,12,GR,'center',600);tx(MU.st==='wait'?'Connecting to Spotify':MU.st==='on'?'Nothing playing':MU.st==='err'?'Spotify not available':'Spotify not connected',x0+w/2,y0+108,26,W,'center',600);tx(MU.st==='on'?'Play something in Spotify and it shows up here':MU.st==='wait'?'Say yes if Claude asks':'Tap here to connect',x0+w/2,y0+136,14,GR,'center',500);g.restore();return}
 let q=0;for(const c of MU.uri)q=(q*31+c.charCodeAt(0))>>>0;const hu=q%360,X=x0+20,Y=y0+24,a=104,G=g.createLinearGradient(X,Y,X+a,Y+a);G.addColorStop(0,`hsl(${hu} 62% 52%)`);G.addColorStop(1,`hsl(${(hu+45)%360} 60% 24%)`);
 g.save();g.beginPath();g.rect(X,Y,a,a);g.clip();g.fillStyle=G;g.fillRect(X,Y,a,a);const t=muPos()/1000;for(let i=0;i<4;i++){g.fillStyle='rgba(255,255,255,'+(.10+i*.05)+')';g.beginPath();g.moveTo(X,Y+a);for(let u=0;u<=a;u+=4)g.lineTo(X+u,Y+48+i*14+Math.sin(u*.06+i*1.7+(q>>i&7)+t*(.8+i*.2))*(8-i));g.lineTo(X+a,Y+a);g.fill()}g.restore();
 const tw=w-168,line=(s,y,z,c,wt)=>{g.font=wt+' '+z+'px '+F1;const m=g.measureText(s).width,o=m>tw?Math.max(0,Math.min(m-tw,(performance.now()/1000%(m/28+4)-2)*28)):0;g.save();g.beginPath();g.rect(x0+144,y-z*1.1,tw,z*1.5);g.clip();tx(s,x0+144-o,y,z,c,'left',wt);g.restore()};
 tx(MU.play?'PLAYING ON SPOTIFY':'PAUSED ON SPOTIFY',x0+144,y0+42,11.5,GR,'left',600);line(MU.name,y0+76,28,W,700);line(MU.by,y0+101,17,'#c9cbcd',500);if(MU.dev)line(MU.dev,y0+124,12,'#8a8c8e',500);
 const f=s=>{s=Math.max(0,Math.floor(s/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')},by=y0+148;if(MU.dur){g.fillStyle='#3b3d3f';g.fillRect(x0+62,by,w-124,4);g.fillStyle='#ff7f1f';g.fillRect(x0+62,by,(w-124)*cl(muPos()/MU.dur),4);tx(f(muPos()),x0+54,by+7,12.5,'#c9cbcd','right',500);tx(f(MU.dur),x0+w-54,by+7,12.5,'#c9cbcd','left',500)}
 const cy=196;g.fillStyle=W;for(const s of[-1,1]){const c=500+s*70;g.beginPath();g.moveTo(c-s*8,cy-10);g.lineTo(c+s*7,cy);g.lineTo(c-s*8,cy+10);g.fill();g.fillRect(c+s*8-1.5,cy-10,3,20)}
 g.beginPath();g.arc(500,cy,23,0,7);g.fill();g.fillStyle='#121314';if(MU.play){g.fillRect(492,cy-9,5.5,18);g.fillRect(502.5,cy-9,5.5,18)}else{g.beginPath();g.moveTo(494,cy-10);g.lineTo(511,cy);g.lineTo(494,cy+10);g.fill()}
 g.restore()}
