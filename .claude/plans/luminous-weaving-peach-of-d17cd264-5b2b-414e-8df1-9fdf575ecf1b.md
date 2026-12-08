# 이력서 페이지 모던 다크 디자인 개편 계획

## Context

현재 페이지는 `max-w-3xl` 한 칼럼에 흰 카드를 쌓은 기본형 레이아웃이고, 다크 모드는 `prefers-color-scheme`만 따릅니다. 사용자가 참고 이미지(짙은 네이비 배경 + 코랄 포인트, 상단 내비, 히어로, 기술 스트립, About/통계, 프로젝트)와 같은 **모던하고 세련된 다크 테마**, 그리고 **섹션 간격·레이아웃 일관성**을 요청했습니다.

확정된 결정 (사용자 답변):
- 다크 모드: **토글 버튼 + 기본 다크** (선택은 `localStorage` 저장)
- 프로필: **이니셜 아바타** (코랄 링 + 그라데이션 원). `resume.json`에 선택 키 `photo`가 있으면 사진으로 교체
- 포인트 색: **코랄/오렌지** (`#E8704F` 계열)

제약(CLAUDE.md): 빌드 없음, Tailwind CDN, `textContent`로 렌더링, 외부 링크 `noopener noreferrer`/http(s)만, 주석·문서·커밋은 한국어, 데이터는 `resume.json`만 수정, 키 변경 시 `main.js` 동반 수정.

## 디자인 시스템 (일관성의 기준)

| 항목 | 값 |
|---|---|
| 컨테이너 | 모든 섹션 `max-w-6xl mx-auto px-6` |
| 섹션 간격 | 모든 섹션 `py-20 md:py-28` (한 상수로 관리) |
| 섹션 제목 | 가운데/좌측 혼용 없이 통일: 작은 코랄 라벨(`text-sm tracking-widest uppercase`) + `text-3xl md:text-4xl font-bold` |
| 카드 | `rounded-2xl border border-white/10 bg-white/[0.03]` (라이트: `border-slate-200 bg-white`), 패딩 `p-6 md:p-8` |
| 요소 간 간격 | 카드 사이 `gap-6`, 카드 내부 `space-y-3` 고정 |
| 색상 (다크) | 배경 `#0F1722` 계열 navy, 보조면 `#151E2B`, 본문 `slate-300`, 제목 `white`, 포인트 `accent #E8704F` |
| 색상 (라이트) | 배경 `slate-50`, 본문 `slate-600`, 제목 `slate-900`, 동일 포인트 |
| 폰트 | Google Fonts `Montserrat`(제목·영문) + `Noto Sans KR`(본문), `tailwind.config`의 `fontFamily`로 지정 |
| 인터랙션 | 카드 hover 시 코랄 테두리 + 살짝 위로(`hover:-translate-y-1`), `transition`, 스크롤 시 fade-in(IntersectionObserver), `prefers-reduced-motion` 존중 |

## 변경 파일

### 1. `index.html`
- `<head>`:
  - Google Fonts 링크 추가
  - Tailwind CDN 뒤 인라인 `tailwind.config = { darkMode: 'class', theme: { extend: { colors: { accent, ink(navy 계열) }, fontFamily } } }`
  - **FOUC 방지 인라인 스크립트**: 저장값 없으면 `dark` 클래스를 기본 적용, 있으면 저장값 적용 (`<html>`에 `classList` 설정)
  - `<meta name="theme-color">`, 설명 meta
- `<body>`: 배경/글자색 클래스를 새 팔레트로 교체. `<header id="site-header">`(내비)와 `<main id="resume">`를 분리해 내비는 sticky + 블러 배경
- 접근성: "본문으로 건너뛰기" 링크

### 2. `js/main.js` (렌더 구조 개편, 기존 헬퍼 `createElement`/`safeUrl`/`createLink`/`appendIfFilled` 재사용)
- 상수 정리: `CARD_CLASS`, `MUTED_CLASS`, `BODY_CLASS`, `LINK_CLASS`를 새 팔레트로 교체하고 `SECTION_CLASS`(py/컨테이너), `SECTION_TITLE` 신설 → 모든 섹션이 같은 헬퍼 `createSection(id, label, title)`로 생성
- `renderNav(data)`: 이름(로고) + 앵커 링크(Home/About/Experience/Projects/Contact — 데이터 있는 섹션만) + **테마 토글 버튼**(`aria-label`, `aria-pressed`, 해/달 SVG). 모바일은 링크 축약(토글과 이름만 + 가로 스크롤 없는 간단 메뉴)
- `renderHero(data)`: 좌측 `Hello.` / `I'm {name}` (코랄 가로선 장식) / `{title}` 큰 제목 / summary / 버튼 2개(`연락하기` → `#contact` 앵커, `GitHub` 아웃라인 → `createLink`). 우측 이니셜 아바타(코랄 링 + 방사 그라데이션 + `< >` 장식). `data.photo`가 `safeUrl` 또는 상대경로 통과 시 `<img>` 사용
- `renderSkills(skills)`: 참고 이미지의 기술 스트립 — 히어로 바로 아래 풀폭 띠, 항목 사이 균등 간격(`flex flex-wrap justify-between`)
- `renderAbout(data)`: 좌측 `경력` 세로 타임라인(코랄 세로선 + 점, 참고 이미지의 서비스 리스트 스타일 재현) / 우측 `About me` 제목 + summary + **통계**(선택 키 `stats: [{value, label}]`, 없으면 `projects.length`, 경력 개수 등에서 자동 계산하지 않고 생략)
- `renderExperience`, `renderEducation`: 타임라인 아이템(기간은 코랄 작은 글자)
- `renderProjects`: 3열 카드 그리드(`md:grid-cols-2 lg:grid-cols-3`), 기술 태그는 코랄 톤 칩, 링크는 `프로젝트 보기 →`
- `renderContact(data)`: 이메일(`mailto:`), GitHub, SNS 링크를 아이콘 없는 알약 버튼으로 통일(기존 `renderSocial` 흡수)
- `renderResume`: 위 섹션을 순서대로 추가, 비어 있으면 섹션·내비 항목 모두 생략
- `initTheme()`: 토글 클릭 시 `<html>`의 `dark` 클래스 토글 + `localStorage` 저장
- `initReveal()`: IntersectionObserver로 `.reveal` → `.is-visible`
- 모든 사용자 문자열은 `textContent` 사용 (SVG 아이콘은 정적 상수 문자열만 `innerHTML`/`insertAdjacentHTML`로 삽입, 데이터 값 혼입 금지)
- 에러 화면 스타일도 새 팔레트로 정리

### 3. `css/styles.css` (Tailwind로 어려운 부분만)
- 포커스: `a, button :focus-visible` 코랄 아웃라인
- `.reveal` / `.is-visible` 전환, `@media (prefers-reduced-motion: reduce)`에서 해제
- 히어로 배경 방사 그라데이션, 아바타 링(`conic`/`radial`) 같은 복합 그라데이션
- 앵커 이동용 `html { scroll-behavior: smooth; scroll-padding-top }` (sticky 내비 높이 보정)
- **인쇄 스타일 갱신**: 내비·히어로 장식·토글 버튼 숨김, 배경/카드 테두리 제거, 흑백, `break-inside: avoid`, 링크 주소 출력 유지

### 4. `data/resume.json`
- 선택 키만 추가: `"photo": ""`(비워두면 이니셜 아바타), `"stats": [{ "value": "3+", "label": "년 경력" }, ...]`. 기존 키는 변경하지 않음

### 5. 문서
- `ROADMAP.md`: **Phase 5 — 디자인 개편** 체크리스트 추가(다크 토글, 디자인 시스템, 히어로/내비, 인쇄 갱신, 브라우저 확인)
- `README.md`: 다크 모드 토글, `photo`/`stats` 키 설명 추가

### 정리 제안 (이번 작업 범위 밖, 확인만)
- 루트의 빈 `tailwind.config.js`와 `test.txt`는 사용되지 않음. CDN 방식이라 `tailwind.config.js`는 효과가 없으므로 설정은 `index.html` 인라인으로 둠. 삭제 여부는 사용자에게 맡김(이번에는 건드리지 않음)

## 구현 순서

1. `index.html` 뼈대 + Tailwind 설정 + 테마 초기화 스크립트
2. `main.js` 헬퍼/상수 → nav/hero/skills → about/experience/education → projects/contact → theme/reveal
3. `styles.css` 보강 + 인쇄 스타일
4. `resume.json` 선택 키, 문서 갱신

## 검증

1. `python -m http.server 8000` 실행 후 `http://localhost:8000`을 Chrome 확장(mcp claude-in-chrome)으로 열어 스크린샷 확인
2. 뷰포트 1280 / 768 / 375에서 레이아웃, 섹션 간격 일관성, 가로 스크롤 없음 확인
3. 토글 클릭 → 라이트/다크 전환, 새로고침 후 유지, 첫 로드 깜빡임 없음 확인
4. 콘솔 에러 없음(`read_console_messages`), `resume.json` 로드 실패 시 에러 문구 확인(파일명을 잠시 바꾸지 않고 `DATA_URL` 오류 경로 시뮬레이션은 선택)
5. 빈 배열/누락 키(`skills: []`, `stats` 없음, `photo` 없음)에서 섹션이 깨지지 않는지 확인
6. 키보드 Tab 이동 시 포커스 링, 외부 링크 `target`/`rel` 속성, `javascript:` 주소 차단 확인
7. 인쇄 미리보기(`emulateMedia print` 또는 브라우저 인쇄)에서 한 페이지에 맞는지 확인
