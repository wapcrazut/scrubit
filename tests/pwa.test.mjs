// Checks that the offline setup stays consistent as files change, and that the app
// never registers a way for photos to be uploaded.
// The behaviour itself needs a browser; these catch the mistakes that break it silently.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (path) => fs.readFileSync(new URL(path, root), 'utf8');
const sw = read('sw.js');
const manifest = JSON.parse(read('manifest.webmanifest'));

const savedFiles = [.../const FILES = \[([\s\S]*?)\];/.exec(sw)[1].matchAll(/'([^']+)'/g)].map(m => m[1]);

const isLocal = (ref) => !/^(https?:|data:|mailto:|#)/.test(ref);
const localRefs = [
  ...[...read('index.html').matchAll(/\s(?:href|src)="([^"]+)"/g)].map(m => m[1]),
  ...[...read('styles.css').matchAll(/url\(['"]?([^'")]+)['"]?\)/g)].map(m => m[1]),
  ...manifest.icons.map(icon => icon.src)
].filter(isLocal);

test('every file saved for offline use exists', () => {
  for (const file of savedFiles) {
    const path = file === './' ? 'index.html' : file;
    assert.ok(fs.existsSync(new URL(path, root)), `sw.js lists ${file}, which does not exist`);
  }
});

test('every local file the page, styles and manifest use is saved for offline use', () => {
  assert.ok(localRefs.length > 10, 'expected to find the page\'s local files');
  for (const ref of localRefs) {
    assert.ok(savedFiles.includes(ref), `${ref} is used but missing from FILES in sw.js, so it won't work offline`);
  }
  assert.ok(savedFiles.includes('./'), 'the start page ./ is missing from FILES in sw.js');
});

test('the app does not register for the system Share menu', () => {
  // Shared photos would arrive as an upload to the site, and reach the server whenever the
  // service worker is missing. See "Privacy properties" in docs/HOW_IT_WORKS.md.
  assert.equal(manifest.share_target, undefined, 'manifest.webmanifest must not declare share_target');
});

test('the service worker only answers GET requests', () => {
  assert.match(sw, /req\.method !== 'GET'/);
  assert.doesNotMatch(sw, /formData\(|method === 'POST'/);
});
