---
title: 配置项与纯静态部署指南
date: 2025-01-03 09:00:00
abbrlink: 3c4d5e6f
tags:
  - 指南
  - 部署
copyright:
  type: original
  notice: "本文用于演示自定义版权说明字段，可在文章 front-matter 中按需配置或设为 copyright: false 隐藏。"
description: 介绍如何通过 src/config.ts 定制外观，以及如何将纯静态产物 dist/ 部署到任意托管平台。
---

本主题为 **100% 纯静态站点**（`output: 'static'`），运行 `npm run build` 后会在 `dist/` 目录生成完整的静态 HTML、CSS、JS 与 Pagefind 搜索索引。

## 核心配置一览

所有常用配置集中在 `src/config.ts`：

- **日间配色**：`appearance.lightTheme` 支持 `'paper'`（浅纸底色 + 浮卡）与 `'pure'`（纯白平铺）。
- **字体方案**：`appearance.typography` 支持 `'editorial'`（宋体标题 + 黑体正文）、`'modern'`（全站无衬线）与 `'system'`（纯系统字体，零字体请求）。
- **图片灯箱**：`features.lightbox` 支持 `'fancybox'`、`'new-tab'` 或 `false`。
- **桌面缩放**：`appearance.desktopScale` 支持 `100` / `105` / `110` / `115`。

## 静态部署平台

你可以将 `dist/` 部署到几乎任何静态托管服务：

1. **GitHub Pages**：使用官方 `withastro/action` 构建并发布 `dist/`。
2. **Cloudflare Pages**：构建命令填 `npm run build`，输出目录填 `dist`。
3. **Netlify / Vercel / EdgeOne / 自建 Nginx**：直接托管 `dist/` 即可，无需任何 Node.js 运行时或适配器。
