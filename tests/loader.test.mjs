import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');

test('homepage opens on the real project without blocking on video', () => {
  const homepage = read('index.html');
  assert.match(homepage, /src="images\/landscape-bed-front-01\.jpg"[^>]*fetchpriority="high"/);
  assert.doesNotMatch(homepage, /vimeo|data-loader-video|js\/loader\.js|bayou-mower/i);
  assert.match(homepage, /<video[^>]*controls[^>]*playsinline[^>]*preload="none"/);
  assert.doesNotMatch(homepage, /<video[^>]*autoplay/);
  assert.match(homepage, /data-clip="landscape-bed-walkthrough"/);
  assert.match(homepage, /data-clip="site-prep-equipment"/);
});

test('loader MP4 is a compact browser-streamable asset', () => {
  const videoPath = resolve(root, 'media/ascension-loader-bg.mp4');
  const stats = statSync(videoPath);
  const header = readFileSync(videoPath).subarray(0, 64).toString('latin1');

  assert.ok(stats.size > 100_000, 'loader video should contain real footage');
  assert.ok(stats.size < 8_000_000, 'loader video should remain under 8 MB');
  assert.match(header, /ftyp/, 'loader video should be an MP4 file');
});
