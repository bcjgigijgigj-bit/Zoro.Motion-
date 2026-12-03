import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatTimecode,
  interpolateKeyframe,
  splitClipAtTime,
  getColorFilterString,
  getAspectRatioDimensions,
  clampZoomLevel,
  calculatePixelsPerSecond,
  getTimelineRulerTicks,
  exposureToMultiplier,
  temperatureToKelvin,
  getTransitionTransformStyle,
  getClipMaskStyle,
  getClipAnimationStyle,
  getTextEffectStyle,
  getTextAnimationStyle,
  DEFAULT_COLOR_ADJUSTMENTS,
  AUTO_SAVE_INTERVAL_MS,
  formatSavedClockTime,
  createUndoRedoStack,
  pushHistoryState,
  undoHistoryState,
  redoHistoryState,
  findClosestKeyframeIndex,
  toggleClipKeyframeAtTime,
  upsertClipKeyframeProperty,
  retimeClipKeyframe,
  getAdjacentKeyframeTime,
  reflowTimelineClips,
  Keyframe,
  VideoClip,
} from './editorLogic';

test('undo/redo stack tracks discrete edits, coalesces drags, and clears future on branch', () => {
  let stack = createUndoRedoStack({ text: 'A', exposure: 0 });

  // Discrete text change
  stack = pushHistoryState(stack, { text: 'B', exposure: 0 }, 'Edit text', { now: 1000 });
  assert.equal(stack.past.length, 1);
  assert.equal(stack.present.text, 'B');

  // Continuous slider drag coalesced within window
  stack = pushHistoryState(stack, { text: 'B', exposure: 15 }, 'Color grade', {
    coalesceKey: 'color:exposure',
    now: 2000,
  });
  stack = pushHistoryState(stack, { text: 'B', exposure: 45 }, 'Color grade', {
    coalesceKey: 'color:exposure',
    now: 2250,
  });
  assert.equal(stack.past.length, 2);
  assert.equal(stack.present.exposure, 45);

  // Undo reverts entire slider drag back to exposure 0
  const undo1 = undoHistoryState(stack);
  assert.equal(undo1.actionLabel, 'Color grade');
  assert.equal(undo1.stack.present.exposure, 0);
  assert.equal(undo1.stack.future.length, 1);

  // Redo restores exposure 45
  const redo1 = redoHistoryState(undo1.stack);
  assert.equal(redo1.actionLabel, 'Color grade');
  assert.equal(redo1.stack.present.exposure, 45);
  assert.equal(redo1.stack.future.length, 0);

  // Undo twice back to initial state, then make a new edit clearing redo future
  const undoTwice = undoHistoryState(undoHistoryState(redo1.stack).stack).stack;
  assert.equal(undoTwice.present.text, 'A');
  assert.equal(undoTwice.future.length, 2);

  const branched = pushHistoryState(undoTwice, { text: 'C', exposure: 0 }, 'New edit', { now: 5000 });
  assert.equal(branched.future.length, 0);
  assert.equal(branched.present.text, 'C');
});

test('auto-save interval and clock formatting behave as expected', () => {
  assert.equal(AUTO_SAVE_INTERVAL_MS, 30_000);
  const sampleDate = new Date(2026, 0, 15, 23, 42, 0).getTime();
  assert.equal(formatSavedClockTime(sampleDate), '11:42 PM');
  const morningDate = new Date(2026, 0, 15, 9, 5, 0).getTime();
  assert.equal(formatSavedClockTime(morningDate), '9:05 AM');
});

test('formatTimecode formats seconds, minutes and hundredths properly', () => {
  assert.equal(formatTimecode(0), '00:00.00');
  assert.equal(formatTimecode(3.5), '00:03.50');
  assert.equal(formatTimecode(65.12), '01:05.12');
  assert.equal(formatTimecode(-5), '00:00.00');
});

test('interpolateKeyframe computes smooth easing between keyframes', () => {
  const kf1: Keyframe = { time: 0, x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 };
  const kf2: Keyframe = { time: 2, x: 100, y: 50, scale: 2, rotation: 90, opacity: 0.5 };

  const before = interpolateKeyframe([kf1, kf2], -1);
  assert.equal(before.x, 0);

  const after = interpolateKeyframe([kf1, kf2], 3);
  assert.equal(after.x, 100);

  const mid = interpolateKeyframe([kf1, kf2], 1);
  assert.equal(mid.x, 50);
  assert.equal(mid.y, 25);
  assert.equal(mid.scale, 1.5);
  assert.equal(mid.rotation, 45);
  assert.equal(mid.opacity, 0.75);
});

test('splitClipAtTime splits clip at valid time boundary', () => {
  const sampleClip: VideoClip = {
    id: 'clip_01',
    name: 'Intro Clip',
    sourceUrl: 'test.mp4',
    thumbnailUrl: 'test.jpg',
    startTime: 2,
    duration: 8,
    sourceOffset: 0,
    speed: 1,
    volume: 100,
    colorAdjustments: { ...DEFAULT_COLOR_ADJUSTMENTS },
    keyframes: [
      { time: 3, x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 },
      { time: 7, x: 20, y: 20, scale: 1.2, rotation: 10, opacity: 0.8 },
    ],
  };

  const splitResult = splitClipAtTime(sampleClip, 5);
  assert.notEqual(splitResult, null);
  if (splitResult) {
    const [c1, c2] = splitResult;
    assert.equal(c1.startTime, 2);
    assert.equal(c1.duration, 3);
    assert.equal(c2.startTime, 5);
    assert.equal(c2.duration, 5);
  }

  assert.equal(splitClipAtTime(sampleClip, 2.05), null);
  assert.equal(splitClipAtTime(sampleClip, 9.95), null);
});

test('exposure and temperature helpers produce expected EV and Kelvin values', () => {
  assert.equal(exposureToMultiplier(0), 1);
  assert.ok(exposureToMultiplier(50) > 1.3);
  assert.ok(exposureToMultiplier(-50) < 0.8);

  assert.equal(temperatureToKelvin(0), 5600);
  assert.ok(temperatureToKelvin(50) < 5600);
  assert.ok(temperatureToKelvin(-50) > 5600);
});

test('getColorFilterString incorporates exposure, contrast, saturation, temperature, and LUT', () => {
  const normal = getColorFilterString({ ...DEFAULT_COLOR_ADJUSTMENTS });
  assert.ok(normal.includes('brightness(1.00)'));
  assert.ok(normal.includes('contrast(1.00)'));
  assert.ok(normal.includes('saturate(1.00)'));

  const graded = getColorFilterString({
    ...DEFAULT_COLOR_ADJUSTMENTS,
    exposure: 40,
    contrast: 125,
    saturation: 140,
    temperature: 50,
    lut: 'teal_orange',
    lutIntensity: 100,
  });
  assert.ok(!graded.includes('brightness(1.00)'));
  assert.ok(graded.includes('contrast(1.25)'));
  assert.ok(graded.includes('saturate(1.40)'));
  assert.ok(graded.includes('sepia'));
  assert.ok(graded.includes('hue-rotate(-12.0deg)'));
});

test('timeline zoom clamping, pixels per second, and ruler ticks scale dynamically', () => {
  assert.equal(clampZoomLevel(0.1), 0.4);
  assert.equal(clampZoomLevel(10), 4.0);
  assert.equal(clampZoomLevel(1.5), 1.5);

  const pps1 = calculatePixelsPerSecond(1.0);
  const pps2 = calculatePixelsPerSecond(2.0);
  assert.equal(pps2, pps1 * 2);

  const zoomedOutTicks = getTimelineRulerTicks(10, 0.5);
  const zoomedInTicks = getTimelineRulerTicks(10, 2.5);
  assert.ok(zoomedInTicks.length > zoomedOutTicks.length);
  assert.equal(zoomedInTicks[1].time - zoomedInTicks[0].time, 0.5);
  assert.equal(zoomedOutTicks[1].time - zoomedOutTicks[0].time, 2);
});

test('getTransitionTransformStyle computes zoom and fade at clip boundary', () => {
  const clip: VideoClip = {
    id: 'c1',
    name: 'Test',
    sourceUrl: '',
    thumbnailUrl: '',
    startTime: 0,
    duration: 4,
    sourceOffset: 0,
    speed: 1,
    volume: 100,
    colorAdjustments: { ...DEFAULT_COLOR_ADJUSTMENTS },
    keyframes: [],
    transitionOut: { type: 'zoom_in', duration: 1.0 },
  };

  const outside = getTransitionTransformStyle(clip, 2.0);
  assert.equal(outside.opacity, 1);
  assert.equal(outside.transform, '');

  const midTrans = getTransitionTransformStyle(clip, 3.5);
  assert.ok(midTrans.opacity < 1);
  assert.ok(midTrans.transform.includes('scale('));

  const whipRight = getTransitionTransformStyle(
    { ...clip, transitionOut: { type: 'whip_right', duration: 1.0 } },
    3.5
  );
  assert.ok(whipRight.transform.includes('translateX('));

  const flashFlare = getTransitionTransformStyle(
    { ...clip, transitionOut: { type: 'flash_flare', duration: 1.0 } },
    3.5
  );
  assert.ok(flashFlare.flashOpacity > 0.5);

  const rgbSplit = getTransitionTransformStyle(
    { ...clip, transitionOut: { type: 'rgb_split', duration: 1.0 } },
    3.5
  );
  assert.ok(rgbSplit.transform.includes('skewX('));

  const pullReveal = getTransitionTransformStyle(
    { ...clip, transitionOut: { type: 'pull_reveal', duration: 1.0 } },
    3.8
  );
  assert.ok(pullReveal.transform.includes('scale('));
  assert.ok(pullReveal.flashOpacity > 0);

  const pullInFlash = getTransitionTransformStyle(
    { ...clip, transitionOut: { type: 'pull_in_flash', duration: 1.0 } },
    3.5
  );
  assert.ok(pullInFlash.transform.includes('scale('));
  assert.ok(pullInFlash.flashOpacity > 0.5);

  const pullOut = getTransitionTransformStyle(
    { ...clip, transitionOut: { type: 'pull_out', duration: 1.0 } },
    3.5
  );
  assert.ok(pullOut.transform.includes('scale(0.'));
});

test('getClipMaskStyle returns clipPath for circle/heart/filmstrip and supports invert', () => {
  assert.deepEqual(getClipMaskStyle('none'), {});
  assert.ok(getClipMaskStyle('circle').clipPath?.includes('circle('));
  assert.ok(getClipMaskStyle('heart').clipPath?.includes('polygon('));
  assert.equal(getClipMaskStyle('filmstrip').clipPath, 'inset(18% 0% 18% 0%)');
  assert.equal(getClipMaskStyle('split').clipPath, 'inset(0% 0% 50% 0%)');
  assert.equal(getClipMaskStyle('split', true).clipPath, 'inset(50% 0% 0% 0%)');
  assert.ok(getClipMaskStyle('filmstrip', true).clipPath?.includes('evenodd'));
  assert.ok(getClipMaskStyle('circle', true).maskImage?.includes('radial-gradient'));
});

test('getClipAnimationStyle handles in, out, and combo clip animations', () => {
  const baseClip: VideoClip = {
    id: 'c_anim',
    name: 'Anim Clip',
    sourceUrl: '',
    thumbnailUrl: '',
    startTime: 1,
    duration: 4,
    sourceOffset: 0,
    speed: 1,
    volume: 100,
    colorAdjustments: { ...DEFAULT_COLOR_ADJUSTMENTS },
    keyframes: [],
  };

  const fadeInMid = getClipAnimationStyle(
    { ...baseClip, animation: { category: 'in', id: 'fade_in', duration: 1.0 } },
    1.5
  );
  assert.equal(fadeInMid.opacity, 0.5);

  const fadeOutMid = getClipAnimationStyle(
    { ...baseClip, animation: { category: 'out', id: 'fade_out', duration: 1.0 } },
    4.5
  );
  assert.equal(fadeOutMid.opacity, 0.5);

  const endlessMid = getClipAnimationStyle(
    { ...baseClip, animation: { category: 'combo', id: 'endless', duration: 2.0 } },
    3.0
  );
  assert.equal(endlessMid.opacity, 1);
  assert.ok(endlessMid.transform.includes('scale('));
});

test('getColorFilterString incorporates HSL channels and QualityEnhanceSettings', () => {
  const enhanced = getColorFilterString(
    {
      ...DEFAULT_COLOR_ADJUSTMENTS,
      hsl: {
        red: { hue: 40, saturation: 50, luminance: 20 },
      },
    },
    { mode: 'ultra_hd', autoEnhance: true, noiseReduction: 60 }
  );
  assert.ok(enhanced.includes('hue-rotate(10.0deg)'));
  assert.ok(!enhanced.includes('brightness(1.00)'));
  assert.ok(!enhanced.includes('contrast(1.00)'));
});

test('getAspectRatioDimensions gives correct aspect ratio dimensions including 2:1 and 2.35:1', () => {
  const vert = getAspectRatioDimensions('9:16', 720);
  assert.equal(vert.width, 405);
  assert.equal(vert.height, 720);

  const twoOne = getAspectRatioDimensions('2:1', 720);
  assert.equal(twoOne.width, 720);
  assert.equal(twoOne.height, 360);
  assert.equal(twoOne.aspectRatio, '2/1');

  const scope = getAspectRatioDimensions('2.35:1', 720);
  assert.equal(scope.width, 720);
  assert.equal(scope.height, Math.round(720 / 2.35));
  assert.equal(scope.aspectRatio, '2.35/1');
});

test('getTextEffectStyle computes styles for CapCut text effects and defaults cleanly', () => {
  assert.deepEqual(getTextEffectStyle('none'), {});

  const neon = getTextEffectStyle('neon_cyan', '#ffffff');
  assert.ok(neon.textShadow?.includes('#00e5ff'));
  assert.ok(neon.WebkitTextStroke?.includes('#00e5ff'));

  const gold = getTextEffectStyle('gold_foil', '#ffffff');
  assert.equal(gold.WebkitBackgroundClip, 'text');
  assert.equal(gold.WebkitTextFillColor, 'transparent');

  const hollow = getTextEffectStyle('hollow_stroke', '#ffd60a');
  assert.equal(hollow.color, 'transparent');
  assert.ok(hollow.WebkitTextStroke?.includes('#ffd60a'));
});

test('getTextAnimationStyle computes fade, zoom, slide_up, typewriter, and pop cleanly', () => {
  const base = { text: 'HELLO WORLD', startTime: 1, duration: 3 };
  const fade = getTextAnimationStyle({ ...base, animation: 'fade' }, 1.25);
  assert.equal(fade.opacity, 0.5);
  assert.equal(fade.displayText, 'HELLO WORLD');

  const zoom = getTextAnimationStyle({ ...base, animation: 'zoom' }, 1.25);
  assert.ok(zoom.transform.includes('scale('));

  const slide = getTextAnimationStyle({ ...base, animation: 'slide_up' }, 1.25);
  assert.ok(slide.transform.includes('translateY('));

  const pop = getTextAnimationStyle({ ...base, animation: 'pop' }, 1.25);
  assert.ok(pop.transform.includes('scale('));

  const typeMid = getTextAnimationStyle({ ...base, animation: 'typewriter' }, 1.5);
  assert.ok(typeMid.displayText.length < 'HELLO WORLD'.length);
  assert.ok(typeMid.displayText.length >= 1);

  const laser = getTextAnimationStyle({ ...base, animation: 'laser_cut' }, 1.3);
  assert.ok(laser.clipPath?.includes('inset('));
  assert.ok(laser.transform.includes('translateX('));

  const dust = getTextAnimationStyle({ ...base, animation: 'golden_dust' }, 1.3);
  assert.ok(dust.filter?.includes('blur('));

  const wipeRight = getTextAnimationStyle({ ...base, animation: 'wipe_right' }, 1.3);
  assert.ok(wipeRight.clipPath?.includes('inset('));

  const pulse = getTextAnimationStyle({ ...base, animation: 'pulse_loop' }, 2.2);
  assert.ok(pulse.transform.includes('scale('));
});

test('getClipMaskStyle supports rounded and cinema masks and hue filter works', () => {
  assert.equal(getClipMaskStyle('rounded').clipPath, 'inset(12% 8% 12% 8% round 30px)');
  assert.equal(getClipMaskStyle('cinema').clipPath, 'inset(28% 0% 28% 0%)');
  assert.ok(getClipMaskStyle('rounded', true).clipPath?.includes('evenodd'));
  assert.ok(getClipMaskStyle('cinema', true).clipPath?.includes('evenodd'));

  const hued = getColorFilterString({ ...DEFAULT_COLOR_ADJUSTMENTS, hue: 90, lut: 'sunset' });
  assert.ok(hued.includes('hue-rotate(90.0deg)'));
  assert.ok(hued.includes('sepia(30.0%)'));
});

test('timeline keyframe helpers toggle, upsert, retime, navigate, and reflow keyframes cleanly', () => {
  const clip: VideoClip = {
    id: 'c_kf',
    name: 'Keyframe Clip',
    sourceUrl: '',
    thumbnailUrl: '',
    startTime: 2,
    duration: 6,
    sourceOffset: 0,
    speed: 1,
    volume: 100,
    colorAdjustments: { ...DEFAULT_COLOR_ADJUSTMENTS },
    keyframes: [],
  };

  // Toggling outside clip end clamps to clip bounds [2, 8]
  const add1 = toggleClipKeyframeAtTime(clip, 10);
  assert.equal(add1.added, true);
  assert.equal(add1.keyframeTime, 8);
  assert.equal(add1.clip.keyframes.length, 1);

  // Upsert creates a keyframe at t=4 with scale=1.5, rotation=30
  const up1 = upsertClipKeyframeProperty(add1.clip, 4, { x: 40, y: -20, scale: 1.5, rotation: 30 });
  assert.equal(up1.keyframeTime, 4);
  assert.equal(up1.clip.keyframes.length, 2);
  assert.equal(up1.clip.keyframes[0].time, 4);
  assert.equal(up1.clip.keyframes[0].rotation, 30);

  // Closest keyframe detection matches within tolerance and picks closest
  assert.equal(findClosestKeyframeIndex(up1.clip.keyframes, 4.08), 0);
  assert.equal(findClosestKeyframeIndex(up1.clip.keyframes, 7.95), 1);
  assert.equal(findClosestKeyframeIndex(up1.clip.keyframes, 6.0), -1);

  // Updating near existing keyframe edits it rather than adding duplicate
  const up2 = upsertClipKeyframeProperty(up1.clip, 4.05, { rotation: 60 });
  assert.equal(up2.clip.keyframes.length, 2);
  assert.equal(up2.clip.keyframes[0].rotation, 60);

  // Adjacent navigation
  assert.equal(getAdjacentKeyframeTime(up2.clip.keyframes, 4, 'next'), 8);
  assert.equal(getAdjacentKeyframeTime(up2.clip.keyframes, 8, 'prev'), 4);
  assert.equal(getAdjacentKeyframeTime(up2.clip.keyframes, 8, 'next'), null);

  // Retiming keyframe updates timestamp and re-sorts order if crossed
  const retimed = retimeClipKeyframe(up2.clip, 1, 3);
  assert.equal(retimed.keyframeTime, 3);
  assert.equal(retimed.newIndex, 0);
  assert.equal(retimed.clip.keyframes[0].time, 3);
  assert.equal(retimed.clip.keyframes[1].time, 4);

  // Toggling at existing keyframe removes it
  const removed = toggleClipKeyframeAtTime(retimed.clip, 3.05);
  assert.equal(removed.added, false);
  assert.equal(removed.clip.keyframes.length, 1);
  assert.equal(removed.clip.keyframes[0].time, 4);

  // Reflow shifts keyframe timestamps along with clip startTime
  const reflowed = reflowTimelineClips([
    { ...clip, id: 'c_first', startTime: 0, duration: 5, keyframes: [] },
    removed.clip,
  ]);
  assert.equal(reflowed[1].startTime, 5);
  assert.equal(reflowed[1].keyframes[0].time, 7);
});



