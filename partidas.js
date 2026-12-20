import {current,summary,encodeCopy,readCopy,restore,MAX_BYTES,BEFORE} from './transferencia.js'

const $=id=>document.getElementById(id)
const classic='./clasico/index.html'
if(location.search==='?clasico')$('back').href=classic
let staged=null,url=''
const date=new Intl.DateTimeFormat('es-ES',{dateStyle:'short',timeStyle:'short'})
function message(text,error=false){
 $('status').hidden=!text
 $('status').classList.toggle('error',error)
 $('status').textContent=text
 if(text)$('status').scrollIntoView({block:'nearest'})
}
function cards(id,games){
 const box=$(id)
 box.replaceChildren()
 for(const s of summary(games)){
  const entry=document.createElement('div')
  entry.className='entry'
  const title=document.createElement('strong')
  title.textContent=s.mode
  const note=document.createElement('small')
  note.textContent=date.format(s.saved)+' · '+s.reps.toLocaleString('es-ES')+' rep.'
  title.append(note)
  const badge=document.createElement('b')
  badge.textContent='Nv. '+s.level
  entry.append(title,badge);box.append(entry)
 }
 if(!box.children.length)box.textContent='No hay partidas guardadas aquí.'
}
function update(){
 if(url)URL.revokeObjectURL(url)
 $('export').hidden=$('downloadHelp').hidden=$('undo').hidden=true
 try{
  const {games,missing}=current(localStorage)
  cards('mine',games)
  $('issue').hidden=!missing.length
  $('issue').textContent=missing.length?'No se ha podido leer el guardado de '+missing.map(k=>k==='v1'?'Clásico':'Bar Rush').join(' y ')+'. Solo se exportarán datos válidos.':''
  $('undo').hidden=!localStorage.getItem(BEFORE)
  if(games.v2||games.v1){
   const file=new Blob([encodeCopy(games)],{type:'application/json'})
   url=URL.createObjectURL(file)
   $('export').href=url
   $('export').download='Bar-Rush-'+new Date().toISOString().slice(0,10)+'.json'
   $('export').hidden=$('downloadHelp').hidden=false
  }
 }catch{message('El navegador ha bloqueado el almacenamiento. Habilítalo para gestionar tus partidas.',true)}
}
function clear(){
 staged=null
 $('preview').hidden=true
 $('next').hidden=true
 message('')
}
function review(raw){
 clear()
 try{
  staged=readCopy(raw)
  cards('summary',staged)
  $('preview').hidden=false
  $('preview').scrollIntoView({block:'nearest'})
  $('cancel').focus({preventScroll:true})
 }catch{
  staged=null
  message('No se reconoce la partida. Elige un archivo de Bar Rush o pega el valor completo. Tu progreso sigue intacto.',true)
 }
}
$('file').onchange=async()=>{
 clear()
 const selected=$('file').files[0]
 if(!selected)return
 $('file').value=''
 if(selected.size>MAX_BYTES){message('El archivo supera el límite de 2 MB.',true);return}
 try{review(await selected.text())}catch{message('No se pudo leer el archivo.',true)}
}
$('undo').onclick=()=>review(localStorage.getItem(BEFORE))
$('review').onclick=()=>review($('raw').value)
$('raw').oninput=clear
$('cancel').onclick=()=>{clear();$('raw').value=''}
$('confirm').onclick=()=>{
 if(!staged)return
 const v2=!!staged.v2
 try{restore(localStorage,staged)}
 catch{message('No se ha podido importar. Comprueba el espacio disponible y los permisos de guardado.',true);return}
 clear()
 $('raw').value=''
 $('manual').open=false
 $('back').href=$('resume').href=v2?'./index.html':classic
 update()
 $('next').hidden=false
 message('Partida restaurada. Ya puedes continuar jugando.')
 $('resume').focus()
}
if(document.readyState==='complete')update()
window.addEventListener('pageshow',update)
window.addEventListener('storage',()=>{clear();update()})
window.addEventListener('pagehide',()=>{if(url)URL.revokeObjectURL(url)})

