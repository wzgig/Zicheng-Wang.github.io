---
layout: post
title: Building My Personal Website
date: 2026-11-30 16:00:00 +0800
description: Notes on setting up a home for my research, code, and writing.
lang: zh-CN
tags: al-folio github-pages
categories: site-notes
related_posts: false
---

<p class="lead">我想给自己的论文、代码和学习笔记找一个固定的入口。11 月底，这个个人网站的第一版上线了。</p>

## 网站怎么搭起来的

最早的版本用 Astro 搭建，排版上也参考过其他学术主页。后来试了 **al-folio**，觉得它的栏目更适合我。访客可以直接找到论文、代码和简历，我也可以用 Markdown 写博客。

<figure class="my-4">
  <div class="row">
    <div class="col-sm-4 mb-3">
      <div class="card h-100">
        <div class="card-body p-3">
          <h3 class="h6 mb-2">Jekyll + al-folio</h3>
          <p class="mb-0">把 Markdown、论文条目和页面配置生成网站。</p>
        </div>
      </div>
    </div>
    <div class="col-sm-4 mb-3">
      <div class="card h-100">
        <div class="card-body p-3">
          <h3 class="h6 mb-2">GitHub Pages</h3>
          <p class="mb-0">把生成后的页面发布到网上。</p>
        </div>
      </div>
    </div>
    <div class="col-sm-4 mb-3">
      <div class="card h-100">
        <div class="card-body p-3">
          <h3 class="h6 mb-2">Cloudflare Workers</h3>
          <p class="mb-0">记录访问次数，把统计结果返回给页脚。</p>
        </div>
      </div>
    </div>
  </div>
</figure>

## 第一版放了什么

| 模块 | 当前用途 | 入口 |
| --- | --- | --- |
| About | 个人简介、研究方向、头像和联系方式 | `/` |
| Publications | 期刊论文与会议论文 | `/publications/` |
| Repositories | 精选项目与分类后的全部公开仓库 | `/repositories/` |
| CV | 在线简历和 PDF 下载 | `/cv/` |
| Blog | 用 Markdown 记录项目、研究和学习 | `/blog/` |

- **[About]({{ '/' | relative_url }}) 和 [CV]({{ '/cv/' | relative_url }})** 放了头像、研究方向、联系方式、学术主页链接和可以下载的英文简历。
- **[Publications]({{ '/publications/' | relative_url }})** 收录了两篇关于永磁同步发电机导纳与阻抗预测的论文，一篇期刊论文、一篇会议论文。
- **[Repositories]({{ '/repositories/' | relative_url }})** 把公开项目分成精选和全部。精选里可以找到风机建模和等效电路相关的代码，完整列表按研究、课程和工具等类别归档。

网站的主导航也保留了 al-folio 的完整结构，后续可以继续使用 `Projects`、`Teaching`、`People` 和 `Books` 等页面。

## 页脚的小改动

我给页脚加了一个按秒更新的运行计时器，也让访客能看到自己的编号和累计访问次数。比如 `Visitor No. 12 · Visit 3` 表示这个浏览器领到的编号是 12，这次是它的第 3 次访问。旁边的 `Total visits` 则汇总全站的访问次数。

<details class="mb-3">
  <summary>怎样算一次访问？</summary>
  <p class="mt-2 mb-0">同一浏览器短时间内刷新或切换站内页面，仍算同一次访问。连续 30 分钟没有活动后再次访问，才会增加一次。电脑上悬停、手机上轻点页脚数字，都可以查看英文版计数说明。</p>
</details>

> 网站能打开以后，剩下的是把内容慢慢写进去。除了论文和代码，我也想在这里记下建模过程中那些值得回头看的小问题。
{: .block-tip }

## 接下来

- [x] 发布第一版个人主页
- [x] 配置英文导航、社交链接、CV、论文和公开仓库
- [x] 增加运行时间、访客编号和访问统计
- [ ] 逐步替换个人简介中的占位文字
- [ ] 按研究进展补充项目、文章和学习记录

目前网站里的官方示例文章、新闻和说明页面仍然保留。它们既是 al-folio 功能的参考，也是以后替换内容时可以对照的模板。
