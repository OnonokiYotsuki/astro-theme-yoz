import { visit } from 'unist-util-visit';

/**
 * 构建期直接为 Markdown 正文 <img> 注入原生懒加载与异步解码属性，
 * 避免依赖延迟 JS（astro:page-load 执行前浏览器预加载扫描器已发起全部请求）。
 * 外部图床链接同时补齐 referrerpolicy="no-referrer" 防防盗链拦截。
 * （文章顶部 LCP 头图由 PostDetail.astro 单独渲染，不受本插件影响。）
 */
export default function rehypeLazyImages() {
  return (tree) => {
    visit(tree, 'element', (node) => {
      if (node.tagName !== 'img') return;
      const props = (node.properties ??= {});
      if (props.loading == null) props.loading = 'lazy';
      if (props.decoding == null) props.decoding = 'async';
      const src = typeof props.src === 'string' ? props.src : '';
      if (/^https?:\/\//i.test(src) && props.referrerPolicy == null && props.referrerpolicy == null) {
        props.referrerPolicy = 'no-referrer';
      }
    });
  };
}
