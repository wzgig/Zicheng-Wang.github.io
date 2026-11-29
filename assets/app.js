(() => {
  const { profile = {}, posts: entries = [] } = window.SITE_DATA || {};
  const posts = [...entries].sort((a, b) => b.date.localeCompare(a.date));
  const pageSize = 10;
  const params = new URLSearchParams(location.search);
  const $ = (id) => document.getElementById(id);
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
  const collator = new Intl.Collator('zh-Hans-u-co-pinyin');
  const period = (post) => post.date.slice(0, 7);
  const periodLabel = (month) => new Intl.DateTimeFormat('zh-CN', {
    month: 'long', timeZone: 'UTC'
  }).format(new Date(`${month}-01T00:00:00Z`)) + ' ' + month.slice(0, 4);

  function groupPosts(keysForPost) {
    const groups = new Map();
    for (const post of posts) {
      for (const key of keysForPost(post)) {
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(post);
      }
    }
    return groups;
  }

  const categories = groupPosts((post) => [post.category]);
  const tags = groupPosts((post) => new Set(post.tags || []));
  const months = groupPosts((post) => [period(post)]);
  const years = groupPosts((post) => [post.date.slice(0, 4)]);
  const sortedGroups = (groups) => [...groups].sort(([a], [b]) => collator.compare(a, b));

  const href = (values) => esc('?' + new URLSearchParams(values).toString());
  const categoryUrl = (name) => href({ view: 'categories', category: name });
  const tagUrl = (name) => href({ view: 'tags', tag: name });
  const archiveUrl = (month) => href({ view: 'archives', date: month });
  const postKey = (post) => `${post.date}-${post.title}`;

  function resourceUrl(value) {
    if (!value || value === '#') return '';
    try {
      const target = new URL(value, document.baseURI);
      return ['https:', 'http:', 'file:'].includes(target.protocol) ? esc(value) : '';
    } catch {
      return '';
    }
  }

  const postUrl = (post) => resourceUrl(post.url) || href({ post: postKey(post) });
  const row = (target, name, count) => `<li><a class="menu-row" href="${target}"><span>${esc(name)}</span><span class="count">${esc(count)}</span></a></li>`;
  const categoryRows = sortedGroups(categories).map(([name, items]) => row(categoryUrl(name), name, items.length)).join('');
  const tagRows = sortedGroups(tags);
  const tagIndex = tagRows.map(([tag, items]) => `<a href="${tagUrl(tag)}"><span>${esc(tag)}</span><span>${items.length}</span></a>`).join('');

  const name = profile.name || '你的名字';
  $('profileName').textContent = name;
  $('footerName').textContent = name;
  $('profileBio').textContent = profile.bio || '';
  $('profileLocation').textContent = profile.location || '';
  $('avatar').textContent = profile.initials || '个人';
  const avatar = resourceUrl(profile.avatar);
  if (avatar) {
    $('avatar').innerHTML = `<img src="${avatar}" alt="">`;
  }

  for (const id of ['githubLink', 'githubHeader', 'githubFooter']) {
    const github = resourceUrl(profile.github);
    if (github) $(id).setAttribute('href', profile.github);
    else $(id).hidden = true;
  }

  $('year').textContent = new Date().getFullYear();
  $('postStat').textContent = posts.length;
  $('categoryStat').textContent = categories.size;
  $('tagStat').textContent = tags.size;
  $('categoryList').innerHTML = categoryRows;
  $('linkList').innerHTML = (profile.links || []).map((link) => {
    const target = resourceUrl(link.url);
    if (!target) return '';
    return `<li><a class="menu-row" href="${target}" target="_blank" rel="noopener">
      <span>${esc(link.label)}</span><span class="count">${esc(link.hint || '')}</span>
    </a></li>`;
  }).join('');
  $('tagCloud').innerHTML = tagRows.map(([tag, items]) =>
    `<a href="${tagUrl(tag)}" style="font-size:${11 + Math.min(items.length, 5) * 1.8}px">${esc(tag)}</a>`
  ).join(' ');
  $('tagIndexList').innerHTML = tagIndex;
  $('latestList').innerHTML = posts.slice(0, 5).map((post) => `<article>
    <time datetime="${esc(post.date)}">${esc(post.date)}</time>
    <a href="${postUrl(post)}">${esc(post.title)}</a>
    <small><a href="${categoryUrl(post.category)}">${esc(post.category)}</a></small>
  </article>`).join('');
  $('archiveList').innerHTML = [...months].map(([month, items]) =>
    row(archiveUrl(month), periodLabel(month), items.length)
  ).join('');

  const empty = '<section class="card"><p class="card-content empty">没有找到匹配的文章。</p></section>';

  function article(post, detail = false) {
    const duration = post.words > 0 && post.words < 40 ? '几秒' : `${Number(post.minutes) || 1} 分钟`;
    const title = detail ? esc(post.title) : `<a href="${postUrl(post)}">${esc(post.title)}</a>`;
    const heading = detail ? 'h1' : 'h2';
    const end = detail
      ? `<p class="article-note">这篇示例目前仅有摘要。</p>
         <div class="tag-index-list">${(post.tags || []).map((tag) => `<a href="${tagUrl(tag)}"><span>${esc(tag)}</span></a>`).join('')}</div>`
      : `<a class="read-more" href="${postUrl(post)}" aria-label="阅读更多：${esc(post.title)}">阅读更多</a>`;
    return `<article class="card card-content article-card">
      <div class="article-meta">
        <time datetime="${esc(post.date)}">${esc(post.date)}</time>
        <a href="${categoryUrl(post.category)}">${esc(post.category)}</a>
        <span>${duration} 读完 (大约 ${Number(post.words) || 0} 个字)</span>
      </div>
      <${heading} class="article-title">${title}</${heading}>
      <div class="summary"><p><strong>首页摘要：</strong></p><p>${esc(post.summary)}</p></div>
      ${end}
    </article>`;
  }

  function collection(title, content) {
    return `<section class="card card-content"><h1 class="view-title">${esc(title)}</h1>${content}</section>`;
  }

  function showPosts(items, title) {
    $('pagination').hidden = true;
    $('pagination').innerHTML = '';
    const requested = Number.parseInt(params.get('page'), 10) || 1;
    const pages = Math.ceil(items.length / pageSize);
    const page = Math.max(1, Math.min(pages, requested));
    const pageLink = (number) => {
      const query = new URLSearchParams(params);
      query.set('page', number);
      return href(query);
    };
    const list = items.slice((page - 1) * pageSize, page * pageSize).map((post) => article(post));
    if (pages > 1) {
      const controls = [];
      if (page > 1) controls.push(`<a rel="prev" href="${pageLink(page - 1)}">上一页</a>`);
      for (let number = 1; number <= pages; number += 1) {
        controls.push(number === page
          ? `<span aria-current="page">${number}</span>`
          : `<a href="${pageLink(number)}">${number}</a>`);
      }
      if (page < pages) controls.push(`<a rel="next" href="${pageLink(page + 1)}">下一页</a>`);
      $('pagination').innerHTML = controls.join('');
      $('pagination').hidden = false;
    }
    const heading = title ? collection(title, '') : '<h1 class="sr-only">文章</h1>';
    return heading + (list.length ? list.join('') : empty);
  }

  function timeline(items) {
    return `<ul class="timeline-list">${items.map((post) => `<li>
      <time datetime="${esc(post.date)}">${esc(post.date)}</time><a href="${postUrl(post)}">${esc(post.title)}</a>
    </li>`).join('')}</ul>`;
  }

  function render() {
    const view = params.get('view') || '';
    const archive = params.get('date');
    const category = params.get('category');
    const tag = params.get('tag');
    const postId = params.get('post');
    const active = document.querySelector('[data-view][aria-current]');
    active?.removeAttribute('aria-current');
    if (!postId) {
      [...document.querySelectorAll('[data-view]')].find((link) => link.dataset.view === view)?.setAttribute('aria-current', 'page');
    }

    if (postId) {
      const post = posts.find((item) => postKey(item) === postId);
      if (post) document.title = `${post.title} · 个人主页`;
      return post ? article(post, true) : empty;
    }
    if (view === 'archives') {
      if (archive) {
        const items = months.get(archive) || years.get(archive);
        const title = months.has(archive) ? periodLabel(archive) : archive;
        return collection(title, items ? timeline(items) : '<p class="empty">这个时段没有文章。</p>');
      }
      const sections = [...years].map(([year, items]) => `<h2 class="archive-year">${esc(year)}</h2>${timeline(items)}`).join('');
      return collection('归档', sections || '<p class="empty">暂无归档。</p>');
    }
    if (view === 'categories') {
      return category ? showPosts(categories.get(category) || [], category) : collection('分类', `<ul class="category-list">${categoryRows}</ul>`);
    }
    if (view === 'tags') {
      return tag ? showPosts(tags.get(tag) || [], tag) : collection('标签', `<div class="tag-index-list">${tagIndex}</div>`);
    }
    if (view === 'about') {
      return collection('关于我', `<h2 class="archive-year">${esc(name)}</h2><p>${esc(profile.bio)}</p><p>${esc(profile.location)}</p>`);
    }
    return showPosts(posts);
  }

  $('postList').innerHTML = render();

  const search = $('searchPanel');
  const searchInput = $('searchInput');
  const searchToggle = $('searchToggle');

  function searchResults() {
    const query = searchInput.value.trim().toLowerCase();
    const matches = (value) => String(value || '').toLowerCase().includes(query);
    const results = posts.filter((post) => [post.title, post.summary, post.category, ...(post.tags || [])].some(matches));
    const articles = results.slice(0, 10).map((post) => `<a href="${postUrl(post)}"><span>${esc(post.title)}</span><small>${esc(post.summary)}</small></a>`).join('');
    const groupLinks = (groups, toUrl) => sortedGroups(groups).filter(([label]) => matches(label)).slice(0, 5)
      .map(([label]) => `<a href="${toUrl(label)}">${esc(label)}</a>`).join('');
    const groups = [
      ['文章', articles],
      ['分类', groupLinks(categories, categoryUrl)],
      ['标签', groupLinks(tags, tagUrl)]
    ];
    $('searchResults').innerHTML = groups.filter(([, items]) => items)
      .map(([title, items]) => `<section><h2>${title}</h2>${items}</section>`).join('')
      || '<p class="empty">没有找到匹配的文章。</p>';
  }

  searchToggle.addEventListener('click', () => {
    searchResults();
    search.showModal();
    searchToggle.setAttribute('aria-expanded', 'true');
  });
  $('searchClose').addEventListener('click', () => search.close());
  search.addEventListener('close', () => searchToggle.setAttribute('aria-expanded', 'false'));
  search.addEventListener('click', (event) => {
    if (event.target === search) search.close();
  });
  searchInput.addEventListener('input', searchResults);
  searchInput.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      search.close();
    } else if (event.key === 'Enter') {
      $('searchResults').querySelector('a')?.click();
    }
  });

  const backToTop = $('backToTop');
  const updateBackToTop = () => { backToTop.hidden = window.scrollY < 500; };
  backToTop.addEventListener('click', () => window.scrollTo({
    top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
  }));
  window.addEventListener('scroll', updateBackToTop, { passive: true });
  updateBackToTop();
})();
