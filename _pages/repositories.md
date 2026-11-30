---
layout: page
permalink: /repositories/
title: repositories
description: Public GitHub repositories for research, coursework, tools, and personal projects.
nav: true
nav_order: 4
---

[Browse all repositories](#all-repositories)

{% if site.data.repositories.github_users %}

<div class="repositories d-flex flex-wrap flex-md-row flex-column justify-content-between align-items-center">
  {% for user in site.data.repositories.github_users %}
    {% include repository/repo_user.liquid username=user %}
  {% endfor %}
</div>

---

{% if site.repo_trophies.enabled %}
{% for user in site.data.repositories.github_users %}
{% if site.data.repositories.github_users.size > 1 %}

  <h4>{{ user }}</h4>
  {% endif %}
  <div class="repositories d-flex flex-wrap flex-md-row flex-column justify-content-between align-items-center">
  {% include repository/repo_trophies.liquid username=user %}
  </div>

---

{% endfor %}
{% endif %}
{% endif %}

## Featured

<div id="featured-repositories" class="repositories d-flex flex-wrap flex-md-row flex-column justify-content-between align-items-center">
  {% for repo in site.data.repositories.featured_repositories %}
    {% include repository/repo.liquid repository=repo %}
  {% endfor %}
</div>

## All repositories

{% assign github_owner = site.data.repositories.github_users | first %}
<div id="repository-directory">
  {% for group in site.data.repositories.repository_groups %}
    <h3>{{ group.name | escape }}</h3>
    <ul>
      {% for repo in group.repositories %}
        <li><a style="overflow-wrap: anywhere" href="https://github.com/{{ github_owner | escape }}/{{ repo | escape }}">{{ repo | escape }}</a></li>
      {% endfor %}
    </ul>
  {% endfor %}
</div>
