// 만든 쪽을 모두 열어 본다. 제목, 설명, 공유 그림이 쪽마다 있고 서로 다른지, 출처와 측정 주가 있는지 확인한다.
import assert from 'node:assert/strict'; import { readFile, readdir, stat } from 'node:fs/promises';
const files = (await readdir('docs', { recursive: true })).map((f) => f.replace(/\\/g, '/')).filter((f) => f.endsWith('index.html'));
const seen = { title: new Map(), desc: new Map(), og: new Map() }; const get = (h, re, f, what) => { const m = h.match(re)?.[1]; assert.ok(m, `${f}: ${what} 없음`); return m; };
for (const f of files) {
  const h = await readFile('docs/' + f, 'utf8');
  const v = { title: get(h, /<title>(.*?)<\/title>/, f, '제목'), desc: get(h, /name="description" content="(.*?)"/, f, '설명'), og: get(h, /property="og:image" content=".*?\/og\/(.*?)"/, f, '공유 그림') };
  for (const k in v) { assert.ok(!seen[k].has(v[k]), `${f}: ${k}이 ${seen[k].get(v[k])}와 같음`); seen[k].set(v[k], f); }
  assert.ok((await stat('docs/og/' + v.og)).size > 5000, `${f}: 공유 그림 파일이 비었음`);
  assert.match(h, /출처: <a href="https:\/\/www\.genrank\.com/, `${f}: 출처 없음`); assert.match(h, /\d{4}년 \d+월 \d+일 주 측정/, `${f}: 측정 주 없음`);
  assert.doesNotMatch(h, /grk_|noindex|NaN|undefined|null년/, `${f}: 있으면 안 되는 글자`);
}
console.log(files.length, '쪽 확인: 제목, 설명, 공유 그림이 모두 있고 서로 다릅니다');
