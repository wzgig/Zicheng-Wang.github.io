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
<button type="button" id="mock-open" hidden>随机抽题模考</button>
<dialog id="mock" aria-labelledby="mock-title">
<div class="mock-row"><strong id="mock-title">口语模考</strong><button type="button" id="mock-exit">退出</button></div>
<progress aria-label="模考进度"></progress>
<div class="mock-row"><span id="mock-stage"></span><time></time></div>
<div id="mock-content" tabindex="-1"></div>
<div class="mock-row"><button type="button" id="mock-pause">暂停</button><button type="button" id="mock-next"></button></div>
</dialog>
<div class="story-tools" hidden>
<label for="story-select">Part 2 串题</label>
<select id="story-select"><option value="">全部 72 题 · 按题号</option>
{% for item in site.data.ielts_stories.groups %}<option value="{{ item[0] }}">{{ item[0] }} · {{ item[1].title }}（{{ item[1].cards | size }} 题）</option>{% endfor %}
</select>
<label><input type="checkbox" id="changes-only"> 只看改动</label>
</div>
<div class="reader">
<details class="question-index" hidden><summary>题目目录</summary>
<div class="question-filters">
<label for="question-search">搜索当前 Part</label>
<input id="question-search" type="search" placeholder="题号、中文或英文关键词" autocomplete="off">
<label for="answer-filter">答案状态</label>
<select id="answer-filter"><option value="all">全部题目</option><option value="answered">已有答案</option><option value="empty">暂无答案</option></select>
<p class="filter-result" role="status" aria-live="polite"></p>
</div><nav aria-label="题目目录"></nav></details>
<div class="sheets">
{% for group in site.data.ielts_speaking %}
<section id="part{{ group.part }}" aria-label="Part {{ group.part }}">
{% for q in group.questions %}
{% assign variant = site.data.ielts_stories.cards[q.id] %}
<div class="prompt" data-parent="{{ q.parent | downcase }}" data-topic="{{ q.topic | escape }}" data-story="{{ variant.group }}" id="{{ q.id }}" data-answered="{% if variant or q.answer.size > 0 %}true{% else %}false{% endif %}">
<div class="folio"><a href="#{{ q.id }}">{% if q.id contains 'tall' %}Part 3{% else %}{{ q.id | upcase }}{% endif %}</a><span>{{ forloop.index }} / {{ group.questions | size }}</span></div>
<h2 lang="en" class="ask" tabindex="-1">{{ q.question | escape }}</h2>
<p class="cn">{{ q.zh | escape }}</p>
{% if q.cues %}<ul lang="en">{% for cue in q.cues %}<li>{{ cue | escape }}</li>{% endfor %}</ul>{% endif %}
{% if variant %}
{% assign story = site.data.ielts_stories.groups[variant.group] %}
<div class="story-guide">
<strong>{{ variant.group }} · {{ story.title }}</strong>
<nav aria-label="同组题目">{% for sibling in story.cards %}<a href="#{{ sibling }}" {% if sibling == q.id %}aria-current="true"{% endif %}>{{ sibling | remove: 'p2-' }}</a>{% endfor %}</nav>
<div>{{ story.path }}</div>
<div class="focus-line">本题重点 · {{ variant.focus }}</div>
</div>
<details open class="story-answer"><summary>英文串题版 · 练习设定</summary>
<div lang="en"><small>换开头</small><p>{{ variant.start[0] | escape }}</p>
<div class="shared"><small>共用段</small>{% for line in story.body %}<p>{{ line[0] | escape }}</p>{% endfor %}</div>
<small>换收尾</small><p>{{ variant.end[0] | escape }}</p></div></details>
<details class="story-answer"><summary>中文串题版</summary>
<div lang="zh-CN"><small>换开头</small><p>{{ variant.start[1] | escape }}</p>
<div class="shared"><small>共用段</small>{% for line in story.body %}<p>{{ line[1] | escape }}</p>{% endfor %}</div>
<small>换收尾</small><p>{{ variant.end[1] | escape }}</p></div></details>
{% endif %}
<div class="original-answer">
{% if q.practice %}<small>手表话题 · 练习设定</small>{% endif %}
{% if q.answer.size > 0 %}
<details{% unless variant %} open{% endunless %}><summary>英文{% if variant %}原稿{% endif %}</summary><div lang="en">{% for line in q.answer %}<p>{{ line | escape }}</p>{% endfor %}</div></details>
{% if q.short %}<details><summary>英文短版</summary><div lang="en">{% for line in q.short %}<p>{{ line | escape }}</p>{% endfor %}</div></details>{% endif %}
{% if q.translation.size > 0 %}
<details><summary>中文{% if variant %}原稿{% endif %}</summary><div lang="zh-CN">{% for line in q.translation %}<p>{{ line | escape }}</p>{% endfor %}</div></details>
{% endif %}
{% elsif variant == nil %}<p class="empty-answer">暂无答案</p>{% endif %}
</div>
</div>
{% endfor %}
</section>
{% endfor %}
<nav class="pager-ielts" aria-label="切换题目" hidden><a>← 上一题</a><a>下一题 →</a></nav>
</div>
</div>
</div>
