import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile, readdir} from 'node:fs/promises';
import {join} from 'node:path';

async function ownerPages(dir) {
  const entries = await readdir(dir, {withFileTypes: true});
  const nested = await Promise.all(entries.map(entry => entry.isDirectory()
    ? ownerPages(join(dir, entry.name))
    : entry.name === 'index.html' ? [join(dir, entry.name)] : []));
  return nested.flat();
}

test('every owner tool has a direct link to the Owner Dashboard', async () => {
  const pages = (await ownerPages('dist/owner')).filter(path => path !== 'dist/owner/index.html');
  pages.push('dist/reviews/manage/index.html');
  for (const path of pages) {
    const html = await readFile(path, 'utf8');
    assert.match(html, /<a\b[^>]*href="\/owner\/"[^>]*>[^<]*Owner dashboard<\/a>/i, path);
  }
});

test('nested recipe tools retain their direct Recipe Catalog return links', async () => {
  const pages = (await ownerPages('dist/owner/recipes')).filter(path => path !== 'dist/owner/recipes/index.html');
  for (const path of pages) {
    const html = await readFile(path, 'utf8');
    assert.match(html, /<a\b[^>]*href="\/owner\/recipes\/"[^>]*>Back to Recipe (?:catalog|manager)<\/a>/i, path);
  }
});
