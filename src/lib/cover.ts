import type { Demo } from './catalog';
import { esc } from './html';

function hueOf(text: string): number {
  let hash = 0;
  for (const ch of text) hash = (hash * 31 + ch.codePointAt(0)!) >>> 0;
  return hash % 360;
}

export function coverHtml(demo: Demo, lazy = true): string {
  if (demo.cover) {
    return `<img class="cover" src="${esc(demo.cover)}" alt="${esc(demo.title)}"${lazy ? ' loading="lazy"' : ''} />`;
  }
  const hue = hueOf(demo.slug);
  const style = `--h1:${hue};--h2:${(hue + 70) % 360}`;
  return `<div class="cover cover-placeholder" style="${style}"><span>${esc(demo.title)}</span></div>`;
}
