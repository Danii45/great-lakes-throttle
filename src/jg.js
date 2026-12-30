/* ---------- tilt steering: how far the phone's right edge dips below level, in any way it is held ---------- */
const TL={want:false,on:false,seen:0,v:0,raw:0,zero:null,perm:''};
function tiltEv(e){if(e.beta==null||e.gamma==null)return;const b=e.beta*PI/180,g=e.gamma*PI/180,ux=-Math.cos(b)*Math.sin(g),uy=Math.sin(b),a=(screen.orientation?.angle??window.orientation??0)*PI/180;
 TL.raw=Math.asin(cl(-(ux*Math.cos(a)-uy*Math.sin(a)),-1,1))*180/PI;const n=performance.now(),dt=Math.min(.1,(n-(TL.seen||n))/1000);TL.seen=n;
 if(TL.zero==null)TL.zero=cl(TL.raw,-10,10);const d=TL.raw-TL.zero,m=cl((Math.abs(d)-2)/24);TL.v+=(Math.sign(d)*Math.pow(m,1.25)-TL.v)*(1-Math.exp(-dt/.06))}
function tiltSay(s){$('tls').textContent=s||(TL.on?'On. Tilt your phone left and right to steer.':TL.want?'On. It starts when you press '+$('go').textContent+'.':'Tilt your phone left and right to steer.');$('tl').textContent=TL.want?'Turn off':'Turn on'}
function tiltOff(s){TL.want=TL.on=false;TL.v=0;removeEventListener('deviceorientation',tiltEv);document.body.classList.remove('tilt');store.set('tilt',0);tiltSay(s)}
const TLNO=WEB?'No motion data came from this device.':'Tilt does not work inside the Claude app. Open this game in your phone\'s web browser, like Safari or Chrome.';
// called straight from a tap: iPhones only ask for motion access then
async function tiltStart(){if(!TL.want)return;TL.zero=null;if(TL.on)return;const D=window.DeviceOrientationEvent;if(!D){tiltOff('This device has no motion sensor.');return}
 try{if(D.requestPermission&&await D.requestPermission()!=='granted'){tiltOff('Motion access was turned down. Press Turn on to try again.');riding&&toast('Tilt steering is off');return}}catch(e){tiltOff(WEB||TL.perm==='granted'?'Your phone did not allow motion access. Close this tab, open the game again and press Turn on.':TLNO);riding&&toast('Tilt steering is off');return}
 if(!TL.want)return;TL.seen=0;TL.on=true;addEventListener('deviceorientation',tiltEv);document.body.classList.add('tilt');tiltSay();setTimeout(()=>{if(TL.on&&!TL.seen){tiltOff(TL.perm==='granted'?'No motion data came from this device.':TLNO);riding&&toast('Tilt steering is not available here')}},1500)}
async function tiltTap(){if(TL.want){tiltOff();return}TL.want=true;if(WEB||TL.perm==='granted'){store.set('tilt',1);tiltStart();return}
 tiltSay('Say yes if Claude asks.');store.set('tilt',1);const q=await Promise.race([Promise.resolve(window.claude?.use?.('permissions')).catch(()=>null),new Promise(r=>setTimeout(r,8000,null))]);let s='unavailable';try{s=(await q?.request(['motion']))?.motion||s}catch(e){}TL.perm=s;
 if(s==='granted')tiltStart();else tiltOff(s==='denied'?'Motion access was turned down. You can allow it in this game\'s Permissions menu.':TLNO)}
function tiltInit(){$('tlr').hidden=!TOUCH;$('tl').onclick=tiltTap;tiltSay();if(WEB){if(store.get('tilt')){TL.want=true;tiltSay()}return}if(TOUCH)(async()=>{const q=await window.claude?.use?.('permissions');TL.perm=await q?.state?.('motion')||'unavailable';if(store.get('tilt')){if(TL.perm==='granted'){TL.want=true;tiltSay()}else store.set('tilt',0)}})().catch(()=>{})}
