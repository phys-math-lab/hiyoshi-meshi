// OpenFreeMap / OpenMapTiles. Local extracts only retain the four geometry layers.
// Each display tile is redrawn at its own zoom from the original vector paths.
function addVectorMap(map,notify){
 const cache=new Map()
 let endpoint
 const api='https://tiles.openfreemap.org/planet'
 async function read(url){
  const r=await fetch(url)
  if(!r.ok)throw Error('Map data unavailable')
  return VectorData.decode(await r.arrayBuffer())
 }
 async function getData(z,x,y){
  if(z===14&&x>=14546&&x<=14548&&y>=6458&&y<=6459){
   try{return await read('tiles/'+x+'-'+y+'.pbf')}catch{}
  }
  endpoint??=fetch(api).then(r=>r.json()).then(t=>t.tiles[0]).catch(e=>{endpoint=null;throw e})
  const url=(await endpoint).replace('{z}',z).replace('{x}',x).replace('{y}',y)
  return read(url)
 }
 function data(z,x,y){
  const id=[z,x,y].join('/')
  if(cache.has(id))return cache.get(id)
  if(cache.size>=25)cache.delete(cache.keys().next().value)
  const pending=getData(z,x,y).catch(e=>{cache.delete(id);throw e})
  cache.set(id,pending)
  return pending
 }
 const ns='http://www.w3.org/2000/svg'
 const VectorLayer=L.GridLayer.extend({
  _getTiledPixelBounds(center){
   const b=L.GridLayer.prototype._getTiledPixelBounds.call(this,center)
   if(!map.isTurned())return b
   const d=b.getSize().distanceTo(L.point(0,0))/2,r=L.point(d,d)
   return L.bounds(b.getCenter().subtract(r),b.getCenter().add(r))
  },
  createTile(coords,done){
   const tile=document.createElement('div')
   const {x,y,z}=coords,sourceZ=Math.min(14,z-1),ratio=2**(z-1-sourceZ)
   const size=4096/ratio,left=(x%ratio)*size,top=(y%ratio)*size
   const pixel=size/512,margin=pixel*25
   data(sourceZ,Math.floor(x/ratio),Math.floor(y/ratio)).then(geometry=>{
    const svg=document.createElementNS(ns,'svg')
    svg.setAttribute('viewBox',[left,top,size,size].join(' '))
    svg.setAttribute('width',512);svg.setAttribute('height',512)
    svg.setAttribute('aria-hidden','true')
    svg.style.cssText='overflow:hidden;display:block;pointer-events:none'
    const paths={}
    for(const [key,lines] of Object.entries(geometry)){
     paths[key]=lines.filter(g=>g.maxX>=left-margin&&g.minX<=left+size+margin&&g.maxY>=top-margin&&g.minY<=top+size+margin).map(g=>g.d).join('')
    }
    function draw(key,fill,stroke='none',width=0){
     if(!paths[key])return
     const p=document.createElementNS(ns,'path')
     p.setAttribute('d',paths[key]);p.setAttribute('fill',fill);p.setAttribute('stroke',stroke)
     p.setAttribute('stroke-width',width*pixel);p.setAttribute('stroke-linejoin','round');p.setAttribute('stroke-linecap','round')
     svg.appendChild(p)
    }
    const k=Math.min(2.25,Math.max(.17,2**((z-17)*.66)))
    draw('water','#cbdfe9');draw('waterway','none','#cbdfe9',3*k)
    if(z>=16)draw('building','#e3e3df','#d8d9d4',.65)
    const ways=[['path',3],['road',7],['major',13]]
    for(const [key,width] of ways)draw(key,'none','#d7d8d4',width*k+1.4)
    for(const [key,width] of ways)draw(key,'none','#fff',width*k)
    draw('rail','none','#b3b7bb',3.4*k);draw('rail','none','#f9fafb',1.3*k)
    tile.appendChild(svg)
    done(null,tile)
   }).catch(e=>{done(e,tile);notify('地図データを読み込めません。通信状態をご確認ください。')})
   return tile
  }
 })
 const layer=new VectorLayer({tileSize:512,keepBuffer:1,updateWhenZooming:false,attribution:'<a href="https://openfreemap.org/">OpenFreeMap</a> · <a href="https://openmaptiles.org/">© OpenMapTiles</a> · <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a>'})
 layer.addTo(map)
 map.on('bearing',()=>{if(map._loaded)layer._update()})
 const station=L.marker([35.55347,139.64675],{interactive:false,keyboard:false,pane:'overlayPane',icon:L.divIcon({className:'station-shell',html:'<div class="hiyoshi-station">日吉駅</div>',iconSize:[54,23]})})
 function toggleStation(){
  if(map.getZoom()>=14&&!map.hasLayer(station))station.addTo(map)
  if(map.getZoom()<14&&map.hasLayer(station))station.remove()
 }
 map.on('zoomend',toggleStation)
 map.whenReady(toggleStation)
}
