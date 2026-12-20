// Formato de intercambio local para ambos modos. No se envían partidas por red.
import {KEY,PREVIOUS,decode} from './storage.js'
import {fresh,level,campaign,meets} from './engine.js'
import {fresh as classic,level as classicLevel,decode as decodeClassic,quests,awards} from './clasico/engine.js'

export const MAX_BYTES=2*1024*1024
export const BEFORE=KEY+'.antes-de-importar'
export const CHANGE=KEY+'.cambio'
const names={v2:KEY,v1:PREVIOUS}
const check=ok=>{if(!ok)throw new Error('Partida no válida')}
const natural=n=>Number.isSafeInteger(n)&&n>=0
const validDate=t=>Number.isFinite(t)&&t>=0&&t<8.64e15
const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)
function shape(value,sample,depth=0){
 check(depth<7)
 if(sample===null)return
 if(Array.isArray(sample)){
  check(Array.isArray(value))
  if(sample.length){
   check(value.length===sample.length)
   sample.forEach((v,i)=>shape(value[i],v,depth+1))
  }else check(value.length<=10000)
 }else if(plain(sample)){
  check(plain(value))
  for(const key of Object.keys(sample))shape(value[key],sample[key],depth+1)
 }else if(typeof sample==='number')check(Number.isFinite(value)&&Math.abs(value)<1e100&&(sample<0||value>=0))
 else check(typeof value===typeof sample)
}
function race(r){
 check(plain(r)&&natural(r.id)&&!!meets[r.id]&&natural(r.place)&&r.place>=1&&r.place<=4&&validDate(r.date)&&Number.isFinite(r.time)&&r.time>0)
}
function validateNew(x){
 check(plain(x)&&x.version===2&&validDate(x.saved))
 const s=decode(JSON.stringify(x))
 shape(s,fresh(s.saved,.5))
 check(/^\d{4}-\d\d-\d\d$/.test(s.daily.date)&&Number.isFinite(Date.parse(s.daily.date)))
 check(s.daily.maxSkill>=-1&&s.daily.maxSkill<=6&&s.daily.start>=1)
 check([s.quest,s.selected,s.park,s.zone,s.sky,s.pe,s.daily.chosen,s.daily.index].every(natural)&&s.quest<=campaign.length)
 check(s.awards.every(natural)&&s.life.cups.every(natural)&&s.daily.claimed.every(natural))
 check(s.life.results.length<=30&&s.life.podiums.every(b=>b.length<=5))
 s.life.results.forEach(race)
 s.life.podiums.flat().forEach(race)
 check(s.stats.every(st=>validDate(st.recordAt)&&natural(st.time)&&natural(st.best)&&st.best<=st.time))
 if(s.skill)shape(s.skill,{id:0,limit:0,elapsed:0,seconds:0,points:0})
 if(s.circuit)shape(s.circuit,{id:0,age:0,step:0,progress:0,waiting:false})
 if(s.lastAway)shape(s.lastAway,{daily:0,elapsed:0,points:[0,0,0,0,0,0],efficiency:0})
 check(s.verified===undefined||typeof s.verified==='boolean')
 return s
}
function validateClassic(x){
 check(plain(x)&&x.version===1&&validDate(x.saved))
 shape(x,classic())
 check(natural(x.quest)&&x.quest<=quests.length&&x.trophies.every(n=>natural(n)&&awards[n]))
 check(x.items.every(natural)&&x.counts.every(natural))
 return decodeClassic(JSON.stringify(x))
}
function clean(games){
 check(plain(games))
 const valid={}
 if(Object.hasOwn(games,'v2'))valid.v2=validateNew(games.v2)
 if(Object.hasOwn(games,'v1'))valid.v1=validateClassic(games.v1)
 check(valid.v1||valid.v2)
 return valid
}
export function readCopy(raw){
 check(typeof raw==='string'&&raw.length>0&&raw.length<=MAX_BYTES)
 const x=JSON.parse(raw.trim(),(name,value)=>{
  check(!['__proto__','prototype','constructor'].includes(name))
  return value
 })
 if(x?.version===2)return clean({v2:x})
 if(x?.version===1)return clean({v1:x})
 check(x?.game==='Bar Rush'&&x.format===1)
 return clean(x.games)
}
export function encodeCopy(games){
 return JSON.stringify({game:'Bar Rush',format:1,games:clean(games)})
}
export function summary(games){
 return Object.entries(games).map(([v,s])=>({
  mode:v==='v2'?'Bar Rush':'Modo clásico',
  level:v==='v2'?level(s):classicLevel(s).l,
  reps:v==='v2'?s.life.reps:s.records,saved:s.saved
 }))
}
export function current(store){
 const games={},missing=[]
 for(const [v,k] of Object.entries(names)){
  const raw=store.getItem(k)
  if(!raw)continue
  try{
   games[v]=v==='v2'?validateNew(JSON.parse(raw)):validateClassic(JSON.parse(raw))
  }catch{missing.push(v)}
 }
 return {games,missing}
}
export function restore(store,input){
 const incoming=clean(input)
 const old=current(store).games
 const writes=[]
 if(Object.keys(old).length)writes.push([BEFORE,encodeCopy(old)])
 for(const [v,s] of Object.entries(incoming)){
  const text=JSON.stringify(s)
  writes.push([names[v],text])
  if(v==='v2')writes.push([KEY+'.backup',text])
 }
 // Esta marca impide que una pestaña abierta con datos antiguos sobrescriba la importación.
 writes.push([CHANGE,Date.now()+'-'+Math.random()])
 const previous=writes.map(([key])=>[key,store.getItem(key)])
 let done=0
 try{
  for(const [key,value] of writes){store.setItem(key,value);done++}
 }catch(err){
  for(const [key,value] of previous.slice(0,done).reverse()){
   if(value===null)store.removeItem(key)
   else store.setItem(key,value)
  }
  throw err
 }
}

