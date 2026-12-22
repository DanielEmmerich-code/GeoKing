import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { avatarLayers, defaultAvatar, options, readAvatar } from '../src/avatar/avatar.ts';

test('invalid saved fields fall back independently', () => {
  for (const raw of [null, '{}', 'null', 'broken', '{"outfit":"__proto__","hair":"constructor"}']) {
    assert.deepEqual(readAvatar(raw), defaultAvatar);
  }
  assert.deepEqual(readAvatar('{"skin":"invalid","hair":"part","unexpected":true}'),
    { ...defaultAvatar, hair: 'part' });
});

test('headwear uses trimmed hair and removal restores full hair', () => {
  for (const hair of Object.keys(options.hair)) {
    const config = { ...defaultAvatar, hair };
    assert.deepEqual(avatarLayers(config).slice(-2), [hair + 'Under', 'cap']);
    assert.deepEqual(avatarLayers({ ...config, headwear: 'beanie' }).slice(-2), [hair + 'Under', 'beanie']);
    assert.equal(avatarLayers({ ...config, headwear: 'none' }).at(-1), hair);
  }
});

test('all 81 avatars round-trip and reference matching square PNG layers', () => {
  const combos = new Set();
  const sprites = new Set();
  for (const hair of Object.keys(options.hair))
    for (const skin of Object.keys(options.skin))
      for (const outfit of Object.keys(options.outfit))
        for (const headwear of Object.keys(options.headwear)) {
          const config = { skin, outfit, hair, headwear };
          assert.deepEqual(readAvatar(JSON.stringify(config)), config);
          const layers = avatarLayers(config);
          combos.add(layers.join('/'));
          for (const layer of layers) sprites.add(layer);
        }
  assert.equal(combos.size, 81);
  assert.equal(sprites.size, 16);
  for (const layer of sprites) {
    const png = readFileSync(new URL('../assets/avatar/' + layer + '.png', import.meta.url));
    assert.equal(png.toString('ascii', 1, 4), 'PNG');
    assert.equal(png.readUInt32BE(16), 768);
    assert.equal(png.readUInt32BE(20), 768);
  }
});
