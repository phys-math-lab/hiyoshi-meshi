// Shared publication rules for the public viewer, editor and automated checks.
const CouponRules = (() => {
  const date = value => {
    if(typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const d = new Date(value+'T00:00:00Z');
    return Number.isFinite(d.getTime()) && d.toISOString().slice(0,10)===value;
  };
  const today = (now=new Date()) => new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
  const https = value => {
    try {const u=new URL(value); return u.protocol==='https:' && !u.username && !u.password && !!u.hostname && !/[<>"\s]/.test(value);}
    catch {return false;}
  };
  const safeText = (v,max) => typeof v==='string' && v.trim().length>0 && v.length<=max;
  function errors(o, knownIds) {
    if(!o||typeof o!=='object'||Array.isArray(o))return ['レコード形式が不正'];
    const e=[];
    if(!Number.isInteger(o.shopId)||!knownIds.has(o.shopId))e.push('店舗IDが不明');
    if(!['official','approved'].includes(o.kind))e.push('掲載区分が不明');
    if(!safeText(o.title,100)||!safeText(o.note,300))e.push('タイトルと条件を確認');
    if(!https(o.url))e.push('公開HTTPSリンクが必要');
    if(!date(o.checked)||!date(o.reviewUntil)||o.checked>o.reviewUntil)e.push('確認日・再確認期限が不正');
    if(o.foodOnly!==true)e.push('食事向け情報の確認が必要');
    if(typeof o.paid!=='boolean')e.push('広告の有無が必要');
    if(o.kind==='official'&&o.paid!==false)e.push('公式外部リンクと広告は別区分');
    if(o.kind==='approved'){
      if(o.approvalConfirmed!==true)e.push('店舗の掲載同意が必要');
      if(!date(o.starts)||!date(o.ends)||o.starts>o.ends)e.push('有効期間が不正');
    }
    return e;
  }
  function active(o,knownIds,day=today()) {
    return !errors(o,knownIds).length && date(day) && o.checked<=day && day<=o.reviewUntil &&
      (o.kind==='official'||(o.starts<=day&&day<=o.ends));
  }
  const escape = v => String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  return {date,today,https,errors,active,escape};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=CouponRules;
