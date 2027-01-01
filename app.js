const $=q=>document.querySelector(q),map=$('#map'),dialog=$('dialog'),input=$('input')
const paths=['M4 3h16v18H4zM8 8h8M8 12h8M8 16h5','M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0','M3 6l5 5 4-8 4 8 5-5-2 12H5zM6 21h12','M5 21V3h14v18l-7-5z','M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M3 21a9 8 0 0 1 18 0','M16 10a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0M15 15l6 6']
function icon(n,fill=false){return '<svg width="23" height="23" viewBox="0 0 24 24" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[n]+'"/></svg>'}
$('form button').innerHTML=icon(5)
const category=['すべて','ラーメン','定食','沖縄料理','カレー','洋食','焼肉','中華','そば・うどん','イタリアン']
const get=id=>shops.find(o=>o.id===id)
const knownShopIds=new Set(shops.map(o=>o.id))
const activeOffers=()=>{const day=CouponRules.today();return couponData.filter(o=>CouponRules.active(o,knownShopIds,day))}
const offersFor=s=>activeOffers().filter(o=>o.shopId===s.id)
const offerLabel=o=>o.kind==='official'?'公式サイトの案内':o.paid?'広告 · 店舗確認済み':'店舗確認済み'
function offerBox(o){
 const esc=CouponRules.escape
 return '<div class="offer-box"><div class="offer-label">'+offerLabel(o)+'</div><strong>'+esc(o.title)+'</strong><p>'+esc(o.note)+'</p>'+
 (o.kind==='approved'?'<p class="time-note">期間：'+esc(o.starts)+' 〜 '+esc(o.ends)+'</p>':'')+
 '<a class="offer-link" href="'+esc(o.url)+'" target="_blank" rel="noopener noreferrer">発行元で詳細を確認 ↗</a><small>確認日：'+esc(o.checked)+'</small></div>'
}
function offerSection(s){
 const list=offersFor(s)
 return list.length?'<div class="offer-section"><h3>クーポン・公式特典</h3>'+list.map(offerBox).join('')+'<p class="time-note">この画面はクーポン券ではありません。発行元で利用条件を確認してください。</p></div>':''
}
function offerDirectory(){
 const list=activeOffers()
 return '<p class="time-note">食事向けの公式特典・店舗確認済み情報を案内します。配信状況・日吉店での適用は発行元で確認してください。日吉メシが発行したクーポンではありません。</p>'+
 (list.length?list.map(o=>'<div class="offer-directory"><button class="offer-shop" onclick="detail('+o.shopId+')">'+CouponRules.escape(get(o.shopId).name)+' ›</button>'+offerBox(o)+'</div>').join(''):'<div class="empty">確認済みの特典情報はありません。</div>')+
 '<p class="time-note">外部サービスとの技術的・商業的な提携や予約連携を示すものではありません。</p>'
}
const key='hiyoshi:saved:v2'
let saved=[],genre='',mood='',period='lunch',chosen=12,visible=shops,page=1,previous=0
try{saved=JSON.parse(localStorage.getItem(key)||'[]').filter(id=>get(id))}catch{}
const norm=t=>t.normalize('NFKC').toLowerCase().replace(/[ ・、]/g,'').replace(/[ァ-ヶ]/g,a=>String.fromCharCode(a.charCodeAt(0)-96))
// Fourth building (Dokuritsukan): east exit ~2 min, plus ~1 min crossing to west.
const station=[35.55347,139.64675]
const stationMins=o=>{
 const raw=o.walk==='30秒'?.5:Number(o.walk.match(/\d+/g)?.pop()||0)
 if(raw)return raw
 const d=Math.hypot((o.ll[0]-station[0])*111000,(o.ll[1]-station[1])*90400)
 return Math.max(1,Math.ceil(d*1.3/80))
}
const mins=o=>Math.ceil(stationMins(o)+(o.ll[1]>station[1]+.00015?2:3))
const moods=['がっつり','サクッと','友達とゆっくり','安く']
const isMood=(s,m)=>!m||({
 'がっつり':/ラーメン|つけ麺|定食|カレー|丼・ご飯|焼肉|洋食|中華/.test(s.type),
 'サクッと':/ラーメン|つけ麺|丼・ご飯|そば・うどん|バーガー・サンド|カレー/.test(s.type),
 '友達とゆっくり':/洋食|定食|アジア料理|イタリアン|カフェ|中華|韓国料理|焼肉|お好み焼き|和食|寿司・海鮮/.test(s.type),
 '安く':s.price>0&&s.price<=1000&&!/開店当時/.test(s.note)
 }[m])
// Class periods; no crowd observations recorded yet.
const periods=[
 ['p1','1限','9:00–10:30','unknown'],
 ['p2','2限','10:45–12:15','unknown'],
 ['lunch','昼休み','12:15–13:00','unknown'],
 ['p3','3限','13:00–14:30','unknown'],
 ['p4','4限','14:45–16:15','unknown'],
 ['p5','5限','16:30–18:00','unknown']
]
const periodInfo=k=>periods.find(p=>p[0]===k)||periods[2]
function crowdStatus(s,k=period){
 // No live or historical per-store measurements have been collected in this build.
 return 'unknown'
}
const crowdWords={green:'すいている（報告あり）',orange:'やや混雑（報告あり）',red:'混雑（報告あり）',unknown:'混雑データなし',closed:'営業なし'}
function crowdDot(s){
 const c=crowdStatus(s)
 return '<span class="crowd-dot '+c+'" role="img" aria-label="'+crowdWords[c]+'" title="'+crowdWords[c]+'"></span>'
}
function easyPeriod(s){
 return '混雑未計測'
}
function crowdSchedule(s){
 return '<div class="schedule"><h3>時限別の混雑状況</h3><p class="time-note">全店舗とも実測・投稿データはまだありません。営業日・営業時間と合わせて確認してください。</p>'+periods.map(([k,n,t])=>'<div class="schedule-row"><span><b>'+n+'</b> '+t+'</span><span><span class="crowd-dot unknown"></span>未計測</span></div>').join('')+'</div>'
}
function storeInfo(s){
 const h=storeHours[s.id]
 const row=(n,v)=>v?'<p><b>'+n+'：</b>'+v+'</p>':''
 return '<div class="data-box"><h3>営業時間・店舗情報</h3>'+
 (h?row('通常営業時間',h.hours)+row('料理ラストオーダー',h.last)+row('定休日等',h.closed)+row('備考',h.note)+'<p>公式情報確認：'+hoursChecked+'　'+link(h.source||s.src,'確認先')+'</p>':
 '<p>営業時間・定休日・ラストオーダーは未確認です。</p><p>調査時点：2026年12月31日　'+link(s.src,'参照先')+'</p>')+
 '<p class="time-note">臨時休業や年末年始の営業時間は含みません。来店前に店舗でご確認ください。</p></div>'
}
function reportLink(s){
 const title='掲載情報の修正・削除：'+s.name
 const body='対象店舗：'+s.name+'（'+s.address+'）\n\n修正・削除希望内容：\n\n公開可能な確認先：\n\n※公開投稿です。個人情報は記載しないでください。'
 return 'https://github.com/phys-math-lab/hiyoshi-meshi/issues/new?title='+encodeURIComponent(title)+'&body='+encodeURIComponent(body)
}
function clearSaved(){
 if(!confirm('この端末の保存したお店をすべて削除しますか？'))return
 saved=[]
 try{localStorage.removeItem(key)}catch{}
 render();openPage(4);notice('保存データを消去しました')
}
function listFilter(n){
 const genres=[...new Set(shops.flatMap(s=>[s.type,...(s.tags||[])]))].sort()
 return '<div class="list-filters"><div class="filter-moods"><button class="'+(!mood?'active':'')+'" data-mood="" onclick="setListMood(this.dataset.mood)">すべて</button>'+moods.map(m=>'<button class="'+(mood===m?'active':'')+'" data-mood="'+m+'" onclick="setListMood(this.dataset.mood)">'+m+'</button>').join('')+'</div><div class="list-selects"><label>ジャンル<select aria-label="一覧のジャンル" onchange="setListGenre(this.value)"><option value="">全ジャンル</option>'+genres.map(t=>'<option '+(genre===t?'selected':'')+'>'+t+'</option>').join('')+'</select></label><label>時限（混雑未計測）<select aria-label="時限（混雑未計測）" onchange="setListPeriod(this.value)">'+periods.map(([k,n,t])=>'<option value="'+k+'" '+(period===k?'selected':'')+'>'+n+' '+t+'</option>').join('')+'</select></label></div><div class="crowd-legend"><span><i class="crowd-dot green"></i>すいてる</span><span><i class="crowd-dot orange"></i>やや混雑</span><span><i class="crowd-dot red"></i>混雑</span><span><i class="crowd-dot unknown"></i>未確認</span></div><p class="time-note">店舗別の混雑データはまだありません。色は報告データが得られた場合に使用します。'+(mood==='安く'?' 過去の参考価格1,000円以内の店舗。現在の料金は未確認です。':'')+'</p></div>'
}
function setListMood(v){mood=v;render();openPage(page)}
function setListGenre(v){genre=v;render();openPage(page)}
function setListPeriod(v){period=v;render();openPage(page)}
function matches(o){
 const word=norm([o.name,o.type,o.note,o.food,o.address,o.area].join(' '))
 return input.value.trim().split(/\s+/).every(w=>word.includes(norm(w)))&&(!genre||genre===o.type||o.tags?.includes(genre)||(genre==='定食'&&o.note.includes('定食')))&&isMood(o,mood)
}
function clearAll(){input.value='';genre='';mood='';dialog.close();refresh()}
function refresh(){render();fit(visible,visible.length===1?19:18)}
function setGenre(g){genre=g;refresh()}
function setMapMood(v){mood=v;refresh()}
function bookmark(s){let on=saved.includes(s.id);return '<button aria-label="'+s.name+'を保存'+(on?'解除':'')+'" aria-pressed="'+on+'" class="save '+(on?'on':'')+'" onclick="save('+s.id+')">'+icon(3,on)+'</button>'}
const foodPhotos={'ラーメン':'ramen','洋食':'western','定食':'teishoku','中華':'chinese','丼・ご飯':'donburi','カレー':'curry','アジア料理':'asian','寿司・海鮮':'sushi','そば・うどん':'soba','カフェ':'cafe','イタリアン':'pasta','つけ麺・まぜそば':'ramen','韓国料理':'korean','バーガー・サンドなど':'burger','和食':'teishoku','お好み焼き':'okonomiyaki','焼肉':'yakiniku'}
function isRamen(s){return /ラーメン|つけ麺/.test(s.type)}
function approvedRamenPhoto(s){
 const p=ramenPhotos[s.id];
 return p && /^(images\/restaurants\/)[a-zA-Z0-9_-]+\.(webp|jpg|jpeg|png)$/.test(p.asset||'') && typeof p.credit==='string' && p.credit.trim() && ['own','permission'].includes(p.rights) ? p : null;
}
function photoDetail(s){
 if(!isRamen(s))return '';
 const p=ramenPhotos[s.id], approved=approvedRamenPhoto(s);
 return '<div class="photo-source">'+(approved?'<span>写真：'+CouponRules.escape(approved.credit)+'</span>':'<span>AI生成の料理イメージです。実際の盛り付け・具材・器とは異なる場合があります。</span>')+(p&&CouponRules.https(p.page)?'<a href="'+CouponRules.escape(p.page)+'" target="_blank" rel="noopener noreferrer">実際の料理写真を見る ↗<small>'+CouponRules.escape(p.source)+'</small></a>':'')+'</div>';
}
function foodPhoto(s,large=false){
 if(isRamen(s)){
  const p=approvedRamenPhoto(s);
  if(p)return '<figure class="food-photo '+(large?'food-hero':'')+'"><img src="'+CouponRules.escape(p.asset)+'" alt="'+CouponRules.escape(s.name)+'の料理写真" '+(large?'':'loading="lazy" ')+'width="256" height="256"><figcaption>実店舗写真</figcaption></figure>';
  const ai=ramenPhotos[s.id]?.aiIndex;
  if(Number.isInteger(ai)&&ai>=0&&ai<16){
   const x=(ai%4)*100/3,y=Math.floor(ai/4)*100/3;
   return '<figure class="food-photo ramen-ai '+(large?'food-hero':'')+'" style="background-position:'+x+'% '+y+'%" role="img" aria-label="'+CouponRules.escape(s.name)+'の料理を参考にしたAI生成イメージ（実店舗写真ではありません）"><figcaption>AIイメージ</figcaption></figure>';
  }
  if(large)return '';
  return '<figure class="food-photo ramen-placeholder">'+cuisineIcon(s)+'<figcaption>写真は詳細へ</figcaption></figure>';
 }
 const key=/とんかつ/.test(s.name)?'tonkatsu':foodPhotos[s.type]||'teishoku'
 return '<figure class="food-photo '+(large?'food-hero':'')+'"><img src="images/food/'+key+'.webp" alt="'+s.type+'の料理イメージ" '+(large?'':'loading="lazy" ')+'width="256" height="256"><figcaption>イメージ画像</figcaption></figure>'
}
function card(s){
 const tap='onclick="detail('+s.id+')"'
 return '<div class="row"><button class="photo-button" aria-label="'+s.name+'の詳細" '+tap+'>'+foodPhoto(s)+'</button><button class="info" '+tap+'><div class="shop-heading">'+crowdDot(s)+'<strong>'+s.name+'</strong></div><div class="meta">'+s.type+' · '+s.address+(offersFor(s).length?' <span class="offer-tag">特典</span>':'')+'</div><div class="free-period"><span class="free-label">混雑</span> 未計測</div></button>'+bookmark(s)+'</div>'
}
const empty='<div class="empty">該当するお店がありません<br><button class="action" onclick="clearAll()">条件をクリア</button></div>'
const canvas=L.map(map,{zoomControl:false,minZoom:4,maxZoom:21,zoomSnap:1,attributionControl:true})
canvas.attributionControl.setPrefix(false)
let noticeTimer,locationDot,ready=false
function notice(t){const e=$('#notice');e.textContent=t;e.hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>e.hidden=true,5000)}
enableBearing(canvas,paint)
addVectorMap(canvas,notice)
const markers=L.layerGroup().addTo(canvas)
function pads(){
 const wide=window.innerWidth>=850
 return {paddingTopLeft:wide?[440,65]:[45,$('header').getBoundingClientRect().bottom+50],paddingBottomRight:wide?[68,65]:[50,45]}
}
// The local OpenMapTiles footway along the ginkgo avenue has a (496,146)
 // east/down vector in Mercator tile coordinates. Rotate to screen-down.
const INITIAL_BEARING=90-Math.atan2(146,496)*180/Math.PI
const INITIAL_POINT=[35.55388,139.64595]
const INITIAL_ZOOM=19
function fit(list,zoom=18){
 canvas.closePopup()
 const points=list.length?list:shops
 const bearing=canvas.getBearing()
 if(!bearing){canvas.fitBounds(points.map(s=>s.ll),{...pads(),maxZoom:zoom,animate:false});return}
 const spin=(p,a)=>{const r=a*Math.PI/180,c=Math.cos(r),s=Math.sin(r);return L.point(p.x*c-p.y*s,p.x*s+p.y*c)}
 const padding=pads(),tl=L.point(padding.paddingTopLeft),br=L.point(padding.paddingBottomRight)
 const space=canvas.getSize().subtract(tl).subtract(br)
 const bounds=L.bounds(points.map(s=>spin(canvas.project(s.ll,0),bearing)))
 const extent=bounds.getSize()
 const scale=Math.min(extent.x>0?Math.max(32,space.x)/extent.x:Infinity,extent.y>0?Math.max(32,space.y)/extent.y:Infinity)
 const z=Math.max(canvas.getMinZoom(),Math.min(zoom,Math.floor(Math.log2(scale))))
 const offset=br.subtract(tl).divideBy(2*2**z)
 const center=canvas.unproject(spin(bounds.getCenter().add(offset),-bearing),0)
 canvas.setView(center,z,{animate:false})
}
function resetMap(){fit(visible)}
function resetInitial(){
 if(dialog.open)dialog.close()
 canvas.stop()
 canvas.setBearing(INITIAL_BEARING)
 fit([{ll:INITIAL_POINT}],INITIAL_ZOOM)
 paint()
}
function hideBubble(){canvas.closePopup()}
function focusShop(id){
 const s=get(id);if(!s)return
 if(dialog.open)dialog.close()
 chosen=id;render();fit([s],19);showPlace(s)
}
function locate(){
 if(!navigator.geolocation)return notice('位置情報が使えません。端末のブラウザで開いてください。')
 notice('現在地を確認中…')
 navigator.geolocation.getCurrentPosition(({coords})=>{
  const point=[coords.latitude,coords.longitude]
  if(locationDot)locationDot.remove()
  locationDot=L.circleMarker(point,{radius:9,color:'#fff',weight:3,fillColor:'#1178fa',fillOpacity:1,pane:'tooltipPane',interactive:false}).addTo(canvas)
  fit([{ll:point}],18);notice('現在地を青い点で表示中 · 精度 約'+Math.round(coords.accuracy)+'m')
 },e=>notice(e.code===1?'現在地の表示にはブラウザの位置情報の許可が必要です。':'現在地を取得できません。時間をおいて再度お試しください。'),{timeout:11000,maximumAge:30000,enableHighAccuracy:true})
}
const metrics=document.createElement('canvas').getContext('2d')
metrics.font='700 12px '+getComputedStyle(document.body).fontFamily
function mapName(s){
 return s.name.replace(/ (?:港北区)?日吉(?:本店|店|駅前店|浜銀通り店|西口店|中央通り店)?$/,'')
 .replace(/^(極楽汁麺|麺場|キッチン|中国名菜|定食専門店|アジアンビストロ|アジアンレストラン|レストラン|ピッツァスタンド|焼肉ホルモン|讃岐うどん|元氣七輪焼肉|ベトナムの食卓) /,'')
 .replace('沖縄食堂チャンプル×チャンプル','沖縄食堂').replace('ステーキのくいしんぼ','くいしんぼ').replace('家系ラーメン大輝家','大輝家')
}
function cuisineIcon(s){
 const t=s.type
 const bowl='M3 12h18c0 5-4 8-9 8s-9-3-9-8ZM9 22h6'
 const icons={
 'ramen':bowl+' M5 8l15-5M8 10l13-4M7 12V8m4 4V7m4 5V6',
 'rice':'M2 13c0 4 3 7 7 7s7-3 7-7H2Zm2-1c-1-4 2-6 5-6s6 2 5 6M18 11h4l-1 8h-3m-12 3h5',
 'sushi':'M3 13c4-6 10-7 17-5l1 7c-6 4-13 4-18 0Zm3-3 5 6m2-8 5 7',
 'meat':'M4 8c4-3 7 1 12 0 7-1 7 9 0 10-6 2-9-3-12-3S1 10 4 8Zm4 2 3 5m3-4 3 3',
 'burger':'M3 10a9 6 0 0 1 18 0ZM3 14h18M3 17h18l-2 3H5ZM8 6h0m4-1h0m4 1h0',
 'cup':'M3 7h14v7a7 7 0 0 1-14 0Zm14 1h2a3 3 0 0 1 0 6h-2M2 22h19M7 4V2m5 2V2',
 'curry':'M2 12a10 6 0 1 0 20 0 10 6 0 1 0-20 0Zm11-5c-3 3-3 7 0 11M5 11h1m12 2h1m-3-3h1',
 'pizza':'M3 4c7-3 13-2 18 1l-9 16ZM6 7l12 1M10 11h0m4 3h0m1-5h0',
 'cutlery':'M5 3v7m-3-7v5c0 3 6 3 6 0V3M5 11v10M18 3c-4 3-5 8-3 10h3v8'
 }
 let key=/ラーメン|つけ麺|そば|うどん/.test(t)?'ramen':/定食|和食|丼/.test(t)?'rice':/寿司/.test(t)?'sushi':/焼肉/.test(t)?'meat':/バーガー/.test(t)?'burger':/カフェ/.test(t)?'cup':/カレー/.test(t)?'curry':/イタリアン/.test(t)?'pizza':'cutlery'
 return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[key]+'"/></svg>'
}
function paint(){
 if(!ready||canvas.twisting)return
 markers.clearLayers()
 const pins=visible.map(s=>{
  const q=canvas.layerPointToContainerPoint(canvas.screenPoint(canvas.latLngToLayerPoint(s.ll)))
  return {s,x:q.x,y:q.y}
 }).sort((a,b)=>Number(b.s.id===chosen)-Number(a.s.id===chosen))
 const placed=[],size=canvas.getSize(),wide=window.innerWidth>=850
 const iconSize=canvas.getZoom()>=19?25:canvas.getZoom()>=18?21:17
 const addressGroups=new Map()
 for(const p of pins){
  const key=p.s.ll.join(',')
  const group=addressGroups.get(key)||[]
  group.push(p);addressGroups.set(key,group)
 }
 for(const group of addressGroups.values())if(group.length>1)group.forEach((p,i)=>{
  const a=2*Math.PI*i/group.length,dist=iconSize*.62
  p.ox=Math.cos(a)*dist;p.oy=Math.sin(a)*dist;p.x+=p.ox;p.y+=p.oy
 })
 const top=wide?8:$('header').getBoundingClientRect().bottom+2
 const controls=$('.float').getBoundingClientRect()
 const station=canvas.layerPointToContainerPoint(canvas.screenPoint(canvas.latLngToLayerPoint([35.55347,139.64675])))
 placed.push({x:station.x,y:station.y,r:29})
 for(const {s,x,y,ox=0,oy=0} of pins){
  const picked=s.id===chosen,name=mapName(s),r=Math.ceil(metrics.measureText(name).width/2)+9
  const options=[[r+iconSize/2+3,0],[-r-iconSize/2-3,0],[0,-iconSize/2-10],[0,iconSize/2+10]]
  let label=''
  for(const [dx,dy] of options){
   const cx=x+dx,cy=y+dy
   if(x < 0 || x > size.x || y < top-5 || y > size.y-16)continue
   if(cx-r<(wide?415:4)||cx+r>size.x-4||cy-10<top||cy+10>size.y-19)continue
   if(cx+r>controls.left-4&&cy+14>controls.top&&cy-14<controls.bottom)continue
   if(placed.some(o=>Math.abs(o.x-cx)<o.r+r+5&&Math.abs(o.y-cy)<22))continue
   if(pins.some(o=>o.s!==s&&Math.abs(o.x-cx)<r+iconSize/2&&Math.abs(o.y-cy)<iconSize/2+9))continue
   placed.push({x:cx,y:cy,r})
   label='<b class="shop-label" style="left:'+dx+'px;top:'+dy+'px">'+name+crowdDot(s)+'</b>'
   break
  }
  const tether=ox||oy?'<span class="leader" style="width:'+Math.hypot(ox,oy)+'px;transform:rotate('+Math.atan2(oy,ox)+'rad)"></span>':''
  const html='<div class="anchor '+(picked?'picked':'')+'" style="--marker-size:'+iconSize+'px">'+tether+'<div class="poi" style="left:'+ox+'px;top:'+oy+'px"><i>'+cuisineIcon(s)+'</i>'+label+'</div></div>'
  const m=L.marker(s.ll,{title:s.name,zIndexOffset:picked?1500:label?500:0,icon:L.divIcon({className:'pin-shell',iconSize:[0,0],iconAnchor:[0,0],html})}).addTo(markers)
  m.getElement()?.setAttribute('aria-label',s.name)
  m.on('click',()=>showPlace(s))
 }
}
function showPlace(s){
 chosen=s.id;render()
 if(canvas.getZoom()<19)canvas.setView(s.ll,19,{animate:false})
 if(canvas.isTurned())canvas.centerForPopup(s.ll)
 const body='<div class="place"><button class="binfo" onclick="detail('+s.id+')"><strong>'+s.name+crowdDot(s)+'</strong>'+foodPhoto(s)+'<small>'+s.address+' · '+s.type+'</small><span>店舗詳細を見る ›</span></button></div>'
 const pad=pads()
 L.popup({autoPan:!canvas.isTurned(),maxWidth:245,minWidth:195,offset:[0,-40],autoPanPaddingTopLeft:[pad.paddingTopLeft[0]===440?435:12,pad.paddingTopLeft[1]-40],autoPanPaddingBottomRight:[12,14]}).setLatLng(s.ll).setContent(body).openOn(canvas)
}
function directions(s){return 'https://www.google.com/maps/dir/?api=1&travelmode=walking&destination='+encodeURIComponent('神奈川県横浜市港北区'+s.address+' '+s.name)}
canvas.on('moveend',paint)
function render(){
 input.placeholder=shops.length+'店から検索';input.setAttribute('aria-label',input.placeholder)
 visible=shops.filter(matches)
 if(!visible.some(s=>s.id===chosen))chosen=visible[0]?.id
 const bars=document.querySelectorAll('.chips')
 const genres=[...new Set([...category.slice(1),...shops.flatMap(s=>[s.type,...(s.tags||[])])])]
 bars[0].innerHTML=['',...genres].map(g=>'<button class="'+(genre===g?'on':'')+'" data-genre="'+g+'" aria-pressed="'+(genre===g)+'" onclick="setGenre(this.dataset.genre)">'+(g||'全ジャンル')+'</button>').join('')
 bars[1].innerHTML=['',...moods].map(m=>'<button class="'+(mood===m?'on':'')+'" data-mood="'+m+'" aria-pressed="'+(mood===m)+'" onclick="setMapMood(this.dataset.mood)">'+(m||'すべて')+'</button>').join('')

 paint()
 $('section').innerHTML=visible.length?'<button class="summary" onclick="openPage(0)"><span>'+visible.length+'店 · 混雑未計測'+(mood?' · '+mood:'')+'</span><b>一覧を見る ›</b></button>'+card(get(chosen)):empty
 $('nav').innerHTML=['一覧','マップ','近い順','保存','マイページ'].map((t,i)=>'<button class="'+(i===1?'active':'')+'" onclick="openPage('+i+')">'+icon(i)+t+'</button>').join('')
}
function save(id){
 saved=saved.includes(id)?saved.filter(i=>i!==id):saved.concat(id)
 try{localStorage.setItem(key,JSON.stringify(saved))}catch{}
 const offset=dialog.scrollTop;render();if(dialog.open){openPage(page);dialog.scrollTop=offset}
}
function detail(id){
 previous=dialog.open?page:1
 if(!visible.some(s=>s.id===id))clearAll()
 chosen=id;render();fit([get(id)],19);openPage(5)
}
const link=(url,label)=>url?'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+label+' ↗</a>　':''
function openPage(n){hideBubble();
 page=n;if(n===1){dialog.close();resetMap();return}
 const s=get(chosen)
 let list=n===3?saved.map(get).filter(matches):[...visible]
 if(n===2)list=list.sort((a,b)=>mins(a)-mins(b))
 const titles=['検索結果','','第四校舎から近い順','保存したお店','マイページ','店舗情報','クーポン・公式特典']
 let body=''
 if(n===4){
 body='<p>この端末に保存したお店：'+saved.length+' 店</p><div class="release-links"><button onclick="openPage(3)">保存一覧</button><button onclick="openPage(6)">クーポン・公式特典</button><button onclick="installApp()">ホーム画面に追加する</button><button onclick="clearSaved()">保存データを消去</button></div><h3>日吉メシについて</h3><p>日吉駅西口77店、日吉東急3店を収録。営業時間は'+Object.keys(storeHours).length+'店舗を公式情報で確認済みです。混雑状況は全店未計測です。</p><p class="time-note">慶應義塾大学および掲載店舗の公式サービスではありません。試験公開版。</p><div class="release-links"><a href="about.html#terms">利用条件・免責事項 ›</a><a href="about.html#privacy">プライバシーポリシー ›</a><a href="about.html#contact">掲載修正・削除のご依頼 ›</a><a href="about.html#licenses">情報源・ライセンス ›</a><a href="about.html#install">インストール方法 ›</a></div><button class="action" onclick="clearAll()">検索条件を解除</button>'

 }else if(n===6){
 body=offerDirectory()
 }else if(n===5){
 body=(previous===1?'':'<button class="back" onclick="openPage('+previous+')">‹ '+titles[previous]+'に戻る</button>')+foodPhoto(s,true)+photoDetail(s)+'<div class="row"><div style="padding-right:32px"><b>'+s.name+'</b><p>'+s.type+'</p></div>'+bookmark(s)+'</div><div class="line">住所<b>横浜市港北区'+s.address+'</b></div><div class="line">第四校舎から<b>徒歩 約'+mins(s)+'分</b></div><p class="time-note">第四校舎独立館を起点とした概算。実際の徒歩ルートの計測値ではありません。</p>'+offerSection(s)+storeInfo(s)+crowdSchedule(s)+(s.note?'<p class="small">調査時メモ（未再確認）：'+s.note+'</p>':'')+'<a class="action" href="'+s.maps+'" target="_blank" rel="noopener noreferrer">Google マップでお店を探す ↗</a><a class="action" href="'+directions(s)+'" target="_blank" rel="noopener noreferrer">ここまで歩く ↗</a><button class="back" onclick="focusShop('+s.id+')">地図で位置を見る</button><p class="small">ピンは住所の代表点です。経路案内では目的地の店名と住所をご確認ください。</p><p>'+link(s.src,'店舗情報')+link(s.more,'補足')+'</p><div class="release-links"><a href="'+reportLink(s)+'" target="_blank" rel="noopener noreferrer">掲載内容の修正・削除を依頼する ↗</a></div><p class="time-note">GitHubの公開窓口へ移動します。個人情報は記載しないでください。</p>'

 }else{
 const grouped=n===0&&!genre
 const ordered=grouped?[...new Set(list.map(s=>s.type))].map(t=>'<h3 class="genre-heading">'+t+' <small>'+list.filter(s=>s.type===t).length+'店</small></h3>'+list.filter(s=>s.type===t).map(card).join('')).join(''):list.map(card).join('')
 body=(n===0?'<button class="offer-entry" onclick="openPage(6)">クーポン・公式特典 '+activeOffers().length+'件 ›</button>':'')+listFilter(n)+(list.length?ordered:n===3&&!saved.length?'<p>店舗カードのしおりを押すと、ここに保存されます。</p>':empty)

 }
 $('article').innerHTML='<h2>'+titles[n]+([0,2,3].includes(n)?' · '+list.length+'店':'')+'</h2>'+body
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0
}
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog&&e.clientY<dialog.getBoundingClientRect().top)dialog.close()}
input.oninput=refresh
$('form').onsubmit=e=>{e.preventDefault();input.blur();openPage(0)}
render()
ready=true
resetInitial()
paint()

if(new URLSearchParams(location.search).get('view')==='offers')openPage(6)
