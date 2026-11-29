# 个人主页静态复刻模板

这是基于 `https://tanbendong.github.io/` 的公开页面结构整理的可编辑静态模板。保留了原站较有辨识度的组织方式：文章卡片主栏 + 个人资料侧栏，包含分类、外链、标签云、最新文章、归档和搜索。

> 说明：本包不是原仓库的逐字节拷贝，也不包含原作者的头像、照片、全部 60 篇文章正文、第三方统计/评论服务等。由于当前环境无法下载原仓库的全部二进制资源，交付版采用独立实现的兼容布局与示例数据。示例内容仅用于演示，发布前请替换为你自己的信息与文章。不要直接沿用原作者的身份资料或个人照片。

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
- `url` 可填你自己新增的文章页面路径，例如 `posts/my-first-post.html`。目前示例文章的 `url` 为 `#`，尚未包含独立文章正文页。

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
