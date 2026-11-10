import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

const inlineScript = /<script>([\s\S]*?)<\/script>/.exec(read('index.html'))[1];
const hash = createHash('sha256').update(inlineScript).digest('base64');

describe('content security policy', () => {
  it.each(['public/_headers', 'public/.htaccess'])('%s allows the theme script', (path) => {
    expect(read(path)).toContain(`'sha256-${hash}'`);
  });

  it.each(['404.html', 'privacidad/index.html', 'terminos/index.html'])(
    '%s shares the theme script',
    (path) => {
      expect(/<script>([\s\S]*?)<\/script>/.exec(read(path))[1]).toBe(inlineScript);
    },
  );
});
