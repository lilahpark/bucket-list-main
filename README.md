# 개발자 웹 이력서

HTML, CSS, JavaScript, Tailwind CSS로 만든 개발자용 웹 이력서 페이지입니다. 빌드 도구 없이 정적 파일만으로 동작합니다.

개발 단계와 체크리스트는 [ROADMAP.md](ROADMAP.md)를 참고하세요.

## 실행 방법

`fetch`로 `data/resume.json`을 읽기 때문에 `index.html`을 파일로 직접 열면 데이터가 나오지 않습니다. 로컬 서버로 실행하세요.

```bash
cd bucket-list-main
python -m http.server 8000
```

브라우저에서 `http://localhost:8000`에 접속합니다.

스타일은 Tailwind CDN을 사용하므로 인터넷 연결이 필요합니다.

## 내 정보로 바꾸기

이력서 내용은 `data/resume.json`만 수정하면 됩니다.

| 키 | 설명 |
|----|------|
| `name`, `title`, `summary` | 이름, 직함, 한 줄 소개 |
| `email`, `github` | 연락처 (`github`은 `https://` 주소) |
| `sns` | SNS 링크 배열. 각 항목은 `label`, `url`(`https://` 주소) |
| `skills` | 기술 스택 문자열 배열 |
| `experience` | `company`, `role`, `period`, `description` |
| `projects` | `name`, `description`, `tech`(배열), `link`(선택) |
| `education` | `school`, `major`, `period` |
| `photo` (선택) | 프로필 사진 주소(`images/me.jpg` 같은 상대 경로 또는 `https://` 주소). 비워 두면 이름 이니셜 아바타가 나옵니다. |
| `stats` (선택) | 소개 옆에 보여 줄 통계 배열. 각 항목은 `value`, `label` (예: `{ "value": "3+", "label": "년 경력" }`) |

- 값이 비어 있는 배열 섹션은 화면에 나타나지 않습니다.
- `stats`를 생략하면 통계 칸도 나타나지 않습니다. 개수는 자동으로 계산하지 않습니다.
- 키 이름을 바꾸면 `js/main.js`의 렌더링 코드도 함께 수정해야 합니다.
- 주소(`github`, `link`)는 `http://` 또는 `https://`로 시작해야 링크가 됩니다.

## 기능

- 기본은 다크 모드입니다. 상단의 해/달 버튼으로 라이트 모드와 전환할 수 있으며, 선택은 브라우저(`localStorage`)에 저장됩니다.
- 상단 내비는 스크롤해도 따라오며, 모바일에서는 `메뉴` 버튼으로 섹션 링크를 엽니다.
- 섹션 간격과 너비는 모두 같은 기준을 씁니다. 스크롤하면 섹션이 부드럽게 나타납니다(동작 감소 설정이면 생략).
- 모바일은 한 열, 데스크톱(`md` 이상)은 두 열로 배치됩니다.
- 인쇄(PDF 저장) 시 흑백 스타일로 바뀌고, 링크 주소가 함께 출력됩니다.
- 키보드 포커스 표시가 있습니다.

## 프로젝트 구조

```
.
├── index.html          # 이력서 페이지
├── css/styles.css      # 포커스, 인쇄용 스타일
├── js/main.js          # resume.json을 읽어 화면 렌더링
├── data/resume.json    # 이력서 데이터
├── ROADMAP.md          # 개발 로드맵
├── CLAUDE.md           # Claude Code 작업 안내
└── README.md
```

## 배포

GitHub Pages로 배포할 수 있습니다.

1. 저장소를 GitHub에 올립니다.
2. Settings → Pages에서 `main` 브랜치, `/ (root)` 폴더를 선택합니다.
3. 발급된 주소에서 화면을 확인합니다.

## 주의

- 전화번호, 주소처럼 민감한 정보는 공개 저장소에 넣기 전에 한 번 더 확인하세요.
- `data/resume.json`에 들어 있는 이름, 이메일, 경력은 모두 **예시 값**입니다. 실제 정보로 바꿔서 사용하세요.
