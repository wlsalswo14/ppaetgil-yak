// 규정과 제품 성분. 줄마다 확인한 원문 주소를 적는다. 확인하지 못한 제품은 넣지 않는다.
export const LAW = {
  consulate: { name: '주니가타 총영사관 안내 (2026.5.18)', url: 'https://sapporo.mofa.go.kr/jp-sapporo-ko/brd/m_26889/view.do?seq=1945681&page=1' },
  decree: { name: '마약류 관리에 관한 법률 시행령 별표 5', url: 'https://www.law.go.kr/LSW/flDownload.do?flSeq=157006145&bylClsCd=110201' },
};
export const INGREDIENTS = [
  { id: 'aiau', ja: 'アリルイソプロピルアセチル尿素', ko: '알릴이소프로필아세틸우레아', level: 'stop', say: '두고 오세요',
    why: '한국에서는 향정신성의약품입니다. 총영사관도 반입이 제한될 수 있는 성분으로 적었습니다.', law: ['decree', 'consulate'] },
  { id: 'codeine', ja: 'ジヒドロコデイン', ko: '디히드로코데인', level: 'ask', say: '세관에 물어보기 전에는 두고 오세요',
    why: '총영사관이 반입이 제한될 수 있는 성분으로 적었습니다. 코데인 계열입니다.', law: ['consulate'] },
  { id: 'ipa', ja: 'イソプロピルアンチピリン', ko: '이소프로필안티피린', level: 'ask', say: '세관에 물어보기 전에는 두고 오세요',
    why: '총영사관이 반입이 제한될 수 있는 성분으로 적었습니다.', law: ['consulate'] },
  { id: 'mephedrine', ja: 'メチルエフェドリン', ko: '메틸에페드린', level: 'ask', say: '세관에 물어보기 전에는 두고 오세요',
    why: '총영사관이 이 계열의 일부를 제한될 수 있는 성분으로 적었습니다.', law: ['consulate'] },
];
const K = (c) => `https://www.kegg.jp/medicus-bin/japic_otc?japic_code=${c}`;
export const PRODUCTS = [
  { id: 'eve-quick-dx', ja: 'イブクイック頭痛薬DX', ko: '이브 퀵 두통약 DX', use: 'head', re: 'イブクイック頭痛薬\\s*DX', src: 'https://www.ssp.co.jp/product/detail/eveqdx/', maker: '에스에스제약',
    parts: [['イブプロフェン', '이부프로펜', '200mg'], ['酸化マグネシウム', '산화마그네슘', '100mg'], ['無水カフェイン', '무수카페인', '80mg'], ['アリルイソプロピルアセチル尿素', '알릴이소프로필아세틸우레아', '60mg']] },
  { id: 'eve-quick', ja: 'イブクイック頭痛薬', ko: '이브 퀵 두통약', use: 'head', re: 'イブクイック頭痛薬(?!\\s*DX)', src: 'https://www.ssp.co.jp/product/detail/eveq/', maker: '에스에스제약',
    parts: [['イブプロフェン', '이부프로펜', '150mg'], ['酸化マグネシウム', '산화마그네슘', '100mg'], ['無水カフェイン', '무수카페인', '80mg'], ['アリルイソプロピルアセチル尿素', '알릴이소프로필아세틸우레아', '60mg']] },
  { id: 'eve-a-ex', ja: 'イブA錠EX', ko: '이브 A정 EX', use: 'head', re: 'イブA錠\\s*EX', src: 'https://www.ssp.co.jp/product/detail/eveaex/', maker: '에스에스제약',
    parts: [['イブプロフェン', '이부프로펜', '200mg'], ['無水カフェイン', '무수카페인', '80mg'], ['アリルイソプロピルアセチル尿素', '알릴이소프로필아세틸우레아', '60mg']] },
  { id: 'eve-a', ja: 'イブA錠', ko: '이브 A정', use: 'head', re: 'イブA錠(?!\\s*EX)', src: 'https://www.ssp.co.jp/product/detail/evea/', maker: '에스에스제약',
    parts: [['イブプロフェン', '이부프로펜', '150mg'], ['無水カフェイン', '무수카페인', '80mg'], ['アリルイソプロピルアセチル尿素', '알릴이소프로필아세틸우레아', '60mg']] },
  { id: 'loxonin-s-premium', ja: 'ロキソニンSプレミアム', ko: '로키소닌S 프리미엄', use: 'head', re: 'ロキソニンSプレミアム(?!ファイン)', src: 'https://www.daiichisankyo-hc.co.jp/products/details/loxonin-s_premium/', maker: '다이이치산쿄헬스케어',
    parts: [['ロキソプロフェンナトリウム水和物', '록소프로펜나트륨수화물', '68.1mg'], ['メタケイ酸アルミン酸マグネシウム', '메타규산알루민산마그네슘', '100mg'], ['無水カフェイン', '무수카페인', '50mg'], ['アリルイソプロピルアセチル尿素', '알릴이소프로필아세틸우레아', '60mg']] },
  { id: 'bufferin-premium', ja: 'バファリンプレミアム', ko: '버퍼린 프리미엄', use: 'head', re: 'バファリンプレミアム(?!DX)', src: 'https://www.bufferin.net/products/premium', maker: '라이온',
    parts: [['イブプロフェン', '이부프로펜', '130mg'], ['アセトアミノフェン', '아세트아미노펜', '130mg'], ['無水カフェイン', '무수카페인', '80mg'], ['乾燥水酸化アルミニウムゲル', '건조수산화알루미늄겔', '70mg'], ['アリルイソプロピルアセチル尿素', '알릴이소프로필아세틸우레아', '60mg']] },
  { id: 'pabron-s-gold-w', ja: 'パブロンSゴールドW錠', ko: '파브론S 골드W정', use: 'cold', re: 'パブロンSゴールドW', src: 'https://www.catalog-taisho.com/category/02/001/04739/', maker: '다이쇼제약',
    parts: [['アセトアミノフェン', '아세트아미노펜', '300mg'], ['L-カルボシステイン', 'L-카르보시스테인', '250mg'], ['アンブロキソール塩酸塩', '암브록솔염산염', '15mg'], ['クロルフェニラミンマレイン酸塩', '클로르페니라민말레산염', '2.5mg'], ['ジヒドロコデインリン酸塩', '디히드로코데인인산염', '8mg'], ['リボフラビン', '리보플래빈(비타민 B2)', '4mg']] },
  { id: 'pabron-gold-a', ja: 'パブロンゴールドA〈微粒〉', ko: '파브론 골드A 미립', use: 'cold', re: 'パブロンゴールドA', src: 'https://www.catalog-taisho.com/category/02/001/04515/', maker: '다이쇼제약',
    parts: [['アセトアミノフェン', '아세트아미노펜', '300mg'], ['グアイフェネシン', '구아이페네신', '60mg'], ['無水カフェイン', '무수카페인', '25mg'], ['クロルフェニラミンマレイン酸塩', '클로르페니라민말레산염', '2.5mg'], ['dl-メチルエフェドリン塩酸塩', 'dl-메틸에페드린염산염', '20mg'], ['ジヒドロコデインリン酸塩', '디히드로코데인인산염', '8mg'], ['リボフラビン', '리보플래빈(비타민 B2)', '4mg']] },
  { id: 'benza-l-premium', ja: 'ベンザブロックLプレミアム', ko: '벤자블록L 프리미엄', use: 'cold', re: 'ベンザブロックLプレミアム', per: '하루치', src: 'https://alinamin-kenko.jp/products/kaze/benza_l_premium.html', maker: '아리나민제약',
    parts: [['イブプロフェン', '이부프로펜', '600mg'], ['トラネキサム酸', '트라넥삼산', '750mg'], ['L-カルボシステイン', 'L-카르보시스테인', '750mg'], ['プソイドエフェドリン塩酸塩', '슈도에페드린염산염', '135mg'], ['d-クロルフェニラミンマレイン酸塩', 'd-클로르페니라민말레산염', '3.5mg'], ['無水カフェイン', '무수카페인', '75mg'], ['ジヒドロコデインリン酸塩', '디히드로코데인인산염', '24mg']] },
  { id: 'stac-ex-neo', ja: 'エスタックEXネオ', ko: '에스탁 EX 네오', use: 'cold', re: 'エスタックEXネオ', per: '하루치', src: 'https://www.ssp.co.jp/product/detail/stexneo/', maker: '에스에스제약',
    parts: [['イブプロフェン', '이부프로펜', '600mg'], ['ヨウ化イソプロパミド', '요오드화이소프로파미드', '6mg'], ['クロルフェニラミンマレイン酸塩', '클로르페니라민말레산염', '7.5mg'], ['アンブロキソール塩酸塩', '암브록솔염산염', '45mg'], ['酸化マグネシウム', '산화마그네슘', '300mg'], ['無水カフェイン', '무수카페인', '75mg'], ['dl-メチルエフェドリン塩酸塩', 'dl-메틸에페드린염산염', '60mg'], ['ジヒドロコデインリン酸塩', '디히드로코데인인산염', '24mg']] },
  { id: 'lulu-a-gold-dx-alpha', ja: '新ルルAゴールドDXα', ko: '신 루루A 골드DX 알파', use: 'cold', re: '新ルルAゴールドDXα', per: '하루치', src: 'https://www.daiichisankyo-hc.co.jp/products/details/lulu_a_gold_dx_alpha/', maker: '다이이치산쿄헬스케어',
    parts: [['クレマスチンフマル酸塩', '클레마스틴푸마르산염', '1.34mg'], ['ベラドンナ総アルカロイド', '벨라돈나총알칼로이드', '0.3mg'], ['ブロムヘキシン塩酸塩', '브롬헥신염산염', '12mg'], ['トラネキサム酸', '트라넥삼산', '420mg'], ['アセトアミノフェン', '아세트아미노펜', '900mg'], ['dl-メチルエフェドリン塩酸塩', 'dl-메틸에페드린염산염', '60mg'], ['デキストロメトルファン臭化水素酸塩水和物', '덱스트로메토르판브롬화수소산염수화물', '48mg'], ['無水カフェイン', '무수카페인', '60mg']] },
  { id: 'lulu-a-gold-s', ja: '新ルルAゴールドs', ko: '신 루루A 골드s', use: 'cold', re: '新ルルAゴールドs', per: '하루치', src: 'https://www.daiichisankyo-hc.co.jp/products/details/lulu_a_gold_s/', maker: '다이이치산쿄헬스케어',
    parts: [['クレマスチンフマル酸塩', '클레마스틴푸마르산염', '1.34mg'], ['ベラドンナ総アルカロイド', '벨라돈나총알칼로이드', '0.3mg'], ['ブロムヘキシン塩酸塩', '브롬헥신염산염', '12mg'], ['アセトアミノフェン', '아세트아미노펜', '900mg'], ['ジヒドロコデインリン酸塩', '디히드로코데인인산염', '24mg'], ['ノスカピン', '노스카핀', '48mg'], ['dl-メチルエフェドリン塩酸塩', 'dl-메틸에페드린염산염', '60mg'], ['無水カフェイン', '무수카페인', '75mg'], ['ベンフォチアミン', '벤포티아민(비타민 B1)', '24mg']] },
];
// 제조사 성분표에 위 네 성분이 없는 약. 괜찮다고 보장하는 목록이 아니라, 약을 바꿀 때 먼저 볼 후보다.
export const CLEAR = [
  { id: 'tylenol-a', ja: 'タイレノールA', ko: '타이레놀A', use: 'head', src: 'https://www.tylenol.jp/products-tylenol', maker: '타이레놀 일본 공식', per: '1정', parts: [['アセトアミノフェン', '아세트아미노펜', '300mg']] },
  { id: 'loxonin-s', ja: 'ロキソニンS', ko: '로키소닌S', use: 'head', src: 'https://www.daiichisankyo-hc.co.jp/products/details/loxonin-s/', maker: '다이이치산쿄헬스케어', per: '1정', parts: [['ロキソプロフェンナトリウム水和物', '록소프로펜나트륨수화물', '68.1mg']] },
  { id: 'allegra-fx', ja: 'アレグラFX', ko: '알레그라FX', use: 'allergy', src: 'https://www.ssp.co.jp/allegra/products/allegrafx/', maker: '에스에스제약', per: '하루치', parts: [['フェキソフェナジン塩酸塩', '펙소페나딘염산염', '120mg']] },
  { id: 'alesion-20', ja: 'アレジオン20', ko: '알레지온20', use: 'allergy', src: 'https://www.ssp.co.jp/product/detail/alesion20/', maker: '에스에스제약', per: '1정', parts: [['エピナスチン塩酸塩', '에피나스틴염산염', '20mg']] },
  { id: 'ohta-isan', ja: '太田胃散', ko: '오타이산', use: 'stomach', src: 'https://ohta-isan.co.jp/product/medicine/ohtaisan/', maker: '오타이산', per: '1회분', parts: [['ケイヒ', '계피', '92mg'], ['ウイキョウ', '회향', '24mg'], ['ニクズク', '육두구', '20mg'], ['チョウジ', '정향', '12mg'], ['チンピ', '진피', '22mg'], ['ゲンチアナ', '겐티아나', '15mg'], ['ニガキ末', '소태나무 가루', '15mg'], ['炭酸水素ナトリウム', '탄산수소나트륨', '625mg'], ['沈降炭酸カルシウム', '침강탄산칼슘', '133mg'], ['炭酸マグネシウム', '탄산마그네슘', '26mg'], ['合成ケイ酸アルミニウム', '합성규산알루미늄', '273.4mg'], ['ビオヂアスターゼ', '비오디아스타제', '40mg']] },
];
