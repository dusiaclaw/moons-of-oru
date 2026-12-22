s=open('src/shell.html').read()
s=s.replace('/*ENGINE*/',open('src/engine.js').read()).replace('/*UI*/',open('src/ui.js').read())
open('index.html','w').write(s);print(len(s))
