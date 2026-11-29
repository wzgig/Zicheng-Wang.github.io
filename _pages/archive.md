---
layout: page
title: 归档
permalink: /archive/
nav: true
nav_order: 2
---

<nav aria-label="归档目录">
  <a href="#categories">分类</a> · <a href="#tags">标签</a> · <a href="#months">月份</a>
</nav>

<h2 id="categories">分类</h2>
<ul>
  {% assign categories = site.categories | sort %}
  {% for category in categories %}
    <li><a href="{{ category[0] | slugify | prepend: '/blog/category/' | append: '/' | relative_url }}">{{ category[0] | escape }}</a> ({{ category[1].size }})</li>
  {% endfor %}
</ul>

<h2 id="tags">标签</h2>
<ul>
  {% assign tags = site.tags | sort %}
  {% for tag in tags %}
    <li><a href="{{ tag[0] | slugify | prepend: '/blog/tag/' | append: '/' | relative_url }}">{{ tag[0] | escape }}</a> ({{ tag[1].size }})</li>
  {% endfor %}
</ul>

<h2 id="months">月份</h2>
{% assign months = site.posts | group_by_exp: 'post', "post.date | date: '%Y-%m'" %}
{% for month in months %}
  <h3 id="{{ month.name }}">{{ month.name }}</h3>
  <ul>
    {% for post in month.items %}
      <li><time datetime="{{ post.date | date: '%Y-%m-%d' }}">{{ post.date | date: '%Y-%m-%d' }}</time>
        <a href="{{ post.url | relative_url }}">{{ post.title | escape }}</a></li>
    {% endfor %}
  </ul>
{% endfor %}
