(() => {
  const root = document.querySelector('.ielts-note');
  if (!root) return;
  const bar = root.querySelector('.drill');
  const input = bar.querySelector('input');
  const resume = bar.querySelector('a');
  const random = bar.querySelector('button');
  const cards = Array.from(root.querySelectorAll('.prompt'));
  const key = 'ielts-speaking:last';
  function remember(id) {
    if (!cards.some(c => c.id === id)) return;
    resume.href = '#' + id;
    resume.hidden = false;
    try { localStorage.setItem(key, id); } catch {}
  }
  try { remember(localStorage.getItem(key)); } catch {}
  root.addEventListener('toggle', event => {
    if (event.target.open) remember(event.target.closest('.prompt').id);
  }, true);
  function filter() {
    const q = input.value.trim().toLowerCase();
    for (const c of cards) c.hidden = ![c.id, c.textContent, c.parentElement.querySelector('h3').textContent].join(' ').toLowerCase().includes(q);
    for (const block of root.querySelectorAll('.topic, section')) block.hidden = !block.querySelector('.prompt:not([hidden])');
    for (const back of root.querySelectorAll('.back')) back.hidden = back.previousElementSibling.hidden;
    const n = cards.filter(c => !c.hidden).length;
    bar.querySelector('span').textContent = q ? (n ? '找到 ' + n + ' 道题' : '没找到，试试其他关键词。') : '';
    random.disabled = !n;
  }
  input.addEventListener('input', filter);
  root.querySelectorAll('nav a, .drill a').forEach(link => link.addEventListener('click', () => { input.value = ''; filter(); }));
  random.addEventListener('click', () => {
    const pool = cards.filter(c => !c.hidden);
    const card = pool[Math.floor(Math.random() * pool.length)];
    card.querySelectorAll('details').forEach(d => d.open = false);
    remember(card.id);
    location.hash = card.id;
    card.scrollIntoView();
  });
  bar.hidden = false;
})();
