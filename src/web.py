import os,shutil,subprocess
subprocess.run(['python3','build.py'],check=True)
D='/home/claude/great-lakes-throttle';o=open('pub/index.html').read()
assert 'const WEB=/*WEB*/false;' in o
o=o.replace('const WEB=/*WEB*/false;','const WEB=true;')
i=o.index('<title>');j=o.index('<style>')
head='<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n<meta name="description" content="A realistic jet ski and jet boat game on Lake Ontario, the Niagara River, Lake Simcoe, the Holland River and Tobermory, with real satellite maps and real weather. Ride with friends.">\n<meta name="theme-color" content="#0c1a26">\n<title>Great Lakes throttle</title>\n<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Saira+Condensed:wght@500;600;700&family=Saira:wght@400;500;600;700&display=swap">\n<style>*,:before,:after{box-sizing:border-box}body{margin:0}[hidden]{display:none!important}</style>\n'
k=o.index('</style>',j)+8
body=o[k:]
os.makedirs(D,exist_ok=True)
open(D+'/index.html','w').write(head+o[j:k]+'\n</head>\n<body>'+body+'\n</body>\n</html>\n')
for f in os.listdir('pub'):
    if f!='index.html':shutil.copyfile('pub/'+f,D+'/'+f)
shutil.copyfile('firebase.js',D+'/firebase.js');open(D+'/.nojekyll','w').close()
