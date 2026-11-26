const checkGroups = [...document.querySelectorAll('.check-group')];
const checkResult = document.querySelector('#check-result-text');
const checkGroupNames = [
  'Гормональные изменения',
  'Пищевые привычки',
  'Обеспеченность нутриентами',
  'Сон и нагрузка',
];

function updateCheckResult() {
  const scores = checkGroups.map((group) => {
    const score = group.querySelectorAll('input:checked').length;
    group.querySelector('output b').textContent = score;
    return score;
  });
  const highest = Math.max(...scores);
  if (highest === 0) {
    checkResult.textContent = 'Отметьте знакомые утверждения, чтобы увидеть направление для наблюдения.';
    return;
  }

  const leaders = checkGroupNames.filter((_, index) => scores[index] === highest);
  const subject = leaders.length === 1 ? 'Больше всего совпадений — в области' : 'Больше всего совпадений — в областях';
  const guidance = highest === 1
    ? 'Совпадений пока мало.'
    : highest === 2
      ? 'Это направление для наблюдения.'
      : 'Уделите этому больше внимания.';
  checkResult.textContent = `${subject} «${leaders.join('», «')}» (${highest} из 4). ${guidance} Ниже вы найдёте соответствующие разделы карты питания.`;
}

checkGroups.forEach((group) => group.addEventListener('change', updateCheckResult));

