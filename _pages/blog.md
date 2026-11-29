---
layout: page
title: 博客
permalink: /blog/
nav: true
nav_order: 1
pagination:
  enabled: true
  collection: posts
  permalink: /page/:num/
  per_page: 5
  sort_field: date
  sort_reverse: true
---

<ul class="post-list">
  {% for post in paginator.posts %}
    <li>
      <h2><a class="post-title" href="{{ post.url | relative_url }}">{{ post.title | escape }}</a></h2>
      <p class="post-meta">
        <time datetime="{{ post.date | date: '%Y-%m-%d' }}">{{ post.date | date: '%Y-%m-%d' }}</time>
        {% for category in post.categories %}
          · <a href="{{ category | slugify | prepend: '/blog/category/' | append: '/' | relative_url }}">{{ category | escape }}</a>
        {% endfor %}
      </p>
      <p>{{ post.description | escape }}</p>
    </li>
  {% endfor %}
</ul>

{% include pagination.liquid %}
