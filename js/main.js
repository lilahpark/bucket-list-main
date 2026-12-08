// 이력서 데이터(data/resume.json)를 읽어 각 섹션을 화면에 그립니다.
const DATA_URL = 'data/resume.json';
// 다크 모드 선택을 저장하는 localStorage 키 (index.html의 초기화 스크립트와 같아야 합니다)
const THEME_KEY = 'resume-theme';

// 모든 섹션의 컨테이너 폭과 위아래 간격. 여기서만 바꾸면 전체가 함께 바뀝니다.
const CONTAINER_CLASS = 'mx-auto max-w-6xl px-6';
const SECTION_CLASS = `${CONTAINER_CLASS} py-20 md:py-28`;
// 섹션 라벨(영문 작은 글씨)과 섹션 제목
const SECTION_LABEL_CLASS = 'text-sm font-semibold uppercase tracking-widest text-accent';
const SECTION_TITLE_CLASS = 'mt-3 font-display text-3xl font-bold text-slate-900 dark:text-white md:text-4xl';
// 섹션 안의 블록 소제목(경력, About me)
const SUBTITLE_CLASS = 'font-display text-2xl font-bold text-slate-900 dark:text-white';
// 카드 공통 클래스
const CARD_CLASS = 'rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-accent dark:border-white/10 dark:bg-white/[0.03] dark:shadow-none md:p-8';
// 보조 텍스트(기간, 설명 라벨)
const MUTED_CLASS = 'text-sm text-slate-500 dark:text-slate-400';
// 본문 텍스트
const BODY_CLASS = 'leading-relaxed text-slate-600 dark:text-slate-300';
// 카드 제목
const TITLE_CLASS = 'font-display text-lg font-semibold text-slate-900 dark:text-white';
// 강조 링크
const LINK_CLASS = 'font-medium text-accent hover:underline';
// 알약 모양 버튼(연락처, GitHub)
const PILL_CLASS = 'inline-flex items-center rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:border-accent hover:text-accent dark:border-white/15 dark:bg-transparent dark:text-slate-200';
// 기술 태그 칩
const CHIP_CLASS = 'rounded-full bg-accent/10 px-3 py-1 text-xs font-medium text-accent';
// 내비게이션 링크
const NAV_LINK_CLASS = 'text-sm font-medium text-slate-600 transition hover:text-accent dark:text-slate-300';

// 내비게이션 항목. 실제로 화면에 그려진 섹션만 메뉴에 나타납니다.
const NAV_ITEMS = [
  { id: 'top', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
];

// 아이콘은 정적 상수 문자열만 사용합니다. 데이터 값은 이 안에 넣지 않습니다.
const SUN_ICON = '<svg class="hidden h-5 w-5 dark:block" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>';
const MOON_ICON = '<svg class="h-5 w-5 dark:hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

// 요소를 만들고 텍스트는 textContent로 넣어 HTML 주입을 막습니다.
function createElement(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null && text !== '') node.textContent = text;
  return node;
}

// http, https 주소만 허용합니다. javascript: 같은 주소는 null을 반환합니다.
function safeUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
}

// 외부 링크 요소를 만듭니다. 주소가 안전하지 않으면 텍스트만 반환합니다.
function createLink(label, value, className) {
  const href = safeUrl(value);
  if (!href) return createElement('span', className, label);
  const link = createElement('a', className, label);
  link.href = href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
}

// 사진 주소를 검사합니다. https 주소 또는 스킴 없는 상대 경로(예: images/me.jpg)만 허용합니다.
function safeImageSrc(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return safeUrl(trimmed);
  const isRelative = /^[\w\-./]+$/.test(trimmed) && !trimmed.startsWith('/') && !trimmed.includes('..');
  return isRelative ? trimmed : null;
}

// 이름에서 아바타에 쓸 글자를 만듭니다. 영문 이름은 앞 두 단어의 첫 글자, 한글은 첫 글자입니다.
function getInitials(name) {
  const words = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (words.length > 1) {
    return words.slice(0, 2).map((word) => Array.from(word)[0]).join('').toUpperCase();
  }
  return Array.from(words[0] || '').slice(0, 1).join('').toUpperCase();
}

// 통계 항목 중 값과 라벨이 모두 있는 것만 반환합니다.
function getStats(data) {
  if (!Array.isArray(data.stats)) return [];
  return data.stats.filter((stat) => stat && stat.value !== undefined && stat.value !== '' && stat.label);
}

// 연락처 정보가 하나라도 있는지 확인합니다.
function hasContact(data) {
  return Boolean(data.email || data.github || (Array.isArray(data.sns) && data.sns.length));
}

// 값이 있는 배열 섹션만 부모 요소에 추가합니다.
function appendIfFilled(parent, items, render) {
  if (Array.isArray(items) && items.length) parent.appendChild(render(items));
}

// 목록(ul/ol)에 항목(li)을 넣습니다.
function appendItem(list, node) {
  const li = createElement('li');
  li.appendChild(node);
  list.appendChild(li);
}

// 모든 섹션 공통 래퍼. 라벨과 제목을 같은 형식으로 만들고, 스크롤 시 나타나도록 reveal 클래스를 붙입니다.
function createSection(id, label, title) {
  const section = createElement('section', `${SECTION_CLASS} reveal`);
  section.id = id;
  const head = createElement('div', 'mb-12');
  head.appendChild(createElement('p', SECTION_LABEL_CLASS, label));
  head.appendChild(createElement('h2', SECTION_TITLE_CLASS, title));
  section.appendChild(head);
  return section;
}

// 이니셜 아바타(또는 photo 사진)를 만듭니다.
function renderAvatar(data) {
  const wrap = createElement('div', 'avatar mx-auto');
  wrap.appendChild(createElement('div', 'avatar-ring'));

  const core = createElement('div', 'avatar-core');
  const src = safeImageSrc(data.photo);
  if (src) {
    const img = document.createElement('img');
    img.src = src;
    img.alt = data.name ? `${data.name} 프로필 사진` : '프로필 사진';
    core.appendChild(img);
  } else {
    core.appendChild(createElement('span', 'font-display text-7xl font-bold text-white md:text-8xl', getInitials(data.name)));
  }
  wrap.appendChild(core);
  wrap.appendChild(createElement('span', 'absolute -bottom-2 -right-2 font-display text-3xl font-bold text-accent', '</>'));
  return wrap;
}

// 히어로: 좌측 소개 문구와 버튼, 우측 아바타입니다.
function renderHero(data) {
  const section = createElement('section', 'hero-glow');
  section.id = 'top';

  const grid = createElement('div', `${SECTION_CLASS} grid items-center gap-16 md:grid-cols-2`);
  const text = createElement('div');

  const hello = createElement('p', `flex items-center gap-4 ${SECTION_LABEL_CLASS}`);
  hello.appendChild(createElement('span', 'h-px w-12 bg-accent'));
  hello.appendChild(createElement('span', '', 'Hello.'));
  text.appendChild(hello);

  text.appendChild(createElement('h1', 'mt-6 font-display text-5xl font-bold leading-tight text-slate-900 dark:text-white md:text-6xl', data.name ? `I'm ${data.name}` : ''));
  text.appendChild(createElement('p', 'mt-4 text-xl font-semibold text-slate-700 dark:text-slate-200 md:text-2xl', data.title));
  text.appendChild(createElement('p', `mt-6 max-w-xl text-lg ${BODY_CLASS}`, data.summary));

  const actions = createElement('div', 'mt-10 flex flex-wrap gap-4');
  if (hasContact(data)) {
    const cta = createElement('a', 'rounded-full bg-accent px-7 py-3 font-semibold text-white shadow-lg shadow-accent/30 transition hover:brightness-110', '연락하기');
    cta.href = '#contact';
    actions.appendChild(cta);
  }
  if (data.github) {
    actions.appendChild(createLink('GitHub', data.github, PILL_CLASS));
  }
  text.appendChild(actions);

  grid.append(text, renderAvatar(data));
  section.appendChild(grid);
  return section;
}

// 히어로 바로 아래 풀폭 기술 스트립입니다. 항목은 양 끝까지 균등하게 펼쳐집니다.
function renderSkills(skills) {
  const section = createElement('section', 'border-y border-slate-200 bg-white dark:border-white/10 dark:bg-ink-800');
  section.setAttribute('aria-label', '기술 스택');
  const list = createElement('ul', `${CONTAINER_CLASS} flex flex-wrap justify-between gap-x-8 gap-y-4 py-8 text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400`);
  skills.forEach((skill) => {
    list.appendChild(createElement('li', 'transition hover:text-accent', skill));
  });
  section.appendChild(list);
  return section;
}

// 경력 타임라인입니다. 기간은 코랄 작은 글씨로 표시합니다.
function renderExperience(items) {
  const block = createElement('div');
  block.id = 'experience';
  block.appendChild(createElement('h3', SUBTITLE_CLASS, '경력'));

  const timeline = createElement('ol', 'relative mt-10 space-y-10 border-l-2 border-accent/40 pl-8');
  items.forEach((item) => {
    const li = createElement('li', 'relative');
    li.appendChild(createElement('span', 'absolute -left-[39px] top-1.5 h-3 w-3 rounded-full bg-accent ring-4 ring-slate-50 dark:ring-ink-900'));
    li.appendChild(createElement('p', 'text-sm font-semibold text-accent', item.period));
    li.appendChild(createElement('h4', `mt-1 ${TITLE_CLASS}`, `${item.company} · ${item.role}`));
    li.appendChild(createElement('p', `mt-2 ${BODY_CLASS}`, item.description));
    timeline.appendChild(li);
  });
  block.appendChild(timeline);
  return block;
}

// 소개 문구와 통계입니다.
function renderAboutText(data) {
  const block = createElement('div');
  block.appendChild(createElement('h3', SUBTITLE_CLASS, 'About me'));
  block.appendChild(createElement('p', `mt-4 text-lg ${BODY_CLASS}`, data.summary));

  const stats = getStats(data);
  if (stats.length) {
    const list = createElement('ul', 'mt-10 grid grid-cols-2 gap-4');
    stats.forEach((stat) => {
      const li = createElement('li', 'rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-white/[0.03]');
      li.appendChild(createElement('p', 'font-display text-3xl font-bold text-accent', String(stat.value)));
      li.appendChild(createElement('p', `mt-1 ${MUTED_CLASS}`, String(stat.label)));
      list.appendChild(li);
    });
    block.appendChild(list);
  }
  return block;
}

// About 섹션: 좌측 경력 타임라인, 우측 About me. 둘 다 비어 있으면 섹션을 만들지 않습니다.
function renderAbout(data) {
  const hasExperience = Array.isArray(data.experience) && data.experience.length > 0;
  const hasText = Boolean(data.summary) || getStats(data).length > 0;
  if (!hasExperience && !hasText) return null;

  const section = createSection('about', 'About', '소개');
  const grid = createElement('div', 'grid items-start gap-12 md:grid-cols-2');
  if (hasExperience) grid.appendChild(renderExperience(data.experience));
  if (hasText) grid.appendChild(renderAboutText(data));
  section.appendChild(grid);
  return section;
}

// 프로젝트: 3열 카드 그리드입니다. 모바일은 한 열, md는 두 열입니다.
function renderProjects(items) {
  const section = createSection('projects', 'Projects', '프로젝트');
  const grid = createElement('div', 'grid gap-6 md:grid-cols-2 lg:grid-cols-3');
  items.forEach((item) => {
    const card = createElement('article', `${CARD_CLASS} flex flex-col gap-3`);
    card.appendChild(createElement('h3', TITLE_CLASS, item.name));
    card.appendChild(createElement('p', BODY_CLASS, item.description));

    const tags = createElement('ul', 'flex flex-wrap gap-2');
    (Array.isArray(item.tech) ? item.tech : []).forEach((tech) => {
      tags.appendChild(createElement('li', CHIP_CLASS, tech));
    });
    card.appendChild(tags);

    if (item.link) {
      card.appendChild(createLink('프로젝트 보기 →', item.link, `mt-auto pt-2 text-sm ${LINK_CLASS}`));
    }
    grid.appendChild(card);
  });
  section.appendChild(grid);
  return section;
}

// 학력: 카드 그리드입니다.
function renderEducation(items) {
  const section = createSection('education', 'Education', '학력');
  const grid = createElement('div', 'grid gap-6 md:grid-cols-2');
  items.forEach((item) => {
    const card = createElement('article', `${CARD_CLASS} flex flex-col gap-2`);
    card.appendChild(createElement('h3', TITLE_CLASS, `${item.school} · ${item.major}`));
    card.appendChild(createElement('p', MUTED_CLASS, item.period));
    grid.appendChild(card);
  });
  section.appendChild(grid);
  return section;
}

// 연락처: 이메일, GitHub, SNS를 같은 모양의 알약 버튼으로 모읍니다.
function renderContact(data) {
  if (!hasContact(data)) return null;
  const section = createSection('contact', 'Contact', '연락처');
  const list = createElement('ul', 'flex flex-wrap gap-3');

  if (data.email) {
    const mail = createElement('a', PILL_CLASS, data.email);
    mail.href = `mailto:${data.email}`;
    appendItem(list, mail);
  }
  if (data.github) {
    appendItem(list, createLink('GitHub', data.github, PILL_CLASS));
  }
  (Array.isArray(data.sns) ? data.sns : []).forEach((item) => {
    if (item && item.label && item.url) appendItem(list, createLink(item.label, item.url, PILL_CLASS));
  });

  section.appendChild(list);
  return section;
}

// 다크 모드 토글 버튼입니다. 현재 상태는 initTheme에서 aria-pressed로 알려 줍니다.
function createThemeToggle() {
  const button = createElement('button', 'inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition hover:border-accent hover:text-accent dark:border-white/15 dark:text-slate-200');
  button.type = 'button';
  button.id = 'theme-toggle';
  button.setAttribute('aria-label', '다크 모드 전환');
  button.innerHTML = SUN_ICON + MOON_ICON;
  return button;
}

// 내비게이션 링크 목록입니다. 화면에 있는 섹션에 대한 링크만 만듭니다.
function createNavList(className) {
  const list = createElement('ul', className);
  NAV_ITEMS.filter((item) => document.getElementById(item.id)).forEach((item) => {
    const link = createElement('a', NAV_LINK_CLASS, item.label);
    link.href = `#${item.id}`;
    appendItem(list, link);
  });
  return list;
}

// 상단 내비: 이름(로고), 섹션 링크, 다크 모드 토글입니다. 모바일은 링크를 메뉴 안으로 접습니다.
function renderNav(data = {}) {
  const header = document.getElementById('site-header');
  header.replaceChildren();

  const bar = createElement('nav', `${CONTAINER_CLASS} flex h-16 items-center justify-between gap-4`);
  bar.setAttribute('aria-label', '주요 메뉴');

  const logo = createElement('a', 'font-display text-lg font-bold text-slate-900 dark:text-white', data.name || '이력서');
  logo.href = '#top';

  const right = createElement('div', 'flex items-center gap-6');
  right.appendChild(createNavList('hidden items-center gap-6 md:flex'));

  const menu = createElement('details', 'relative md:hidden');
  const summary = createElement('summary', 'cursor-pointer list-none rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 dark:border-white/15 dark:text-slate-200', '메뉴');
  const panel = createElement('div', 'absolute right-0 mt-3 w-44 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl dark:border-white/10 dark:bg-ink-800');
  panel.appendChild(createNavList('flex flex-col gap-3'));
  menu.append(summary, panel);
  right.append(menu, createThemeToggle());

  bar.append(logo, right);
  header.appendChild(bar);
}

// 토글 버튼 클릭 시 html의 dark 클래스를 바꾸고 선택을 저장합니다.
function initTheme() {
  const button = document.getElementById('theme-toggle');
  if (!button) return;

  const isDark = () => document.documentElement.classList.contains('dark');
  const sync = () => button.setAttribute('aria-pressed', String(isDark()));
  sync();

  button.addEventListener('click', () => {
    const dark = !isDark();
    document.documentElement.classList.toggle('dark', dark);
    try {
      localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
    } catch {
      // 저장소를 쓸 수 없어도 화면 전환은 그대로 동작합니다.
    }
    sync();
  });
}

// 스크롤 시 .reveal 요소를 나타냅니다. 동작 감소 설정이면 바로 보입니다.
function initReveal() {
  const items = document.querySelectorAll('.reveal');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!('IntersectionObserver' in window) || reduceMotion) {
    items.forEach((item) => item.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });

  items.forEach((item) => observer.observe(item));
}

// 데이터로 전체 화면을 그립니다. 섹션 순서: 히어로 → 기술 → About → 프로젝트 → 학력 → 연락처
function renderResume(data) {
  const root = document.getElementById('resume');
  root.replaceChildren(renderHero(data));

  appendIfFilled(root, data.skills, renderSkills);

  const about = renderAbout(data);
  if (about) root.appendChild(about);

  appendIfFilled(root, data.projects, renderProjects);
  appendIfFilled(root, data.education, renderEducation);

  const contact = renderContact(data);
  if (contact) root.appendChild(contact);

  renderNav(data);
}

// 데이터를 읽지 못했을 때 사용자에게 안내합니다.
function renderError(message) {
  const root = document.getElementById('resume');
  root.replaceChildren(createElement('p', `${CONTAINER_CLASS} py-20 text-center text-red-600 dark:text-red-400`, message));
}

async function init() {
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    renderResume(data);
  } catch (error) {
    console.error('이력서 데이터를 불러오지 못했습니다.', error);
    renderError('이력서 데이터를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.');
    renderNav({});
  }
  initTheme();
  initReveal();
}

document.addEventListener('DOMContentLoaded', init);
