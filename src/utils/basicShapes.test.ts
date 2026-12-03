import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BASIC_GRAPHS_PRESETS,
  BASIC_SHAPES_CATALOG,
  BEZIER_PRESETS,
  SHAPE_PALETTE_SWATCHES,
  computeShapeMotionOffset,
  createDefaultBasicShapeLayer,
  evaluateCubicBezier,
  formatStudioCoord,
} from './basicShapes';

test('BASIC_SHAPES_CATALOG contains all 15 reference shapes in exact 5x3 order', () => {
  assert.equal(BASIC_SHAPES_CATALOG.length, 15);
  assert.deepEqual(
    BASIC_SHAPES_CATALOG.map((s) => s.id),
    [
      'circle',
      'rounded_square',
      'plus',
      'ring_arc',
      'triangle',
      'pie',
      'hexagon',
      'flower',
      'arrow',
      'trapezoid',
      'square',
      'star',
      'thin_line',
      'thick_bar',
      'step_poly',
    ]
  );
  assert.equal(BEZIER_PRESETS.length, 4);
  assert.equal(BASIC_GRAPHS_PRESETS.length, 12);
  assert.equal(SHAPE_PALETTE_SWATCHES.length, 18);
});

test('createDefaultBasicShapeLayer initializes reference motion and styling defaults', () => {
  const layer = createDefaultBasicShapeLayer('rounded_square', 1.5, 4.0, 1);
  assert.equal(layer.shapeId, 'rounded_square');
  assert.equal(layer.name, 'Rounded Square 1');
  assert.equal(layer.angle, 45);
  assert.equal(layer.frequency, 2.0);
  assert.equal(layer.magnitude, 25);
  assert.equal(layer.scale, 1);
  assert.equal(layer.opacity, 100);
  assert.equal(layer.fillType, 'solid');
  assert.equal(layer.blendMode, 'normal');
  assert.deepEqual(layer.effectsStack, []);
});

test('evaluateCubicBezier handles endpoints and linear/eased curves accurately', () => {
  assert.equal(evaluateCubicBezier(0, 0.22, 0.34, 0.86, 0.94), 0);
  assert.equal(evaluateCubicBezier(1, 0.22, 0.34, 0.86, 0.94), 1);
  const linearMid = evaluateCubicBezier(0.5, 0, 0, 1, 1);
  assert.ok(Math.abs(linearMid - 0.5) < 0.01);
  const easeInQuarter = evaluateCubicBezier(0.25, 0.42, 0, 1, 1);
  assert.ok(easeInQuarter < 0.25);
});

test('computeShapeMotionOffset computes directional oscillation from angle, frequency, magnitude', () => {
  const layer = createDefaultBasicShapeLayer('star', 0, 5, 1);
  const zeroMag = computeShapeMotionOffset({ ...layer, magnitude: 0 }, 0.25);
  assert.deepEqual(zeroMag, { dx: 0, dy: 0 });

  const horiz = computeShapeMotionOffset(
    { ...layer, angle: 0, frequency: 1, magnitude: 40, bezier: [0, 0, 1, 1] },
    0.5
  );
  assert.ok(horiz.dx > 10);
  assert.ok(Math.abs(horiz.dy) < 0.001);

  const diag = computeShapeMotionOffset(
    { ...layer, angle: 45, frequency: 1, magnitude: 40, bezier: [0, 0, 1, 1] },
    0.5
  );
  assert.ok(Math.abs(diag.dx - diag.dy) < 0.01);
});

test('formatStudioCoord formats studio numeric readouts to 2 decimals', () => {
  assert.equal(formatStudioCoord(0, 449.67), '449.67');
  assert.equal(formatStudioCoord(10.5, 985.14), '995.64');
});
