import '../styles/main.css';
import { site } from '../data/site';
import { esc } from './html';

export function mountLayout(content: string, pageTitle?: string): HTMLElement {
  document.title = pageTitle ? `${pageTitle} - ${site.title}` : site.title;

  const app = document.querySelector<HTMLElement>('#app')!;
  app.innerHTML = `
    <header class="site-header">
      <a class="brand" href="./">
        <img src="favicon.svg" alt="" width="28" height="28" />
        <span>${esc(site.title)}</span>
      </a>
    </header>
    <main class="site-main">${content}</main>
    <footer class="site-footer">${esc(site.footer)} · ${new Date().getFullYear()}</footer>
  `;
  return app.querySelector<HTMLElement>('.site-main')!;
}
