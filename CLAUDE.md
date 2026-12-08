# CLAUDE.md

이 파일은 이 저장소에서 작업할 때 Claude Code(claude.ai/code)에게 주는 안내입니다.

## 언어 및 커뮤니케이션 규칙

- **기본 응답 언어**: 한국어
- **코드 주석**: 한국어로 작성
- **커밋 메시지**: 한국어로 작성
- **문서화**: 한국어로 작성 (`README.md`, `ROADMAP.md` 등)
- **변수명/함수명**: 영어 (코드 표준 준수)

## 프로젝트 개요

HTML, CSS, JavaScript, Tailwind CSS로 만드는 **개발자용 웹 이력서** 페이지입니다. 개발 단계와 체크리스트는 `ROADMAP.md`를 따릅니다.

## 기술 스택

- HTML5: `index.html` 한 페이지
- Tailwind CSS: CDN(`https://cdn.tailwindcss.com`)으로 로드
- CSS: `css/styles.css` (Tailwind로 처리하기 어려운 스타일만)
- JavaScript: `js/main.js`, ES6+, 빌드 없음
- 데이터: `data/resume.json` (이력서 내용은 이 파일만 수정)

패키지 매니저, 빌드 도구, 린터, 테스트 스위트는 없습니다.

## 명령어

- 실행: `python -m http.server 8000` 후 `http://localhost:8000` 접속
  - `fetch`로 `data/resume.json`을 읽으므로 `index.html`을 `file://`로 직접 열면 데이터가 로드되지 않습니다.
- Tailwind 스타일은 CDN을 사용하므로 인터넷 연결이 필요합니다.
- 검증: 브라우저에서 수동 확인합니다. 자동 실행되는 테스트는 없습니다.

## 디렉터리 구조

```
.
├── index.html          # 이력서 페이지 (정적 진입점)
├── css/styles.css      # 직접 작성한 CSS (포커스, 인쇄용)
├── js/main.js          # resume.json을 읽어 DOM 렌더링
├── data/resume.json    # 이력서 데이터
├── ROADMAP.md          # 단계별 개발 계획
├── README.md           # 실행, 수정, 배포 방법
└── CLAUDE.md
```

## 작업 규칙

- `data/resume.json`의 키 이름을 바꾸면 `js/main.js` 렌더링도 함께 수정해야 합니다.
- 사용자 입력 문자열을 HTML에 넣을 때는 `textContent`를 쓰거나 이스케이프합니다. `innerHTML`에 원문을 그대로 넣지 않습니다.
- 외부 링크에는 `target="_blank" rel="noopener noreferrer"`를 붙입니다. 주소는 `http`/`https`만 허용합니다.
- 다크 모드는 Tailwind `dark:` 클래스로 처리합니다. 인쇄와 포커스 스타일만 `css/styles.css`에 작성합니다.
- 새 기능은 `ROADMAP.md`의 해당 Phase 체크리스트를 갱신합니다.
