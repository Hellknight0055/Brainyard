(()=>{
// Each beat is horizontal travel, lift, turn and stretch.
const routines=[
 ['Brainwave','💡',[[0,0,-12,.82],[0,26,12,1.14],[0,2,0,.88],[0,12,-8,1]]],
 ['Sprout swing','🌱',[[-9,4,-24,1],[0,13,0,1.15],[9,4,24,1]]],
 ['Leaf tumble','🍁',[[6,8,60],[0,19,180],[-6,9,300],[0,0,360]]],
 ['Moon glide','🌙',[[-12,12,-8],[0,20,0],[12,12,8],[0,6,0]]],
 ['Paw shuffle','🐾',[[-10,2,-16],[0,0,0,.9],[10,2,16],[7,12,10]]],
 ['Bunny double hop','🥕',[[0,12,-7],[0,0,0,.8],[0,29,7,1.12],[0,0,0,.9]]],
 ['Tail wag','🦴',[[-4,0,-12],[4,0,12],[-4,0,-12],[4,0,12],[0,14,0]]],
 ['Puddle splash','💦',[[0,0,0,.7],[0,20,-16],[0,6,12],[0,0,0,.8]]],
 ['Ice slide','❄️',[[-15,0,-17],[-10,4,0],[15,0,18],[9,0,8]]],
 ['Hedge roll','🌰',[[-12,0,-35],[0,7,145],[12,0,325],[0,0,360]]],
 ['Shell salute','🍀',[[0,0,0,.64],[0,0,0,.64],[0,4,-10,1.1],[0,4,10,1.1]]],
 ['Bubble float','🫧',[[-7,7,-12],[7,14,12],[-7,22,-12],[0,25,0,.94]]],
 ['Bat loop','🦇',[[9,10,75],[0,18,180],[-9,10,285],[0,0,360]]],
 ['Honey zigzag','🌻',[[-12,5,-14],[12,11,14],[-12,17,-14],[12,23,14]]],
 ['Bamboo bow','🎋',[[0,2,18,.85],[0,0,23,.76],[0,8,-8,1.08]]],
 ['Page flip','📚',[[0,10,-8,1,1],[0,14,0,1,-1],[0,10,8,1,-1]]],
 ['Dino stomp','🦖',[[-6,12,-12],[-6,0,-8,.73],[6,12,12],[6,0,8,.73]]],
 ['Midnight twist','🌘',[[0,12,-45],[0,20,-180],[0,12,-315],[0,0,-360]]],
 ['Rainbow leap','🌈',[[-13,3,-17],[-7,18,-9],[6,24,9],[13,3,17]]],
 ['Solar rise','🔥',[[0,0,0,.66],[0,13,0,1.15],[0,28,0,1.18],[0,20,0,1.08]]]
]
const places=[
 ['🦋','Chase those butterflies!',-8,8],['🐚','Listen to the waves!',12,5],['❄️','Snowflakes on my nose!',-12,12],['🌼','A flower for you!',8,3],['🍂','Let’s jump in the leaves!',-15,15],['🫧','Look at those bubbles!',7,19],['🪐','Zero gravity!',-6,25],['🌸','Catch a falling petal!',15,9],['⭐','A shooting star! Make a wish.',-9,16]
]
const sceneIndex=()=>save.shop.wear[1]||(isNight()?8:0)
function welcomeScene(){speech(places[sceneIndex()][1])}
function danceButton(i){return btn('▶ '+routines[i][0],'perform(d.querySelector(".feature .petPic"),'+i+')','plain').replace('querySelector(".feature .petPic")',"querySelector(&quot;.feature .petPic&quot;)")}
function perform(pic,i,scenic=false){
 if(!pic||!routines[i])return
 const [,symbol,steps]=routines[i], [spark,,tilt,lift]=places[sceneIndex()]
 pic.style.setProperty('--spark','"'+spark+'"')
 pic.style.setProperty('--signature','"'+symbol+'"')
 pic.classList.add('performing')
 clearTimeout(pic.endDance)
 pic.endDance=setTimeout(()=>pic.classList.remove('performing'),2050)
 pic.getAnimations().forEach(a=>a.cancel())
 if(!prefs.motion)return
 const poses=scenic?[[0,lift,tilt],[0,lift/2,-tilt]]:steps
 const last=poses.at(-1)[2]
 const spin=Math.abs(last)===360?last:0
 const frames=[[0,0,0],[0,0,-4,.9],...poses,[0,0,spin,.87],[0,3,spin,1.04],[0,0,spin]].map(([x,y,r,h=1,f=1])=>({easing:'cubic-bezier(.28,.08,.46,.98)',filter:'drop-shadow(0 '+(3+y*.55)+'px '+(3+y*.17)+'px #32143840)',transform:'translate('+x+'px,'+(-y)+'px) rotate('+r+'deg) scale('+f/Math.sqrt(h)+','+h+')'}))
 pic.animate(frames,{duration:scenic?1100:1000,iterations:scenic?1:2,easing:'ease-in-out'})
}
const loose=document.createElement('button')
loose.id='wanderer'
loose.hidden=true
loose.ariaLabel='Pet progress. Drag to move or double click to recall.'
document.body.append(loose)
const dockPic=()=>buddyEl.querySelector('.petPic')
let drag=null,pinned=false,away=false,blocked=false,position=[.5,.5]
function placePet(x,y){
 const w=Math.max(1,innerWidth-loose.offsetWidth),h=Math.max(1,innerHeight-loose.offsetHeight)
 position=[Math.max(0,Math.min(x/w,1)),Math.max(0,Math.min(y/h,1))]
 loose.style.left=position[0]*w+'px'
 loose.style.top=position[1]*h+'px'
}
function recallPet(){
 pinned=away=false
 loose.hidden=true
 buddyEl.classList.remove('away')
 buddyEl.ariaLabel='Check progress with your pet'
}
function detachPet(){
 if(!away){
 loose.innerHTML=pet();loose.dataset.pet=String(save.shop.wear[0])
 loose.hidden=false
 away=true
 buddyEl.classList.add('away')
 buddyEl.ariaLabel='Recall '+buddyName()
 }
}
buddyEl.title='Tap for progress or drag your pet to pin it'
loose.onclick=petChat
loose.ondblclick=recallPet
for(const el of [buddyEl,loose]){
 el.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0)return
 blocked=false
 if(el===buddyEl&&(away||!e.target.closest('.petPic')))return
 const box=(el===loose?el:dockPic()).getBoundingClientRect()
 drag={x:e.clientX,y:e.clientY,dx:e.clientX-box.left,dy:e.clientY-box.top,id:e.pointerId}
 el.setPointerCapture(e.pointerId)
 })
 el.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return
 if(!blocked&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return
 blocked=pinned=true;loose.getAnimations().forEach(a=>a.cancel())
 detachPet()
 placePet(e.clientX-drag.dx,e.clientY-drag.dy)
 })
 for(const event of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(event,()=>{drag=null})
 el.addEventListener('click',e=>{
 if(blocked&&e.detail){e.stopImmediatePropagation();blocked=false;return}
 if(el===buddyEl&&away){e.stopImmediatePropagation();recallPet();welcomeScene();perform(dockPic(),save.shop.wear[0],true)}
 },true)
}
addEventListener('resize',()=>{if(away)placePet(position[0]*(innerWidth-loose.offsetWidth),position[1]*(innerHeight-loose.offsetHeight))})
function react(){
 const i=save.shop.wear[0]
 if(away&&loose.dataset.pet!==String(i)){loose.innerHTML=pet();loose.dataset.pet=i}
 const pic=away?loose.firstElementChild:dockPic()
 loose.dataset.mood=buddyEl.dataset.mood||''
 if(buddyEl.dataset.mood==='dance')perform(pic,i)
}
new MutationObserver(react).observe(buddyEl,{childList:true,attributes:true,attributeFilter:['data-mood']})
new MutationObserver(()=>{
 if(!d.open)return
 const win=d.querySelector('.salute .petPic'),sample=d.querySelector('.feature .petPic')
 if(win)perform(win,save.shop.wear[0])
 if(sample&&d.querySelector('.feature > .petPic'))perform(sample,catalog[0].indexOf(d.querySelector('h2').innerText))
}).observe(d,{attributes:true,attributeFilter:['open']})
let previous=sceneIndex()
new MutationObserver(()=>{
 if(!prefs.coach||!prefs.motion||!prefs.roam&&!pinned)recallPet()
 if(previous!==sceneIndex()){
 previous=sceneIndex()
 welcomeScene()
 perform(away?loose.firstElementChild:dockPic(),save.shop.wear[0],true)
 }
}).observe(document.body,{attributes:true,attributeFilter:['class','data-scene']})
setInterval(()=>{
 if(qa||drag||pinned||!prefs.coach||!prefs.motion||!prefs.roam||document.hidden||document.querySelector('dialog[open]'))return
 if(away){recallPet();return}
 const rect=main.getBoundingClientRect(),box=dockPic()?.getBoundingClientRect()
 if(!box||box.top<0||box.bottom>innerHeight)return
 if(rect.left<118){const pic=dockPic();perform(pic,save.shop.wear[0],true);pic.animate([{translate:"0px"},{translate:Math.max(-42,8-box.left)+"px"},{translate:"0px"}],{duration:3000,easing:"ease-in-out"});return}
 detachPet()
 placePet(box.left,box.top)
 const side=Math.random()<.5?rect.left:innerWidth-rect.right
 const x=Math.random()<.5?Math.random()*(side-110):innerWidth-side+Math.random()*(side-110)
 placePet(x,78+Math.random()*Math.max(0,innerHeight-190))
 loose.animate([{left:box.left+'px',top:box.top+'px'},{left:loose.style.left,top:loose.style.top}],{duration:1300,easing:'ease-in-out'})
 perform(loose.firstElementChild,save.shop.wear[0],true)
},11500)
Object.assign(window,{perform,danceButton,welcomeScene})})();
;(()=>{
 const sky=document.getElementById('sky')
 const readSky=()=>{
 const css=getComputedStyle(sky)
 return [css.backgroundImage,css.backgroundPosition,css.backgroundSize].join('|')
 }
 let last=readSky(),serial=0
 new MutationObserver(()=>{
 const now=readSky()
 if(now===last)return
 const [image,pos,size]=last.split('|')
 last=now
 const seq=++serial
 document.getElementById('sunset')?.remove()
 if(!prefs.motion||qa)return
 const veil=document.createElement('div')
 veil.id='sunset'
 Object.assign(veil.style,{backgroundImage:image,backgroundPosition:pos,backgroundSize:size})
 sky.after(veil)
 const fade=()=>{
 if(seq!==serial)return
 veil.animate([{opacity:1},{opacity:.85,filter:'sepia(.3) brightness(1.04)',offset:.3},{opacity:0}],{duration:1350,easing:'ease-in-out'}).onfinish=()=>veil.remove()
 }
 const preload=new Image()
 preload.src=now.split('|')[0].slice(5,-2)
 preload.decode().then(fade,fade)
 }).observe(document.body,{attributes:true,attributeFilter:['class','data-scene']})
})()
