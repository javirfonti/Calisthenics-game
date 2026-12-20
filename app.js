import * as E from './engine.js'
import {attrs,signs,colors,exercise,skills,zones,parks,days,coach,nodeNames,gear,elite,branches,rank} from './data.js'
import {icon,art} from './icons.js'
import {startScene} from './mundo/escena.js'
import {KEY,hasLegacy,read,save,returnFromAway,serverTime,storage,makeClock,resetSave} from './storage.js'
import {hudIcons,modal,renderPage,live,fmt,left} from './panels.js'
import {drawRace,raceSheet} from './races.js'

const $=id=>document.getElementById(id)
const text=(id,t)=>{const el=$(id);if(el&&el.textContent!==String(t))el.textContent=t}
const html=(id,t)=>{const el=$(id);if(el&&el._prev!==t){el.innerHTML=t;el._prev=t}}
const show=(id,b)=>{if($(id).hidden===!!b)$(id).hidden=!b}
const percent=(id,n)=>$(id).style.width=Math.min(100,Math.max(0,n*100))+'%'
const each=(q,fn)=>document.querySelectorAll(q).forEach(fn)
each('[data-i]',el=>el.outerHTML=icon(el.dataset.i))
each('[data-px]',el=>el.outerHTML=art(el.dataset.px))
$('rail').innerHTML=hudIcons()
$('streak').innerHTML='<i></i>'.repeat(10)
const dialog=$('dialog')
const server=await serverTime()
const revision=()=>{try{return localStorage.getItem(KEY+'.cambio')}catch{return null}}
const openedRevision=revision()
const existing=read()
let s=existing||E.fresh(server||Date.now())
if(!existing)s.motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
const away=returnFromAway(s,server)
const clock=makeClock(s.saved)
const scene=startScene($('park'),()=>s)
let ticked=clock.now(),lastDraw=0,lastSave=0,lastCheck=0,hiddenAt=0,waiting=false
let view={page:'home',qty:1,attr:-1,awards:0}
let race=null,racing=false,dialogMode=null,modalArg=null,hold=false,series=false,source='',queued=false,toastTimer,side=1,ctx
let markedPage='',dirty=true,newAward=false
const now=()=>clock.now()
const current=()=>s.isSkill?skills[s.selected]:E.move(s)
const locked=l=>l>E.level(s)
function sound(name='click'){
 if(!s.sound)return
 try{
  ctx??=new AudioContext()
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  const sets={rep:[160+E.combo(s)*24],buy:[415,622],ding:[523,660,784],quest:[523,660,784,1047],click:[442],error:[125,95]}
  for(const [i,hz] of (sets[name]||sets.click).entries()){
   const t=ctx.currentTime+i*.07,o=ctx.createOscillator(),v=ctx.createGain()
   o.connect(v);v.connect(ctx.destination)
   o.type=name==='rep'?'sine':'triangle';o.frequency.setValueAtTime(hz,t)
   if(name==='rep')o.frequency.exponentialRampToValueAtTime(hz*1.7,t+.056)
   v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(.064,t+.007)
   v.gain.exponentialRampToValueAtTime(.0001,t+(name==='rep'?.1:.2));o.start(t);o.stop(t+.21)
  }
 }catch{}
}
function soundUI(){
 html('sound',icon(s.sound?'audio':'mute'))
 const label=s.sound?'Silenciar sonido':'Activar sonido'
 $('sound').setAttribute('aria-label',label);$('sound').title=label
 document.body.classList.toggle('still',!s.motion)
}
function toast(message,pic='bolt',time=2400){
 clearTimeout(toastTimer)
 $('toasts').innerHTML='<div class="toast">'+art(pic)+'<span></span></div>'
 $('toasts').querySelector('span').textContent=message
 toastTimer=setTimeout(()=>{$('toasts').replaceChildren()},time)
}
function burst(){
 if(!s.motion)return
 for(let i=0;i<32;i++){
  const tag=document.createElement('i'),a=i*2.4,dist=100+Math.random()*180
  tag.style.cssText='--tx:'+Math.round(Math.cos(a)*dist)+'px;--ty:'+Math.round(Math.sin(a)*dist+35)+'px;background:'+colors[i%6]
  $('numbers').append(tag)
  setTimeout(()=>tag.remove(),1150)
 }
}
function floating(p){
 if(!s.motion||!s.floats)return
 const i=p.indexOf(Math.max(...p.slice(0,5)))
 const tag=document.createElement('span')
 side=-side
 tag.innerHTML='+'+fmt(p[i])+art(signs[i]);tag.style.color=colors[i]
 tag.className='float'
 tag.style.setProperty('--pos',(50+side*(12+Math.random()*5))+'%')
 tag.style.setProperty('--dx',(side*30)+'px')
 $('numbers').append(tag)
 setTimeout(()=>tag.remove(),980)
}
function notify(){
 if(E.checkAwards(s).length){newAward=true;dirty=true}
 if(!s.notices.length)return
 const levelUp=s.notices.findLast(([label])=>label.startsWith('¡Nivel'))
 const [message,pic]=levelUp||s.notices.at(-1)
 s.notices.length=0
 if(levelUp){sound('ding');burst();dirty=true}
 if(!dialog.open)toast(message,pic,levelUp?3400:1900)
}
function renderPanel(reset=false){
 const el=$('panel'),position=reset?0:el.scrollTop
 const {title,body,extra}=renderPage(s,view,now())
 text('pageName',title);html('extra',extra)
 el.innerHTML=body
 el.scrollTop=position
 markedPage=view.page
 $('rail').querySelectorAll('button').forEach(b=>b.setAttribute('aria-current',b.dataset.arg===view.page?'page':'false'))
 $('quest').parentElement.hidden=view.page!=='home'
 document.querySelector('aside').classList.toggle('dashboard',view.page==='home')
 dirty=false
}
function hud(){
 const l=E.level(s),base=E.xpFor(l),next=E.xpFor(l+1),auto=E.autoRate(s)
 const j=s.isSkill?skills[s.selected][3].indexOf(Math.max(...skills[s.selected][3])):current()[2]
 const per=s.isSkill?E.skillRate(s):E.perRep(s)
 text('bank',fmt(s.pool[5]));text('rate','+'+fmt(E.sum(auto)))
 text('per','+'+fmt(s.isSkill?E.sum(per.slice(0,5)):per[j]))
 text('perLabel',s.isSkill?'Skill / s':attrs[j]+' / rep.')
 $('per').style.color=colors[j];html('perPic',art(signs[j]))
 text('boost','×'+fmt(E.dayBoost(s)));text('dayName',days[s.daily.index][0])
 text('rank',rank(l));text('lvl','Nv. '+l);text('xpNum',Math.floor(s.xp-base)+' / '+Math.ceil(next-base)+' XP')
 percent('xpFill',(s.xp-base)/(next-base))
 text('multi','×'+E.combo(s))
 $('combo').classList.toggle('hot',s.streak>=10)
 ;[...$('streak').children].forEach((el,k)=>el.classList.toggle('on',s.streak>=40||k<s.streak%10))
 text('location',s.zone?zones[s.zone][0]:s.park?parks[s.park][0]:zones[0][0])
 text('moveTitle',current()[0])
 $('park').setAttribute('aria-label',(scene.exploring?'Paseo con WASD. Pulsa E junto a un ejercicio':current()[0])+' · '+$('location').textContent)
 const d=E.dailies(s)
 for(const el of $('rail').children){
  const key=el.dataset.arg
  const on=key==='up'?attrs.some((_,i)=>E.offer(s,'up',i)?.ok):
   key==='awards'?newAward||d.some(q=>q.done&&!q.claimed)||E.quest(s)?.done:
   key==='skills'?s.newUnlock&&l>=6:key==='prestige'?E.potential(s)>0:
   key==='team'?coach.some((_,i)=>E.offer(s,'team',i)?.ok):
   key==='gear'?gear.some((_,i)=>E.offer(s,'gear',i)?.ok):false
  el.querySelector('i').hidden=!on
 }
 const q=E.quest(s)
 text('qTag',!q?'Leyenda':q.done?'¡Recoger premio!':'Misión actual')
 text('qLabel',q?q.label:'Misiones completadas')
 text('qCount',q?fmt(q.progress)+' / '+fmt(q.goal):'100 %')
 percent('qFill',q?q.progress/q.goal:1)
 $('quest').classList.toggle('ready',!!q?.done)
 $('quest').setAttribute('aria-label',q?.done?'Recoger premio de la misión':q?.label||'Misiones')
 html('prize',q?art('bolt')+'+'+q.fg:'¡Hecho!')
 const len=s.isSkill?E.skillSeconds(s,s.selected):0
 let info=''
 if(s.circuit){
  const c=s.circuit,test=E.challenges[c.id]
  info=`Serie ${c.step+1}/${test.sets.length} · ${c.waiting?'Pulsa Entrenar':c.progress+'/'+test.sets[c.step][1]} · ${left(test.limit-c.age)} s`
 }else if(s.skill)info=`${left(s.skill.elapsed)} / ${fmt(s.skill.limit)} s · +${fmt(s.skill.points)} pts`
 else if(s.isSkill)info=s.wait>0?'Recuperación · '+left(s.wait)+' s':len?'Máximo '+fmt(len)+' s · Récord '+fmt(s.stats[s.selected].best)+' s':'Aún no aguantas 1 s'
 else if(s.streak)info=fmt(s.streak)+(s.streak===1?' repetición · ':' rep. seguidas · ')+fmt(s.fatigue[j])+' % de fatiga'
 text('runInfo',info);show('runInfo',!!info)
 const title=s.skill?'Parar':s.isSkill?!len?'Requisitos':'Ejecutar':'Entrenar'
 text('actionName',title);$('train').setAttribute('aria-label',title)
 $('train').classList.toggle('resting',s.isSkill&&s.wait>0)
 const loop=series||!!s.circuit
 $('repeat').setAttribute('aria-pressed',String(loop))
 $('repeat').title=s.circuit?'Cancelar el circuito':loop?'Detener la serie':'Repetir mientras el juego esté visible'
 html('repeat',icon(s.circuit?'close':loop?'pause':'play')+'<span>'+(s.circuit?'Salir':loop?'Pausa':'Serie')+'</span>')
 if(dirty||markedPage!==view.page)renderPanel()
 live(s,view,$('panel'))
 refreshStats()
}
function nav(page,attr=-1,awardsTab=0){
 if(!['home','exercise','skills','up','team','gear','awards','events','prestige'].includes(page))return
 view.page=page;view.attr=attr;view.awards=awardsTab
 if(page==='skills')s.newUnlock=false
 if(page==='awards')newAward=false
 renderPanel(true);hud()
 if(innerWidth<=840)$('rail').querySelector('[aria-current="page"]').scrollIntoView({block:'nearest',inline:'nearest'})
}
function release(src){
 if(src&&source!==src)return
 hold=false;source=''
 $('train').classList.remove('down')
}
function stopSeries(){
 series=false;release();queued=false
}
function open(mode,arg){
 if(['rebirth','circuit','reset'].includes(mode))stopSeries()
 if(mode==='race'){
  race=E.newRace(s,+arg,now())
  if(!race){toast('Termina primero el ejercicio o desbloquea la carrera.','flag');return}
  stopSeries();racing=false
 }
 release();queued=false
 dialogMode=mode;modalArg=arg
 const [title,contents]=mode==='race'?raceSheet(s,+arg):modal(s,mode,arg,now())
 text('modalName',title);$('modalBody').innerHTML=contents
 dialog.classList.toggle('raceDialog',mode==='race')
 if(!dialog.open)dialog.showModal()
 $('close').focus({preventScroll:true});$('modalBody').scrollTop=0
 if(mode==='race')drawRace(race,s.motion)
}
// Actualiza los datos visibles sin quitar el foco ni desplazar el contenido del diálogo.
let lastStats=0
function syncChildren(target,fresh){
 const a=target.childNodes,b=fresh.childNodes
 if(a.length!==b.length||Array.from(b).some((n,i)=>n.nodeName!==a[i].nodeName)){
   target.replaceChildren(...b)
   return
 }
 for(let i=0;i<b.length;i++){
   const l=a[i],r=b[i]
   if(l.nodeType===3){
     if(l.nodeValue!==r.nodeValue)l.nodeValue=r.nodeValue
   }else if(l.nodeType===1){
     for(const x of Array.from(l.attributes))if(!r.hasAttribute(x.name))l.removeAttribute(x.name)
     for(const x of r.attributes)if(x.value!==l.getAttribute(x.name))l.setAttribute(x.name,x.value)
     syncChildren(l,r)
   }
 }
}
function refreshStats(){
 if(!dialog.open||!['profile','board','skillInfo','rebirth','zones','day'].includes(dialogMode)||now()-lastStats<500)return
 lastStats=now()
 const frag=document.createElement('template')
 frag.innerHTML=modal(s,dialogMode,modalArg,lastStats)[1]
 syncChildren($('modalBody'),frag.content)
}
function close(){
 if(dialog.open)dialog.close()
 race=null;racing=false;dialogMode=null;modalArg=null
}
function attempt(manual=false){
 if(document.hidden||waiting||!storage.owner||racing)return false
 if(s.isSkill){
  if(s.skill){
   if(manual){E.endSkill(s);stopSeries();scene.reset();dirty=true;save(s,now())}
   return false
  }
  if(!E.skillSeconds(s,s.selected)){stopSeries();open('skillInfo',s.selected);return false}
  if(!E.startSkill(s)){
    if(manual)toast('Espera '+left(Math.max(s.wait,s.cool))+' s para empezar.','timer',1200)
    return false
  }
  scene.reset();sound('buy');return true
 }
 const circuit=!!s.circuit
 const result=E.rep(s)
 if(!result){
   if(manual)queued=true
   return false
 }
 queued=false
 sound(s.streak%10===0&&s.streak<=40?'buy':'rep')
 if(circuit&&(!s.circuit||s.circuit.waiting)){stopSeries();dirty=true}
 scene.pulse();floating(result)
 return true
}
function press(src){
 if(dialog.open||source||waiting||scene.exploring)return
 source=src;hold=!s.isSkill
 $('train').classList.add('down')
 if(s.circuit)E.nextSet(s)
 else series=false
 attempt(true);notify();hud()
}
function choose(i,skill,rings=false){
 const item=(skill?skills:exercise)[i]
 if(locked(item[1])){if(skill)open('skillInfo',i);else toast('Disponible en el nivel '+item[1],'badge');return}
 if(s.skill||s.circuit){toast('Termina la ejecución actual antes de cambiar.','timer');return}
 if(skill&&!E.skillSeconds(s,i)){open('skillInfo',i);return}
 stopSeries()
 if(!E.select(s,i,skill,rings))return
 scene.enter(s.current);scene.reset();sound('click');dirty=true;save(s,now())
 if(innerWidth<=840)$('court').scrollIntoView({block:'nearest'})
}
function buy(arg){
 const [type,str,q,b]=arg.split(','),i=+str
 const o=E.offer(s,type,i,+q,+b)
 if(!o?.ok){
  const msg=o?.reason?'Requiere '+o.reason.toLowerCase():o?.n>=o?.max?'Ya tienes esta mejora al máximo.':'Te faltan '+fmt(Math.ceil((o.total-o.available)*100)/100)+' de '+(o.attr===6?'élite':attrs[o.attr].toLowerCase())
  toast(msg,'bolt',1600);sound('error');return
 }
 const paid=E.purchase(s,type,i,+q,+b)
 if(!paid)return
 const name={node:branches[i]?.[+b]?.[0],up:nodeNames[i],team:coach[i]?.[0],gear:gear[i]?.[0],elite:elite[i]?.[0]}[type]
 toast(name+(o.max>1?' · Nv. '+(o.n+o.amount):' · Activo'),type==='gear'?gear[i][5]:'star',1400)
 sound('buy');dirty=true
}
function collect(i=-1){
 const q=E.claim(s,i)
 if(!q){
  if(i===-1){
   if(view.page==='awards'&&view.awards===2){
    const q=E.quest(s)
    if(q)toast(q.label+' · '+q.progress+' / '+q.goal,'chest')
   }else nav('awards',-1,2)
  }
  else toast(E.dailies(s)[i].claimed?'Premio ya recogido.':'Completa primero esta misión.','chest')
  return
 }
 toast('+'+q.fg+' FG · +'+q.xp+' XP','chest')
 dirty=true;burst();sound('quest')
}


function handle(act,a='',el){
 const i=+a
 if(waiting||!storage.owner)return
 switch(act){
  case 'nav':if(a==='zones')open('zones');else nav(a);return
  case 'pickRings':choose(3,false,true);break
  case 'lastAway':if(s.lastAway)open('away',s.lastAway);return
  case 'list':nav(s.isSkill?'skills':'exercise');return
  case 'attribute':nav('up',i);return
  case 'back':nav('up');return
  case 'qty':view.qty=+a;renderPanel();sound();break
  case 'awardsTab':view.awards=i;renderPanel(true);break
  case 'pick':case 'pickSkill':choose(i,act==='pickSkill');break
  case 'chooseSkill':
   close();if(scene.exploring||!(s.isSkill&&s.selected===i))choose(i,true)
   nav('skills');if(innerWidth<=840)$('court').scrollIntoView({block:'nearest'});break
  case 'study':{
   const req=skills[i][2]
   const missing=req.map((n,j)=>n?s.total[j]/n:Infinity)
   const limiting=missing.indexOf(Math.min(...missing))
   const eligible=exercise.map((x,k)=>({...x,id:k,value:locked(x[1])?-1:E.perRep(s,k)[limiting]/x[5]}))
   const best=eligible.sort((a,b)=>b.value-a.value)[0].id
   close();choose(best,false);nav('exercise')
   toast('Entrena '+attrs[limiting].toLowerCase()+' con '+exercise[best][0].toLowerCase()+'.',signs[limiting])
   break
  }
  case 'buy':buy(a);break
  case 'claim':collect();break
  case 'daily':collect(i);break
  case 'toggle':
   if(['motion','sound','floats'].includes(a)){
    s[a]=!s[a];el?.setAttribute('aria-checked',String(s[a]));soundUI();scene.reset();sound()
   }break
  case 'sky':case 'zone':{
   if(!E.location(s,act==='sky'?0:i,act==='sky'?i:s.sky))return
   close();sound('buy');scene.reset();break
  }
  case 'doPrestige':
   if(!E.prestige(s,now()))return
   close();stopSeries();burst();sound('quest');scene.reset();nav('home')
   save(s,now(),true);break
  case 'doReset':{
   close();stopSeries()
   s=resetSave(now(),s.verified);soundUI();scene.reset();nav('home')
   $('numbers').replaceChildren();toast('Partida nueva','badge');break
  }
  case 'transfer':stopSeries();save(s,now());window.location.assign('./partidas.html');return
  case 'classic':save(s,now());window.location.assign('./clasico/index.html');return
  case 'close':close();return
  case 'beginCircuit':{
   close()
   if(!E.beginCircuit(s,i)){toast('Termina primero el ejercicio actual.','flag');return}
   stopSeries();scene.enter(s.current);scene.reset();attempt();if(innerWidth<=840)$('court').scrollIntoView({block:'nearest'});break
  }
  case 'goRace':
   if(race&&!racing){
    racing=true;el.textContent='Impulso';el.dataset.act='impulse';sound('ding')
   }
   break
  case 'impulse':
   if(racing&&E.raceTap(race)){
    sound('buy')
    if(s.motion)$('raceButton').animate([{transform:'scale(.96)'},{transform:'scale(1)'}],{duration:160})
   }
   break
  case 'rebirth':
   if(s.skill||s.circuit){toast('Termina el ejercicio actual antes de renacer.','timer');return}
   open(act);return
  case 'race':case 'circuit':{
   const l=act==='race'?E.meets[i][1]:E.challenges[i].level
   if(locked(l)){toast('Disponible en el nivel '+l,'flag');return}
   open(act,i);return
  }
  default:open(act,a);return
 }
 notify();hud();save(s,now())
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button[data-act]')
 if(!el)return
 handle(el.dataset.act,el.dataset.arg,el)
})
$('settings').onclick=()=>open('settings')
$('sound').onclick=()=>handle('toggle','sound')
dialog.addEventListener('cancel',e=>{e.preventDefault();close()})
dialog.addEventListener('click',e=>{
 if(e.target!==dialog)return
 const r=dialog.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()
})
$('repeat').onclick=()=>{
 if(s.circuit){s.circuit=null;stopSeries();toast('Circuito detenido.','flag')}
 else{
  series=!series
  if(series&&!s.skill)attempt()
  else if(!series&&s.skill){E.endSkill(s);scene.reset()}
  queued=false
 }
 notify();hud();save(s,now())
}
scene.bind(()=>press('pointer'),()=>release('pointer'),{
 level:()=>E.level(s),ready:()=>!waiting&&storage.owner,
 say:message=>toast(message,'flag',1800),
 pick:slot=>{choose(slot.key,slot.skill,slot.rings);hud()},
 quit(){
  if(s.circuit){toast('Pulsa Salir para terminar el circuito.','timer',2000);return false}
  stopSeries()
  if(s.skill)E.endSkill(s)
  scene.reset();notify();dirty=true;hud();save(s,now())
  return true
 }
})
for(const btn of [$('train')]){
 btn.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary||source)return
  if(document.activeElement instanceof HTMLElement)document.activeElement.blur()
  e.preventDefault();btn.setPointerCapture(e.pointerId);press('pointer')
 })
 for(const event of ['pointerup','pointercancel','lostpointercapture'])btn.addEventListener(event,e=>{if(e.isPrimary)release('pointer')})
 btn.oncontextmenu=e=>e.preventDefault()
}
$('train').onclick=e=>{if(e.detail===0){press('enter');release()}}
let tabbing=false
document.addEventListener('keydown',e=>{
 if(e.key==='Tab')tabbing=true
 if(e.code!=='Space'||e.altKey||e.ctrlKey||e.metaKey||(scene.exploring&&!dialog.open))return
 if(dialog.open){
  if(racing){e.preventDefault();if(!e.repeat)handle('impulse')}
  return
 }
 if(e.target!==$('train')&&tabbing&&e.target.matches('button'))return
 e.preventDefault();if(!e.repeat)press('space')
})
document.addEventListener('pointerdown',()=>tabbing=false,true)
document.addEventListener('keyup',e=>{if(e.code==='Space')release('space')})
window.addEventListener('blur',()=>release())

function onFrame(){
 requestAnimationFrame(onFrame)
 if(document.hidden||waiting||!storage.owner)return
 const t=now()
 let dt=Math.max(0,(t-ticked)/1000)
 if(dt<.023)return
 ticked=t
 const levelBefore=E.level(s),before=s.current,wasActive=!!s.skill,wasCircuit=!!s.circuit
 if(t-lastCheck>1000){
  if(dt<=6&&E.switchDay(s,t))dirty=true
  lastCheck=t
 }
 let changed=false
 if(dt>6){
  const daily=s.daily.index
  const gain=E.advance(s,dt,t,true)
  if(E.switchDay(s,t))dirty=true
  stopSeries();if(racing)close()
  if(E.sum(gain.automatic)){
   s.lastAway={elapsed:dt,points:gain.automatic,daily,efficiency:E.offlineRate(s)}
   open('away',s.lastAway)
  }
 }else{
  const auto=series||hold||(s.circuit&&!s.circuit.waiting)
  // Procesar el resto del intervalo conserva la cadencia aun con pocos fotogramas.
  while(dt>1e-8){
   const ds=auto&&!s.isSkill&&s.cool>1e-7?Math.min(dt,s.cool):dt
   const {last}=E.advance(s,ds,t)
   if(last){floating(last);changed=true}
   dt-=ds
   if((series||hold||(s.circuit&&!s.circuit.waiting)||queued)&&!s.skill&&s.cool<1e-7&&(!s.isSkill||s.wait<1e-7)){
    if(attempt())changed=true
   }
  }
  if(racing&&race){
   if(E.raceAdvance(s,race,(t-lastRaceFrame)/1000,t)){
    racing=false;sound('quest');dirty=true;save(s,t)
   }
   drawRace(race,s.motion)
  }
 }
 lastRaceFrame=t
 if(before!==s.current||wasActive!==!!s.skill||wasCircuit!==!!s.circuit||levelBefore!==E.level(s)){dirty=true;changed=true}
 const fill=s.skill?s.skill.elapsed/s.skill.limit:s.isSkill?0:s.cool>0?s.cool/s.interval:0
 $('cooldown').style.transform='scaleX('+fill+')'
 if(changed||t-lastDraw>160){
  notify();hud();lastDraw=t
 }
 if(t-lastSave>=1800){save(s,t);lastSave=t}
}
let lastRaceFrame=now()
function suspend(){
 if(hiddenAt||waiting||!storage.owner)return
 stopSeries()
 if(racing)close()
 hiddenAt=performance.now()
 save(s,now())
}
async function resume(){
 if(revision()!==openedRevision){storage.owner=false;window.location.reload();return}
 if(!hiddenAt||waiting||document.hidden)return
 waiting=true
 const trusted=await serverTime()
 const copy=read()
 if(copy&&copy.saved>s.saved)s=copy
 storage.owner=true
 const result=returnFromAway(s,trusted,Math.max(0,(performance.now()-hiddenAt)/1000))
 clock.sync(trusted?s.saved:Math.max(s.saved,now()))
 ticked=now();lastDraw=lastCheck=lastSave=0
 hiddenAt=0;waiting=false;dirty=true
 scene.reset();soundUI();notify();hud();save(s,now())
 if(result.elapsed>=15&&E.sum(result.points)>0)open('away',result)
 else if(result.elapsed>=1&&E.sum(result.points)>0)toast('+'+fmt(E.sum(result.points))+' puntos · Resumen en Perfil','timer')
 if(document.hidden)suspend()
}
window.addEventListener('storage',e=>{
 if(e.key===KEY+'.cambio'&&revision()!==openedRevision){
  storage.owner=false;stopSeries()
  if(!document.hidden)window.location.reload()
  return
 }
 if(e.key!==KEY||!e.newValue||document.hidden||waiting)return
 let next
 try{next=JSON.parse(e.newValue)}catch{return}
 if(!Number.isFinite(next?.saved))return
 if(next.saved<=s.saved)return
 stopSeries();storage.owner=false;hiddenAt=performance.now()
 toast('Partida activa en otra pestaña. Vuelve a esta para continuar.','timer',4000)
})
document.addEventListener('visibilitychange',()=>document.hidden?suspend():resume())
window.addEventListener('pagehide',suspend)
window.addEventListener('pageshow',resume)
window.addEventListener('focus',()=>{if(!storage.owner)resume()})
soundUI();notify();hud();save(s,now())
if(away.elapsed>=1&&E.sum(away.points)>0)open('away',away)
else if(storage.warning)toast(storage.warning,'flag',4500)
else if(!server)toast('Sin hora del servidor. Las ganancias por ausencia quedan pendientes.','timer',3600)
else if(hasLegacy()&&!existing)toast('Tu partida anterior sigue en Ajustes · Modo clásico.','star',5000)
if(document.hidden)suspend()
requestAnimationFrame(onFrame)
