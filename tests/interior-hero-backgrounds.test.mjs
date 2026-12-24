import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';

const root = resolve(import.meta.dirname, '..');
const read = path => readFileSync(resolve(root, path), 'utf8');

test('the project, equipment and gallery headers each use a real, non-repeated photo', () => {
  for (const [page, photo] of [
    ['our-story.html', 'images/media/crew-truck-trailer.jpg'],
    ['gallery.html', 'images/landscape-bed-edge-01.jpg'],
    ['services.html', 'images/media/crew-truck-trailer.jpg'],
  ]) {
    const html = read(page);
    const hero = html.match(/<section class="(?:page-header|services-hero)"[\s\S]*?<\/section>/)[0];
    assert.ok(hero.includes('src="' + photo + '"'), page);
    assert.equal(html.split('src="' + photo + '"').length, 2, page);
  }
});

test('gallery photos belong to their service and each comparison is ordered as a pair', () => {
  const html = read('gallery.html');
  const groups = Object.fromEntries([...html.matchAll(/data-gallery="([^"]+)"[^>]*>([\s\S]*?)<\/section>/g)]
    .map(([, id, body]) => [id, body]));
  assert.deepEqual(Object.keys(groups), ['before-after', 'lawn', 'landscaping', 'irrigation', 'site']);
  assert.doesNotMatch(Object.values(groups).join(" "), /crew-truck-trailer|zero-turn-mower|pressure-washed-driveway/);
  assert.match(groups.lawn, /estate-lawn-close/);
  assert.match(groups.landscaping, /landscape-bed-walkthrough.mp4/);
  assert.match(groups.irrigation, /irrigation-trench/);
  assert.match(groups.site, /site-prep-equipment.mp4/);
  assert.doesNotMatch(groups.landscaping + groups.site, /irrigation-trench/);
  const photos = [...html.matchAll(/data-full="([^"]+)"/g)].map(match => match[1]);
  assert.equal(photos.length, new Set(photos).size);
  const pairs = groups['before-after'].split('class="job-pair"').slice(1);
  assert.equal(pairs.length, 5);
  for (const pair of pairs) {
    const paths = [...pair.matchAll(/data-full="([^"]+)"/g)].map(match => match[1]);
    assert.equal(paths.length, 2);
    assert.match(paths[0], /-before\.jpg$/);
    assert.equal(paths[1], paths[0].replace('-before.jpg', '-after.jpg'));
  }
});
