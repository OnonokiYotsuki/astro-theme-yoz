import type { MarkdownHeading } from 'astro';

export interface NumberedHeading extends MarkdownHeading {
  /** 相对最浅一级标题的缩进层级（0–2） */
  level: number;
  /** 章节编号，如 1 / 1.2 / 1.2.3 */
  num: string;
}

/** 目录显示的标题范围（h1–h4） */
export function filterTocHeadings(headings: MarkdownHeading[]): MarkdownHeading[] {
  return headings.filter((h) => h.depth >= 1 && h.depth <= 4);
}

/** 生成清晰的章节层级编号（1. / 1.1. / 1.1.1.），桌面目录与悬浮目录共用 */
export function numberHeadings(headings: MarkdownHeading[]): NumberedHeading[] {
  const filtered = filterTocHeadings(headings);
  const minDepth = filtered.length > 0 ? Math.min(...filtered.map((h) => h.depth)) : 1;
  const counters = [0, 0, 0];
  return filtered.map((h) => {
    const level = Math.max(0, Math.min(2, h.depth - minDepth));
    counters[level] += 1;
    for (let i = level + 1; i < counters.length; i++) counters[i] = 0;
    const num = counters.slice(0, level + 1).filter((n) => n > 0).join('.');
    return { ...h, level, num };
  });
}
