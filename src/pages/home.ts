import { site } from '../data/site';
import { allTags, detailUrl, findDemo, sortedDemos, type Demo } from '../lib/catalog';
import { coverHtml } from '../lib/cover';
import { esc } from '../lib/html';
import { mountLayout } from '../lib/layout';
import { prefetchDemo } from '../lib/prefetch';

const ALL = '';

const main = mountLayout(`
  <section class="hero">
    <h1>${esc(site.title)}</h1>
    <p class="tagline">${esc(site.tagline)}</p>
    <p class="intro">${esc(site.intro)}</p>
  </section>
  <nav class="tag-filter" aria-label="按标签筛选"></nav>
  <section class="grid" aria-live="polite"></section>
`);

const filterEl = main.querySelector<HTMLElement>('.tag-filter')!;
const gridEl = main.querySelector<HTMLElement>('.grid')!;

function cardHtml(demo: Demo): string {
  return `
    <a class="card" href="${detailUrl(demo)}" data-slug="${esc(demo.slug)}">
      <div class="card-media">${coverHtml(demo)}</div>
      <div class="card-body">
        <h2>${esc(demo.title)}</h2>
        <p>${esc(demo.description)}</p>
        <div class="card-meta">
          <ul class="tags">${demo.tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
          <time datetime="${esc(demo.date)}">${esc(demo.date)}</time>
        </div>
      </div>
    </a>`;
}

function currentTag(): string {
  return new URLSearchParams(location.search).get('tag') ?? ALL;
}

function render() {
  const active = currentTag();
  const tags = [{ tag: ALL, count: sortedDemos.length }, ...allTags()];

  filterEl.innerHTML = tags
    .map(({ tag, count }) => {
      const label = tag === ALL ? '全部' : tag;
      return `<button type="button" data-tag="${esc(tag)}" aria-pressed="${tag === active}">${esc(label)}<span>${count}</span></button>`;
    })
    .join('');

  const list = active === ALL ? sortedDemos : sortedDemos.filter((d) => d.tags.includes(active));
  gridEl.innerHTML = list.length
    ? list.map(cardHtml).join('')
    : `<p class="empty">${sortedDemos.length ? '这个标签下还没有作品。' : '还没有添加任何作品。'}</p>`;
}

filterEl.addEventListener('click', (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button[data-tag]');
  if (!button) return;
  const url = new URL(location.href);
  const tag = button.dataset.tag ?? ALL;
  if (tag === ALL || tag === currentTag()) url.searchParams.delete('tag');
  else url.searchParams.set('tag', tag);
  history.replaceState(null, '', url);
  render();
});

gridEl.addEventListener('pointerover', (event) => {
  const demo = findDemo((event.target as HTMLElement).closest<HTMLElement>('.card')?.dataset.slug ?? null);
  if (demo) prefetchDemo(demo);
});

render();
