import type { BlendMode, EasingType, Keyframe } from './editorLogic';
import type { LayerEffectItem } from './colorEffectsStack';

export type BasicShapeId =
  | 'circle'
  | 'rounded_square'
  | 'plus'
  | 'ring_arc'
  | 'triangle'
  | 'pie'
  | 'hexagon'
  | 'flower'
  | 'arrow'
  | 'trapezoid'
  | 'square'
  | 'star'
  | 'thin_line'
  | 'thick_bar'
  | 'step_poly';

export type BasicTransformMode = 'move' | 'rotate' | 'scale' | 'skew';

export type ShapeFillType = 'none' | 'solid' | 'gradient' | 'media';

export interface BasicShapeDefinition {
  id: BasicShapeId;
  name: string;
  hasVertices?: boolean;
}

export interface BasicShapeLayer {
  id: string;
  shapeId: BasicShapeId;
  name: string;
  startTime: number;
  duration: number;
  x: number; // -200 to 200 px offset from center
  y: number; // -200 to 200 px offset from center
  z: number; // -200 to 200 depth
  scale: number; // 0.25 to 3.0
  rotation: number; // -360 to 360 deg
  skewX: number; // -45 to 45 deg
  skewY: number; // -45 to 45 deg
  angle: number; // 0 to 360 deg (oscillation direction)
  frequency: number; // 0 to 10 Hz
  magnitude: number; // 0 to 100 px
  opacity: number; // 0 to 100
  color: string;
  fillType?: ShapeFillType;
  gradient?: {
    color1: string;
    color2: string;
    type: 'linear' | 'radial' | 'sweep';
    angle: number;
    scale: number;
  };
  border?: {
    enabled: boolean;
    width: number;
    color: string;
  };
  shadow?: {
    enabled: boolean;
    x: number;
    y: number;
    blur: number;
    color: string;
  };
  blendMode?: BlendMode;
  effectsStack?: LayerEffectItem[];
  bezier: [number, number, number, number]; // [x1, y1, x2, y2]
  easingPreset: EasingType | 'cubic_bezier' | string;
  keyframes: Keyframe[];
}

/**
 * 18-swatch 6x3 Color & Fill grid matching the Alight reference sheets.
 */
export const SHAPE_PALETTE_SWATCHES: string[] = [
  '#f43f5e', '#f59e0b', '#fde047', '#22c55e', '#06b6d4', '#6366f1',
  '#ffffff', '#d4d4d8', '#71717a', '#3f3f46', '#000000', '#7dd3fc',
  '#896629', '#7c3aed', '#ef4444', '#a855f7', '#ec4899', '#86efac',
];

/**
 * Exact 5x3 grid order matching the user's reference image.
 */
export const BASIC_SHAPES_CATALOG: BasicShapeDefinition[] = [
  // Row 1
  { id: 'circle', name: 'Circle' },
  { id: 'rounded_square', name: 'Rounded Square' },
  { id: 'plus', name: 'Plus' },
  { id: 'ring_arc', name: 'Arc Ring' },
  { id: 'triangle', name: 'Triangle', hasVertices: true },
  // Row 2
  { id: 'pie', name: 'Pie Sector' },
  { id: 'hexagon', name: 'Hexagon' },
  { id: 'flower', name: 'Flower' },
  { id: 'arrow', name: 'Arrow', hasVertices: true },
  { id: 'trapezoid', name: 'Trapezoid', hasVertices: true },
  // Row 3
  { id: 'square', name: 'Square' },
  { id: 'star', name: 'Star' },
  { id: 'thin_line', name: 'Capsule Line' },
  { id: 'thick_bar', name: 'Diagonal Bar', hasVertices: true },
  { id: 'step_poly', name: 'Step Block', hasVertices: true },
];

export const BEZIER_PRESETS: {
  id: EasingType | 'cubic_bezier';
  label: string;
  points: [number, number, number, number];
}[] = [
  { id: 'linear', label: 'Linear', points: [0, 0, 1, 1] },
  { id: 'ease_in', label: 'Ease In', points: [0.42, 0, 1, 1] },
  { id: 'ease_out', label: 'Ease Out', points: [0, 0, 0.58, 1] },
  { id: 'cubic_bezier', label: 'Cubic Bezier', points: [0.22, 0.34, 0.86, 0.94] },
];

/**
 * 12 Basic Graphs presets matching the Alight BASIC GRAPHS reference sheet.
 */
export const BASIC_GRAPHS_PRESETS: {
  id: string;
  label: string;
  points: [number, number, number, number];
}[] = [
  { id: 'graph_in_light', label: 'In Soft', points: [0.42, 0, 1, 1] },
  { id: 'graph_out_light', label: 'Out Soft', points: [0, 0, 0.58, 1] },
  { id: 'graph_in_med', label: 'In Medium', points: [0.68, 0, 1, 0.32] },
  { id: 'graph_out_med', label: 'Out Medium', points: [0, 0.68, 0.32, 1] },
  { id: 'graph_in_expo', label: 'In Expo', points: [0.9, 0, 1, 0.15] },
  { id: 'graph_out_expo', label: 'Out Expo', points: [0.05, 0.85, 0.12, 1] },
  { id: 'graph_in_sharp', label: 'In Sharp', points: [0.78, 0.04, 0.96, 0.4] },
  { id: 'graph_out_sharp', label: 'Out Sharp', points: [0.04, 0.6, 0.22, 0.96] },
  { id: 'graph_fast_slow', label: 'Fast-Slow-Fast', points: [0.16, 0.84, 0.84, 0.16] },
  { id: 'graph_s_curve', label: 'Slow-Fast-Slow', points: [0.72, 0, 0.28, 1] },
  { id: 'graph_overshoot_in', label: 'Elastic Dip', points: [0.55, 0.22, 0.92, 0.15] },
  { id: 'graph_overshoot_out', label: 'Snap Smooth', points: [0.22, 0.34, 0.86, 0.94] },
];

export function createDefaultBasicShapeLayer(
  shapeId: BasicShapeId,
  startTime: number,
  duration = 4.5,
  index = 1
): BasicShapeLayer {
  const def = BASIC_SHAPES_CATALOG.find((s) => s.id === shapeId);
  return {
    id: `shape_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    shapeId,
    name: `${def?.name || 'Shape'} ${index}`,
    startTime: Math.max(0, startTime),
    duration: Math.max(0.5, duration),
    x: 0,
    y: 0,
    z: 0,
    scale: 1,
    rotation: 0,
    skewX: 0,
    skewY: 0,
    angle: 45,
    frequency: 2.0,
    magnitude: 25,
    opacity: 100,
    color: '#ffffff',
    fillType: 'solid',
    gradient: {
      color1: '#ffffff',
      color2: '#7c3aed',
      type: 'linear',
      angle: 135,
      scale: 1,
    },
    border: {
      enabled: false,
      width: 3,
      color: '#ffffff',
    },
    shadow: {
      enabled: false,
      x: 0,
      y: 6,
      blur: 14,
      color: 'rgba(0,0,0,0.6)',
    },
    blendMode: 'normal',
    effectsStack: [],
    bezier: [0.22, 0.34, 0.86, 0.94],
    easingPreset: 'cubic_bezier',
    keyframes: [],
  };
}

/**
 * Evaluates a cubic-bezier(x1, y1, x2, y2) curve at progress t in [0, 1].
 * Uses binary subdivision to invert X(u) = t, then computes Y(u).
 */
export function evaluateCubicBezier(
  t: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number
): number {
  const clampedT = Math.max(0, Math.min(1, t));
  if (clampedT === 0) return 0;
  if (clampedT === 1) return 1;

  const sample = (u: number, p1: number, p2: number): number => {
    const inv = 1 - u;
    return 3 * inv * inv * u * p1 + 3 * inv * u * u * p2 + u * u * u;
  };

  let lo = 0;
  let hi = 1;
  let mid = clampedT;
  for (let i = 0; i < 14; i++) {
    mid = (lo + hi) / 2;
    const x = sample(mid, x1, x2);
    if (Math.abs(x - clampedT) < 0.0005) break;
    if (x < clampedT) lo = mid;
    else hi = mid;
  }

  return Math.max(-0.25, Math.min(1.25, sample(mid, y1, y2)));
}

/**
 * Computes real-time oscillation displacement (dx, dy) from Angle, Frequency (Hz), and Magnitude.
 */
export function computeShapeMotionOffset(
  layer: Pick<BasicShapeLayer, 'startTime' | 'angle' | 'frequency' | 'magnitude' | 'bezier'>,
  currentTime: number
): { dx: number; dy: number } {
  if (layer.frequency <= 0 || layer.magnitude <= 0) {
    return { dx: 0, dy: 0 };
  }
  const elapsed = Math.max(0, currentTime - layer.startTime);
  const rawPhase = (elapsed * layer.frequency) % 1;
  // Triangle wave 0 -> 1 -> 0 shaped through the active cubic bezier curve
  const halfCycle = rawPhase < 0.5 ? rawPhase * 2 : (1 - rawPhase) * 2;
  const eased = evaluateCubicBezier(
    halfCycle,
    layer.bezier[0],
    layer.bezier[1],
    layer.bezier[2],
    layer.bezier[3]
  );
  const signedAmp = (eased * 2 - 1) * (layer.magnitude * 0.45);
  const rad = (layer.angle * Math.PI) / 180;
  return {
    dx: Math.cos(rad) * signedAmp,
    dy: Math.sin(rad) * signedAmp,
  };
}

/**
 * Formats coordinate offsets cleanly to match the studio coordinate readout style.
 */
export function formatStudioCoord(offset: number, centerBaseline: number): string {
  return (centerBaseline + offset).toFixed(2);
}
