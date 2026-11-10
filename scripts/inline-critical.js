import { readFile, writeFile } from 'node:fs/promises';
import Beasties from 'beasties';

const PAGES = ['index.html', 'privacidad/index.html', 'terminos/index.html', '404.html'];

const beasties = new Beasties({
  path: 'dist',
  publicPath: '/',
  preload: 'body',
  pruneSource: false,
  inlineFonts: false,
  preloadFonts: false,
  allowRules: [
    /data-theme/,
    /^\.(site-header|brand|theme-toggle|sprite|action-bar|scroll-progress|ticker)/,
  ],
  logLevel: 'warn',
});

for (const page of PAGES) {
  const path = `dist/${page}`;
  const html = await readFile(path, 'utf8');
  await writeFile(path, await beasties.process(html));
}
