import {paint,canvas} from './pixel.js'
const ink='#100e24',blue='#242444',light='#494979',high='#80769c'
const white='#fff2de',gey='#a899b3',lemon='#ffe876',gold='#ffb12f',red='#f63932',redH='#ff7440',redD='#931e39'
const edge='#ffca76',skin='#ee8850',tan='#ce5943',shade='#853349',dark='#461d37'
const floor=222,barY=[75,139,0,90,0,106,0]

export function rig(ctx,w,h,move,pal) {
  const {origin,box:B,oval:E,line:L,poly:F}=paint(ctx)
  if(move===15){
    for(const dir of [-1,1]){
      const x=w/2+dir*28
      B(x-2,0,5,120,ink);B(x,0,2,119,light)
      for(const y of [65,106]){
        B(x-3,y,7,5,ink);B(x-2,y+1,5,3,gey);B(x-2,y+2,4,1,blue)
      }
      for(const [color,r,d] of [[ink,10,5],[gold,10,3],[lemon,10,1]]){
        for(let i=0;i<32;i++){
          const a=Math.PI*i/16,b=Math.PI*(i+1)/16
          L(x+Math.cos(a)*r-(d>>1),129+Math.sin(a)*r-(d>>1),x+Math.cos(b)*r-(d>>1),129+Math.sin(b)*r-(d>>1),color,d)
        }
      }
      B(x-3,114,7,6,ink);B(x-2,115,5,4,red);B(x-2,115,3,1,redH)
    }
    return
  }
  if(move===13){flagPole(ctx,w);return}
  if([7,10].includes(move))return
  if(move===12){smallBars(ctx,w);return}
  move=baseRig(move)
  const bar=barY[move],cx=w/2,d=move===5?84:Math.min(72,Math.floor(w*.228))
  origin(cx,0)
  if([2,4,6].includes(move)){
    F('#171629',[-76,218,76,218,89,227,-89,227])
    B(-80,221,160,1,'#655580');B(-86,226,172,1,'#957595')
    return
  }
  if(move===1){
    for(const dir of [-1,1]){
      origin(cx,0,dir)
      F('#1d1732',[27,145,32,144,31,222,25,222])
      B(26,144,1,77,high)
      B(22,218,13,4,ink);B(23,216,10,3,blue);B(24,216,8,1,high)
      B(33,130,5,81,ink);B(36,131,1,80,blue);B(30,209,11,3,ink)
      L(25,145,34,130,ink,6);L(26,144,35,130,'#9886a0',2)
      B(25,143,6,2,gold);B(26,145,6,2,'#b55244')
      B(26,173,5,5,'#da5743');B(26,173,5,1,edge)
    }
    return
  }
  for(const s of [-1,1]){
    origin(cx+s*d,0)
    F('#231a34',[-7,floor,5,floor,74+s*11,249,51+s*10,247])
    B(-5,bar-10,10,floor-bar+9,ink)
    B(-4,bar-10,8,floor-bar+3,blue)
    B(-4,bar-10,1,floor-bar+4,'#a85e67')
    B(-3,bar-9,1,floor-bar+3,light)
    B(1,bar-10,2,floor-bar+4,'#15142b')
    B(3,bar-10,1,floor-bar+3,'#454469')
    B(-4,bar+11,1,45,'#fc9261');B(-3,bar+16,1,6,'#a2616e');B(-3,bar+24,1,2,'#b76a74')
    B(-5,bar-11,10,5,ink);B(-4,bar-12,8,1,ink)
    B(-4,bar-11,8,2,'#dc4a36');B(-4,bar-11,5,2,'#ff9944')
    B(-3,bar-11,3,1,lemon)
    for(const y of [bar+12,floor-35]){
      B(-4,y,8,5,'#76293d');B(-4,y,6,4,'#f1543c');B(-4,y,3,4,'#ff9245')
      B(-4,y,8,1,'#ffb566');B(-4,y+6,8,1,ink)
    }
    for(let i=0;i<5;i++){
      B(-1,bar+26+i*7,2,2,ink);B(-1,bar+28+i*7,2,1,light)
    }
    B(-6,floor-14,12,12,ink);B(-5,floor-13,10,10,'#252341');B(-5,floor-13,2,10,light)
    B(-4,floor-10,2,2,ink);B(1,floor-10,2,2,ink)
    B(-9,floor-4,18,5,ink);B(-8,floor-4,16,2,light);B(-7,floor-4,5,1,'#a88186')
    B(-8,floor-6,2,2,ink);B(6,floor-6,2,2,ink)
  }
  origin(cx,bar)
  B(-d,-3,d*2,6,ink);B(-d,-2,d*2,1,'#96869c');B(-d,-1,d*2,2,'#353051')
  B(-d+5,-2,32,1,'#f2a276');B(20,-2,19,1,'#e3ac87');B(-27,-2,39,1,'#b0939c')
  for(const s of [-1,1]){
    origin(cx+s*d,bar,-s)
    B(-6,-6,13,13,ink);B(-5,-5,11,10,'#2c2844');B(-5,-5,11,2,'#716683')
    B(-4,-5,3,1,'#e3a18a')
    B(-2,-2,5,5,ink);B(-2,-2,4,3,'#797599');B(-1,-2,2,1,'#c7bac5')
    B(7,-4,3,8,ink);B(7,-3,2,5,'#5a5174')
    B(11,-2,2,3,'#9b504f');B(11,-2,2,1,edge)
  }
}

function torso(c,x,y){
  const {origin:o,box:B,poly:F,line:L}=paint(c)
  for(const side of [-1,1]){
    o(x,y,side)
    F(ink,[0,-8,6,-8,7,-4,19,-1,22,6,18,17,14,24,13,33,16,38,12,44,0,44])
    F(shade,[0,-7,5,-7,6,-3,18,0,19,6,16,11,0,10])
    F(side===-1?skin:tan,[6,-3,15,-1,16,3,10,5,0,2])
    if(side<0)L(7,-3,15,-1,edge)
    F('#16152f',[0,4,8,-2,13,-1,14,7,18,13,14,23,12,30,14,37,11,40,0,40])
    F(blue,[0,6,6,2,10,0,12,6,16,16,10,27,12,33,1,31])
    F(side<0?'#394065':'#323660',[8,0,12,1,13,8,17,14,15,19,7,24,12,15,9,10,2,7])
    F('#121328',[14,16,8,22,5,26,12,23])
    F('#363155',[12,25,10,31,5,30])
    F(ink,[0,33,12,30,7,34,13,36,8,40,0,40])
    L(12,1,13,7,side<0?'#cf8d70':'#5f628f')
    L(13,7,17,13,side<0?'#d37667':'#646896')
    B(5,3,3,1,'#53527b')
    if(side===-1){L(16,16,13,23,'#9c5e74');B(12,24,1,4,high)}
  }
  o(x,y)
  F('#bd4f25',[-3,11,6,11,1,18,6,18,-5,30,-2,22,-7,22])
  F(gold,[-3,10,6,10,1,17,6,17,-5,29,-2,21,-7,21])
  F(lemon,[-3,10,4,10,-1,13,-6,20])
  B(-1,36,10,1,'#373656')
}

function head(c,x,y,t){
  const {origin:o,box:B,poly:F,line:L}=paint(c)
  o(x,y)
  const wind=Math.round(2*Math.sin(t*5))
  F(ink,[-7,-14,-13,-13,-19,-10,-27,-12+wind,-21,-6+wind,-15,-7,-9,-10])
  F(red,[-8,-13,-13,-12,-19,-9,-24,-10+wind,-20,-7+wind,-14,-8,-9,-10])
  F(redD,[-10,-12,-13,-7,-21,-2+wind,-16,-2+wind,-12,-4])
  L(-11,-11,-16,-8,redH)
  F(ink,[-5,-2,-10,-7,-11,-13,-10,-19,-12,-21,-7,-21,-5,-25,-2,-24,2,-27,4,-24,10,-25,9,-21,13,-21,10,-17,11,-11,8,-5,4,-2])
  B(-10,-11,20,4,dark);B(-10,-11,2,3,skin);B(8,-11,2,3,tan)
  F('#17152d',[-8,-18,-3,-23,-1,-21,3,-25,5,-22,9,-23,8,-20,11,-20,8,-15,7,-9,4,-5,-3,-5,-8,-9])
  F('#333254',[-9,-17,-8,-20,-5,-20,-3,-23,-1,-21,2,-23,1,-20,7,-21,3,-17,0,-18,-5,-16])
  L(-10,-18,-6,-22,'#ac6376');B(-6,-22,3,1,'#f99563');B(-9,-17,2,3,'#c97964')
  B(-10,-15,20,4,'#a32735');B(-10,-15,18,2,red);B(-10,-15,9,1,redH)
  B(-11,-14,3,3,redH);B(-10,-14,1,1,lemon)
  B(-6,-10,2,2,'#372945');B(1,-8,3,1,blue)
}

function legs(c,x,y,offset=0){
  const {origin:o,box:B,poly:F,line:L}=paint(c)
  for(const side of [1,-1]){
    o(x,y,side)
    const b=side>0?offset:0
    F(ink,[0,11,15,12,13,23,12,29,13,33,10,44-b,9,51-b,1,51-b,1,43-b,2,32,1,25])
    F(side===-1?tan:shade,[2,14,14,15,10,27,12,33,8,42-b,8,47-b,3,47-b,4,40-b,3,33,4,28])
    F(side===-1?skin:tan,[12,18,11,24,9,29,11,32,7,40-b,5,38-b,7,32,6,30,8,25])
    F(dark,[2,20,7,22,4,27,7,30,3,31])
    if(side<0){L(13,19,10,27,edge);L(11,31,10,35,edge)}
    B(2,39-b,8,10,ink);B(3,40-b,6,8,gey);B(6,40-b,3,8,white)
    B(3,42-b,6,1,blue);B(3,44-b,6,1,blue)
    F(ink,[1,47-b,10,47-b,11,50-b,13,54-b,12,59-b,3,59-b,1,55-b])
    B(3,48-b,6,4,white);B(4,48-b,5,2,light)
    B(2,50-b,2,6,gey);B(9,50-b,2,6,white)
    B(4,52-b,6,3,blue);B(4,56-b,7,2,gey);B(5,56-b,5,1,white)
    B(5,53-b,4,1,red)
  }
  for(const side of [-1,1]){
    o(x,y,side)
    F(ink,[0,-1,13,-1,16,5,17,13,16,20,2,21,0,18])
    F(redD,[0,1,12,1,14,7,15,18,3,19,0,16])
    F(side<0?red:'#d82d35',[0,2,12,2,14,14,10,17,3,17,6,13,2,13])
    F('#a51f36',[1,6,9,8,4,9,9,13,0,11])
    L(12,2,14,17,side<0?'#ffbf6a':'#ff7450')
    L(3,17,14,16,'#ff8851')
    B(3,0,8,1,'#73213b')
  }
}

// Each elbow is solved from the fixed hand and shoulder. Segments taper from the muscle to the joint.
function limb(ctx,x,y,u,v,a,b,side,isFront=false){
  const {poly:F,oval:E}=paint(ctx)
  const len=Math.max(1,Math.hypot(u-x,v-y))
  let nx=-(v-y)/len,ny=(u-x)/len
  if(nx>0){nx=-nx;ny=-ny}
  function slice(f,w){return [x+(u-x)*f+nx*w,y+(v-y)*f+ny*w]}
  function muscle(col,aa,bb,far,near){
    const peak=Math.max(aa,bb)+.65
    F(col,[...slice(0,aa*far),...slice(.33,peak*far),...slice(.77,bb*far),...slice(1,bb*far),...slice(1,bb*near),...slice(.63,aa*near),...slice(.32,peak*near),...slice(0,aa*near)])
  }
  E(x,y,a,a,ink);E(u,v,b,b,ink);muscle(ink,a+.5,b+.5,1,-1)
  E(x,y,a-1,a-1,tan);E(u,v,b-1,b-1,shade);muscle(shade,a-1,b-1,1,-1)
  muscle(tan,a-1,b-1,1,-.38)
  F(side===-1?skin:'#e77a4b',[...slice(0,a-1),...slice(.4,a),...slice(.95,b-.5),...slice(.7,1),...slice(.5,0),...slice(.4,2),...slice(.2,-1)])
  F(edge,[...slice(0,a-1),...slice(.3,a),...slice(.82,b),...slice(.32,a-1.6)])
  if(isFront) E(x-1,y-1,a-2.5,a-2.5,skin)
}
function arm(ctx,x,y,hx,hy,side){
  const {box:B,oval:E}=paint(ctx)
  const dx=hx-x,dy=hy-y,d=Math.hypot(dx,dy)
  const spread=Math.sqrt(Math.max(0,18.3**2-(d/2)**2))
  const ex=(x+hx)/2+side*spread*(Math.abs(dy)+1)/(d+1)
  const ey=(y+hy)/2+(dy>0?-1:1)*spread*Math.abs(dx)/(d+1)
  limb(ctx,ex,ey,hx,hy,4.6,3.2,side)
  limb(ctx,x,y,ex,ey,5.7,4.2,side,true)
  E(ex,ey,3.2,3.2,tan);B(ex-2,ey-2,3,2,skin)
  B(ex+(side===1?1:-2),ey+1,2,2,shade)
  E(x,y+1,4.8,5.7,shade);E(x-.65,y,4.35,5.1,tan)
  E(x-1.5,y-1,3.1,3.8,skin);B(x-3,y-4,3,1,edge)
  B(x-4,y-2,1,2,edge)
}
function grip(ctx,x,y,above=true) {
  const {box:B,poly:F}=paint(ctx)
  const dy=above?1:-1
  B(x-4,y+dy*5-2,8,5,ink);B(x-3,y+dy*5-1,6,2,blue)
  B(x-3,y+dy*5,6,1,red);B(x-3,y+dy*5,2,1,redH)
  B(x-4,y-4,8,8,ink);B(x-3,y-4,6,7,shade);B(x-3,y-3,5,4,skin)
  B(x-3,y-4,6,1,edge)
  for(const u of [-2,0,2]){B(x+u,y-3,1,2,tan)}
  B(x-3,y,4,1,tan)
}

let sideBody
function makeProfile() {
  const c=canvas(140,46),g=c.getContext('2d')
  const {box:B,poly:F,line:L}=paint(g)
  // head at the left, toes at the right. Pivot is at (28,22).
  F(ink,[24,14,50,16,67,13,91,16,112,18,126,17,134,19,136,28,125,30,110,29,86,30,64,33,45,33,28,37,20,30])
  F(shade,[79,17,93,20,104,19,120,21,120,28,89,28,80,30])
  F(skin,[79,18,90,20,86,22,82,25,79,25])
  F(tan,[91,21,102,19,113,22,97,25,92,24])
  L(94,20,107,20,edge);B(112,19,10,9,gey);B(112,19,11,4,white);B(114,19,2,9,blue)
  B(122,18,10,10,blue);B(121,18,11,3,white);B(126,21,4,4,red);B(130,20,4,8,light);B(132,20,2,7,white)
  F(redD,[58,15,67,14,84,17,84,29,71,31,59,32])
  F(red,[60,16,69,15,83,17,81,27,73,28,66,23,60,25])
  L(61,16,82,18,edge);L(81,18,80,28,redH);L(61,18,80,20,redH)
  F('#17172d',[20,18,23,14,37,12,52,16,60,14,61,32,49,32,29,36,22,31])
  F(blue,[24,17,32,13,54,18,59,16,57,25,42,29,29,31])
  F(light,[29,14,35,13,55,18,39,19])
  F(gold,[34,17,43,19,40,16,51,21,42,20,45,22])
  F(tan,[13,23,23,20,28,24,23,31,18,37,11,33])
  F(skin,[8,26,19,22,22,28,17,35,10,33,9,35,8,32])
  B(10,30,3,2,ink)
  F(ink,[4,30,5,26,1,24,4,23,2,19,7,20,9,16,18,16,23,21,19,26,12,27,8,29])
  F(blue,[4,22,8,23,9,18,17,17,19,20,13,23])
  F(red,[8,18,12,17,16,25,13,28])
  F(red,[14,19,21,13,28,10,22,15])
  return c
}

function profile(g,w,move,f,t){
  if(!sideBody)sideBody=makeProfile()
  const {box:B,line:L,oval:E}=paint(g)
  const hanging=move===5
  const x=w/2-(hanging?33:51)
  const y=hanging?135+f*3:move===6?181+f*5:182+f*22
  const angle=hanging?Math.PI-.46*(1-f):move===6?.035-.14*f:Math.atan2(34-22*f,101)
  const pivot=hanging?x+72:x
  const hx=hanging?pivot-16:move===6?x+22:move===8?x+11:x+6
  const hy=hanging?barY[move]:219
  const ex=hanging?pivot-12:move===6?x+12:x+5+16*f
  const ey=hanging?120:y+18-14*f
  for(let i=0;i<2;i++){
    const dx=i?0:move===8?2:10,dy=i?0:move===8?-1:-4
    if(i){
      g.save();g.translate(pivot,y);g.rotate(angle);g.imageSmoothingEnabled=false
      g.drawImage(sideBody,-28,-22);g.restore()
    }
    limb(g,pivot+dx,y+dy,ex+dx,ey+dy,5,4,-1,true)
    limb(g,ex+dx,ey+dy,hx+dx,hy+(hanging?0:dy),4,3,-1)
    if(hanging){grip(g,hx+dx,hy)}
    else{
      B(hx+dx-4,hy+dy-6,8,6,ink);B(hx+dx-4,hy+dy-5,8,1,red)
      B(hx+dx-9,hy+dy-1,13,4,ink);B(hx+dx-8,hy+dy,11,2,skin)
    }
  }
}

export function athlete(ctx,w,h,move,t,f,park) {
  const X=Math.round(w/2),{oval:E}=paint(ctx)
  const bob=Math.round(Math.sin(t*2.35)*.7),sway=Math.round(Math.sin(t*1.6)*1.25)
  E(X,222,move===2||move===6?78:39,4,'#291e39aa')
  E(X,222,move===2?52:24,2,'#19152c9a')
  if([7,9,10,12].includes(move)){bent(ctx,w,move,f,t);return}
  if(move===13){humanFlag(ctx,w,t,f);return}
  if([2,5,6,8].includes(move)){profile(ctx,w,move,f,t);return}
  const invert=move===4
  if(invert){ctx.save();ctx.translate(w,440);ctx.scale(-1,-1)}
  const dip=move===1||move===15,up=move===3
  const by=invert?220:barY[baseRig(move)]
  const shoulder=Math.round((invert?256-f*11:dip?97+22*f:up?119-f*60:109-(move===11?44:31)*f)+bob*(1-f))
  const grab=move===14?14:dip?28:invert?20:up?26:32
  const x=X+sway
  const kick=Math.round((Math.sin(t*1.9)+1)*1.1+f*3)
  legs(ctx,x,shoulder+38,kick)
  const over=dip||up&&shoulder<by
  if(!over){
    for(const dir of [-1,1]){
     if(move===14&&dir<0){
       const hx=x-26-f*7,hy=shoulder+36
       limb(ctx,x-17,shoulder+5,hx,shoulder+20,5,4,-1)
       limb(ctx,hx,shoulder+20,hx,hy,4,3,-1)
       grip(ctx,hx,hy,false)
     }else arm(ctx,x+dir*17,shoulder+5,X+dir*grab,by+4,dir)
   }
  }
  torso(ctx,x,shoulder)
  head(ctx,x,shoulder,t)
  for(const dir of [-1,1]){
    if(move===14&&dir<0)continue
    if(over)arm(ctx,x+dir*17,shoulder+5,X+dir*grab,by-3,dir)
    grip(ctx,X+dir*grab,by,!over)
  }
  if(invert)ctx.restore()
}

function baseRig(move){return ({8:2,9:0,11:0,14:0,15:1})[move]??move}
function smallBars(ctx,w){
 const {origin:o,box:B,line:L}=paint(ctx)
 o(w/2+15,0)
 for(const i of [-1,1]){
  const y=188+4*i
  for(const x of [-14,14]){
   B(x-2,y,5,29,ink);B(x-1,y,1,29,high);B(x-6,y+27,13,4,ink);B(x-5,y+27,10,1,light)
  }
  B(-20,y-2,41,7,ink);B(-19,y-1,39,4,redD);B(-19,y-1,39,2,redH);B(-16,y-1,19,1,edge)
 }
}
function flagPole(ctx,w){
 const {origin:o,box:B,line:L}=paint(ctx)
 o(w/2-61,0)
 B(-5,58,10,164,ink);B(-4,58,4,162,light);B(-4,60,1,152,edge);B(2,59,2,155,blue)
 for(const y of [59,78,185,207]){B(-6,y,12,6,ink);B(-5,y+1,10,3,red);B(-4,y+1,5,1,lemon)}
 B(-10,217,20,6,ink);B(-8,217,16,2,high)
}
function humanFlag(ctx,w,t,f){
 const x=w/2-61,y=128
 const angle=-Math.PI*.5+(1-f)*.32
 for(const dir of [-1,1]){
  const ax=x+33+dir*15*Math.cos(angle),ay=y+dir*15*Math.sin(angle)
  limb(ctx,ax,ay,x,y-dir*30,5,3,dir,true)
  grip(ctx,x,y-dir*30,dir<0)
 }
 ctx.save();ctx.translate(x+33,y);ctx.rotate(angle)
 legs(ctx,0,38,1);torso(ctx,0,0);head(ctx,0,0,t)
 ctx.restore()
}
function shorts(ctx,x,y,kx,ky){
 const {box:B,poly:F,line:L}=paint(ctx)
 const dx=kx-x,dy=ky-y,d=Math.hypot(dx,dy)||1
 const a=[dy*8/d,-dx*8/d],pt=(progress,off)=>[x+dx*progress+a[0]*off,y+dy*progress+a[1]*off]
 for(const [color,u,q,v] of [[ink,-1,1,.75],[redD,-.9,.85,.7],[red,-.8,.47,.68],[redH,-.7,-.5,.68]]){
  F(color,[...pt(-.12,u),...pt(v,u),...pt(v,q),...pt(-.12,q)])
 }
 L(...pt(.6,-.8),...pt(.6,.65),edge)
}
function articulatedLeg(ctx,x,y,kx,ky,ax,ay,side){
 const {box:B,poly:F}=paint(ctx)
 limb(ctx,x,y,kx,ky,7,5,side);limb(ctx,kx,ky,ax,ay,5,3,side)
 shorts(ctx,x,y,kx,ky)
 B(ax-4,ay-8,8,11,ink);B(ax-3,ay-7,6,10,gey);B(ax-3,ay-7,3,10,white);B(ax-3,ay-5,6,1,blue)
 F(ink,[ax-5,ay-2,ax+4,ay-2,ax+5,ay+7,ax-12,ay+7,ax-12,ay+3])
 B(ax-7,ay,10,4,light);B(ax-5,ay+1,7,2,red);B(ax-11,ay+4,15,2,white)
}
function bent(ctx,w,m,f,t){
 if(!sideBody)sideBody=makeProfile()
 const X=w/2,lunge=m===10,hang=m===9,sit=m===12,standing=!hang&&!sit
 let hx=X+(sit?18:hang?4:lunge?0:9*f)
 const hy=sit?185-f*4:hang?151:157+(lunge?17:28)*f
 const angle=Math.PI/2-(standing?.38*f:hang?-.06:.04)
 const sx=hx-38*Math.cos(angle),sy=hy-38*Math.sin(angle)
 for(let i=0;i<2;i++){
  const side=i?-1:1,off=side*5
  if(standing){
   const ax=X+off+(lunge?side*30*f:0),ay=214
   const x=hx+off,y=hy
   const d=Math.hypot(x-ax,y-ay),fold=Math.sqrt(Math.max(0,29**2-(d/2)**2))
   const kx=(x+ax)/2-fold*(ay-y)/d
   const ky=(y+ay)/2+fold*(ax-x)/d
   articulatedLeg(ctx,x,y,kx,ky,ax,ay,side)
  }else{
   const theta=sit?Math.PI*.5-.18*(1-f):1.55*f
   const x=hx+off*.4,y=hy+off*.36
   const kx=x-Math.sin(theta)*27,ky=y+Math.cos(theta)*27
   const ax=x-Math.sin(theta)*55,ay=y+Math.cos(theta)*55
   limb(ctx,x,y,kx,ky,7,5,side);limb(ctx,kx,ky,ax,ay,5,3,side)
   shorts(ctx,x,y,kx,ky)
   ctx.save();ctx.translate(ax,ay);ctx.rotate(theta)
   const {box:B}=paint(ctx)
   B(-4,-10,8,12,ink);B(-3,-8,6,8,white);B(-3,-6,6,1,blue);B(-7,-2,12,11,ink)
   B(-6,0,9,7,gey);B(-6,1,8,3,red);B(-6,6,10,2,white);ctx.restore()
  }
 }
 const upperBody=()=>{
  ctx.save();ctx.translate(sx,sy);ctx.rotate(angle);ctx.drawImage(sideBody,0,0,70,46,-28,-22,70,46);ctx.restore()
 }
 if(!hang)upperBody()
 for(const dir of [-1,1]){
  if(hang&&dir===1)upperBody()
  const x=sx+dir*4,y=sy
  const gx=hang?X+dir*20:sit?hx+dir*5:sx-25-10*f
  const gy=hang?75:sit?188+dir*4:sy+12-14*f
  const ex=standing?sx-10-9*f:(x+gx)/2
  const ey=standing?sy+15-11*f:(y+gy)/2
  limb(ctx,x,y,ex,ey,5,4,dir,true);limb(ctx,ex,ey,gx,gy,4,3,dir)
  grip(ctx,gx,gy,hang)
 }
}
