// Pixel primitives shared by the park, player and inventory art.
export function canvas(w,h) {
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  c.getContext('2d').imageSmoothingEnabled=false
  return c
}
export function paint(ctx){
  let x0=0,y0=0,m=1
  const origin=(x=0,y=0,d=1)=>{x0=Math.round(x);y0=Math.round(y);m=d}
  const box=(x,y,w,h,c)=>{
    ctx.fillStyle=c
    ctx.fillRect(x0+m*Math.round(x),y0+Math.round(y),m*Math.round(w),Math.round(h))
  }
  const dot=(x,y,c)=>box(x,y,1,1,c)
  function line(x1,y1,x2,y2,c,t=1) {
    const n=Math.max(Math.abs(x2-x1),Math.abs(y2-y1),1)
    for(let i=0;i<=n;i++)box(x1+(x2-x1)*i/n,y1+(y2-y1)*i/n,t,t,c)
  }
  function poly(c,vs){
    let min=99999,max=-99999
    for(let i=1;i<vs.length;i+=2){min=Math.min(min,vs[i]);max=Math.max(max,vs[i])}
    for(let y=Math.round(min);y<Math.round(max);y++){
      const scan=y+.5,X=[]
      for(let j=0,k=vs.length-2;j<vs.length;k=j,j+=2){
        const ay=vs[j+1],by=vs[k+1]
        if((ay>scan)!==(by>scan))X.push(Math.round(vs[j]+(scan-ay)*(vs[k]-vs[j])/(by-ay)))
      }
      X.sort((a,b)=>a-b)
      for(let i=0;i<X.length-1;i+=2)box(X[i],y,X[i+1]-X[i],1,c)
    }
  }
  function oval(x,y,rx,ry,c) {
    for(let i=-Math.floor(ry);i<=ry;i++){
      const h=Math.round(Math.sqrt(Math.max(0,1-(i*i)/((ry+.25)**2)))*rx)
      box(x-h,y+i,h*2+1,1,c)
    }
  }
  function glow(x,y,r,center,edge='transparent') {
    x=x0+m*x;y=y0+y
    const g=ctx.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,center);g.addColorStop(1,edge==='transparent'&&center.length===9?center.slice(0,7)+'00':edge)
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
  }
  return {origin,box,dot,line,poly,oval,glow}
}
export const random=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
