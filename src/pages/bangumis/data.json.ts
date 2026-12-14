import type { APIRoute } from 'astro';
import { readCompactBangumiTabs } from '@/lib/bangumi';

export const prerender = true;

export const GET: APIRoute = () => {
  const payload = {
    tabs: readCompactBangumiTabs(),
  };

  return new Response(JSON.stringify(payload), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
