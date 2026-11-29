---
layout: about
title: 首页
permalink: /
subtitle: "中国 · 你的城市"
profile:
  align: right
  image: profile-placeholder.png
  image_circular: true
---

一个持续学习、保持好奇的人。

{% for link in site.data.profile_links -%}
  <a href="{{ link.url | escape }}">{{ link.label | escape }}</a>{% unless forloop.last %} · {% endunless %}
{%- endfor %}

{% include portal-latest.liquid %}

[查看全部文章]({{ '/blog/' | relative_url }})

{% include portal-legacy-links.liquid %}
