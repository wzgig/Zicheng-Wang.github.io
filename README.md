# 个人主页静态复刻模板

这是参考 [Bendong Tan 的博客](https://tanbendong.github.io/) 制作的可编辑静态模板。宽屏采用三栏，左侧是个人资料、分类和链接，中间是文章摘要，右侧是标签云、最新文章和归档。手机上先显示文章，侧栏内容随后。

当前页面使用占位资料和示例摘要，可在 `assets/data.js` 中替换。

## 本地预览

无需安装 Node.js 或任何依赖。直接双击 `index.html` 即可预览；也可在此目录运行：

```bash
python3 -m http.server 8000
```

然后访问 `http://localhost:8000`。

## 上传到 GitHub Pages

1. 按需编辑 `assets/data.js` 中的个人资料、社交链接和文章数据。
2. 将改动推送到 `main`。现有 GitHub Actions 工作流会将 `index.html` 和 `assets/` 发布到 GitHub Pages。
3. 在 GitHub 仓库的 Actions 页面查看部署结果。

## 日常更新内容

只需修改 `assets/data.js` 中的 `profile` 与 `posts`：

- `profile.name / initials / bio / location / github`：个人信息。
- `profile.links`：侧栏外部链接。
- `posts`：文章列表。每篇文章包含 `date`、`category`、`title`、`summary`、`tags`、`url`。
- 示例文章的 `url` 为 `#`，「阅读更多」会打开站内摘要页。上传文章正文页后，可用其公开地址替换 `#`。

## 目录结构

```text
.
├── index.html
├── README.md
└── assets/
    ├── app.js       # 列表渲染、搜索、分类/标签筛选、分页
    ├── data.js      # 你日常编辑的内容数据
    └── style.css    # 页面样式与响应式布局
```

## 关于技术方案

当前交付使用原生 HTML/CSS/JavaScript，无构建步骤、无依赖、无后端，适合 GitHub Pages 和手工维护。后续文章量增大时，可以升级到 Astro / Eleventy 等静态站点生成器，并继续保留 Markdown 写作、自动归档、RSS、站内搜索和图片优化。
