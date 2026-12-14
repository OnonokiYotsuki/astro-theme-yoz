---
title: 你好，纸间博客
date: 2025-01-01 12:00:00
abbrlink: 1a2b3c4d
tags:
  - 主题介绍
  - Astro
cover: /images/cover.svg
top: true
description: 欢迎使用基于 Astro 6 与 Tailwind CSS v4 构建的纯静态双栏博客主题。
---

欢迎使用 **astro-yoz**！这是一个基于 **Astro 6 + Tailwind CSS v4** 构建的**纯静态**个人博客主题，零服务端依赖，可直接部署到 GitHub Pages、Cloudflare Pages、Netlify、Vercel 或任意静态托管平台。

## 视觉来源与致谢

本主题的 1px 细线双栏布局、5:2 宽幅头图卡片、CC 水印版权卡片以及明暗切换交互，参考了开发者 [ChrAlpha](https://github.com/ChrAlpha) 的个人博客 `blog.ichr.me` 在 2024 年 7 月的归档快照：

- Wayback Machine 归档参考：<https://web.archive.org/web/20240707231240/https://blog.ichr.me/>

在此基础上，本主题使用 Astro 6 与 Tailwind CSS v4 从零独立重构，并加入了以下增强体验：

- **双日间配色 + 纯黑 OLED 夜间**：默认提供「温润浅纸 (`paper`)」与原版「纯白平铺 (`pure`)」两种日间风格，夜间采用纯黑 OLED 配色。
- **自动 CJK 字体裁剪**：构建期按全站实际出现的中文字符自动裁剪思源宋体与思源黑体可变字体，首屏轻快无负担。
- **开箱即用的阅读体验**：集成 Pagefind 中文全文搜索（`Ctrl+K`）、Expressive Code 代码高亮、Fancybox 6 图片灯箱、自动目录（TOC）与无刷新切页。
- **Obsidian 友好**：原生支持 Callout 提示框、`==高亮==`、`%%隐藏注释%%` 与 LaTeX 数学公式。

> [!tip] 快速开始
> 修改 `src/config.ts` 中的站点信息，删除 `src/content/posts/` 下的示例文章，然后运行 `npm run new -- "你的第一篇文章"` 即可开始写作。
