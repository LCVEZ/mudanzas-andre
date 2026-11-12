import { readFile, readdir, writeFile } from 'node:fs/promises';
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
    /data-focus|hero__variant/,
    /^\.(site-header|brand|theme-toggle|sprite|action-bar|scroll-progress|ticker)/,
  ],
  logLevel: 'warn',
});

// Beasties strips @font-face from critical CSS; fonts must be declared before first paint.
async function readFontFaces() {
  const assets = await readdir('dist/assets');
  const stylesheet = assets.find((file) => file.endsWith('.css'));
  const css = await readFile(`dist/assets/${stylesheet}`, 'utf8');
  return css.match(/@font-face\{[^}]*\}/g).join('');
}

const fontFaces = await readFontFaces();

for (const page of PAGES) {
  const path = `dist/${page}`;
  const html = await beasties.process(await readFile(path, 'utf8'));
  await writeFile(path, html.replace('<style>', `<style>${fontFaces}`));
}
