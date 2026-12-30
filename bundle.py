from pathlib import Path
import base64,json,html
d=Path('public')
def uri(f,t):return 'data:'+t+';base64,'+base64.b64encode(f.read_bytes()).decode()
def read(x):return (d/x).read_text()
css=read('style.css')
for x in ['nunito.ttf','naskh.ttf','scene.svg']:css=css.replace('url('+x+')','url('+uri(d/x,'image/svg+xml' if x.endswith('svg') else 'font/ttf')+')')
audio={p.stem:uri(p,'audio/mpeg') for p in (d/'audio').glob('*.mp3')}
pics={p.stem:uri(p,'image/svg+xml') for p in (d/'pics').glob('*.svg')}
js=read('app.js').replace("'audio/'+key+'.mp3'","sounds[key]").replace("pics/'+emoji.codePointAt(0).toString(16)+'.svg","'+images[emoji.codePointAt(0).toString(16)]+'")
js=js.replace("await Promise.all(['quran','prompts'].map(x=>fetch('./'+x+'.json').then(r=>r.json())))","["+read('quran.json')+","+read('prompts.json')+"]")
js=js.replace("const response=await fetch('./api/teacher'","throw Error();const response=await fetch('./api/teacher'")
js=js.replace("let installEvent,bankRequest,maleBank,whole=true","let installEvent,bankRequest,maleBank="+read("teacher-m.json")+",whole=true").replace("if(!bankRequest)bankRequest=","if(maleBank)return Promise.resolve(maleBank);if(!bankRequest)bankRequest=")
js=js.replace('href="credits.txt"','href="#credits" onclick="dialog.close();document.querySelector(\'#credits\').open=true"'.replace("'",'&quot;'))
js=js.replace("btn('Tambaya','ask()'","btn('Taimako','ask()'").replace('Tambayi Ustaz Yahuza','Ustaz Yahuza')
a=js.index('<small>AI na');b=js.index("'+row(btn('Bayani'",a)
js=js[:a]+'<small>Zaɓi abin da kake so ka ji.</small>'+js[b:]
js=read('icons.js')+'\n;const sounds='+json.dumps(audio)+',images='+json.dumps(pics)+';\n'+js
credits='\n'.join(read(x) for x in ['credits.txt','LUCIDE.txt','OFL.txt','NUNITO.txt'])
doc=read('index.html').split('<link')[0]+'<title>Nur • Koyon Alƙur’ani</title>'+'<style>'+css+'</style></head><body>'+read('index.html').split('<body>')[1].split('</body>')[0]+'<details style="margin:20px auto 110px;width:90%" id="credits"><summary>Madogara</summary><pre style="white-space:pre-wrap;overflow-wrap:anywhere">'+html.escape(credits)+'</pre></details><script>'+js.replace('</script','<\\/script')+'</script></body></html>'
Path('Nur-Hausa.html').write_text(doc)
