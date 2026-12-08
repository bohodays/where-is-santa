# 산타 어디쯤

크리스마스이브에 산타의 현재 위치와 우리 동네 도착까지 남은 시간을 보여주는 모바일 웹 서비스.
2026년 12월 24일 공개.

- 주소: https://where-is-santa.vercel.app (main에 머지하면 자동 배포)
- 데모(아무 날에나 이브 밤 보기): https://where-is-santa.vercel.app/?demo=2026-12-25T00:20:00%2B09:00&speed=60

기획, 디자인, 구현, 테스트, 자동화 전 과정을 AI(Claude)와 함께 진행하고,
AI를 어떻게 통제하고 검증했는지를 [`docs/ai-log.md`](docs/ai-log.md)에 기록한다.
AI 작업 규칙은 [`CLAUDE.md`](CLAUDE.md), 기획서는 [`docs/plan.md`](docs/plan.md).

## 할 수 있는 것

- **우리 동네까지 남은 시간:** 전국 시군구 256곳 중 우리 동네를 고르면 산타가 도착할 시각과 남은 시간을 보여준다. 고른 동네는 이 기기(브라우저)에만 저장한다.
- **산타 위치 지도:** 여정 중에는 세계 지도에 산타, 자정선, 들른 도시를 그린다. 출발 전과 끝난 뒤에는 북극 마을 그림을 보여준다.
- **도착 순서:** 세계 도시와 우리 동네가 어떤 순서로 자정을 맞는지 목록으로 본다.
- **친구에게 알려주기:** 동네와 인사말을 담은 링크를 보낸다. 메신저 미리보기에는 그 동네 도착 시각 그림이 뜨고, 받은 사람은 자기 동네 기준 시각을 본다.
- **보기 설정:** 낮/밤 지도, 큰 글씨, 고대비, 움직임 줄이기.
- **데모 모드:** 주소에 `?demo=시각&speed=배속`을 붙이면 그 시각부터 시간이 흐른다.

## 산타 위치는 어떻게 정하나

산타는 "막 12월 25일 자정이 된 곳"에 있다. 자정은 시계가 아니라 해 기준으로 본다.

    도착 시각(UTC) = 12월 25일 00:00 UTC − 보정 경도 ÷ 15시간

- 동쪽 도시부터 차례로 도착하므로 산타는 한 방향으로만 움직인다.
- 같은 시간대 안에서도 도쿄 → 오사카 → 부산 → 서울처럼 몇 분씩 차이가 난다.
- 날짜변경선 근처(키리바시, 사모아 등)는 경도를 ±360° 보정한다.
- 현재 위치는 직전 도시와 다음 도시 사이를 대권 경로로 보간한다. (`src/lib/santa/santa.ts`)
- 기기 시계가 틀릴 수 있어서, 처음 접속할 때 서버 시각과 비교해 보정한다.

## 이브 밤에도 버티게

- 첫 화면은 정적 페이지라 CDN이 내보낸다. 서버가 하는 일은 공유 링크의 미리보기뿐이다.
- 산타 위치는 서버 없이 기기에서 계산한다. 같은 시각이면 모든 기기에서 같은 위치가 나온다.
- 글자(카운트다운)를 먼저 보여주고 지도는 나중에 불러온다. 지도 서비스(OpenFreeMap)가 안 되면 자체 윤곽 지도로, 지도 JS를 못 받으면 글자만 보여준다. (`docs/spike-map-fallback.md`)
- 느린 망·저사양 폰 측정과 개선 기록: [`docs/beta-measure.md`](docs/beta-measure.md)

## 시작하기

Node 22.12 이상.

    npm install
    npm run dev          # http://localhost:3000
    npm test             # 로직 테스트 (Vitest)
    npm run test:e2e     # 화면 테스트 (Playwright, 처음엔 npx playwright install chromium)
    npm run typecheck
    npm run lint
    npm run storybook    # http://localhost:6006 디자인 토큰과 컴포넌트

데모 모드:

    http://localhost:3000/?demo=2026-12-25T00:20:00%2B09:00&speed=60

경로 확인 화면(설치 없이 Node 22만으로):

    npm run preview:route   # preview/index.html 생성 후 브라우저로 열기

## 검증과 자동화

- PR마다 GitHub Actions가 타입 검사, 린트, 단위 테스트, 빌드, Storybook 빌드, E2E를 돌린다. (`.github/workflows/ci.yml`)
- 시간대 경계(날짜변경선, 30·45분 시간대, 넓은 단일 시간대)는 단위 테스트로 고정했다.
- E2E는 시계를 고정해 이브 밤을 재현한다. 동네 고르기, 공유 링크 보내기·받기, 보기 설정, 데모 모드를 확인한다(11개).
- 컴포넌트는 Storybook에서 모드(낮/밤 지도·큰 글씨·고대비)마다 접근성 검사(axe)를 한다.
- AI가 만든 PR은 사람이 직접 실행해 보고 머지한다.

## 진행 상황

- [x] 1주차 (11/5~11/15): 기획서, 경로 계산 로직과 테스트, 저장소·CI 세팅
- [x] 2주차 (11/16~11/22): 디자인 시안 확정, 디자인 토큰, Storybook, 컴포넌트 목록(`docs/components.md`)
- [x] 3~4주차 (11/23~12/6): 경로 데이터, 지도, 카운트다운, 동네 선택, E2E
- [x] 5주차 (12/7~12/13): 공유 카드, 데모 모드, 베타 전 성능 측정과 개선
- [x] MVP 배포 (12월 8일, 기획 일정은 12월 13일)
- [ ] 12월 14일~23일: 지인 베타 테스트
- [ ] 12월 24일: 공개

편지 기능은 일정과 아이 개인정보 문제로 이번 앱에서 뺐다(2026-11-29, 기획서 참고).

## 개인정보

- 로그인과 회원 정보가 없다. 방문 통계 도구도 쓰지 않는다.
- 고른 동네와 보기 설정은 이 기기(브라우저)에만 저장하고 서버로 보내지 않는다.
- 공유 링크의 인사말은 받는 사람에게 보내려고 쓴 글이라 링크 주소에 담긴다. 그래서 서버 기록과 메신저에 남는다. 화면에서 그렇게 안내한다.

## 데이터·글꼴·그림 출처

- 세계 도시 좌표: [GeoNames](https://www.geonames.org/) cities15000 (CC BY 4.0) — 405곳 (`docs/data-route.md`)
- 국내 시군구 좌표: [국가데이터처 SGIS 행정구역 경계](https://www.data.go.kr/data/15129688/fileData.do) 2025년 2분기 기준, 2026년 화성·인천 변경 반영 — 256곳 (`docs/data-sigungu.md`)
- 지도 타일: [OpenFreeMap](https://openfreemap.org) © OpenMapTiles © OpenStreetMap contributors
- 윤곽 지도: [Natural Earth](https://www.naturalearthdata.com/) `ne_110m_land` (퍼블릭 도메인)
- 글꼴: [Jua](https://fonts.google.com/specimen/Jua)(화면·공유 카드), [IBM Plex Sans KR](https://fonts.google.com/specimen/IBM+Plex+Sans+KR)(공유 카드) — 둘 다 SIL Open Font License 1.1. 화면 본문은 폰의 기본 글꼴.
- 그림(산타 표시, 북극 마을, 아이콘, 공유 카드): 그림 생성 AI는 쓰지 않았다. Claude와 함께 SVG 코드로 직접 그렸고 이 저장소에 있다.
- `src/lib/santa/cities.ts`는 테스트·스토리용 샘플 53곳(좌표 대략값). 화면은 `src/lib/santa/stops.ts`(세계 도시 + 시군구)를 쓴다.
