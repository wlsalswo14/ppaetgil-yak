# 뺏길 약

일본 약국 선반 앞에서 약 상자의 성분표를 찍으면, 한국에 가져올 때 걸릴 수 있는 성분을 찾아 줍니다.

https://wlsalswo14.github.io/ppaetgil-yak/

## 데이터에서 찾은 것

GenRank.com 일본 지수의 건강 제품 질문 38개, AI 답 216편을 셌습니다. (2026년 11월 29일 주 측정)

- "두통에 좋은 시판 진통제는?"이라는 질문의 답 6편 중 4편이 `アリルイソプロピルアセチル尿素`가 든 약을 말합니다. 이 성분은 한국에서 향정신성의약품입니다.
- 그 성분 이름을 적은 답은 216편 가운데 0편입니다.
- 일본에서는 파는 약이므로 AI가 틀린 것은 아닙니다. 한국으로 가져올 사람에게 필요한 줄이 빠져 있을 뿐입니다.

## 쓰는 법

1. [성분표 찍기]를 누르고 상자 뒷면의 `成分` 칸을 찍습니다. 글자는 휴대폰 안에서 읽습니다(Tesseract.js). 사진을 보내지 않습니다.
2. 걸리는 성분이 있으면 근거와 함께 알려 줍니다.
3. [약사에게 보여주기]를 누르면 그 성분이 없는 약을 찾는 일본어 문장이 크게 나오고, 소리로도 읽습니다.

## 실행

Node 20 이상. 설치할 패키지는 없습니다. 공유 그림을 다시 만들 때만 Python과 Pillow가 필요합니다.

```
export GENRANK_API_KEY=grk_...   # 키는 환경 변수로만 읽습니다
npm run update                   # 받기 → 시험 → 만들기 → 공유 그림
npm run serve                    # http://localhost:4173
```

저장해 둔 `data/answers.json`이 있어 키 없이도 `npm run build`가 됩니다. 일본 지수는 한 달에 한 번 새로 나옵니다. 새 측정이 나오면 `npm run update`로 다시 셉니다.

## 쓴 GenRank.com API

| 경로 | 쓰는 곳 |
|---|---|
| `GET /api/v2/categories/products-health/questions?language=ja` | 셀 질문 목록 |
| `GET /api/v2/questions/results?language=ja&slugs=` | 답 원문에서 약 이름과 성분 이름 세기 |

원문 전체는 저장하지 않습니다. 센 값과 짧은 인용만 둡니다.

## 한계

- 성분 네 가지만 찾습니다. 안 나왔다고 안전한 것은 아닙니다.
- 사진 글자는 틀리게 읽힐 수 있습니다. 못 읽으면 못 읽었다고 말합니다.
- 반입 여부는 세관이 정합니다. 의학이나 법률 상담이 아닙니다.

## 출처

- AI 답: GenRank.com
- 성분: 각 제조사 제품 페이지 (`scripts/rules.mjs`에 약마다 주소)
- 규정: 마약류 관리에 관한 법률 시행령 별표 5, 주니가타 총영사관 안내 (2026.5.18)
- 글자 읽기: Tesseract.js 5.1.1 (Apache-2.0). 글꼴: IBM Plex Sans KR, Zen Kaku Gothic New (OFL)
- AI 도구: Claude Code(기획, 코드, 문구), Gemini(초기 아이디어)
