---
layout: post
title: 雅思作文
date: 2026-12-20 00:00:00 +0800
lang: zh-CN
description: IELTS Writing Task 2 · 12 个写作主题、论证思路与示范段落
tags: [ielts, writing]
categories: [english-learning]
related_posts: false
---

{% assign topics = site.data.ielts_writing %}
<link rel="stylesheet" href="{{ '/assets/css/ielts-writing.css' | relative_url }}">

<div class="writing-guide" lang="zh-CN" markdown="0">
  <div class="writing-reader">
    <nav id="writing-contents" class="writing-index" aria-labelledby="writing-index-title" tabindex="-1">
      <h2 id="writing-index-title">主题目录</h2>
      <ol>
        {% for topic in topics %}
        <li><a href="#{{ topic.slug }}"><span aria-hidden="true">{{ topic.day }}</span>{{ topic.title | escape }}</a></li>
        {% endfor %}
      </ol>
    </nav>

    <div class="writing-lessons">
      {% for topic in topics %}
      <section class="writing-lesson" id="{{ topic.slug }}" aria-labelledby="{{ topic.slug }}-title" tabindex="-1">
        <header class="writing-topic">
          <span class="writing-day" lang="en">Day {{ topic.day }}</span>
          <h2 id="{{ topic.slug }}-title">{{ topic.title | escape }}</h2>
          <p lang="en">{{ topic.en | escape }}</p>
        </header>

        <div class="writing-prompt">
          <h3>练习题 <span>{{ topic.type | escape }}</span></h3>
          <p lang="en">{{ topic.question | escape }}</p>
          <p>{{ topic.zh | escape }}</p>
        </div>

        <h3>审题与构思</h3>
        <p>{{ topic.plan | escape }}</p>

        <details class="writing-fold">
          <summary>论证角度与词汇 <span>{{ topic.ideas.size }} 组</span></summary>
          <dl class="writing-ideas">
            {% for idea in topic.ideas %}
            <div>
              <dt>{{ idea.name | escape }}</dt>
              <dd>{{ idea.reason | escape }}<span lang="en">{{ idea.phrase | escape }}</span></dd>
            </div>
            {% endfor %}
          </dl>
        </details>

        <details class="writing-fold">
          <summary>论证句型 <span>{{ topic.patterns.size }} 组</span></summary>
          <dl class="writing-patterns">
            {% for pattern in topic.patterns %}
            <div>
              <dt>{{ pattern.name | escape }}</dt>
              <dd lang="en">{{ pattern.example | escape }}</dd>
            </div>
            {% endfor %}
          </dl>
        </details>

        <details class="writing-fold writing-model">
          <summary>示范主体段与思路</summary>
          <div class="writing-model-body">
            <h4>{{ topic.modelTitle | escape }}</h4>
            <p>{{ topic.logic | escape }}</p>
            <p lang="en">{{ topic.model | escape }}</p>
          </div>
        </details>

        <nav class="writing-steps" aria-label="{{ topic.title | escape }}主题导航">
          <a href="#writing-contents">返回目录</a>
          {% unless forloop.last %}
          {% assign next_index = forloop.index %}
          {% assign next_topic = topics[next_index] %}
          <a href="#{{ next_topic.slug }}">下一主题 · {{ next_topic.title | escape }}</a>
          {% endunless %}
        </nav>
      </section>
      {% endfor %}
    </div>
  </div>
</div>
