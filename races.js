import {paintTrack,shirts} from './mundo/pista.js'
import {meets} from './engine.js'
import {left} from './panels.js'
import {icon} from './icons.js'
export function raceSheet(s,id){
 const [name,,distance]=meets[id]
 return [name,`<div class="raceInfo"><p>Corre ${distance} m contra tres rivales simulados. Tu atleta lleva la camiseta amarilla. Pulsa <b>Impulso</b> o la barra espaciadora cuando el indicador pase por el centro verde.</p>
 <canvas width="320" height="158" id="track" aria-label="Pista de cuatro calles"></canvas>
 <div class="pace"><div id="timing"></div></div>
 <div class="pair"><b id="laneStatus">0 / ${distance} m</b><span id="raceClock">0,0 s</span></div>
 <div id="standings" hidden></div>
 <button class="primary" data-act="goRace" data-arg="${id}" id="raceButton">${icon('flag')} Salir a pista</button></div>`]
}
export function drawRace(r,animation){
 const $=id=>document.getElementById(id)
 if(!$('track'))return
 paintTrack($('track'),r,animation)
 $('timing').style.left=(Math.sin(r.age/.84*Math.PI)*.5+.5)*100+'%'
 $('timing').classList.toggle('perfect',Math.abs(r.age/.84-Math.round(r.age/.84))<.18)
 $('raceClock').textContent=left(r.age)+' s'
 $('laneStatus').textContent=Math.floor(r.meters)+' / '+r.distance+' m · '+r.taps+' impulsos'
 if(r.done){
   $('laneStatus').textContent=r.place+'.º puesto · +'+r.fg+' FG · +'+r.xp+' XP'
   const list=$('standings')
   const times=[r.age,...r.rivals.map(v=>r.distance/v)].map((t,lane)=>({t,lane})).sort((a,b)=>a.t-b.t)
   $('track').previousElementSibling.hidden=true
   $('timing').parentNode.hidden=true
   list.innerHTML=`<div class="minor">Clasificación${r.personalBest?'<b>Récord personal</b>':''}</div>`+
    times.map(({t,lane},i)=>`<div class="pair"><span style="color:${shirts[lane]}">${i+1}.º · ${lane?'Rival '+lane:'Tú'}</span><b>${t.toFixed(2).replace('.',',')} s</b></div>`).join('')
   list.hidden=false
   $('raceButton').textContent='Mis mejores tiempos';$('raceButton').dataset.act='podium'
 }
}
