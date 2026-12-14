---
title: Markdown、Obsidian 语法与排版演示
date: 2025-01-02 10:30:00
abbrlink: 2b3c4d5e
tags:
  - 排版
  - Obsidian
description: 展示本主题支持的 Markdown 排版、代码块、Obsidian Callout、高亮标记与 LaTeX 数学公式。
---

这篇文章用于展示主题的常见排版元素，方便你在修改样式或字体方案后快速预览效果。

## 文本与高亮

正文默认采用 Inter + 思源黑体可变字体，标题使用思源宋体，兼顾中英文混排的阅读节奏。

你可以使用 Obsidian 风格的 ==荧光高亮文本== 来强调关键句，也可以使用 `行内代码` 与脚注[^1]。

%% 这是一段 Obsidian 隐藏注释，在构建后的网页与摘要中不会显示 %%

## Obsidian Callout 提示框

> [!note] 笔记
> 支持 `note`、`tip`、`info`、`warning`、`danger`、`quote`、`example` 等多种 Callout 类型。

> [!warning] 注意事项
> 修改站点域名时，请记得同步更新 `astro.config.mjs` 的 `site` 与 `src/config.ts` 的 `SITE.url`。

## 代码高亮（Expressive Code）

```ts title="src/config.ts"
export const SITE = {
  title: '纸间博客',
  appearance: {
    lightTheme: 'paper', // 'paper' | 'pure'
    typography: 'editorial', // 'editorial' | 'modern' | 'system'
    desktopScale: 110, // 100 | 105 | 110 | 115
  },
};
```

## 数学公式（KaTeX 按需加载）

只有正文包含 LaTeX 公式的文章才会加载 KaTeX 样式表，普通文章零额外开销。

行内公式示例：质能方程 $E = mc^2$。

块级公式示例：

$$
\int_{-\infty}^{+\infty} e^{-x^2}\,dx = \sqrt{\pi}
$$

## 表格

| 功能 | 实现方式 | 是否需要服务端 |
| :--- | :--- | :---: |
| 全文搜索 | `astro-pagefind` | 否 |
| 代码高亮 | `astro-expressive-code` | 否 |
| 字体裁剪 | `subset-font` (WASM) | 否 |
| 短链生成 | CRC32 `auto-abbrlink` | 否 |

[^1]: 这是一个示例脚注，点击右侧箭头可以返回正文位置。
