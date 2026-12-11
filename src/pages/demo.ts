import { demoEntryUrl, detailUrl, findDemo, sortedDemos, type Demo } from '../lib/catalog';
import { coverHtml } from '../lib/cover';
import { esc } from '../lib/html';
import { mountLayout } from '../lib/layout';
import { prefetchDemo } from '../lib/prefetch';

const demo = findDemo(new URLSearchParams(location.search).get('id'));

if (!demo) {
  mountLayout(
    `
    <section class="not-found">
      <h1>没有找到这个作品</h1>
      <p>链接可能写错了，或者这个作品已经被移除。</p>
      <a class="button" href="./">返回作品列表</a>
    </section>`,
    '未找到作品',
  );
} else {
  renderDemo(demo);
}

function neighborLink(target: Demo | undefined, label: string, className: string): string {
  if (!target) return `<span class="${className}"></span>`;
  return `<a class="${className}" href="${detailUrl(target)}"><small>${label}</small>${esc(target.title)}</a>`;
}

function renderDemo(demo: Demo) {
  const index = sortedDemos.indexOf(demo);
  const entry = demoEntryUrl(demo);

  const main = mountLayout(
    `
    <a class="back-link" href="./">← 返回作品列表</a>
    <header class="detail-header">
      <h1>${esc(demo.title)}</h1>
      <div class="card-meta">
        <ul class="tags">${demo.tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        <time datetime="${esc(demo.date)}">${esc(demo.date)}</time>
      </div>
    </header>

    <div class="stage" id="stage">
      <div class="stage-poster">
        ${coverHtml(demo, false)}
        <button type="button" class="play-button" id="load-button">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
          加载 3D 场景
        </button>
        <div class="loading" role="status">
          <span class="spinner" aria-hidden="true"></span>
          <span class="loading-text">正在加载 3D 场景…</span>
        </div>
      </div>
    </div>

    <div class="stage-toolbar">
      <span class="hint">${demo.controls ? `操作方式：${esc(demo.controls)}` : ''}</span>
      <div class="actions">
        <button type="button" class="button ghost" id="fullscreen-button">全屏</button>
        <a class="button ghost" href="${entry}" target="_blank" rel="noopener">新标签页打开</a>
      </div>
    </div>

    <section class="detail-body">
      <p>${esc(demo.description)}</p>
      ${demo.sourceUrl ? `<p><a href="${esc(demo.sourceUrl)}" target="_blank" rel="noopener">查看源码 →</a></p>` : ''}
    </section>

    <nav class="neighbors" aria-label="其他作品">
      ${neighborLink(sortedDemos[index - 1], '上一个', 'prev')}
      ${neighborLink(sortedDemos[index + 1], '下一个', 'next')}
    </nav>`,
    demo.title,
  );

  const stage = main.querySelector<HTMLElement>('#stage')!;
  const fullscreenButton = main.querySelector<HTMLButtonElement>('#fullscreen-button')!;

  prefetchDemo(demo);

  function loadScene() {
    if (stage.querySelector('iframe')) return;
    const poster = stage.querySelector<HTMLElement>('.stage-poster')!;
    const slowHint = window.setTimeout(() => {
      poster.querySelector('.loading-text')!.textContent = '网络较慢，仍在加载，请稍候…';
    }, 6000);

    const frame = document.createElement('iframe');
    frame.src = entry;
    frame.title = demo.title;
    frame.allow = 'fullscreen; xr-spatial-tracking; autoplay; gyroscope; accelerometer';
    frame.setAttribute('allowfullscreen', '');
    frame.addEventListener(
      'load',
      () => {
        window.clearTimeout(slowHint);
        // 等作品画出第一帧再揭开封面，避免闪一下黑屏
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            stage.classList.replace('is-loading', 'is-ready');
            poster.addEventListener('transitionend', () => poster.remove(), { once: true });
          }),
        );
      },
      { once: true },
    );

    stage.classList.add('is-loading');
    stage.prepend(frame);
    frame.focus();
  }

  main.querySelector('#load-button')!.addEventListener('click', loadScene);

  fullscreenButton.addEventListener('click', () => {
    if (!document.fullscreenEnabled) {
      window.open(entry, '_blank', 'noopener');
      return;
    }
    loadScene();
    if (document.fullscreenElement) void document.exitFullscreen();
    else void stage.requestFullscreen();
  });

  document.addEventListener('fullscreenchange', () => {
    fullscreenButton.textContent = document.fullscreenElement ? '退出全屏' : '全屏';
  });
}
