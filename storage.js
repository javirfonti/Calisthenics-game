import {fresh,advance,switchDay,level,skillSeconds,select,location,offlineRate,challenges} from './engine.js'
import {days,skills,coach,awards,exercise} from './data.js'
export const KEY='bar-rush.es.game.v2'
export const PREVIOUS='bar-rush.es.game.v1'
export const hasLegacy=()=>{try{return !!localStorage.getItem(PREVIOUS)}catch{return false}}
export const storage={ok:true,warning:'',owner:true}
const finite=x=>Number.isFinite(x)&&x>=0
const check=(x)=>{if(!x)throw Error('Datos de partida no válidos')}
export function decode(raw){
 const s=JSON.parse(raw)
 check(s?.version===2&&finite(s.xp)&&finite(s.saved))
 const model=fresh(s.saved,.5)
 for(const name of ['total','pool','fatigue','rest','up','team','nodes','elite','equip','ex']){
  check(s[name]?.length===model[name].length&&s[name].every(finite))
 }
 check(s.pool.every((x,j)=>x<=s.total[j]+.001))
 for(const [a,cap] of [['up',10],['nodes',7],['elite',5],['equip',1],['fatigue',100]]){
  check(s[a].every(n=>n<=cap&&(a==='fatigue'||Number.isInteger(n))))
 }
 check(s.team.every((n,i)=>Number.isInteger(n)&&n<=coach[i][4]))
 check(days[s.daily?.index]&&s.daily.date&&s.daily.ex.length===8&&s.daily.skill.length===7)
 check(exercise[s.daily.chosen]&&Array.isArray(s.daily.claimed)&&s.daily.claimed.every(i=>[0,1,2,3].includes(i)))
 check(finite(s.daily.start)&&finite(s.life.quests)&&finite(s.life.pe)&&finite(s.life.level))
 check(s.stats?.length===skills.length&&s.stats.every(a=>[a.time,a.best,a.current,a.points,a.runs].every(finite)))
 if(s.circuit){
  const {id,step,age,progress}=s.circuit,challenge=challenges[id]
  check(challenge&&challenge.level<=level(s)&&challenge.sets[step]?.[0]===s.selected&&finite(age)&&age<=challenge.limit&&finite(progress)&&progress<challenge.sets[step][1]&&!s.isSkill)
 }
 if(s.lastAway)check(finite(s.lastAway.elapsed)&&days[s.lastAway.daily]&&s.lastAway.points.length===6&&s.lastAway.points.every(finite))
 check(s.life?.points?.length===6&&s.life.ex.length===8&&Array.isArray(s.life.results))
 check(s.awards.every(i=>awards[i])&&finite(s.pe))
 check(['cool','interval','wait','window','streak','quest'].every(k=>finite(s[k])))
 check([s.daily.points,s.life.points,s.daily.ex,s.daily.skill,s.life.ex].every(a=>Array.isArray(a)&&a.every(finite)))
 check(Array.isArray(s.daily.claimed)&&Array.isArray(s.life.cups)&&s.life.bestTimes.length===3&&s.life.circuits.length===2)
 if(!s.life.podiums)s.life.podiums=[0,1,2].map(i=>s.life.results.filter(r=>r.id===i).sort((a,b)=>a.time-b.time).slice(0,5))
 check(s.life.podiums.length===3&&s.life.podiums.every(board=>Array.isArray(board)&&board.every(r=>finite(r.time)&&finite(r.date)&&finite(r.place))))
 const pending=s.skill;s.skill=null
 check(select(s,s.selected,s.isSkill,!!s.rings)&&location(s,s.zone,s.sky))
 if(pending){
  check(s.isSkill&&pending.id===s.selected&&level(s)>=skills[pending.id][1]&&
   pending.limit<=skillSeconds(s,pending.id)&&pending.limit>0&&finite(pending.elapsed)&&
   pending.elapsed<pending.limit&&pending.seconds===Math.floor(pending.elapsed))
  s.skill=pending
 }
 s.notices=[]
 return s
}
export function read(){
 try{
  const raw=localStorage.getItem(KEY)
  if(!raw){
   if(localStorage.getItem(KEY+'.backup'))throw Error('Falta la partida principal')
   return null
  }
  return decode(raw)
 }catch{
  try{
   const backup=localStorage.getItem(KEY+'.backup')
   if(backup){const state=decode(backup);storage.warning='Se ha restaurado la última copia de seguridad.';return state}
  }catch{}
  storage.ok=false;storage.warning='No se ha podido abrir el guardado. Se conserva la copia anterior.'
  return null
 }
}
let backupAt=0
export function save(s,t,force=false){
 if(!storage.ok||!storage.owner)return
 try{
  s.saved=t
  const txt=JSON.stringify({...s,notices:[]})
  localStorage.setItem(KEY,txt)
  if(force||t-backupAt>=30000){
   localStorage.setItem(KEY+'.backup',txt);backupAt=t
  }
 }catch{storage.ok=false;storage.warning='Este navegador no permite guardar la partida.'}
}
export async function serverTime(){
 if(typeof window!=='undefined'&&window.location.protocol==='file:')return null
 const c=new AbortController(),timer=setTimeout(()=>c.abort(),3500)
 try{
   // El servidor de los propios recursos fecha el regreso. No se envía la partida.
   const r=await fetch('./icon.svg?reloj='+Math.random().toString(36).slice(2),{method:'HEAD',cache:'no-store',signal:c.signal})
   const n=Date.parse(r.headers.get('Date'))
   if(r.ok&&Number.isFinite(n))return n
 }catch{}
 finally{clearTimeout(timer)}
 return null
}
export function makeClock(start){
 let epoch=start,anchor=performance.now()
 return {
  now(){return epoch+performance.now()-anchor},
  sync(server){epoch=server;anchor=performance.now()}
 }
}
export function returnFromAway(s,server,sessionDelta=0){
 // El reloj del dispositivo nunca otorga progreso entre sesiones.
 const elapsed=server&&s.verified?Math.max(0,(server-s.saved)/1000):Math.max(0,sessionDelta)
 const previous=s.daily.index
 const {automatic}=advance(s,elapsed,server??s.saved,true)
 if(server){
  // La cabecera Date tiene precisión de un segundo. Nunca retroceder un reloj verificado.
  s.saved=s.verified?Math.max(s.saved,server):server
  switchDay(s,s.saved)
  s.verified=true
 }
 const result={elapsed,points:automatic,daily:previous,efficiency:offlineRate(s)}
 if(elapsed>=1&&automatic.some(n=>n>0))s.lastAway=result
 return result
}
export function resetSave(t,verified){
 const s=fresh(t);s.verified=verified;storage.ok=true;storage.warning=''
 save(s,t,true)
 return s
}
