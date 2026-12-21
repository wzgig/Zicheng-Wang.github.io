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
  const blind = document.createElement('button');
  blind.type = 'button';
  blind.className = 'blind-toggle';
  const reveal = document.createElement('button');
  reveal.type = 'button';
  reveal.className = 'reveal-answer';
  let practicing = false;
  function resetView(card) {
    blind.textContent = practicing ? '退出自答' : '先自己答';
    blind.setAttribute('aria-pressed', String(practicing));
    root.classList.toggle('blind', practicing);
    root.classList.remove('revealed');
    reveal.textContent = '查看译文与答案';
    reveal.hidden = !practicing;
    (card.querySelector(':scope > ul') || card.querySelector('.ask')).after(reveal);
  }
  blind.onclick = () => {
    practicing = !practicing;
    resetView(cards.find(c => !c.hidden));
  };
  reveal.onclick = () => {
    const visible = root.classList.toggle('revealed');
    reveal.textContent = visible ? '再次遮住' : '查看译文与答案';
  };
  root.querySelector('#mock-open').before(blind);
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
    updatePager(cards.find(c => !c.hidden));
    filterResult.textContent = count ? `显示 ${count} 道题` : '没有匹配的题目，请更换关键词或答案状态。';
  }
  const cardIndices = new Map(cards.map((card,i) => [card,i]));
  function updatePager(card) {
    const filtered = search.value.trim() || answerFilter.value !== 'all';
    const sequence = select.value
      ? [...card.querySelectorAll('.story-guide a')].map(a => document.getElementById(a.hash.slice(1)))
      : cards;
    const order = filtered ? sequence.filter(c => !entries[cardIndices.get(c)].hidden) : sequence;
    const pos = order.indexOf(card);
    for (const [link, next] of [[pager.firstElementChild, order[pos-1]], [pager.lastElementChild, order[pos+1]]]) {
      if (next) link.href = '#' + next.id;
      else link.removeAttribute('href');
    }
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
    resetView(card);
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

  const make = (tag, text, cls) => {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  };
  const bar = make('div', '', 'practice-bar');
  open.before(bar);
  const drill = make('button', '练当前题');
  const recent = make('button', '上次复盘');
  recent.hidden = true;
  bar.append(open, drill, document.querySelector('.blind-toggle'), recent);
  const flag = make('button', '标记重练');
  pause.after(flag);
  const exit = dialog.querySelector('#mock-exit');
  const clock = ms => {
    const seconds = Math.ceil(Math.max(0, ms) / 1000);
    return [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':');
  };
  const part = q => Number(q.id[1]);
  const meaning = q => q.querySelector('.ask').textContent;
  // The first five bank topics cover work/studies, home and local area.
  const groups = topics.filter(g => /^p1-t0[1-5]$/.test(g[0].dataset.parent));
  const other = topics.filter(g => !groups.includes(g));
  let paper, index, preparing, deadline, interval, pausedAt, started, runs, strict, running, last;
  let profile = 'study';
  let mode = 'guide';
  let scope = 'full';
  let current;
  const notes = make('textarea');
  notes.placeholder = '记几个关键词，陈述时仍可查看';
  notes.setAttribute('aria-label', 'Part 2 临时笔记');
  notes.rows = 2;
  notes.maxLength = 800;
  notes.autocomplete = 'off';
  notes.spellcheck = false;
  const setup = make('div');
  setup.innerHTML = `
    <label>练习范围<select id="mock-scope">
      <option value="full">完整模考 · Part 1–3</option>
      <option value="intro">Part 1 · 三组问答</option>
      <option value="pair">Part 2 + 3 · 同主题练习</option>
      <option value="one">只练当前题</option>
    </select></label>
    <label>工作或学习话题<select id="mock-profile"><option value="study">在读学生</option><option value="work">在职人士</option></select></label>
    <label>时间到后<select id="mock-mode"><option value="guide">提醒我，手动继续</option><option value="strict">自动进入下一部分</option></select></label>
    <div class="outline-plan"></div>
    <small>题量为本站练习设置。全程不录音，笔记仅本轮可见。</small>`;
  const range = setup.querySelector('#mock-scope');
  const role = setup.querySelector('#mock-profile');
  const timing = setup.querySelector('#mock-mode');
  const plan = setup.querySelector('.outline-plan');
  const parentsById = new Map([...document.querySelectorAll('#part2 .prompt')].map(q => [q.id,q]));
  const topicCard = q => part(q) === 2 ? q : parentsById.get(q.dataset.parent);
  const paired = q => q?.querySelector('ul') && followups.get(q.id)?.length > 0;
  const drawIntro = () => {
    const [first] = sample(groups, 1);
    let intro;
    if (first[0].dataset.parent === 'p1-t01') {
      const branch = first.filter(q => {
        const n = Number(q.id.slice(3));
        return profile === 'study' ? n >= 2 && n <= 13 : n >= 14;
      });
      intro = [first[0], ...sample(branch, 2)];
    } else intro = sample(first, 3);
    return [...intro, ...sample(other, 2).flatMap(group => sample(group, 3))];
  };
  function draw() {
    if (scope === 'one') return start([current]);
    const questions = scope === 'pair' ? [] : drawIntro();
    if (scope !== 'intro') {
      const q = scope === 'pair' && paired(topicCard(current))
        ? topicCard(current) : sample(longTurns, 1)[0];
      const pool = followups.get(q.id);
      const selected = sample(pool, pool.length >= 4 && Math.random() < .5 ? 4 : Math.min(pool.length,3));
      // Preserve the source order so questions that refer back to an idea come later.
      questions.push(q,...pool.filter(item => selected.includes(item)));
    }
    start(questions);
  }
  function idle() {
    running = false;
    clearInterval(interval);
    pausedAt = null;
    next.disabled = false;
    timer.hidden = progress.hidden = pause.hidden = flag.hidden = true;
    content.replaceChildren();
    dialog.scrollTop = 0;
    exit.textContent = '关闭';
  }
  function describe() {
    scope = range.value;
    const intro = scope === 'full' || scope === 'intro';
    role.parentElement.hidden = !intro;
    plan.replaceChildren();
    const line = (name, text) => {
      const p = make('p');
      p.append(make('strong',name), make('span',text));
      plan.append(p);
    };
    if (intro) line('Part 1','5 分钟 · 从日常话题开始，3 组各 3 题，排除海外题。');
    if (scope === 'one') {
      line(current.id.toUpperCase(), part(current) === 2 ? '准备 1 分钟后自动开始，陈述 1–2 分钟。' :
        part(current) === 1 ? '单题建议 30 秒，直接回答并补充一个细节。' : '单题建议 75 秒，给出观点、理由和例子。');
      if (part(current) === 2 && !current.querySelector('ul')) line('提示','题库未收录这道题的提示点。');
    } else if (scope !== 'intro') {
      line('Part 2','准备 1 分钟后自动开始，陈述 1–2 分钟。');
      const parent = topicCard(current);
      const size = scope === 'pair' && paired(parent) ? followups.get(parent.id).length : 4;
      line('Part 3','5 分钟 · 围绕同一话题讨论 ' + (size < 4 ? size : '3–4') + ' 题。');
    }
    const parent = topicCard(current);
    stage.textContent = scope === 'full' ? '全套练习 · 约 11–14 分钟' :
      scope === 'pair' ? (paired(parent) ? '指定题卡 · ' + parent.id.toUpperCase() : '随机抽取配套完整的题卡') :
      scope === 'intro' ? '日常问答' : '单题练习';
    next.textContent = scope === 'one' ? '开始练习' : '抽题并开始';
    next.disabled = (intro && (!groups.length || other.length < 2)) ||
      (['full','pair'].includes(scope) && !longTurns.length);
  }
  range.onchange = describe;
  function configure(single) {
    idle();
    current = document.querySelector('#practice .prompt:not([hidden])');
    range.value = single ? 'one' : 'full';
    role.value = profile;
    timing.value = mode;
    content.append(setup);
    describe();
    next.onclick = () => {
      profile = role.value;
      mode = timing.value;
      draw();
    };
    if (!dialog.open) dialog.showModal();
    next.focus();
  }

  function start(questions) {
    paper = questions;
    strict = mode === 'strict';
    runs = paper.map(q => ({q,marked:false,ms:null,prep:0}));
    index = 0;
    notes.value = '';
    running = true;
    exit.textContent = '结束';
    next.onclick = () => advance(false);
    progress.max = paper.length;
    progress.hidden = timer.hidden = pause.hidden = flag.hidden = false;
    enter(true);
  }
  function enter(newPart) {
    const q = paper[index];
    started = Date.now();
    preparing = part(q) === 2;
    if (newPart) {
      const seconds = preparing ? 60 : paper.length > 1 ? 300 : part(q) === 1 ? 30 : 75;
      deadline = started + seconds * 1000;
    }
    render();
  }
  function tick() {
    const left = deadline - Date.now();
    if (left <= 0 && (preparing || strict)) return advance(true);
    const value = left > 0 ? clock(left) : '超时 ' + clock(-left);
    if (timer.textContent !== value) timer.textContent = value;
    timer.classList.toggle('urgent',left <= 10000);
  }
  function advance(expired) {
    if (!running || pausedAt !== null) return;
    clearInterval(interval);
    const now = Date.now();
    expired ||= now >= deadline && (strict || preparing);
    const end = expired ? Math.min(now,deadline) : now;
    const run = runs[index];
    if (preparing) {
      run.prep = Math.max(0,end - started);
      preparing = false;
      started = now;
      deadline = now + 120000;
      render();
      return;
    }
    run.ms = Math.max(0,end - started);
    const section = part(run.q);
    index++;
    if (expired) while (index < paper.length && part(paper[index]) === section) index++;
    if (section === 2) notes.value = '';
    if (index === paper.length) return finish();
    enter(section !== part(paper[index]));
  }
  function markLabel() {
    flag.setAttribute('aria-pressed',String(runs[index].marked));
    flag.textContent = runs[index].marked ? '已标记' : '标记重练';
  }
  flag.onclick = () => { runs[index].marked = !runs[index].marked; markLabel(); };
  function render() {
    clearInterval(interval);
    pause.textContent = '暂停';
    next.disabled = false;
    const q = paper[index];
    const n = part(q);
    progress.value = index + 1;
    markLabel();
    const section = paper.filter(item => part(item) === n);
    const pos = section.indexOf(q);
    const title = make('h2',meaning(q));
    title.lang = 'en';
    content.replaceChildren(title);
    if (n === 2) {
      const cues = q.querySelector('ul');
      if (cues) content.append(cues.cloneNode(true));
      notes.readOnly = !preparing;
      if (preparing || notes.value) content.append(notes);
      stage.textContent = preparing ? 'Part 2 · 准备' : 'Part 2 · 陈述 1–2 分钟';
    } else {
      stage.textContent = paper.length === 1 ? 'Part ' + n + ' · 单题' : n === 1 && section.length === 9 ?
        'Part 1 · 主题 ' + (1+Math.floor(pos/3)) + '/3 · 第 ' + (1+pos%3) + ' 题' :
        'Part ' + n + ' · 第 ' + (pos+1) + '/' + section.length;
    }
    next.textContent = preparing ? '开始陈述' : index === paper.length-1 ? '完成并复盘' :
      part(paper[index+1]) !== n ? '进入 Part ' + part(paper[index+1]) : '下一题';
    dialog.scrollTop = 0;
    content.focus({preventScroll:true});
    interval = setInterval(tick,200);
    tick();
  }
  pause.onclick = () => {
    if (pausedAt === null) {
      pausedAt = Date.now();
      clearInterval(interval);
      pause.textContent = '继续';
    } else {
      const delta = Date.now()-pausedAt;
      deadline += delta;
      started += delta;
      pausedAt = null;
      pause.textContent = '暂停';
      interval = setInterval(tick,200);
    }
    next.disabled = notes.disabled = pausedAt !== null;
  };
  function finish() {
    notes.value = '';
    notes.disabled = false;
    last = runs;
    recent.hidden = false;
    review();
  }
  function review() {
    idle();
    if (!dialog.open) dialog.showModal();
    const total = last.reduce((sum,r)=>sum + r.prep + (r.ms || 0),0);
    stage.textContent = '复盘 · 已练 ' + last.filter(r=>r.ms !== null).length + '/' + last.length + ' 题 · ' + clock(total);
    content.append(make('small','计时含读题和准备，不含暂停。点击题目对照答案，本页保留最近一次复盘。'));
    const checklist = make('details','','self-check');
    checklist.append(make('summary','按四项评分标准自查'));
    for (const item of [
      '流利与连贯 · 有没有因找词反复停顿？理由和例子是否连得起来？',
      '词汇 · 能否换个说法表达同一意思？搭配是否自然？',
      '语法 · 时态、单复数是否准确？能否自然地使用从句？',
      '发音 · 重音和停顿能否帮助听者理解？哪些词要再练？'
    ]) checklist.append(make('p',item));
    content.append(checklist);
    const retry = make('button','重练标记题');
    const update = () => {
      const count = last.filter(r=>r.marked).length;
      retry.hidden = !count;
      retry.textContent = '重练标记题（' + count + '）';
    };
    update();
    retry.onclick = () => start(last.filter(r=>r.marked).map(r=>r.q));
    const again = make('button','再练原题');
    again.onclick = () => start(last.map(r=>r.q));
    const actions = make('div','','retry-row');
    actions.append(again,retry);
    content.append(actions);
    for (const r of last) {
      const row = make('div','','review-item');
      const link = make('a');
      link.href = '#' + r.q.id;
      link.onclick = () => {
        dialog.close();
        const toggle = document.querySelector('.blind-toggle');
        if (toggle.getAttribute('aria-pressed') === 'true') toggle.click();
      };
      const short = part(r.q) === 2 && r.ms !== null && r.ms < 60000;
      const info = r.ms === null ? (r.prep ? '准备 ' + clock(r.prep) + ' · 未陈述' : '未作答') : (r.prep ? '准备 ' + clock(r.prep) + ' · 陈述 ' : '') + clock(r.ms);
      link.append(make('small',r.q.id.toUpperCase() + ' · ' + info + (short ? ' · 不足 1 分钟' : '')),
        make('span',meaning(r.q)));
      link.lastChild.lang = 'en';
      const mark = make('button');
      const paint = () => {
        mark.textContent = r.marked ? '已标记' : '标记';
        mark.setAttribute('aria-pressed',String(r.marked));
        mark.setAttribute('aria-label','标记重练 ' + r.q.id);
      };
      mark.onclick = () => {r.marked = !r.marked; paint(); update();};
      paint();
      row.append(link,mark);
      content.append(row);
    }
    next.textContent = '重新选题';
    next.onclick = () => configure(false);
    content.focus({preventScroll:true});
  }
  function leave() {
    if (!running) return dialog.close();
    const before = Date.now();
    const done = confirm('结束本轮并查看复盘？未练的题会单独标出。');
    if (pausedAt === null) {
      const delta = Date.now() - before;
      started += delta;
      deadline += delta;
    }
    if (!done) return;
    const elapsed = Math.max(0,(pausedAt ?? Date.now()) - started);
    if (preparing) runs[index].prep = elapsed;
    else runs[index].ms = elapsed;
    finish();
  }
  exit.onclick = leave;
  dialog.oncancel = e => { e.preventDefault(); leave(); };
  dialog.onclose = () => { if (!dialog.open) clearInterval(interval); };
  open.hidden = false;
  open.onclick = () => configure(false);
  drill.onclick = () => configure(true);
  recent.onclick = review;
})();