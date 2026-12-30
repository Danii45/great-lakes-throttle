import base64,os,shutil,glob
a=open('a.html').read();js='\n'.join(open(f).read() for f in ['j1.js','j2.js','j3.js','j4.js','j5.js','craft.js','jw.js','jr.js','jm.js','jg.js','jn.js','jb.js','j6.js'])
has=os.path.exists('ski.glb')
js=js.replace('/*SKI*/',open('ski.js').read() if has else '')
h=a.replace('/*JS*/',js);os.makedirs('pub',exist_ok=True)
A={}
for k in ['ontario','niagara','simcoe','tobermory','bluffs','credit','barrie','keswick','holland']:
    for n in (f'land_{k}.png',f's_{k}.jpg'):shutil.copy('map/'+n,'pub/'+n);A[n]='image/'+('png' if n[-1]=='g' and 'png' in n else 'jpeg')
if os.path.exists('weather.bin'):shutil.copy('weather.bin','pub/weather.bin');A['weather.bin']='application/octet-stream'
if has:shutil.copy('ski.glb','pub/ski.glb');A['ski.glb']='application/octet-stream'
open('pub/index.html','w').write(h)
D='window.ASSET={'+','.join(f"'{n}':'data:{t};base64,{base64.b64encode(open('pub/'+n,'rb').read()).decode()}'" for n,t in A.items())+'};'
i=h.index('<canvas id="gl">');m=h.index('<script src=');
g=h[:m]+'<script>'+D+'</script>\n'+h[m:]
open('standalone.html','w').write('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'+g[:i]+'</head><body>'+g[i:]+'</body></html>')
print(os.path.getsize('standalone.html'))
