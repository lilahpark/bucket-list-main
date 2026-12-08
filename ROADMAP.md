# 개발자 웹 이력서 로드맵

HTML, CSS, JavaScript, Tailwind CSS로 만드는 개발자용 웹 이력서 페이지의 개발 계획입니다.

## 기술 스택

| 영역 | 사용 기술 | 비고 |
|------|-----------|------|
| 마크업 | HTML5 | `index.html` 한 페이지 |
| 스타일 | Tailwind CSS (CDN) + `css/styles.css` | 유틸리티 클래스 우선, 인쇄용 CSS만 직접 작성 |
| 로직 | JavaScript (ES6+, 빌드 없음) | `js/main.js`에서 데이터 렌더링 |
| 데이터 | `data/resume.json` | 내용은 이 파일만 수정 |

- 패키지 매니저, 빌드 도구 없이 동작합니다.
- 로컬 실행: `python -m http.server 8000` 후 `http://localhost:8000` 접속 (`fetch`는 `file://`에서 동작하지 않음)

## 디렉터리 구조

```
.
├── index.html          # 이력서 페이지
├── css/
│   └── styles.css      # 인쇄용 스타일 등 Tailwind로 처리하기 어려운 부분
├── js/
│   └── main.js         # resume.json을 읽어 화면에 채움
├── data/
│   └── resume.json     # 이력서 내용
├── ROADMAP.md
└── README.md
```

## 이력서 내용 (샘플)

실제 정보 대신 아래 샘플로 먼저 화면을 만든 뒤, `data/resume.json`을 본인 정보로 바꿉니다.

```json
{
  "name": "홍길동",
  "title": "프론트엔드 개발자",
  "summary": "사용자 중심의 웹 서비스를 만드는 것을 좋아하는 3년차 프론트엔드 개발자입니다.",
  "email": "hong@example.com",
  "github": "https://github.com/example",
  "skills": ["HTML", "CSS", "JavaScript", "React", "Tailwind CSS", "Git"],
  "experience": [
    {
      "company": "예시 주식회사",
      "role": "프론트엔드 개발자",
      "period": "2022.03 - 현재",
      "description": "사내 관리자 페이지를 개발하고 화면 로딩 속도를 30% 개선했습니다."
    }
  ],
  "projects": [
    {
      "name": "할 일 관리 앱",
      "description": "로그인, 할 일 CRUD, 로컬 저장을 지원하는 웹 앱입니다.",
      "tech": ["JavaScript", "Tailwind CSS"],
      "link": "https://github.com/example/todo"
    }
  ],
  "education": [
    { "school": "예시 대학교", "major": "컴퓨터공학", "period": "2016.03 - 2022.02" }
  ]
}
```

## 단계별 체크리스트

### Phase 0 — 골격 만들기 ✅
- [x] `index.html` 작성: `<head>`에 `charset`, `viewport`, `title`, Tailwind CDN 스크립트 추가
- [x] `css/styles.css`, `js/main.js`, `data/resume.json` 생성 후 연결 (`resume.json`은 빈 객체 `{}`)
- [x] 로컬 서버에서 4개 파일 모두 200 응답 확인, `resume.json` 유효한 JSON 확인

### Phase 1 — 기본 내용 표시 ✅
- [x] `resume.json`의 샘플 데이터 작성
- [x] `main.js`에서 `fetch`로 JSON을 읽고 이름, 직함, 소개, 연락처 표시
- [x] 기술 스택, 경력, 프로젝트, 학력 섹션 렌더링 (빈 섹션은 숨김, 로드 실패 시 안내 문구)
- [x] 외부 링크에 `target="_blank" rel="noopener noreferrer"` 적용 (http/https 주소만 허용)

### Phase 2 — 레이아웃과 반응형 ✅ (코드 적용, 브라우저 시각 확인은 미실시)
- [x] Tailwind 클래스로 섹션 간격, 카드 스타일 지정 (흰 배경, 둥근 모서리, 그림자)
- [x] 모바일은 한 열, 데스크톱(`md:` 이상)은 왼쪽 1칸(기술, 학력) + 오른쪽 2칸(경력, 프로젝트)
- [x] 기술 스택은 태그(배지) 형태로 표시

### Phase 3 — 마무리 ✅ (코드 적용, 브라우저 시각 확인은 미실시)
- [x] 다크 모드: Tailwind `dark:` 클래스 사용 (`prefers-color-scheme`을 따름)
- [x] 인쇄 스타일: `css/styles.css`의 `@media print`로 배경 제거, 여백 조정, 링크 주소 출력
- [x] 키보드 포커스 스타일 추가 (`a:focus-visible`). 텍스트 대비는 Tailwind 기본 색(gray-500 이상)으로 설계만 했고, 실제 측정은 미실시
- [x] `README.md`에 실행 방법과 `resume.json` 수정 방법 작성
- [x] SNS 링크 섹션 추가 (`resume.json`의 `sns` 배열을 `js/main.js`가 렌더링, 브라우저 확인은 미실시)

### Phase 5 — 디자인 개편 (모던 다크 테마)
- [x] 다크 모드 토글 버튼: 기본 다크, 선택은 `localStorage`(`resume-theme`)에 저장, 첫 화면 깜빡임 방지 스크립트 추가
- [x] 디자인 시스템: 모든 섹션 `max-w-6xl` 컨테이너와 `py-20 md:py-28` 간격, 섹션 라벨과 제목 형식 통일
- [x] 히어로와 상단 내비: sticky 내비, 이니셜 아바타(`photo` 키가 있으면 사진), 기술 스트립
- [x] About: 좌측 경력 타임라인, 우측 소개와 통계(`stats` 키), 프로젝트 3열 카드, 연락처 알약 버튼
- [x] 스크롤 등장 효과(IntersectionObserver)와 `prefers-reduced-motion` 대응
- [x] 인쇄 스타일 갱신 (내비, 토글, 아바타 숨김, 흑백, 링크 주소 출력)
- [ ] 브라우저 확인: 뷰포트 1280 / 768 / 375 레이아웃, 토글과 새로고침 유지, 콘솔 에러 없음
- [ ] 빈 데이터(`skills: []`, `stats` 없음, `photo` 없음)와 키보드 포커스 확인
- [ ] 인쇄 미리보기 한 페이지 확인

### Phase 4 — 배포
- [ ] GitHub 저장소에 푸시 후 GitHub Pages 활성화 (`main` 브랜치, 루트)
- [ ] 배포 주소로 모바일/데스크톱 화면 확인
- [ ] 개인 연락처 등 공개 범위 최종 점검

## 완료 기준

- `data/resume.json`만 수정해도 화면 내용이 바뀐다.
- 모바일과 데스크톱에서 레이아웃이 깨지지 않는다.
- 인쇄 시 한 페이지 안에 보인다.
- GitHub Pages 주소로 접속할 수 있다.
