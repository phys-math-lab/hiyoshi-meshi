// 店舗別の実写公開ページ。外部画像の転載・直リンクは行わない。
// aiIndex は料理の特徴を参考に独自生成したイメージの位置。実写ではない。
// 自分で撮影した写真または掲載許可を得た写真のみ、asset/credit の追加で表示できる。
const ramenPhotos = {
  1: { aiIndex: 0, page: 'https://tabelog.com/kanagawa/A1401/A140204/14000095/', source: '食べログ' },
  2: { aiIndex: 1, page: 'https://tabelog.com/kanagawa/A1401/A140204/14007923/dtlphotolst/smp2/', source: '食べログ' },
  3: { aiIndex: 2, page: 'https://map.yahoo.co.jp/v3/place/fAIDKFLZcgk/photo', source: 'Yahoo!マップ' },
  17: { aiIndex: 3, page: 'https://r.gnavi.co.jp/r3jeppae0000/photo/', source: '楽天ぐるなび' },
  18: { aiIndex: 4, page: 'https://map.yahoo.co.jp/v3/place/JuPy-uf0MQA', source: 'Yahoo!マップ' },
  19: { aiIndex: 5, page: 'https://map.yahoo.co.jp/v3/place/iUscGOf0MQA', source: 'Yahoo!マップ' },
  20: { aiIndex: 6, page: 'https://map.yahoo.co.jp/v3/place/-1wi6kuG1LE', source: 'Yahoo!マップ' },
  21: { aiIndex: 7, page: 'https://map.yahoo.co.jp/v3/place/VFLOKRFziec', source: 'Yahoo!マップ' },
  22: { aiIndex: 8, page: 'https://map.yahoo.co.jp/v3/place/206sftBJtaY', source: 'Yahoo!マップ' },
  23: { aiIndex: 9, page: 'https://tabelog.com/kanagawa/A1401/A140204/14090616/dtlphotolst/smp2/', source: '食べログ' },
  57: { aiIndex: 10, page: 'https://tabelog.com/kanagawa/A1401/A140204/14095532/dtlphotolst/1/smp2/', source: '食べログ' },
  68: { aiIndex: 11, page: 'https://map.yahoo.co.jp/v3/place/tm8JHCeX-j6/photo', source: 'Yahoo!マップ' },
  70: { aiIndex: 12, page: 'https://map.yahoo.co.jp/v3/place/Af3wG9WzN5M', source: 'Yahoo!マップ' },
  83: { aiIndex: 13, page: 'https://map.yahoo.co.jp/v3/place/z6tys-mkOIE', source: 'Yahoo!マップ' },
};
