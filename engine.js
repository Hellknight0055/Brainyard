const fresh=p=>({pos:p.start,boxes:p.boxes?.slice(),a:p.a.slice(),path:[],marks:[],sel:-1,done:false})
function play(p,w,i){
 const {a,path,marks:m}=w,{n,t,s}=p
 if(w.done||i<0||i>=a.length)return false
 const near=(j,k)=>Math.abs(j%n-k%n)+Math.abs(Math.floor(j/n)-Math.floor(k/n))===1
 let done=false
 switch(t){
 case 'ice':case 'crates':{
 let j=w.pos
 if(j===i||j%n!==i%n&&Math.floor(j/n)!==Math.floor(i/n))return false
 let delta=Math.sign(i-j)*(j%n===i%n?n:1),z=j+delta
 const free=k=>k>=0&&k<a.length&&near(k,k-delta)&&!a[k]
 if(!free(z))return false
 if(t==='ice'){
 while(free(z+delta))z+=delta
 done=z===p.goal
 }else{
 if(i!==z)return false
 if(w.boxes.includes(z)){
 if(!free(z+delta)||w.boxes.includes(z+delta))return false
 w.boxes[w.boxes.indexOf(z)]=z+delta
 }
 done=w.boxes.every(k=>p.goals.includes(k))
 }
 w.pos=z;break}
 case 'pipes':
 a[i]=(a[i]<<1&15)|(a[i]>>3)
 done=watered(a,n).size===a.length;break
 case 'paint':{
 if(a[0]===a[i])return false
 const area=new Set([0])
 for(let j of area)for(let k of [j-1,j+1,j-n,j+n])if(near(k,j)&&a[k]===a[0])area.add(k)
 for(let j of area)a[j]=a[i]
 done=a.every(x=>x===a[0]);break}
 case 'turn':
 if(i%n===n-1||i>=n*(n-1))return false
 ;[a[i],a[i+1],a[i+n+1],a[i+n]]=[a[i+n],a[i],a[i+1],a[i+n+1]]
 done=a.every((x,j)=>x===j+1);break
 case 'mini':{
 if(p.a[i])return false
 a[i]=(a[i]+1)%5
 let uniq=xs=>new Set(xs).size===4
 done=a.every(Boolean)&&[0,1,2,3].every(j=>{
 let k=(j%2)*2+8*Math.floor(j/2)
 return uniq(a.slice(j*4,j*4+4))&&uniq(a.filter((_,l)=>l%4===j))&&uniq([a[k],a[k+1],a[k+4],a[k+5]])
 });break}
 case 'jump':{
 if(a[i]){w.sel=w.sel===i?-1:i;return true}
 let j=w.sel,k=(i+j)/2
 if(j<0||!a[k]||!near(j,k)||!near(k,i)||j%n!==i%n&&Math.floor(j/n)!==Math.floor(i/n))return false
 a[j]=a[k]=0;a[i]=1;w.sel=-1;done=a.reduce((x,y)=>x+y)===1;break}
 case 'queens':
 if(a[i])return false
 if(!m[i]&&m.some((x,j)=>x&&(j%n===i%n||Math.floor(j/n)===Math.floor(i/n)||Math.abs(j%n-i%n)===Math.abs(Math.floor(j/n)-Math.floor(i/n)))))return false
 m[i]=!m[i];done=m.filter(Boolean).length===n;break
 case 'cross':case 'flip':
 a.forEach((v,j)=>{if(t==='cross'?j%n===i%n||Math.floor(j/n)===Math.floor(i/n):i===j||near(i,j))a[j]^=1});done=a.every(Boolean);break
 case 'water':case 'ring':{
 let j=w.sel
 if(j<0){if(!a[i])return false;w.sel=i;return true}
 if(j===i){w.sel=-1;return true}
 let c=a[j].at(-1)
 if(a[i].length===p.cap||a[i]&&!a[i].endsWith(c))return false
 do{a[j]=a[j].slice(0,-1);a[i]+=c}while(t==='water'&&a[i].length<p.cap&&a[j].endsWith(c))
 w.sel=-1;done=a.every(x=>!x||x===x[0].repeat(p.cap));break}
 case 'rect':{
 if(m[i])return false
 if(w.sel<0){w.sel=i;return true}
 let j=w.sel,b=a.map((_,k)=>k).filter(k=>(k%n-i%n)*(k%n-j%n)<=0&&(Math.floor(k/n)-Math.floor(i/n))*(Math.floor(k/n)-Math.floor(j/n))<=0)
 if(b.some(k=>m[k])||b.filter(k=>a[k]).length!==1||!b.some(k=>a[k]===b.length))return false
 b.forEach(k=>m[k]=Math.max(0,...m.filter(Boolean))+1) // normalize below
 let id=m[b[0]];b.forEach(k=>m[k]=id);w.sel=-1;done=a.every((_,k)=>m[k]);break}
 case 'non':case 'space':case 'diff':
 m[i]=!m[i];done=a.every((v,j)=>!!m[j]===(t==='non'?!!v:s.includes(j)));break
 case 'slide':{
 let j=a.indexOf(0);if(!near(i,j))return false
 ;[a[j],a[i]]=[a[i],a[j]];done=a.every((v,k)=>v===(k+1)%a.length);break}
 case 'path':
 if(!a[i]||m[i]||(!path.length?i!==s[0]:!near(i,path.at(-1)))||i===s.at(-1)&&path.length!==s.length-1)return false
 m[i]=path.push(i);done=path.length===s.length;break
 case 'flow':
 if(m[i])return false
 if(!w.color){if(!a[i])return false;w.color=a[i]}
 else {if(!near(i,path.at(-1))||a[i]&&a[i]!==w.color)return false}
 m[i]=w.color;if(a[i]&&path.some(j=>a[j]===a[i]))w.color=null
 path.push(i);done=path.length===a.length&&!w.color;break
 case 'sum':
 if(path.includes(i)||path.length===2&&a[i]+a[path[0]]+a[path[1]]!==p.goal)return false
 path.push(i);done=path.length===3;break
 default:if(s[path.length]!==i)return false
 path.push(i);done=path.length===s.length
 }
 w.done=done;return true
}
function watered(a,n){
 let set=new Set([0])
 for(let j of set)[j-n,j+1,j+n,j-1].forEach((k,d)=>{
 if(Math.abs(j%n-k%n)+Math.abs(Math.floor(j/n)-Math.floor(k/n))===1&&(a[j]&(1<<d))&&(a[k]&(1<<((d+2)%4))))set.add(k)
 })
 return set
}
