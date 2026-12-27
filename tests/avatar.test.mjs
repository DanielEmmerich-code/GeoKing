import { createHash } from 'node:crypto';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { avatarLayers, defaultAvatar, options, portraitLayers, readAvatar, skinMix } from '../src/avatar/avatar.ts';

test('invalid saved fields fall back independently', () => {
  for (const raw of [null, '{}', 'null', 'broken', '{"outfit":"__proto__","hair":"constructor"}']) {
    assert.deepEqual(readAvatar(raw), defaultAvatar);
  }
  assert.deepEqual(readAvatar('{"skin":"invalid","hair":"part","unexpected":true}'),
    { ...defaultAvatar, hair: 'part' });
});

test('default uses the original Figma export without any overlays', () => {
  assert.deepEqual(avatarLayers(defaultAvatar), ['amber']);
  const png = readFileSync(new URL('../assets/avatar/amber.png', import.meta.url));
  assert.equal(createHash('sha256').update(png).digest('hex'),
    '082e8cc6863d3971dad9b7aeccb7560bd520e0bb5bb0405ce5313cf584ce97e6');
});

test('removing headwear restores the selected hair without changing the outfit', () => {
  for (const hair of ['curls', 'crop', 'part']) {
    const config = { ...defaultAvatar, hair, outfit: 'jersey' };
    assert.deepEqual(avatarLayers({ ...config, headwear: 'none' }), ['amber', 'amber-' + hair, 'amber-jersey']);
    assert.deepEqual(avatarLayers({ ...config, headwear: 'beanie' }),
      ['amber', 'amber-' + hair + 'Beanie', 'amber-jersey']);
  }
});

test('all eleven selectors include the ten additional choices', () => {
  const counts = Object.fromEntries(Object.entries(options).map(([field, entries]) => [field, Object.keys(entries).length]));
  assert.deepEqual(counts, {
    hair: 13, headwear: 13, skin: 13, cheeks: 13, outfit: 13, eyes: 16,
    expression: 19, glasses: 16, frameColor: 16, beard: 16, beardColor: 16,
  });
});

test('existing portraits keep their look and new options survive saving', () => {
  const legacy = { hair: 'part', skin: 'umber', outfit: 'jersey', headwear: 'none' };
  assert.deepEqual(readAvatar(JSON.stringify(legacy)), { ...defaultAvatar, ...legacy });
  for (const [field, choices] of Object.entries(options)) {
    for (const id of Object.keys(choices)) {
      const config = { ...defaultAvatar, ...legacy, [field]: id };
      assert.deepEqual(readAvatar(JSON.stringify(config)), config);
    }
  }
  assert.deepEqual(readAvatar('{"eyes":"blue","expression":"invalid","glasses":"__proto__","beard":"full"}'),
    { ...defaultAvatar, eyes: 'blue', beard: 'full' });
});

test('all 81 base portraits round-trip and reference matching square PNG layers', () => {
  const combos = new Set();
  const sprites = new Set();
  for (const hair of ['curls', 'part', 'crop'])
    for (const skin of ['sand', 'amber', 'umber'])
      for (const outfit of ['hoodie', 'jacket', 'jersey'])
        for (const headwear of ['none', 'cap', 'beanie']) {
          const config = { ...defaultAvatar, skin, outfit, hair, headwear };
          assert.deepEqual(readAvatar(JSON.stringify(config)), config);
          const layers = avatarLayers(config);
          combos.add(layers.join('/'));
          for (const layer of layers) sprites.add(layer);
        }
  assert.equal(combos.size, 81);
  assert.equal(sprites.size, 33);
  for (const layer of sprites) {
    const png = readFileSync(new URL('../assets/avatar/' + layer + '.png', import.meta.url));
    assert.equal(png.toString('ascii', 1, 4), 'PNG');
    assert.equal(png.readUInt32BE(16), 336);
    assert.equal(png.readUInt32BE(20), 336);
  }
});

test('all skin tones and wardrobe combinations resolve to complete, distinct portraits', () => {
  const keys = field => Object.keys(options[field]);
  assert.deepEqual(Object.keys(skinMix).sort(), keys('skin').sort());
  const files = new Set();
  const combinations = new Set();
  for (const hair of keys('hair'))
    for (const headwear of keys('headwear'))
      for (const outfit of keys('outfit'))
        for (const skin of keys('skin')) {
          const config = { ...defaultAvatar, hair, headwear, outfit, skin };
          const { portrait, blend, opacity, extraHair, hat, clothing, covered } = portraitLayers(config);
          assert.ok(opacity >= 0 && opacity <= 1);
          const base = avatarLayers(portrait);
          const tint = avatarLayers({ ...portrait, skin: blend });
          const sides = extraHair && covered ? extraHair + 'Sides' : extraHair;
          const layers = [...base, ...tint, sides, hat, clothing].filter(Boolean);
          for (const id of layers) files.add(id);
          combinations.add(JSON.stringify([layers, opacity]));
        }
  assert.equal(combinations.size, 13 ** 4);
  for (const id of files) {
    const png = readFileSync(new URL('../assets/avatar/' + id + '.png', import.meta.url));
    assert.equal(png.readUInt32BE(16), 336);
    assert.equal(png.readUInt32BE(20), 336);
  }
  assert.equal(files.size, 73);
});
