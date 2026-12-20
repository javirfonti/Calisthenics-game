import * as E from './engine.js'
import {attrs,signs,colors,exercise,ringDips,skills,muscles,masteryGoals,days,coach,nodeNames,gear,rarities,elite,branches,awards,rank,unlocks,parks,zones} from './data.js'
import {art,icon} from './icons.js'
import {localMarks,categories} from './records.js'
import {storage,hasLegacy} from './storage.js'

const nf=new Intl.NumberFormat('es-ES',{maximumFractionDigits:2})
export const fmt=n=>{
 if(!Number.isFinite(n))return '0'
 if(n<10000)return nf.format(Math.floor((n+1e-8)*100)/100)
 const j=Math.floor(Math.log10(n)/3)
 return j<5?nf.format(Number((n/1000**j).toPrecision(3)))+['','k','M','MM','B'][j]:n.toExponential(2).replace('.',',')
}
export const span=n=>n<60?Math.floor(n)+' s':n<3600?Math.floor(n/60)+' min '+Math.floor(n%60)+' s':Math.floor(n/3600)+' h '+Math.floor((n%3600)/60)+' min'
export const left=n=>Math.max(0,n).toFixed(1).replace('.',',')
const color=i=>'style="--tone:'+colors[i]+'"'
const stamp=t=>t?new Date(t).toLocaleDateString('es-ES',{day:'numeric',month:'short',year:'numeric'}):'Sin récord'
export const pages=[
 ['home','Inicio','Mis atributos','home'],['exercise','Ejercicios','Ejercicios','train'],
 ['skills','Skills','Skills','stars'],['up','Mejoras','Mejoras','boost'],['team','Entrenadores','Entrenadores','coach'],
 ['gear','Equipo','Equipamiento','bag'],['awards','Logros','Misiones y logros','trophy'],
 ['events','Retos','Retos y carreras','flag'],['prestige','Prestigio','Prestigio','crown']
]
export const hudIcons=(s)=>pages.map(([id,label,,pic])=>`<button data-act="nav" data-arg="${id}" aria-label="${label}" title="${label}">${icon(pic)}<span>${label}</span><i hidden></i></button>`).join('')
const slot=(act,arg='')=>`data-act="${act}" data-arg="${arg}"`
const ctl=(act,arg,text,cls='primary')=>`<button ${slot(act,arg)} class="${cls}"${act==='help'?' aria-label="Cómo jugar"':''}>${text}</button>`
const head=(text,op='')=>`<div class="minor"><strong>${text}</strong>${op}</div>`
const hint=text=>`<p class="hint">${text}</p>`
const pair=(n,v)=>`<div class="pair"><span>${n}</span><b>${v}</b></div>`
const banner=(pic,title,sub,extra='')=>`<div class="splash">${art(pic)}<div><b>${title}</b><small>${sub}</small></div>${extra}</div>`
const block=(pic,title,sub,extra='',action='',cls='')=>`<${action?'button':'div'} class="pick ${cls}" ${action}>${typeof pic==='string'&&pic.startsWith('<')?pic:'<div class="pic">'+art(pic)+'</div>'}<div class="copy"><b>${title}</b><small>${sub}</small></div>${extra}</${action?'button':'div'}>`
const badge=(text,cls='')=>`<span class="tag ${cls}">${text}</span>`
const list=(items,cls='')=>`<div class="rows ${cls}">${items.join('')}</div>`
export const resource=(i,n,more='')=>`<span class="resource" ${color(i)}>${art(signs[i])}${more}${fmt(n)}</span>`
const split=p=>`<div class="breakdown">${p.map((n,j)=>n>0?resource(j,n,'+'):'').join('')}</div>`
const meter=(num,max)=>`<div class="meter"><div style="width:${Math.min(100,num/max*100)}%"></div></div>`
const controls=(act,options,selected)=>`<div class="chips">${options.map(([id,label])=>`<button ${slot(act,id)} aria-pressed="${selected===id}">${label}</button>`).join('')}</div>`
const off=l=>badge(icon('lock')+' Nv. '+l)
const group=(i,str)=>`<em ${color(i)}>${str}</em>`
const goalText=i=>i===5?'FG':attrs[i].toLowerCase()
export const muscleText=i=>E.activeGroups(i).map(j=>attrs[j]).join(', ')
const perks=(s,type,i,q=1,b=0)=>{
 const o=E.offer(s,type,i,q,b),key=[type,i,q,b].join(',')
 if(!o)return ''
 if(o.n>=o.max)return badge(icon('check')+(o.max>1?'Máx.':'Activo'),'owned')
 if(o.reason)return o.req>1?off(o.req):badge(icon('lock'))
 return `<span class="buy" data-price="${key}"></span>`
}
const purchase=(type,i,q=1,b=0)=>slot('buy',[type,i,q,b].join(','))
const skillInfo=(s,i)=>`<button class="tiny more" ${slot('skillInfo',i)} aria-label="Detalles de ${skills[i][0]}">${icon('info')}</button>`
export function updatePrices(s,root){
 for(const el of root.querySelectorAll('[data-price]')){
  const [type,i,q,b]=el.dataset.price.split(',')
  const o=E.offer(s,type,+i,+q,+b)
  const k=[o.total,o.ok,o.amount].join()
  if(el.dataset.cache!==k){
   el.dataset.cache=k
   el.innerHTML=(o.attr===6?art('star'):art(signs[o.attr]))+fmt(o.total)+(o.amount>1?`<small>×${o.amount}</small>`:'')
  }
  const row=el.closest('button')
  row.classList.toggle('canBuy',!!o.ok)
  row.title=o.ok?'Comprar '+o.amount+' por '+o.total+' '+(o.attr===6?'PE':goalText(o.attr)):(o.total-o.available===1?'Te falta ':'Te faltan ')+fmt(Math.ceil((o.total-o.available)*100)/100)+' '+(o.attr===6?'PE':goalText(o.attr))
 }
}

export function home(s){
 const l=E.level(s),next=unlocks.find(x=>x[1]>l)
 const rows=attrs.map((a,i)=>`<button class="attribute" ${slot('attribute',i)} ${color(i)} title="Ver ${a.toLowerCase()} y sus mejoras">
 <span class="symbol">${art(signs[i])}</span>
 <div class="acopy"><strong>${a}</strong><small id="fat${i}"></small></div>
 <div class="counts"><strong id="pool${i}"></strong><small id="auto${i}"></small></div>
 <b id="total${i}"></b>
 </button>`).join('')
 const goal=next?`<button class="nextGoal" ${slot('nav',next[2])}>${art('badge')}<div><small>Próximo desbloqueo</small><b>${next[0]}</b></div><b>Nv. ${next[1]}</b></button>`:ctl('nav','prestige','Ver prestigio','primary')
 return `<div class="summary"><div class="legend"><span>Atributo</span><span>Disponible</span><span>Total</span></div><div class="attrs">${rows}</div>${goal}</div>`
}
export function activity(s,isSkill){
 const lv=E.level(s),catalog=isSkill?skills:exercise
 return head((isSkill?'Skills':'Ejercicios')+' disponibles',badge(catalog.filter(x=>lv>=x[1]).length+' / '+catalog.length))+
 list(catalog.map((m,i)=>{
  const [name,l]=m,open=lv>=l,selected=s.isSkill===isSkill&&s.selected===i&&!s.rings
  let text=isSkill?`<span data-duration="${i}"></span>`:group(m[2],'+'+fmt(m[3])+' '+goalText(m[2]))+' · '+fmt(m[5])+' s'
  if(isSkill&&!open)text=muscleText(i)
  if(!isSkill&&open)text=`<span data-grant="${i}"></span>`
  let tag=!open?off(l):selected?badge(icon('check')+'Activo','owned'):badge('Elegir')
  const main=block(isSkill?m[4]:m[6],name,text,tag,slot(isSkill?'pickSkill':'pick',i),(open?'':'faded ')+(selected?'chosen':''))
  return isSkill?`<div class="paired">${main}${skillInfo(s,i)}</div>`:main
 }),'moveList')+(!isSkill&&lv>=8?head('Variantes avanzadas')+block('rings',ringDips[0],s.equip[2]?`<span data-grant="3" data-rings="1"></span>`:'Consigue las anillas en Equipo',badge(s.rings?'Activo':s.equip[2]?'Elegir':'Ver equipo',s.rings?'owned':''),s.equip[2]?slot('pickRings',3):slot('nav','gear'),s.rings?'chosen':''):'')+hint(isSkill?'El nivel desbloquea cada skill. Tus totales fijan cuántos segundos aguantas. Pulsa la i para ver los requisitos y tus marcas.':'Mantén pulsado para repetir o activa Serie. La fatiga solo reduce la producción de los músculos que usas.')
}
function improvements(s,v){
 const q=v.qty
 if(v.attr>=0){
  const i=v.attr
  return ctl('back','up','Ver todos los atributos','actionText')+
   banner(signs[i],attrs[i],`<span data-wallet="${i}"></span> disponibles`)+
   head('Mejora base')+upgrade(s,i,q)+head('Especialización')+
   hint('Abre las dos ramas con la mejora base al nivel 3. Para la maestría necesitas ambas ramas y el nivel 6.')+
   `<div class="tree">${branches[i].map(([n,desc],b)=>{
     const o=E.offer(s,'node',i,1,b)
     return block(['wrap','bolt','star'][b],n,desc+(o.reason?' · '+o.reason:''),perks(s,'node',i,1,b),purchase('node',i,1,b),o.n?'chosen':'')
   }).join('')}</div>`
 }
 return head('Potencia por atributo')+list(attrs.map((a,i)=>`<div class="upgradeLine">${upgrade(s,i,q)}<button class="spec" ${slot('attribute',i)} aria-label="Especialización de ${a}">${icon('boost')}<span>Ramas</span></button></div>`))+hint('Cada nivel aporta un 10 % más al atributo de tus ejercicios. La fuerza global también aumenta la FG de skills y entrenadores. Cada rama se paga con su propio atributo.')
}
function upgrade(s,i,q){
 return block(signs[i],nodeNames[i],`Nv. ${s.up[i]}/10 · ${group(i,'×'+fmt(1+s.up[i]/10))} · <span data-wallet="${i}"></span> disp.`,perks(s,'up',i,q),purchase('up',i,q))
}
function team(s,v){
 const n=s.team.filter(Boolean).length
 return banner('whistle','Equipo · '+n+'/6','Con 2, 4 y 6 entrenadores distintos sumas un 5 % acumulable en cada tramo. El equipo genera puntos sin generar fatiga ni XP.',badge('×'+fmt(E.teamBoost(s)),'owned'))+
  head('Contratos','<b class="cash"><span data-wallet="5"></span> FG</b>')+
  list(coach.map(([name,req,attr,c,max,pic],i)=>block(pic,name,'Nv. '+s.team[i]+'/'+max+' · '+(attr<0?'+2 de cada atributo/s':group(attr,'+1 '+goalText(attr)+'/s'))+' por nivel',perks(s,'team',i,v.qty),purchase('team',i,v.qty),req>E.level(s)?'faded':'')))+
  head('Producción por segundo')+split(E.autoRate(s))+hint('En tu ausencia obtienes el '+Math.round(E.offlineRate(s)*100)+' % de la producción automática durante 8 h como máximo. El equipo profesional aporta también fuerza general directa. El contador Automático/s suma los seis atributos.')
}
function equipment(s){
 return head('Bonificaciones activas',badge(E.sum(s.equip)+' / '+gear.length))+
  list(gear.map(([name,l,price,r,txt,pic],i)=>block(pic,name,`<em class="rare${r}">${rarities[r]}</em> · ${txt}`,perks(s,'gear',i),purchase('gear',i),l>E.level(s)?'faded':s.equip[i]?'chosen':'')))+
  hint('Las compras se equipan al instante. Cada objeto se consigue una sola vez por carrera.')
}
function prestige(s){

 return banner('star',fmt(s.pe)+' puntos de élite','Obtenidos en total · '+fmt(s.life.pe)+' PE')+
  `<div class="box">${pair('Fuerza general total','<span data-wallet="5" data-total="true"></span>')}
   <div id="peMeter"></div><button class="primary" data-act="rebirth" id="rebirth"></button></div>`+
   hint('Ganas un PE al llegar a 10 000 de fuerza general, dos con 40 000 y tres con 90 000. Puedes obtener todas las skills sin renacer.')+
   head('Mejoras permanentes')+list(elite.map(([name,desc,pic],i)=>block(pic,name,'Nv. '+s.elite[i]+'/5 · '+desc+' por nivel',perks(s,'elite',i),purchase('elite',i))))
}
function wins(s,v){
 const tabs=controls('awardsTab',[[0,'Diarias'],[1,'Logros'],[2,'Carrera']],v.awards)
 if(v.awards===1)return tabs+head('Permanentes',badge(s.awards.length+'/'+awards.length))+list(awards.map(([title,desc,,pic,xp],i)=>block(pic,title,desc+' +'+xp+' XP',s.awards.includes(i)?badge(icon('check'),'owned'):icon('lock'),'',s.awards.includes(i)?'':'faded')))
 if(v.awards===2)return tabs+head('Misiones de carrera',badge(s.quest+'/'+E.campaign.length))+list(E.campaign.map(([name,,,fg,xp],i)=>block(i===s.quest?'chest':'flag',name,'+'+fg+' FG · +'+xp+' XP',i<s.quest?icon('check'):i===s.quest?'<span class="tag" id="careerTag"></span>':icon('lock'),i===s.quest?slot('claim'):'',i>s.quest?'faded':i===s.quest?'chosen':'')))
 return tabs+head('Misiones diarias')+list(E.dailies(s).map((q,i)=>block(q.claimed?'medal':'chest',q.label,'+'+q.fg+' FG · +'+q.xp+' XP',`<span class="tag" data-daily="${i}"></span>`,slot('daily',i),q.claimed?'faded':'')))+
 hint('Las tareas se renuevan a medianoche, hora de Madrid. Cobra las que hayas completado antes de que cambie el día.')+head('Historial')+ctl('board','','Ver mis mejores marcas','secondary')
}
function events(s,now){
 const lvl=E.level(s),d=E.eventId(s)
 return banner('boot','Velocidad · <span id="eventSpeed"></span> %','Aumenta al entrenar piernas. Solo influye en la pista. Los rivales son simulados.')+
 head('Evento diario')+block('flag',E.meets[d][0],'Participa hoy · +30 FG y +12 XP',s.daily.event?badge('Hecho','owned'):lvl>=E.meets[d][1]?badge('Correr'):off(E.meets[d][1]),slot('race',d))+
 head('Competiciones')+list(E.meets.map(([n,l,dist,,fg,xp],i)=>{
 const won=i===2?s.life.cups.includes(E.weekKey(now)):s.life.bestTimes[i]
 return block(['boot','watch','cup'][i],n+' · '+dist+' m',(i===2?'Victoria semanal':'Primer intento')+(won?' · Cobrado':' · +'+fg+' FG y '+xp+' XP'),lvl>=l?badge('Correr'):off(l),slot('race',i),lvl>=l?'':'faded')
 }))+
 head('Desafíos por tiempo')+list(E.challenges.map((c,i)=>block('timer',c.name,c.limit+' s · '+(s.life.circuits[i]?'Mejor '+left(s.life.circuits[i])+' s':'+'+c.fg+' FG y '+c.xp+' XP'),lvl>=c.level?badge('Ver'):off(c.level),slot('circuit',i))))+
 ctl('board','','Récords y resultados','secondary')
}
export function renderPage(s,v,t){
 const map={home:()=>home(s),exercise:()=>activity(s,false),skills:()=>activity(s,true),up:()=>improvements(s,v),team:()=>team(s,v),gear:()=>equipment(s),awards:()=>wins(s,v),events:()=>events(s,t),prestige:()=>prestige(s)}
 const title=pages.find(p=>p[0]===v.page)[2]
 const extra=['up','team'].includes(v.page)?controls('qty',[[1,'×1'],[10,'×10'],[Infinity,'Máx.']],v.qty):
   v.page==='home'?ctl('profile','',icon('strength')+' Perfil','mini'):
   v.page==='exercise'?ctl('zones','',icon('pin')+' Zonas','mini'):
   v.page==='skills'?ctl('board','','Récords','mini'):
   ctl('help','',icon('help'),'tiny')
 return {title,extra,body:map[v.page]()}
}


const $=id=>document.getElementById(id)
const txt=(n,v)=>{if(n&&n.textContent!==String(v))n.textContent=v}
const html=(n,v)=>{if(n&&n._value!==v){n.innerHTML=v;n._value=v}}
export function live(s,v,root){
 const a=E.autoRate(s)
 if(v.page==='home'){
  attrs.forEach((name,i)=>{
   txt($('pool'+i),fmt(s.pool[i]));txt($('total'+i),fmt(s.total[i]))
   txt($('auto'+i),a[i]?'+'+fmt(a[i])+'/s':'')
   const msg=i===5?'×'+fmt(E.fgFactor(s))+' global':i===3?'Control corporal':'Fatiga '+Math.floor(s.fatigue[i])+' %'
   txt($('fat'+i),msg)
   $('fat'+i).classList.toggle('tired',s.fatigue[i]>=50)
  })
 }
 if(v.page==='events')txt($('eventSpeed'),fmt(E.raceSpeed(s)))
 if(v.page==='awards'&&v.awards===2){
  const q=E.quest(s)
  if(q){
   txt($('careerTag'),q.done?'Cobrar':q.progress+' / '+q.goal)
   $('careerTag').classList.toggle('owned',q.done)
  }
 }
 if(v.page==='prestige'){
  const pe=E.potential(s),n=(pe+1)**2*10000
  html($('peMeter'),meter(s.total[5],n)+'<small>Siguiente punto a los '+fmt(n)+' de FG</small>')
  txt($('rebirth'),pe?'Renacer por '+pe+' PE':'Requiere 10 000 de FG')
  $('rebirth').disabled=!pe
 }
 for(const e of root.querySelectorAll('[data-wallet]')){
  txt(e,fmt((e.dataset.total?s.total:s.pool)[+e.dataset.wallet]))
 }
 for(const e of root.querySelectorAll('[data-duration]')){
  const i=+e.dataset.duration,n=E.skillSeconds(s,i)
  txt(e,n?'Hasta '+fmt(n)+' s · Dominio '+E.mastery(s,i)+'/5':'Faltan atributos · Ver requisitos')
 }
 for(const e of root.querySelectorAll('[data-grant]')){
  const i=+e.dataset.grant,rings=!!e.dataset.rings,ex=E.move(s,i,rings),p=E.perRep(s,i,rings)
  html(e,group(ex[2],'+'+fmt(p[ex[2]])+' '+goalText(ex[2]))+' · '+fmt(ex[5])+' s'+(rings?' · '+group(3,'+'+fmt(p[3])+' téc.'):''))
  e.closest('button').title='Cada repetición genera '+fmt(p[ex[2]])+' de '+goalText(ex[2])+', '+fmt(p[3])+' de técnica y '+fmt(p[5])+' de FG con el combo actual.'
 }
 if(v.page==='awards'&&v.awards===0){
  const ds=E.dailies(s)
  for(const e of root.querySelectorAll('[data-daily]')){
   const q=ds[+e.dataset.daily]
   txt(e,q.claimed?'Cobrado':q.done?'Cobrar':q.progress+' / '+q.goal)
   e.classList.toggle('owned',q.done&&!q.claimed)
  }
 }
 updatePrices(s,root)
}
export function skillDetails(s,i){
 const [name,l,req,points,pic]=skills[i],st=s.stats[i],secs=E.skillSeconds(s,i),m=E.mastery(s,i),target=secs+1
 const open=E.level(s)>=l
 return banner(pic,name,open?'Desbloqueada · máximo '+fmt(secs)+' s':'Se desbloquea en el nivel '+l,badge('×'+fmt(1+m*.02)))+
 head('Para aguantar '+fmt(target)+' s')+
 req.map((unit,j)=>unit?`<div class="requirement" ${color(j)}><div class="pair"><span>${art(signs[j])}${attrs[j]}</span><b>${fmt(s.total[j])} / ${fmt(unit*target)}</b></div>${meter(s.total[j],unit*target)}<small>${s.total[j]>=unit*target?'Objetivo alcanzado':'Faltan '+fmt(Math.ceil((unit*target-s.total[j])*100)/100)} · ${unit} por segundo</small></div>`:'').join('')+
 head('Producción actual por segundo')+split(E.skillRate(s,i))+
 hint('Base de '+fmt(E.sum(points))+' puntos/s. Al completar la duración fijada al inicio, ganas '+(2*(i+1))+' extra repartidos entre los atributos. No consumes puntos.')+
 (open&&secs?ctl('chooseSkill',i,s.isSkill&&s.selected===i?'Volver al entrenamiento':'Seleccionar '+name):
  open?ctl('study',i,'Entrenar el atributo que falta'):'')+
 head('Dominio '+m+' / 5',badge('+'+(m*2)+' %'))+
 meter(st.time,masteryGoals[m]||600)+
 hint(m===5?'Dominio máximo.':fmt(st.time)+' de '+masteryGoals[m]+' s para alcanzar el siguiente nivel.')+
 pair('Tiempo actual',fmt(st.current)+' s')+pair('Mejor marca',fmt(st.best)+' s')+pair('Último récord',stamp(st.recordAt))+
 pair('Tiempo acumulado',span(st.time))+pair('Ejecuciones',fmt(st.runs))+pair('Ejecuciones completas',fmt(st.completed))+pair('Puntos históricos',fmt(st.points))
}
function summary(s){
 const l=E.level(s)
 return banner('badge',rank(l)+' · Nv. '+l,fmt(s.xp)+' XP totales · '+fmt(E.xpFor(l+1)-s.xp)+' para subir')+
 pair('Repeticiones de esta carrera',fmt(E.sum(s.ex)))+
 pair('Repeticiones históricas',fmt(s.life.reps))+pair('Mayor racha',fmt(s.life.best))+
 pair('Velocidad por piernas',fmt(E.velocity(s))+' %')+pair('Fuerza general disponible',fmt(s.pool[5]))+
 pair('Renacimientos',s.life.resets)+
 (s.lastAway?ctl('lastAway','','Resumen de la última ausencia','secondary'):'')+
 head('Fatiga y recuperación')+muscles.map(i=>pair(attrs[i]+' · '+fmt(s.fatigue[i])+' %',fmt(E.recovery(s,i))+' /min')).join('')+
 head('Repeticiones por ejercicio')+exercise.map(([name],i)=>pair(name,fmt(s.life.ex[i]))).join('')+
 ctl('board','','Mis mejores marcas','secondary')+ctl('zones','','Cambiar de zona','secondary')
}
function records(s){
 const b=localMarks(s)
 return hint('Estas son tus marcas históricas en este navegador. Las carreras se disputan contra rivales simulados.')+
 categories.slice(0,-1).map(([id,name])=>pair(name,fmt(b[id])+(id==='speed'?' %':''))).join('')+
 head('Récords de skills')+list(skills.map(([name,,, ,pic],i)=>block(pic,name,'Dominio '+E.mastery(s,i)+'/5 · '+fmt(s.stats[i].runs)+(s.stats[i].runs===1?' ejecución':' ejecuciones'),badge(fmt(s.stats[i].best)+' s'),slot('skillInfo',i))))+
 head('Competiciones')+E.meets.map(([n],i)=>pair(n,s.life.bestTimes[i]?left(s.life.bestTimes[i])+' s':'Pendiente')).join('')+
 pair('Victorias',s.life.wins)+
 ctl('podium','','Mis mejores tiempos','secondary')+
 (s.life.results.length?head('Últimas carreras')+s.life.results.slice(0,5).map(r=>pair(stamp(r.date)+' · '+E.meets[r.id][2]+' m',r.place+'.º · '+left(r.time)+' s')).join(''):'')
}
function podium(s){
 const races=E.meets.map(([n,,distance],i)=>{
  const times=s.life.podiums?.[i]||[]
  return head(n,badge(distance+' m'))+(times.length?times.map((r,j)=>pair((j+1)+'.  '+stamp(r.date),r.time.toFixed(2).replace('.',',')+' s · '+r.place+'.º')).join(''):hint('Todavía no has corrido esta distancia.'))
 }).join('')
 return hint('Tus cinco mejores tiempos por distancia y el puesto de cada intento frente a rivales simulados.')+races+
 head('Circuitos')+E.challenges.map((c,i)=>pair(c.name,s.life.circuits[i]?left(s.life.circuits[i])+' s':'Pendiente')).join('')+
 ctl('board','','Ver todas las marcas','secondary')
}
function settings(s){
 return [['sound','Efectos de sonido'],['motion','Animaciones'],['floats','Puntos flotantes']].map(([key,title])=>
  `<button ${slot('toggle',key)} class="option" aria-checked="${s[key]}" role="switch">${title}<i></i></button>`).join('')+
  ctl('help','',icon('help')+'Cómo jugar','option menu')+
  ctl('profile','',icon('strength')+'Mi progreso','option menu')+
  ctl('zones','',icon('pin')+'Cambiar de zona','option menu')+
  ctl('transfer','',icon('bag')+'Exportar o importar partida','option menu')+
  ctl('rules','',icon('info')+'Economía y equilibrio','option menu')+
  ctl('classic','',icon('train')+'Modo clásico'+(hasLegacy()?' · partida anterior':''),'option menu')+
  hint(storage.ok?'Tu partida se guarda automáticamente en este navegador. El modo clásico y el nuevo tienen guardados independientes.':'El guardado no está disponible en este navegador. No cierres la página para conservar tu progreso.')+
  ctl('reset','','Borrar esta partida','danger')
}
function zoneMenu(s){
 return hint('Los niveles abren nuevas zonas y actividades. Puedes entrenar lo que hayas desbloqueado en cualquier escenario, sin cambiar tu producción.')+
 list(zones.map(([name,l,park,desc],i)=>block('<div class="view v'+park+'"></div>',name,desc,
 l>E.level(s)?off(l):s.zone===i?badge('Actual','owned'):badge('Ir'),slot('zone',i)+(l>E.level(s)?' disabled':''),s.zone===i?'chosen':'')))+
 head('Paisajes del parque')+list(parks.map(([name,l],i)=>block('<div class="view v'+i+'"></div>',name,'Parque urbano',l>E.level(s)?off(l):s.park===i?badge('Actual','owned'):badge('Ir'),slot('sky',i)+(l>E.level(s)?' disabled':''))))
}
function guide(){
 return list([
  block('boot','Recorre el parque','Muévete con W, A, S y D. Mantén Mayús para correr y pulsa M para abrir el plano. En el móvil, usa las flechas y toca el minimapa.'),
  block('muscle','Elige una estación','Acércate a una zona de color y pulsa E, o toca el nombre del ejercicio. Si hay un candado, verás qué necesitas para desbloquearlo.'),
  block('pull','Entrena y cambia de zona','Pulsa Espacio o Entrenar. Mantén pulsado o activa Serie para repetir. Con E o Esc dejas el aparato. También puedes ir directamente desde Ejercicios o Skills.'),
  block('aim','Cámara 3D','Arrastra para girar la cámara. Usa la rueda del ratón, dos dedos o el botón del cubo para cambiar la distancia. El botón de la flecha circular recupera la vista inicial.'),
  block('bolt','Elige en qué invertir','Cada atributo tiene un total que conserva tu progreso y un saldo disponible para gastar. La fuerza general (FG) paga entrenadores y equipo.'),
  block('fire','Combo y fatiga','Cada 10 repeticiones seguidas, el multiplicador de FG sube en 1, hasta ×5. Descansa o cambia de grupo para recuperar producción.'),
  block('timer','Entrena una skill','Al nivel 6 llega el L-sit. Pulsa su botón de información para ver los requisitos. Acumula segundos y completa el tiempo inicial para cobrar el bonus.'),
  block('chest','Recoge tus premios','Pulsa el cofre al terminar una misión y consulta las diarias en Logros. Los entrenadores generan atributos incluso cuando te vas.'),
  block('boot','Pon a prueba tus piernas','En Retos puedes correr, completar circuitos y disputar la copa semanal. Para cambiar el paisaje, pulsa en el nombre de la zona.')
 ],'guide')+ctl('close','','A entrenar')
}
function rules(){
 return head('Puntos y experiencia')+hint('Cada repetición entrega su base y una fracción de técnica. Se multiplican por el estado diario, la potencia del atributo, la fatiga y las bonificaciones del equipo. Cada nivel de potencia suma un 10 % al ejercicio. El precio se redondea hacia arriba después de multiplicar el coste base por 1,8 elevado a los niveles que ya tienes. Así, la sexta mejora de empuje cuesta 473. En contratos se usa 1,7.')+
 hint('El 10 % de los puntos producidos se convierte además en fuerza general. El combo multiplica solo la FG de las repeticiones. La experiencia base es 1,2 veces lo producido al entrenar, sin volver a contar la FG. Los entrenadores dan atributos y FG, sin XP ni fatiga. El nivel L requiere 50 × (L − 1) elevado a 1,7 XP acumulados.')+
 head('Fatiga y habilidades')+hint('Cada repetición suma 0,15 de fatiga al grupo activo, o 0,25 en explosivas. Cada segundo de skill suma 0,30 a cada grupo implicado. Pierdes un 0,35 % de rendimiento por punto, con un mínimo del 65 %. Cada grupo en reposo recupera 1 punto por minuto de base.')+
 hint('En las skills, cada grupo tiene su fatiga y la técnica usa la media de los grupos implicados. Se aplican dominio, ramas, equipo, estado diario y prestigio. En Muscle-up, Front Lever, One Arm Pull-up y Full Planche se han trasladado 0,25 puntos/s del atributo principal al que faltaba, sin alterar el total base.')+
 hint('Para obtener la duración se divide el total de cada atributo entre su requisito y se toma el menor número de segundos enteros. Cada 10, 30, 90, 240 y 600 s acumulados ganas un nivel de dominio (+2 %). El bonus final es el doble de la dificultad. Tras una ejecución hay una pausa de 2 a 5,9 s antes de iniciar otra skill.')+
 head('Equilibrio')+hint('Las repeticiones duran de 0,91 a 2,4 s. El objetivo de 60–90 min para la Full Planche presupone juego activo, alternar grupos, mejorar atributos y contratar entrenadores. Puedes avanzar más rápido o despacio según tu estrategia.')+
 head('Progresión simulada')+hint('Partida nueva con día normal, un 9 % de pausas y compras frecuentes. Los tiempos indican cuándo se desbloquea cada ejercicio o se reúne lo necesario para aguantar un segundo de una skill. Las cifras varían según el día y cómo entrenes.')+
 [['Fondos','1 min 18 s'],['Dominadas','2 min 03 s'],['L-sit','4 min 27 s'],['Handstand','7 min 28 s'],['Muscle-up','10 min 24 s'],['Front Lever','18 min 57 s'],['Human Flag','29 min 55 s'],['One Arm Pull-up','43 min'],['Full Planche','75 min 26 s']].map(([n,t])=>pair(n,t)).join('')+
 hint('La primera Full Planche de 1 s se completó a los 75 min 27 s. Con la misma estrategia, los siete estados diarios dieron tiempos entre 62 min 25 s y 89 min 34 s.')+
 head('Prestigio y velocidad')+hint('Al renacer cobras la parte entera de la raíz cuadrada de la FG acumulada dividida entre 10 000. La velocidad crece con tus piernas y se acerca al 150 %. Afecta a las carreras, sin acelerar los ejercicios.')
}
export function modal(s,mode,arg,now){
 if(mode==='podium')return ['Mis mejores tiempos',podium(s)]
 if(mode==='profile')return ['Tu progreso',summary(s)]
 if(mode==='board')return ['Mis marcas',records(s)]
 if(mode==='settings')return ['Ajustes',settings(s)]
 if(mode==='help')return ['Cómo jugar',guide()]
 if(mode==='rules')return ['Economía y equilibrio',rules()]
 if(mode==='skillInfo')return [skills[arg][0],skillDetails(s,+arg)]
 if(mode==='zones')return ['Zonas',zoneMenu(s)]
 if(mode==='day')return ['Estado diario',banner('star',days[s.daily.index][0]+' · ×'+fmt(E.dayBoost(s)),stamp(now))+hint('El estado se sortea a medianoche, hora de Madrid. Afecta a la producción durante todo el día. Al volver, las ganancias por ausencia se calculan con el estado que tenías al salir.')+days.map(([name,m,p],i)=>pair((s.daily.index===i?'✓ ':'')+name+' · ×'+fmt(m),p+' %')).join('')]
 if(mode==='away'){
  return ['¡Has vuelto!',banner('timer',span(arg.elapsed)+' fuera',Math.round(100*(arg.efficiency??E.offlineRate(s)))+' % de producción automática · máximo 8 h')+
  hint('Se ha aplicado tu estado al salir, '+days[arg.daily][0].toLowerCase()+' (×'+fmt(days[arg.daily][1])+'). Tus músculos han descansado.')+attrs.map((a,i)=>pair(a,resource(i,arg.points[i],'+'))).join('')+ctl('close','','Continuar')]
 }
 if(mode==='circuit'){
  const c=E.challenges[arg]
  return [c.name,hint('Completa estas series en '+c.limit+' segundos. La primera comienza al instante. Cuando cambie el ejercicio, pulsa Entrenar o Espacio para iniciar la siguiente serie. Si sales del juego, el circuito se interrumpe.')+c.sets.map(([i,n])=>pair(exercise[i][0],n+' rep.')).join('')+hint('Primera victoria · +'+c.fg+' FG y +'+c.xp+' XP.')+ctl('beginCircuit',arg,'Empezar circuito')]
 }
 if(mode==='rebirth')return ['Renacer',banner('star','+'+E.potential(s)+' puntos de élite','Saldo tras renacer · '+(s.pe+E.potential(s))+' PE')+hint('Volverás al nivel 1. Se reinician los atributos de la carrera, el equipamiento, los entrenadores, las mejoras normales y las misiones de carrera. Conservas tus récords, dominio, estadísticas, logros, misiones diarias y mejoras de élite.')+ctl('doPrestige','','Sí, renacer')+ctl('close','','Cancelar','cancel')]
 if(mode==='reset')return ['Borrar partida',hint('Esto borra el progreso de esta versión, los récords, el dominio y el prestigio. Tu partida clásica se conserva. Esta acción es irreversible.')+ctl('doReset','','Sí, borrar esta partida','primary erase')+ctl('close','','Cancelar','cancel')]
 return ['Cómo jugar',guide()]
}
