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
  const tools = root.querySelector('.story-tools');
  const select = root.querySelector('#story-select');
  const changes = root.querySelector('#changes-only');
  const storyName = card => card.querySelector('.story-guide strong')?.textContent || '';
  changes.addEventListener('change', () => root.classList.toggle('diff-only', changes.checked));
  select.addEventListener('change', () => {
    search.value = '';
    answerFilter.value = 'all';
    const first = cards.find(c => !c.hidden);
    if (select.value && first.dataset.story !== select.value) {
      const group = cards.find(c => c.dataset.story === select.value);
      history.pushState(null, '', group.querySelector('.story-guide a').hash);
    }
    show(true);
  });
  const wide = matchMedia('(min-width: 900px)');
  const followups = new Map();
  const parents = new Map([...root.querySelectorAll('#part2 .prompt')].map(c => [c.id, c]));
  for (const q of root.querySelectorAll('#part3 .prompt')) {
    const id = q.dataset.parent;
    if (!parents.has(id)) continue;
    if (!followups.has(id)) followups.set(id, []);
    followups.get(id).push(q);
  }
  const topicOf = card => parents.get(card.dataset.parent)?.dataset.topic || card.dataset.topic || '';
  const related = document.createElement('nav');
  related.className = 'related-topic';
  related.setAttribute('aria-label', '同主题题目');
  const onward = document.createElement('a');
  onward.className = 'topic-next';
  function topicLink(q, label) {
    const link = document.createElement('a');
    link.href = '#' + q.id;
    link.textContent = label;
    return link;
  }
  function showTopic(card) {
    related.remove();
    onward.remove();
    const parent = parents.get(card.id) || parents.get(card.dataset.parent);
    if (!parent) return;
    const group = followups.get(parent.id) || [];
    const at = group.indexOf(card);
    related.replaceChildren();
    const row = document.createElement('div');
    row.className = 'topic-head';
    if (at < 0) {
      const label = document.createElement('strong');
      label.textContent = group.length ? 'Part 3 · 同主题讨论' : '暂无配套 Part 3 题目';
      row.append(label);
      if (group.length) row.append(topicLink(group[0], '从第 1 题开始 →'));
    } else {
      row.append(topicLink(parent, '← Part 2 · ' + parent.dataset.topic));
      const position = document.createElement('small');
      position.textContent = '第 ' + (at + 1) + ' / ' + group.length + ' 题';
      row.append(position);
    }
    related.append(row);
    if (group.length) {
      const details = document.createElement('details');
      const summary = document.createElement('summary');
      summary.textContent = '查看同主题全部 ' + group.length + ' 题';
      details.append(summary);
      group.forEach((q, i) => {
        const link = topicLink(q, '');
        if (q === card) link.setAttribute('aria-current', 'page');
        const n = document.createElement('span');
        n.textContent = String(i + 1).padStart(2, '0');
        const title = document.createElement('div');
        title.lang = 'en';
        title.textContent = q.querySelector('.ask').textContent;
        const sub = document.createElement('small');
        sub.lang = 'zh-CN';
        sub.textContent = q.querySelector('.cn').textContent;
        title.append(sub);
        link.append(n, title);
        details.append(link);
      });
      related.append(details);
      const next = group[at + 1];
      onward.href = '#' + (next || parent).id;
      onward.textContent = at < 0 ? '继续练习 Part 3 · ' + group.length + ' 题 →'
        : next ? '下一道同主题追问 →' : '本组结束 · 返回 Part 2 题卡';
      card.append(onward);
    }
    (card.querySelector(':scope > ul') || card.querySelector('.cn')).after(related);
  }
  const entries = cards.map(card => {
    const link = document.createElement('a');
    link.href = '#' + card.id;
    const number = document.createElement('span');
    number.textContent = card.querySelector('.folio span').textContent.split(' ')[0].padStart(2, '0');
    const status = document.createElement('small');
    status.textContent = storyName(card) || (card.dataset.answered === 'true' ? '已有答案' : '暂无答案');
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
  const filters = new Map();
  function filterIndex() {
    const query = search.value.trim().toLocaleLowerCase();
    const state = answerFilter.value;
    let count = 0;
    cards.forEach((card, i) => {
      const matchesText = (card.id + ' ' + card.dataset.parent + ' ' + topicOf(card) + ' ' + storyName(card) + ' ' + card.querySelector('.ask').textContent + ' ' + card.querySelector('.cn').textContent).toLocaleLowerCase().includes(query);
      const matchesAnswer = state === 'all' || (state === 'answered') === (card.dataset.answered === 'true');
      entries[i].hidden = card.parentElement !== activeSection || (select.value && card.dataset.story !== select.value) || !matchesText || !matchesAnswer;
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
    if (section !== activeSection) {
      if (activeSection) filters.set(activeSection, [search.value, answerFilter.value, select.value]);
      [search.value, answerFilter.value, select.value] = filters.get(section) || ['', 'all', ''];
    }
    showTopic(card);
    tools.hidden = section.id !== 'part2';
    if (tools.hidden || select.value !== card.dataset.story) select.value = '';
    activeSection = section;
    const index = cards.indexOf(card);
    cards.forEach((c, i) => {
      c.hidden = c !== card;
      entries[i].hidden = c.parentElement !== section;
      entries[i].setAttribute('aria-current', String(c === card));
    });
    filterIndex();
    tabs.forEach(a => a.setAttribute('aria-current', String(a.hash === '#' + section.id)));
    const sequence = select.value
      ? [...card.querySelectorAll('.story-guide a')].map(a => document.getElementById(a.hash.slice(1)))
      : cards;
    const pos = sequence.indexOf(card);
    for (const [link, next] of [[pager.firstElementChild, sequence[pos-1]], [pager.lastElementChild, sequence[pos+1]]]) {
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
    if (!a || a.origin !== location.origin || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (a.hash !== location.hash) history.pushState(null, '', a.hash);
    show(true);
  });
  window.addEventListener('popstate', () => show(true));
  window.addEventListener('hashchange', () => show(true));
  show(Boolean(location.hash));
  // Published answers overlay the static edition. Never request private versions here.
  const api = 'https://ielts-answers.icheng--ang-personal-portal.workers.dev';
  const notice = document.createElement('small');
  notice.setAttribute('role', 'status');
  root.querySelector('#mock-open').after(notice);
  const originals = cards.map(card => card.dataset.answered);
  const editLinks = cards.map(card => {
    const link = document.createElement('a');
    link.href = api + '/edit?id=' + encodeURIComponent(card.id);
    link.title = '仅站主可编辑，需邮箱验证';
    link.className = 'edit-answer';
    link.textContent = card.dataset.answered === 'true' ? '编辑答案' : '添加答案';
    card.querySelector('.folio span').before(link);
    return link;
  });
  function display(card, row, i) {
    const previous = card.querySelector('.online-answer');
    if (!previous && !row || previous && previous.dataset.saved === row?.saved) return;
    previous?.remove();
    const original = card.querySelector('.original-answer');
    original.hidden = Boolean(row);
    card.dataset.answered = row ? 'true' : originals[i];
    editLinks[i].textContent = card.dataset.answered === 'true' ? '编辑答案' : '添加答案';
    entries[i].querySelector('small').textContent = storyName(card) || (row || originals[i] === 'true' ? '已有答案' : '暂无答案');
    if (!row) return;
    const box = document.createElement('div');
    box.className = 'online-answer';
    box.dataset.saved = row.saved;
    for (const [key, label, lang] of [['answer','英文','en'],['short','英文短版','en'],['translation','中文','zh-CN'],['keywords','复述关键词','zh-CN']]) {
      if (!row[key]) continue;
      const details = document.createElement('details');
      details.open = key === 'answer';
      const summary = document.createElement('summary');
      summary.textContent = label + (card.dataset.story ? ' · 个人稿' : '');
      const body = document.createElement('div');
      body.lang = lang;
      const p = document.createElement('p');
      p.textContent = row[key];
      body.append(p);
      details.append(summary, body);
      box.append(details);
    }
    const time = document.createElement('small');
    time.textContent = '更新于 ' + new Date(row.saved).toLocaleString();
    box.append(time);
    (card.querySelector('.story-guide') || original).before(box);
  }
  let loading = false;
  async function refreshAnswers() {
    if (loading) return;
    loading = true;
    try {
      const response = await fetch(api + '/answers', {cache:'no-store', credentials:'omit', signal:AbortSignal.timeout(12000)});
      if (!response.ok) throw Error();
      const rows = await response.json();
      cards.forEach((card,i) => display(card,rows[card.id],i));
      filterIndex();
      notice.textContent = '';
    } catch {
      notice.textContent = '暂时无法同步在线答案，当前内容可能不是最新版本。';
    } finally { loading = false; }
  }
  refreshAnswers();
  window.addEventListener('pageshow', e => { if (e.persisted) refreshAnswers(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshAnswers(); });
})();

(() => {
  const dialog = document.querySelector('#mock');
  if (!dialog?.showModal) return;
  const open = document.querySelector('#mock-open');
  const content = dialog.querySelector('#mock-content');
  const stage = dialog.querySelector('#mock-stage');
  const timer = dialog.querySelector('time');
  const progress = dialog.querySelector('progress');
  const next = dialog.querySelector('#mock-next');
  const pause = dialog.querySelector('#mock-pause');

  function groupByParent(cards) {
    const groups = new Map();
    for (const card of cards) {
      const key = card.dataset.parent;
      if (!key) continue;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(card);
    }
    return groups;
  }
  const local = [...document.querySelectorAll('#part1 .prompt')].filter(
    c => c.dataset.parent && !c.dataset.topic.includes('海外')
  );
  const topics = [...groupByParent(local).values()].filter(group => group.length >= 3);
  const followups = groupByParent(document.querySelectorAll('#part3 .prompt'));
  const longTurns = [...document.querySelectorAll('#part2 .prompt')].filter(
    c => c.querySelector('ul') && followups.get(c.id)?.length >= 3
  );

  function sample(pool, count) {
    const copy = pool.slice();
    for (let i = 0; i < count; i++) {
      const j = i + Math.floor(Math.random() * (copy.length - i));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, count);
  }

  let paper, index, preparing, deadline, interval, remaining;
  function draw() {
    const [card] = sample(longTurns, 1);
    const related = followups.get(card.id);
    const count = related.length >= 4 && Math.random() < 0.5 ? 4 : 3;
    paper = [...sample(topics, 3).flatMap(group => sample(group, 3)), card, ...sample(related, count)];
    index = 0;
    preparing = false;
    progress.max = paper.length;
    render();
  }

  function tick() {
    const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    if (!seconds && preparing) {
      preparing = false;
      render();
      return;
    }
    timer.textContent = seconds
      ? [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':')
      : '时间到';
  }
  function render() {
    clearInterval(interval);
    remaining = null;
    pause.textContent = '暂停';
    content.replaceChildren();
    const card = paper[index];
    progress.hidden = timer.hidden = pause.hidden = !card;
    if (!card) {
      stage.textContent = '模考完成 · 共 ' + paper.length + ' 题';
      next.textContent = '再抽一套';
      for (const q of paper) {
        const link = document.createElement('a');
        link.href = '#' + q.id;
        link.textContent = q.id.toUpperCase() + ' · ' + q.querySelector('.ask').textContent;
        link.onclick = () => dialog.close();
        content.append(link);
      }
    } else {
      progress.value = index + 1;
      const title = document.createElement('h2');
      title.lang = 'en';
      title.textContent = card.querySelector('.ask').textContent;
      content.append(title);
      if (index < 9) {
        stage.textContent = 'Part 1 · 主题 ' + (1 + Math.floor(index / 3)) + '/3 · 第 ' + (index % 3 + 1) + ' 题';
      } else if (index === 9) {
        stage.textContent = preparing ? 'Part 2 · 准备，可记笔记' : 'Part 2 · 陈述 1–2 分钟';
        content.append(card.querySelector('ul').cloneNode(true));
      } else {
        stage.textContent = 'Part 3 · 讨论 ' + (index - 9) + '/' + (paper.length - 10);
      }
      next.textContent = preparing ? '开始陈述' : index === paper.length - 1 ? '完成并复盘' :
        index === 8 ? '进入 Part 2' : index === 9 ? '进入 Part 3' : '下一题';
      // Parts 1 and 3 share one countdown each across all their questions.
      if (index === 0 || index === 9 || index === 10) {
        deadline = Date.now() + (index === 9 ? (preparing ? 60 : 120) : 300) * 1000;
      }
      tick();
      interval = setInterval(tick, 250);
    }
    dialog.scrollTop = 0;
    content.focus({preventScroll:true});
  }

  open.hidden = false;
  open.onclick = () => {
    paper = null;
    stage.textContent = '全套练习 · 约 11–14 分钟';
    progress.hidden = timer.hidden = pause.hidden = true;
    content.replaceChildren();
    for (const line of [
      'Part 1　随机抽 3 个非海外主题，每个主题 3 题，共 5 分钟。',
      'Part 2　抽 1 张题卡，准备 1 分钟后自动开始陈述，限时 2 分钟。',
      'Part 3　围绕同一题卡讨论 3–4 题，共 5 分钟。',
      '答完点下一题。除准备阶段外，时间到只提醒。全程不录音，结束后可查看题库答案。'
    ]) {
      const p = document.createElement('p');
      p.textContent = line;
      content.append(p);
    }
    const ready = topics.length >= 3 && longTurns.length > 0;
    next.disabled = !ready;
    next.textContent = ready ? '抽题并开始' : '配套题目不足';
    dialog.showModal();
    next.focus();
  };
  next.onclick = () => {
    if (!paper || index === paper.length) return draw();
    if (!preparing) index++;
    preparing = index === 9 && !preparing;
    render();
  };
  pause.onclick = () => {
    if (remaining === null) {
      remaining = Math.max(0, deadline - Date.now());
      clearInterval(interval);
      pause.textContent = '继续';
    } else {
      deadline = Date.now() + remaining;
      remaining = null;
      interval = setInterval(tick, 250);
      pause.textContent = '暂停';
    }
    next.disabled = remaining !== null;
  };
  dialog.querySelector('#mock-exit').onclick = () => dialog.close();
  dialog.onclose = () => clearInterval(interval);
})();
