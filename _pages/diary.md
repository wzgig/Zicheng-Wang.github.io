---
layout: page
title: Diary
permalink: /blog/diary/
---

<p><a href="{{ '/blog/' | relative_url }}">Back to Blog</a></p>

{% assign entries = site.categories.diary %}
{% if entries and entries.size > 0 %}
  <ul class="post-list">
    {% for entry in entries %}
      <li>
        <h2 class="h4"><a href="{{ entry.url | relative_url }}">{{ entry.title | escape }}</a></h2>
        <time class="post-meta" datetime="{{ entry.date | date_to_xmlschema }}">{{ entry.date | date: '%B %d, %Y' }}</time>
      </li>
    {% endfor %}
  </ul>
{% else %}
  <p>No diary entries have been published yet.</p>
{% endif %}
