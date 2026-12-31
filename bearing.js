// Leaflet 1.9.4: rotate the geographic panes, keeping controls and text upright.
function enableBearing(map, repaint) {
 const root=map.getContainer(), pane=map.getPane('mapPane')
 const frame=document.createElement('div')
 frame.style.cssText='position:absolute;inset:0'
 root.insertBefore(frame,pane)
 frame.appendChild(pane)
 const compass=document.querySelector('#compass')
 let angle=0, gesture=null, pending=0
 const turn=(p,a)=>{
  const r=a*Math.PI/180,c=Math.cos(r),s=Math.sin(r)
  return L.point(p.x*c-p.y*s,p.y*c+p.x*s)
 }
 const half=()=>map.getSize().divideBy(2)
 const pivot=()=>map.containerPointToLayerPoint(half())
 map.screenPoint=p=>turn(p.subtract(pivot()),angle).add(pivot())
 map.centerForPopup=ll=>{
  const size=map.getSize(),wide=window.innerWidth>=850
  const top=wide?0:document.querySelector('header').getBoundingClientRect().bottom
  const offset=L.point(wide?-180:0,-Math.min(size.y/2-32,top/2+56))
  map.panTo(map.unproject(map.project(ll).add(turn(offset,-angle))),{animate:false})
 }
 map.isTurned=()=>!!angle
 map.getBearing=()=>angle
 map.setBearing=set
 const original=map.mouseEventToContainerPoint.bind(map)
 map.mouseEventToContainerPoint=e=>turn(original(e).subtract(half()),-angle).add(half())
 const drag=map.dragging._draggable
 drag.on('predrag',()=>{
  if(angle)drag._newPos=drag._startPos.add(turn(drag._newPos.subtract(drag._startPos),-angle))
 })
 map.on('popupopen',({popup})=>{
  if(!angle)return
  const box=popup.getElement()
  const inner=document.createElement('div')
  inner.style.cssText='position:relative;transform:rotate(var(--upright));transform-origin:50% calc(100% + '+(-popup.options.offset[1]+parseFloat(getComputedStyle(box).marginBottom))+'px)'
  while(box.firstChild)inner.appendChild(box.firstChild)
  box.appendChild(inner)
 })
 function orient(){
  frame.style.transform='rotate('+angle+'deg)'
  frame.style.setProperty('--upright',-angle+'deg')
  compass.firstElementChild.style.transform=frame.style.transform
  compass.classList.toggle('turned',!!angle)
 }
 function set(a){
  if(!pending)map.closePopup()
  angle=((a+540)%360+360)%360-180
  orient()
  if(!pending)pending=requestAnimationFrame(()=>{
   pending=0
   map.fire('bearing')
   repaint()
  })
 }
 compass.onclick=()=>set(0)
 document.querySelector('#spin').onclick=()=>set(angle+45)
 function direction(t){return Math.atan2(t[1].clientY-t[0].clientY,t[1].clientX-t[0].clientX)*180/Math.PI}
 root.addEventListener('touchstart',e=>{
  gesture=e.touches.length===2?{start:direction(e.touches),base:angle,active:false}:null
  map.twisting=!!gesture
 },{passive:true})
 root.addEventListener('touchmove',e=>{
  if(!gesture||e.touches.length!==2)return
  const d=(direction(e.touches)-gesture.start+540)%360-180
  if(!gesture.active&&Math.abs(d)<5)return
  gesture.active=true
  set(gesture.base+d)
 },{passive:true})
 function finish(){if(!gesture)return;map.twisting=false;if(gesture.active&&Math.abs(angle)<4)set(0);gesture=null;requestAnimationFrame(repaint)}
 root.addEventListener('touchend',finish)
 root.addEventListener('touchcancel',finish)
 root.addEventListener('wheel',e=>{
  if(!e.shiftKey)return
  e.preventDefault();e.stopImmediatePropagation()
  set(angle+Math.sign(e.deltaY||e.deltaX)*5)
 },{capture:true,passive:false})
 orient()
}
