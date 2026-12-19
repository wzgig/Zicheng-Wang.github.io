---
layout: post
title: 雅思口语
date: 2026-12-19 00:00:00 +0800
lang: zh-CN
description: Part 1 · Part 2 · Part 3
tags: [ielts, speaking]
categories: [english-learning]
related_posts: false
---

<link rel="stylesheet" href="{{ '/assets/css/ielts-speaking.css' | relative_url }}?v={{ site.time | date: '%s' }}">
<script defer src="{{ '/assets/js/ielts-speaking.js' | relative_url }}?v={{ site.time | date: '%s' }}"></script>

<div class="ielts-note" id="practice">
<nav class="parts" aria-label="口语部分">
{% for group in site.data.ielts_speaking %}
<a href="#part{{ group.part }}">Part {{ group.part }} <small>{{ group.questions | size }}</small></a>
{% endfor %}
</nav>
<div class="reader">
<details class="question-index" hidden><summary>题目目录</summary><nav aria-label="题目目录"></nav></details>
<div class="sheets">
{% for group in site.data.ielts_speaking %}
<section id="part{{ group.part }}" aria-label="Part {{ group.part }}">
{% for q in group.questions %}
<div class="prompt" id="{{ q.id }}">
<div class="folio"><a href="#{{ q.id }}">{% if q.id contains 'tall' %}Part 3{% else %}{{ q.id | upcase }}{% endif %}</a><span>{{ forloop.index }} / {{ group.questions | size }}</span></div>
<h2 lang="en" class="ask" tabindex="-1">{{ q.question | escape }}</h2>
<p class="cn">{{ q.zh | escape }}</p>
{% if q.cues %}<ul lang="en">{% for cue in q.cues %}<li>{{ cue | escape }}</li>{% endfor %}</ul>{% endif %}
<details open><summary>英文</summary><div lang="en">{% for line in q.answer %}<p>{{ line | escape }}</p>{% endfor %}</div></details>
{% if q.short %}<details><summary>英文短版</summary><div lang="en">{% for line in q.short %}<p>{{ line | escape }}</p>{% endfor %}</div></details>{% endif %}
<details><summary>中文</summary><div lang="zh-CN">{% for line in q.translation %}<p>{{ line | escape }}</p>{% endfor %}</div></details>
</div>
{% endfor %}
</section>
{% endfor %}
<nav class="pager-ielts" aria-label="切换题目" hidden><a>← 上一题</a><a>下一题 →</a></nav>
</div>
</div>
</div>
