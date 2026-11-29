# Personal Digital Hub V2

一套可本地维护、可自动部署到 GitHub Pages 的双语个人主页。视觉方向为「学术编辑风格 + 现代科技感」，首页采用 Editorial 布局。

## 功能

- 中英文双语页面（中文根路径、英文 `/en/`）
- 首页、关于我、研究、项目、经历、博客、资源、联系页面
- Markdown 内容集合：博客、项目、学术发表、资源
- 自动生成文章与项目详情页
- 博客搜索（前端即时过滤）
- 浅色 / 深色模式
- 响应式导航与移动端布局
- RSS 订阅
- GitHub Actions 自动部署至 GitHub Pages
- 个人资料集中配置

> 当前姓名、经历、学术成果、项目、社交链接均为演示占位信息。正式公开前请全部替换。示例 PDF 也尚未提供。

## 环境要求

- Node.js 22.12.0 或更高版本（建议使用 Node.js 22 LTS）
- npm
- Git（部署到 GitHub 时需要）

## 本地运行

```bash
# 1. 解压 ZIP 并进入项目目录
cd personal-digital-hub-v2

# 2. 安装依赖
npm install

# 3. 启动本地开发服务器
npm run dev
```

终端会显示本地预览地址，通常为 `http://localhost:4321`。

构建生产版本：

```bash
npm run build
npm run preview
```

构建产物位于 `dist/`。

## 如何更新个人资料

主要修改 `src/data/profile.ts`：

- `name` / `nameEn`：姓名
- `role` / `roleEn`：身份描述
- `intro` / `introEn`：中英文简介
- `location`：所在地
- `email`：公开联系邮箱
- `avatar`：头像路径
- `resume`：简历路径
- `socials`：社交平台链接
- `education`、`experiences`、`skills`：教育、经历、技能

同时修改 `src/data/site.ts` 中的站点描述和导航文案。

## 如何添加文章

在 `src/content/blog/` 新建 `.md` 文件，例如 `my-first-post.md`：

```md
---
title: "中文标题"
titleEn: "English title"
description: "中文摘要"
descriptionEn: "English summary"
pubDate: 2026-11-29
category: "Technology"
tags: ["AI", "Research"]
featured: false
---

# 正文

在这里写 Markdown。
```

保存后，文章会自动出现在博客列表，并生成独立详情页。中英文页面共用同一篇文章，英文页面优先读取 `titleEn` 和 `descriptionEn`；正文暂时共用 Markdown 正文。如果希望中英文正文完全不同，建议后续扩展为独立语言内容集合。

## 如何添加项目

在 `src/content/projects/` 新建 `.md` 文件：

```md
---
title: "项目中文名"
titleEn: "Project title"
summary: "项目摘要"
summaryEn: "Project summary"
date: 2026-11-01
status: "Completed"
tags: ["Astro", "Research"]
featured: true
url: "https://example.com"
repo: "https://github.com/username/repo"
---

## 项目背景

项目详情……
```

## 如何添加论文

在 `src/content/publications/` 新建 `.md` 文件，参考 `sample-paper.md`。填写作者、期刊/会议、年份、DOI 与 PDF 链接。

## 如何添加资源

在 `src/content/resources/` 新建 `.md` 文件，参考 `reading-list.md`。

## 如何替换头像和简历

1. 将头像放入 `public/images/profile/`，建议使用 `.webp` 或 `.jpg`。
2. 修改 `src/data/profile.ts` 的 `avatar`。
3. 将 PDF 简历放入 `public/files/`。
4. 修改 `resume` 路径。

## GitHub Pages 部署

### A. 创建仓库

- 如果希望网址是 `https://你的用户名.github.io/`，仓库名必须是 `你的用户名.github.io`。
- 如果使用普通项目仓库，网址会是 `https://你的用户名.github.io/仓库名/`。

### B. 配置 Astro

编辑 `astro.config.mjs`：

**用户主页仓库（username.github.io）：**

```js
export default defineConfig({
  site: "https://YOUR-GITHUB-USERNAME.github.io",
  base: "",
});
```

**普通项目仓库（例如 personal-digital-hub）：**

```js
export default defineConfig({
  site: "https://YOUR-GITHUB-USERNAME.github.io",
  base: "/personal-digital-hub",
});
```

> 重要：当前 V2 首发版本按 `username.github.io` 用户主页仓库配置，站内链接使用根路径。请优先使用该仓库命名方式。若使用普通项目仓库，需要进一步为所有站内链接与静态资源统一添加 Astro `base` 前缀后再部署。

### C. 推送代码

在项目根目录执行：

```bash
git init
git add .
git commit -m "Create Personal Digital Hub"
git branch -M main
git remote add origin https://github.com/YOUR-GITHUB-USERNAME/YOUR-GITHUB-USERNAME.github.io.git
git push -u origin main
```

### D. 开启 GitHub Pages

1. 打开 GitHub 仓库。
2. 进入 `Settings` → `Pages`。
3. 在 `Build and deployment` 中将 `Source` 选择为 `GitHub Actions`。
4. 推送到 `main` 后，GitHub Actions 会自动构建并发布。
5. 在 `Actions` 标签页查看部署状态。

工作流文件位于 `.github/workflows/deploy.yml`。

## 发布前检查清单

- [ ] 替换姓名、简介、头像与联系邮箱
- [ ] 替换教育、工作经历与技能
- [ ] 删除或替换示例论文、项目、文章和资源
- [ ] 上传真实 PDF 简历
- [ ] 更新 `astro.config.mjs` 中的 GitHub 用户名与站点 URL
- [ ] 确认社交链接均为自己的公开链接
- [ ] 本地执行 `npm run build`
- [ ] 检查中英文页面、手机端和深色模式
- [ ] GitHub Pages 设置为 GitHub Actions

## 目录结构

```text
src/
  content/       # Markdown 内容：blog / projects / publications / resources
  data/          # 个人资料与站点配置
  components/    # 可复用组件
  layouts/       # 页面布局
  pages/         # 中英文路由
  scripts/       # 少量交互脚本
  styles/        # 全站设计系统
public/
  images/        # 图片
  files/         # PDF 等文件
.github/
  workflows/     # 自动部署
```

## 维护建议

- 每次只新增内容或修改 `src/data/` 配置，尽量不直接改组件。
- 大图建议压缩为 WebP，避免上传超大原图。
- 不要将私人地址、私人电话或不希望公开的信息放入公开仓库。
- 建议定期在本地运行 `npm run build`，确保内容和链接没有导致构建失败。
