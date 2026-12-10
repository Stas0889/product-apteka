(() => {
  const groups = [...document.querySelectorAll('fieldset[data-group]')];
  const byId = id => document.getElementById(id);
  const start = byId('quiz-intro');
  const progress = byId('quiz-progress');
  const nav = byId('quiz-nav');
  const steps = byId('quiz-steps');
  const result = byId('result');
  const panel = byId('quiz-panel');
  const next = byId('quiz-next');
  const back = byId('quiz-back');
  const stageTitle = byId('quiz-stage-title');
  const complete = byId('quiz-complete');
  const segments = progress ? [...progress.querySelectorAll('i')] : [];
  let step = 0;

  function update() {
    groups.forEach((g, i) => {
      const count = g.querySelectorAll('input:checked').length;
      const score = byId('score' + i);
      const resultOut = byId('result' + i);
      const bar = byId('bar' + i);
      if (score) score.value = count;
      if (resultOut) resultOut.value = count;
      if (bar) bar.style.width = count * 20 + '%';
    });
  }

  function focusStep() {
    const g = groups[step];
    if (!g) return;
    g.focus({ preventScroll: true });
    const rect = panel.getBoundingClientRect();
    if (rect.top < 0 || g.getBoundingClientRect().top > window.innerHeight - 120) {
      panel.scrollIntoView({ block: 'start' });
    }
  }

  function show(n, moveFocus = true) {
    step = n;
    const active = n >= 0 && n < groups.length;
    if (start) start.hidden = true;
    if (progress) progress.hidden = !active;
    if (nav) nav.hidden = !active;
    if (steps) steps.hidden = !active;
    if (result) result.hidden = n !== groups.length;
    if (complete) complete.hidden = n !== groups.length;

    groups.forEach((g, i) => {
      g.hidden = i !== n;
    });

    if (active) {
      const legend = groups[n].querySelector('legend');
      if (stageTitle && legend) stageTitle.textContent = legend.textContent.trim();
      byId('quiz-step').textContent = `Шаг ${n + 1} из ${groups.length}`;
      byId('quiz-count').textContent = `${n} из ${groups.length} пройдено`;
      segments.forEach((el, i) => {
        el.classList.toggle('done', i < n);
        el.classList.toggle('current', i === n);
      });
      if (back) back.disabled = n === 0;
      if (next) next.textContent = n === groups.length - 1 ? 'Посмотреть результат →' : 'Продолжить →';
      if (moveFocus) focusStep();
    } else if (n === groups.length) {
      update();
      const h2 = result?.querySelector('h2');
      if (h2) {
        h2.focus({ preventScroll: true });
      }
      result?.scrollIntoView({ block: 'start' });
    }
  }

  groups.forEach(g => {
    g.tabIndex = -1;
    g.addEventListener('change', update);
  });

  const resultHeading = result?.querySelector('h2');
  if (resultHeading) resultHeading.tabIndex = -1;

  const startButton = byId('quiz-start');
  if (startButton) startButton.addEventListener('click', () => show(0));
  if (next) next.addEventListener('click', () => show(step + 1));
  if (back) back.addEventListener('click', () => {
    if (step > 0) show(step - 1);
  });

  const reset = byId('reset');
  if (reset) {
    reset.addEventListener('click', () => {
      groups.forEach(g => g.querySelectorAll('input').forEach(i => { i.checked = false; }));
      update();
      show(0, false);
      byId('test')?.scrollIntoView({ block: 'start' });
    });
  }

  const theme = new URLSearchParams(location.search).get('theme');
  if (theme === 'dark') document.documentElement.dataset.theme = 'dark';

  update();
  show(0, false);
})();

(() => {
  const section = document.querySelector('#p8');
  const story = section?.querySelector('.author-note');
  const historyTitle = [...(section?.querySelectorAll('h3') || [])]
    .find(heading => heading.textContent.trim() === 'Исследуйте свою историю');
  const historyIntro = historyTitle?.nextElementSibling;

  if (story && !story.querySelector('.author-portrait')) {
    const copy = document.createElement('div');
    copy.className = 'author-note-copy';
    const eyebrow = story.querySelector('.eyebrow');
    const paragraph = story.querySelector('p');
    const image = document.createElement('img');
    image.className = 'author-portrait';
    image.src = 'assets/author-standing.png';
    image.alt = 'Наташа Сведовая';
    image.width = 650;
    image.height = 770;
    image.loading = 'lazy';
    story.prepend(copy);
    copy.append(eyebrow, paragraph);
    story.append(image);
  }

  if (historyTitle && historyIntro && !historyTitle.parentElement.classList.contains('history-photo')) {
    const composition = document.createElement('div');
    composition.className = 'history-photo';
    const copy = document.createElement('div');
    const image = document.createElement('img');
    historyTitle.parentNode.insertBefore(composition, historyTitle);
    composition.append(copy, image);
    copy.append(historyTitle, historyIntro);
    image.src = 'assets/author-hat.jpg';
    image.alt = 'Наташа Сведовая';
    image.width = 640;
    image.height = 640;
    image.loading = 'lazy';
  }
})();
