import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export interface RawBangumiItem {
  id?: string;
  title: string;
  cover: string;
  url: string;
  status?: number;
  total?: number;
  progress?: number;
  score?: number;
  desc?: string;
  airDate?: string;
  type?: string;
  comment?: string | null;
  myScore?: number;
  follow?: number;
  view?: number;
  category?: number;
}

export interface CompactBangumiItem {
  /** title */
  t: string;
  /** url */
  u: string;
  /** retina cover thumb (/pic/cover/c/) */
  c: string;
  /** optional original cover fallback (/pic/cover/l/) */
  o?: string;
  /** type label */
  tp?: string;
  /** total episodes */
  tt?: number;
  /** formatted follower count */
  f?: string;
  /** public score */
  s?: number;
  /** user's score */
  ms?: number;
  /** cleaned description */
  d?: string;
  /** user's short comment */
  cm?: string;
}

export interface BangumiLists {
  want: RawBangumiItem[];
  watching: RawBangumiItem[];
  watched: RawBangumiItem[];
}

export function formatCompactCount(num: number): string {
  if (num >= 100000000) return `${(num / 100000000).toFixed(1).replace(/\.0$/, '')}亿`;
  if (num >= 10000) return `${(num / 10000).toFixed(1).replace(/\.0$/, '')}万`;
  if (num >= 1000) return `${(num / 1000).toFixed(1).replace(/\.0$/, '')}千`;
  return String(num);
}

/**
 * Bangumi 原接口返回 /pic/cover/l/ 原图（单张约 350–500 KB），
 * 卡片宽度仅 96px，优先使用官方 400px 视网膜缩略图 /pic/cover/c/（约 13 KB，提速约 30 倍），
 * 缺失时通过 data-fallback 自动回退原图。
 */
export function toRetinaThumb(url: string): { thumb: string; original: string } {
  if (!url) return { thumb: '', original: '' };
  const thumb = url.replace('/pic/cover/l/', '/pic/cover/c/');
  return { thumb, original: url };
}

export function readBangumiData(): BangumiLists {
  try {
    const dataPath = resolve(process.cwd(), 'node_modules', '.astro-bangumi', 'bangumi-data.json');
    const parsed = JSON.parse(readFileSync(dataPath, 'utf-8')) as Partial<BangumiLists>;
    return {
      want: parsed.want || [],
      watching: parsed.watching || [],
      watched: parsed.watched || [],
    };
  } catch {
    return { want: [], watching: [], watched: [] };
  }
}

export function readCompactBangumiTabs(): [
  CompactBangumiItem[],
  CompactBangumiItem[],
  CompactBangumiItem[],
] {
  const raw = readBangumiData();
  const live: [CompactBangumiItem[], CompactBangumiItem[], CompactBangumiItem[]] = [
    raw.want.map(toCompactItem),
    raw.watching.map(toCompactItem),
    raw.watched.map(toCompactItem),
  ];

  let fallback: [CompactBangumiItem[], CompactBangumiItem[], CompactBangumiItem[]] = [[], [], []];
  try {
    const fbPath = resolve(process.cwd(), 'src', 'data', 'bangumi-fallback.json');
    const parsed = JSON.parse(readFileSync(fbPath, 'utf-8')) as {
      tabs?: [CompactBangumiItem[], CompactBangumiItem[], CompactBangumiItem[]];
    };
    if (Array.isArray(parsed.tabs) && parsed.tabs.length === 3) {
      fallback = parsed.tabs;
    }
  } catch {
    // no fallback snapshot present
  }

  const anyLiveOutage = live.some((list, i) => list.length === 0 && fallback[i].length > 0);
  const pick = (i: 0 | 1 | 2): CompactBangumiItem[] => {
    const cur = live[i];
    const fb = fallback[i];
    if (fb.length === 0) return cur;
    if (cur.length === 0) return fb;
    // 同一次构建出现 504 导致部分 Tab 为空，或单 Tab 在整 50 分页边界被截断
    if (anyLiveOutage && cur.length < fb.length) return fb;
    if (cur.length % 50 === 0 && cur.length < fb.length) return fb;
    return cur;
  };

  return [pick(0), pick(1), pick(2)];
}

export function toCompactItem(item: RawBangumiItem): CompactBangumiItem {
  const { thumb, original } = toRetinaThumb(item.cover);
  const cleanDesc = item.desc?.replace(/^[\s\u3000]+/, '').replace(/\s+/g, ' ').trim();
  const out: CompactBangumiItem = {
    t: item.title,
    u: item.url,
    c: thumb,
  };
  if (original && original !== thumb) out.o = original;
  if (item.type) out.tp = item.type;
  if (item.total !== undefined && item.total > 0) out.tt = item.total;
  if (item.follow !== undefined) out.f = formatCompactCount(item.follow);
  if (item.score !== undefined && item.score > 0) out.s = item.score;
  if (item.myScore !== undefined && item.myScore > 0) out.ms = item.myScore;
  if (cleanDesc) out.d = cleanDesc.length > 220 ? `${cleanDesc.slice(0, 220)}…` : cleanDesc;
  if (item.comment && item.comment.trim()) out.cm = item.comment.trim();
  return out;
}
