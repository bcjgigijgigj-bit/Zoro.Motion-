import type { BlendMode } from './editorLogic';

export type LayerEffectType =
  | 'copy_background'
  | 'gradient_overlay'
  | 'exposure_gamma'
  | 'saturation_vibrance'
  | 'highlights_shadows'
  | 'brightness_contrast'
  | 'gaussian_blur'
  | 'sharpen'
  | 'channel_remap';

export type ChannelRemapSource = 'R' | 'G' | 'B' | 'A' | 'Y' | '0' | '1';

export interface ChannelRemapMatrix {
  r: ChannelRemapSource;
  g: ChannelRemapSource;
  b: ChannelRemapSource;
  a: ChannelRemapSource;
}

export type GradientOverlayType = 'linear' | 'radial' | 'sweep';

export interface LayerEffectParams {
  // Gradient Overlay
  color1?: string;
  color2?: string;
  angle?: number;
  offsetX?: number;
  offsetY?: number;
  scale?: number;
  alpha?: number; // 0 to 100
  gradientType?: GradientOverlayType;
  blendMode?: BlendMode;
  // Exposure / Gamma
  exposure?: number; // -2.0 to 2.0
  gamma?: number; // 0.2 to 2.5
  offset?: number; // -0.5 to 0.5
  // Saturation / Vibrance
  saturation?: number; // -100 to 100
  vibrance?: number; // 0 to 2.0
  // Highlights & Shadows
  highlights?: number; // 0 to 200
  shadows?: number; // 0 to 200
  // Brightness / Contrast
  brightness?: number; // -100 to 100
  contrast?: number; // -100 to 100
  // Gaussian Blur
  blurStrength?: number; // 0.000 to 1.000
  // Sharpen
  sharpenStrength?: number; // 0 to 100
  sharpenRadius?: number; // 0.5 to 5.0
  // Channel Remap (RGB)
  channelMap?: ChannelRemapMatrix;
}

export interface LayerEffectItem {
  id: string;
  type: LayerEffectType;
  enabled: boolean;
  params: LayerEffectParams;
}

export interface LayerEffectDefinition {
  type: LayerEffectType;
  name: string;
  category: 'Color & Light' | 'Blur & Sharpen' | 'Matte & Blend';
  desc: string;
}

export const LAYER_EFFECT_CATALOG: LayerEffectDefinition[] = [
  {
    type: 'copy_background',
    name: 'Copy Background',
    category: 'Matte & Blend',
    desc: 'Sample underlying frame for multi-pass coloring',
  },
  {
    type: 'gradient_overlay',
    name: 'Gradient Overlay',
    category: 'Matte & Blend',
    desc: 'Linear, radial, or sweep color blend wash',
  },
  {
    type: 'exposure_gamma',
    name: 'Exposure / Gamma',
    category: 'Color & Light',
    desc: 'Fine EV exposure, gamma curve, and black offset',
  },
  {
    type: 'saturation_vibrance',
    name: 'Saturation / Vibrance',
    category: 'Color & Light',
    desc: 'Rich color intensity & skin-safe vibrance boost',
  },
  {
    type: 'highlights_shadows',
    name: 'Highlights & Shadows',
    category: 'Color & Light',
    desc: 'Recover bright peaks and lift shadow detail',
  },
  {
    type: 'brightness_contrast',
    name: 'Brightness / Contrast',
    category: 'Color & Light',
    desc: 'Punchy dynamic luminance and contrast balance',
  },
  {
    type: 'gaussian_blur',
    name: 'Gaussian Blur',
    category: 'Blur & Sharpen',
    desc: 'Smooth dreamy glow diffusion (0.000–1.000)',
  },
  {
    type: 'sharpen',
    name: 'Sharpen',
    category: 'Blur & Sharpen',
    desc: 'Crisp edge micro-contrast & detail radius',
  },
  {
    type: 'channel_remap',
    name: 'Channel Remap (RGB)',
    category: 'Color & Light',
    desc: 'Remap R, G, B, A channels (e.g. B→A, A→Y teal-violet look)',
  },
];

export const DEFAULT_CHANNEL_REMAP: ChannelRemapMatrix = {
  r: 'R',
  g: 'G',
  b: 'B',
  a: 'A',
};

export function createDefaultLayerEffect(type: LayerEffectType): LayerEffectItem {
  const id = `fx_${type}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
  switch (type) {
    case 'copy_background':
      return { id, type, enabled: true, params: {} };
    case 'gradient_overlay':
      return {
        id,
        type,
        enabled: true,
        params: {
          color1: '#ffffff',
          color2: '#000000',
          angle: 0,
          offsetX: 0,
          offsetY: 0,
          scale: 0.98,
          alpha: 86.4,
          gradientType: 'linear',
          blendMode: 'multiply',
        },
      };
    case 'exposure_gamma':
      return {
        id,
        type,
        enabled: true,
        params: { exposure: -0.2, gamma: 1.22, offset: 0 },
      };
    case 'saturation_vibrance':
      return {
        id,
        type,
        enabled: true,
        params: { saturation: 52.5, vibrance: 1.28 },
      };
    case 'highlights_shadows':
      return {
        id,
        type,
        enabled: true,
        params: { highlights: 200, shadows: 106 },
      };
    case 'brightness_contrast':
      return {
        id,
        type,
        enabled: true,
        params: { brightness: -5, contrast: 8 },
      };
    case 'gaussian_blur':
      return {
        id,
        type,
        enabled: true,
        params: { blurStrength: 0.3 },
      };
    case 'sharpen':
      return {
        id,
        type,
        enabled: true,
        params: { sharpenStrength: 42, sharpenRadius: 1.6 },
      };
    case 'channel_remap':
      return {
        id,
        type,
        enabled: true,
        params: {
          channelMap: { r: 'R', g: 'G', b: 'A', a: 'Y' },
        },
      };
  }
}

export interface ColoringStackPreset {
  id: string;
  name: string;
  subtitle: string;
  effects: Omit<LayerEffectItem, 'id'>[];
}

export const COLORING_STACK_PRESETS: ColoringStackPreset[] = [
  {
    id: 'preset_warm_cine',
    name: 'Warm Cine Grade',
    subtitle: 'Gradient Multiply + Exposure + Vibrance + Highlights',
    effects: [
      { type: 'copy_background', enabled: true, params: {} },
      {
        type: 'gradient_overlay',
        enabled: true,
        params: {
          color1: '#ffffff',
          color2: '#000000',
          angle: 0,
          offsetX: 0,
          offsetY: 0,
          scale: 0.98,
          alpha: 86.4,
          gradientType: 'linear',
          blendMode: 'multiply',
        },
      },
      { type: 'exposure_gamma', enabled: true, params: { exposure: -0.2, gamma: 1.22, offset: 0 } },
      { type: 'saturation_vibrance', enabled: true, params: { saturation: 52.5, vibrance: 1.28 } },
      { type: 'highlights_shadows', enabled: true, params: { highlights: 200, shadows: 106 } },
      { type: 'brightness_contrast', enabled: true, params: { brightness: -5, contrast: 8 } },
    ],
  },
  {
    id: 'preset_soft_subtract',
    name: 'Anime Glow Dark',
    subtitle: 'Gaussian Blur 0.300 + Exposure -0.90',
    effects: [
      { type: 'copy_background', enabled: true, params: {} },
      { type: 'gaussian_blur', enabled: true, params: { blurStrength: 0.3 } },
      { type: 'exposure_gamma', enabled: true, params: { exposure: -0.9, gamma: 1.0, offset: 0 } },
    ],
  },
  {
    id: 'preset_lavender_remap',
    name: 'Lavender Channel Swap',
    subtitle: 'Sharpen + Channel Remap (R, G, A, Y)',
    effects: [
      { type: 'copy_background', enabled: true, params: {} },
      { type: 'sharpen', enabled: true, params: { sharpenStrength: 48, sharpenRadius: 1.8 } },
      {
        type: 'channel_remap',
        enabled: true,
        params: { channelMap: { r: 'R', g: 'G', b: 'A', a: 'Y' } },
      },
    ],
  },
];

function rowForSource(src: ChannelRemapSource): [number, number, number, number, number] {
  switch (src) {
    case 'R':
      return [1, 0, 0, 0, 0];
    case 'G':
      return [0, 1, 0, 0, 0];
    case 'B':
      return [0, 0, 1, 0, 0];
    case 'A':
      return [0, 0, 0, 1, 0];
    case 'Y':
      return [0.2126, 0.7152, 0.0722, 0, 0];
    case '0':
      return [0, 0, 0, 0, 0];
    case '1':
      return [0, 0, 0, 0, 1];
  }
}

/**
 * Generates an SVG <feColorMatrix type="matrix"> 20-float values string
 * from a Channel Remap (RGB) 4-row assignment.
 */
export function buildChannelRemapColorMatrixValues(matrix: ChannelRemapMatrix): string {
  const rows = [
    rowForSource(matrix.r),
    rowForSource(matrix.g),
    rowForSource(matrix.b),
    rowForSource(matrix.a),
  ];
  return rows.flat().join(' ');
}

export interface CompiledEffectsVisuals {
  cssFilter: string;
  hasCopyBackground: boolean;
  sharpenStrength: number;
  channelRemap: ChannelRemapMatrix | null;
  gradientOverlays: {
    id: string;
    background: string;
    opacity: number;
    blendMode: BlendMode;
  }[];
}

/**
 * Compiles an Alight-style LayerEffectItem[] stack into live CSS filter tokens,
 * gradient overlay layers, sharpen level, and SVG Channel Remap matrix.
 */
export function compileEffectsStackToVisuals(stack: LayerEffectItem[] = []): CompiledEffectsVisuals {
  let brightnessMult = 1;
  let contrastMult = 1;
  let saturateMult = 1;
  let blurPx = 0;
  let hasCopyBackground = false;
  let sharpenStrength = 0;
  let channelRemap: ChannelRemapMatrix | null = null;
  const gradientOverlays: CompiledEffectsVisuals['gradientOverlays'] = [];

  for (const item of stack) {
    if (!item.enabled) continue;
    const p = item.params || {};

    switch (item.type) {
      case 'copy_background':
        hasCopyBackground = true;
        break;
      case 'exposure_gamma': {
        const exp = p.exposure ?? 0;
        const gamma = p.gamma ?? 1;
        const offset = p.offset ?? 0;
        brightnessMult *= Math.max(0.2, Math.pow(2, exp * 0.55) * (1 + offset * 0.6));
        contrastMult *= Math.max(0.5, 1 + (gamma - 1) * 0.42);
        break;
      }
      case 'saturation_vibrance': {
        const sat = p.saturation ?? 0;
        const vib = p.vibrance ?? 1;
        saturateMult *= Math.max(0, (1 + sat / 100) * (0.7 + vib * 0.3));
        break;
      }
      case 'highlights_shadows': {
        const hi = p.highlights ?? 100;
        const sh = p.shadows ?? 100;
        brightnessMult *= Math.max(0.4, 1 + ((hi - 100) * 0.0022) + ((sh - 100) * 0.0025));
        contrastMult *= Math.max(0.6, 1 + ((hi - sh) * 0.0018));
        break;
      }
      case 'brightness_contrast': {
        const br = p.brightness ?? 0;
        const ct = p.contrast ?? 0;
        brightnessMult *= Math.max(0.25, 1 + br / 100);
        contrastMult *= Math.max(0.25, 1 + ct / 100);
        break;
      }
      case 'gaussian_blur': {
        const strength = p.blurStrength ?? 0;
        blurPx += strength * 16;
        break;
      }
      case 'sharpen': {
        const str = p.sharpenStrength ?? 0;
        sharpenStrength = Math.max(sharpenStrength, str);
        contrastMult *= 1 + (str / 100) * 0.22;
        break;
      }
      case 'channel_remap': {
        if (p.channelMap) {
          channelRemap = p.channelMap;
        }
        break;
      }
      case 'gradient_overlay': {
        const c1 = p.color1 || '#ffffff';
        const c2 = p.color2 || '#000000';
        const angle = p.angle ?? 0;
        const gradType = p.gradientType || 'linear';
        const scale = Math.max(0.3, p.scale ?? 1);
        const stopMid = Math.round(50 * Math.min(1.4, scale));
        const ox = 50 + (p.offsetX ?? 0) * 0.5;
        const oy = 50 + (p.offsetY ?? 0) * 0.5;

        let background = `linear-gradient(${angle}deg, ${c1} 0%, ${c2} ${Math.min(100, stopMid * 2)}%)`;
        if (gradType === 'radial') {
          background = `radial-gradient(circle at ${ox}% ${oy}%, ${c1} 0%, ${c2} ${Math.round(72 * scale)}%)`;
        } else if (gradType === 'sweep') {
          background = `conic-gradient(from ${angle}deg at ${ox}% ${oy}%, ${c1}, ${c2}, ${c1})`;
        }

        gradientOverlays.push({
          id: item.id,
          background,
          opacity: Math.max(0, Math.min(1, (p.alpha ?? 85) / 100)),
          blendMode: p.blendMode || 'multiply',
        });
        break;
      }
    }
  }

  const tokens: string[] = [];
  if (Math.abs(brightnessMult - 1) > 0.01) tokens.push(`brightness(${brightnessMult.toFixed(2)})`);
  if (Math.abs(contrastMult - 1) > 0.01) tokens.push(`contrast(${contrastMult.toFixed(2)})`);
  if (Math.abs(saturateMult - 1) > 0.01) tokens.push(`saturate(${saturateMult.toFixed(2)})`);
  if (blurPx > 0.05) tokens.push(`blur(${blurPx.toFixed(1)}px)`);

  return {
    cssFilter: tokens.length > 0 ? tokens.join(' ') : 'none',
    hasCopyBackground,
    sharpenStrength,
    channelRemap,
    gradientOverlays,
  };
}
