const prefsBox=document.getElementById('prefs'),nightQuery=matchMedia('(prefers-color-scheme: dark)')
const defaults={mode:'day',brightness:100,music:true,fx:true,volume:36,clicks:55,mute:false,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,timed:true,roam:true,coach:true,track:'auto'}
let prefs={...defaults}
try{Object.assign(prefs,JSON.parse(localStorage.yardAudio||'{}'))}catch{}
const isNight=()=>prefs.mode==='night'||prefs.mode==='system'&&nightQuery.matches
const artPaths={
 gear:'M10 2h4l.7 2.6 2 .9 2.5-1.2 2.5 3.4-1.8 2.1.2 2.4 2.1 1.8-1.6 3.8-2.9-.2-1.6 1.5-.4 2.9h-6l-.6-2.9-2-1.5-2.9.2L2 14l2-1.8.1-2.4-1.7-2.1 2.4-3.4 2.6 1.2 2-.9ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
 moon:'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 sound:'M3 9h4l6-5v16l-6-5H3ZM16 9Q19 12 16 15M19 6Q25 12 19 18',
 mute:'M3 9h4l6-5v16l-6-5H3ZM17 10l5 5m0-5-5 5',
 map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17M15 5v17',
 cup:'M6 3h12v5a6 6 0 0 1-12 0ZM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 2v6m-5 1h10',
 bulb:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9ZM10 21h4',
 x:'M5 5l14 14M5 19 19 5',
 play:'M6 3L21 12 6 21Z',
 arrow:'M5 12h14m-6-6 6 6-6 6'
}
const icon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+artPaths[id]+'"/></svg>'
let mixer,keys,activeSong='',started=true,block=false
const song=new Audio()
song.loop=true
song.preload='none'
const wantNight=()=>prefs.track==='night'||prefs.track==='auto'&&isNight()
const tuneName=()=>wantNight()?'Starlight Railway':'Sky Parade'
function showSong(){
 let time=Math.floor(song.currentTime),on=!song.paused&&!song.muted&&song.volume>0
 let text=block?'Tap anywhere for music':prefs.mute?'Muted':!prefs.music?'Music off':!prefs.volume?'Volume is zero':on?tuneName()+' · '+Math.floor(time/60)+':'+String(time%60).padStart(2,'0'):'Ready · '+tuneName()
 let state=document.getElementById('musicState')
 if(state)state.textContent=text

}
for(let ev of ['timeupdate','playing','pause','volumechange'])song.addEventListener(ev,showSong)
song.addEventListener('error',()=>{block=true;showSong()})
function audioStart(){
 if(qa)return
 started=true
 try{
 if(!mixer){
 mixer=new AudioContext();keys=mixer.createGain();keys.connect(mixer.destination)
 }
 if(mixer.state==='suspended')mixer.resume().catch(()=>{})
 }catch{}
 audioLevel()
}
function audioLevel(){
 const silent=prefs.mute||document.hidden||qa
 if(keys)keys.gain.setTargetAtTime(!silent&&prefs.fx?prefs.clicks/100:0,mixer.currentTime,.015)
 const file=wantNight()?'moon.mp3':'sky.mp3'
 if(activeSong!==file){activeSong=file;song.src=file;block=false}
 song.volume=prefs.volume/100
 song.muted=silent||!prefs.music
 if(!started||song.muted||!prefs.volume){song.pause();showSong();return}
 if(song.paused)song.play().then(()=>{block=false;showSong()}).catch(err=>{if(err.name!=='AbortError'){block=true;showSong()}})
 showSong()
}
function voice(bus,hz,t,length,power,wave='sine',end=hz){
 if(!mixer||qa)return
 let oscillator=mixer.createOscillator(),g=mixer.createGain()
 oscillator.type=wave;oscillator.frequency.setValueAtTime(hz,t);oscillator.frequency.exponentialRampToValueAtTime(end,t+length)
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(power,t+.016);g.gain.exponentialRampToValueAtTime(.0001,t+length)
 oscillator.connect(g);g.connect(bus);oscillator.start(t);oscillator.stop(t+length+.02)
}
function chime(freq){
 if(!mixer||qa)return
 let t=mixer.currentTime
 if(freq===830){[523,659,784,1046].forEach((h,i)=>voice(keys,h,t+i*.08,.5,.12));return}
 voice(keys,freq,t,.16,.12,'sine',freq*1.08)
}
document.addEventListener('click',e=>{
 if(qa||!e.target.closest('button')||e.target.closest('#muteAll'))return
 audioStart()
 if(mixer&&!e.target.closest('.cell'))voice(keys,590,mixer.currentTime,.11,.12,'sine',320)
},true)
document.addEventListener('visibilitychange',audioLevel)
function apply(){
 document.body.classList.toggle('quiet',!prefs.coach)
 document.body.classList.toggle('night',isNight())
 document.body.classList.toggle('still',!prefs.motion)
 document.documentElement.style.setProperty('--bright',prefs.brightness+'%')
 const theme=document.getElementById('switchMode'),mute=document.getElementById('muteAll')
 theme.innerHTML=icon(isNight()?'sun':'moon');theme.title=theme.ariaLabel=isNight()?'Use light mode':'Use dark mode'
 mute.innerHTML=icon(prefs.mute||!prefs.music&&!prefs.fx?'mute':'sound')
 mute.title=mute.ariaLabel=prefs.mute||!prefs.music&&!prefs.fx?'Unmute':'Mute all'
 audioLevel()
}
function setPref(k,v){
 if(k==='mute' && !prefs.music && !prefs.fx && !prefsBox.open){prefs.music=prefs.fx=true;v=false}
 prefs[k]=v
 if(k==='mute'&&!v)started=true
 if((k==='music'||k==='fx')&&v)prefs.mute=false
 try{localStorage.yardAudio=JSON.stringify(prefs)}catch{}
 apply()
 if(prefsBox.open)sync()
 if(k==='fx'&&v||k==='clicks')chime(540)
}
function sync(){
 for(let e of prefsBox.querySelectorAll('[data-choice]'))e.setAttribute('aria-pressed',e.dataset.choice===prefs.mode)
 for(let e of prefsBox.querySelectorAll('[data-switch]'))e.setAttribute('aria-checked',prefs[e.dataset.switch])
 for(let e of prefsBox.querySelectorAll('input')){e.value=prefs[e.id];e.nextElementSibling.textContent=e.value+'%'}
 prefsBox.querySelector('select').value=prefs.track
}
function openSettings(){
 if(qa)return
 const toggle=(k,title)=>'<button class=toggle role=switch data-switch="'+k+'" onclick="setPref(\''+k+'\',!prefs.'+k+')">'+title+'<i></i></button>'
 const slider=(k,title,min=0,max=100)=>'<label class=range>'+title+'<input aria-label="'+title+'" type=range id="'+k+'" min='+min+' max='+max+' oninput="setPref(\''+k+'\',+this.value)"><output></output></label>'
 prefsBox.innerHTML='<header><h2>Settings</h2><button class=round aria-label="Close settings" onclick="prefsBox.close()">'+icon('x')+'</button></header><small>Appearance</small><div class=themes>'+['day','night','system'].map((k,i)=>'<button data-choice="'+k+'" onclick="setPref(\'mode\',\''+k+'\')">'+['Light','Dark','Auto'][i]+'</button>').join('')+'</div>'+slider('brightness','Brightness',55,120)+'<small>Sound</small>'+toggle('mute','Mute all')+toggle('music','Background music')+slider('volume','Music volume')+'<label class=range>Melody<select aria-label="Melody" onchange="setPref(\'track\',this.value)"><option value=auto>Follow theme</option><option value=day>Sky Parade</option><option value=night>Starlight Railway</option></select></label><output id=musicState></output>'+toggle('fx','Button & puzzle sounds')+slider('clicks','Effects volume')+'<small>Gameplay</small>'+toggle('motion','Animations')+toggle('coach','Pet encouragement')+toggle('roam','Let my pet explore')+toggle('timed','Quick Thinking timer')+'<footer>Drag your pet to pin it. Tap Recall to bring it back. Timer changes apply on the next board.</footer><button class=go onclick="prefsBox.close()">Done</button>'
 sync();showSong();prefsBox.showModal();prefsBox.scrollTop=0
 if(clock){clearTimeout(timer);remaining=Math.max(1,clock-performance.now());clock=0}
}
let remaining=0
function arm(ms){clock=performance.now()+ms;timer=setTimeout(()=>{clock=0;phase='timeout';paint('Take another try or turn off the clock.');speech('Ready for another try? You can turn off the timer.');petMood('oops')},ms)}
prefsBox.onclose=()=>{if(remaining){arm(remaining);remaining=0}}
nightQuery.addEventListener('change',apply)
function flourish(){
 if(qa||!prefs.motion)return
 for(let i=0;i<24;i++){
 const dot=document.createElement('i');dot.className='confetti';dot.style.background=colors[i%8];d.append(dot)
 dot.animate([{transform:'translate(-50%,0)'},{transform:'translate('+(Math.random()-.5)*370+'px,'+(-80-Math.random()*160)+'px) rotate(180deg)',offset:.45},{transform:'translate('+(Math.random()-.5)*470+'px,180px) rotate(590deg)',opacity:0}],{duration:950+Math.random()*500}).onfinish=()=>dot.remove()
 }
}
function setup(){
 document.querySelector('#gear').innerHTML=icon('gear')
 document.getElementById('sky').innerHTML=Array.from({length:36},(_,i)=>'<i style="left:'+Math.random()*100+'%;top:'+Math.random()*100+'%;animation-delay:-'+Math.random()*16+'s;animation-duration:'+(6+Math.random()*8)+'s"></i>').join('')
 apply()
}

for(const trigger of ['pointerdown','keydown','touchend'])document.addEventListener(trigger,()=>{if(song.paused&&prefs.music&&!prefs.mute)audioStart()},{passive:true})
