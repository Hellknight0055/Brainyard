const catalog=[
 ['Nib','Sprig','Maple','Luna'],
 ['Follow theme','Coral Cove','Aurora Village','Meadow'],
 ['Classic','Pebbles','Gems','Stamps'],
 ['Orchard','Sorbet','Lagoon','Dusk'],
 ['Garden','Berry','Ocean','Honey'],
 ['Island explorers','Polar night','Autumn picnic']
]
const categories=['Pets','Scenery','Tiles','Palettes','Menus','Bundles']
const prices=[[0,450,520,600],[0,360,480,190],[0,95,170,135],[0,120,145,165],[0,115,150,175]]
const packs=[[1,1,1,2,2],[3,2,2,3,1],[2,3,3,1,3]]
const palettes=[
 ['#ffad91','#94d4ff','#ffda69','#cdb1ff','#91e0ae','#f4a9d1','#abd9cc','#e1ca89'],
 ['#ff848c','#94dbec','#ffe18a','#b997f6','#8ae0b1','#ffa9dd','#9badea','#e2ba90'],
 ['#ffa584','#62c2fb','#ffcf53','#a9a1f5','#59dbc5','#f589c5','#afe295','#bcac96'],
 ['#ed9294','#95a6ff','#ffcd8a','#ca8cff','#73d2ba','#f29ddc','#aecefa','#d1bd93']
]
const menus=[['#146459','#634282'],['#a52d61','#6b3694'],['#096388','#146667'],['#9b530e','#a03f27']]
catalog[0].push('Poppy','Mochi','Biscuit','Dew','Tempo','Pipkin','Clover','Boba','Echo','Honeybee','Bamboo','Fable','Rex','Eclipse','Prism','Sol')
catalog[1].push('Maple Hollow','Sunken Palace','Orbit Bay','Sakura Springs')
catalog[2].push('Leaf','Buttons','Marshmallow','Carved')
catalog[3].push('Sunset','Reef','Nebula','Blossom')
catalog[4].push('Woodland','Deep sea','Starlight','Tea garden')
catalog[5].push('Treehouse tales','Reef rescue','Cosmic cat','Cherry picnic','Sunbird','Dino camp','Bubble tea','Moonlight mix')
prices[0].push(120,170,220,260,340,420,540,650,770,850,980,1100,1350,1600,1900,2350)
prices[1].push(590,740,990,875)
prices[2].push(240,285,330,390)
prices[3].push(250,290,375,325)
prices[4].push(260,320,410,350)
packs.push([15,4,4,4,4],[10,5,5,5,5],[17,6,7,6,6],[5,7,6,7,7],[19,4,2,4,3],[16,3,4,1,4],[11,5,6,7,1],[8,2,7,6,2])
palettes.push(
 ['#ff704a','#869de9','#ffdd53','#d79cff','#75c984','#ff9ace','#72ddde','#e8bc90'],
 ['#ff826b','#59c4ff','#ffd463','#c2a5ff','#49e1bb','#ff97df','#b0df6b','#d2b4a3'],
 ['#f7848a','#8aa5ff','#ffe57c','#b28bf8','#50efc1','#ff83e9','#83dcff','#d3bbad'],
 ['#ff87ad','#8edbf4','#ffdf7e','#bfabff','#99db85','#ffab6d','#63d0ba','#caad9e'])
menus.push(['#366433','#90421d'],['#04567d','#106e72'],['#433c99','#853369'],['#9c3661','#466129'])
const newPetInfo=['Kitten','Bunny','Puppy','Duckling','Penguin','Hedgehog','Turtle','Axolotl','Bat','Bee','Panda','Book fox','Dinosaur','Moon cat','Unicorn','Phoenix']
let filterMode=0
const coin=(v)=>'<span class=coin>✦</span> '+v
const payout=(b,l)=>(b===0?20:arcade(b)?10:16)+(l*7+b*3)%11+Math.floor(l/8)+4*(groups[b].levels[l].parts.length-1)
const balance=()=>save.shop.gold
const starter=()=>({gold:0,owned:[],wear:[0,0,0,0,0],claimed:[]})
function rewardTotal(b,l,replay=l<save.wins[b]){
 const full=payout(b,l)
 return replay?Math.max(groups[b].levels[l].parts.length,Math.round(full/5)):full
}
function share(b,l,k,replay=l<save.wins[b]){
 const n=groups[b].levels[l].parts.length,amount=rewardTotal(b,l,replay)
 return Math.floor(amount*(k+1)/n)-Math.floor(amount*k/n)
}
function creditBoard(b,l,k){
 const id=b+'-'+l
 if((save.part[id]||0)!==k)return 0
 const reward=share(b,l,k)
 save.shop.gold+=reward
 save.part[id]=k+1
 return reward
}
function rewardBar(){
 const replay=L<save.wins[B],n=level().parts.length
 return '<div class=earn><span>'+coin(balance())+' saved</span><span>'+ (replay?'Replay':'First clear')+' · '+coin('+'+share(B,L,K))+(n>1?' this stage':'')+'</span></div>'
}
function upgradeStages(){
 if(save.shop.split)return
 for(let [id,played] of Object.entries(save.part)){
 const [b,l]=id.split('-').map(Number)
 for(let k=0;k<played;k++)save.shop.gold+=share(b,l,k)
 }
 save.shop.split=true;persist()
}
function initShop(){
 if(save.shop)return upgradeStages()
 save.shop=starter()
 save.wins.forEach((v,b)=>{for(let l=0;l<v;l++)save.shop.gold+=payout(b,l)})
 upgradeStages()
}
function tasks(){
 const win=save.wins,story=win.filter((x,i)=>i&& !arcade(i)),arc=win.filter((x,i)=>arcade(i))
 return [
 ['🌱','First bloom','Solve 5 campaign levels',win[0],5,60],
 ['🎡','Box of tricks','Complete a level in 3 different Arcade games',arc.filter(Boolean).length,3,110],
 ['🐾','Moonlight escape','Complete Pip’s first 5 scenes',win[16],5,100],
 ['❄️','Ice festival','Clear 7 Glacier Glide boards',win[28],7,145],
 ['🎈','Sky mail','Finish The Sky Post',win[36],13,230],
 ['🌊','Tidal twins','Solve 5 each in Water Sorting and Colour Tide',Math.min(5,win[6])+Math.min(5,win[31]),10,170],
 ['📚','Book club','Finish any 2 adventures',win.filter((v,i)=>i&&!arcade(i)&&v===groups[i].levels.length).length,2,380],
 ['🏆','Summit trail','Reach 100 campaign wins',win[0],100,500]
 ]
}
const readyCount=()=>tasks().filter((t,i)=>t[3]>=t[4]&&!save.shop.claimed.includes(i)).length
function collectBonus(i){
 const t=tasks()[i]
 if(!t||t[3]<t[4]||save.shop.claimed.includes(i))return false
 save.shop.gold+=t[5];save.shop.claimed.push(i);persist();return true
}
function redeem(i){if(collectBonus(i)){eventsView();tone(830);pop('Event complete!',coin('+'+tasks()[i][5]),'','Lovely!')}}
function eventsView(){
 draw(head('Events')+'<h2>Garden festivals</h2>'+coin(balance())+'<footer>One bonus per event. Play at your own pace.</footer><div class="list festivals">'+tasks().map(([em,title,goal,num,target,amount],i)=>{
 let got=save.shop.claimed.includes(i)
 return '<section><strong>'+em+' '+title+'</strong><div>'+goal+'</div><progress value="'+num+'" max="'+target+'"></progress><div>'+Math.min(num,target)+' / '+target+' &nbsp; '+coin(amount)+'</div>'+btn(got?'Collected':num>=target?'Collect reward':'In progress',!got&&num>=target?'redeem('+i+')':'','mint')+'</section>'}).join('')+'</div>')
}
const petPic=i=>i>=4?'<span class="petPic friend" style="background-position:'+(i%4)*100/3+'% '+Math.floor((i-4)/4)*100/3+'%"></span>':'<span class=petPic style="background-position:'+i%2*100+'% '+Math.floor(i/2)*100+'%"></span>'
const buddyName=()=>catalog[0][save.shop.wear[0]]
const pet=()=>petPic(save.shop.wear[0])
function speech(msg){
 const el=document.querySelector('#buddy')
 if(qa||!el)return
 el.innerHTML='<span class=bubble aria-live=polite><strong>'+buddyName()+'</strong> '+msg+'</span>'+pet()
}
function petChat(){
 if(qa)return
 petMood('dance')
 if(document.querySelector('#note')&&p&&!w.done){
 speech('Stage '+(K+1)+' of '+level().parts.length+' · '+moves.length+' moves. '+(moves.length?'Keep exploring!':'Take your time.'))
 return
 }
 speech(total()+' solved! '+(readyCount()?'You’ve earned an event bonus.':'You’re on chapter duty. '+save.wins[0]+' campaign wins!'))
}
function encouragement(){
 if(qa)return ''
 let tries=['Try another tile. You can undo a move!','That one didn’t fit. Try again!','Let’s try a different move.','Take another look at the board.']
 return buddyName()+' · '+tries[Math.floor(Math.random()*tries.length)]
}
const praised=()=>['Sharp thinking!','You cracked it!','That last move was clever!','Nice work, puzzle solver!','Beautifully done!'][Math.floor(Math.random()*5)]
let luckyKey=''
function petHelp(){
 if(qa||!prefs.coach)return
 if(luckyKey!==key()&&Math.random()<.22&&p.t!=='quick'){
 luckyKey=key()
 const following=moves.every((x,j)=>x===p.s[j])
 const j=p.s[moves.length]
 const next=following&&j!=null?(p.t==='water'||p.t==='ring'?'Try stack '+(j+1)+'.':'Try row '+(1+Math.floor(j/p.n))+', column '+(1+j%p.n)+'.'):''
 const tip='Lucky clue! '+(next||p.h)
 speech(tip)
 const note=document.getElementById('note');if(note)note.textContent=tip
 }else speech(['Oops! Let’s try again.','One small slip. You’ve got this!','Try another route. I’m cheering for you!','Take your time. Let’s try once more.'][Math.floor(Math.random()*4)])
}
function wardrobe(){
 let [id,scene,shape,pal,menu]=save.shop.wear
 const root=document.body
 root.dataset.scene=scene;root.dataset.shape=shape;root.dataset.menu=menu
 colors.splice(0,8,...palettes[pal])
 menus[menu].forEach((x,i)=>root.style.setProperty('--menu'+i,x))
 colors.slice(0,5).forEach((x,i)=>root.style.setProperty('--pigment'+i,x))
 speech('Ready for another puzzle?')
}
const itemsFor=(c,i)=>c===5?packs[i].map((x,j)=>[j,x]):[[c,i]]
const missing=(c,i)=>itemsFor(c,i).filter(([j,x])=>x&&!save.shop.owned.includes(j+'-'+x))
function cost(c,i){
 const remain=missing(c,i)
 return Math.floor(remain.reduce((s,[j,x])=>s+prices[j][x],0)*(c===5&&remain.length>1?.8:1))
}
function acquire(c,i){
 const price=cost(c,i)
 if(balance()<price)return false
 save.shop.gold-=price
 for(let [j,x] of missing(c,i))save.shop.owned.push(j+'-'+x)
 for(let [j,x] of itemsFor(c,i))save.shop.wear[j]=x
 persist();return true
}
function preview(c,i){
 if(c===0)return petPic(i)
 if(c===1&&i>=4)return '<span class="land world" style="background-position:'+i%2*100+'% '+Math.floor((i-4)/2)*100+'%"></span>'
 if(c===1)return '<span class=land style="background-image:url('+[isNight()?'night':'sky','cove','snow','garden'][i]+'.webp)"></span>'
 if(c===2)return '<span class="sample shape'+i+'">✦</span>'
 if(c===5)return '<span class=pack>'+preview(1,packs[i][1])+petPic(packs[i][0])+'</span>'
 return '<span class=chips>'+(c===3?palettes[i].slice(0,5):menus[i]).map(x=>'<i style="background:'+x+'"></i>').join('')+'</span>'
}
function market(c=0,filter=0){
 filterMode=filter
 let selection=catalog[c].map((_,i)=>i).filter(i=>!filter||filter===1&&cost(c,i)<=balance()||filter===2&&!cost(c,i))
 selection.sort((a,b)=>cost(c,a)-cost(c,b))
 const filters=['All','Within budget','Owned'].map((s,j)=>btn(s,'market('+c+','+j+')',j===filter?'mint':'')).join('')

 draw(head('Garden shop')+'<div class=wallet>'+coin(balance())+' coins</div><div class=categories>'+categories.map((name,j)=>btn(name,'market('+j+')',c===j?'mint':'')).join('')+'</div><div class=filters>'+filters+'</div><div class=wares>'+(selection.length?'':'<footer>No matching items yet.</footer>')+selection.map(i=>{
 let label=catalog[c][i]
 let price=cost(c,i),active=itemsFor(c,i).every(([j,x])=>save.shop.wear[j]===x)
 return btn(preview(c,i)+'<strong>'+label+'</strong>'+(c===0&&i>=4?'<small>'+newPetInfo[i-4]+'</small>':'')+'<span>'+(active?'✓ Equipped':price?coin(price):'Equip')+'</span>',active?'':'inspectItem('+c+','+i+')','ware')
 }).join('')+'</div><footer>'+['Preview a dance before buying. Drag your pet anywhere to pin it.','Use Follow theme for automatic day and night scenes.','Tile shapes change without altering puzzle rules.','For sorting, colour and rectangle puzzles.','Changes the Arcade and Stories colours.','Save 20% on two or more missing items. Owned pieces are free.'][c]+'</footer>')
}
function inspectItem(c,i){
 const price=cost(c,i)
 if(!price)return wear(c,i)
 const enough=balance()>=price
 pop(catalog[c][i],'<div class=feature>'+preview(c,i)+'</div>'+(c===0?danceButton(i):'')+(c===5?'<p>'+packs[i].map((x,j)=>catalog[j][x]).join(' · ')+'</p>':'')+'<p>'+coin(price)+' coins</p>'+(enough?'Balance after purchase · '+(balance()-price):'Earn '+(price-balance())+' more coins to unlock.')+'<br>'+btn('Back','d.close()','plain'),enough?'wear('+c+','+i+')':'eventsView()',enough?'Buy & equip':'View events')
}
function wear(c,i){if(!acquire(c,i))return;wardrobe();market(c,filterMode);tone(830);if([0,1,5].includes(c)){welcomeScene();petMood('dance')}else speech('Looking good!')}
function animateGarden(){
 let sky=document.getElementById('sky')
 for(let i=0;i<5;i++)sky.insertAdjacentHTML('beforeend','<span class=butter style="--delay:-'+(i*6.4)+'s;--fly:'+(14+4*i)+'s;top:'+(11+18*i)+'%;--hue:'+i*55+'deg"><b></b><b></b></span>')
}

const buddyEl=document.querySelector('#buddy')
let moodTimeout
function petMood(state){
 if(qa||!prefs.coach)return
 clearTimeout(moodTimeout)
 buddyEl.dataset.mood=state
 moodTimeout=setTimeout(()=>{delete buddyEl.dataset.mood},state==='dance'?2100:1450)
}
function petMove(landed){
 if(qa||!prefs.coach)return
 let certain=['seq','memory','memoryRecall','ink','quick'].includes(p.t)
 if(p.t==='crates')certain=w.boxes.filter(x=>p.goals.includes(x)).length>landed
 if(p.t==='jump')certain=w.sel===-1
 if(p.t==='rect')certain=w.sel===-1
 if(certain){
 speech(['That fits!','Nice one!','You got it!','That worked!'][moves.length%4])
 petMood('hop')
 }else if(buddyEl.dataset.mood==='oops'||moves.length===5){
 speech('Keep exploring. Undo is free!')
 petMood('nod')
 }
}
