'use strict';
const form=document.querySelector('#edit'), status=document.querySelector('#status');
const ids=new Set(shops.map(s=>s.id)), esc=CouponRules.escape;
let records=JSON.parse(JSON.stringify(couponData)), editing=-1;
const field=name=>form.elements.namedItem(name);
for(const s of [...shops].sort((a,b)=>a.name.localeCompare(b.name,'ja'))){
  field('shopId').add(new Option(s.name+' · '+s.address,s.id));
}
function explain(text,error=false){status.textContent=text;status.classList.toggle('error',error);}
function approvalMode(){
  const is=field('kind').value==='approved';
  document.querySelector('#approval').hidden=!is;
  for(const name of ['starts','ends','approvalConfirmed'])field(name).required=is;
}
field('kind').onchange=approvalMode;
function fill(o=null,index=-1){
  editing=index;form.reset();
  field('checked').value=CouponRules.today();
  const d=new Date();d.setDate(d.getDate()+30);field('reviewUntil').value=CouponRules.today(d);
  if(o)for(const [k,v] of Object.entries(o)){
    const f=field(k);if(!f)continue;
    if(f.type==='checkbox')f.checked=v===true;else f.value=v;
  }
  document.querySelector('#edit-title').textContent=index<0?'新規追加':'掲載情報を編集';
  approvalMode();explain('');
}
function render(){
  document.querySelector('#count').textContent=records.length+'件';
  const e=document.querySelector('#records');e.innerHTML='';
  records.forEach((o,i)=>{
    const row=document.createElement('div');row.className='item';
    const name=shops.find(s=>s.id===o.shopId)?.name||'不明';
    const valid=CouponRules.active(o,ids);
    row.innerHTML='<span><strong>'+esc(name)+'</strong><br><span class="muted">'+esc(o.title)+'</span><br><span class="state">'+(valid?'掲載対象':'期限外・要確認')+' · '+esc(o.reviewUntil)+'</span></span>';
    const buttons=document.createElement('div');buttons.className='buttons';
    const edit=document.createElement('button');edit.type='button';edit.textContent='編集';edit.onclick=()=>{fill(o,i);form.scrollIntoView({behavior:'smooth',block:'start'})};
    const del=document.createElement('button');del.type='button';del.textContent='削除';del.onclick=()=>{if(confirm(name+'の掲載情報を編集リストから削除しますか？')){records.splice(i,1);fill();render()}};
    buttons.append(edit,del);row.append(buttons);e.append(row);
  });
  if(!records.length)e.textContent='登録なし';
}
form.onsubmit=e=>{
  e.preventDefault();
  const o={shopId:Number(field('shopId').value),kind:field('kind').value,title:field('title').value.trim(),note:field('note').value.trim(),url:field('url').value.trim(),checked:field('checked').value,reviewUntil:field('reviewUntil').value,foodOnly:field('foodOnly').checked,paid:false};
  if(o.kind==='approved'){Object.assign(o,{starts:field('starts').value,ends:field('ends').value,approvalConfirmed:field('approvalConfirmed').checked,paid:field('paid').checked});}
  const errors=CouponRules.errors(o,ids);
  if(errors.length){explain(errors.join('\n'),true);return;}
  if(editing<0)records.push(o);else records[editing]=o;
  fill();render();explain('作業リストに保存しました。公開にはJSファイルの書き出しとGitHub更新が必要です。');
};
document.querySelector('#new').onclick=()=>{fill();form.scrollIntoView({behavior:'smooth',block:'start'})};
document.querySelector('#cancel').onclick=()=>fill();
document.querySelector('#reset').onclick=()=>{if(confirm('未公開の編集内容を破棄しますか？')){records=JSON.parse(JSON.stringify(couponData));fill();render()}};
document.querySelector('#export').onclick=()=>{
  const bad=records.flatMap((o,i)=>CouponRules.errors(o,ids).map(e=>(i+1)+'件目：'+e));
  if(bad.length){explain(bad.join('\n'),true);return;}
  const payload='// Published information only. No personal or private information.\nconst couponData = '+JSON.stringify(records,null,2).replace(/</g,'\\u003c')+';\n';
  const url=URL.createObjectURL(new Blob([payload],{type:'text/javascript;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='coupon-data.js';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
  explain('ファイルを書き出しました。GitHubに上書きするまでは公開されません。');
};
fill();render();
