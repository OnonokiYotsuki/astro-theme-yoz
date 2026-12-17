/**
 * 文章目录滚动高亮（桌面右侧目录与手机悬浮目录共用）。
 *
 * 判定规则：当前章节 = 阅读线（视口上方 1/4 处，至少低于 scroll-padding-top）以上的最后一个标题；
 * 还没滚到第一个标题时高亮第一项，滚到页面底部时高亮最后一项。
 * 这样无论向下、向上滚动还是直接跳转，结果都只取决于当前位置。
 *
 * 性能：标题位置只在初始化和正文尺寸变化（图片加载、折叠块展开、窗口缩放）时测量一次，
 * 滚动时在 rAF 里二分查找，只有当前章节变化时才改 class，不在滚动中读取布局。
 */

interface TocList {
  links: HTMLAnchorElement[];
  activeClass: string;
}

const LISTS: Array<{ selector: string; attr: string; activeClass: string }> = [
  { selector: 'a[data-toc-link]', attr: 'tocLink', activeClass: 'toc-link-active' },
  { selector: 'a[data-popover-toc-link]', attr: 'popoverTocLink', activeClass: 'popover-toc-active' },
];

let controller: AbortController | null = null;
let resizeObserver: ResizeObserver | null = null;

function init() {
  controller?.abort();
  resizeObserver?.disconnect();
  controller = null;
  resizeObserver = null;

  const lists: TocList[] = [];
  const ids: string[] = [];
  const seen = new Set<string>();
  for (const { selector, attr, activeClass } of LISTS) {
    const links = Array.from(document.querySelectorAll<HTMLAnchorElement>(selector));
    if (!links.length) continue;
    lists.push({ links, activeClass });
    for (const link of links) {
      const id = link.dataset[attr];
      if (id && !seen.has(id)) {
        seen.add(id);
        ids.push(id);
      }
    }
  }
  if (!lists.length) return;

  const headings = ids
    .map((id) => document.getElementById(id))
    .filter((el): el is HTMLElement => Boolean(el));
  if (!headings.length) return;

  controller = new AbortController();
  const { signal } = controller;

  let tops: number[] = [];
  let maxScroll = 0;
  let readLine = 0;
  let activeId = '';
  let rafId: number | null = null;

  const setActive = (id: string) => {
    if (id === activeId) return;
    activeId = id;
    for (const { links, activeClass } of lists) {
      for (const link of links) {
        const linkId = link.dataset.tocLink ?? link.dataset.popoverTocLink;
        link.classList.toggle(activeClass, linkId === id);
      }
    }
  };

  const measure = () => {
    const scrollY = window.scrollY;
    tops = headings.map((el) => el.getBoundingClientRect().top + scrollY);
    const root = document.documentElement;
    maxScroll = root.scrollHeight - window.innerHeight;
    // 阅读线取视口上方 1/4：标题滚进上部阅读区就算进入该节；
    // 同时不高于点击目录跳转后标题停留的位置（scroll-padding-top），保证跳转后高亮的就是目标标题
    const paddingTop = parseFloat(getComputedStyle(root).scrollPaddingTop) || 64;
    readLine = Math.max(paddingTop + 8, window.innerHeight * 0.25);
  };

  const update = () => {
    rafId = null;
    const scrollY = window.scrollY;
    let idx: number;
    if (maxScroll > 0 && scrollY >= maxScroll - 2) {
      idx = headings.length - 1;
    } else {
      // 二分查找最后一个 top <= 阅读线 的标题
      const line = scrollY + readLine;
      let lo = 0;
      let hi = tops.length - 1;
      idx = 0;
      while (lo <= hi) {
        const mid = (lo + hi) >> 1;
        if (tops[mid] <= line) {
          idx = mid;
          lo = mid + 1;
        } else {
          hi = mid - 1;
        }
      }
    }
    setActive(headings[idx].id);
  };

  const schedule = () => {
    if (rafId === null) rafId = requestAnimationFrame(update);
  };

  const remeasure = () => {
    measure();
    schedule();
  };

  // 首次测量放到下一帧，避免在 astro:page-load 里紧跟 DOM 写入触发同步重排
  requestAnimationFrame(remeasure);
  window.addEventListener('scroll', schedule, { passive: true, signal });
  window.addEventListener('resize', remeasure, { passive: true, signal });

  const content = headings[0].closest('.article-prose') ?? document.body;
  if ('ResizeObserver' in window) {
    let first = true;
    resizeObserver = new ResizeObserver(() => {
      // observe() 时会立即回调一次，与上面的首次测量重复，跳过
      if (first) {
        first = false;
        return;
      }
      remeasure();
    });
    resizeObserver.observe(content);
  }

  signal.addEventListener('abort', () => {
    if (rafId !== null) cancelAnimationFrame(rafId);
    rafId = null;
  });

  document.addEventListener(
    'astro:before-swap',
    () => {
      resizeObserver?.disconnect();
      resizeObserver = null;
      controller?.abort();
    },
    { once: true, signal },
  );
}

document.addEventListener('astro:page-load', init);
