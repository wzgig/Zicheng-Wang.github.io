(() => {
  const root = document.querySelector('#practice.ielts-note');
  if (!root) return;
  const cards = [...root.querySelectorAll('.prompt')];
  if (!cards.length) return;
  const tabs = [...root.querySelectorAll('.parts a')];
  const outline = root.querySelector('.question-index');
  const pager = root.querySelector('.pager-ielts');
  const search = root.querySelector('#question-search');
  const answerFilter = root.querySelector('#answer-filter');
  const filterResult = root.querySelector('.filter-result');
  const wide = matchMedia('(min-width: 900px)');
  const entries = cards.map(card => {
    const link = document.createElement('a');
    link.href = '#' + card.id;
    const number = document.createElement('span');
    number.textContent = card.querySelector('.folio span').textContent.split(' ')[0].padStart(2, '0');
    const status = document.createElement('small');
    status.textContent = card.dataset.answered === 'true' ? '已有答案' : '暂无答案';
    const label = document.createElement('div');
    label.append(card.querySelector('.cn').textContent, status);
    link.append(number, label);
    outline.querySelector('nav').append(link);
    return link;
  });
  const resize = () => { outline.open = wide.matches; };
  wide.addEventListener('change', resize);
  resize();
  outline.hidden = pager.hidden = false;
  let activeSection;
  function filterIndex() {
    const query = search.value.trim().toLocaleLowerCase();
    const state = answerFilter.value;
    let count = 0;
    cards.forEach((card, i) => {
      const matchesText = (card.id + ' ' + card.querySelector('.ask').textContent + ' ' + card.querySelector('.cn').textContent).toLocaleLowerCase().includes(query);
      const matchesAnswer = state === 'all' || (state === 'answered') === (card.dataset.answered === 'true');
      entries[i].hidden = card.parentElement !== activeSection || !matchesText || !matchesAnswer;
      if (!entries[i].hidden) count++;
    });
    filterResult.textContent = count ? `显示 ${count} 道题` : '没有匹配的题目，请更换关键词或答案状态。';
  }
  search.addEventListener('input', filterIndex);
  answerFilter.addEventListener('change', filterIndex);
  function show(move) {
    const target = document.getElementById(location.hash.slice(1));
    const card = cards.find(c => c === target || c.parentElement === target) || cards[0];
    const section = card.parentElement;
    activeSection = section;
    const index = cards.indexOf(card);
    cards.forEach((c, i) => {
      c.hidden = c !== card;
      entries[i].hidden = c.parentElement !== section;
      entries[i].setAttribute('aria-current', String(c === card));
    });
    filterIndex();
    tabs.forEach(a => a.setAttribute('aria-current', String(a.hash === '#' + section.id)));
    for (const [link, next] of [[pager.firstElementChild, cards[index-1]], [pager.lastElementChild, cards[index+1]]]) {
      if (next) link.href = '#' + next.id;
      else link.removeAttribute('href');
    }
    if (!wide.matches) outline.open = false;
    const list = entries[index].parentElement;
    const top = entries[index].offsetTop;
    if (top < list.scrollTop || top + entries[index].offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = top - list.clientHeight / 3;
    }
    if (move) {
      card.querySelector('.ask').focus({preventScroll:true});
      root.scrollIntoView({behavior:'instant'});
    }
  }
  root.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (a.hash !== location.hash) history.pushState(null, '', a.hash);
    show(true);
  });
  window.addEventListener('popstate', () => show(true));
  window.addEventListener('hashchange', () => show(true));
  show(Boolean(location.hash));
})();
