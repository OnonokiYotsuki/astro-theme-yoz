import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE } from '@/config';
import { getPublicRawPosts, extractSummary } from '@/lib/posts';

export const prerender = true;

export async function GET(context: APIContext) {
  const publicPosts = await getPublicRawPosts();

  return rss({
    title: SITE.title,
    description: SITE.description,
    site: context.site ?? SITE.url,
    items: publicPosts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.date,
      description: post.data.description?.trim() || extractSummary(post.body, 200),
      link: `/posts/${post.data.abbrlink}/`,
      categories: post.data.tags,
    })),
    customData: `<language>${SITE.lang}</language>`,
  });
}
