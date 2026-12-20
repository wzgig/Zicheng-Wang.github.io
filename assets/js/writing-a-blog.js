(() => {
  const paper = document.querySelector('.writing-paper');
  if (!paper) return;
  const links = [...paper.querySelectorAll('.wp-bar a[href^="#"]')];
  const title = document.querySelector('h1.post-title') || document.querySelector('h1');
  const original = title?.textContent;
  const english = paper.querySelector('#en h2');
  if (title && english) english.hidden = true;
  function show() {
    const en = location.hash === '#en';
    if (title) title.textContent = en ? english.textContent : original;
    for (const link of links) {
      const active = link.hash === (en ? '#en' : '#zh');
      link.setAttribute('aria-current', String(active));
      paper.querySelector(link.hash).hidden = !active;
    }
  }
  for (const link of links) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      history.pushState(null, '', link.hash);
      show();
    });
  }
  addEventListener('hashchange', show);
  show();
  for (const lang of ['zh','en']) {
    const section = paper.querySelector('#' + lang);
    const draft = section.querySelector('blockquote');
    const revised = [...section.querySelectorAll('p')].find(p => p.textContent.includes('63%') && p.textContent.includes('86%'));
    if (!draft || !revised) continue;
    const box = document.createElement('div');
    box.className = 'wp-edit';
    const tools = document.createElement('div');
    tools.className = 'wp-tools';
    const label = document.createElement('span');
    label.textContent = lang === 'zh' ? '改稿实验  /  01' : 'EDIT  /  01';
    tools.append(label);
    const output = document.createElement('p');
    output.setAttribute('aria-live','polite');
    const versions = [draft.textContent.trim(), revised.textContent.trim()];
    const names = lang === 'zh' ? ['初稿','改写'] : ['Draft','Revision'];
    const buttons = names.map((name,i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = name;
      button.onclick = () => {
        buttons.forEach((b,j) => b.setAttribute('aria-pressed',String(i === j)));
        output.textContent = versions[i];
      };
      tools.append(button);
      return button;
    });
    box.append(tools,output);
    draft.replaceWith(box);
    buttons[0].click();
  }
})();
