const main=document.querySelector('main'),d=document.querySelector('dialog')
const blank=()=>({wins:groups.map(()=>0),h:5,tips:{},part:{},sound:false})
let save=blank(),temp=false,qa=false,B=0,L=0,K=0,p,w,moves=[],timer,phase='',slow=false,clock=0,ac
try{
 if(localStorage.yard3)Object.assign(save,JSON.parse(localStorage.yard3))
 else if(localStorage.brainyard){
 const old=JSON.parse(localStorage.brainyard);save.wins[0]=old.done;save.h=old.h
 ;[1,16,2,3,17,16,16,16,16].forEach((b,i)=>{if(old.stars.includes(i))save.wins[b]++})
 save.wins[4]=old.rings?.length||0
 }
}catch{temp=true}
save.wins=groups.map((_,i)=>save.wins[i]||0)
const arcade=b=>b>0&&(b<16||b>=28&&b<36)
const section=b=>arcade(b)?1:16
const ordered=first=>groups.map((g,b)=>b).filter(b=>b&&section(b)===first).sort((a,b)=>groups[a].lock-groups[b].lock)
function cover(b){
 return b>=36?'background-image:url(atlas.webp);background-size:200% 300%;background-position:'+((b-36)%2*100)+'% '+(Math.floor((b-36)/2)*50)+'%':'background-position:'+((b-16)%3*50)+'% '+(Math.floor((b-16)/3)*100/3)+'%'
}
function persist(){if(!qa)try{localStorage.yard3=JSON.stringify(save)}catch{temp=true}}
const btn=(label,fn,style='')=>'<button class="'+style+'" '+(fn?'onclick="'+fn+'"':'disabled')+'>'+label+'</button>'
const total=()=>save.wins.reduce((a,b)=>a+b,0)
function tone(freq){chime(freq)}
function draw(s){
 main.innerHTML='<article>'+s+'</article>'
 const place=main.querySelector('.ribbon+h2')||main.querySelector('header')||main.querySelector('h2')
 if(place)place.after(buddyEl)
 else main.firstElementChild.prepend(buddyEl)
 if(!qa&&main.querySelector('#timeLeft'))tick()
}
function pop(title,body,fn,label){if(!qa)haltClock();d.innerHTML='<h2>'+title+'</h2>'+body+btn(label,'d.close();'+fn,'go');d.showModal();if(w?.done||title==='Event complete!')flourish()}
function head(title,back='home()'){return '<header class=row>'+btn('‹ Back',back)+'<small>'+title+'</small><span>💡 '+save.h+'</span></header>'}
function home(){
 if(!qa)haltClock()
 clearTimeout(timer);clock=0;d.close();speech(total()?'You’ve solved '+total()+' puzzles!':'Let’s solve the first puzzle!')
 let n=save.wins[0],next=groups.filter(g=>g.lock>n).sort((a,b)=>a.lock-b.lock)[0]
 const ends=[13,30,49,71,89,113,134,157,183,200,227,258,286,319,350],ch=n===350?14:ends.findIndex(x=>x>n)
 const chapter=['Welcome, Genius','Think Again','Something Seems Off','Trust Issues','Mind the Details','Question Everything','Beyond Logic','Brain Overload','The Impossible Room','The Final Thought','Above the Clouds','The Glass Orchard','Cross Currents','Starlight Station','The Sky Crown'][ch]
 const last=ends[ch-1]||0
 const openCount=i=>ordered(i).filter(b=>n>=groups[b].lock).length
 draw(`<div class="ribbon">✦ &nbsp; Chapter ${ch+1} &nbsp; ✦</div>
 <h2>${chapter}</h2>
 <div class=journey title="Main campaign"><div class=track><i style="width:${n/3.5}%"></i></div><span>${n} / 350</span></div>
 <button class=go onclick="start(0,${n%350})">${icon('play')}${n===350?'Replay campaign':'Play level '+(n+1)}</button>
 <div class="row routes">
 <button class=arcade onclick="list(1)"><span>Arcade<small>${openCount(1)} / 23 open</small></span></button>
 <button class=stories onclick="list(16)"><span>Stories<small>${openCount(16)} / 18 open</small></span></button></div>
 <div class=extras><button onclick="market()">🛍 Shop &nbsp; ${coin(balance())}</button><button onclick="eventsView()">🎁 Events ${readyCount()?'<em>'+readyCount()+'</em>':''}</button></div>
 <section class=links>
 <button onclick="map(0)">${icon('map')}Level map</button><button onclick="collection()">${icon('cup')}${total()} / 1511</button><span>${icon('bulb')}${save.h}</span></section>
 ${next?'<footer>Next up &nbsp; · &nbsp; '+next.name+' after level '+next.lock+'</footer>':''}
 <button class="plain" onclick="auditMenu()">${temp?'Session only · ':''}Game checks</button>`)
 main.insertAdjacentHTML('afterbegin','<img class=brand src="logo.webp" alt="Brainyard">');showSong()
}
const badges='🧠 🔍 🧩 🟣 ⚡ 🧪 🔢 🌀 🟩 ♟️ ✏️ 🌈 📦 🖼️ 🧱 🔑 🐾 🏝️ 🤖 🧙 👻 ⏳ 👑 🚀 🧀 🎪 📚 🐧 🚰 📦 🎨 🔄 🔢 🐸 👑 🎈 🐙 🧁 🐉 🏺 🚂'.split(' ')
function collection(){draw(head('Collection')+'<h2>'+total()+' of 1511</h2>'+honorList())}
function list(first){
 draw(head(first===1?'Arcade':'Storybook')+'<h2>'+(first===1?'Puzzle boxes':'Story adventures')+'</h2><div class=list>'+ordered(first).map(b=>{let g=groups[b]
 let open=g.lock<=save.wins[0];return btn((arcade(b)?'<b>'+badges[b]+'</b>':'<i class=portrait style="'+cover(b)+'"></i>')+'<span>'+g.name+'<small>'+(open?save.wins[b]+' / '+g.levels.length:'Finish main level '+g.lock)+'</small></span>'+(open?'›':'🔒'),open?'map('+b+')':'',open?first===1?'mint':'pink':'')}).join('')+'</div>')}
function map(b){
 if(!qa){haltClock();persist()}
 clearTimeout(timer);clock=0
 let g=groups[b],n=save.wins[b]
 draw(head('Level map',b?'list('+(section(b))+')':'home()')+'<h2>'+g.name+'</h2><small>'+n+' / '+g.levels.length+'</small><div class=scroller><div class="grid map" style="--n:5">'+g.levels.map((v,i)=>'<button style="--bg:'+(i<n?'#98deb5':i===n?'#ffca44':'#eee0c2')+'" '+(i<=n?'onclick="start('+b+','+i+')"':'disabled')+'>'+(i+1)+(save.best?.[b+'-'+i]?'<b class=record>'+'★'.repeat(save.best[b+'-'+i])+'</b>':'')+'<span class=mapPrice>✦ '+rewardTotal(b,i)+'</span></button>').join('')+'</div></div>')
 let el=document.querySelector('.scroller');el.scrollTop=Math.max(0,Math.floor(n/5)-1)*el.firstChild.clientWidth/5
}
const level=()=>groups[B].levels[L],key=()=>[B,L,K].join('-')
function start(b,l){
 if(groups[b].lock>save.wins[0]||l>save.wins[b])throw Error('Locked')
 B=b;L=l;speech((l<save.wins[b]?'Replay':'Level')+' reward · '+rewardTotal(b,l)+' coins!');K=Math.min(level().parts.length-1,save.part[b+'-'+l]||0);if(!qa)beginRun();reset()
}
function reset(relax=!prefs.timed){
 if(!qa)haltClock()
 guide=false;clearTimeout(timer);clock=0;slow=relax;p=level().parts[K];w=fresh(p);moves=[];phase=p.t==='memory'?'study':'';paint()
 if(!qa)tick()
}
function undo(){
 if(!moves.length)return
 moves.pop();w=fresh(p);for(let j of moves)play(p,w,j);paint()
}
const colors=['#ffad91','#94d4ff','#ffda69','#cdb1ff','#91e0ae','#f4a9d1','#abd9cc','#e1ca89']
function grid(){
 const {n,t,s}=p,{a,marks:m,path}=w
 if(['ring','water'].includes(t))return '<div class=poles>'+a.map((z,i)=>btn([...z].map(c=>'<i class='+c+'>'+c+'</i>').join('')+'<small>'+(i+1)+'</small>','tap('+i+')','cell pole '+t+(w.sel===i||guide&&p.s[moves.length]===i?' on':''))).join('')+'</div>'
 const wet=t==='pipes'?watered(a,n):null
 let html=p.ref?'<div class="grid ref" style="--n:'+n+'">'+p.ref.map(x=>'<span>'+(t==='space'?x?'🟧':'▫️':x)+'</span>').join('')+'</div>':''
 html+='<div class="grid '+t+'" style="--n:'+(n+Number(t==='non'))+'">'
 if(p.cols)html+='<span></span>'+p.cols.map(c=>'<span>'+c.join('<br>')+'</span>').join('')
 a.forEach((x,i)=>{
 if(p.rows&&i%n===0)html+='<span>'+p.rows[i/n].join(' ')+'</span>'
 let bg=path.includes(i)||m[i]?'#91deba':'#fffaf0',label=x,cls='cell'
 if(t==='non'||t==='space'){label=m[i]?'◆':'';if(m[i])bg='#72b8dc'}
 if(t==='rect'&&m[i])bg=colors[(m[i]-1)%8]
 if(t==='ice'){bg=x?'#59809e':'#bcefff';label=i===w.pos?p.hero||'🐧':i===p.goal?'⭐':x?'🪨':'❄';cls+=' ice'}
 if(t==='crates'){let goal=p.goals.includes(i);bg=x?'#557552':goal?'#ffca50':'#ffe0aa';label=i===w.pos?'🦊':w.boxes.includes(i)?goal?'✅':'📦':x?'🌲':goal?'🎯':''}
 if(t==='pipes'){bg=wet.has(i)?'#a3e9fa':'#ddd6c5';label='';cls+=' pipe';for(let j=0;j<4;j++)if(x&(1<<j))label+='<i style="transform:rotate('+j*90+'deg)"></i>';label+='<em>'+(i===0?'💧':'')+'</em>'}
 if(t==='paint'){bg=colors[x];label='●◆▲■♥✦'[x];if(!i)cls+=' origin'}
 if(t==='turn'){bg=x===i+1?'#a9e7ac':'#ffdb88';if(i%n<n-1&&i<n*(n-1))label+='<sup>↻</sup>'}
 if(t==='mini'){label=x||'';bg=p.a[i]?'#a5d9e8':'#fffaf0';cls+=' sudoku'}
 if(t==='jump'){label=x?'🐸':'◉';bg=x?'#8cdc98':'#acf0ea';cls+=' lily'}
 if(t==='queens'){bg=x?'#65795d':'#b9e8a2';label=x?'🪨':m[i]?'👑':''}
 if(t==='ink')label='<span style="color:'+['brown','navy','green','purple'][i]+'">'+x+'</span>'
 if(t==='cross'||t==='flip'){label=x?'☀️':'○';bg=x?'#ffe181':'#e3e1eb'}
 if(t==='path'){label=!x?'':m[i]|| (i===s[0]?'⭐':i===s.at(-1)?'🏁':'•');if(!x)cls+=' rock'}
 if(t==='slide'&&!x){label='';bg='#dac6aa'}
 if(t==='flow'&&(m[i]||x)){bg=colors[(m[i]||x).charCodeAt(0)-65];label=x||'•'}
 if(t==='quick'&&s[path.length]===i){bg='#ffcf40';cls+=' sel'}
 if(B===0&&t==='seq'&&L===7&&i===0&&path.length)label='🌙'
 if(B===16&&!L&&i===3&&path.length<2)label='✨'
 html+='<button class="'+cls+(w.sel===i||guide&&p.s[moves.length]===i?' sel':'')+'" aria-label="Tile '+(i+1)+' '+String(label).replace(/<[^>]*>/g,'')+'" style="--bg:'+bg+'" onclick="tap('+i+')">'+label+'</button>'
 })
 return html+'</div>'
}
function paint(msg=''){
 let v=level(),t=p.t,g=groups[B],text=p.c||'',steps=v.parts.length
 if(t==='ice'||t==='crates')text+='<small>Swipe · Tap · Arrow keys</small>'
 if(phase==='study')text='<h2>'+p.s.map(i=>p.a[i]).join(' ')+'</h2>'+btn('Hide & play','phase=String();paint()','ready mint')
 if(phase==='timeout')text=btn('Retry stage','reset()','mint')+btn('Play untimed','reset(true)','plain')
 let trail=['ink','seq','sum','memory'].includes(t)?w.path.map(i=>p.a[i]).join(' › '):''
 draw(head((B?g.name:'Campaign')+' · '+(L+1),'map('+B+')')+rewardBar()+timeBar()+(v.line?'<div class=art style="'+cover(B)+'"></div><div class=line>'+(B>=36?v.line:scenes[B-16][L])+'</div>':'')+(v.mark?'<div class=line>Picnic basket · '+v.mark+'</div>':'')+(steps>1?'<small>Stage '+(K+1)+' / '+steps+'</small>':'')+'<h2>'+p.q+'</h2>'+text+(['ice','jump','pipes','mini','turn','queens','paint','crates','path','flow','rect','flip','slide','non','water','ring','space'].includes(t)?'<footer>'+p.h+'</footer>':'')+(phase?'':grid())+'<div id=note aria-live=polite>'+(msg||trail|| (t==='quick'&&!slow?'Follow the yellow outline':''))+'</div><div class=row>'+btn('↶ Undo',moves.length&&!phase?'undo()':'')+btn('Restart','reset()')+btn(save.tips[key()]>=3||!save.h||p.t==='quick'?'💡 Help':'💡 −1','hint()','mint')+'</div>'+(t==='quick'&&!slow?btn('No timer','reset(true)','plain'):''))
}
function tap(i){
 if(!qa)tick()
 if(phase||w.done)return
 if(guide&&p.s[moves.length]!==i){if(!qa)run.errors++;paint('Tap the highlighted tile.');speech('Try the glowing tile.');petMood('oops');return}
 const landed=p.t==='crates'?w.boxes.filter(x=>p.goals.includes(x)).length:0
 if(!play(p,w,i)){if(!qa)run.errors++;tone(190);paint(prefs.coach?encouragement():'Try another tile.');petHelp();petMood('oops');return}
 moves.push(i)

 if(!w.done){tone(440);paint();petMove(landed);return}
 if(!qa)haltClock()
 clearTimeout(timer);clock=0;tone(830)
 const v=level(),g=groups[B],id=B+'-'+L
 const earned=creditBoard(B,L,K),amount=rewardTotal(B,L)
 if(K+1<v.parts.length){K++;speech('Stage '+K+' clear! +'+earned+' coins');persist();if(qa)reset();else stageBreak(earned)
 return}
 delete save.part[id]
 let first=save.wins[B]===L,prize=0,copy=v.end||'Nicely solved!'
 if(first){
 let n=++save.wins[B]
 if(B===0){
 let u=groups.find(x=>x.lock===n)
 if(u)copy='Unlocked · '+u.name
 if([13,30,49,71,89,113,134,157,183,200,227,258,286,319,350].includes(n))prize=3
 }else prize=Number(n%5===0)+(n===g.levels.length?(arcade(B)?5:8):0)
 save.h+=prize
 }
 persist()
 let last=L===g.levels.length-1
 if(!qa){const result=finishRun(),praise=result.praise;speech(praise);petMood('dance')
 copy=result.html+(prefs.coach?'<div class=salute>'+pet()+'<span>'+buddyName()+' · '+praise+'</span></div>':'')+(copy==='Nicely solved!'?'':copy)+'<div class=bonus>'+coin('+'+earned)+' coins</div><footer>'+(first?'Level':'Replay')+' total · '+amount+' coins &nbsp; • &nbsp; Balance '+balance()+'</footer>'+btn('Replay level','d.close();start(B,L)','plain')}
 pop(total()===1511?'All 1511 solved!':last?badges[B]+' '+g.name+' complete':'Puzzle solved!',copy+(prize?'<p>+'+prize+' hints</p>':''),last?'home()':'start(B,L+1)',last?'Home':'Continue →')
}
function hint(){
 if(p.t==='quick'){reset(true);return}
 let id=key(),n=save.tips[id]||0
 if(n<3){if(save.h)save.h--;save.tips[id]=++n;persist()}
 let labels=['seq','ink','memory','sum'].includes(p.t)
 let order=p.s.map(i=>labels?p.a[i]:i+1)
 let body=p.h+(n>1?'<p>From a fresh board, start with '+order.slice(0,2).join(' → ')+'</p>':'')
 if(n===3)body+='<p class=trace>'+order.join(' → ')+'</p>'+btn('Guide me step by step','d.close();guided()','mint')
 pop('Clue '+n+' / 3',body+(n>1&&!labels?'<footer>Count tiles from 1, left to right, top to bottom.</footer>':''),'paint()','Back to board')
}
let guide=false
function guided(){reset(true);guide=true;phase='';paint()}
d.oncancel=e=>{if(!qa&&intermission!==null){e.preventDefault();moveOn()}else if(w?.done)home()}
function auditMenu(){draw(head('Game checks')+'<h2>Full playthrough</h2><p>Run the built-in test player across all 1511 levels. It follows known solutions with a temporary save. Your progress stays untouched.</p><p>Keep this tab open until the report appears.</p>'+btn('Start test run','audit()','go'))}
async function audit(){
 const original=save;qa=true;audioLevel();save=blank();initShop();document.body.classList.add('qa')
 let expectedGold=0,clicks=0,stages=0,report='',complete=0
 try{
 for(let b=0;b<groups.length;b++){
 const g=groups[b]
 for(let l=0;l<g.levels.length;l++){
 if(l===0){home();if(b){main.querySelectorAll('.row button')[arcade(b)?0:1].click();main.querySelectorAll('.list button')[ordered(section(b)).indexOf(b)].click()}else main.querySelector('.go').click();if(b)main.querySelector('.map button').click()}else if(L!==l||B!==b)throw Error('Navigation failed')
 if(!document.querySelector('.cell,.ready'))throw Error('No playable controls')
 for(let stage of g.levels[l].parts){
 const before=balance(),expected=share(b,l,K,false)
 if(p!==stage)throw Error('Wrong board')
 document.querySelector('.ready')?.click()
 for(let i of stage.s){
 const el=main.querySelectorAll('.cell')[i]
 if(!el||el.disabled)throw Error('Missing tile '+i)
 el.click();clicks++
 if(w.done||p!==stage)break
 }
 if(!w.done&&stage===p)throw Error('Board unsolved')
 if(balance()-before!==expected)throw Error("Stage payment mismatch")
 stages++
 }
 expectedGold+=payout(b,l);if(balance()!==expectedGold)throw Error("Coin mismatch")
 if(!d.open||save.wins[b]!==l+1)throw Error('No win')
 d.querySelector('button').click();complete++
 if(complete%4===0){document.body.dataset.count='Testing '+complete+' / 1511 · '+g.name;await new Promise(r=>setTimeout(r,18))}
 }
 report+='<p>✓ '+g.name+' · '+save.wins[b]+'</p>'
 }
 }catch(e){report='Stopped at '+groups[B].name+' '+(L+1)+' · '+e.message+report}
 finally{clearTimeout(timer);clock=0;d.close();speech(total()?'You’ve solved '+total()+' puzzles!':'Let’s solve the first puzzle!');save=original;qa=false;audioLevel();document.body.classList.remove('qa')
 draw('<h2>'+complete+' / 1511 cleared</h2><p>'+stages+' boards · '+clicks+' tile presses</p><small>Temporary save discarded</small><div class=list id=audit>'+report+'</div>'+btn('Back to garden','home()','go'))}
}
// Direction keys work alongside touch and click movement.
document.addEventListener('keydown',e=>{
 if(qa||d.open||prefsBox.open||!document.querySelector('.grid.ice,.grid.crates'))return
 const delta={ArrowUp:-p.n,ArrowDown:p.n,ArrowRight:1,ArrowLeft:-1}[e.key]
 if(delta){e.preventDefault();audioStart();tap(w.pos+delta)}
})
initShop();setup();wardrobe();animateGarden();home()
if(typeof awardTitles==="function"&&!qa){
 const gifts=awardTitles()
 if(gifts)pop('Milestones earned','<div class=list>'+gifts+'</div>','','Lovely!')
}
let drag=null
function boardIndex(x,y){
 const tile=document.elementFromPoint(x,y)?.closest('.cell')
 return tile?[...main.querySelectorAll('.cell')].indexOf(tile):-1
}
main.addEventListener('pointerdown',e=>{
 if(qa||phase||!e.isPrimary||e.button!==0||!e.target.closest('.cell')||!['ice','crates','path','flow','rect','jump','water','ring'].includes(p.t))return
 const i=boardIndex(e.clientX,e.clientY)
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,i,last:i,active:false,board:p}
})
document.addEventListener('pointermove',e=>{
 const g=drag
 if(!g||g.id!==e.pointerId||g.board!==p)return
 if(!g.active&&Math.hypot(e.clientX-g.x,e.clientY-g.y)>12){
 g.active=true;main.setPointerCapture(e.pointerId);audioStart()
 if(['path','flow'].includes(p.t)&&w.path.at(-1)!==g.i)tap(g.i)
 }
 if(!g.active||!['path','flow'].includes(p.t)||g.board!==p||w.done)return
 const i=boardIndex(e.clientX,e.clientY)
 if(i>=0&&i!==g.last){g.last=i;tap(i)}
})
document.addEventListener('pointercancel',()=>drag=null)
document.addEventListener('pointerup',e=>{
 const g=drag;drag=null
 if(!g||g.id!==e.pointerId||!g.active||g.board!==p||w.done)return
 if(p.t==='ice'||p.t==='crates'){
 const dx=e.clientX-g.x,dy=e.clientY-g.y
 tap(w.pos+(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):Math.sign(dy)*p.n))
 }else if(['rect','jump','ring','water'].includes(p.t)){
 let i=boardIndex(e.clientX,e.clientY)
 if(i<0)return
 if(w.sel===-1)tap(g.i)
 if(w.sel===g.i)tap(i)
 }
})
