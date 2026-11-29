# 个人主页

本站基于 [al-folio v1.2 starter](https://github.com/alshedivat/al-folio/tree/v1.2) 的 Jekyll 架构，复用 `al_folio_core` 的页面布局、导航与主题，以及 `al_search` 的站内搜索。
上游模板的许可声明见 [LICENSE.al-folio](LICENSE.al-folio)。

## 编辑内容

| 要更新的内容 | 文件 |
| --- | --- |
| 站名、语言和站点描述 | `_config.yml` |
| 简介、城市和头像文件名 | `_pages/about.md` |
| GitHub、学术主页、LinkedIn | `_data/profile_links.yml` |
| 文章标题、日期、摘要、分类、标签及正文 | `_posts/YYYY-MM-DD-slug.md` |

添加文章时可复制一篇现有 Markdown，改文件名和 YAML 字段，并移除旧文章专用的 `legacy_id`。现有十篇示例只包含原有摘要。旧版 `?post=` 和 `?view=` 链接仍可转到新版页面。若要确认个人稿件再公开，请将草稿保存在本地未提交目录。

论文、项目和简历可以按 [al-folio 文档](https://github.com/alshedivat/al-folio/blob/v1.2/docs/CUSTOMIZE.md) 添加。维护时先修改页面内容、配置和数据文件，主题更新可继续通过 Bundler 管理。

## 构建与发布

使用 Ruby 3.3 和 Bundler。Windows 上可使用 RubyInstaller with Devkit。环境搭建可参考 [al-folio 安装说明](https://github.com/alshedivat/al-folio/blob/v1.2/docs/INSTALL.md)。

```sh
bundle install
bundle exec jekyll serve
```

本地入口为 `http://localhost:4000/Zicheng-Wang.github.io/`。生产构建使用 `bundle exec jekyll build`，输出在 `_site/`。GitHub Actions 对发往 `main` 的 PR 做构建，对 `main` 的提交发布到 [现有 GitHub Pages 地址](https://wzgig.github.io/Zicheng-Wang.github.io/)。
