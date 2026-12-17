import { existsSync, readdirSync } from 'node:fs';

/**
 * 递归列出 postsDir 下全部 .md / .mdx 文件（与 content.config.ts 的 glob '**\/*.{md,mdx}' 保持一致），
 * 返回相对 postsDir 的 POSIX 风格路径，按中文排序。
 */
export function listPostFiles(postsDir) {
  if (!existsSync(postsDir)) return [];
  return readdirSync(postsDir, { recursive: true })
    .map((f) => String(f).replace(/\\/g, '/'))
    .filter((f) => /\.mdx?$/i.test(f) && !f.split('/').some((seg) => seg.startsWith('.')))
    .sort((a, b) => a.localeCompare(b, 'zh-CN'));
}
