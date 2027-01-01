// 店舗別の写真公開ページ。外部画像の転載・直リンクは行わない。
// 自分で撮影した写真または掲載許可を得た写真のみ、asset/credit の追加で表示できる。
const ramenPhotos = {
  1: { page: 'https://tabelog.com/kanagawa/A1401/A140204/14000095/', source: '食べログ' },
  2: { page: 'https://tabelog.com/kanagawa/A1401/A140204/14007923/dtlphotolst/smp2/', source: '食べログ' },
  3: { page: 'https://map.yahoo.co.jp/v3/place/fAIDKFLZcgk/photo', source: 'Yahoo!マップ' },
  17: { page: 'https://r.gnavi.co.jp/r3jeppae0000/photo/', source: '楽天ぐるなび' },
  18: { page: 'https://map.yahoo.co.jp/v3/place/JuPy-uf0MQA', source: 'Yahoo!マップ' },
  19: { page: 'https://map.yahoo.co.jp/v3/place/iUscGOf0MQA', source: 'Yahoo!マップ' },
  20: { page: 'https://map.yahoo.co.jp/v3/place/-1wi6kuG1LE', source: 'Yahoo!マップ' },
  21: { page: 'https://map.yahoo.co.jp/v3/place/VFLOKRFziec', source: 'Yahoo!マップ' },
  22: { page: 'https://map.yahoo.co.jp/v3/place/206sftBJtaY', source: 'Yahoo!マップ' },
  23: { page: 'https://tabelog.com/kanagawa/A1401/A140204/14090616/dtlphotolst/smp2/', source: '食べログ' },
  57: { page: 'https://tabelog.com/kanagawa/A1401/A140204/14095532/dtlphotolst/1/smp2/', source: '食べログ' },
  68: { page: 'https://map.yahoo.co.jp/v3/place/tm8JHCeX-j6/photo', source: 'Yahoo!マップ' },
  70: { page: 'https://map.yahoo.co.jp/v3/place/Af3wG9WzN5M', source: 'Yahoo!マップ' },
  83: { page: 'https://map.yahoo.co.jp/v3/place/z6tys-mkOIE', source: 'Yahoo!マップ' },
};
