// 내 짐: 확인한 약을 이 휴대폰에만 저장하고, 귀국 전날 밤 달력 알림을 만든다.
const KEY = 'ppaetgil-bag'; let mem = { items: [], date: '' };
export const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? mem; } catch { return mem; } };
export const save = (b) => { mem = b; try { localStorage.setItem(KEY, JSON.stringify(b)); return true; } catch { return false; } };
export const add = (item) => { const b = load(); b.items = [item, ...b.items.filter((i) => i.name !== item.name)].slice(0, 40); return save(b); };
export const STATES = { stop: '두고 오기', ask: '세관에 묻기', look: '성분표 보기', done: '정리함' };
const esc = (s) => s.replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n');
export function ics(b, url) {
  const d = new Date(b.date + 'T00:00'); d.setDate(d.getDate() - 1); const p = (n) => String(n).padStart(2, '0'); const day = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}`;
  const left = b.items.filter((i) => i.state !== 'done'); const text = left.length ? left.map((i) => `${i.name}: ${STATES[i.state]}`).join('\n') : '짐에 넣은 약의 성분표를 한 번씩 찍어 보세요.';
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ppaetgil-yak//KO', 'BEGIN:VEVENT', `UID:${day}@ppaetgil-yak`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART:${day}T200000`, `DTEND:${day}T203000`, 'SUMMARY:짐 싸기 전에 약 확인', `DESCRIPTION:${esc(text + '\n' + url)}`, `URL:${url}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:짐 싸기 전에 약 확인', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
}
export const share = (b) => '일본 약 확인\n' + b.items.map((i) => `${i.name}: ${STATES[i.state]}`).join('\n');
