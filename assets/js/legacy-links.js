(() => {
  const query = new URLSearchParams(window.location.search);
  const view = query.get('view');
  const fields = ['post', { categories: 'category', tags: 'tag', archives: 'date' }[view], 'view'];
  const links = document.getElementById('legacy-portal-links').content;
  for (const field of fields.filter(Boolean)) {
    const value = query.get(field);
    if (!value) continue;
    const target = Array.from(links.querySelectorAll(`[data-${field}]`)).find((link) => link.dataset[field] === value);
    if (target) {
      window.location.replace(target.href);
      return;
    }
  }
})();
