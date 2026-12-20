const back = document.querySelector('.back');
const cover = document.querySelector('.cover');
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    back.hidden = entry.isIntersecting;
  }, { rootMargin: '-3px 0px 0px' }).observe(cover);
}

// Истории идут в порядке PDF. Никаких таймеров или автоматической смены.
const viewer = document.querySelector('.viewer');
const stories = [...viewer.querySelectorAll('.story')];
const strip = viewer.querySelector('.strip');
const prev = viewer.querySelector('.prev');
const next = viewer.querySelector('.next');
const box = document.querySelector('.lightbox');
const map = document.querySelector('.map');
const scoreRows = [...map.querySelectorAll('tbody tr')];
const names = stories.map(s => s.querySelector('h3').textContent);
const periods = [...map.querySelectorAll('thead th')].map(th => th.textContent);
let current = 0;

function showPhoto(i) {
  const img = stories[i].querySelector('img');
  const enlarged = box.querySelector('img');
  enlarged.src = img.src;
  enlarged.alt = img.alt;
  box.querySelector('p').textContent = names[i] + ' · ' + stories[i].querySelector('p').textContent;
  box.showModal();
}
box.querySelector('button').onclick = () => box.close();
box.addEventListener('click', event => { if (event.target === box) box.close(); });

function photoButton(i, label, action) {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', label + ' ' + names[i]);
  const thumb = stories[i].querySelector('img').cloneNode();
  thumb.alt = '';
  button.append(thumb);
  button.onclick = action;
  return button;
}
function showStory(i, align = true) {
  if (i < 0 || i >= stories.length) return;
  current = i;
  stories.forEach((s,n) => {
    s.hidden = n !== i;
    strip.children[n].setAttribute('aria-current', String(i === n));
  });
  const last = i === stories.length - 1;
  viewer.querySelector('.counter span').textContent = String(i+1).padStart(2,'0');
  if (i === 0 && document.activeElement === prev) strip.children[0].focus({preventScroll:true});
  prev.disabled = i === 0;
  next.classList.toggle('last', last);
  next.querySelector('span').textContent = last ? 'К карте' : 'Далее';
  if (align) {
    const pos = viewer.getBoundingClientRect();
    if (pos.top < 0 || pos.bottom > innerHeight) viewer.scrollIntoView({block:'start'});
  }
}

stories.forEach((story,i) => {
  strip.append(photoButton(i, 'Показать', () => showStory(i)));
  const figure = story.querySelector('figure');
  const zoom = document.createElement('button');
  zoom.type = 'button';
  zoom.className = 'zoom';
  zoom.setAttribute('aria-label','Увеличить изображение ' + names[i]);
  zoom.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/></svg>';
  figure.append(zoom);
  figure.onclick = () => showPhoto(i);
  let start;
  figure.addEventListener('touchstart', e => {start = e.touches.length === 1 ? e.touches[0] : null;}, {passive:true});
  figure.addEventListener('touchend', e => {
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.6)) {
      if (e.cancelable) e.preventDefault();
      showStory(i + (dx < 0 ? 1 : -1));
    }
    start = null;
  },{passive:false});
});
viewer.classList.add('active');
prev.onclick = () => showStory(current-1);
next.onclick = () => {
  if (current < stories.length-1) return showStory(current+1);
  map.focus({preventScroll:true});
  map.scrollIntoView({block:'start'});
};
viewer.addEventListener('keydown', e => {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  e.preventDefault();
  showStory(current + (e.key === 'ArrowRight' ? 1 : -1));
  strip.children[current].focus({preventScroll:true});
});
showStory(0,false);

// Оценки живут только в элементах страницы. Пустое поле и ноль различаются.
scoreRows.forEach((row,i) => {
  const title = row.querySelector('th');
  const review = photoButton(i,'Посмотреть изображение',() => showPhoto(i));
  const label = document.createElement('span');
  label.textContent = names[i];
  review.append(label);
  title.replaceChildren(review);
  periods.forEach(period => {
    const cell = row.insertCell();
    const field = document.createElement('div');
    field.className = 'field';
    const select = document.createElement('select');
    select.setAttribute('aria-label', names[i] + ', ' + period);
    select.autocomplete = 'off';
    select.add(new Option('—',''));
    for (let n=0;n<=5;n++) select.add(new Option(String(n),String(n)));
    const printed = document.createElement('span');
    printed.className = 'print-score';
    select.onchange = () => {
      field.classList.toggle('filled', select.value !== '');
      printed.textContent = select.value;
    };
    field.append(select);
    cell.append(field,printed);
  });
});

// Вывод карты без отправки данных и без внешних библиотек.
const printButton = map.querySelector('.print');
printButton.onclick = () => {
  document.body.classList.add('print-map');
  window.print();
};
window.addEventListener('afterprint', () => document.body.classList.remove('print-map'));

const download = map.querySelector('.save');
const note = map.querySelector('.privacy');
download.onclick = async () => {
  await document.fonts.ready;
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 1440;
    const ctx = canvas.getContext('2d');
    const ink = '#141c17', paper = '#f8f4ec', rose = '#934f50';
    const text = (value,x,y,font,color=ink,align='left') => {
      ctx.font = font;
      ctx.fillStyle = color;
      ctx.textAlign = align;
      ctx.fillText(value,x,y);
    };
    ctx.fillStyle = paper;
    ctx.fillRect(0,0,1200,1440);
    text('ВЕДАНИЕ',72,98,'500 43px "Cormorant Garamond"');
    text('@natasha_vedanie',1128,96,'400 28px Inter',rose,'right');
    ctx.fillStyle = rose;
    ctx.fillRect(72,136,1056,2);
    text('Твоя карта удовольствия',600,273,'500 91px "Cormorant Garamond"',ink,'center');
    text('Поставь каждой картинке от 0 до 5 баллов.',600,349,'400 33px Inter',ink,'center');
    const centers = [753,1017];
    periods.forEach((period,j) => text(period,centers[j],482,'600 32px Inter',rose,'center'));
    scoreRows.forEach((row,i) => {
      const cy = 595 + i*149;
      ctx.fillStyle = '#d7c9bd';
      ctx.fillRect(72,cy-74,1056,2);
      text(names[i],72,cy+14,'500 52px "Cormorant Garamond"');
      [...row.querySelectorAll('select')].forEach((select,j) => {
        const x = centers[j];
        ctx.strokeStyle = '#b68a7f';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(x-70,cy-46,140,92,16);
        ctx.stroke();
        text(select.value,x,cy+19,'600 52px Inter',ink,'center');
      });
    });
    ctx.fillStyle = rose;
    ctx.fillRect(72,1266,1056,2);
    text('Где самая большая разница?',600,1361,'italic 500 55px "Cormorant Garamond"',rose,'center');
    const link = document.createElement('a');
    link.download = 'vedanie-map.png';
    link.href = canvas.toDataURL('image/png');
    document.body.append(link);
    link.click();
    link.remove();
  } catch {
    note.textContent = 'Не удалось создать изображение. Можно распечатать карту или сделать снимок экрана.';
  }
};

// Анатомические схемы можно рассмотреть в увеличенном виде.
const atlas = document.querySelector('.atlas');
const atlasView = atlas.querySelector('.atlas-view');
document.querySelectorAll('.plate-open').forEach(button => {
  button.addEventListener('click', () => {
    const diagram = button.firstElementChild.cloneNode(true);
    atlasView.replaceChildren(diagram);
    atlas.showModal();
    atlas.scrollTop = 0;
    atlasView.scrollLeft = Math.max(0, (atlasView.scrollWidth * .36) - atlasView.clientWidth / 2);
    atlasView.tabIndex = atlasView.scrollWidth > atlasView.clientWidth ? 0 : -1;
  });
});
atlas.addEventListener('click', event => {
  if (event.target === atlas) atlas.close();
});

// Две половины одного файла, с общей осью глаз. Положение для каждого портрета своё.
document.querySelectorAll('.face-pair').forEach(pair => {
  const frame = pair.querySelector('.face-frame');
  const range = frame.querySelector('input');
  const buttons = pair.querySelectorAll('button[data-position]');
  const original = frame.querySelector('img');
  const relaxed = original.cloneNode(false);
  relaxed.alt = '';
  relaxed.className = 'face-relaxed';
  frame.insertBefore(relaxed,original);
  original.className = 'face-tense';

  function reveal() {
    const position = range.valueAsNumber;
    pair.style.setProperty('--split', position + '%');
    const valueText = position === 100 ? 'Напряжение' :
      position === 0 ? 'Расслабление' :
      'Напряжение ' + position + '%, расслабление ' + (100-position) + '% площади портрета';
    range.setAttribute('aria-valuetext',valueText);
    buttons.forEach(button => button.setAttribute('aria-pressed',String(button.dataset.position === range.value)));
  }
  buttons.forEach(button => button.addEventListener('click', () => {
    range.value = button.dataset.position;
    reveal();
  }));
  range.addEventListener('input',reveal);
  reveal();
  pair.classList.add('interactive');
});

// Один слой и его подпись образуют одну кнопку. Повторное нажатие снимает выделение.
document.querySelectorAll('.cake').forEach(cake => {
  const layers = [...cake.querySelectorAll('.tier')];
  layers.forEach((layer, i) => {
    layer.addEventListener('click', () => {
      const wasSelected = layer.getAttribute('aria-pressed') === 'true';
      layers.forEach(item => item.setAttribute('aria-pressed',String(item === layer && !wasSelected)));
    });
    layer.addEventListener('keydown', event => {
      const index = { ArrowUp:i+1, ArrowDown:i-1, Home:0, End:layers.length-1 }[event.key];
      if (typeof index !== 'number') return;
      event.preventDefault();
      layers[(index+layers.length) % layers.length].focus();
    });
  });
});

// 06. Порядок историй совпадает с порядком строк карты. Баллы ничего не назначают.
const paths = [...document.querySelectorAll('.path')];
const routePopup = document.querySelector('.route-map');
const mainScores = map.querySelector('.scorecard');
function refreshRouteScores(i) {
  const values = [...scoreRows[i].querySelectorAll('select')].map(field => field.value);
  const summary = paths[i].querySelector('.path-scores');
  summary.hidden = values.every(value => !value);
  summary.textContent = summary.hidden ? '' : periods.map((label,j) => label + ' — ' + (values[j] || '…')).join('     /     ');
}
paths.forEach((path,i) => {
  const trigger = path.querySelector('.path-trigger');
  const panel = path.querySelector('.path-body');
  const photo = stories[i].querySelector('img').cloneNode();
  photo.alt = '';
  trigger.querySelector('.path-photo').append(photo);
  const expand = state => {
    trigger.setAttribute('aria-expanded',String(state));
    panel.hidden = !state;
    path.classList.toggle('expanded',state);
  };
  expand(i === 0);
  trigger.addEventListener('click',() => {
    expand(panel.hidden);
    if (trigger.getBoundingClientRect().top < 0) path.scrollIntoView({block:'start'});
  });
  scoreRows[i].addEventListener('change',() => refreshRouteScores(i));
  refreshRouteScores(i);
});
document.querySelector('.paths').classList.add('ready');

// В окне — синхронизированная копия. Основная карта остаётся на месте.
const openMap = document.querySelector('.open-map');
if (typeof routePopup.showModal === 'function') {
  openMap.setAttribute('aria-haspopup','dialog');
  openMap.addEventListener('click',e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const copy = mainScores.cloneNode(true);
    copy.setAttribute('aria-labelledby','popup-title');
    const originals = mainScores.querySelectorAll('select');
    copy.querySelectorAll('select').forEach((input,i) => {
      const field = originals[i];
      input.value = field.value;
      input.addEventListener('change',() => {
        input.parentElement.classList.toggle('filled',input.value !== '');
        field.value = input.value;
        field.dispatchEvent(new Event('change',{bubbles:true}));
      });
    });
    copy.querySelectorAll('th button').forEach((button,i) => {
      button.addEventListener('click', () => showPhoto(i));
    });
    routePopup.querySelector('.route-table').replaceChildren(copy);
    routePopup.showModal();
    routePopup.scrollTop = 0;
  });
  routePopup.addEventListener('click', e => { if(e.target === routePopup) routePopup.close(); });
  routePopup.addEventListener('close', () => routePopup.querySelector('.route-table').replaceChildren());
}

// Личный лист. Введённые ответы не сохраняются в браузерном хранилище.
const journal = document.querySelector('.journal');
const entries = [...journal.querySelectorAll('textarea')];
const journalStatus = journal.querySelector('.journal-status');
function resizeEntry(field) {
  field.style.height = 'auto';
  field.style.height = field.scrollHeight + 'px';
}
function syncEntry(field) {
  field.nextElementSibling.textContent = field.value;
  resizeEntry(field);
  journalStatus.textContent = '';
}
entries.forEach(field => {
  field.addEventListener('input', () => syncEntry(field));
  syncEntry(field);
});
if ('ResizeObserver' in window) {
  let lastWidth = 0;
  new ResizeObserver(([change]) => {
    if (lastWidth !== change.contentRect.width && change.contentRect.width > 0) {
      lastWidth = change.contentRect.width;
      entries.forEach(resizeEntry);
    }
  }).observe(journal.querySelector('.journal-paper'));
}
journal.querySelector('.journal-print').addEventListener('click', () => {
  entries.forEach(syncEntry);
  document.body.classList.add('print-journal');
  window.print();
});
window.addEventListener('afterprint', () => document.body.classList.remove('print-journal'));

// Переносы при выгрузке учитывают ширину шрифта, абзацы и длинные слова.
function journalLines(ctx, value, width) {
  const lines = [];
  for (const paragraph of value.split('\n')) {
    let line = '';
    for (const word of paragraph.match(/\S+|\s+/gu) || []) {
      if (ctx.measureText(line + word).width <= width) {
        line += word;
        continue;
      }
      if (line) lines.push(line.trimEnd());
      line = '';
      for (const char of word.trimStart()) {
        if (ctx.measureText(line + char).width > width) {
          lines.push(line);
          line = '';
        }
        line += char;
      }
    }
    lines.push(line);
  }
  return lines;
}
journal.querySelector('.journal-save').addEventListener('click',async () => {
  journalStatus.textContent = '';
  try {
    await document.fonts.ready;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const content = entries.map(field => {
      ctx.font = '400 34px Inter';
      const lines = journalLines(ctx,field.value,1048);
      while (lines.length < 3) lines.push('');
      return {label:field.labels[0].textContent, lines};
    });
    canvas.width = 1200;
    canvas.height = 402 + content.reduce((height,item) => height+106+item.lines.length*60,0);
    if (canvas.height > 12500) throw new RangeError();
    const ink='#141c17', rose='#934f50';
    ctx.fillStyle = '#f8f4ec';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    function write(value,x,y,font,color=ink) {
      ctx.font = font;
      ctx.fillStyle = color;
      ctx.fillText(value,x,y);
    }
    write('ВЕДАНИЕ',72,88,'500 43px "Cormorant Garamond"');
    ctx.textAlign='right';
    write('@natasha_vedanie',1128,86,'400 28px Inter',rose);
    ctx.fillRect(72,123,1056,2);
    ctx.textAlign='center';
    write(journal.querySelector('h3').textContent,600,246,'500 96px "Cormorant Garamond"');
    ctx.textAlign='left';
    let y=344;
    for (const entry of content) {
      write(entry.label,72,y,'600 36px Inter',rose);
      for (const line of entry.lines) {
        y+=60;
        write(line,76,y,'400 34px Inter');
        ctx.fillStyle='#c9bfb1';
        ctx.fillRect(72,y+12,1056,2);
      }
      y+=106;
    }
    ctx.textAlign='center';
    write(journal.querySelector('time').textContent,600,y-7,'italic 500 55px "Cormorant Garamond"',rose);
    const link=document.createElement('a');
    link.download='vedanie-route.png';
    link.href=canvas.toDataURL('image/png');
    if (!link.href.startsWith('data:image/png')) throw new Error();
    document.body.append(link);
    link.click();
    link.remove();
  } catch {
    journalStatus.textContent='Не удалось создать изображение. Для сохранения в PDF выберите «Распечатать».';
  }
});
