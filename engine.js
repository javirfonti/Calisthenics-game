import {ringDips,exercise,skills,muscles,masteryGoals,days,coach,basePrices,gear,awards,zones,elite} from './data.js'
export const zeros=(n=6)=>Array(n).fill(0)
export const sum=a=>a.reduce((p,n)=>p+n,0)
const clamp=(x,low=0,high=100)=>Math.min(high,Math.max(low,x))
export const xpFor=l=>50*(l-1)**1.7
export const level=s=>Math.floor((s.xp/50)**(1/1.7)+1e-10)+1
export const mastery=(s,i)=>masteryGoals.filter(n=>s.stats[i].time>=n).length
export const combo=s=>1+Math.min(4,Math.floor(s.streak/10))
export const velocity=s=>100+50*(1-Math.exp(-s.total[4]/20000))
export const raceSpeed=s=>Math.min(150,velocity(s)*(tree(s,4,2)?1.08:1))
export const fatigueFactor=f=>1-.0035*clamp(f)
export const potential=s=>Math.floor(Math.sqrt(s.total[5]/10000))
export const skillSeconds=(s,i)=>Math.min(...skills[i][2].map((n,j)=>n?Math.floor(s.total[j]/n):Infinity))
export const tree=(s,i,b)=>Boolean(s.nodes[i]&(1<<b))
export const activeGroups=i=>[0,1,2].filter(j=>skills[i][2][j]>0)
export const dayBoost=s=>days[s.daily.index][1]
export function roll(r){
 let t=r*100
 for(let i=0;i<days.length;i++){t-=days[i][2];if(t<0)return i}
 return days.length-1
}
const madrid=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',hour12:false,year:'numeric',month:'2-digit',day:'2-digit'})
export const dateKey=t=>madrid.format(new Date(t))
function newDay(date,l,index){
 const ex=exercise.filter(a=>a[1]<=l).length
 const n=Number(date.replaceAll('-',''))
 const options=ex<3?[0,0,0]:[0,Math.min(4,ex-1),ex-1]
 const pick=options[n%3]
 // Las tareas se fijan al inicio del día y se adaptan al nivel alcanzado.
 return {date,index,ex:zeros(8),skill:zeros(7),points:zeros(),runs:0,claimed:[],event:false,chosen:pick,
 maxSkill:skills.findLastIndex(x=>x[1]<=l),start:l,races:0,best:0}
}
export function fresh(t=Date.now(),random=Math.random()){
 return {version:2,saved:t,xp:0,total:zeros(),pool:zeros(),fatigue:zeros(5),rest:zeros(5),
  up:zeros(),nodes:zeros(),equip:zeros(gear.length),team:zeros(),elite:zeros(5),pe:0,
  selected:0,isSkill:false,rings:false,zone:0,park:0,sky:0,current:2,streak:0,window:0,cool:0,interval:0,wait:0,
  skill:null,ex:zeros(8),best:0,completed:0,quest:0,newUnlock:false,
  sound:true,motion:true,floats:true, daily:newDay(dateKey(t),1,roll(random)),
  stats:skills.map(()=>({best:0,current:0,time:0,runs:0,completed:0,points:0,recordAt:0})),
  awards:[],life:{ex:zeros(8),reps:0,best:0,points:zeros(),level:1,quests:0,resets:0,pe:0,
    wins:0,results:[],podiums:[[],[],[]],bestTimes:[0,0,0],circuits:[0,0],cups:[]},
  notices:[],circuit:null,lastAway:null}
}
export function notice(s,text,pic='bolt'){
 s.notices.push([text,pic]);if(s.notices.length>5)s.notices.shift()
}
export function switchDay(s,t,r=Math.random()){
 const date=dateKey(t)
 if(date<=s.daily.date)return false
 s.daily=newDay(date,level(s),roll(r))
 notice(s,'Nuevo día · '+days[s.daily.index][0],'star')
 return true
}
export const move=(s,i=s.selected,rings=s.rings&&s.selected===i)=>i===3&&rings&&s.equip[2]?ringDips:exercise[i]
export function select(s,i,skill=false,rings=false){
 if(rings&&(i!==3||skill||!s.equip[2]||level(s)<ringDips[1]))return false
 const list=skill?skills:exercise
 if(!Number.isInteger(i)||!list[i]||level(s)<list[i][1]||s.skill)return false
 s.selected=i;s.isSkill=skill;s.rings=rings;s.current=skill?list[i][4]:move(s)[6]
 return true
}
export function location(s,i,style=s.sky){
 if(!zones[i]||level(s)<zones[i][1]||![0,1,2].includes(style)||level(s)<[1,4,8][style])return false
 s.zone=i;s.sky=style;s.park=i?zones[i][2]:style
 return true
}
export function bonusXP(s,n){
 const old=level(s)
 s.xp+=n
 const l=level(s)
 s.life.level=Math.max(l,s.life.level)
 if(l>old){
  if(skills.some(a=>a[1]>old&&a[1]<=l))s.newUnlock=true
  const list=[...exercise,...skills,...zones.slice(1)].filter(a=>a[1]>old&&a[1]<=l)
  notice(s,'¡Nivel '+l+'!'+(list.length?' · '+list.map(m=>m[0]).join(' y '):''),'badge')
 }
}
export function checkAwards(s){
 const wins=[]
 awards.forEach(([title,,test,pic,xp],i)=>{
  if(s.awards.includes(i)||!test(s))return
  s.awards.push(i);wins.push(i)
  bonusXP(s,xp)
  notice(s,title+' · +'+xp+' XP',pic)
 })
 return wins
}
const mu=(s,i)=>1+.1*s.up[i]
const globalBonus=s=>1+.1*s.elite[0]
const gearBonus=(s,i)=>1+[.05*s.equip[1],.05*s.equip[0]+.1*s.equip[4],.05*s.equip[5],.05*s.equip[2],.05*s.equip[6],.05*(s.equip[10]+s.equip[11])][i]
export const fgFactor=s=>mu(s,5)*gearBonus(s,5)
function withFG(s,p,amount=1,extra=0){
 const out=p.slice(0,5)
 out[5]=(sum(out)*.1*amount+extra)*fgFactor(s)
 return out
}
function credit(s,p,active=false){
 for(let j=0;j<6;j++){
  const n=p[j]
  s.total[j]+=n;s.pool[j]+=n;s.life.points[j]+=n;s.daily.points[j]+=n
 }
 if(active)bonusXP(s,sum(p.slice(0,5))*1.2*(1+.1*s.elite[4]))
}
export function reward(s,fg,xp){
 credit(s,[0,0,0,0,0,fg])
 bonusXP(s,xp)
}
export function perRep(s,i=s.selected,rings=undefined){
 const [,,j,b,tec]=move(s,i,rings)
 const f=dayBoost(s)*fatigueFactor(s.fatigue[j])*globalBonus(s)*(1+.1*s.equip[3])
 const specialized=tree(s,j,1)&&(j!==0||[2,3].includes(i))
 const v=zeros()
 v[j]=b*f*mu(s,j)*gearBonus(s,j)*(specialized?1.12:1)
 v[3]=tec*f*mu(s,3)*gearBonus(s,3)*(tree(s,3,0)?1.12:1)*(1+.1*s.elite[3])
 return withFG(s,v,combo(s))
}
export function skillRate(s,i=s.selected){
 const groups=activeGroups(i)
 const mean=sum(groups.map(j=>s.fatigue[j]))/groups.length
 const common=dayBoost(s)*(1+.02*mastery(s,i))*globalBonus(s)*(1+.1*s.elite[1])*(1+.05*s.equip[12])
 const v=zeros()
 skills[i][3].forEach((value,j)=>{
  const fatigue=j===3?mean:s.fatigue[j]
  const spec=j===3?(1+.1*s.elite[3])*(tree(s,3,1)?1.1:1):tree(s,j,2)?1.08:1
  v[j]=value*common*fatigueFactor(fatigue)*gearBonus(s,j)*spec
 })
 return withFG(s,v)
}
export const teamBoost=s=>(1+.05*[2,4,6].filter(n=>s.team.filter(Boolean).length>=n).length)
   *(tree(s,5,0)?1.1:1)*(1+.05*s.equip[13]+.1*s.equip[14])
export const offlineRate=s=>tree(s,5,1)?.6:.5
export function autoRate(s){
 const k=teamBoost(s)*dayBoost(s)*globalBonus(s)
 const p=zeros()
 coach.forEach(([, ,j],i)=>{if(j>=0)p[j]+=s.team[i]*k})
 for(let j=0;j<5;j++)p[j]+=s.team[5]*2*k
 return withFG(s,p,1,s.team[5]*2*k)
}
export const recovery=(s,j)=>(1+(tree(s,j,0)?.5:0)+([s.equip[8],s.equip[7],s.equip[9],0,0][j]||0)*.1)
 *(1+.2*s.elite[2])*(tree(s,5,2)?1.2:1)
function tire(s,j,n,delay=0){
 s.fatigue[j]=clamp(s.fatigue[j]+n);s.rest[j]=delay
}
export function rep(s,i=s.selected){
 if(s.circuit?.waiting||s.isSkill||s.skill||s.cool>1e-7||i!==s.selected||!exercise[i]||level(s)<exercise[i][1])return false
 s.streak++;s.best=Math.max(s.streak,s.best);s.life.best=Math.max(s.life.best,s.best)
 const v=perRep(s,i),ex=move(s,i)
 s.window=ex[5]+1.5;s.cool=s.interval=ex[5]
 s.life.reps++;s.life.ex[i]++;s.ex[i]++;s.daily.ex[i]++
 credit(s,v,true)
 tire(s,ex[2],i===7?.25:.15,ex[5])
 if(s.circuit)advanceCircuit(s,i)
 return v
}
export function startSkill(s,i=s.selected){
 if(!s.isSkill||s.selected!==i||!skills[i]||s.skill||s.cool>1e-7||s.wait>1e-7||level(s)<skills[i][1])return false
 const max=skillSeconds(s,i)
 if(!max)return false
 s.skill={id:i,limit:max,elapsed:0,seconds:0,points:0}
 s.stats[i].current=0
 s.streak=0;s.window=0
 return true
}
export function endSkill(s){
 const run=s.skill
 if(!run)return false
 const i=run.id,stat=s.stats[i]
 const complete=run.seconds>=run.limit
 if(run.seconds){stat.runs++;s.daily.runs++}
 if(complete){
  const indices=skills[i][2].map((n,j)=>n?j:-1).filter(j=>j>=0)
  const pts=2*(i+1),bonus=zeros()
  for(const j of indices)bonus[j]=pts/indices.length
  credit(s,withFG(s,bonus),true)
  stat.points+=pts;stat.completed++;s.completed++
  notice(s,skills[i][0]+' · '+run.seconds+' s · +'+pts+' extra','star')
 }
 stat.current=0
 s.skill=null
 s.wait=run.seconds?(2+i*.65)*(tree(s,3,2)?.8:1):0
 return complete
}
function skillTick(s,time){
 const run=s.skill,i=run.id,stat=s.stats[i]
 const v=skillRate(s,i),points=sum(v.slice(0,5))
 run.seconds++;run.points+=points
 stat.time++;stat.current=run.seconds;stat.points+=points;s.daily.skill[i]++
 if(run.seconds>stat.best){stat.best=run.seconds;stat.recordAt=time}
 credit(s,v,true)
 for(const j of activeGroups(i))tire(s,j,.30)
 if(run.seconds>=run.limit)endSkill(s)
 return v
}
function recover(s,dt,isAway){
 for(const j of muscles){
  const delay=Math.max(0,dt-s.rest[j])
  s.rest[j]=Math.max(0,s.rest[j]-dt)
  if(s.fatigue[j]&&(!s.skill||isAway||!activeGroups(s.skill.id).includes(j))){
    s.fatigue[j]=clamp(s.fatigue[j]-delay/60*recovery(s,j))
  }
 }
}
export function advance(s,dt,time=Date.now(),offline=false){
 if(!(dt>0)||!Number.isFinite(dt))return {automatic:zeros(),last:null}
 const secs=offline?Math.min(dt,28800)*offlineRate(s):dt
 const automatic=autoRate(s).map(n=>n*secs)
 credit(s,automatic)
 s.cool=Math.max(0,s.cool-dt);s.wait=Math.max(0,s.wait-dt)
 s.window=Math.max(0,s.window-dt);if(s.window<=0)s.streak=0
 if(s.circuit){
  s.circuit.age+=dt
  if(s.circuit.age>challenges[s.circuit.id].limit||offline){
    s.circuit=null;notice(s,'Circuito interrumpido · vuelve a intentarlo','watch')
  }
 }
 let last=null
 if(offline||!s.skill)recover(s,dt,offline)
 else{
  while(dt>1e-9&&s.skill){
   const ds=Math.min(dt,s.skill.seconds+1-s.skill.elapsed)
   recover(s,ds,false);s.skill.elapsed+=ds;dt-=ds
   if(s.skill.elapsed+1e-9>=s.skill.seconds+1){
     s.skill.elapsed=s.skill.seconds+1
     last=skillTick(s,time-dt*1000)
   }
  }
  if(dt>0){recover(s,dt,false);s.wait=Math.max(0,s.wait-dt)}
 }
 return {automatic,last}
}

// El coste siempre parte del valor sin redondear del nivel 1.
export const cost=(base,n,ratio=1.8)=>Math.ceil(base*ratio**n-1e-10)
export function offer(s,type,i,q=1,b=0){
 if(!Number.isInteger(i)||i<0||![1,10,Infinity].includes(q))return null
 let attr=5,req=1,reason='',max=1,n=0,price=()=>0
 if(type==='up'&&i<6){
  n=s.up[i];attr=i;max=10;price=k=>cost(basePrices[i],k)
 }else if(type==='node'&&i<6&&Number.isInteger(b)&&b>=0&&b<=2){
  attr=i;n=+tree(s,i,b)
  if(s.up[i]<(b===2?6:3))reason='Mejora base al nivel '+(b===2?6:3)
  else if(b===2&&(!tree(s,i,0)||!tree(s,i,1)))reason='Consigue las dos ramas'
  price=()=>Math.ceil([180,240,900][b]*(i===5?.45:i===3?.65:1))
 }else if(type==='team'&&coach[i]){
  n=s.team[i];req=coach[i][1];max=coach[i][4];price=k=>cost(coach[i][3],k,1.7)
 }else if(type==='gear'&&gear[i]){
  n=s.equip[i];req=gear[i][1];price=()=>gear[i][2]
 }else if(type==='elite'&&elite[i]){
  attr=6;n=s.elite[i];max=5;price=k=>k+1
 }else return null
 if(req>level(s))reason='Nivel '+req
 const available=attr===6?s.pe:s.pool[attr]
 let amount=0,total=0
 while(amount<q&&n+amount<max){
  const next=price(n+amount)
  if(q===Infinity&&amount&&total+next>available)break
  total+=next;amount++
 }
 return {n,max,amount,total,attr,req,reason,ok:!reason&&amount>0&&total<=available,available}
}
export function purchase(s,type,i,q=1,b=0){
 const o=offer(s,type,i,q,b)
 if(!o?.ok)return false
 if(o.attr===6)s.pe-=o.total
 else s.pool[o.attr]-=o.total
 if(type==='node')s.nodes[i]|=1<<b
 else if(type==='gear')s.equip[i]=1
 else s[type][i]+=o.amount
 return o
}
export function prestige(s,t){
 const points=potential(s)
 if(points<1||s.skill||s.circuit)return false
 const {life,stats,elite,pe,awards,sound,motion,floats,daily}=s
 life.topSpeed=Math.max(life.topSpeed||100,velocity(s));life.resets++;life.pe+=points
 Object.assign(s,fresh(t),{life,stats,elite,pe:pe+points,awards,sound,motion,floats,daily,verified:s.verified})
 return true
}
export const campaign=[
 ['Haz 15 flexiones',s=>s.ex[0],15,4,8],
 ['Mejora un atributo',s=>sum(s.up),1,5,8],
 ['Haz 20 sentadillas',s=>s.ex[1],20,8,8],
 ['Haz 10 fondos',s=>s.ex[3],10,10,10],
 ['Encadena 30 repeticiones',s=>s.best,30,10,12],
 ['Haz 15 dominadas',s=>s.ex[4],15,15,12],
 ['Contrata a 2 entrenadores',s=>s.team.filter(Boolean).length,2,20,12],
 ['Consigue 100 de core',s=>s.total[2],100,30,14],
 ['Acumula 5 s de L-sit',s=>s.stats[0].time,5,35,18],
 ['Haz 10 dominadas explosivas',s=>s.ex[7],10,55,18],
 ['Mantén el Handstand 2 s',s=>s.stats[1].best,2,65,20],
 ['Practica el Muscle-up',s=>s.stats[2].time,1,80,22],
 ['Desarrolla 3 especializaciones',s=>sum(s.nodes.map(x=>x.toString(2).split('1').length-1)),3,100,24],
 ['Mantén el Front Lever 3 s',s=>s.stats[3].best,3,155,35],
 ['Practica la Human Flag',s=>s.stats[4].time,1,255,42],
 ['Aguanta 1 s a una mano',s=>s.stats[5].best,1,400,55],
 ['Domina 1 s de Full Planche',s=>s.stats[6].best,1,800,80]
]
export function quest(s){
 const q=campaign[s.quest]
 if(!q)return null
 const [label,calc,goal,fg,xp]=q
 return {label,progress:Math.min(goal,Math.floor(calc(s))),goal,fg,xp,done:calc(s)>=goal}
}
export function dailies(s){
 const d=s.daily,ex=d.chosen
 const target=d.start<4?50:20+5*Math.floor(d.start/5)
 const list=[
  ['Haz '+target+' '+exercise[ex][0].toLowerCase(),d.ex[ex],target],
  ['Suma 100 puntos de piernas',d.points[4],100],
  d.maxSkill>=0?['Acumula 10 s de L-sit',d.skill[0],10]:['Consigue 100 de empuje',d.points[0],100],
  d.maxSkill>=0?['Realiza 5 ejecuciones de skills',d.runs,5]:['Haz 50 sentadillas',d.ex[1],50]
 ]
 return list.map(([label,progress,goal],i)=>({label,progress:Math.min(goal,Math.floor(progress)),goal,
  fg:4+d.start*2+i*2,xp:5+i*2,done:progress>=goal,claimed:d.claimed.includes(i)}))
}
export function claim(s,i=-1){
 const q=i===-1?quest(s):dailies(s)[i]
 if(!q?.done||q.claimed)return false
 if(i===-1)s.quest++
 else s.daily.claimed.push(i)
 s.life.quests++
 reward(s,q.fg,q.xp)
 return q
}
export const challenges=[
 {name:'Circuito de gimnasio',level:8,limit:55,sets:[[3,10],[4,8],[7,5]],xp:35,fg:55},
 {name:'Prueba de alto rendimiento',level:15,limit:90,sets:[[2,12],[5,18],[6,14],[7,10]],xp:70,fg:155}
]
export function beginCircuit(s,i){
 const c=challenges[i]
 if(!c||s.skill||s.circuit||level(s)<c.level)return false
 s.circuit={id:i,step:0,progress:0,age:0,waiting:false}
 return select(s,c.sets[0][0])
}
export function nextSet(s){
 if(!s.circuit?.waiting)return false
 s.circuit.waiting=false
 return true
}
function advanceCircuit(s,i){
 const r=s.circuit,c=challenges[r.id]
 if(c.sets[r.step][0]!==i||++r.progress<c.sets[r.step][1])return
 r.progress=0
 if(++r.step<c.sets.length){
   r.waiting=true
   select(s,c.sets[r.step][0]);notice(s,'Siguiente · '+exercise[s.selected][0],'flag')
   return
 }
 const old=s.life.circuits[r.id]
 if(!old||r.age<old)s.life.circuits[r.id]=r.age
 if(!old)reward(s,c.fg,c.xp)
 notice(s,'Circuito · '+r.age.toFixed(1).replace('.',',')+' s'+(!old?' · +'+c.fg+' FG':''),'cup')
 s.circuit=null
}
// Carreras locales. Los rivales se simulan y no representan a otros usuarios.
export const meets=[
 ['Sprint del parque',2,60,[.88,.94,1.04],12,8],
 ['Desafío de velocidad',8,100,[.96,1.04,1.12],30,18],
 ['Copa de élite',25,150,[1.09,1.19,1.29],480,65]
]
export const weekKey=t=>Math.floor((Date.parse(dateKey(t)) / 86400000+3)/7)
export const eventId=s=>(Date.parse(s.daily.date)/86400000)%2
export function newRace(s,id,t){
 const m=meets[id]
 if(!m||m[1]>level(s)||s.skill||s.circuit)return null
 const twist=id===2?(weekKey(t)%4)*.005:0
 return {id,distance:m[2],rivals:m[3].map(x=>(x+twist)*7),speed:7*raceSpeed(s)/100,
 age:0,meters:0,taps:0,boost:0,last:-1,done:false,place:0}
}
export function raceTap(r){
 if(!r||r.done||r.age-r.last<.27)return false
 const good=Math.abs(r.age/.84-Math.round(r.age/.84))<.18
 r.last=r.age
 if(good){r.taps++;r.boost=.75}
 return good
}
export function raceAdvance(s,r,dt,t){
 if(r.done||dt<=0)return false
 const boosted=Math.min(r.boost,dt)
 const remaining=r.distance-r.meters
 const move=(dt+boosted*.24)*r.speed
 r.boost-=boosted
 if(remaining>move){r.age+=dt;r.meters+=move;return false}
 const part=Math.min(remaining,boosted*1.24*r.speed)
 r.age+=part/(r.speed*1.24)+(remaining-part)/r.speed
 r.meters=r.distance;r.done=true;r.place=1+r.rivals.filter(v=>v*r.age>r.distance).length
 const m=meets[r.id],old=s.life.bestTimes[r.id],week=weekKey(t)
 r.personalBest=!old||r.age<old
 if(r.personalBest)s.life.bestTimes[r.id]=r.age
 const daily=r.id===eventId(s)&&!s.daily.event
 const weekly=r.id===2&&!s.life.cups.includes(week)&&r.place===1
 const first=r.id!==2&&!old
 if(daily)s.daily.event=true
 if(weekly)s.life.cups.push(week)
 if(r.place===1)s.life.wins++
 r.fg=(weekly||first?m[4]:0)+(daily?30:0)
 r.xp=(weekly||first?m[5]:0)+(daily?12:0)
 reward(s,r.fg,r.xp)
 s.daily.races++
 const entry={id:r.id,place:r.place,time:r.age,date:t}
 s.life.results.unshift(entry)
 s.life.podiums??=[[],[],[]]
 const board=s.life.podiums[r.id]
 board.push(entry);board.sort((a,b)=>a.time-b.time);board.splice(5)
 s.life.results=s.life.results.slice(0,30)
 return true
}
