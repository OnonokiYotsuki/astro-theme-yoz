import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

export interface FriendItem {
  title: string;
  url: string;
  avatar?: string;
  screenshot?: string;
  description?: string;
}

export function getFriends(): FriendItem[] {
  const filePath = path.resolve(process.cwd(), 'src/data/friends.yml');
  if (!fs.existsSync(filePath)) return [];
  const raw = fs.readFileSync(filePath, 'utf8');
  const parsed = yaml.load(raw);
  if (!Array.isArray(parsed)) return [];
  return parsed
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((item) => ({
      title: String(item.title || '').trim(),
      url: String(item.url || '').trim(),
      avatar: item.avatar ? String(item.avatar).trim() : undefined,
      screenshot: item.screenshot ? String(item.screenshot).trim() : undefined,
      description: item.description ? String(item.description).trim() : undefined,
    }))
    .filter((f) => f.title && f.url);
}
