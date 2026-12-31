// 사진을 글자 읽기 좋게 고친다. 빛 얼룩을 지우고, 글줄을 수평으로 펴고, 못 찾으면 각도와 밝기를 바꿔 다시 읽는다.
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.round(w), height: Math.round(h) });
const ctx = (c) => c.getContext('2d', { willReadFrequently: true });
export async function clean(file) {
  const b = await createImageBitmap(file, { imageOrientation: 'from-image' }); const k = Math.min(2000 / Math.max(b.width, b.height), 2);
  const c = canvas(b.width * k, b.height * k), x = ctx(c); x.imageSmoothingQuality = 'high'; x.filter = 'grayscale(1) blur(0.6px)'; x.drawImage(b, 0, 0, c.width, c.height); x.filter = 'none';
  // 주변 밝기로 나눠 그림자와 반사를 지운다
  const s = canvas(Math.max(4, c.width / 48), Math.max(4, c.height / 48)); const sx = ctx(s); sx.imageSmoothingQuality = 'high'; sx.drawImage(c, 0, 0, s.width, s.height);
  const g = canvas(c.width, c.height), gx = ctx(g); gx.imageSmoothingQuality = 'high'; gx.drawImage(s, 0, 0, g.width, g.height);
  const im = x.getImageData(0, 0, c.width, c.height), a = im.data, bg = gx.getImageData(0, 0, c.width, c.height).data; const hist = new Uint32Array(512); const d = new Int16Array(a.length / 4);
  for (let i = 0; i < d.length; i++) { d[i] = Math.max(-255, Math.min(255, ((a[i * 4] - bg[i * 4]) * 160) / (bg[i * 4] + 20))); hist[d[i] + 255]++; }
  const cut = (p) => { let n = 0, i = 0; while (i < 511 && (n += hist[i]) < d.length * p) i++; return i - 255; }; const lo = cut(0.02), hi = cut(0.98); const dark = -lo >= hi;
  const make = (inv) => { const span = Math.max(18, inv ? hi : -lo); const o = canvas(c.width, c.height), ox = ctx(o), id = ox.createImageData(o.width, o.height); for (let i = 0; i < d.length; i++) { const v = 255 - Math.max(0, Math.min(255, (((inv ? d[i] : -d[i]) / span) - 0.12) * 290)); id.data[i * 4] = id.data[i * 4 + 1] = id.data[i * 4 + 2] = v; id.data[i * 4 + 3] = 255; } ox.putImageData(id, 0, 0); return o; };
  return { first: make(!dark), second: () => make(dark) };
}
export function turn(c, deg) {
  if (Math.abs(deg) < 0.3) return c; const r = (deg * Math.PI) / 180, w = c.width * Math.abs(Math.cos(r)) + c.height * Math.abs(Math.sin(r)), h = c.width * Math.abs(Math.sin(r)) + c.height * Math.abs(Math.cos(r));
  const o = canvas(w, h), x = ctx(o); x.fillStyle = '#fff'; x.fillRect(0, 0, o.width, o.height); x.imageSmoothingQuality = 'high'; x.translate(o.width / 2, o.height / 2); x.rotate(r); x.drawImage(c, -c.width / 2, -c.height / 2); return o;
}
export function lean(c, k) {
  // 비스듬히 찍혀 기울임체처럼 누운 글자를 세운다
  const o = canvas(c.width + Math.abs(k) * c.height, c.height), x = ctx(o); x.fillStyle = '#fff'; x.fillRect(0, 0, o.width, o.height); x.setTransform(1, 0, k, 1, k < 0 ? -k * c.height : 0, 0); x.drawImage(c, 0, 0); return o;
}
export function skew(c) {
  // 글줄이 수평일 때 가로줄 합이 가장 들쭉날쭉하다
  const k = 520 / Math.max(c.width, c.height), s = canvas(c.width * k, c.height * k), x = ctx(s); x.drawImage(c, 0, 0, s.width, s.height); const a = x.getImageData(0, 0, s.width, s.height).data; const pts = [];
  for (let y = 0; y < s.height; y++) for (let i = 0; i < s.width; i++) { const v = 255 - a[(y * s.width + i) * 4]; if (v > 70) pts.push(i - s.width / 2, y - s.height / 2, v); }
  let best = 0, top = -1; for (let g = -15; g <= 15; g += 0.5) { const r = (g * Math.PI) / 180, si = Math.sin(r), co = Math.cos(r), rows = new Float64Array(1200); for (let i = 0; i < pts.length; i += 3) rows[Math.round(pts[i] * si + pts[i + 1] * co) + 600] += pts[i + 2]; let q = 0; for (let i = 1; i < 1200; i++) q += (rows[i] - rows[i - 1]) ** 2; if (q > top) { top = q; best = g; } } return best;
}
// read(canvas) → { text, lines }. found(글자) → 찾았는지. 찾으면 바로 멈추고, 그때 읽은 그림과 줄 위치를 함께 돌려준다.
export async function passes(file, read, found, step) {
  const { first, second } = await clean(file); const a = skew(first); let all = ''; const plan = [() => turn(first, a), () => lean(turn(first, a), 0.32), () => lean(turn(first, a), -0.32), () => turn(first, a - 3), () => turn(first, a + 3), () => { const s = second(); return turn(s, skew(s)); }];
  for (const [i, p] of plan.entries()) { step(i + 1, plan.length); const c = p(), r = await read(c); all += '\n' + r.text; if (found(r.text)) return { text: all, canvas: c, lines: r.lines }; } return { text: all };
}

// 읽은 성분표에서 걸리는 줄만 잘라 내고, 빨간 줄을 왼쪽부터 긋는다. o.paint(0~1)로 어디까지 그을지 정한다.
export function mark(c, boxes) {
  const h = Math.max(...boxes.map((b) => b.y1 - b.y0)); const y0 = Math.max(0, Math.min(...boxes.map((b) => b.y0)) - h * 3.2), y1 = Math.min(c.height, Math.max(...boxes.map((b) => b.y1)) + h * 3.2);
  const x0 = Math.max(0, Math.min(...boxes.map((b) => b.x0)) - h), x1 = Math.min(c.width, Math.max(Math.max(...boxes.map((b) => b.x1)) + h, x0 + h * 14)); const k = Math.max(1, 900 / (x1 - x0));
  const o = canvas((x1 - x0) * k, (y1 - y0) * k), x = ctx(o); x.imageSmoothingQuality = 'high'; x.scale(k, k); x.translate(-x0, -y0); 
  o.paint = (p) => { x.globalCompositeOperation = 'source-over'; x.drawImage(c, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = '#ff5a45'; x.beginPath(); for (const b of boxes) x.rect(x0, b.y0 - h * 0.12, (x1 - x0) * p, b.y1 - b.y0 + h * 0.24); x.fill(); };
  o.paint(1); return o;
}
