(() => {
  const root = document.querySelector('#practice.ielts-note');
  if (!root) return;
  const cards = [...root.querySelectorAll('.prompt')];
  if (!cards.length) return;
  const tabs = [...root.querySelectorAll('.parts a')];
  const outline = root.querySelector('.question-index');
  const pager = root.querySelector('.pager-ielts');
  const wide = matchMedia('(min-width: 900px)');
  const entries = cards.map(card => {
    const link = document.createElement('a');
    link.href = '#' + card.id;
    const number = document.createElement('span');
    number.textContent = card.querySelector('.folio span').textContent.split(' ')[0].padStart(2, '0');
    link.append(number, card.querySelector('.cn').textContent);
    outline.querySelector('nav').append(link);
    return link;
  });
  const resize = () => { outline.open = wide.matches; };
  wide.addEventListener('change', resize);
  resize();
  outline.hidden = pager.hidden = false;
  function show(move) {
    const target = document.getElementById(location.hash.slice(1));
    const card = cards.find(c => c === target || c.parentElement === target) || cards[0];
    const section = card.parentElement;
    const index = cards.indexOf(card);
    cards.forEach((c, i) => {
      c.hidden = c !== card;
      entries[i].hidden = c.parentElement !== section;
      entries[i].setAttribute('aria-current', String(c === card));
    });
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
