// 약 상자. 앞면에는 일본 AI가 적은 성분, 뒷면에는 제조사 성분표. 뒤집으면 걸리는 줄에 빨간 줄을 긋는다.
// 빌드할 때(첫 HTML)와 화면에서 상자를 바꿀 때 같은 함수를 쓴다. said와 answers는 GenRank.com API 답을 센 값이다.
const list = (a) => a.map((x) => `<span>${x}</span>`).join('');
export function faces(p) {
  const wrote = p.parts.filter((x) => x.said), rest = p.parts.length - wrote.length;
  return `<span class="face front"><span class="who">${p.answers ? 'AI 추천에 나온' : '이번 AI 답에는 없는'} 일본 ${p.use === 'head' ? '두통약' : '감기약'}${p.answers ? ` · 답 ${p.answers}개` : ''}</span><span class="name" lang="ja">${p.ja.replace(/(頭痛薬|プレミアム|ゴールド|ネオ)/, "<wbr>$1")}</span><span class="kname">${p.ko}</span><span class="wrote"><small>AI가 적은 성분</small>${wrote.length ? list(wrote.map((x) => x.ko)) : '<span>없음</span>'}</span><span class="turn">AI가 적지 않은 성분 ${rest}개<b>뒤집어 보기</b></span></span>`
    + `<span class="face back${p.parts.length > 5 ? ' many' : ''}"><span class="cap"><b lang="ja">成分</b><span>${p.per}</span></span>${p.parts.map((x) => `<span class="part${x.bad ? ' bad' : ''}"><b lang="ja">${x.ja}</b><i>${x.mg}</i><small>${x.ko}</small></span>`).join('')}</span>`;
}
export const hint = (p) => `<p class="hint">AI 답 출처: <a href="${link(p)}">GenRank.com ${p.ko}</a>, ${p.week} 주 측정</p>`;
const link = (p) => `https://www.genrank.com/ja-jp/${p.slug ? `e/${encodeURIComponent(p.slug)}` : `q/${p.q}`}`;
export const swap = (use, instead, root) => { const a = (instead ?? []).filter((x) => x.use === use); return a.length ? `<p class="instead">걸리는 네 가지 성분이 없는 ${use === 'head' ? '두통약' : '감기약'}<br>${a.map((x) => `<a href="${root}p/${x.id}/">${x.ko}</a> <small><a href="https://www.genrank.com/ja-jp/e/${encodeURIComponent(x.slug)}">AI 답 ${x.answers}개</a></small>`).join(' ')}<small class="src">${a[0].week} 주 측정</small></p>` : ''; };
export function verdict(p, root, instead) {
  const bad = p.parts.filter((x) => x.bad), stop = p.level === 'stop';
  return `<p class="v">${stop ? '한국에 가져오지 마세요' : '가져오기 전에 세관에 물어보세요'}</p><p>${stop ? `${bad[0].ko}는 한국에서 마약류로 관리하는 성분입니다(향정신성의약품).` : `${bad.map((x) => x.ko).join(', ')}은 한국 반입이 제한될 수 있는 성분입니다.`}${p.answers && p.quiet ? ` 이 약이 나온 AI 답 ${p.answers}개 어디에도 이 이름은 없었습니다.` : ''}</p><div class="row"><button class="main" data-card>약사에게 보여주기</button><button type="button" data-bag="${p.id}">내 짐에 적기</button></div>${swap(p.use, instead, root)}<p class="why"><a href="${root}p/${p.id}/">성분표와 규정, AI 답 원문 보기</a></p>${p.quote ? `<blockquote><span lang="ja">${p.quote.text}</span><cite>이 약을 말한 AI 답 · ${p.quote.model}</cite></blockquote>` : ''}<p class="src">AI 답 출처: <a href="${link(p)}">GenRank.com ${p.ko}</a>, ${p.week} 주 측정</p>`;
}
export function start(products, root, instead) {
  const box = document.getElementById('box'), say = document.getElementById('say'), shelf = document.getElementById('shelf'); if (!box) return;
  let now = products[0];
  const turn = (on) => { box.setAttribute('aria-pressed', on); box.classList.remove('peek'); say.innerHTML = on ? verdict(now, root, instead) : hint(now); faceState(on); };
  const faceState = (on) => { box.querySelector('.front').setAttribute('aria-hidden', on); box.querySelector('.back').setAttribute('aria-hidden', !on); };
  box.addEventListener('click', () => turn(box.getAttribute('aria-pressed') !== 'true'));
  shelf.addEventListener('click', (e) => {
    const b = e.target.closest('[data-pick]'); if (!b) return; now = products.find((p) => p.id === b.dataset.pick);
    shelf.querySelectorAll('[data-pick]').forEach((x) => x.setAttribute('aria-pressed', x === b));
    box.classList.add('swap'); box.setAttribute('aria-pressed', false); box.querySelector('.cube').innerHTML = faces(now); turn(false); void box.offsetWidth; box.classList.remove('swap'); b.scrollIntoView({ block: 'nearest', inline: 'center' });
  });
}
