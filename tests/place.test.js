import { test } from 'node:test';
import assert from 'node:assert/strict';
import { F, rep, ifelse, placeBlock } from '../src/engine/blocks.js';

test('seçim yoksa blok programın sonuna eklenir', () => {
  const a = F(), b = F(), p = [a];
  assert.equal(placeBlock(p, b, null), b.id);
  assert.deepEqual(p.map((x) => x.id), [a.id, b.id]);
});

test('seçili bloğun hemen ardına eklenir', () => {
  const a = F(), c = F(), b = F(), p = [a, c];
  assert.equal(placeBlock(p, b, a.id), b.id);
  assert.deepEqual(p.map((x) => x.id), [a.id, b.id, c.id]);
});

test('döngü seçiliyse gövdenin sonuna eklenir ve döngü seçili kalır', () => {
  const inner = F(), loop = rep(3, inner), b = F(), p = [loop];
  assert.equal(placeBlock(p, b, loop.id), loop.id);
  assert.deepEqual(loop.body.map((x) => x.id), [inner.id, b.id]);
  assert.equal(p.length, 1);
});

test('eğer seçiliyse yeni blok ise dalının sonuna gider', () => {
  const t = F(), block = ifelse('ahead', [t], [F()]), b = F();
  placeBlock([block], b, block.id);
  assert.equal(block.then.at(-1).id, b.id);
  assert.equal(block.else.length, 1);
});
