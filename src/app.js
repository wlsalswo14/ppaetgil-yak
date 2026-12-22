import { findIngredients, findProducts, readable } from './match.js';
const { ingredients, products, root } = JSON.parse(document.getElementById('d').textContent);
const out = document.getElementById('out'); const $ = (s) => document.querySelector(s);
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
function show(cls, html) { out.className = cls; out.innerHTML = html; out.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); }
const next = '<div class="row"><button data-card>약사에게 보여주기</button><a class="btn" href="tel:125">관세청 125에 전화 (한국에서)</a></div>';
function judge(text, photo) {
  const ps = findProducts(text, products); const ids = new Set(findIngredients(text, ingredients).map((i) => i.id)); ps.forEach((p) => p.hits.forEach((h) => ids.add(h)));
  const found = ingredients.filter((i) => ids.has(i.id));
  if (found.length) {
    const stop = found.some((i) => i.level === 'stop');
    show(stop ? 'stop' : 'ask', `<h2>${stop ? '두고 오세요' : '세관에 먼저 물어보세요'}</h2><ul>${found.map((i) => `<li><b lang="ja">${i.ja}</b><br>${i.ko}<br>${i.why} <a href="${root}i/${i.id}/">근거 보기</a></li>`).join('')}</ul>${ps.map((p) => `<p><a href="${root}p/${p.id}/">${p.ko} 성분표와 AI 답 보기</a></p>`).join('')}<h3>지금 할 일</h3><p>이 성분이 없는 약으로 바꿔 달라고 하세요. 이미 샀다면 짐에 넣기 전에 관세청에 물어보세요.</p>${next}`);
  } else if (photo && !readable(text)) show('', '<h2>글자를 못 읽었습니다</h2><p>상자 뒷면에서 <b lang="ja">成分</b>이라고 적힌 칸만 화면에 꽉 차게 다시 찍어 주세요. 빛이 비치면 상자를 조금 기울이세요.</p>');
  else if (!photo && !readable(text)) show('', '<h2>모르는 약입니다</h2><p>이름만으로는 알 수 없습니다. 상자 뒷면의 <b lang="ja">成分</b> 칸을 찍어 주세요.</p>');
  else show('', `<h2>네 가지 성분은 안 보입니다</h2><p>안전하다는 뜻은 아닙니다. 이 화면은 총영사관이 이름을 적은 성분 네 가지만 찾습니다. 사진에서 글자가 빠졌을 수도 있으니 아래 글자를 상자에서 한 번 더 찾아보세요.</p><ul>${ingredients.map((i) => `<li lang="ja">${i.ja}</li>`).join('')}</ul>${next}`);
}
let lib; const load = () => lib ??= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js'; s.onload = ok; s.onerror = () => { lib = null; no(new Error('net')); }; document.head.append(s); });
async function shrink(file) {
  const b = await createImageBitmap(file, { imageOrientation: 'from-image' }); const k = Math.min(2400 / Math.max(b.width, b.height), 2); const c = document.createElement('canvas'); c.width = b.width * k; c.height = b.height * k;
  const x = c.getContext('2d'); x.filter = 'grayscale(1) contrast(1.35)'; x.drawImage(b, 0, 0, c.width, c.height); return c;
}
$('#cam')?.addEventListener('change', async (e) => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return; let w;
  show('', '<h2>글자를 읽고 있습니다</h2><p>처음 한 번은 일본어 글자 자료를 받느라 오래 걸립니다. 사진은 휴대폰 밖으로 나가지 않습니다.</p><progress max="1"></progress>');
  try { const img = await shrink(f); await load(); w = await Tesseract.createWorker('jpn', 1, { logger: (m) => { const p = out.querySelector('progress'); if (p && m.status === 'recognizing text') p.value = m.progress; } }); await w.setParameters({ tessedit_pageseg_mode: '6', preserve_interword_spaces: '0' }); const { data } = await w.recognize(img); judge(data.text, true); }
  catch (err) { show('', `<h2>${err.message === 'net' ? '글자 자료를 못 받았습니다' : '사진을 읽지 못했습니다'}</h2><p>인터넷을 확인하고 다시 찍거나, 아래 칸에 약 이름을 적어 주세요.</p>`); }
  finally { w?.terminate(); }
});
$('#ask')?.addEventListener('submit', (e) => { e.preventDefault(); const t = $('#txt').value.trim(); t ? judge(t, false) : $('#txt').focus(); });
const dlg = $('#card'); document.addEventListener('click', (e) => {
  if (e.target.closest('[data-card]')) dlg.showModal(); if (e.target.closest('[data-close]')) dlg.close();
  if (e.target.closest('[data-say]')) { const u = new SpeechSynthesisUtterance(dlg.querySelector('[lang=ja]').textContent); u.lang = 'ja-JP'; u.rate = .9; speechSynthesis.cancel(); speechSynthesis.speak(u); }
});
