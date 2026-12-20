import {velocity,mastery} from './engine.js'
// Las marcas locales nunca se presentan como una clasificación pública.
// Un futuro servidor validará las sesiones de juego y firmará cada resultado.
// El adaptador solo consulta clasificaciones de ese servidor, sin enviar saldos locales.
export const categories=[
 ['strength','Fuerza general'],['push','Empuje'],['pull','Tirón'],['core','Core'],['technique','Técnica'],
 ['speed','Velocidad'],['level','Nivel'],['mastery','Skills dominadas'],['prestige','Prestigio'],['personal','Récords de skills']
]
export function localMarks(s){
 const [push,pull,core,technique,,strength]=s.life.points
 return {strength,push,pull,core,technique,speed:Math.max(s.life.topSpeed||100,velocity(s)),level:s.life.level,
  mastery:s.stats.filter((a,i)=>mastery(s,i)===5).length,prestige:s.life.pe,personal:s.stats.map(a=>a.best)}
}
export class ServerRankings{
 constructor(provider){this.provider=provider}
 async read(category,season,skillId){
  if(!categories.some(([k])=>k===category))throw new Error('Categoría desconocida')
  const rows=await this.provider.validatedStandings({category,season,skillId})
  return rows.filter(r=>r.status==='validated'&&Number.isFinite(r.score)&&r.rank>0)
 }
 async requestValidation(sessionId){
  return this.provider.finishSession({sessionId})
 }
}
