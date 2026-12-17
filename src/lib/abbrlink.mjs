import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, extname, resolve } from 'node:path';
import yaml from 'js-yaml';
import { listPostFiles } from './post-files.mjs';

// 标准 IEEE 802.3 CRC32 查找表（与 hexo-abbrlink 默认 alg: crc32, rep: hex 一致）
const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

export function crc32Hex(input) {
  const bytes = Buffer.from(String(input), 'utf8');
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return ((crc ^ 0xffffffff) >>> 0).toString(16).padStart(8, '0');
}

export function collectExistingAbbrlinks(postsDir) {
  const used = new Map();
  if (!existsSync(postsDir)) return used;
  for (const file of listPostFiles(postsDir)) {
    const raw = readFileSync(resolve(postsDir, file), 'utf8');
    const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
    if (!m) continue;
    try {
      const data = yaml.load(m[1]) || {};
      const val = data?.abbrlink;
      if (val !== undefined && val !== null && String(val).trim() !== '') {
        const key = String(val).trim();
        if (!used.has(key)) used.set(key, []);
        used.get(key).push(file);
      }
    } catch {
      // ignore malformed frontmatter here; Astro schema check will report exact line
    }
  }
  return used;
}

/**
 * 生成写入 front-matter 的 abbrlink 值。
 * CRC32 结果偶尔是全数字（如 01234567），不加引号会被 YAML 解析成数字 1234567，地址随之改变；
 * 只要原样解析回来不是同一个字符串，就加上单引号。
 */
export function formatAbbrlinkYaml(link) {
  let parsed;
  try {
    parsed = yaml.load(link);
  } catch {
    parsed = undefined;
  }
  return parsed === link ? link : `'${link}'`;
}

export function generateUniqueAbbrlink({ title, date, fallbackName = '', existingSet }) {
  const seedBase = `${String(title || fallbackName).trim()}|${String(date || '').trim()}`;
  let candidate = crc32Hex(seedBase);
  let attempt = 1;
  while (existingSet.has(candidate.toLowerCase())) {
    candidate = crc32Hex(`${seedBase}|${attempt++}`);
  }
  existingSet.add(candidate.toLowerCase());
  return candidate;
}

/**
 * 扫描 postsDir，绝不改动已有 abbrlink 的文章；
 * 若发现缺少或留空 abbrlink 的 .md/.mdx，自动按 CRC32(title|date) 生成唯一 8 位十六进制短链并写回 front-matter。
 */
export function ensureAbbrlinks({
  postsDir = resolve(process.cwd(), 'src', 'content', 'posts'),
  writeBack = true,
  quiet = false,
} = {}) {
  const added = [];
  const duplicates = [];
  if (!existsSync(postsDir)) return { added, duplicates };

  const files = listPostFiles(postsDir);

  const existingMap = collectExistingAbbrlinks(postsDir);
  // 只差大小写的短链（如 AbC 与 abc）在 Windows / macOS 上会输出到同一个目录，也按重复处理
  const existingSet = new Set(Array.from(existingMap.keys(), (k) => k.toLowerCase()));
  const byLowerCase = new Map();
  for (const [link, owners] of existingMap.entries()) {
    const key = link.toLowerCase();
    if (!byLowerCase.has(key)) byLowerCase.set(key, { links: [], files: [] });
    const group = byLowerCase.get(key);
    group.links.push(link);
    group.files.push(...owners);
  }

  for (const { links, files: owners } of byLowerCase.values()) {
    if (owners.length > 1) {
      const link = links.join(' / ');
      duplicates.push({ abbrlink: link, files: owners });
      if (!quiet) {
        console.warn(`[abbrlink] 警告：重复的 abbrlink "${link}" 出现在：${owners.join(', ')}`);
      }
    }
  }

  for (const file of files) {
    const filePath = resolve(postsDir, file);
    const raw = readFileSync(filePath, 'utf8');
    const fmMatch = raw.match(/^(---(\r?\n))([\s\S]*?)(\r?\n---(?:\r?\n|$))([\s\S]*)$/);
    if (!fmMatch) continue;

    const [, openFence, eol, fmBody, closeFence, rest] = fmMatch;
    let data = {};
    try {
      const parsed = yaml.load(fmBody);
      if (parsed && typeof parsed === 'object') data = parsed;
    } catch {
      continue;
    }

    const current = data.abbrlink;
    if (current !== undefined && current !== null && String(current).trim() !== '') {
      continue;
    }

    const fallbackName = basename(file, extname(file));
    const dateSeed =
      data.date instanceof Date
        ? data.date.toISOString()
        : data.date
          ? String(data.date).trim()
          : '';
    const link = generateUniqueAbbrlink({
      title: data.title,
      date: dateSeed,
      fallbackName,
      existingSet,
    });

    // 若存在空的 `abbrlink:` 行则原地补值，否则插入在 `date:` 行后（无 `date:` 则追加到 front-matter 末尾）
    const yamlValue = formatAbbrlinkYaml(link);
    let nextFm = fmBody;
    if (/^abbrlink:\s*$/m.test(nextFm)) {
      nextFm = nextFm.replace(/^abbrlink:\s*$/m, `abbrlink: ${yamlValue}`);
    } else if (/^date:.*$/m.test(nextFm)) {
      nextFm = nextFm.replace(/^(date:.*)$/m, `$1${eol}abbrlink: ${yamlValue}`);
    } else {
      nextFm = `${nextFm}${eol}abbrlink: ${yamlValue}`;
    }

    if (writeBack) {
      writeFileSync(filePath, `${openFence}${nextFm}${closeFence}${rest}`, 'utf8');
    }
    added.push({ file, abbrlink: link });
    if (!quiet) {
      const tag = writeBack ? '已自动写入' : '待写入';
      console.log(`[abbrlink] ${tag} ${link} -> src/content/posts/${file}`);
    }
  }

  return { added, duplicates };
}
