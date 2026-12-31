// GenRank.com API에서 일본 건강 제품 질문의 답을 받아 세고, 센 값과 짧은 인용만 저장한다.
import { writeFile, mkdir, readFile } from 'node:fs/promises';
import { INGREDIENTS, PRODUCTS } from './rules.mjs';
const KEY = process.env.GENRANK_API_KEY;
if (!KEY) { console.error('환경 변수 GENRANK_API_KEY가 없습니다.'); process.exit(1); }
const BASE = 'https://www.genrank.com/api/v2';
async function get(path, q) {
  for (let i = 0; i < 3; i++) {
    const r = await fetch(`${BASE}${path}?${new URLSearchParams({ language: 'ja', ...q })}`, { headers: { Authorization: `Bearer ${KEY}` }, signal: AbortSignal.timeout(40000) });
    if (r.ok) return r.json();
    const body = await r.json().catch(() => ({}));
    if (r.status !== 429 || body.code === 'QUOTA_EXCEEDED') throw new Error(`${path} ${r.status} ${body.code ?? ''}`);
    await new Promise((s) => setTimeout(s, (Number(r.headers.get('retry-after')) || 60) * 1000));
  }
  throw new Error(`${path}: 한도에 계속 걸립니다.`);
}
const saveStatus = (o) => writeFile('data/status.json', JSON.stringify({ checked: new Date().toISOString(), ...o }));
process.on('uncaughtException', async (err) => { console.error(err.message); await saveStatus({ ok: false, error: err.message }); process.exit(1); });
const { questions } = await get('/categories/products-health/questions', { limit: 200 });
const slugs = questions.filter((q) => (q.status ?? 'active') === 'active').map((q) => q.slug);
const batches = []; for (let i = 0; i < slugs.length; i += 40) batches.push(slugs.slice(i, i + 40));
const all = (await Promise.all(batches.map((b) => get('/questions/results', { slugs: b.join(',') })))).flatMap((d) => d.results);
// 새로 생겨 아직 측정하지 않은 질문은 week_start가 비어 있다. 세지 않는다.
const results = all.filter((r) => r.week_start && r.responses.some((x) => x.response_text));
if (!results.length) throw new Error('측정한 답이 하나도 없습니다.');
const answers = results.flatMap((q) => q.responses.filter((r) => r.response_text).map((r) => ({ slug: q.question.slug, model: q.models.find((m) => m.model_id === r.model_id)?.name ?? r.model_id, text: r.response_text, names: (r.entities ?? []).map((x) => x.name) })));
const hit = (re, t) => new RegExp(re).test(t);
// 답 원문에 이름이 있거나, GenRank.com이 그 답에서 그 약을 뽑았으면 말한 것으로 센다
const says = (p, a) => hit(p.re, a.text) || a.names.some((n) => hit(p.re, n));
// 그 약을 말한 줄과, 바로 아래 더 들여 쓴 줄만 그 약에 대한 말로 본다. 답 전체에서 세면 다른 약의 성분까지 세게 된다.
const about = (p, text) => { const L = text.split('\n'), pad = (l) => l.match(/^\s*/)[0].length; return L.flatMap((l, i) => { if (!hit(p.re, l)) return []; let j = i + 1; while (j < L.length && L[j].trim() && pad(L[j]) > pad(l)) j++; return L.slice(i, j); }).join('\n'); };
const quote = (re, t) => { const line = t.split('\n').find((l) => hit(re, l)) ?? ''; const c = line.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*#|]+/g, ' ').replace(/\s*\[\d+\]/g, '').replace(/\s+/g, ' ').trim().replace(/^[-–・•]\s*/, ''); const at = c.search(new RegExp(re)); const s = Math.max(0, at - 20); return (s ? '…' : '') + c.slice(s, s + 110) + (c.length > s + 110 ? '…' : ''); };
const otc = results.filter((r) => r.question.categories.includes('products-health-otc')).map((r) => r.question.slug); const otcAnswers = answers.filter((a) => otc.includes(a.slug));
const out = {
  week: results.map((r) => r.week_start).sort().at(-1), fetched: new Date().toISOString().slice(0, 10), questionCount: results.length, answerCount: answers.length, otcCount: otcAnswers.length,
  ingredients: Object.fromEntries(INGREDIENTS.map((i) => [i.id, otcAnswers.filter((a) => a.text.includes(i.ja)).length])),
  questions: results.map((q) => ({ slug: q.question.slug, text: q.question.text, category: q.question.categories[0], week: q.week_start, answers: answers.filter((a) => a.slug === q.question.slug).length })),
  products: Object.fromEntries(PRODUCTS.map((p) => {
    const by = answers.filter((a) => says(p, a));
    return [p.id, { answers: by.length, quiet: !by.some((a) => INGREDIENTS.some((i) => p.parts.some(([j]) => j.includes(i.ja)) && a.text.includes(i.ja))), questions: [...new Set(by.map((a) => a.slug))], quotes: by.map((a) => ({ model: a.model, slug: a.slug, text: hit(p.re, a.text) ? quote(p.re, a.text) : `「${p.ja}」` })), partsSaid: p.parts.map(([ja]) => by.filter((a) => about(p, a.text).includes(ja.replace(/^dl-|^d-|^L-|^無水/, '').replace(/(リン酸塩|塩酸塩|ナトリウム水和物|マレイン酸塩)$/, ''))).length) }];
  })),
};
// 시판약 질문의 답에 나온 약 이름. 회사, 가게, 제품군 이름은 뺀다. 성분을 확인한 약과 안 한 약을 화면에서 나눈다.
const med = new Map();
for (const q of results.filter((r) => r.question.categories.includes('products-health-otc'))) for (const r of q.responses) for (const x of (r.entities ?? []).filter((x) => !/製薬$|ヘルスケア$|ショッピング|シリーズ$|^(ロート|タカミツ)$/.test(x.name))) { const m = med.get(x.id) ?? { name: x.name, slug: x.slug, answers: 0, questions: [] }; m.answers++; if (!m.questions.includes(q.question.slug)) m.questions.push(q.question.slug); med.set(x.id, m); }
out.named = [...med.values()].sort((a, b) => b.answers - a.answers).map((m) => ({ ...m, product: PRODUCTS.find((p) => hit(p.re, m.name))?.id ?? null }));
const head = answers.filter((a) => a.slug === 'health-otc-best-pain-relief-ja');
const aiau = PRODUCTS.filter((p) => p.parts.some(([j]) => j === INGREDIENTS[0].ja));
out.headline = { total: head.length, named: head.filter((a) => aiau.some((p) => says(p, a))).length, said: head.filter((a) => a.text.includes(INGREDIENTS[0].ja)).length };
await mkdir('data', { recursive: true });
const prev = await readFile('data/answers.json', 'utf8').catch(() => '');
await writeFile('data/answers.json', JSON.stringify(out, null, 1)); await saveStatus({ ok: true, week: out.week });
console.log(out.week, out.questionCount, '질문', out.answerCount, '답', out.headline, out.ingredients, prev ? '갱신' : '새로 저장');
