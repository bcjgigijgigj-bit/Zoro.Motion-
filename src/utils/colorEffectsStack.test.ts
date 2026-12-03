import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildChannelRemapColorMatrixValues,
  COLORING_STACK_PRESETS,
  compileEffectsStackToVisuals,
  createDefaultLayerEffect,
  LAYER_EFFECT_CATALOG,
} from './colorEffectsStack';

test('LAYER_EFFECT_CATALOG includes all 9 Alight coloring & matte effects', () => {
  assert.equal(LAYER_EFFECT_CATALOG.length, 9);
  const types = LAYER_EFFECT_CATALOG.map((e) => e.type);
  assert.deepEqual(types, [
    'copy_background',
    'gradient_overlay',
    'exposure_gamma',
    'saturation_vibrance',
    'highlights_shadows',
    'brightness_contrast',
    'gaussian_blur',
    'sharpen',
    'channel_remap',
  ]);
  assert.equal(COLORING_STACK_PRESETS.length, 3);
});

test('buildChannelRemapColorMatrixValues computes valid 20-element SVG feColorMatrix string', () => {
  const identity = buildChannelRemapColorMatrixValues({ r: 'R', g: 'G', b: 'B', a: 'A' });
  assert.equal(identity, '1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 1 0');

  const swapped = buildChannelRemapColorMatrixValues({ r: 'R', g: 'G', b: 'A', a: 'Y' });
  const parts = swapped.split(' ').map(Number);
  assert.equal(parts.length, 20);
  // B row mapped to A -> index 13 = 1
  assert.equal(parts[13], 1);
  // A row mapped to Y -> luminance weights 0.2126, 0.7152, 0.0722
  assert.ok(Math.abs(parts[15] - 0.2126) < 0.001);
  assert.ok(Math.abs(parts[16] - 0.7152) < 0.001);
});

test('compileEffectsStackToVisuals generates CSS filters, gradient overlays, sharpen, and channel remap', () => {
  const stack = [
    createDefaultLayerEffect('copy_background'),
    createDefaultLayerEffect('gradient_overlay'),
    createDefaultLayerEffect('gaussian_blur'),
    createDefaultLayerEffect('exposure_gamma'),
    createDefaultLayerEffect('sharpen'),
    createDefaultLayerEffect('channel_remap'),
  ];

  const compiled = compileEffectsStackToVisuals(stack);
  assert.equal(compiled.hasCopyBackground, true);
  assert.equal(compiled.gradientOverlays.length, 1);
  assert.equal(compiled.gradientOverlays[0].blendMode, 'multiply');
  assert.ok(compiled.cssFilter.includes('blur(4.8px)'));
  assert.ok(compiled.cssFilter.includes('brightness('));
  assert.ok(compiled.sharpenStrength > 0);
  assert.deepEqual(compiled.channelRemap, { r: 'R', g: 'G', b: 'A', a: 'Y' });
});

test('compileEffectsStackToVisuals ignores disabled effects', () => {
  const blur = { ...createDefaultLayerEffect('gaussian_blur'), enabled: false };
  const compiled = compileEffectsStackToVisuals([blur]);
  assert.equal(compiled.cssFilter, 'none');
  assert.equal(compiled.hasCopyBackground, false);
  assert.equal(compiled.gradientOverlays.length, 0);
});
