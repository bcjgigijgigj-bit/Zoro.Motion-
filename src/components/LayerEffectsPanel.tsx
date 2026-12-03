import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  COLORING_STACK_PRESETS,
  ChannelRemapSource,
  GradientOverlayType,
  LAYER_EFFECT_CATALOG,
  LayerEffectItem,
  LayerEffectParams,
  LayerEffectType,
  createDefaultLayerEffect,
} from '../utils/colorEffectsStack';
import type { BlendMode } from '../utils/editorLogic';

interface LayerEffectsPanelProps {
  stack: LayerEffectItem[];
  onChange: (nextStack: LayerEffectItem[], actionLabel?: string) => void;
  compact?: boolean;
}

const CHANNEL_SOURCES: ChannelRemapSource[] = ['R', 'G', 'B', 'A', 'Y', '0', '1'];

const GRADIENT_BLEND_OPTIONS: { id: BlendMode; label: string }[] = [
  { id: 'multiply', label: 'Multiply' },
  { id: 'overlay', label: 'Overlay' },
  { id: 'soft-light', label: 'Soft Light' },
  { id: 'screen', label: 'Screen' },
  { id: 'darken', label: 'Darken' },
  { id: 'subtract', label: 'Subtract' },
  { id: 'normal', label: 'Normal' },
];

export const LayerEffectsPanel: React.FC<LayerEffectsPanelProps> = ({
  stack,
  onChange,
  compact = false,
}) => {
  const [expandedId, setExpandedId] = useState<string | null>(stack[stack.length - 1]?.id || null);
  const [pickerOpen, setPickerOpen] = useState(false);

  const handleAddEffect = (type: LayerEffectType) => {
    const created = createDefaultLayerEffect(type);
    const next = [...stack, created];
    onChange(next, `Add ${LAYER_EFFECT_CATALOG.find((e) => e.type === type)?.name || 'Effect'}`);
    setExpandedId(created.id);
    setPickerOpen(false);
  };

  const handleToggleEnabled = (id: string) => {
    onChange(
      stack.map((item) => (item.id === id ? { ...item, enabled: !item.enabled } : item)),
      'Toggle layer effect'
    );
  };

  const handleDeleteEffect = (id: string) => {
    onChange(
      stack.filter((item) => item.id !== id),
      'Remove layer effect'
    );
  };

  const handleUpdateParams = (id: string, patch: Partial<LayerEffectParams>) => {
    onChange(
      stack.map((item) =>
        item.id === id ? { ...item, params: { ...item.params, ...patch } } : item
      ),
      'Adjust effect settings'
    );
  };

  const handleApplyPreset = (presetId: string) => {
    const preset = COLORING_STACK_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const instantiated: LayerEffectItem[] = preset.effects.map((fx, idx) => ({
      ...fx,
      id: `fx_${fx.type}_${Date.now().toString(36)}_${idx}`,
      params: {
        ...fx.params,
        ...(fx.params.channelMap ? { channelMap: { ...fx.params.channelMap } } : {}),
      },
    }));
    onChange(instantiated, `Apply ${preset.name}`);
    setExpandedId(instantiated[instantiated.length - 1]?.id || null);
  };

  const renderSlider = (
    label: string,
    value: number,
    min: number,
    max: number,
    step: number,
    display: string,
    onValChange: (val: number) => void
  ) => (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-zinc-300 font-medium">{label}</span>
        <span className="font-mono-tabular text-purple-300 font-semibold">{display}</span>
      </div>
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onValChange(Number(e.target.value))}
        className="w-full studio-slider bg-[#2b2d3b]"
      />
    </div>
  );

  const renderEffectEditor = (item: LayerEffectItem) => {
    const p = item.params || {};
    switch (item.type) {
      case 'copy_background':
        return (
          <p className="text-[10.5px] text-zinc-400">
            Samples the underlying video frame for multi-pass coloring &amp; blend compositing.
          </p>
        );

      case 'gradient_overlay': {
        const gType: GradientOverlayType = p.gradientType || 'linear';
        return (
          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <label className="flex items-center justify-between bg-[#252836] rounded-md px-2 py-1 text-[11px] cursor-pointer">
                <span className="text-zinc-300">Color 1</span>
                <input
                  type="color"
                  aria-label="Gradient Color 1"
                  value={p.color1 || '#ffffff'}
                  onChange={(e) => handleUpdateParams(item.id, { color1: e.target.value })}
                  className="w-6 h-5 rounded border-0 bg-transparent cursor-pointer"
                />
              </label>
              <label className="flex items-center justify-between bg-[#252836] rounded-md px-2 py-1 text-[11px] cursor-pointer">
                <span className="text-zinc-300">Color 2</span>
                <input
                  type="color"
                  aria-label="Gradient Color 2"
                  value={p.color2 || '#000000'}
                  onChange={(e) => handleUpdateParams(item.id, { color2: e.target.value })}
                  className="w-6 h-5 rounded border-0 bg-transparent cursor-pointer"
                />
              </label>
            </div>

            {renderSlider('Angle', p.angle ?? 0, 0, 360, 1, `${(p.angle ?? 0).toFixed(1)}°`, (val) =>
              handleUpdateParams(item.id, { angle: val })
            )}
            {renderSlider('Scale', p.scale ?? 0.98, 0.3, 2.0, 0.02, `${(p.scale ?? 0.98).toFixed(2)}`, (val) =>
              handleUpdateParams(item.id, { scale: val })
            )}
            {renderSlider('Alpha', p.alpha ?? 86.4, 0, 100, 0.5, `${(p.alpha ?? 86.4).toFixed(1)}%`, (val) =>
              handleUpdateParams(item.id, { alpha: val })
            )}

            <div className="grid grid-cols-3 gap-1 bg-[#14161e] p-1 rounded-md">
              {(['linear', 'radial', 'sweep'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => handleUpdateParams(item.id, { gradientType: t })}
                  className={`py-1 rounded text-[10px] font-bold uppercase cursor-pointer ${
                    gType === t
                      ? 'bg-gradient-to-r from-[#7c3aed] to-[#2e1065] text-white'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="text-zinc-300">Blending Mode</span>
              <select
                aria-label="Gradient Blending Mode"
                value={p.blendMode || 'multiply'}
                onChange={(e) =>
                  handleUpdateParams(item.id, { blendMode: e.target.value as BlendMode })
                }
                className="bg-[#252836] border border-[#34384b] rounded-md px-2 py-1 text-purple-300 font-semibold text-[11px]"
              >
                {GRADIENT_BLEND_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        );
      }

      case 'exposure_gamma':
        return (
          <div className="space-y-2">
            {renderSlider(
              'Exposure',
              p.exposure ?? -0.2,
              -2.0,
              2.0,
              0.05,
              (p.exposure ?? -0.2).toFixed(2),
              (val) => handleUpdateParams(item.id, { exposure: val })
            )}
            {renderSlider(
              'Gamma',
              p.gamma ?? 1.22,
              0.2,
              2.5,
              0.02,
              (p.gamma ?? 1.22).toFixed(3),
              (val) => handleUpdateParams(item.id, { gamma: val })
            )}
            {renderSlider(
              'Offset',
              p.offset ?? 0,
              -0.5,
              0.5,
              0.01,
              (p.offset ?? 0).toFixed(2),
              (val) => handleUpdateParams(item.id, { offset: val })
            )}
          </div>
        );

      case 'saturation_vibrance':
        return (
          <div className="space-y-2">
            {renderSlider(
              'Saturation',
              p.saturation ?? 52.5,
              -100,
              100,
              0.5,
              `${(p.saturation ?? 52.5) > 0 ? '+' : ''}${(p.saturation ?? 52.5).toFixed(1)}%`,
              (val) => handleUpdateParams(item.id, { saturation: val })
            )}
            {renderSlider(
              'Vibrance',
              p.vibrance ?? 1.28,
              0,
              2.0,
              0.02,
              (p.vibrance ?? 1.28).toFixed(2),
              (val) => handleUpdateParams(item.id, { vibrance: val })
            )}
          </div>
        );

      case 'highlights_shadows':
        return (
          <div className="space-y-2">
            {renderSlider(
              'Highlights',
              p.highlights ?? 200,
              0,
              200,
              1,
              `${Math.round(p.highlights ?? 200)}%`,
              (val) => handleUpdateParams(item.id, { highlights: val })
            )}
            {renderSlider(
              'Shadows',
              p.shadows ?? 106,
              0,
              200,
              1,
              `${Math.round(p.shadows ?? 106)}%`,
              (val) => handleUpdateParams(item.id, { shadows: val })
            )}
          </div>
        );

      case 'brightness_contrast':
        return (
          <div className="space-y-2">
            {renderSlider(
              'Brightness',
              p.brightness ?? -5,
              -100,
              100,
              1,
              `${(p.brightness ?? -5) > 0 ? '+' : ''}${Math.round(p.brightness ?? -5)}%`,
              (val) => handleUpdateParams(item.id, { brightness: val })
            )}
            {renderSlider(
              'Contrast',
              p.contrast ?? 8,
              -100,
              100,
              1,
              `${(p.contrast ?? 8) > 0 ? '+' : ''}${Math.round(p.contrast ?? 8)}%`,
              (val) => handleUpdateParams(item.id, { contrast: val })
            )}
          </div>
        );

      case 'gaussian_blur':
        return renderSlider(
          'Strength',
          p.blurStrength ?? 0.3,
          0,
          1,
          0.01,
          (p.blurStrength ?? 0.3).toFixed(3),
          (val) => handleUpdateParams(item.id, { blurStrength: val })
        );

      case 'sharpen':
        return (
          <div className="space-y-2">
            {renderSlider(
              'Strength',
              p.sharpenStrength ?? 42,
              0,
              100,
              1,
              `${Math.round(p.sharpenStrength ?? 42)}%`,
              (val) => handleUpdateParams(item.id, { sharpenStrength: val })
            )}
            {renderSlider(
              'Radius',
              p.sharpenRadius ?? 1.6,
              0.5,
              5.0,
              0.1,
              `${(p.sharpenRadius ?? 1.6).toFixed(1)}px`,
              (val) => handleUpdateParams(item.id, { sharpenRadius: val })
            )}
          </div>
        );

      case 'channel_remap': {
        const cm = p.channelMap || { r: 'R', g: 'G', b: 'A', a: 'Y' };
        const rows: { key: 'r' | 'g' | 'b' | 'a'; label: string }[] = [
          { key: 'r', label: 'R' },
          { key: 'g', label: 'G' },
          { key: 'b', label: 'B' },
          { key: 'a', label: 'A' },
        ];
        return (
          <div className="space-y-1.5" data-testid="channel-remap-matrix">
            {rows.map((row) => (
              <div key={row.key} className="grid grid-cols-[18px_repeat(7,1fr)] gap-1 items-center">
                <span className="text-[10px] font-bold text-zinc-400 text-center">
                  {row.label}
                </span>
                {CHANNEL_SOURCES.map((src) => {
                  const selected = cm[row.key] === src;
                  return (
                    <button
                      key={src}
                      type="button"
                      aria-label={`Map ${row.label} to ${src}`}
                      onClick={() =>
                        handleUpdateParams(item.id, {
                          channelMap: { ...cm, [row.key]: src },
                        })
                      }
                      className={`h-6 rounded text-[10.5px] font-bold transition cursor-pointer ${
                        selected
                          ? 'bg-gradient-to-r from-[#7c3aed] to-[#2e1065] text-white ring-1 ring-purple-400'
                          : 'bg-[#252836] text-zinc-300 hover:bg-[#313547]'
                      }`}
                    >
                      {src}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        );
      }
    }
  };

  return (
    <div className="space-y-2.5" data-testid="layer-effects-panel">
      {/* Quick 1-Tap Coloring Presets (Matching Tutorials 1, 3, 4) */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-[10.5px] text-zinc-400">
          <span className="font-semibold flex items-center gap-1 text-zinc-300">
            <Sparkles size={11} className="text-purple-400" />
            Coloring Stack Presets
          </span>
          {stack.length > 0 && (
            <button
              type="button"
              onClick={() => onChange([], 'Clear layer effects')}
              className="text-[10px] text-rose-400 hover:text-rose-300 cursor-pointer"
            >
              Clear All
            </button>
          )}
        </div>
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
          {COLORING_STACK_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleApplyPreset(preset.id)}
              className="px-2.5 py-1 rounded-lg bg-[#222532] hover:bg-[#2c3042] border border-[#323648] text-[10.5px] font-semibold text-zinc-200 shrink-0 cursor-pointer"
              title={preset.subtitle}
            >
              {preset.name}
            </button>
          ))}
        </div>
      </div>

      {/* Effect Layer Stack */}
      <div className="space-y-1.5">
        {stack.map((item) => {
          const def = LAYER_EFFECT_CATALOG.find((e) => e.type === item.type);
          const isExpanded = expandedId === item.id;
          return (
            <div
              key={item.id}
              className="bg-[#1e212d] border border-[#2d3142] rounded-lg overflow-hidden"
            >
              <div className="flex items-center justify-between px-2.5 py-2 gap-2">
                <button
                  type="button"
                  onClick={() => setExpandedId(isExpanded ? null : item.id)}
                  className="flex items-center gap-1.5 flex-1 min-w-0 text-left cursor-pointer"
                >
                  {isExpanded ? (
                    <ChevronDown size={13} className="text-purple-400 shrink-0" />
                  ) : (
                    <ChevronRight size={13} className="text-zinc-400 shrink-0" />
                  )}
                  <span
                    className={`text-xs font-semibold truncate ${
                      item.enabled ? 'text-white' : 'text-zinc-500 line-through'
                    }`}
                  >
                    {def?.name || item.type}
                  </span>
                </button>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    aria-label={`Toggle ${def?.name || item.type}`}
                    onClick={() => handleToggleEnabled(item.id)}
                    className={`w-6 h-6 rounded flex items-center justify-center cursor-pointer ${
                      item.enabled ? 'text-purple-300 hover:bg-[#2a2e3e]' : 'text-zinc-500'
                    }`}
                  >
                    {item.enabled ? <Eye size={13} /> : <EyeOff size={13} />}
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${def?.name || item.type}`}
                    onClick={() => handleDeleteEffect(item.id)}
                    className="w-6 h-6 rounded flex items-center justify-center text-zinc-400 hover:text-rose-400 hover:bg-[#2a2e3e] cursor-pointer"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>

              {isExpanded && (
                <div className="px-2.5 pb-2.5 pt-1 border-t border-[#282b3a]">
                  {renderEffectEditor(item)}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* + Add Effect Button & Picker */}
      {!pickerOpen ? (
        <button
          type="button"
          data-testid="add-layer-effect-btn"
          onClick={() => setPickerOpen(true)}
          className={`w-full ${
            compact ? 'py-2' : 'py-2.5'
          } rounded-lg bg-[#232634] hover:bg-[#2d3142] border border-[#34394d] text-xs font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer`}
        >
          <Plus size={14} className="text-purple-400" />
          <span>Add Effect</span>
        </button>
      ) : (
        <div
          data-testid="layer-effect-picker"
          className="bg-[#14161e] border border-purple-500/40 rounded-xl p-2 space-y-2"
        >
          <div className="flex items-center justify-between px-1">
            <span className="text-[11px] font-bold text-purple-300">Choose Effect</span>
            <button
              type="button"
              aria-label="Close effect picker"
              onClick={() => setPickerOpen(false)}
              className="text-zinc-400 hover:text-white cursor-pointer"
            >
              <X size={14} />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-1.5 max-h-44 overflow-y-auto custom-scrollbar">
            {LAYER_EFFECT_CATALOG.map((fx) => (
              <button
                key={fx.type}
                type="button"
                onClick={() => handleAddEffect(fx.type)}
                className="p-2 rounded-lg bg-[#202330] hover:bg-gradient-to-r hover:from-[#7c3aed]/30 hover:to-[#2e1065]/40 border border-[#2d3142] text-left cursor-pointer"
              >
                <div className="text-[11px] font-semibold text-white truncate">{fx.name}</div>
                <div className="text-[9.5px] text-zinc-400 truncate">{fx.desc}</div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
