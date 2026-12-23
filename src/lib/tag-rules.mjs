import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import yaml from 'js-yaml';

/**
 * 标签规则（src/data/tags.yml）。站点构建、npm run new 与 npm run tags 共用这一份：
 * - aliases：旧名 -> 正式名，文章里写了旧名也会显示成正式名；
 * - keep / distinct：只影响标签面板的提醒，不影响站点。
 *
 * @typedef {{ aliases: Record<string, string[]>, keep: string[], distinct: string[][] }} TagRules
 */

const HEADER = `# 标签规则：由「npm run tags」标签面板维护，也可以手动编辑（面板保存时会重写本文件，自己加的注释不会保留）
#
# aliases   正式名: [旧名, ...]，文章里写了旧名，网站上会自动显示成正式名（不区分大小写）
# keep      允许只有一篇文章的标签，面板不再提醒
# distinct  看着像、其实不是一回事的标签，面板不再建议合并
`;

export function tagRulesPath(rootDir = process.cwd()) {
  return resolve(rootDir, 'src', 'data', 'tags.yml');
}

/** @param {unknown} value @returns {string[]} */
function toNames(value) {
  const list = Array.isArray(value) ? value : value === null || value === undefined ? [] : [value];
  return list.map((v) => String(v ?? '').trim()).filter(Boolean);
}

/** @returns {TagRules} */
export function loadTagRules(filePath = tagRulesPath()) {
  /** @type {TagRules} */
  const rules = { aliases: {}, keep: [], distinct: [] };
  if (!existsSync(filePath)) return rules;

  /** @type {any} */
  let data;
  try {
    data = yaml.load(readFileSync(filePath, 'utf8'));
  } catch (err) {
    throw new Error(`[tags] 标签规则文件格式有误：${filePath}\n${err instanceof Error ? err.message : err}`);
  }
  if (!data || typeof data !== 'object') return rules;

  if (data.aliases && typeof data.aliases === 'object') {
    for (const [name, olds] of Object.entries(data.aliases)) {
      if (name.trim()) rules.aliases[name.trim()] = toNames(olds);
    }
  }
  rules.keep = toNames(data.keep);
  if (Array.isArray(data.distinct)) {
    rules.distinct = data.distinct.map(toNames).filter((/** @type {string[]} */ group) => group.length > 1);
  }
  return rules;
}

/** @param {TagRules} rules */
export function formatTagRules(rules) {
  return `${HEADER}\n${yaml.dump(
    { aliases: rules.aliases, keep: rules.keep, distinct: rules.distinct },
    { flowLevel: 2, lineWidth: -1 },
  )}`;
}

/** @param {TagRules} rules */
export function saveTagRules(rules, filePath = tagRulesPath()) {
  writeFileSync(filePath, formatTagRules(rules), 'utf8');
}

/**
 * 返回「标签 -> 正式名」函数；规则里没有的标签原样返回。
 * @param {TagRules} rules
 * @returns {(tag: string) => string}
 */
export function createTagResolver(rules) {
  /** @type {Map<string, string>} */
  const map = new Map();
  // 正式名优先：某个名字既是正式名又被写进别处的旧名时，以正式名为准
  for (const name of Object.keys(rules.aliases)) map.set(name.toLowerCase(), name);
  for (const [name, olds] of Object.entries(rules.aliases)) {
    for (const old of olds) {
      if (!map.has(old.toLowerCase())) map.set(old.toLowerCase(), name);
    }
  }
  return (tag) => map.get(tag.trim().toLowerCase()) ?? tag.trim();
}

/**
 * 换成正式名并去掉同一篇里的重复标签，保持原有顺序。
 * @param {string[]} tags
 * @param {(tag: string) => string} resolveTag
 */
export function resolveTags(tags, resolveTag) {
  return Array.from(new Set(tags.map(resolveTag).filter(Boolean)));
}
