const milestones=[13,30,49,71,89,113,134,157,183,200,227,258,286,319,350]
const titles=['Garden Scout','Clue Catcher','Pattern Pilot','Memory Keeper','Puzzle Ranger','Logic Weaver','Maze Master','Mind Reader','Vault Breaker','Sky Explorer','Cloud Dancer','Orchard Sage','Tide Turner','Star Keeper','Garden Legend']
function honors(){
 return [...titles.map((name,i)=>[name,save.wins[0],milestones[i],50+i*10]),...groups.map((g,i)=>[badges[i]+' '+g.name,save.wins[i],g.levels.length,100])]
}
function awardTitles(){
 if(qa)return ''
 save.medals??={}
 const gains=[]
 honors().forEach(([name,n,goal,gold],i)=>{
 if(n>=goal&&!save.medals[i]){save.medals[i]=true;save.shop.gold+=gold;gains.push(name+' · +'+gold+' coins')}
 })
 if(gains.length)persist()
 return gains.join('<br>')
}
function honorList(){
 return '<footer>Best scores · '+Object.values(save.best||{}).reduce((a,b)=>a+b,0)+' ★</footer><div class=list><h3>Campaign titles</h3>'+honors().map(([name,n,goal,gold],i)=>(i===15?'<h3>Section badges</h3>':'')+'<p>'+name+'<br><small>'+(n>=goal?'✓ Earned':Math.min(n,goal)+' / '+goal)+' · '+coin(gold)+'</small></p>').join('')+'</div>'
}
const runId=()=>B+'-'+L
const allowance=v=>v.parts.reduce((a,s)=>a+(s.t==='quick'?12:Math.min(600,40+5*s.s.length+2*(s.n||3)**2)),0)
let run,activeAt=null,intermission=null
function beginRun(){
 if(qa)return
 const id=runId()
 save.runs??={}
 run=save.runs[id]??={used:0,errors:0,limit:allowance(level()),extra:0}
}
function haltClock(){
 if(activeAt!==null){run.used+=Math.max(0,performance.now()-activeAt)/1000;activeAt=null}
}
function remainingTime(){return Math.max(0,run.limit+(run.extra||0)-run.used-(activeAt===null?0:(performance.now()-activeAt)/1000))}
function stamp(t){let s=Math.ceil(t);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function timeBar(){
 if(qa)return ''
 return '<div class=pace><b id=timeLeft></b><progress aria-label="Level time remaining" max="'+run.limit+'"></progress><small>Whole level</small></div>'
}
function tick(){
 const label=document.getElementById('timeLeft')
 if(qa||!label||!run||intermission)return
 if(phase==="timeout"){label.textContent="0:00";label.nextElementSibling.value=0;return}
 if(document.hidden||d.open||prefsBox.open||w.done){haltClock();return}
 if(activeAt===null)activeAt=performance.now()
 const left=remainingTime()
 label.textContent=slow?'Untimed':stamp(left)
 label.nextElementSibling.value=slow?run.limit:left
 label.parentElement.classList.toggle('urgent',!slow&&left<11)
 if(!slow&&left<=0){
 haltClock();phase='timeout';run.errors++;run.extra=run.used;persist()
 paint('Time’s up. Retry this stage with a fresh clock.');speech('We kept your completed stages. Let’s try again!');petMood('oops')
 }
}
setInterval(tick,150)
document.addEventListener('visibilitychange',()=>{if(document.hidden){haltClock();persist()}else tick()})
addEventListener('pagehide',()=>{haltClock();persist()})
function stageBreak(earned){
 let left=5
 pop('Stage '+K+' clear!',(prefs.coach?'<div class=salute>'+pet()+'<span>'+buddyName()+' · '+praised()+'</span></div>':'')+'<div class=bonus>'+coin('+'+earned)+' coins</div><p id=nextCount>Next stage in 5 seconds</p><progress id=stageWait max=5 value=5></progress>','moveOn()','Next stage')
 intermission=setInterval(()=>{
 if(document.hidden)return
 if(--left<=0)return moveOn()
 document.getElementById('nextCount').textContent='Next stage in '+left+' second'+(left===1?'':'s')
 document.getElementById('stageWait').value=left
 },1000)
}
function moveOn(){
 if(intermission===null)return
 clearInterval(intermission);intermission=null;d.close();reset()
}
const voices=['Aha!','Seeds of genius!','What a twist!','Over the moon!','Purr-fect finish!','Hop, hop, hooray!','Tail wag unlocked!','Splashdown!','Smooth as ice!','On a roll!','Steady wins!','Pop go the bubbles!','Echoes of victory!','Buzzing with joy!','Bamboo high five!','What a chapter!','Roarsome!','Night magic!','Brilliant colours!','Rise and shine!']
function grade(r){return 1+Number(r.errors===0)+Number(r.used<=Math.floor(r.limit*.65))}
function finishRun(){
 const id=runId(),stars=grade(run),gift=awardTitles()
 save.best??={};save.best[id]=Math.max(save.best[id]||0,stars)
 delete save.runs[id];persist()
 const quick=run.used<=Math.floor(run.limit*.65)
 const comment=stars===3?'Fantastic! Fast and flawless.':stars===2?'Great work! '+(quick?'Try a clean run next.':'Try beating '+stamp(Math.floor(run.limit*.65))+' next.'):'You did it! Aim for a clean run first.'
 const rating='<div class=rating aria-label="'+stars+' out of 3 stars">'+[1,2,3].map(n=>'<i style="--delay:'+n*120+'ms" class="'+(n<=stars?'lit':'')+'">'+(n<=stars?'★':'☆')+'</i>').join('')+'</div>'
 return {praise:voices[save.shop.wear[0]]+' '+comment,html:rating+'<small>'+stamp(run.used)+' played · '+run.errors+(run.errors===1?' slip':' slips')+' · Best '+save.best[id]+'/3</small><footer>One for finishing, one for no mistakes, one within '+stamp(Math.floor(run.limit*.65))+'.</footer>'+(gift?'<p class=prize>'+gift+'</p>':'')}
}
