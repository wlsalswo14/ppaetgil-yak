import assert from 'node:assert/strict'; import { findIngredients, findProducts, readable } from '../src/match.js'; import { INGREDIENTS, PRODUCTS } from './rules.mjs';
const ids = (t) => findIngredients(t, INGREDIENTS).map((i) => i.id).sort().join();
for (const p of PRODUCTS) { const t = '成分(2錠中) ' + p.parts.map((x) => x[0] + ' ' + x[2]).join('\n'); const want = INGREDIENTS.filter((i) => p.parts.some(([j]) => j.includes(i.ja))).map((i) => i.id).sort().join(); assert.equal(ids(t), want, p.ja); }
assert.equal(ids('アリルイソプ口ビルアセチル尿素'), 'aiau'); assert.equal(ids('ジヒド口コテインリン酸塩'), 'codeine');
assert.equal(ids('イブプロフェン アセトアミノフェン 無水カフェイン プソイドエフェドリン塩酸塩 ブロモバレリル尿素 イソプロピルメチルフェノール ロキソプロフェンナトリウム水和物 デキストロメトルファン臭化水素酸塩 ブロムヘキシン塩酸塩 エテンザミド'), '');
assert.equal(ids('알릴이소프로필아세틸우레아 60mg'), 'aiau');
assert.deepEqual(findProducts('이브퀵 두통약 DX 두 통', PRODUCTS).map((p) => p.id), ['eve-quick-dx']); assert.deepEqual(findProducts('イブA錠EX', PRODUCTS).map((p) => p.id).includes('eve-a-ex'), true);
assert.equal(readable('안녕하세요'), false); assert.equal(readable('成分 イブプロフェン 200mg 無水カフェイン 80mg 添加物 セルロース タルク'), true);
import { ics } from '../src/bag.js';
const cal = ics({ date: '2027-01-01', items: [{ name: '이브, 두 통', state: 'stop' }] }, 'https://x/'); assert.match(cal, /DTSTART:20261231T200000/); assert.match(cal, /이브\\, 두 통: 두고 오기/);
console.log('맞춤 시험 통과');
import { faces, verdict } from '../src/flip.js';
const box = { id: 'x', ja: 'イブA錠', ko: '이브 A정', per: '1회분', answers: 2, use: 'head', slug: 'x', week: '2026년 11월 29일', level: 'stop', parts: [{ ja: 'イブプロフェン', ko: '이부프로펜', mg: '150mg', said: true }, { ja: 'アリルイソプロピルアセチル尿素', ko: '알릴이소프로필아세틸우레아', mg: '60mg', said: false, bad: true }] };
assert.match(faces(box), /AI가 적지 않은 성분 1개/); assert.equal(faces(box).match(/class="part bad"/g).length, 1);
assert.match(verdict(box, './'), /AI 답 2편 어디에도 이 이름은 없었습니다/); box.parts[1].said = true; assert.doesNotMatch(verdict(box, './'), /어디에도/);
console.log('상자 시험 통과');
