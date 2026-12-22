"""Builds index.html from src/, with the pictures embedded."""
import base64,re
s=open('src/shell.html').read()
s=re.sub(r'\{\{(\w+)\}\}',lambda m:'data:image/webp;base64,'+base64.b64encode(open(f'src/img/{m[1]}.webp','rb').read()).decode(),s)
s=s.replace('/*ENGINE*/',open('src/engine.js').read()).replace('/*UI*/',open('src/ui.js').read())
open('index.html','w').write(s);print(len(s))
