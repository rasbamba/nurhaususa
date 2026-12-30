'use strict'
const APP_VERSION='1.1.0'
const $=s=>document.querySelector(s), main=$('main'), dialog=$('dialog'), audio=$('audio')
const icon=n=>n?'<i data-lucide="'+n+'"></i>':''
const btn=(label,action,ic='',style='light')=>`<button class="${style}" onclick="${action}">${icon(ic)}${label}</button>`
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const speakBtn=(id,label='Saurara')=>btn(label,`play('${id}')`,'volume-2')
const row=(s,c='')=>'<div class="row '+c+'">'+s+'</div>'
const refresh=()=>lucide.createIcons()
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i)
const letters=[...'ابتثجحخدذرزسشصضطظعغفقكلمنهويء']
const names='Alif Bā Tā Thā Jīm Ḥā Khā Dāl Dhāl Rā Zāy Sīn Shīn Ṣād Ḍād Ṭā Ẓā ʿAyn Ghayn Fā Qāf Kāf Lām Mīm Nūn Hā Wāw Yā Hamza'.split(' ')
const cues='Albasa Biri Tumatir - Jirgi - - Doki - Rago Zaki Saniya Shayi - - - - - - Fure - Kifi Littafi Mota Noma Hula Wata Yatsa -'.split(' ')
const pics=[...'🧅🐒🍅-✈--🐎-🐏🦁🐄🍵------🌷-🐟📖🚗🌱🎩🌙👆-']
const words=[...'🚪✍💡👑☀🕌☝🌅👥🔥🌍']
const readers=['Alafasy_128kbps','Husary_128kbps','Minshawy_Murattal_128kbps']
const titles=['Haruffa','Wasula','Haɗa haruffa','Kalmomi','Karatu','Haddar Alƙur’ani']
const tips=['letters','vowel','join','word','read','memo']
const tiers=['Mai sauƙi','Mai wuya','Mafi wuya']
let saved={users:[],active:-1};try{if(localStorage.nur3)saved=JSON.parse(localStorage.nur3)}catch{}
let p=saved.users[saved.active],Q,P,levels,page=0,L=0,i=0,tier=0,questions=[],qi=0,right=0,choices=[],locked=false,concealed=false,rec=null,noticeTimer,job=0,playing=false,reader=0,s=1,v=1,count=3,speed=1,remaining=0,recorder,recordURL,buffer=[],session=0
let installEvent,bankRequest,maleBank,whole=true
const fullReaders=['server8.mp3quran.net/afs','server13.mp3quran.net/husr','server10.mp3quran.net/minsh']
const fullURL=()=> 'https://'+fullReaders[reader]+'/'+String(s).padStart(3,'0')+'.mp3'
const wholeMode=()=>page===3&&whole
const installed=()=>window.matchMedia('(display-mode: standalone)').matches||navigator.standalone
if(location.protocol!=='file:'&&'serviceWorker' in navigator){
 navigator.serviceWorker.register('./sw.js').catch(()=>{})
}
window.addEventListener('beforeinstallprompt',event=>{
 event.preventDefault()
 installEvent=event
})
window.addEventListener('appinstalled',()=>{
 installEvent=null
 document.querySelector('#installNur')?.remove()
 notice('An saka Nur')
})
async function installNurApp(){
 if(installEvent){
  const ev=installEvent
  installEvent=null
  try{await ev.prompt();await ev.userChoice;return}catch{}
 }
 modal('<h2>Saka Nur a waya</h2><p><b>Android</b><br>Chrome → ⋮ → Add to Home screen → Install</p><p><b>iPhone</b><br>Safari → Share → Add to Home Screen → Add</p><small>Idan ba ka ga zaɓin ba, buɗe shafin a Chrome ko Safari.</small>')
}
function teacherVoice(){return p?.voice||saved.voice||'female'}
function loadMale(){
 if(!bankRequest)bankRequest=fetch('./teacher-m.json').then(r=>r.json()).then(data=>{maleBank=data;return data}).catch(e=>{bankRequest=null;throw e})
 return bankRequest
}
function changeVoice(value){
 stop()
 if(p)p.voice=value
 else saved.voice=value
 save()
 if(value==='male'&&!maleBank)notice('Ana shirya murya…')
 play('tip')
}
function settingsBar(){
 const male=teacherVoice()==='male'
 const install=installed()||location.protocol==='file:'?'':'<button id="installNur" class="light" onclick="installNurApp()">'+icon('download')+'Saka manhaja</button>'
 return '<div class="row settings">'+install+'<label>'+icon('audio-lines')+' Murya <select aria-label="Muryar malami" onchange="changeVoice(this.value)"><option value="female" '+(!male?'selected':'')+'>Mace</option><option value="male" '+(male?'selected':'')+'>Namiji</option></select></label></div>'
}
function showSession(){
 if(!navigator.mediaSession)return
 try{
  navigator.mediaSession.metadata=new MediaMetadata({
   title:Q[s-1].transliteration+(wholeMode()?'':' • Aya '+v),
   artist:['Mishary Alafasy','Mahmoud Al-Husary','Muhammad Al-Minshawi'][reader],
   album:'Nur • Alƙur’ani',
   artwork:[{src:new URL('nur-512.png',location.href).href,sizes:'512x512',type:'image/png'}]
  })
 }catch{}
 const actions={
  play:()=>{if(audio.paused)togglePlay()},
  pause:()=>audio.pause(),
  stop:()=>{stop();player()},
  previoustrack:()=>skip(-1),nexttrack:()=>skip(1),
  seekto:e=>seekTo(e.seekTime),
  seekbackward:e=>seekTo(audio.currentTime-(e.seekOffset||10)),
  seekforward:e=>seekTo(audio.currentTime+(e.seekOffset||10))
 }
 for(const [key,fn] of Object.entries(actions))try{navigator.mediaSession.setActionHandler(key,fn)}catch{}
}
function clearSession(){
 if(!navigator.mediaSession)return
 navigator.mediaSession.metadata=null
 navigator.mediaSession.playbackState='none'
 for(const key of ['play','pause','stop','previoustrack','nexttrack','seekto','seekbackward','seekforward']){
  try{navigator.mediaSession.setActionHandler(key,null)}catch{}
 }
}
function seekTo(t){
 if(Number.isFinite(audio.duration))audio.currentTime=Math.max(0,Math.min(audio.duration,t))
}
function timeLabel(seconds){
 return Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0')
}
function progressTime(){
 const bar=$('#seek')
 if(!bar||!audio.onended||audio.src!==fullURL()||!Number.isFinite(audio.duration))return
 bar.disabled=false
 bar.max=audio.duration
 bar.value=audio.currentTime
 $('#times').textContent=timeLabel(audio.currentTime)+' / '+timeLabel(audio.duration)
}
audio.addEventListener('timeupdate',progressTime)
audio.addEventListener('durationchange',progressTime)
for(const name of ['play','pause']){
 audio.addEventListener(name,()=>{
  if(page<2||!audio.onended||audio.src!==(wholeMode()?fullURL():verse(s,v)))return
  const active=!audio.paused
  if(navigator.mediaSession)navigator.mediaSession.playbackState=active?'playing':'paused'
  if(active!==playing){playing=active;player()}
 })
}
if('audioSession' in navigator){
 try{navigator.audioSession.type='playback'}catch{}
}

function save(){try{localStorage.nur3=JSON.stringify(saved)}catch{notice('Ba a iya adana ci gaba ba.')}}
function notice(t){clearTimeout(noticeTimer);$('#status').textContent=t;noticeTimer=setTimeout(()=>$('#status').textContent='',3500)}
function stop(){
 job++;clearSession();audio.pause();audio.onended=audio.onerror=null;playing=false
 if(rec){rec.onend=rec.onerror=rec.onresult=null;rec.abort();rec=null}
 if(recorder?.state==='recording'){session++;recorder.stop();if($('#feedback'))$('#feedback').innerHTML=''}
}
function play(...items){
 const redraw=playing&&page>=2;stop();if(redraw)player();const token=job
 async function run(){
 if(job!==token)return
 let key=items.shift()
 if(!key)return
 if(typeof key==='function'){key();return}
 const lessonAudio=!key.includes('/')&&!key.startsWith('blob:')
 if(lessonAudio&&teacherVoice()==='male'&&!maleBank){
  try{await loadMale()}catch{if(token===job)notice('Ba a samu muryar namiji ba.');return}
  if(token!==job)return
 }
 audio.src=lessonAudio?(teacherVoice()==='male'?'data:audio/mpeg;base64,'+maleBank[key]:'audio/'+key+'.mp3'):key
 audio.playbackRate=(key.includes('everyayah')||key.includes('mp3quran.net'))?speed:1
 audio.onended=run
 function failed(e){
  if(token!==job)return
  stop()
  if(key===fullURL()&&wholeMode()&&e.name!=='NotAllowedError'){
   whole=false;v=1;notice('An koma karatu aya bayan aya.');startVerse();return
  }
  notice(e.name==='NotAllowedError'?'Danna Saurara':'Ba a samu sauti ba. Duba intanet.')
  if(page>=2)player()
  if(key.includes('everyayah'))play('missing')
 }
 audio.onerror=failed
 audio.play().catch(failed)
 }
 run()
}
function verse(a,b){return 'https://everyayah.com/data/'+readers[reader]+'/'+[a,b].map(x=>String(x).padStart(3,'0')).join('')+'.mp3'}
function header(){
 $('header').innerHTML=btn('Nur','go(0)','book-open','logo')+'<nav>'+['Gida','Darussa','Maimaitawa','Sauraro'].map((n,j)=>btn(n,'go('+j+')',['house','graduation-cap','repeat-2','headphones'][j],page===j?'on':'')).join('')+'</nav>'+row(btn('<span class="hideSmall">Natsuwa</span>','focusMode()',document.body.classList.contains('focus')?'minimize':'maximize','icon')+btn(p?esc(p.name.slice(0,12)):'Shiga','profile()','user-round','light profile'))
}
function focusMode(){
 const yes=document.body.classList.toggle('focus')
 if(yes){if(page>=2){stop();player()}document.documentElement.requestFullscreen?.().catch(()=>{});modal('<h2>Natsuwa</h2><p>Kunna “Do Not Disturb” a wayarka. Ka dakatar da TikTok daga saitunan wayarka.</p>'+speakBtn('focus'));play('focus')}
 else if(document.fullscreenElement)document.exitFullscreen()
 header();refresh()
}
function modal(html){
 dialog.innerHTML='<div class="stack">'+row('<b>Ustaz Yahuza</b>'+btn('Rufe','dialog.close()','x','icon'),'spread')+html+'</div>'
 if(!dialog.open)dialog.showModal();refresh()
}
dialog.onclose=()=>{if(rec){rec.abort();rec=null}}
function profile(){
 stop()
 modal('<h2>Sunanka</h2><form class="stack" onsubmit="register(event)"><input required maxlength="35" placeholder="Suna" aria-label="Sunanka" id="name">'+row('<button type="button" class="light" onclick="hear(0)">'+icon('mic')+'Faɗi suna</button><button class="solid">Shiga →</button>')+'</form><small>A wannan na’urar kawai. Duk mai amfani da ita zai iya buɗe sunanka.</small>'+row(saved.users.map((u,j)=>btn(esc(u.name),'selectUser('+j+')','user')).join(''))+speakBtn('name'))
 play('name')
}
function register(e){
 e.preventDefault();let name=$('#name').value.trim().slice(0,35)
 if(!name)return
 let n=saved.users.findIndex(u=>u.name.toLowerCase()===name.toLowerCase())
 if(n<0)n=saved.users.push({name,level:0,pos:{},scores:{},round:{},done:{},miss:{}})-1
 selectUser(n)
}
function selectUser(n){
 p=saved.users[saved.active=n];save();dialog.close();s=p.s||1;v=p.v||1;go(0);play(p.level===6?'done':'tip2')
}
function go(n){
 stop();session++;page=n;concealed=false;header();scrollTo(0,0)
 if(n===0)home()
 else if(n===1)openLevel(p?Math.min(p.level,5):0)
 else {player();if(n===2)play('repeat')}
 refresh()
}
function home(){
 let completed=p?.level||0,total=levels.flat().length,seen=Object.keys(p?.done||{}).length
 const percent=Math.round((seen+completed*3+Object.values(p?.round||{}).reduce((a,b)=>a+b,0))/(total+18)*100)
 const msg=completed===6?'Alhamdulillah! Ka kammala darussa.':seen?'Madalla! Ka ci gaba da ƙoƙari.':'Ka yi karatu kaɗan kullum.'
 main.innerHTML=`<div class="top"><section class="hero"><span class="tag">KOYON ALƘUR’ANI • v${APP_VERSION}</span><h1>${p?'Sannu, '+esc(p.name)+'!':'Barka da zuwa!'}</h1><p>${completed===6?'Mu sake dubawa':titles[completed]+' • Darasi na '+(completed+1)}</p>${btn(completed===6?'Sake dubawa':seen?'Ci gaba':'Fara koyo','go(1)','play','')}</section>
 <section class="card center progress"><h3>Ci gabanka</h3><div class="ring" style="--p:${percent}%"><b>${percent}%</b></div><div>${completed} / 6 matakai<br><small>${seen} / ${total} katuna</small></div></section></div>
 ${settingsBar()}<div class="teacher row"><div class="badge">${icon('audio-lines')}</div><div><h3>Ustaz Yahuza Bamba</h3><p>${msg}</p></div>${speakBtn(!p?'welcome2':completed===6?'done':seen?'yes':'tip','<span class="hideSmall">Saurara</span><span class="sr">Ji</span>')}</div>
 ${row('<h2>Darussa</h2><small>Matakai 6</small>','spread')}
 <div class="grid">${levels.map((a,j)=>btn(`<span class="badge">${['ب','بَ','بـ','قَلَم',icon('book-open'),icon('brain')][j]}</span><span><b>${j+1}. ${titles[j]}</b><small>${a.length} katuna • ${j<completed?'An kammala':j===completed?'A buɗe':'A kulle'}${p?.scores[j]?' · '+p.scores[j]:''}</small></span>`+icon(j<completed?'circle-check':j===completed?'chevron-right':'lock-keyhole'),'openLevel('+j+')','','level '+(completed===j?'current':''))).join('')}</div>
 <footer>IMAM YAHUZA BAMBA • ${btn('Bayani','about()','info','icon')}</footer>`
 refresh()
}
function about(){modal('<h2>Nur v'+APP_VERSION+'</h2><p>Imam Yahuza Bamba • Ustaz Yahuza</p><p>Muryoyin darasi na kwamfuta ne. Ka tabbatar da lafazi da tajwidi wajen malami.</p><p>Alƙur’ani • <a href="credits.txt">Madogara</a></p>')}
function openLevel(n){
 if(n>(p?.level||0)){play('lock');notice('Ka fara da matakin da yake a buɗe.');return}
 if(!p){page=0;header();home();profile();return}
 stop();session++;page=1;L=n;i=p.pos[n]||0;tier=p.round[n]||0;concealed=false;header();scrollTo(0,0);lesson();explain()
}
function item(k=i){return levels[L][k]}
function say(c){return c.ref?verse(...c.ref):'a'+c.id}
function hint(c){
 if(c.id===0)return 'alif'
 if(L===0)return P['ex'+c.id]?'ex'+c.id:'approx'
 if(L===2)return c.id<=43?'long':c.id<=46?'slow':'join'
 return tips[L]
}
function explain(){
 const c=item(),keys=[tips[L]]
 if(hint(c)!==tips[L])keys.push(hint(c))
 keys.push(say(c));if(L===3)keys.push('w'+(c.id-28))
 play(...keys)
}
function picture(c){
 const emoji=L===0?pics[c.id]:L===3?words[c.id-47]:null
 if(!emoji||emoji==='-')return ''
 const label=L===0?cues[c.id]:P['w'+(c.id-28)][1]
 return btn('<img alt="" src="pics/'+emoji.codePointAt(0).toString(16)+'.svg">'+label,`play('${L===0?hint(c):'w'+(c.id-28)}')`,'volume-2','cue')
}
function studyTop(title,pos,total){
 return row(btn('Gida','go(0)','arrow-left','outline')+'<h2>'+title+'</h2><b>'+pos+' / '+total+'</b>','spread')+'<div class="track"><div style="width:'+100*pos/total+'%"></div></div>'
}
function lesson(){
 const c=item(),last=i===levels[L].length-1
 main.innerHTML='<section class="study center">'+studyTop(titles[L],i+1,levels[L].length)+
 '<div class="card stack">'+row(btn('Ustaz Yahuza','explain()','volume-2')+btn('Tambaya','ask()','message-circle','outline'))+
 (c.ref?'<h3>'+Q[c.ref[0]-1].transliteration+' • '+c.ref[1]+'</h3>':'')+
 (L===2&&c.id>=47?'<div class="arabic" lang="ar">'+[...norm(c.text)].join(' + ')+'</div>':'')+
 '<div lang="ar" class="arabic '+(L<4?'big':'')+'">'+(concealed?'•••':c.text)+'</div>'+
 (L===0?'<h2>'+names[c.id]+'</h2>':'')+picture(c)+
 row(btn('Saurara','play(say(item()))','play','solid')+btn('Sau 3','play(...Array(3).fill(say(item())))','repeat')+
 (L===5?btn(concealed?'Nuna':'Ɓoye','concealed=!concealed;lesson()','eye'):'')+btn('Muryata','capture()','mic','outline'))+
 '<div id="feedback"></div></div>'+
 row((i?btn('Baya','move(-1)','arrow-left','outline'):'')+btn(last?'Fara jarrabawa':'Gaba','move(1)',last?'clipboard-check':'arrow-right','solid'),'spread')+'</section>'
 refresh()
}
function move(d){
 if(d>0)p.done[L+'-'+i]=true
 stop();session++;concealed=false
 if(i+d>=levels[L].length){save();begin();return}
 i+=d;p.pos[L]=i;save();lesson();play(say(item()),...(L===0||L===3?[L===0?hint(item()):'w'+(item().id-28)]:[hint(item())]))
}
function shuffle(a){a=[...a];for(let j=a.length-1;j>0;j--){let x=Math.floor(Math.random()*(j+1));[a[j],a[x]]=[a[x],a[j]]}return a}
function begin(){
 stop();right=qi=0
 questions=shuffle(levels[L].filter(c=>L!==5||tier!==2||c.ref[1]>1)).sort((a,b)=>(p.miss[b.text]||0)-(p.miss[a.text]||0)).slice(0,3+tier)
 question()
}
function question(){
 locked=false;const c=questions[qi]
 choices=shuffle([c,...shuffle(levels[L].filter(x=>x.text!==c.text)).slice(0,1+tier)])
 main.innerHTML='<section class="study center">'+studyTop(tiers[tier],qi+1,questions.length)+'<div class="card stack"><h2>'+(L===5&&tier===2?'Wace aya ce ta gaba?':'Wanne ne ka ji?')+'</h2>'+row(btn('Sake ji','promptQuiz()','volume-2','solid'))+row(choices.map((x,j)=>btn('<span lang="ar">'+x.text+'</span>','answer('+j+')','','arabic '+(L>=4?'verse':''))).join(''),'options')+'<div id="feedback"></div></div>'+row(btn('Darasi','openLevel(L)','book-open','outline'))+'</section>'
 refresh();promptQuiz()
}
function promptQuiz(){const c=questions[qi];if(L===5&&tier===2)play('last',verse(c.ref[0],c.ref[1]-1));else play(tier?'again':'quiz',say(c))}
function answer(j){
 if(locked)return;locked=true
 const c=questions[qi],ok=choices[j]===c
 if(ok)right++
 p.miss[c.text]=ok?0:(p.miss[c.text]||0)+1;save()
 document.querySelectorAll('.options button').forEach((el,k)=>{el.disabled=true;el.classList.add(choices[k]===c?'correct':k===j?'wrong':'other')})
 $('#feedback').innerHTML=row('<h3>'+(ok?'Madalla!':'Sake gwadawa')+'</h3>'+btn('Gaba','advance()','arrow-right','solid'));refresh();play(ok?'yes':'no',say(c))
}
function advance(){
 if(++qi<questions.length){question();return}
 const pass=right>=Math.ceil(questions.length*.8),final=pass&&tier===2
 if(pass){tier=final?0:tier+1;if(L===p.level){p.round[L]=tier;if(final){p.level++;p.scores[L]='✓ 3/3';p.pos[L]=0}}}
 save()
 main.innerHTML='<section class="study card center stack"><h1>'+right+' / '+questions.length+'</h1><h2>'+(pass?'Masha Allah!':'Ka yi ƙoƙari')+'</h2>'+row(final?btn(L===5?'Gida':'Darasi na gaba',L===5?'go(0)':'openLevel(L+1)','arrow-right','solid'):btn(pass?tiers[tier]:'Sake gwadawa','begin()','refresh-cw','solid'))+row(btn('Sake dubawa','p.pos[L]=0;openLevel(L)','book-open'))+'</section>'
 refresh();play(final&&L===5?'done':pass?'passq':'fail')
}
function select(label,arr,val,change,rate=false){
 return `<select aria-label="${label}" onchange="${rate?'speed=+this.value;audio.playbackRate=speed':'stop();session++;'+change+';player()'}">${arr.map(([k,t])=>`<option value="${k}" ${k===val?'selected':''}>${t}</option>`).join('')}</select>`
}
function player(){
 const a=Q[s-1],practice=page===2
 if(p){p.s=s;p.v=v;save()}
 const full=wholeMode()
 main.innerHTML='<section class="study center stack">'+row('<h2>'+(practice?'Maimaitawa':'Sauraron Alƙur’ani')+'</h2>'+speakBtn(practice?'repeat':'listen','Bayani'),'spread')+
 row(select('Sura',Q.map(x=>[x.id,x.id+'. '+x.transliteration+' • '+x.name]),s,'s=+this.value;v=1')+
 (practice?'':select('Yanayin karatu',[[1,'Sura gaba ɗaya'],[0,'Aya bayan aya']],+whole,'whole=!!Number(this.value)'))+
 (full?'':select('Aya',a.verses.map(x=>[x.id,'Aya '+x.id]),v,'v=+this.value'))+
 select('Makaranci',[[0,'Alafasy'],[1,'Al-Husary'],[2,'Al-Minshawi']],reader,'reader=+this.value'))+
 (full?'<div class="card stack"><h3>'+a.transliteration+'</h3><div lang="ar" class="arabic">'+a.name+'</div><small>Za ka iya kashe allon waya bayan ka danna Kunna.</small><input type="range" id="seek" aria-label="Lokacin sauraro" disabled min="0" value="0" step="0.5" oninput="seekTo(+this.value)"><div id="times">0:00</div>':
 '<div class="card stack"><h3>'+a.transliteration+' • '+v+' / '+a.total_verses+'</h3><div lang="ar" class="arabic">'+(concealed?'•••':a.verses[v-1].text)+'</div>')+
 row(btn('Baya','skip(-1)','skip-back','outline')+btn(playing?'Dakata':'Kunna','togglePlay()',playing?'pause':'play','solid')+btn('Gaba','skip(1)','skip-forward','outline'))+
 row(select('Sauri',[[.75,'0.75×'],[1,'1×'],[1.25,'1.25×']],speed,'speed=+this.value',true)+
 (practice?select('Sau nawa',[1,3,5,10].map(n=>[n,'Sau '+n]),count,'count=+this.value'):'')+
 (full?'':btn(concealed?'Nuna':'Ɓoye','concealed=!concealed;player()','eye')))+
 (practice?'<hr>'+row(btn('Gwada karatu','hear(1)','mic','solid')+btn('Muryata','capture()','audio-lines')+btn('Umarni','hear(2)','speech','outline'))+'<div id="feedback"></div><small>Gaba • Baya • Maimaita • Tsaya</small><p class="muted">Gwajin kalmomi kawai. Malami ya duba tajwidi.</p>':'')+
 '</div></section>';refresh();progressTime()
}
function skip(d){
 stop();session++
 if(wholeMode()){s=(s-1+d+114)%114+1;v=1;startVerse();return}
 v+=d
 if(v>Q[s-1].total_verses){if(s<114){s++;v=1}else v--}
 if(v<1){if(s>1){s--;v=Q[s-1].total_verses}else v=1}
 player();startVerse()
}
function togglePlay(){
 if(playing){audio.pause();playing=false;player();return}
 if(audio.src===(wholeMode()?fullURL():verse(s,v))&&audio.paused&&!audio.ended&&audio.onended){
 playing=true;player();audio.play().catch(()=>{stop();player()})
 }else startVerse()
}
function startVerse(){
 if(wholeMode()){
  play(fullURL(),()=>{stop();player()})
  showSession();playing=true;player();return
 }
 remaining=page===2?count:1
 function run(){
 play(verse(s,v),()=>{
 if(--remaining>0){run();return}
 if(page===3&&v<Q[s-1].total_verses){v++;run();return}
 stop();player()
 })
 showSession();playing=true;player()
 }
 run()
}
function norm(x){
 return x.replace(/([هذل])َ?ٰ/g,'$1ا').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/[^ء-ي ]/g,'').trim().replace(/ +/g,' ')
}
function score(ref,said){
 const a=norm(ref).split(' '),b=norm(said).split(' ')
 let prev=range(0,b.length)
 a.forEach((w,i)=>{const cur=[i+1];b.forEach((x,j)=>cur.push(Math.min(cur[j]+1,prev[j+1]+1,prev[j]+(w!==x?1:0))));prev=cur})
 return Math.round(100*(1-prev[b.length]/Math.max(a.length,b.length)))
}
function feedback(html){
 let el=$('#feedback')||$('#voiceNote')
 if(el){el.innerHTML=html;refresh()}else notice('Makirufo…')
}
function hear(mode){
 stop();if(page>=2)player()
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition
 const error=()=>{const t='Ba a ji ba. Duba izinin makirufo ko rubuta da hannu.';if(dialog.open)dialog.querySelector('small').textContent=t;else feedback('Ba a ji ba. Duba makirufo ko gwada “Muryata”.');play('retry')}
 if(!SR)return error()
 let r=rec=new SR();r.lang=mode===1?'ar-SA':'ha-NG';r.continuous=false
 if(dialog.open)dialog.querySelector('small').textContent='Ina sauraro…';else feedback('Ina sauraro…')
 r.onerror=error
 r.onresult=e=>{
 let t=e.results[0][0].transcript.trim()
 rec=null
 if(mode===0||mode===3){$(mode===0?'#name':'#query').value=t;dialog.querySelector('small').textContent='Ka duba rubutun.';return}
 if(mode===2){
 t=t.toLowerCase()
 if(t.includes('gaba'))skip(1)
 else if(t.includes('baya'))skip(-1)
 else if(t.includes('maimaita'))startVerse()
 else if(t.includes('tsaya')){stop();player()}
 else error()
 return
 }
 const result=score(Q[s-1].verses[v-1].text,t)
 feedback('<h2>'+result+'% • Daidaiton kalmomi</h2><p dir="rtl" lang="ar">'+esc(t)+'</p>')
 play(result===100?'yes':'review')
 }
 try{r.start()}catch{error()}
}
async function capture(){
 if(recorder?.state==='recording'){recorder.stop();return}
 stop();if(page>=2)player()
 const id=++session
 let stream
 try{
 stream=await navigator.mediaDevices.getUserMedia({audio:true})
 if(session!==id){stream.getTracks().forEach(x=>x.stop());return}
 const r=recorder=new MediaRecorder(stream),chunks=[]
 r.ondataavailable=e=>chunks.push(e.data)
 r.onstop=()=>{
 stream.getTracks().forEach(x=>x.stop())
 if(id!==session)return
 if(recordURL)URL.revokeObjectURL(recordURL)
 recordURL=URL.createObjectURL(new Blob(chunks,{type:r.mimeType}))
 feedback(row(btn('Ji muryata','play(recordURL)','play')+btn('Ji malami','play(page===1?say(item()):verse(s,v))','volume-2')))
 play(recordURL)
 }
 r.start();feedback(btn('Tsaya','capture()','square','solid'))
 setTimeout(()=>{if(r.state==='recording')r.stop()},60000)
 }catch{stream?.getTracks().forEach(x=>x.stop());feedback('Bada izinin makirufo. Yi amfani da HTTPS.')}
}
function ask(){
 stop()
 modal('<h2>Tambayi Ustaz Yahuza</h2><small>AI na iya yin kuskure. Kada ka tura bayanan sirri.</small><input id="query" placeholder="Tambayarka…" maxlength="200">'+row(btn('Faɗa','hear(3)','mic')+btn('Tambaya','sendQuestion()','send','solid'))+'<div id="response"></div>'+row(btn('Bayani','explain()','volume-2')+btn('Maimaita','play(say(item()))','repeat')+speakBtn('aboutmic','Makirufo')))
}
async function sendQuestion(){
 let query=$('#query').value.trim(),out=$('#response')
 if(!query)return
 out.textContent='Ana shiryawa…'
 try{
 const response=await fetch('./api/teacher',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query,voice:teacherVoice(),lesson:titles[L],card:item().text})})
 if(!response.ok)throw Error()
 const a=await response.json()
 if(!out.isConnected||!dialog.open)return
 out.textContent=a.text
 if(a.sound)play('data:audio/mp3;base64,'+a.sound)
 }catch{out.textContent='Ba a haɗa AI ba. '+P[hint(item())][1];explain()}
}
async function init(){
 ;[Q,P]=await Promise.all(['quran','prompts'].map(x=>fetch('./'+x+'.json').then(r=>r.json())))
 const cards=(a,b)=>range(a,b).map(id=>({id,text:id<29?letters[id]:P['a'+id][1]}))
 const suras=ns=>ns.flatMap(n=>Q[n-1].verses.map(x=>({ref:[n,x.id],text:x.text})))
 levels=[cards(0,28),cards(29,40),cards(41,48),cards(47,57),suras([1]),suras([112,113,114])]
 s=p?.s||1;v=p?.v||1;if(teacherVoice()==="male")loadMale().catch(()=>{});go(0)
}
init().catch(e=>{console.error(e);main.textContent='Duba intanet ka sake buɗewa.'})
