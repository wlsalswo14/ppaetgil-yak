import { findIngredients, findProducts, candidates, same, readable, fold } from './match.js';
import { passes, mark } from './scan.js';
import * as bag from './bag.js';
import { start, swap } from './flip.js';
const { ingredients, products, clear, shelf, instead, root } = JSON.parse(document.getElementById('d').textContent); start(shelf, root, instead);
const out = document.getElementById('out'); const $ = (s) => document.querySelector(s); const URL0 = new URL(root, location.href).href;
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const day = (w) => { const [y, m, d] = w.split('-'); return `${y}년 ${+m}월 ${+d}일`; };

// GenRank.com 답을 센 값. 늦거나, 오류거나, 비어 있으면 화면에 말한다.
const live = $('#live'); let answers = null;
const ready = (async () => {
  const slow = setTimeout(() => { live.textContent = 'AI 답을 센 값을 받는 중입니다. 늦어지고 있지만 성분표 찍기는 지금 됩니다.'; }, 2500);
  try {
    const [a, s] = await Promise.all(['answers.json', 'status.json'].map((f) => fetch(`${root}data/${f}`, { signal: AbortSignal.timeout(12000), cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })));
    if (!a.named?.length) { live.textContent = '이번 측정에는 약 이름을 말한 AI 답이 없습니다. 성분표 찍기는 그대로 됩니다.'; return; }
    answers = a; const at = new Date(s.checked); const on = `${at.getMonth() + 1}월 ${at.getDate()}일`;
    live.textContent = s.ok ? `AI 답은 ${day(a.week)} 주 측정입니다. 새 측정이 있는지 ${on}에 확인했습니다.` : `${on}에 GenRank.com API가 응답하지 않아 ${day(a.week)} 주에 저장한 값을 보여줍니다.`;
  } catch { live.textContent = 'AI 답을 센 값을 받지 못했습니다. 성분 판정은 되지만, AI가 몇 번 말했는지는 안 나옵니다. 인터넷을 확인하고 다시 열어 주세요.'; }
  finally { clearTimeout(slow); }
})();
const GR = 'https://www.genrank.com/ja-jp';
const said = (n) => `<p>일본 AI 답 ${n.answers}개가 이 약을 말했습니다. <a href="${GR}/e/${encodeURIComponent(n.slug)}">GenRank.com에서 보기</a><span class="src"> ${day(answers.week)} 주 측정</span></p>`;
const namedFor = (id) => answers?.named.filter((n) => n.product === id).sort((a, b) => b.answers - a.answers)[0];
const lookup = (t) => { const k = fold(t).toLowerCase(); return k.length < 2 ? [] : (answers?.named ?? []).filter((n) => { if (n.product || clear.some((c) => c.ja === n.name)) return false; const m = fold(n.name).toLowerCase(); return m === k || (k.length > 3 && (m.includes(k) || k.includes(m))); }).slice(0, 4); };

// 빨간 줄을 긋는다. 움직임을 줄인 기기에서는 처음부터 그어 둔다. 화면이 멈춰도 줄은 반드시 남는다.
function sweep(pic) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; let t0, done = false; pic.paint(0);
  const step = (t) => { if (done) return; t0 ??= t; const p = Math.min(1, Math.max(0, (t - t0 - 450) / 650)); pic.paint(1 - (1 - p) ** 3); if (p < 1) requestAnimationFrame(step); else done = true; };
  requestAnimationFrame(step); setTimeout(() => { if (!done) { done = true; pic.paint(1); } }, 1800);
}
function show(cls, html, pic) { out.className = cls; out.innerHTML = html; if (pic) { pic.setAttribute('role', 'img'); pic.setAttribute('aria-label', '찍은 성분표에서 걸리는 줄을 빨갛게 표시한 사진'); out.querySelector('h2').after(pic); sweep(pic); } out.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); }
const next = '<div class="row"><button class="main" data-card>약사에게 보여주기</button><a class="btn" href="tel:125">관세청 125에 전화 (한국에서)</a></div>';
const keep = (name, state) => `<form class="keep" data-state="${state}"><label>내 짐에 적기 <input name="n" value="${esc(name)}" maxlength="40" required placeholder="약 이름"></label><button>저장</button></form>`;
async function judge(text, shot) {
  await Promise.race([ready, new Promise((r) => setTimeout(r, 1500))]);
  let ps = shot ? findProducts(text, products) : [same(text, products)].filter(Boolean); const read = findIngredients(text, ingredients);
  if (!shot && !ps.length && !read.length) { // 이름만 적었을 때: 같은 이름 → AI가 말했지만 모르는 약 → 비슷한 이름 고르기
    const ok = same(text, clear), known = lookup(text), near = candidates(text, [...products, ...clear]);
    if (ok) { const n = answers?.named.find((x) => x.name === ok.ja); return show('', `<h2>${ok.ko}, 걸리는 네 가지 성분이 없습니다</h2><p>제조사 성분표의 유효 성분에 없습니다. 반입을 보장하는 말은 아닙니다. 이름이 비슷한 다른 약인지 상자 이름을 끝까지 보세요.</p>${n ? said(n) : ''}<p><a href="${root}p/${ok.id}/">${ok.ko} 성분표 보기</a></p>`); }
    if (near.length && !same(text, known.map((n) => ({ ja: n.name, ko: n.name })))) return show('', `<h2>어느 약인가요?</h2><p>이름이 조금만 달라도 성분이 다릅니다. 상자 이름과 똑같은 것만 고르세요.</p><div class="pick">${near.map((p) => `<button type="button" data-name="${p.ko}"><span>${p.ko}</span><span lang="ja">${p.ja}</span></button>`).join('')}</div><p>똑같은 이름이 없으면 상자 뒷면의 <b lang="ja">成分</b> 칸을 찍어 주세요.</p>`);
  }
  const ids = new Set(read.map((i) => i.id)); ps.forEach((p) => p.hits.forEach((h) => ids.add(h)));
  const found = ingredients.filter((i) => ids.has(i.id));
  if (found.length) {
    const stop = found.some((i) => i.level === 'stop'); let pic;
    if (shot?.canvas) { const boxes = shot.lines.filter((l) => findIngredients(l.text, ingredients).length).map((l) => l.bbox); if (boxes.length) pic = mark(shot.canvas, boxes); }
    const ai = ps.map((p) => namedFor(p.id)).filter(Boolean); const total = answers?.otcCount;
    show(stop ? 'stop' : 'ask', `<h2>${stop ? '한국에 가져오지 마세요' : '가져오기 전에 세관에 물어보세요'}</h2><ul>${found.map((i) => `<li><b lang="ja">${i.ja}</b><br>${i.ko}<br>${i.why} <a href="${root}i/${i.id}/">근거 보기</a></li>`).join('')}</ul>${ai.map(said).join('')}${total ? `<p>일본 시판약을 물은 AI 답 ${total}개 중 이 성분 이름을 적은 답은 ${Math.max(...found.map((i) => answers.ingredients[i.id]))}개입니다. <a href="${GR}/c/products-health-otc">GenRank.com 시판약</a><span class="src"> ${day(answers.week)} 주 측정</span></p>` : ''}${ps.map((p) => `<p><a href="${root}p/${p.id}/">${p.ko} 성분표와 AI 답 보기</a></p>`).join('')}<h3>지금 할 일</h3><p>이 성분이 없는 약으로 바꿔 달라고 하세요. 이미 샀다면 짐에 넣기 전에 관세청에 물어보세요.</p>${next}${swap(shelf.find((x) => x.id === ps[0]?.id)?.use ?? (stop ? 'head' : ''), instead, root)}${keep(ps[0]?.ko ?? '', stop ? 'stop' : 'ask')}`, pic);
  } else if (shot && !readable(text)) show('', '<h2>글자를 못 읽었습니다</h2><p>상자 뒷면에서 <b lang="ja">成分</b>이라고 적힌 칸만 화면에 꽉 차게 다시 찍어 주세요. 빛이 비치면 상자를 조금 기울이세요.</p>');
  else if (!shot) { const n = lookup(text); show('', n.length ? `<h2>AI는 말하지만, 성분은 아직 모릅니다</h2>${n.map((x) => `<h3 lang="ja">${esc(x.name)}</h3>${said(x)}`).join('')}<p>제조사 성분표를 확인하지 않은 약입니다. 상자 뒷면의 <b lang="ja">成分</b> 칸을 찍어 주세요.</p>${keep(n[0].name, 'look')}` : `<h2>모르는 약입니다</h2><p>이름만으로는 알 수 없습니다. 상자 뒷면의 <b lang="ja">成分</b> 칸을 찍어 주세요.</p>${keep(text.split('\n')[0].slice(0, 40), 'look')}`); }
  else show('', `<h2>못 찾았습니다. 상자를 직접 한 번 더 보세요</h2><p>안전하다는 뜻이 아닙니다. 사진에서 글자를 놓쳤을 수 있습니다. 아래 네 가지 글자가 상자에 있는지 눈으로 찾아보세요.</p><ul>${ingredients.map((i) => `<li lang="ja">${i.ja}</li>`).join('')}</ul>${next}${keep('', 'look')}`);
}

let lib; const load = () => lib ??= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js'; s.onload = ok; s.onerror = () => { lib = null; no(new Error('net')); }; document.head.append(s); });
$('#cam').addEventListener('change', async (e) => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return; let w;
  show('', '<h2>글자를 읽고 있습니다</h2><p>처음 한 번은 일본어 글자 자료를 받느라 오래 걸립니다. 사진은 휴대폰 밖으로 나가지 않습니다.</p><progress max="1"></progress><p data-n></p>');
  try {
    await load(); w = await Tesseract.createWorker('jpn', 1, { logger: (m) => { const p = out.querySelector('progress'); if (p && m.status === 'recognizing text') p.value = m.progress; } }); await w.setParameters({ tessedit_pageseg_mode: '6' });
    const read = async (c) => { const { data } = await w.recognize(c); return { text: data.text, lines: data.lines ?? [] }; };
    const r = await passes(f, read, (t) => findIngredients(t, ingredients).length > 0, (n, of) => { const p = out.querySelector('[data-n]'); if (p) p.textContent = n > 1 ? `각도와 밝기를 바꿔 다시 읽는 중 (${n}/${of})` : ''; });
    await judge(r.text, r);
  } catch (err) { show('', `<h2>${err.message === 'net' ? '글자 자료를 못 받았습니다' : '사진을 읽지 못했습니다'}</h2><p>인터넷을 확인하고 다시 찍거나, 아래 칸에 약 이름을 적어 주세요.</p>`); }
  finally { w?.terminate(); }
});
out.addEventListener('click', (e) => { const b = e.target.closest('[data-name]'); if (b) judge(b.dataset.name); });
$('#ask').addEventListener('submit', (e) => { e.preventDefault(); const t = $('#txt').value.trim(); t ? judge(t) : $('#txt').focus(); });

// 내 짐
const box = $('#bag');
function draw() {
  const b = bag.load(); const left = b.items.filter((i) => i.state !== 'done').length; const days = b.date ? Math.round((new Date(b.date + 'T00:00') - new Date(new Date().toDateString())) / 864e5) : null;
  const when = days === null ? '' : days > 1 ? `귀국까지 ${days}일. ` : days === 1 ? '내일 귀국합니다. ' : days === 0 ? '오늘 귀국합니다. ' : '';
  $('#bag-h').textContent = b.items.length ? `내 짐: 정리할 약 ${left}개` : '내 짐'; $('#bag-p').textContent = b.items.length ? `${when}${left ? '짐을 싸기 전에 아래 약을 정리하세요.' : '모두 정리했습니다.'}` : '확인한 약을 적어 두면 귀국 전날 다시 볼 수 있습니다. 이 휴대폰에만 저장합니다.';
  $('#bag-list').innerHTML = b.items.map((i, n) => `<li class="${i.state}"><label><input type="checkbox" data-done="${n}"${i.state === 'done' ? ' checked' : ''}><span>${esc(i.name)}</span></label><b>${bag.STATES[i.state]}</b><button data-del="${n}" aria-label="${esc(i.name)} 지우기">지우기</button></li>`).join('');
  $('#back').value = b.date; $('#cal').disabled = !b.date; $('#send').hidden = !b.items.length;
}
document.addEventListener('click', (e) => { const k = e.target.closest('[data-bag]'); if (!k) return; const p = shelf.find((x) => x.id === k.dataset.bag); bag.add({ name: p.ko, state: p.level }); draw(); k.outerHTML = '<a class="btn" href="#bag">적었습니다. 내 짐 보기</a>'; });
document.addEventListener('submit', (e) => { const f = e.target.closest('.keep'); if (!f) return; e.preventDefault(); const ok = bag.add({ name: f.n.value.trim(), state: f.dataset.state }); draw(); f.outerHTML = `<p class="kept">${ok ? '내 짐에 적었습니다.' : '이 브라우저는 저장을 막고 있어 창을 닫으면 사라집니다.'} <a href="#bag">내 짐 보기</a></p>`; });
box.addEventListener('change', (e) => { const b = bag.load(); if (e.target.dataset.done) { const i = b.items[e.target.dataset.done]; if (i.state === 'done') i.state = i.was ?? 'look'; else { i.was = i.state; i.state = 'done'; } } if (e.target.id === 'back') b.date = e.target.value; bag.save(b); draw(); });
box.addEventListener('click', async (e) => {
  const b = bag.load(); if (e.target.dataset.del) { b.items.splice(e.target.dataset.del, 1); bag.save(b); draw(); }
  if (e.target.id === 'cal') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([bag.ics(b, URL0)], { type: 'text/calendar' })); a.download = '짐싸기전-약확인.ics'; a.click(); }
  if (e.target.id === 'send') { const text = bag.share(b); try { if (navigator.share) await navigator.share({ text, url: URL0 }); else { await navigator.clipboard.writeText(`${text}\n${URL0}`); e.target.textContent = '복사했습니다'; } } catch { /* 사용자가 닫음 */ } }
});
draw();

const dlg = $('#card'); document.addEventListener('click', (e) => {
  if (e.target.closest('[data-card]')) dlg.showModal(); if (e.target.closest('[data-close]')) dlg.close();
  if (e.target.closest('[data-say]')) { const u = new SpeechSynthesisUtterance([...dlg.querySelectorAll('[lang=ja]')].map((x) => x.textContent).join('、')); u.lang = 'ja-JP'; u.rate = .9; speechSynthesis.cancel(); speechSynthesis.speak(u); }
});
