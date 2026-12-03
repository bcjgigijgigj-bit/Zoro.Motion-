/**
 * Zoro Motion - Core Video Editor Calculation & State Utilities
 */

export type EasingType = 'linear' | 'ease_in' | 'ease_out' | 'ease_in_out';

export interface Keyframe {
  time: number; // in seconds
  x: number; // offset px
  y: number; // offset px
  scale: number; // 1 = 100%
  rotation: number; // in degrees
  opacity: number; // 0 to 1
  easing?: EasingType;
}

export type HslChannel =
  | 'red'
  | 'orange'
  | 'yellow'
  | 'green'
  | 'cyan'
  | 'blue'
  | 'purple'
  | 'magenta';

export interface HslAdjustment {
  hue: number; // -100 to +100
  saturation: number; // -100 to +100
  luminance: number; // -100 to +100
}

export interface ColorAdjustments {
  exposure: number; // -100 to +100 (0 = neutral 0.00 EV)
  brightness: number; // 0 to 200 (100 = normal)
  contrast: number; // 0 to 200 (100 = normal)
  saturation: number; // 0 to 200 (100 = normal)
  temperature: number; // -100 to +100 (0 = neutral 5600K)
  tint: number; // -100 to +100
  vignette: number; // 0 to 100
  sharpness: number; // 0 to 100
  hue?: number; // -180 to 180
  fade?: number; // 0 to 100
  lut?: string;
  lutIntensity?: number; // 0 to 100
  hsl?: Partial<Record<HslChannel, HslAdjustment>>;
  effectsStack?: import('./colorEffectsStack').LayerEffectItem[];
}

export type TransitionType =
  | 'none'
  | 'dissolve'
  | 'black_fade'
  | 'white_flash'
  | 'cross_blur'
  | 'zoom_in'
  | 'zoom_out'
  | 'whip_left'
  | 'whip_right'
  | 'slide_up'
  | 'spin'
  | 'flash_flare'
  | 'dream_burn'
  | 'exposure_flash'
  | 'glitch_cut'
  | 'rgb_split'
  | 'crt_off'
  | 'pixel_blur'
  | 'pull_reveal'
  | 'pull_snap'
  | 'clap_pull'
  | 'pull_down'
  | 'pull_in_flash'
  | 'pull_up'
  | 'pull_in_2'
  | 'pull_in'
  | 'pull_out'
  | (string & {});

export interface ClipTransition {
  type: TransitionType;
  duration: number; // 0.2 to 2.0 seconds
}

export type MaskShape =
  | 'none'
  | 'circle'
  | 'rectangle'
  | 'heart'
  | 'star'
  | 'filmstrip'
  | 'split'
  | 'rounded'
  | 'cinema';

export type ClipAnimationCategory = 'in' | 'out' | 'combo';

export interface ClipAnimation {
  category: ClipAnimationCategory;
  id: string;
  duration: number; // 0.2 to 2.5 seconds
}

export interface QualityEnhanceSettings {
  mode: 'none' | 'ultra_hd' | 'portrait_hd' | 'hd_ai';
  autoEnhance: boolean;
  noiseReduction: number; // 0 to 100
}

export interface ClipTransform {
  x: number; // -150 to 150
  y: number; // -150 to 150
  scale: number; // 0.4 to 2.5
  rotation: number; // -180 to 180
}

export type BlendMode =
  | 'normal'
  | 'darken'
  | 'multiply'
  | 'color-burn'
  | 'linear-burn'
  | 'darker-color'
  | 'lighten'
  | 'screen'
  | 'color-dodge'
  | 'linear-dodge'
  | 'overlay'
  | 'soft-light'
  | 'hard-light'
  | 'soft-overlay'
  | 'vivid-light'
  | 'linear-light'
  | 'difference'
  | 'exclusion'
  | 'subtract'
  | 'divide';

export function toCssMixBlendMode(
  mode?: BlendMode
):
  | 'normal'
  | 'darken'
  | 'multiply'
  | 'color-burn'
  | 'lighten'
  | 'screen'
  | 'color-dodge'
  | 'overlay'
  | 'soft-light'
  | 'hard-light'
  | 'difference'
  | 'exclusion' {
  switch (mode) {
    case 'linear-burn':
      return 'color-burn';
    case 'darker-color':
      return 'darken';
    case 'linear-dodge':
      return 'color-dodge';
    case 'soft-overlay':
      return 'soft-light';
    case 'vivid-light':
    case 'linear-light':
      return 'hard-light';
    case 'subtract':
      return 'difference';
    case 'divide':
      return 'exclusion';
    case 'darken':
    case 'multiply':
    case 'color-burn':
    case 'lighten':
    case 'screen':
    case 'color-dodge':
    case 'overlay':
    case 'soft-light':
    case 'hard-light':
    case 'difference':
    case 'exclusion':
    case 'normal':
      return mode;
    default:
      return 'normal';
  }
}

export interface VideoClip {
  id: string;
  name: string;
  sourceUrl: string;
  thumbnailUrl: string;
  startTime: number; // timeline start position
  duration: number; // timeline duration
  sourceOffset: number; // offset into source
  speed: number; // 1.0 = normal
  speedCurve?: 'none' | 'montage' | 'hero' | 'bullet' | 'jump_cut';
  volume: number; // 0 to 200
  fadeIn?: number; // seconds
  fadeOut?: number; // seconds
  voiceEffect?: 'normal' | 'deep_male' | 'echo' | 'robot' | 'chipmunk' | 'megaphone';
  reversed?: boolean;
  flipHorizontal?: boolean;
  flipVertical?: boolean;
  opacity?: number; // 0 to 100
  baseRotation?: number; // 0, 90, 180, 270
  colorAdjustments: ColorAdjustments;
  keyframes: Keyframe[];
  filterEffect?: string;
  effectIntensity?: number; // 0 to 100
  effectSpeed?: number; // 0.1 to 2.5
  effectRange?: number; // 0 to 100
  transitionOut?: ClipTransition;
  blendMode?: BlendMode;
  maskShape?: MaskShape;
  maskInvert?: boolean;
  animation?: ClipAnimation;
  qualityEnhance?: QualityEnhanceSettings;
  transform?: ClipTransform;
}

export type TextAnimationId =
  | 'none'
  | 'fade'
  | 'slide_up'
  | 'zoom'
  | 'typewriter'
  | 'bounce'
  | 'pop'
  | 'laser_cut'
  | 'golden_dust'
  | 'blur_wipe_right'
  | 'snow_flutter'
  | 'prairie_fire'
  | 'wipe_right'
  | 'snow_light_blur'
  | 'fade_out'
  | 'zoom_out'
  | 'wipe_left'
  | 'blur_out'
  | 'pulse_loop'
  | 'float_loop'
  | 'flash_glow'
  | 'shake_loop';

export interface TextOverlay {
  id: string;
  text: string;
  startTime: number;
  duration: number;
  x: number;
  y: number;
  fontSize: number;
  color: string;
  strokeColor?: string;
  strokeWidth?: number;
  bgColor?: string;
  fontFamily: string;
  bold?: boolean;
  italic?: boolean;
  opacity?: number; // 0 to 1
  rotation?: number; // degrees
  shadowEnabled?: boolean;
  glowEnabled?: boolean;
  underline?: boolean;
  letterSpacing?: number;
  textAlign?: 'left' | 'center' | 'right';
  textEffect?: string;
  bubbleStyle?: string;
  animation: TextAnimationId;
  animationDuration?: number;
  keyframes: Keyframe[];
  isCaption?: boolean;
}

export interface AudioTrack {
  id: string;
  title: string;
  artist: string;
  startTime: number;
  duration: number;
  volume: number;
  audioUrl: string;
  waveformData?: number[];
  isBrandSafe?: boolean;
}

export const DEFAULT_COLOR_ADJUSTMENTS: ColorAdjustments = {
  exposure: 0,
  brightness: 100,
  contrast: 100,
  saturation: 100,
  temperature: 0,
  tint: 0,
  vignette: 0,
  sharpness: 0,
  hue: 0,
  fade: 0,
  lut: 'none',
  lutIntensity: 100,
};

export function formatTimecode(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) seconds = 0;
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const hundredths = Math.floor((seconds % 1) * 100);

  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${pad(mins)}:${pad(secs)}.${pad(hundredths)}`;
}

export const AUTO_SAVE_INTERVAL_MS = 30_000;
export const MAX_UNDO_HISTORY = 40;
export const HISTORY_COALESCE_WINDOW_MS = 800;

export interface HistoryEntry<T> {
  state: T;
  label: string;
}

export interface UndoRedoStack<T> {
  past: HistoryEntry<T>[];
  present: T;
  future: HistoryEntry<T>[];
  lastCoalesceKey?: string;
  lastCoalesceAt?: number;
}

export function createUndoRedoStack<T>(initialState: T): UndoRedoStack<T> {
  return {
    past: [],
    present: initialState,
    future: [],
  };
}

export interface PushHistoryOptions {
  coalesceKey?: string;
  now?: number;
  maxHistory?: number;
  coalesceWindowMs?: number;
}

export function pushHistoryState<T>(
  stack: UndoRedoStack<T>,
  nextState: T,
  label: string,
  options: PushHistoryOptions = {}
): UndoRedoStack<T> {
  const {
    coalesceKey,
    now = Date.now(),
    maxHistory = MAX_UNDO_HISTORY,
    coalesceWindowMs = HISTORY_COALESCE_WINDOW_MS,
  } = options;

  const canCoalesce =
    Boolean(coalesceKey) &&
    stack.past.length > 0 &&
    stack.lastCoalesceKey === coalesceKey &&
    typeof stack.lastCoalesceAt === 'number' &&
    now - stack.lastCoalesceAt <= coalesceWindowMs;

  if (canCoalesce) {
    return {
      past: stack.past,
      present: nextState,
      future: [],
      lastCoalesceKey: coalesceKey,
      lastCoalesceAt: now,
    };
  }

  const nextPast = [...stack.past, { state: stack.present, label }].slice(-maxHistory);
  return {
    past: nextPast,
    present: nextState,
    future: [],
    lastCoalesceKey: coalesceKey,
    lastCoalesceAt: coalesceKey ? now : undefined,
  };
}

export function undoHistoryState<T>(
  stack: UndoRedoStack<T>
): { stack: UndoRedoStack<T>; actionLabel: string | null } {
  if (stack.past.length === 0) {
    return { stack, actionLabel: null };
  }
  const previousEntry = stack.past[stack.past.length - 1];
  return {
    stack: {
      past: stack.past.slice(0, -1),
      present: previousEntry.state,
      future: [{ state: stack.present, label: previousEntry.label }, ...stack.future],
    },
    actionLabel: previousEntry.label,
  };
}

export function redoHistoryState<T>(
  stack: UndoRedoStack<T>
): { stack: UndoRedoStack<T>; actionLabel: string | null } {
  if (stack.future.length === 0) {
    return { stack, actionLabel: null };
  }
  const nextEntry = stack.future[0];
  return {
    stack: {
      past: [...stack.past, { state: stack.present, label: nextEntry.label }].slice(-MAX_UNDO_HISTORY),
      present: nextEntry.state,
      future: stack.future.slice(1),
    },
    actionLabel: nextEntry.label,
  };
}

export function formatSavedClockTime(timestamp: number): string {
  const safeTime = Number.isFinite(timestamp) && timestamp > 0 ? timestamp : Date.now();
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(safeTime));
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export const MIN_TIMELINE_ZOOM = 0.4;
export const MAX_TIMELINE_ZOOM = 4.0;
export const BASE_PIXELS_PER_SECOND = 56;

export function clampZoomLevel(zoom: number): number {
  if (isNaN(zoom)) return 1.0;
  return Number(clamp(zoom, MIN_TIMELINE_ZOOM, MAX_TIMELINE_ZOOM).toFixed(2));
}

export function calculatePixelsPerSecond(zoomLevel: number): number {
  return clampZoomLevel(zoomLevel) * BASE_PIXELS_PER_SECOND;
}

export interface TimelineTick {
  time: number;
  label: string;
  isMajor: boolean;
  leftPx: number;
}

export function getTimelineRulerTicks(totalDuration: number, zoomLevel: number): TimelineTick[] {
  const safeDuration = Math.max(5, totalDuration);
  const pps = calculatePixelsPerSecond(zoomLevel);

  // Pick step size dynamically so tick labels never overlap
  let step = 1.0;
  if (zoomLevel >= 2.2) step = 0.5;
  else if (zoomLevel <= 0.65) step = 2.0;

  const ticks: TimelineTick[] = [];
  const count = Math.ceil(safeDuration / step);
  for (let i = 0; i <= count; i++) {
    const time = Number((i * step).toFixed(2));
    const isMajor = Math.abs(time % (step >= 2 ? 2 : 1)) < 0.001;
    const mins = Math.floor(time / 60);
    const secs = time % 60;
    const label = mins > 0
      ? `${mins}:${secs.toFixed(step < 1 ? 1 : 0).padStart(step < 1 ? 4 : 2, '0')}`
      : `${Number.isInteger(time) ? time : time.toFixed(1)}s`;

    ticks.push({
      time,
      label,
      isMajor,
      leftPx: Math.round(time * pps),
    });
  }
  return ticks;
}

export function applyEasing(progress: number, easing: EasingType = 'ease_in_out'): number {
  const t = clamp(progress, 0, 1);
  switch (easing) {
    case 'linear':
      return t;
    case 'ease_in':
      return t * t;
    case 'ease_out':
      return 1 - (1 - t) * (1 - t);
    case 'ease_in_out':
    default:
      return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }
}

/**
 * Calculates interpolated keyframe values at a specific timestamp.
 */
export function interpolateKeyframe(
  keyframes: Keyframe[],
  currentTime: number,
  defaultValues: Keyframe = { time: 0, x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 }
): Keyframe {
  if (!keyframes || keyframes.length === 0) {
    return defaultValues;
  }

  const sorted = [...keyframes].sort((a, b) => a.time - b.time);

  if (currentTime <= sorted[0].time) {
    return { ...sorted[0] };
  }

  if (currentTime >= sorted[sorted.length - 1].time) {
    return { ...sorted[sorted.length - 1] };
  }

  for (let i = 0; i < sorted.length - 1; i++) {
    const k1 = sorted[i];
    const k2 = sorted[i + 1];

    if (currentTime >= k1.time && currentTime <= k2.time) {
      const span = k2.time - k1.time;
      const progress = span <= 0 ? 0 : (currentTime - k1.time) / span;
      const eased = applyEasing(progress, k2.easing || k1.easing || 'ease_in_out');

      return {
        time: currentTime,
        x: k1.x + (k2.x - k1.x) * eased,
        y: k1.y + (k2.y - k1.y) * eased,
        scale: k1.scale + (k2.scale - k1.scale) * eased,
        rotation: k1.rotation + (k2.rotation - k1.rotation) * eased,
        opacity: k1.opacity + (k2.opacity - k1.opacity) * eased,
      };
    }
  }

  return defaultValues;
}

export const KEYFRAME_MATCH_TOLERANCE = 0.15;

export function clampTimeToClip(
  clip: Pick<VideoClip, 'startTime' | 'duration'>,
  time: number
): number {
  const minT = clip.startTime;
  const maxT = clip.startTime + clip.duration;
  return Number(clamp(time, minT, maxT).toFixed(2));
}

export function findClosestKeyframeIndex(
  keyframes: Keyframe[],
  time: number,
  tolerance: number = KEYFRAME_MATCH_TOLERANCE
): number {
  if (!keyframes || keyframes.length === 0) return -1;
  let bestIdx = -1;
  let bestDist = Infinity;
  for (let i = 0; i < keyframes.length; i++) {
    const dist = Math.abs(keyframes[i].time - time);
    if (dist <= tolerance && dist < bestDist) {
      bestDist = dist;
      bestIdx = i;
    }
  }
  return bestIdx;
}

export function toggleClipKeyframeAtTime(
  clip: VideoClip,
  time: number
): { clip: VideoClip; added: boolean; keyframeTime: number } {
  const clampedTime = clampTimeToClip(clip, time);
  const existingIdx = findClosestKeyframeIndex(clip.keyframes, clampedTime);

  if (existingIdx >= 0) {
    const removedTime = clip.keyframes[existingIdx].time;
    const nextKfs = clip.keyframes.filter((_, idx) => idx !== existingIdx);
    return {
      clip: { ...clip, keyframes: nextKfs },
      added: false,
      keyframeTime: removedTime,
    };
  }

  const sampled = interpolateKeyframe(clip.keyframes, clampedTime);
  const newKf: Keyframe = {
    ...sampled,
    time: clampedTime,
    easing: sampled.easing || 'ease_in_out',
  };
  const nextKfs = [...clip.keyframes, newKf].sort((a, b) => a.time - b.time);
  return {
    clip: { ...clip, keyframes: nextKfs },
    added: true,
    keyframeTime: clampedTime,
  };
}

export function upsertClipKeyframeProperty(
  clip: VideoClip,
  time: number,
  patch: Partial<Keyframe>
): { clip: VideoClip; keyframeTime: number } {
  const clampedTime = clampTimeToClip(clip, time);
  const nextKfs = [...clip.keyframes];
  const existingIdx = findClosestKeyframeIndex(nextKfs, clampedTime);

  if (existingIdx >= 0) {
    const target = nextKfs[existingIdx];
    nextKfs[existingIdx] = { ...target, ...patch };
    return {
      clip: { ...clip, keyframes: nextKfs },
      keyframeTime: nextKfs[existingIdx].time,
    };
  }

  const sampled = interpolateKeyframe(nextKfs, clampedTime);
  const created: Keyframe = {
    ...sampled,
    easing: sampled.easing || 'ease_in_out',
    ...patch,
    time: clampedTime,
  };
  nextKfs.push(created);
  nextKfs.sort((a, b) => a.time - b.time);
  return {
    clip: { ...clip, keyframes: nextKfs },
    keyframeTime: clampedTime,
  };
}

export function retimeClipKeyframe(
  clip: VideoClip,
  keyframeIndex: number,
  targetTime: number
): { clip: VideoClip; keyframeTime: number; newIndex: number } {
  if (keyframeIndex < 0 || keyframeIndex >= clip.keyframes.length) {
    return { clip, keyframeTime: clampTimeToClip(clip, targetTime), newIndex: -1 };
  }
  const clamped = clampTimeToClip(clip, targetTime);
  const targetKf = { ...clip.keyframes[keyframeIndex], time: clamped };
  const tagged = clip.keyframes.map((kf, idx) => ({
    kf: idx === keyframeIndex ? targetKf : kf,
    isTarget: idx === keyframeIndex,
  }));
  tagged.sort((a, b) => a.kf.time - b.kf.time);
  const newIndex = tagged.findIndex((item) => item.isTarget);
  return {
    clip: { ...clip, keyframes: tagged.map((item) => item.kf) },
    keyframeTime: clamped,
    newIndex,
  };
}

export function getAdjacentKeyframeTime(
  keyframes: Keyframe[],
  currentTime: number,
  direction: 'prev' | 'next'
): number | null {
  if (!keyframes || keyframes.length === 0) return null;
  const sorted = [...keyframes].sort((a, b) => a.time - b.time);
  const eps = 0.05;
  if (direction === 'prev') {
    for (let i = sorted.length - 1; i >= 0; i--) {
      if (sorted[i].time < currentTime - eps) return sorted[i].time;
    }
    return null;
  }
  for (let i = 0; i < sorted.length; i++) {
    if (sorted[i].time > currentTime + eps) return sorted[i].time;
  }
  return null;
}

/**
 * Computes normalized clip start times sequentially on a ripple timeline.
 */
export function reflowTimelineClips(clips: VideoClip[]): VideoClip[] {
  let cursor = 0;
  return clips.map((clip) => {
    const nextStart = Number(cursor.toFixed(2));
    const delta = nextStart - clip.startTime;
    const nextKeyframes =
      Math.abs(delta) > 0.001 && clip.keyframes?.length
        ? clip.keyframes.map((kf) => ({
            ...kf,
            time: Number(clamp(kf.time + delta, nextStart, nextStart + clip.duration).toFixed(2)),
          }))
        : clip.keyframes;
    const next = { ...clip, startTime: nextStart, keyframes: nextKeyframes };
    cursor += clip.duration;
    return next;
  });
}

/**
 * Splits a clip into two separate clips at the given timeline split time.
 */
export function splitClipAtTime(clip: VideoClip, splitTime: number): [VideoClip, VideoClip] | null {
  const clipEnd = clip.startTime + clip.duration;
  if (splitTime <= clip.startTime + 0.1 || splitTime >= clipEnd - 0.1) {
    return null;
  }

  const firstDuration = splitTime - clip.startTime;
  const secondDuration = clipEnd - splitTime;

  const clip1: VideoClip = {
    ...clip,
    id: `${clip.id}_p1_${Date.now().toString(36).slice(-3)}`,
    duration: Number(firstDuration.toFixed(2)),
    keyframes: clip.keyframes.filter((kf) => kf.time <= splitTime),
  };

  const clip2: VideoClip = {
    ...clip,
    id: `${clip.id}_p2_${Date.now().toString(36).slice(-3)}`,
    startTime: Number(splitTime.toFixed(2)),
    duration: Number(secondDuration.toFixed(2)),
    sourceOffset: Number((clip.sourceOffset + firstDuration * clip.speed).toFixed(2)),
    keyframes: clip.keyframes.filter((kf) => kf.time >= splitTime),
  };

  return [clip1, clip2];
}

/**
 * Converts exposure (-100..+100) into a brightness multiplier (EV stop curve)
 */
export function exposureToMultiplier(exposure: number = 0): number {
  const ev = clamp(exposure, -100, 100) / 100; // -1.0 to +1.0 EV
  return Number(Math.pow(2, ev * 0.95).toFixed(3));
}

/**
 * Converts temperature (-100..+100) into an approximate Kelvin readout
 */
export function temperatureToKelvin(temperature: number = 0): number {
  // 0 -> 5600K, -100 -> 8600K cool daylight/blue, +100 -> 2600K warm amber
  return Math.round(5600 - clamp(temperature, -100, 100) * 30);
}

/**
 * Converts color adjustments (exposure, contrast, saturation, temperature, HSL, LUT, and Quality AI enhance) to CSS filter string
 */
export function getColorFilterString(
  adj: ColorAdjustments,
  qualityEnhance?: QualityEnhanceSettings,
  customLutFilter?: string
): string {
  const expMult = exposureToMultiplier(adj.exposure ?? 0);
  let brightness = ((adj.brightness ?? 100) / 100) * expMult;
  let contrast = (adj.contrast ?? 100) / 100;
  let saturate = (adj.saturation ?? 100) / 100;
  let hueShift = 0;

  if (adj.hsl) {
    const entries = Object.values(adj.hsl);
    if (entries.length > 0) {
      let hueSum = 0;
      let satSum = 0;
      let lumSum = 0;
      for (const ch of entries) {
        if (!ch) continue;
        hueSum += ch.hue;
        satSum += ch.saturation;
        lumSum += ch.luminance;
      }
      hueShift += hueSum * 0.25;
      saturate = Math.max(0, saturate + satSum * 0.004);
      brightness = Math.max(0.2, brightness + lumSum * 0.003);
    }
  }

  if (qualityEnhance) {
    if (qualityEnhance.autoEnhance) {
      contrast += 0.08;
      saturate += 0.1;
      brightness += 0.03;
    }
    if (qualityEnhance.mode === 'ultra_hd') {
      contrast += 0.14;
      saturate += 0.12;
    } else if (qualityEnhance.mode === 'portrait_hd') {
      brightness += 0.06;
      contrast += 0.06;
      saturate += 0.08;
    } else if (qualityEnhance.mode === 'hd_ai') {
      contrast += 0.12;
      saturate += 0.16;
    }
  }

  if (adj.hue) {
    hueShift += adj.hue;
  }

  let filter = `brightness(${brightness.toFixed(2)}) contrast(${contrast.toFixed(2)}) saturate(${saturate.toFixed(2)})`;

  if (hueShift !== 0) {
    filter += ` hue-rotate(${hueShift.toFixed(1)}deg)`;
  }

  if (adj.temperature) {
    if (adj.temperature > 0) {
      filter += ` sepia(${(adj.temperature * 0.42).toFixed(1)}%) saturate(${(1 + adj.temperature * 0.0025).toFixed(2)})`;
    } else {
      filter += ` hue-rotate(${(adj.temperature * 0.45).toFixed(1)}deg)`;
    }
  }

  if (adj.tint) {
    filter += ` hue-rotate(${(adj.tint * 0.35).toFixed(1)}deg)`;
  }

  const lutWeight = (adj.lutIntensity ?? 100) / 100;
  if (adj.lut && adj.lut !== 'none' && lutWeight > 0) {
    switch (adj.lut) {
      case 'teal_orange':
        filter += ` contrast(${(1 + 0.18 * lutWeight).toFixed(2)}) hue-rotate(${(-12 * lutWeight).toFixed(1)}deg) saturate(${(1 + 0.28 * lutWeight).toFixed(2)})`;
        break;
      case 'cyberpunk':
        filter += ` contrast(${(1 + 0.32 * lutWeight).toFixed(2)}) hue-rotate(${(42 * lutWeight).toFixed(1)}deg) saturate(${(1 + 0.5 * lutWeight).toFixed(2)})`;
        break;
      case 'film_gold':
        filter += ` sepia(${(28 * lutWeight).toFixed(1)}%) contrast(${(1 + 0.1 * lutWeight).toFixed(2)}) brightness(${(1 + 0.04 * lutWeight).toFixed(2)})`;
        break;
      case 'noir':
      case 'denyar_noir':
        filter += ` grayscale(${(100 * lutWeight).toFixed(0)}%) contrast(${(1 + 0.42 * lutWeight).toFixed(2)})`;
        break;
      case 'bw_3':
        filter += ` grayscale(${(100 * lutWeight).toFixed(0)}%) contrast(${(1 + 0.25 * lutWeight).toFixed(2)}) brightness(${(1 + 0.06 * lutWeight).toFixed(2)})`;
        break;
      case 'vintage':
        filter += ` sepia(${(38 * lutWeight).toFixed(1)}%) contrast(${(1 - 0.1 * lutWeight).toFixed(2)}) brightness(${(1 + 0.08 * lutWeight).toFixed(2)})`;
        break;
      case 'fade_matte':
        filter += ` contrast(${(1 - 0.16 * lutWeight).toFixed(2)}) brightness(${(1 + 0.1 * lutWeight).toFixed(2)}) saturate(${(1 - 0.2 * lutWeight).toFixed(2)})`;
        break;
      case 'vivid_pop':
        filter += ` saturate(${(1 + 0.45 * lutWeight).toFixed(2)}) contrast(${(1 + 0.15 * lutWeight).toFixed(2)})`;
        break;
      case '8k_hdr':
        filter += ` contrast(${(1 + 0.28 * lutWeight).toFixed(2)}) saturate(${(1 + 0.3 * lutWeight).toFixed(2)}) brightness(${(1 + 0.05 * lutWeight).toFixed(2)})`;
        break;
      case 'bokeh':
      case 'focus_soft':
        filter += ` contrast(${(1 + 0.1 * lutWeight).toFixed(2)}) saturate(${(1 + 0.16 * lutWeight).toFixed(2)})`;
        break;
      case 'arctic_blue':
        filter += ` hue-rotate(${(-26 * lutWeight).toFixed(1)}deg) saturate(${(1 + 0.15 * lutWeight).toFixed(2)}) brightness(${(1 + 0.05 * lutWeight).toFixed(2)})`;
        break;
      case 'kodak_portra':
        filter += ` sepia(${(16 * lutWeight).toFixed(1)}%) saturate(${(1 + 0.18 * lutWeight).toFixed(2)}) contrast(${(1 + 0.06 * lutWeight).toFixed(2)})`;
        break;
      case 'sunset':
        filter += ` sepia(${(30 * lutWeight).toFixed(1)}%) saturate(${(1 + 0.6 * lutWeight).toFixed(2)}) hue-rotate(${(-20 * lutWeight).toFixed(1)}deg) brightness(${(1 + 0.05 * lutWeight).toFixed(2)})`;
        break;
      case 'teal':
        filter += ` hue-rotate(${(160 * lutWeight).toFixed(1)}deg) saturate(${(1 + 0.3 * lutWeight).toFixed(2)}) contrast(${(1 + 0.1 * lutWeight).toFixed(2)})`;
        break;
      case 'cinema':
        filter += ` contrast(${(1 + 0.25 * lutWeight).toFixed(2)}) saturate(${(1 - 0.15 * lutWeight).toFixed(2)}) brightness(${(1 - 0.1 * lutWeight).toFixed(2)}) sepia(${(15 * lutWeight).toFixed(1)}%)`;
        break;
      case 'dream':
        filter += ` brightness(${(1 + 0.1 * lutWeight).toFixed(2)}) saturate(${(1 + 0.3 * lutWeight).toFixed(2)}) contrast(${(1 - 0.1 * lutWeight).toFixed(2)}) blur(${(0.4 * lutWeight).toFixed(1)}px)`;
        break;
      case 'pop':
        filter += ` saturate(${(1 + 1.2 * lutWeight).toFixed(2)}) contrast(${(1 + 0.2 * lutWeight).toFixed(2)})`;
        break;
      case 'moody':
        filter += ` contrast(${(1 + 0.3 * lutWeight).toFixed(2)}) brightness(${(1 - 0.2 * lutWeight).toFixed(2)}) saturate(${(1 - 0.2 * lutWeight).toFixed(2)}) hue-rotate(${(-10 * lutWeight).toFixed(1)}deg)`;
        break;
      case 'retro':
        filter += ` sepia(${(90 * lutWeight).toFixed(1)}%) hue-rotate(${(-30 * lutWeight).toFixed(1)}deg) saturate(${(1 + 0.4 * lutWeight).toFixed(2)})`;
        break;
      case 'frost':
        filter += ` hue-rotate(${(190 * lutWeight).toFixed(1)}deg) brightness(${(1 + 0.15 * lutWeight).toFixed(2)}) saturate(${(1 - 0.2 * lutWeight).toFixed(2)})`;
        break;
      case 'peach':
        filter += ` sepia(${(25 * lutWeight).toFixed(1)}%) saturate(${(1 + 0.4 * lutWeight).toFixed(2)}) hue-rotate(${(-35 * lutWeight).toFixed(1)}deg) brightness(${(1 + 0.08 * lutWeight).toFixed(2)})`;
        break;
      case 'matte':
        filter += ` contrast(${(1 - 0.15 * lutWeight).toFixed(2)}) saturate(${(1 - 0.2 * lutWeight).toFixed(2)}) brightness(${(1 + 0.1 * lutWeight).toFixed(2)})`;
        break;
      case 'neon':
        filter += ` saturate(${(1 + 2.0 * lutWeight).toFixed(2)}) contrast(${(1 + 0.3 * lutWeight).toFixed(2)}) hue-rotate(${(20 * lutWeight).toFixed(1)}deg)`;
        break;
      case 'gold':
        filter += ` sepia(${(60 * lutWeight).toFixed(1)}%) saturate(${(1 + 1.0 * lutWeight).toFixed(2)}) hue-rotate(${(-10 * lutWeight).toFixed(1)}deg)`;
        break;
      case 'night':
        filter += ` brightness(${(1 - 0.3 * lutWeight).toFixed(2)}) contrast(${(1 + 0.3 * lutWeight).toFixed(2)}) hue-rotate(${(200 * lutWeight).toFixed(1)}deg) saturate(${(1 + 0.2 * lutWeight).toFixed(2)})`;
        break;
      case 'sharp':
        filter += ` contrast(${(1 + 0.4 * lutWeight).toFixed(2)}) saturate(${(1 + 0.1 * lutWeight).toFixed(2)})`;
        break;
      case 'soft':
        filter += ` brightness(${(1 + 0.1 * lutWeight).toFixed(2)}) contrast(${(1 - 0.1 * lutWeight).toFixed(2)}) saturate(${(1 - 0.1 * lutWeight).toFixed(2)})`;
        break;
      case 'drama':
        filter += ` grayscale(${(50 * lutWeight).toFixed(0)}%) contrast(${(1 + 0.5 * lutWeight).toFixed(2)}) brightness(${(1 - 0.1 * lutWeight).toFixed(2)})`;
        break;
      default:
        if (customLutFilter && customLutFilter !== 'none') {
          filter += ` ${customLutFilter}`;
        }
        break;
    }
  }

  return filter;
}

/**
 * Computes CSS mask / frame styling for a clip (with optional invert support)
 */
export function getClipMaskStyle(
  maskShape: MaskShape = 'none',
  invert: boolean = false
): {
  clipPath?: string;
  borderRadius?: string;
  maskImage?: string;
  WebkitMaskImage?: string;
} {
  if (maskShape === 'none') return {};

  if (invert) {
    switch (maskShape) {
      case 'circle':
        return {
          maskImage: 'radial-gradient(circle at 50% 50%, transparent 43.5%, black 44%)',
          WebkitMaskImage: 'radial-gradient(circle at 50% 50%, transparent 43.5%, black 44%)',
        };
      case 'rectangle':
        return {
          clipPath:
            'polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, 14% 14%, 86% 14%, 86% 86%, 14% 86%, 14% 14%)',
        };
      case 'heart':
        return {
          clipPath:
            'polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, 50% 88%, 15% 58%, 6% 36%, 16% 18%, 35% 15%, 50% 29%, 65% 15%, 84% 18%, 94% 36%, 85% 58%, 50% 88%)',
        };
      case 'star':
        return {
          clipPath:
            'polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, 50% 6%, 61% 36%, 94% 36%, 68% 57%, 78% 90%, 50% 70%, 22% 90%, 32% 57%, 6% 36%, 39% 36%, 50% 6%)',
        };
      case 'filmstrip':
        return {
          clipPath:
            'polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, 0% 18%, 100% 18%, 100% 82%, 0% 82%, 0% 18%)',
        };
      case 'split':
        return { clipPath: 'inset(50% 0% 0% 0%)' };
      case 'rounded':
        return {
          clipPath:
            'polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, 8% 12%, 92% 12%, 92% 88%, 8% 88%, 8% 12%)',
        };
      case 'cinema':
        return {
          clipPath:
            'polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, 0% 28%, 100% 28%, 100% 72%, 0% 72%, 0% 28%)',
        };
      default:
        return {};
    }
  }

  switch (maskShape) {
    case 'circle':
      return { clipPath: 'circle(44% at 50% 50%)' };
    case 'rectangle':
      return { clipPath: 'inset(14% 14% 14% 14% round 8px)' };
    case 'heart':
      return {
        clipPath:
          'polygon(50% 88%, 15% 58%, 6% 36%, 16% 18%, 35% 15%, 50% 29%, 65% 15%, 84% 18%, 94% 36%, 85% 58%)',
      };
    case 'star':
      return {
        clipPath:
          'polygon(50% 6%, 61% 36%, 94% 36%, 68% 57%, 78% 90%, 50% 70%, 22% 90%, 32% 57%, 6% 36%, 39% 36%)',
      };
    case 'filmstrip':
      return { clipPath: 'inset(18% 0% 18% 0%)' };
    case 'split':
      return { clipPath: 'inset(0% 0% 50% 0%)' };
    case 'rounded':
      return { clipPath: 'inset(12% 8% 12% 8% round 30px)' };
    case 'cinema':
      return { clipPath: 'inset(28% 0% 28% 0%)' };
    default:
      return {};
  }
}

/**
 * Computes live In / Out / Combo animation transforms at currentTime
 */
export function getClipAnimationStyle(
  clip: VideoClip,
  currentTime: number
): { opacity: number; transform: string } {
  const anim = clip.animation;
  if (!anim || anim.id === 'none' || anim.duration <= 0) {
    return { opacity: 1, transform: '' };
  }

  const localTime = currentTime - clip.startTime;
  if (localTime < 0 || localTime > clip.duration) {
    return { opacity: 1, transform: '' };
  }

  let progress = 1;
  if (anim.category === 'in') {
    if (localTime > anim.duration) return { opacity: 1, transform: '' };
    progress = clamp(localTime / anim.duration, 0, 1);
  } else if (anim.category === 'out') {
    const outStart = Math.max(0, clip.duration - anim.duration);
    if (localTime < outStart) return { opacity: 1, transform: '' };
    progress = clamp((localTime - outStart) / anim.duration, 0, 1);
  } else {
    progress = clamp(localTime / Math.max(0.2, clip.duration), 0, 1);
  }

  switch (anim.id) {
    case 'fade_in':
      return { opacity: progress, transform: '' };
    case 'zoom_in':
      return { opacity: Math.min(1, progress * 1.4), transform: `scale(${(0.75 + progress * 0.25).toFixed(3)})` };
    case 'slide_left':
      return { opacity: Math.min(1, progress * 1.4), transform: `translateX(${((1 - progress) * 80).toFixed(1)}px)` };
    case 'fade_out':
      return { opacity: 1 - progress, transform: '' };
    case 'zoom_out':
      return { opacity: 1 - progress * 0.6, transform: `scale(${(1 - progress * 0.35).toFixed(3)})` };
    case 'shake_out':
      return {
        opacity: 1 - progress * 0.3,
        transform: `translate(${Math.sin(progress * 35) * 8}px, ${Math.cos(progress * 28) * 5}px)`,
      };
    case 'flash_pulse':
      return {
        opacity: 0.72 + Math.abs(Math.sin(progress * Math.PI * 4)) * 0.28,
        transform: `scale(${(1 + Math.sin(progress * Math.PI * 2) * 0.08).toFixed(3)})`,
      };
    case 'endless':
      return {
        opacity: 1,
        transform: `scale(${(1 + Math.sin(progress * Math.PI) * 0.14).toFixed(3)}) translateX(${(Math.sin(progress * Math.PI * 2) * 10).toFixed(1)}px)`,
      };
    case 'shatter_360':
      return {
        opacity: 1,
        transform: `rotate(${(Math.sin(progress * Math.PI) * 18).toFixed(1)}deg) scale(${(1 + Math.sin(progress * Math.PI) * 0.18).toFixed(3)})`,
      };
    case 'bend_zoom':
      return {
        opacity: 1,
        transform: `scale(${(1 + Math.sin(progress * Math.PI) * 0.22).toFixed(3)}) skewX(${(Math.sin(progress * Math.PI * 2) * 5).toFixed(1)}deg)`,
      };
    case 'spin_3d':
      return {
        opacity: 1,
        transform: `rotate(${(progress * 360).toFixed(1)}deg) scale(${(0.88 + Math.sin(progress * Math.PI) * 0.2).toFixed(3)})`,
      };
    default:
      return { opacity: 1, transform: '' };
  }
}

/**
 * Computes visual CSS transition properties when playhead is inside the tail transition window of a clip
 */
export function getTransitionTransformStyle(
  clip: VideoClip,
  currentTime: number
): { opacity: number; transform: string; flashOpacity: number } {
  const tOut = clip.transitionOut;
  if (!tOut || tOut.type === 'none' || tOut.duration <= 0) {
    return { opacity: 1, transform: '', flashOpacity: 0 };
  }

  const clipEnd = clip.startTime + clip.duration;
  const transStart = clipEnd - tOut.duration;
  if (currentTime < transStart || currentTime > clipEnd) {
    return { opacity: 1, transform: '', flashOpacity: 0 };
  }

  const progress = clamp((currentTime - transStart) / tOut.duration, 0, 1);

  switch (tOut.type) {
    case 'dissolve':
      return { opacity: 1 - progress * 0.85, transform: '', flashOpacity: 0 };
    case 'black_fade':
      return { opacity: 1 - progress, transform: '', flashOpacity: 0 };
    case 'white_flash':
      return { opacity: 1, transform: '', flashOpacity: Math.sin(progress * Math.PI) * 0.9 };
    case 'cross_blur':
      return {
        opacity: 1 - progress * 0.75,
        transform: `scale(${(1 + progress * 0.08).toFixed(3)})`,
        flashOpacity: Math.sin(progress * Math.PI) * 0.15,
      };
    case 'zoom_in':
      return {
        opacity: 1 - progress * 0.4,
        transform: `scale(${(1 + progress * 0.65).toFixed(3)})`,
        flashOpacity: 0,
      };
    case 'zoom_out':
      return {
        opacity: 1 - progress * 0.4,
        transform: `scale(${(1 - progress * 0.4).toFixed(3)})`,
        flashOpacity: 0,
      };
    case 'whip_left':
      return {
        opacity: 1 - progress * 0.3,
        transform: `translateX(${(-progress * 140).toFixed(1)}px)`,
        flashOpacity: 0,
      };
    case 'whip_right':
      return {
        opacity: 1 - progress * 0.3,
        transform: `translateX(${(progress * 140).toFixed(1)}px)`,
        flashOpacity: 0,
      };
    case 'slide_up':
      return {
        opacity: 1 - progress * 0.35,
        transform: `translateY(${(-progress * 120).toFixed(1)}px)`,
        flashOpacity: 0,
      };
    case 'spin':
      return {
        opacity: 1 - progress * 0.35,
        transform: `rotate(${(progress * 180).toFixed(1)}deg) scale(${(1 + progress * 0.25).toFixed(2)})`,
        flashOpacity: 0,
      };
    case 'flash_flare':
      return {
        opacity: 1 - progress * 0.25,
        transform: `scale(${(1 + Math.sin(progress * Math.PI) * 0.12).toFixed(3)})`,
        flashOpacity: Math.sin(progress * Math.PI) * 0.72,
      };
    case 'dream_burn':
      return {
        opacity: 1 - progress * 0.45,
        transform: `scale(${(1 + progress * 0.18).toFixed(3)})`,
        flashOpacity: Math.pow(progress, 2) * 0.55,
      };
    case 'exposure_flash':
      return {
        opacity: 1,
        transform: `scale(${(1 + progress * 0.06).toFixed(3)})`,
        flashOpacity: Math.pow(Math.sin(progress * Math.PI), 0.7) * 0.95,
      };
    case 'glitch_cut':
      return {
        opacity: progress > 0.7 ? 0.5 : 1,
        transform: `translate(${Math.sin(progress * 40) * 8}px, ${Math.cos(progress * 30) * 4}px)`,
        flashOpacity: progress > 0.85 ? 0.4 : 0,
      };
    case 'rgb_split':
      return {
        opacity: 1 - progress * 0.3,
        transform: `translateX(${Math.sin(progress * 28) * 14}px) skewX(${(progress * 10).toFixed(1)}deg)`,
        flashOpacity: progress > 0.8 ? 0.25 : 0,
      };
    case 'crt_off':
      return {
        opacity: 1 - progress * 0.8,
        transform: `scaleY(${Math.max(0.05, 1 - progress * 0.92).toFixed(3)}) scaleX(${(1 + progress * 0.15).toFixed(3)})`,
        flashOpacity: progress > 0.75 ? 0.5 : 0,
      };
    case 'pixel_blur':
      return {
        opacity: 1 - progress * 0.65,
        transform: `scale(${(1 + Math.sin(progress * 20) * 0.08).toFixed(3)})`,
        flashOpacity: 0,
      };
    case 'pull_reveal':
      return {
        opacity: 1 - progress * 0.4,
        transform: `scale(${(1 + Math.pow(progress, 2) * 0.75).toFixed(3)})`,
        flashOpacity: progress > 0.75 ? 0.3 : 0,
      };
    case 'pull_snap':
      return {
        opacity: 1 - progress * 0.25,
        transform: `scale(${(1 + (progress < 0.6 ? progress * 0.5 : 0.3 - (progress - 0.6) * 0.4)).toFixed(3)})`,
        flashOpacity: progress > 0.55 && progress < 0.7 ? 0.45 : 0,
      };
    case 'clap_pull':
      return {
        opacity: 1 - progress * 0.35,
        transform: `scaleX(${(1 + Math.sin(progress * Math.PI) * 0.25).toFixed(3)}) scaleY(${(1 - progress * 0.35).toFixed(3)})`,
        flashOpacity: Math.sin(progress * Math.PI) * 0.5,
      };
    case 'pull_down':
      return {
        opacity: 1 - progress * 0.3,
        transform: `translateY(${(Math.pow(progress, 1.5) * 140).toFixed(1)}px) scale(${(1 + progress * 0.12).toFixed(3)})`,
        flashOpacity: 0,
      };
    case 'pull_in_flash':
      return {
        opacity: 1 - progress * 0.2,
        transform: `scale(${(1 + Math.pow(progress, 1.6) * 0.65).toFixed(3)})`,
        flashOpacity: Math.sin(progress * Math.PI) * 0.85,
      };
    case 'pull_up':
      return {
        opacity: 1 - progress * 0.3,
        transform: `translateY(${(-Math.pow(progress, 1.5) * 140).toFixed(1)}px) scale(${(1 + progress * 0.12).toFixed(3)})`,
        flashOpacity: 0,
      };
    case 'pull_in_2':
      return {
        opacity: 1 - progress * 0.35,
        transform: `scale(${(1 + Math.pow(progress, 2.2) * 0.9).toFixed(3)})`,
        flashOpacity: 0,
      };
    case 'pull_in':
      return {
        opacity: 1 - progress * 0.3,
        transform: `scale(${(1 + progress * 0.55).toFixed(3)})`,
        flashOpacity: 0,
      };
    case 'pull_out':
      return {
        opacity: 1 - progress * 0.3,
        transform: `scale(${(1 - progress * 0.45).toFixed(3)})`,
        flashOpacity: 0,
      };
    default: {
      const id = String(tOut.type).toLowerCase();
      if (id.includes('pull') || id.includes('zoom') || id.includes('push') || id.includes('punch') || id.includes('warp')) {
        const dir = id.includes('out') || id.includes('back') ? -1 : 1;
        return {
          opacity: 1 - progress * 0.35,
          transform: `scale(${(1 + dir * progress * 0.58).toFixed(3)})`,
          flashOpacity: id.includes('flash') ? Math.sin(progress * Math.PI) * 0.7 : 0,
        };
      }
      if (id.includes('whip') || id.includes('slide') || id.includes('pan') || id.includes('swipe')) {
        const axisY = id.includes('up') || id.includes('down');
        const sign = id.includes('left') || id.includes('up') ? -1 : 1;
        const dist = (sign * progress * 145).toFixed(1);
        return {
          opacity: 1 - progress * 0.32,
          transform: axisY ? `translateY(${dist}px)` : `translateX(${dist}px)`,
          flashOpacity: 0,
        };
      }
      if (id.includes('spin') || id.includes('roll') || id.includes('twist') || id.includes('flip') || id.includes('swirl') || id.includes('vortex')) {
        const deg = (id.includes('ccw') || id.includes('left') ? -1 : 1) * progress * 180;
        return {
          opacity: 1 - progress * 0.35,
          transform: `rotate(${deg.toFixed(1)}deg) scale(${(1 + progress * 0.25).toFixed(2)})`,
          flashOpacity: 0,
        };
      }
      if (id.includes('flash') || id.includes('flare') || id.includes('burn') || id.includes('glow') || id.includes('prism') || id.includes('strobe') || id.includes('beam') || id.includes('sun')) {
        return {
          opacity: 1 - progress * 0.25,
          transform: `scale(${(1 + Math.sin(progress * Math.PI) * 0.14).toFixed(3)})`,
          flashOpacity: Math.sin(progress * Math.PI) * 0.78,
        };
      }
      if (id.includes('glitch') || id.includes('rgb') || id.includes('crt') || id.includes('shake') || id.includes('shatter') || id.includes('scan')) {
        return {
          opacity: progress > 0.75 ? 0.55 : 1,
          transform: `translate(${(Math.sin(progress * 36) * 10).toFixed(1)}px, ${(Math.cos(progress * 28) * 5).toFixed(1)}px) skewX(${(progress * 8).toFixed(1)}deg)`,
          flashOpacity: progress > 0.8 ? 0.35 : 0,
        };
      }
      return {
        opacity: 1 - progress * 0.75,
        transform: `scale(${(1 + progress * 0.08).toFixed(3)})`,
        flashOpacity: id.includes('white') ? Math.sin(progress * Math.PI) * 0.6 : 0,
      };
    }
  }
}

export type AspectRatioOption = '9:16' | '16:9' | '1:1' | '4:5' | '21:9' | '2:1' | '2.35:1';

export function getAspectRatioDimensions(
  ratio: AspectRatioOption,
  maxDimension: number = 720
): { width: number; height: number; aspectRatio: string } {
  switch (ratio) {
    case '9:16':
      return { width: Math.round(maxDimension * (9 / 16)), height: maxDimension, aspectRatio: '9/16' };
    case '16:9':
      return { width: maxDimension, height: Math.round(maxDimension * (9 / 16)), aspectRatio: '16/9' };
    case '1:1':
      return { width: maxDimension, height: maxDimension, aspectRatio: '1/1' };
    case '4:5':
      return { width: Math.round(maxDimension * (4 / 5)), height: maxDimension, aspectRatio: '4/5' };
    case '21:9':
      return { width: maxDimension, height: Math.round(maxDimension * (9 / 21)), aspectRatio: '21/9' };
    case '2:1':
      return { width: maxDimension, height: Math.round(maxDimension / 2), aspectRatio: '2/1' };
    case '2.35:1':
      return { width: maxDimension, height: Math.round(maxDimension / 2.35), aspectRatio: '2.35/1' };
    default:
      return { width: 405, height: 720, aspectRatio: '9/16' };
  }
}

export interface TextEffectComputedStyle {
  color?: string;
  textShadow?: string;
  WebkitTextStroke?: string;
  background?: string;
  borderRadius?: string;
  padding?: string;
  letterSpacing?: string;
  WebkitBackgroundClip?: string;
  WebkitTextFillColor?: string;
}

export function getTextEffectStyle(
  effectId: string = 'none',
  baseColor: string = '#ffffff'
): TextEffectComputedStyle {
  switch (effectId) {
    case 'neon_cyan':
      return {
        color: '#e0ffff',
        textShadow: '0 0 6px #00e5ff, 0 0 16px #00e5ff, 0 0 32px #0099ff',
        WebkitTextStroke: '1px #00e5ff',
      };
    case 'fire_glow':
      return {
        color: '#fff3b0',
        textShadow: '0 -2px 6px #ff9f0a, 0 0 14px #ff453a, 0 4px 20px #b91c1c',
        WebkitTextStroke: '1px #ff453a',
      };
    case 'gold_foil':
      return {
        background: 'linear-gradient(180deg, #fff6b7 0%, #f5c451 45%, #b7791f 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        textShadow: '0 3px 10px rgba(245, 196, 81, 0.35)',
      };
    case 'retro_3d':
      return {
        color: baseColor || '#ffffff',
        textShadow: '2px 2px 0 #ff2d92, 4px 4px 0 #0a84ff, 6px 6px 10px rgba(0,0,0,0.7)',
      };
    case 'hollow_stroke':
      return {
        color: 'transparent',
        WebkitTextFillColor: 'transparent',
        WebkitTextStroke: `2.5px ${baseColor || '#ffffff'}`,
        textShadow: '0 2px 8px rgba(0,0,0,0.45)',
      };
    case 'comic_pop':
      return {
        color: '#ffd60a',
        WebkitTextStroke: '2.5px #000000',
        textShadow: '3px 3px 0 #000000',
        letterSpacing: '0.04em',
      };
    case 'candy_pink':
      return {
        color: '#ffe4f2',
        textShadow: '0 0 8px #ff2d92, 0 0 20px #bf5af2',
        WebkitTextStroke: '1px #ff2d92',
      };
    case 'mint_glow':
      return {
        color: '#eafff5',
        textShadow: '0 0 8px #30d158, 0 0 18px #00e5ff',
        WebkitTextStroke: '1px #30d158',
      };
    case 'cyber_glitch':
      return {
        color: '#ffffff',
        textShadow: '-3px 0 0 #00e5ff, 3px 0 0 #ff2d92, 0 2px 8px rgba(0,0,0,0.85)',
      };
    case 'sunset_box':
      return {
        color: '#ffffff',
        background: 'linear-gradient(90deg, #ff453a, #ff9f0a)',
        borderRadius: '8px',
        padding: '3px 12px',
        textShadow: '0 1px 4px rgba(0,0,0,0.4)',
      };
    case 'cinema_sub':
      return {
        color: '#f8fafc',
        background: 'rgba(0,0,0,0.68)',
        borderRadius: '6px',
        padding: '4px 12px',
        letterSpacing: '0.08em',
        textShadow: '0 2px 6px rgba(0,0,0,0.9)',
      };
    case 'none':
    default:
      return {};
  }
}

export function getTextAnimationStyle(
  overlay: Pick<TextOverlay, 'text' | 'startTime' | 'duration' | 'animation' | 'animationDuration'>,
  currentTime: number
): { opacity: number; transform: string; displayText: string; filter?: string; clipPath?: string } {
  const end = overlay.startTime + overlay.duration;
  const defaultAnimDur = Math.min(0.5, Math.max(0.2, overlay.duration / 3));
  const animDur = clamp(overlay.animationDuration ?? defaultAnimDur, 0.2, Math.max(0.2, overlay.duration));
  const inProgress = clamp((currentTime - overlay.startTime) / animDur, 0, 1);
  const outProgress = clamp((end - currentTime) / animDur, 0, 1);
  const p = Math.min(inProgress, outProgress);
  const q = 1 - p;
  const fullText = overlay.text || '';
  const elapsed = Math.max(0, currentTime - overlay.startTime);

  switch (overlay.animation) {
    case 'fade':
      return { opacity: p, transform: '', displayText: fullText };
    case 'zoom':
      return { opacity: p, transform: `scale(${(0.4 + 0.6 * p).toFixed(3)})`, displayText: fullText };
    case 'slide_up':
      return { opacity: p, transform: `translateY(${(q * 36).toFixed(1)}px)`, displayText: fullText };
    case 'bounce':
      return {
        opacity: 1,
        transform: `translateY(${(-Math.abs(Math.sin(currentTime * 6)) * q * 24).toFixed(1)}px)`,
        displayText: fullText,
      };
    case 'pop':
      return { opacity: p, transform: `scale(${(1 + q * 0.65).toFixed(3)})`, displayText: fullText };
    case 'typewriter': {
      const ratio = clamp((currentTime - overlay.startTime) / Math.min(1.5, Math.max(0.4, overlay.duration * 0.65)), 0, 1);
      const count = Math.max(1, Math.ceil(fullText.length * ratio));
      return { opacity: 1, transform: '', displayText: fullText.slice(0, count) };
    }
    case 'laser_cut':
      return {
        opacity: clamp(inProgress * 1.4, 0, 1),
        transform: `translateX(${((1 - inProgress) * -28).toFixed(1)}px) scale(${(0.92 + 0.08 * inProgress).toFixed(3)})`,
        clipPath: `inset(0 ${((1 - inProgress) * 100).toFixed(1)}% 0 0)`,
        displayText: fullText,
      };
    case 'golden_dust':
      return {
        opacity: inProgress,
        transform: `scale(${(1.16 - 0.16 * inProgress).toFixed(3)})`,
        filter: inProgress < 0.95 ? `blur(${((1 - inProgress) * 4).toFixed(1)}px) brightness(${(1 + (1 - inProgress) * 0.6).toFixed(2)})` : undefined,
        displayText: fullText,
      };
    case 'blur_wipe_right':
      return {
        opacity: clamp(inProgress * 1.2, 0, 1),
        transform: `translateX(${((1 - inProgress) * -18).toFixed(1)}px)`,
        clipPath: `inset(0 ${((1 - inProgress) * 100).toFixed(1)}% 0 0)`,
        filter: inProgress < 0.95 ? `blur(${((1 - inProgress) * 5).toFixed(1)}px)` : undefined,
        displayText: fullText,
      };
    case 'snow_flutter':
      return {
        opacity: inProgress,
        transform: `translateY(${((1 - inProgress) * -20).toFixed(1)}px) rotate(${((1 - inProgress) * -6).toFixed(1)}deg)`,
        displayText: fullText,
      };
    case 'prairie_fire':
      return {
        opacity: clamp(inProgress * 1.3, 0, 1),
        transform: `scale(${(0.85 + 0.15 * inProgress).toFixed(3)})`,
        filter: inProgress < 0.9 ? `brightness(${(1 + (1 - inProgress) * 0.8).toFixed(2)}) saturate(1.4)` : undefined,
        displayText: fullText,
      };
    case 'wipe_right':
      return {
        opacity: 1,
        transform: '',
        clipPath: `inset(0 ${((1 - inProgress) * 100).toFixed(1)}% 0 0)`,
        displayText: fullText,
      };
    case 'snow_light_blur':
      return {
        opacity: inProgress,
        transform: `scale(${(0.9 + 0.1 * inProgress).toFixed(3)})`,
        filter: inProgress < 0.95 ? `blur(${((1 - inProgress) * 6).toFixed(1)}px)` : undefined,
        displayText: fullText,
      };
    case 'fade_out':
      return { opacity: outProgress, transform: '', displayText: fullText };
    case 'zoom_out':
      return {
        opacity: outProgress,
        transform: `scale(${(0.4 + 0.6 * outProgress).toFixed(3)})`,
        displayText: fullText,
      };
    case 'wipe_left':
      return {
        opacity: 1,
        transform: '',
        clipPath: `inset(0 0 0 ${((1 - outProgress) * 100).toFixed(1)}%)`,
        displayText: fullText,
      };
    case 'blur_out':
      return {
        opacity: outProgress,
        transform: `scale(${(1 + (1 - outProgress) * 0.12).toFixed(3)})`,
        filter: outProgress < 0.95 ? `blur(${((1 - outProgress) * 6).toFixed(1)}px)` : undefined,
        displayText: fullText,
      };
    case 'pulse_loop':
      return {
        opacity: 1,
        transform: `scale(${(1 + Math.sin(elapsed * 5) * 0.08).toFixed(3)})`,
        displayText: fullText,
      };
    case 'float_loop':
      return {
        opacity: 1,
        transform: `translateY(${(Math.sin(elapsed * 3.5) * 8).toFixed(1)}px)`,
        displayText: fullText,
      };
    case 'flash_glow':
      return {
        opacity: Number((0.65 + Math.abs(Math.sin(elapsed * 6)) * 0.35).toFixed(2)),
        transform: '',
        displayText: fullText,
      };
    case 'shake_loop':
      return {
        opacity: 1,
        transform: `translate(${(Math.sin(elapsed * 22) * 3).toFixed(1)}px, ${(Math.cos(elapsed * 18) * 2).toFixed(1)}px)`,
        displayText: fullText,
      };
    case 'none':
    default:
      return { opacity: 1, transform: '', displayText: fullText };
  }
}
