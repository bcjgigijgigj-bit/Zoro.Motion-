import React, { useState } from 'react';
import { X, RotateCcw, Eye, Layers, Sliders } from 'lucide-react';
import {
  ColorAdjustments,
  DEFAULT_COLOR_ADJUSTMENTS,
  HslChannel,
  VideoClip,
  exposureToMultiplier,
  temperatureToKelvin,
} from '../utils/editorLogic';
import { CAPCUT_FILTER_PRESETS } from '../data/sampleMedia';
import { LayerEffectsPanel } from './LayerEffectsPanel';

const HSL_CHANNELS: { id: HslChannel; label: string; dotColor: string }[] = [
  { id: 'red', label: 'Red', dotColor: '#ef4444' },
  { id: 'orange', label: 'Orange', dotColor: '#f97316' },
  { id: 'yellow', label: 'Yellow', dotColor: '#eab308' },
  { id: 'green', label: 'Green', dotColor: '#22c55e' },
  { id: 'cyan', label: 'Cyan', dotColor: '#06b6d4' },
  { id: 'blue', label: 'Blue', dotColor: '#3b82f6' },
  { id: 'purple', label: 'Purple', dotColor: '#a855f7' },
  { id: 'magenta', label: 'Magenta', dotColor: '#ec4899' },
];

interface ColorGradingSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  clip: VideoClip | undefined;
  clips: VideoClip[];
  onSelectClip: (clipId: string) => void;
  onUpdateColor: (patch: Partial<ColorAdjustments>, isDiscrete?: boolean) => void;
  onResetColor: () => void;
  onApplyToAll: () => void;
  isBypassed: boolean;
  onToggleBypass: () => void;
  isOverlayDrawer?: boolean;
}

export const ColorGradingSidebar: React.FC<ColorGradingSidebarProps> = ({
  isOpen,
  onClose,
  clip,
  clips,
  onSelectClip,
  onUpdateColor,
  onResetColor,
  onApplyToAll,
  isBypassed,
  onToggleBypass,
  isOverlayDrawer = false,
}) => {
  const [selectedHslChannel, setSelectedHslChannel] = useState<HslChannel>('red');

  if (!isOpen) return null;

  const adj: ColorAdjustments = clip?.colorAdjustments ?? DEFAULT_COLOR_ADJUSTMENTS;
  const activeHsl = adj.hsl?.[selectedHslChannel] ?? { hue: 0, saturation: 0, luminance: 0 };
  const exposure = adj.exposure ?? 0;
  const contrast = adj.contrast ?? 100;
  const saturation = adj.saturation ?? 100;
  const temperature = adj.temperature ?? 0;
  const vignette = adj.vignette ?? 0;
  const hue = adj.hue ?? 0;
  const fade = adj.fade ?? 0;
  const lutIntensity = adj.lutIntensity ?? 100;

  const evStop = (exposure / 100).toFixed(2);
  const evDisplay = exposure > 0 ? `+${evStop} EV` : `${evStop} EV`;
  const kelvin = temperatureToKelvin(temperature);

  // Compute reactive RGB histogram bar heights from current grading parameters
  const expFactor = exposureToMultiplier(exposure);
  const contrastFactor = contrast / 100;
  const satFactor = saturation / 100;
  const warmShift = temperature / 100;

  const scopeBars = Array.from({ length: 18 }, (_, i) => {
    const x = i / 17; // 0..1 luma ramp
    const bell = Math.exp(-Math.pow((x - 0.52 * expFactor) / (0.34 / Math.max(0.6, contrastFactor)), 2));
    const r = Math.min(96, Math.max(12, Math.round(bell * 80 * (1 + warmShift * 0.35) * (0.7 + satFactor * 0.3))));
    const g = Math.min(94, Math.max(10, Math.round(bell * 76 * (0.75 + satFactor * 0.25))));
    const b = Math.min(96, Math.max(12, Math.round(bell * 80 * (1 - warmShift * 0.35) * (0.7 + satFactor * 0.3))));
    return { r, g, b };
  });

  const containerClasses = isOverlayDrawer
    ? 'absolute inset-y-0 right-0 z-40 w-[88%] max-w-[320px] bg-[#16181f] border-l border-[#2a2e39] shadow-2xl flex flex-col text-slate-100'
    : 'w-72 lg:w-80 shrink-0 bg-[#16181f] border-l border-[#2a2e39] flex flex-col text-slate-100 h-full';

  return (
    <>
      {isOverlayDrawer && (
        <div
          onClick={onClose}
          className="absolute inset-0 bg-black/55 backdrop-blur-[1px] z-30"
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Color Grading Sidebar"
        data-testid="color-grading-sidebar"
        className={containerClasses}
      >
        {/* Sidebar Header */}
        <div className="px-4 py-3 border-b border-[#252933] flex items-center justify-between bg-[#1b1e27]">
          <div className="flex items-center gap-2">
            <Sliders size={15} className="text-purple-400" />
            <h3 className="text-xs font-bold tracking-wide text-white font-display">
              Color Grading
            </h3>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                onToggleBypass();
              }}
              aria-pressed={isBypassed}
              title="Toggle Before / After Original"
              className={`px-2 py-1 rounded-md text-[11px] font-semibold transition flex items-center gap-1 border ${
                isBypassed
                  ? 'bg-amber-400 text-black border-amber-300'
                  : 'bg-[#232734] text-slate-300 border-[#303646] hover:text-white'
              }`}
            >
              <Eye size={12} />
              <span>{isBypassed ? 'Original' : 'Compare'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close color grading sidebar"
              className="w-7 h-7 rounded-md flex items-center justify-center text-slate-400 hover:text-white hover:bg-[#262b38] transition"
            >
              <X size={15} />
            </button>
          </div>
        </div>

        {/* Scrollable Controls */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
          {/* Active Clip Selector */}
          {clips.length > 0 && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <label htmlFor="grading-clip-select" className="font-medium">
                  Target Clip
                </label>
                <span className="font-mono-tabular text-slate-400">
                  {clip ? `${clip.duration.toFixed(1)}s` : ''}
                </span>
              </div>
              <select
                id="grading-clip-select"
                value={clip?.id || ''}
                onChange={(e) => onSelectClip(e.target.value)}
                className="w-full bg-[#101218] border border-[#2a2e39] rounded-lg px-2.5 py-1.5 text-xs font-medium text-white focus:outline-none focus:border-purple-500"
              >
                {clips.map((c, idx) => (
                  <option key={c.id} value={c.id}>
                    {idx + 1}. {c.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Live Reactive RGB Scopes */}
          <div className="bg-[#0d0f14] border border-[#232732] rounded-xl p-2.5">
            <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1.5">
              <span className="font-medium text-slate-300">RGB Luma Scope</span>
              <span className="font-mono-tabular text-purple-400">{kelvin}K</span>
            </div>
            <div
              className="h-12 flex items-end gap-0.5 px-1"
              aria-hidden="true"
            >
              {scopeBars.map((bar, i) => (
                <div key={i} className="flex-1 h-full flex items-end gap-[1px]">
                  <div
                    className="flex-1 bg-rose-500/75 rounded-t-[1px] transition-all duration-100"
                    style={{ height: `${bar.r}%` }}
                  />
                  <div
                    className="flex-1 bg-emerald-400/75 rounded-t-[1px] transition-all duration-100"
                    style={{ height: `${bar.g}%` }}
                  />
                  <div
                    className="flex-1 bg-sky-400/75 rounded-t-[1px] transition-all duration-100"
                    style={{ height: `${bar.b}%` }}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Core 4 Color Grading Sliders */}
          <div className="space-y-3.5">
            {/* 1. Exposure */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="slider-exposure" className="font-medium text-slate-200">
                  Exposure
                </label>
                <div className="flex items-center gap-2">
                  <span className="font-mono-tabular text-[11px] text-purple-400">
                    {evDisplay}
                  </span>
                  {exposure !== 0 && (
                    <button
                      type="button"
                      onClick={() => onUpdateColor({ exposure: 0 }, true)}
                      className="text-[10px] text-slate-400 hover:text-white"
                      aria-label="Reset exposure"
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>
              <input
                id="slider-exposure"
                type="range"
                min={-100}
                max={100}
                step={1}
                value={exposure}
                onChange={(e) => onUpdateColor({ exposure: Number(e.target.value) })}
                className="w-full studio-slider bg-gradient-to-r from-[#1f2430] via-[#475569] to-[#f8fafc]"
              />
            </div>

            {/* 2. Contrast */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="slider-contrast" className="font-medium text-slate-200">
                  Contrast
                </label>
                <div className="flex items-center gap-2">
                  <span className="font-mono-tabular text-[11px] text-purple-400">
                    {contrast}%
                  </span>
                  {contrast !== 100 && (
                    <button
                      type="button"
                      onClick={() => onUpdateColor({ contrast: 100 }, true)}
                      className="text-[10px] text-slate-400 hover:text-white"
                      aria-label="Reset contrast"
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>
              <input
                id="slider-contrast"
                type="range"
                min={0}
                max={200}
                step={1}
                value={contrast}
                onChange={(e) => onUpdateColor({ contrast: Number(e.target.value) })}
                className="w-full studio-slider bg-[#2b303c]"
              />
            </div>

            {/* 3. Saturation */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="slider-saturation" className="font-medium text-slate-200">
                  Saturation
                </label>
                <div className="flex items-center gap-2">
                  <span className="font-mono-tabular text-[11px] text-purple-400">
                    {saturation}%
                  </span>
                  {saturation !== 100 && (
                    <button
                      type="button"
                      onClick={() => onUpdateColor({ saturation: 100 }, true)}
                      className="text-[10px] text-slate-400 hover:text-white"
                      aria-label="Reset saturation"
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>
              <input
                id="slider-saturation"
                type="range"
                min={0}
                max={200}
                step={1}
                value={saturation}
                onChange={(e) => onUpdateColor({ saturation: Number(e.target.value) })}
                className="w-full studio-slider bg-gradient-to-r from-[#52525b] via-[#38bdf8] to-[#f43f5e]"
              />
            </div>

            {/* 4. Temperature */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="slider-temperature" className="font-medium text-slate-200">
                  Temperature
                </label>
                <div className="flex items-center gap-2">
                  <span className="font-mono-tabular text-[11px] text-purple-400">
                    {temperature > 0 ? `+${temperature}` : temperature} ({kelvin}K)
                  </span>
                  {temperature !== 0 && (
                    <button
                      type="button"
                      onClick={() => onUpdateColor({ temperature: 0 }, true)}
                      className="text-[10px] text-slate-400 hover:text-white"
                      aria-label="Reset temperature"
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>
              <input
                id="slider-temperature"
                type="range"
                min={-100}
                max={100}
                step={1}
                value={temperature}
                onChange={(e) => onUpdateColor({ temperature: Number(e.target.value) })}
                className="w-full studio-slider bg-gradient-to-r from-[#38bdf8] via-[#94a3b8] to-[#fb923c]"
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>Cool Blue</span>
                <span>Neutral</span>
                <span>Warm Amber</span>
              </div>
            </div>
          </div>

          <hr className="border-[#252933]" />

          {/* Secondary Finishing Controls */}
          <div className="space-y-3">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="slider-vignette" className="font-medium text-slate-300">
                  Vignette
                </label>
                <span className="font-mono-tabular text-[11px] text-slate-400">{vignette}%</span>
              </div>
              <input
                id="slider-vignette"
                type="range"
                min={0}
                max={100}
                step={1}
                value={vignette}
                onChange={(e) => onUpdateColor({ vignette: Number(e.target.value) })}
                className="w-full studio-slider bg-[#2b303c]"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="slider-hue" className="font-medium text-slate-300">
                  Hue
                </label>
                <span className="font-mono-tabular text-[11px] text-purple-400">{hue}°</span>
              </div>
              <input
                id="slider-hue"
                type="range"
                min={-180}
                max={180}
                step={1}
                value={hue}
                onChange={(e) => onUpdateColor({ hue: Number(e.target.value) })}
                className="w-full studio-slider bg-gradient-to-r from-cyan-400 via-fuchsia-500 to-amber-400"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="slider-fade" className="font-medium text-slate-300">
                  Fade
                </label>
                <span className="font-mono-tabular text-[11px] text-slate-400">{fade}%</span>
              </div>
              <input
                id="slider-fade"
                type="range"
                min={0}
                max={100}
                step={1}
                value={fade}
                onChange={(e) => onUpdateColor({ fade: Number(e.target.value) })}
                className="w-full studio-slider bg-gradient-to-r from-[#2b303c] to-zinc-200"
              />
            </div>

            {/* Quick LUT Looks inside Sidebar */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-300">Color Look / LUT</span>
                {adj.lut && adj.lut !== 'none' && (
                  <span className="font-mono-tabular text-[11px] text-purple-400">
                    {lutIntensity}%
                  </span>
                )}
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {CAPCUT_FILTER_PRESETS.slice(0, 6).map((preset) => {
                  const active = (adj.lut || 'none') === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        onUpdateColor({ lut: preset.id }, true);
                      }}
                      className={`px-2 py-1.5 rounded-lg text-[11px] font-medium border transition truncate ${
                        active
                          ? 'bg-purple-600/20 text-purple-300 border-purple-500'
                          : 'bg-[#1e222c] text-slate-300 border-[#2a2f3d] hover:border-slate-500'
                      }`}
                    >
                      {preset.name}
                    </button>
                  );
                })}
              </div>

              {adj.lut && adj.lut !== 'none' && (
                <div className="pt-1">
                  <input
                    aria-label="LUT Intensity"
                    type="range"
                    min={0}
                    max={100}
                    value={lutIntensity}
                    onChange={(e) => onUpdateColor({ lutIntensity: Number(e.target.value) })}
                    className="w-full studio-slider bg-[#2b303c]"
                  />
                </div>
              )}
            </div>

            <hr className="border-[#252933]" />

            {/* HSL Selective Color Wheel Panel (8 color dots + Hue, Saturation, Luminance) */}
            <div className="space-y-2.5" data-testid="hsl-color-panel">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-200">HSL Color Channels</span>
                {adj.hsl && Object.keys(adj.hsl).length > 0 && (
                  <button
                    type="button"
                    onClick={() => onUpdateColor({ hsl: {} }, true)}
                    className="text-[10px] text-slate-400 hover:text-white cursor-pointer"
                  >
                    Reset HSL
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between gap-1">
                {HSL_CHANNELS.map((ch) => {
                  const selected = selectedHslChannel === ch.id;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      aria-label={`HSL ${ch.label}`}
                      onClick={() => setSelectedHslChannel(ch.id)}
                      className={`w-6 h-6 rounded-full flex items-center justify-center transition cursor-pointer ${
                        selected ? 'ring-2 ring-white ring-offset-2 ring-offset-[#16181f] scale-110' : 'opacity-85 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: ch.dotColor }}
                    />
                  );
                })}
              </div>

              <div className="space-y-2 pt-1">
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <label htmlFor="hsl-hue" className="text-slate-300">
                      Hue ({selectedHslChannel})
                    </label>
                    <span className="font-mono-tabular text-purple-400">{activeHsl.hue}</span>
                  </div>
                  <input
                    id="hsl-hue"
                    aria-label="HSL Hue"
                    type="range"
                    min={-100}
                    max={100}
                    value={activeHsl.hue}
                    onChange={(e) =>
                      onUpdateColor({
                        hsl: {
                          ...(adj.hsl || {}),
                          [selectedHslChannel]: { ...activeHsl, hue: Number(e.target.value) },
                        },
                      })
                    }
                    className="w-full studio-slider bg-gradient-to-r from-fuchsia-500 via-emerald-400 to-amber-500"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <label htmlFor="hsl-sat" className="text-slate-300">
                      Saturation
                    </label>
                    <span className="font-mono-tabular text-purple-400">{activeHsl.saturation}</span>
                  </div>
                  <input
                    id="hsl-sat"
                    aria-label="HSL Saturation"
                    type="range"
                    min={-100}
                    max={100}
                    value={activeHsl.saturation}
                    onChange={(e) =>
                      onUpdateColor({
                        hsl: {
                          ...(adj.hsl || {}),
                          [selectedHslChannel]: { ...activeHsl, saturation: Number(e.target.value) },
                        },
                      })
                    }
                    className="w-full studio-slider bg-gradient-to-r from-zinc-500 to-rose-500"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <label htmlFor="hsl-lum" className="text-slate-300">
                      Luminance
                    </label>
                    <span className="font-mono-tabular text-purple-400">{activeHsl.luminance}</span>
                  </div>
                  <input
                    id="hsl-lum"
                    aria-label="HSL Luminance"
                    type="range"
                    min={-100}
                    max={100}
                    value={activeHsl.luminance}
                    onChange={(e) =>
                      onUpdateColor({
                        hsl: {
                          ...(adj.hsl || {}),
                          [selectedHslChannel]: { ...activeHsl, luminance: Number(e.target.value) },
                        },
                      })
                    }
                    className="w-full studio-slider bg-gradient-to-r from-black via-slate-400 to-white"
                  />
                </div>
              </div>
            </div>

            <hr className="border-[#252933]" />

            {/* Alight Coloring Effects Stack (Copy Background, Gradient Overlay, Exposure/Gamma, Blur, Sharpen, Channel Remap RGB) */}
            <div className="space-y-2" data-testid="clip-coloring-effects-section">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-200">Coloring Effects Stack</span>
                <span className="text-[10px] font-mono-tabular text-purple-400">
                  {(adj.effectsStack || []).filter((fx) => fx.enabled).length} active
                </span>
              </div>
              <LayerEffectsPanel
                compact
                stack={adj.effectsStack || []}
                onChange={(nextStack) => onUpdateColor({ effectsStack: nextStack }, true)}
              />
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-3 border-t border-[#252933] bg-[#1b1e27] flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              onResetColor();
            }}
            className="px-3 py-2 rounded-lg bg-[#232734] hover:bg-[#2d3242] text-xs font-semibold text-slate-200 flex items-center justify-center gap-1.5 transition"
          >
            <RotateCcw size={13} />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onApplyToAll();
            }}
            className="flex-1 px-3 py-2 rounded-lg bg-gradient-to-r from-[#7c3aed] via-[#2e1065] to-[#09090b] hover:brightness-110 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <Layers size={13} />
            <span>Apply to All Clips</span>
          </button>
        </div>
      </aside>
    </>
  );
};
