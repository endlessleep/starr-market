/* Part V course navigation, shared by every lecture. */
(() => {
  const nav = document.querySelector('.sidebar-nav');
  if (!nav || nav.querySelector('[data-part-v]')) return;
  const group = document.createElement('details');
  group.dataset.partV = '';
  group.className = 'sidebar-group';
  const isExternalities = location.pathname.endsWith('/externalities.html');
  // Navigation never chooses a collapsed state based on the current chapter.
  group.open = true;
  try { group.open = localStorage.getItem('micro_part_v_open') !== 'false'; } catch {}
  group.addEventListener('toggle', () => {
    try { localStorage.setItem('micro_part_v_open', String(group.open)); } catch {}
  });
  const summary = document.createElement('summary');
  summary.className = 'sidebar-group-title';
  summary.textContent = '📂 5 — Topics: Externalities & Public Goods';
  summary.style.cursor = 'pointer';
  const link = document.createElement('a');
  link.href = 'externalities.html';
  link.className = 'sidebar-sublink';
  link.textContent = '1 · Externalities';
  if (isExternalities) { link.classList.add('active'); link.setAttribute('aria-current', 'page'); }
  const exercises = document.createElement('a');
  exercises.href = 'externalities_exercises.html';
  exercises.className = 'sidebar-sublink';
  exercises.style.color = '#f59e0b';
  exercises.textContent = '✦ Exercises Part 5-1';
  if (location.pathname.endsWith('/externalities_exercises.html')) {
    exercises.classList.add('active');
    exercises.setAttribute('aria-current', 'page');
  }
  group.append(summary, link, exercises);
  nav.appendChild(group);
})();

/* One reading-progress implementation for lectures, exercises and introduction. */
(() => {
  const content = document.querySelector('.main-content');
  const topbar = document.querySelector('.topbar');
  // The midterm already has its own course-block navigation and progress fills.
  if (!content || !topbar || topbar.querySelector('.course-block-nav')) return;

  let targets = Array.from(content.querySelectorAll('.subsection'));
  if (!targets.length) targets = Array.from(content.querySelectorAll(':scope > section'));
  if (targets.length < 2) {
    const headings = Array.from(content.querySelectorAll('h2'));
    if (headings.length > targets.length) targets = headings;
  }
  if (!targets.length) targets = Array.from(content.querySelectorAll('.part-banner'));
  if (!targets.length) targets = [content];

  const bar = document.getElementById('chapterProgressBar') || document.createElement('nav');
  bar.id = 'chapterProgressBar';
  bar.className = 'chapter-progress-bar';
  bar.setAttribute('role', 'navigation');
  bar.setAttribute('aria-label', 'Page sections · reading progress');
  bar.replaceChildren();
  topbar.appendChild(bar);

  const labels = [];
  const links = targets.map((target, index) => {
    if (!target.id) {
      let id = `reading-section-${index + 1}`;
      while (document.getElementById(id)) id += '-section';
      target.id = id;
    }
    target.classList.add('reading-progress-target');
    const heading = target.matches('h2, .part-banner') ? target :
      target.querySelector('.subsection-title') || target.querySelector('h2') ||
      target.querySelector('.section-title') || target.querySelector('h3') ||
      target.querySelector('.part-pill');
    const label = heading?.textContent.replace(/\s+/g, ' ').trim() || `Section ${index + 1}`;
    labels.push(label);
    const link = document.createElement('a');
    link.className = 'progress-segment';
    link.href = `#${target.id}`;
    link.setAttribute('aria-label', label);
    link.title = label;
    link.addEventListener('click', () => {
      // Keep headings clear of both the sticky header and its progress strip.
      target.style.scrollMarginTop = `${topbar.offsetHeight + bar.offsetHeight + 12}px`;
    });
    bar.appendChild(link);
    return link;
  });

  const status = document.createElement('span');
  status.className = 'reading-progress-status';
  status.setAttribute('role', 'progressbar');
  status.setAttribute('aria-label', 'Page reading position');
  status.setAttribute('aria-valuemin', '0');
  status.setAttribute('aria-valuemax', '100');
  bar.appendChild(status);

  let pending = false;
  function update() {
    pending = false;
    const scroll = window.scrollY;
    const range = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const atEnd = scroll >= range - 2;
    const cursor = scroll + topbar.offsetHeight + bar.offsetHeight + 12;
    const starts = targets.map(target => target.getBoundingClientRect().top + scroll);
    const end = content.getBoundingClientRect().bottom + scroll;
    let active = 0;
    starts.forEach((start, index) => { if (cursor >= start - 2) active = index; });
    if (atEnd) active = links.length - 1;
    links.forEach((link, index) => {
      const finish = starts[index + 1] ?? end;
      const fraction = atEnd ? 1 : Math.max(0, Math.min(1,
        (cursor - starts[index]) / Math.max(1, finish - starts[index])));
      link.style.setProperty('--read', `${fraction * 100}%`);
      link.classList.toggle('completed', fraction === 1);
      link.classList.toggle('active', index === active);
      if (index === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
      link.title = `${labels[index]} · Reading position ${Math.round(fraction * 100)}%`;
    });
    status.setAttribute('aria-valuenow', String(range ? Math.round(100 * scroll / range) : 100));
  }
  function scheduleUpdate() {
    if (!pending) {
      pending = true;
      requestAnimationFrame(update);
    }
  }
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  window.addEventListener('load', scheduleUpdate);
  // Corrections, proofs, fonts and images can all change the reading distance.
  const observer = new ResizeObserver(scheduleUpdate);
  observer.observe(content);
  observer.observe(topbar);
  update();
})();
