// 성분표 글자에서 걸리는 성분을 찾는다. 사진 글자는 조금씩 틀리게 읽히므로 비슷한 글자를 묶고 몇 글자 차이까지 받아 준다.
const FOLD = { 'ァ':'ア','ィ':'イ','ゥ':'ウ','ェ':'エ','ォ':'オ','ッ':'ツ','ャ':'ヤ','ュ':'ユ','ョ':'ヨ','口':'ロ','二':'ニ','力':'カ','夕':'タ','工':'エ','卜':'ト','ト':'ト','八':'ハ','リ':'リ','り':'リ','へ':'ヘ','一':'ー','―':'ー','-':'ー','‐':'ー','ソ':'ン','ツ':'シ' };
export function fold(s) {
  return [...s.normalize('NFKC').normalize('NFD').replace(/[\u3099\u309a]/g, '').normalize('NFC').replace(/[\s|｜・,，.。、]/g, '')].map((c) => FOLD[c] ?? c).map((c) => FOLD[c] ?? c).join('');
}
function near(needle, hay, max) {
  // 문장 어디서든 시작할 수 있는 편집 거리
  let prev = new Array(hay.length + 1).fill(0);
  for (let i = 1; i <= needle.length; i++) {
    const cur = [i];
    for (let j = 1; j <= hay.length; j++) cur[j] = Math.min(prev[j - 1] + (needle[i - 1] === hay[j - 1] ? 0 : 1), prev[j] + 1, cur[j - 1] + 1);
    prev = cur;
  }
  return Math.min(...prev) <= max;
}
export function findIngredients(text, list) {
  const hay = fold(text);
  return list.filter((i) => near(fold(i.ja), hay, Math.floor(i.ja.length * 0.22)) || text.replace(/\s/g, '').includes(i.ko));
}
// 사진 속 약 이름. 이름이 이어지는 다른 약(プレミアムDX 등)은 re가 걸러 낸다.
export const findProducts = (text, list) => { const t = text.normalize('NFKC').replace(/\s/g, ''); return list.filter((p) => new RegExp(p.re.normalize('NFKC')).test(t)); };
// 적은 이름만으로 판정하는 것은 글자 그대로 같을 때만. '로키소닌S 퀵'은 로키소닌S가 아니다.
const flat = (t) => t.normalize('NFKC').replace(/\s/g, '').toLowerCase();
export const same = (text, list) => list.find((p) => [p.ja, p.ko].some((n) => flat(n) === flat(text)));
// '이브', '로키소닌', 'イブクイック'처럼 일부만 적었을 때 고를 약
export function candidates(text, list) {
  const k = flat(text); if (k.length < 2) return []; const inOrder = (n) => { let i = 0; for (const c of n) if (c === k[i]) i++; return i === k.length; };
  return list.filter((p) => [p.ja, p.ko].map(flat).some((n) => n.includes(k) || k.includes(n) || (k.length > 3 && inOrder(n))));
}
// 성분표를 제대로 읽었는지. 성분이라는 글자나 흔한 성분 이름이 보여야 한다.
const COMMON = ['イブプロフェン', 'アセトアミノフェン', 'カフェイン', 'ロキソプロフェン', '酸化マグネシウム', 'セルロース', 'ステアリン酸', 'マクロゴール', 'タルク', 'ヒプロメロース'];
export function readable(text) {
  const hay = fold(text);
  return hay.length > 25 && COMMON.filter((c) => near(fold(c), hay, Math.floor(c.length * 0.2))).length >= 2;
}
