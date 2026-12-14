#!/usr/bin/env node
import { resolve } from 'node:path';
import { ensureAbbrlinks } from '../src/lib/abbrlink.mjs';

const args = new Set(process.argv.slice(2));
const dryRun = args.has('--dry-run') || args.has('--check');
const postsDir = resolve(process.cwd(), 'src', 'content', 'posts');

const { added, duplicates } = ensureAbbrlinks({
  postsDir,
  writeBack: !dryRun,
  quiet: false,
});

if (added.length === 0 && duplicates.length === 0) {
  console.log('[abbrlink] 所有文章均已拥有唯一 abbrlink，无需修改。');
}

if (duplicates.length > 0) {
  process.exitCode = 1;
} else if (dryRun && added.length > 0) {
  console.log(`[abbrlink] --check 模式：共 ${added.length} 篇文章缺少 abbrlink，运行 "npm run abbrlink" 可自动补全。`);
  process.exitCode = 1;
}
