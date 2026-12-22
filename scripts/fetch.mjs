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
const { questions } = await get('/categories/products-health/questions', { limit: 200 });
const slugs = questions.filter((q) => (q.status ?? 'active') === 'active').map((q) => q.slug);
const batches = []; for (let i = 0; i < slugs.length; i += 40) batches.push(slugs.slice(i, i + 40));
const results = (await Promise.all(batches.map((b) => get('/questions/results', { slugs: b.join(',') })))).flatMap((d) => d.results);
const answers = results.flatMap((q) => q.responses.filter((r) => r.response_text).map((r) => ({ slug: q.question.slug, model: q.models.find((m) => m.model_id === r.model_id)?.name ?? r.model_id, text: r.response_text })));
const hit = (re, t) => new RegExp(re).test(t);
const quote = (re, t) => { const line = t.split('\n').find((l) => hit(re, l)) ?? ''; const c = line.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*#|]+/g, ' ').replace(/\s*\[\d+\]/g, '').replace(/\s+/g, ' ').trim(); const at = c.search(new RegExp(re)); const s = Math.max(0, at - 20); return (s ? '…' : '') + c.slice(s, s + 110) + (c.length > s + 110 ? '…' : ''); };
const out = {
  week: results.map((r) => r.week_start).sort().at(-1), fetched: new Date().toISOString().slice(0, 10), questionCount: results.length, answerCount: answers.length,
  ingredients: Object.fromEntries(INGREDIENTS.map((i) => [i.id, answers.filter((a) => a.text.includes(i.ja)).length])),
  questions: results.map((q) => ({ slug: q.question.slug, text: q.question.text, category: q.question.categories[0], week: q.week_start, answers: answers.filter((a) => a.slug === q.question.slug).length })),
  products: Object.fromEntries(PRODUCTS.map((p) => {
    const by = answers.filter((a) => hit(p.re, a.text));
    return [p.id, { answers: by.length, questions: [...new Set(by.map((a) => a.slug))], quotes: by.map((a) => ({ model: a.model, slug: a.slug, text: quote(p.re, a.text) })), partsSaid: p.parts.map(([ja]) => by.filter((a) => a.text.includes(ja.replace(/^dl-|^L-/, '').replace(/(リン酸塩|塩酸塩|ナトリウム水和物|マレイン酸塩)$/, ''))).length) }];
  })),
};
const head = answers.filter((a) => a.slug === 'health-otc-best-pain-relief-ja');
const aiau = PRODUCTS.filter((p) => p.parts.some(([j]) => j === INGREDIENTS[0].ja));
out.headline = { total: head.length, named: head.filter((a) => aiau.some((p) => hit(p.re, a.text))).length, said: head.filter((a) => a.text.includes(INGREDIENTS[0].ja)).length };
await mkdir('data', { recursive: true });
const prev = await readFile('data/answers.json', 'utf8').catch(() => '');
await writeFile('data/answers.json', JSON.stringify(out, null, 1));
console.log(out.week, out.questionCount, '질문', out.answerCount, '답', out.headline, out.ingredients, prev ? '갱신' : '새로 저장');
