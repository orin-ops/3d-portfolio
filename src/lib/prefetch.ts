import { demoEntryUrl, type Demo } from './catalog';

const started = new Set<string>();

function warm(url: URL): Promise<string> {
  return fetch(url).then((res) => (res.ok ? res.text() : ''));
}

/** 在后台把作品的入口页面和脚本下载进浏览器缓存，点击加载时就不用再等网络 */
export function prefetchDemo(demo: Demo): void {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (connection?.saveData) return;

  const entry = new URL(demoEntryUrl(demo), location.href);
  if (started.has(entry.href)) return;
  started.add(entry.href);

  warm(entry)
    .then((html) => {
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const assets = doc.querySelectorAll(
        'script[src], link[rel="modulepreload"][href], link[rel="stylesheet"][href]',
      );
      for (const el of assets) {
        const src = el.getAttribute('src') ?? el.getAttribute('href');
        if (src) void warm(new URL(src, entry)).catch(() => {});
      }
    })
    .catch(() => started.delete(entry.href));
}
