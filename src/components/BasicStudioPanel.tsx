import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  Ban,
  ChevronLeft,
  ChevronRight,
  Diamond,
  Droplet,
  Eye,
  EyeOff,
  Grid,
  Layers,
  Minus,
  MoreHorizontal,
  Move,
  Palette,
  Pipette,
  Plus,
  RotateCw,
  Scaling,
  Shapes,
  Sparkles,
  Square,
  Trash2,
  Video,
  Check,
} from 'lucide-react';
import {
  BASIC_GRAPHS_PRESETS,
  BASIC_SHAPES_CATALOG,
  BEZIER_PRESETS,
  BasicShapeId,
  BasicShapeLayer,
  BasicTransformMode,
  SHAPE_PALETTE_SWATCHES,
  formatStudioCoord,
} from '../utils/basicShapes';
import type { BlendMode, VideoClip } from '../utils/editorLogic';
import { BLEND_MODE_CATEGORIES } from '../data/sampleMedia';
import { LayerEffectsPanel } from './LayerEffectsPanel';

type InspectorTab =
  | 'transform'
  | 'color_fill'
  | 'border_shadow'
  | 'blending'
  | 'edit_shape'
  | 'effects';

interface BasicShapeSvgProps {
  shapeId: BasicShapeId;
  color?: string;
  fillType?: BasicShapeLayer['fillType'];
  gradient?: BasicShapeLayer['gradient'];
  border?: BasicShapeLayer['border'];
  showVertices?: boolean;
  className?: string;
}

export const BasicShapeSvg: React.FC<BasicShapeSvgProps> = ({
  shapeId,
  color = '#c4c6cc',
  fillType = 'solid',
  gradient,
  border,
  showVertices = false,
  className = 'w-9 h-9',
}) => {
  const gradId = React.useId().replace(/:/g, '');
  const activeFill =
    fillType === 'none'
      ? 'transparent'
      : fillType === 'gradient' && gradient
      ? `url(#${gradId})`
      : color;
  const strokeProps =
    border?.enabled && border.width > 0
      ? { stroke: border.color || '#ffffff', strokeWidth: border.width }
      : {};
  const renderDots = (pts: [number, number][]) =>
    showVertices
      ? pts.map(([cx, cy], idx) => (
          <circle
            key={idx}
            cx={cx}
            cy={cy}
            r={3.2}
            fill="#ffffff"
            stroke="#181920"
            strokeWidth={1.2}
          />
        ))
      : null;

  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      {fillType === 'gradient' && gradient && (
        <defs>
          {gradient.type === 'radial' ? (
            <radialGradient id={gradId} cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor={gradient.color1} />
              <stop offset="100%" stopColor={gradient.color2} />
            </radialGradient>
          ) : (
            <linearGradient
              id={gradId}
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
              gradientTransform={`rotate(${gradient.angle || 0}, 0.5, 0.5)`}
            >
              <stop offset="0%" stopColor={gradient.color1} />
              <stop offset="100%" stopColor={gradient.color2} />
            </linearGradient>
          )}
        </defs>
      )}
      {shapeId === 'circle' && <circle cx={50} cy={50} r={36} fill={activeFill} {...strokeProps} />}

      {shapeId === 'rounded_square' && (
        <rect x={14} y={14} width={72} height={72} rx={15} fill={activeFill} {...strokeProps} />
      )}

      {shapeId === 'plus' && (
        <path
          d="M38 14 H62 V38 H86 V62 H62 V86 H38 V62 H14 V38 H38 Z"
          fill={activeFill}
          {...strokeProps}
        />
      )}

      {shapeId === 'ring_arc' && (
        <g>
          <path
            d="M 52 16 A 34 34 0 1 1 20 33"
            fill="none"
            stroke={fillType === 'none' ? 'transparent' : color}
            strokeWidth={12}
            strokeLinecap="round"
          />
          <path
            d="M 52 16 A 34 34 0 1 1 20 33"
            fill="none"
            stroke="#2a2d38"
            strokeWidth={5.5}
            strokeLinecap="round"
          />
        </g>
      )}

      {shapeId === 'triangle' && (
        <g>
          <polygon
            points="50,14 86,82 14,82"
            fill={activeFill}
            stroke={border?.enabled ? border.color : '#ffffff'}
            strokeOpacity={border?.enabled ? 1 : 0.35}
            strokeWidth={border?.enabled ? border.width : 1.6}
            strokeLinejoin="round"
          />
          {renderDots([
            [50, 14],
            [86, 82],
            [14, 82],
          ])}
        </g>
      )}

      {shapeId === 'pie' && (
        <path
          d="M 50 50 L 82 35 A 35 35 0 1 1 65 18 Z"
          fill={activeFill}
          {...strokeProps}
        />
      )}

      {shapeId === 'hexagon' && (
        <polygon points="50,12 83,31 83,69 50,88 17,69 17,31" fill={activeFill} {...strokeProps} />
      )}

      {shapeId === 'flower' && (
        <g fill={activeFill} {...strokeProps}>
          <circle cx={50} cy={27} r={14} />
          <circle cx={72} cy={43} r={14} />
          <circle cx={64} cy={69} r={14} />
          <circle cx={36} cy={69} r={14} />
          <circle cx={28} cy={43} r={14} />
          <circle cx={50} cy={50} r={16} />
        </g>
      )}

      {shapeId === 'arrow' && (
        <g>
          <path
            d="M 22 72 L 50 44 L 38 32 L 78 22 L 68 62 L 56 50 L 28 78 Z"
            fill={activeFill}
            stroke={border?.enabled ? border.color : '#ffffff'}
            strokeOpacity={border?.enabled ? 1 : 0.3}
            strokeWidth={border?.enabled ? border.width : 1.4}
            strokeLinejoin="round"
          />
          {renderDots([
            [25, 75],
            [78, 22],
          ])}
        </g>
      )}

      {shapeId === 'trapezoid' && (
        <g>
          <polygon
            points="18,18 65,20 82,82 18,82"
            fill={activeFill}
            stroke={border?.enabled ? border.color : '#ffffff'}
            strokeOpacity={border?.enabled ? 1 : 0.35}
            strokeWidth={border?.enabled ? border.width : 1.6}
            strokeLinejoin="round"
          />
          {renderDots([
            [18, 18],
            [65, 20],
            [82, 82],
            [18, 82],
          ])}
        </g>
      )}

      {shapeId === 'square' && (
        <rect x={16} y={16} width={68} height={68} fill={activeFill} {...strokeProps} />
      )}

      {shapeId === 'star' && (
        <polygon
          points="50,12 61,37 88,40 68,59 73,86 50,73 27,86 32,59 12,40 39,37"
          fill={activeFill}
          strokeLinejoin="round"
          {...strokeProps}
        />
      )}

      {shapeId === 'thin_line' && (
        <g>
          <line
            x1={22}
            y1={78}
            x2={78}
            y2={22}
            stroke={color}
            strokeWidth={10}
            strokeLinecap="round"
          />
          <line
            x1={22}
            y1={78}
            x2={78}
            y2={22}
            stroke="#2a2d38"
            strokeWidth={4.5}
            strokeLinecap="round"
          />
        </g>
      )}

      {shapeId === 'thick_bar' && (
        <g>
          <polygon
            points="20,68 68,20 80,32 32,80"
            fill={activeFill}
            stroke={border?.enabled ? border.color : '#ffffff'}
            strokeOpacity={border?.enabled ? 1 : 0.3}
            strokeWidth={border?.enabled ? border.width : 1.2}
          />
          {renderDots([
            [26, 74],
            [74, 26],
          ])}
        </g>
      )}

      {shapeId === 'step_poly' && (
        <g>
          <polygon
            points="20,16 52,16 52,50 82,82 20,82"
            fill={activeFill}
            stroke={border?.enabled ? border.color : '#ffffff'}
            strokeOpacity={border?.enabled ? 1 : 0.35}
            strokeWidth={border?.enabled ? border.width : 1.6}
            strokeLinejoin="round"
          />
          {renderDots([
            [20, 16],
            [52, 16],
            [52, 50],
            [82, 82],
            [20, 82],
          ])}
        </g>
      )}
    </svg>
  );
};

interface RulerSliderRowProps {
  label: string;
  valueText: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  active?: boolean;
  onSelectLabel?: () => void;
  onChange: (value: number) => void;
  ariaLabel: string;
}

const RulerSliderRow: React.FC<RulerSliderRowProps> = ({
  label,
  valueText,
  min,
  max,
  step = 1,
  value,
  active = false,
  onSelectLabel,
  onChange,
  ariaLabel,
}) => {
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min || 1)) * 100));
  return (
    <div className="flex items-stretch gap-1.5 h-8">
      <button
        type="button"
        onClick={onSelectLabel}
        className={`relative w-[92px] sm:w-[104px] rounded-md px-2 text-xs font-semibold flex items-center justify-center shrink-0 transition cursor-pointer ${
          active
            ? 'bg-[#121319] text-purple-400 border border-purple-500/60 shadow-inner'
            : 'bg-[#2a2d3a] text-zinc-200 hover:bg-[#323646]'
        }`}
      >
        {active && (
          <span
            aria-hidden="true"
            className="absolute top-1 left-1 w-2 h-2 rotate-45 bg-gradient-to-br from-purple-400 to-purple-700"
          />
        )}
        <span className="truncate">{label}</span>
      </button>

      <div className="relative flex-1 bg-[#222530] rounded-md overflow-hidden flex items-center px-2">
        {/* Vertical ruler tick background */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none opacity-45"
          style={{
            backgroundImage:
              'repeating-linear-gradient(90deg, rgba(161,161,170,0.45) 0px, rgba(161,161,170,0.45) 1px, transparent 1px, transparent 7px)',
            backgroundPosition: 'center',
            backgroundSize: '100% 58%',
            backgroundRepeat: 'repeat-x',
          }}
        />
        {/* Active purple-glow center line at current value */}
        <div
          aria-hidden="true"
          className="absolute top-0 bottom-0 w-[2px] bg-gradient-to-b from-purple-400 via-[#a855f7] to-purple-700 shadow-[0_0_8px_rgba(168,85,247,0.8)] pointer-events-none"
          style={{ left: `calc(${pct}% - 1px)` }}
        />
        <input
          type="range"
          aria-label={ariaLabel}
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="relative z-10 w-full h-full opacity-0 cursor-ew-resize"
        />
      </div>

      <div className="w-[66px] sm:w-[74px] bg-[#2a2d3a] rounded-md px-2 flex items-center justify-end text-xs font-mono-tabular font-semibold text-zinc-100 shrink-0">
        {valueText}
      </div>
    </div>
  );
};

interface BasicStudioPanelProps {
  selectedClip: VideoClip | null;
  shapeLayers: BasicShapeLayer[];
  selectedShapeId: string | null;
  currentTime: number;
  onSelectShapeLayer: (id: string | null) => void;
  onPickShape: (shapeId: BasicShapeId, forceNew?: boolean) => void;
  onUpdateShapeLayer: (id: string, patch: Partial<BasicShapeLayer>, coalesceKey?: string) => void;
  onDeleteShapeLayer: (id: string) => void;
  onUpdateClipBasic: (patch: {
    x?: number;
    y?: number;
    scale?: number;
    rotation?: number;
    opacity?: number;
  }) => void;
  onToggleKeyframe: () => void;
  onDone: () => void;
}

export const BasicStudioPanel: React.FC<BasicStudioPanelProps> = ({
  selectedClip,
  shapeLayers,
  selectedShapeId,
  currentTime,
  onSelectShapeLayer,
  onPickShape,
  onUpdateShapeLayer,
  onDeleteShapeLayer,
  onUpdateClipBasic,
  onToggleKeyframe,
  onDone,
}) => {
  const [transformMode, setTransformMode] = useState<BasicTransformMode>('move');
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('transform');
  const [showEasingGraph, setShowEasingGraph] = useState<boolean>(true);
  const [showBasicGraphsGrid, setShowBasicGraphsGrid] = useState<boolean>(false);
  const [expandedBlendGroup, setExpandedBlendGroup] = useState<string>('Contrast');
  const [activeParamKey, setActiveParamKey] = useState<string>('angle');
  const [activeCoordAxis, setActiveCoordAxis] = useState<'x' | 'y' | 'z'>('x');
  const [gridZoom, setGridZoom] = useState<number>(100);
  const [snapGrid, setSnapGrid] = useState<boolean>(true);
  const [hideSelectedShape, setHideSelectedShape] = useState<boolean>(false);
  const bezierSvgRef = useRef<SVGSVGElement | null>(null);
  const [draggingHandle, setDraggingHandle] = useState<'p1' | 'p2' | null>(null);

  const activeShape =
    (selectedShapeId ? shapeLayers.find((s) => s.id === selectedShapeId) : null) ||
    shapeLayers.find((s) => currentTime >= s.startTime && currentTime <= s.startTime + s.duration) ||
    shapeLayers[0] ||
    null;

  const isEditingShape = Boolean(activeShape);

  const clipTransform = selectedClip?.transform || { x: 0, y: 0, scale: 1, rotation: 0 };
  const activeX = activeShape ? activeShape.x : clipTransform.x;
  const activeY = activeShape ? activeShape.y : clipTransform.y;
  const activeZ = activeShape ? activeShape.z : 0;
  const activeScale = activeShape ? activeShape.scale : clipTransform.scale;
  const activeRotation = activeShape ? activeShape.rotation : clipTransform.rotation;
  const activeOpacity = activeShape ? activeShape.opacity : selectedClip?.opacity ?? 100;
  const activeSkewX = activeShape ? activeShape.skewX : 0;
  const activeSkewY = activeShape ? activeShape.skewY : 0;
  const activeAngle = activeShape ? activeShape.angle : 45;
  const activeFrequency = activeShape ? activeShape.frequency : 2.0;
  const activeMagnitude = activeShape ? activeShape.magnitude : 25;
  const activeBezier = activeShape ? activeShape.bezier : ([0.22, 0.34, 0.86, 0.94] as [number, number, number, number]);

  const handleCoordOrPropUpdate = (
    patch: Partial<BasicShapeLayer>,
    coalesceKey?: string
  ) => {
    if (activeShape) {
      onUpdateShapeLayer(activeShape.id, patch, coalesceKey);
    } else if (selectedClip) {
      onUpdateClipBasic({
        x: patch.x,
        y: patch.y,
        scale: patch.scale,
        rotation: patch.rotation,
        opacity: patch.opacity,
      });
    }
  };

  const handleBezierPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingHandle || !bezierSvgRef.current || !activeShape) return;
    const rect = bezierSvgRef.current.getBoundingClientRect();
    const nx = Math.max(0.02, Math.min(0.98, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, 1 - (e.clientY - rect.top) / rect.height));
    const nextBezier: [number, number, number, number] =
      draggingHandle === 'p1'
        ? [Number(nx.toFixed(2)), Number(ny.toFixed(2)), activeBezier[2], activeBezier[3]]
        : [activeBezier[0], activeBezier[1], Number(nx.toFixed(2)), Number(ny.toFixed(2))];
    onUpdateShapeLayer(
      activeShape.id,
      { bezier: nextBezier, easingPreset: 'cubic_bezier' },
      `shapeBezier:${activeShape.id}`
    );
  };

  const currentPresetIdx = BEZIER_PRESETS.findIndex(
    (p) => p.id === (activeShape?.easingPreset || 'cubic_bezier')
  );

  const cyclePreset = (dir: -1 | 1) => {
    const idx = currentPresetIdx >= 0 ? currentPresetIdx : 3;
    const next = BEZIER_PRESETS[(idx + dir + BEZIER_PRESETS.length) % BEZIER_PRESETS.length];
    if (activeShape) {
      onUpdateShapeLayer(activeShape.id, {
        easingPreset: next.id,
        bezier: [...next.points],
      });
    }
  };

  const shapeColors = ['#d4d4d8', '#a855f7', '#7c3aed', '#f43f5e', '#f59e0b', '#ffffff'];

  return (
    <div
      data-testid="basic-studio-panel"
      className="flex flex-col h-full min-h-0 bg-[#181920] text-white select-none"
    >
      {/* 1. TOP LAYER & X / Y / Z COORDINATE STRIP */}
      <div className="px-2.5 pt-2 pb-1.5 border-b border-[#262834] bg-[#16171d] shrink-0 space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <button
              type="button"
              onClick={onDone}
              aria-label="Close Basic studio"
              className="w-7 h-7 rounded-md bg-[#232530] hover:bg-[#2d3040] text-zinc-200 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <ChevronLeft size={15} />
            </button>

            <button
              type="button"
              onClick={() => {
                if (activeShape) {
                  const nextVis = !hideSelectedShape;
                  setHideSelectedShape(nextVis);
                  onUpdateShapeLayer(activeShape.id, { opacity: nextVis ? 0 : 100 });
                }
              }}
              aria-label="Toggle active layer visibility"
              className="w-7 h-7 rounded-md bg-[#232530] text-purple-300 flex items-center justify-center shrink-0 cursor-pointer"
            >
              {hideSelectedShape ? <EyeOff size={13} /> : <Eye size={13} />}
            </button>

            <div className="flex items-center gap-1.5 bg-[#232530] border border-purple-500/40 rounded-md px-2 py-1 min-w-0">
              <span className="w-2 h-2 rotate-45 bg-purple-400 shrink-0" />
              <span className="text-[11px] font-semibold text-zinc-100 truncate">
                {activeShape ? activeShape.name : selectedClip?.name || 'Clip Transform'}
              </span>
            </div>

            {shapeLayers.length > 0 && (
              <div className="hidden sm:flex items-center gap-1">
                {shapeLayers.slice(0, 3).map((sh) => (
                  <button
                    key={sh.id}
                    type="button"
                    onClick={() => onSelectShapeLayer(sh.id)}
                    className={`px-1.5 py-0.5 rounded text-[10px] font-medium cursor-pointer ${
                      activeShape?.id === sh.id
                        ? 'bg-gradient-to-r from-[#7c3aed] to-[#2e1065] text-white'
                        : 'bg-[#252734] text-zinc-400 hover:text-white'
                    }`}
                  >
                    {sh.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onPickShape(activeShape?.shapeId || 'rounded_square', true)}
              className="px-2 py-1 rounded-md bg-gradient-to-r from-[#7c3aed] via-[#2e1065] to-[#09090b] text-white text-[10.5px] font-semibold flex items-center gap-1 cursor-pointer"
              title="Add new shape layer"
            >
              <Plus size={12} />
              <span>Shape</span>
            </button>
            {activeShape && (
              <button
                type="button"
                onClick={() => onDeleteShapeLayer(activeShape.id)}
                aria-label="Delete selected shape"
                className="w-7 h-7 rounded-md bg-[#262834] hover:bg-rose-950/70 text-zinc-300 hover:text-rose-300 flex items-center justify-center cursor-pointer"
              >
                <Trash2 size={13} />
              </button>
            )}
            <button
              type="button"
              onClick={onDone}
              aria-label="Done Basic"
              className="px-2 py-1 rounded-md bg-[#262834] hover:bg-[#313444] text-zinc-100 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Check size={13} />
              <span>Done</span>
            </button>
          </div>
        </div>

        {/* X | Y | Z Numeric Readout Bar + Move Indicator (Top of Reference Image) */}
        <div className="grid grid-cols-[1fr_1fr_1fr_44px] gap-1.5 items-stretch">
          <button
            type="button"
            onClick={() => {
              setActiveCoordAxis('x');
              setTransformMode('move');
            }}
            className={`rounded-md px-2 py-1 flex flex-col items-center justify-center border transition cursor-pointer ${
              activeCoordAxis === 'x'
                ? 'bg-[#121319] border-purple-500/60'
                : 'bg-[#242733] border-transparent hover:border-[#343849]'
            }`}
          >
            <span className="text-xs font-mono-tabular font-bold text-purple-400 leading-tight">
              {formatStudioCoord(activeX, 449.67)}
            </span>
            <span className="text-[9px] font-semibold text-zinc-400">X</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveCoordAxis('y');
              setTransformMode('move');
            }}
            className={`rounded-md px-2 py-1 flex flex-col items-center justify-center border transition cursor-pointer ${
              activeCoordAxis === 'y'
                ? 'bg-[#121319] border-purple-500/60'
                : 'bg-[#242733] border-transparent hover:border-[#343849]'
            }`}
          >
            <span className="text-xs font-mono-tabular font-bold text-purple-400 leading-tight">
              {formatStudioCoord(activeY, 985.14)}
            </span>
            <span className="text-[9px] font-semibold text-zinc-400">Y</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveCoordAxis('z');
              setTransformMode('move');
            }}
            className={`rounded-md px-2 py-1 flex flex-col items-center justify-center border transition cursor-pointer ${
              activeCoordAxis === 'z'
                ? 'bg-[#121319] border-purple-500/60'
                : 'bg-[#242733] border-transparent hover:border-[#343849]'
            }`}
          >
            <span className="text-xs font-mono-tabular font-bold text-zinc-100 leading-tight">
              {activeZ.toFixed(2)}
            </span>
            <span className="text-[9px] font-semibold text-zinc-400">Z</span>
          </button>

          <button
            type="button"
            onClick={() => setTransformMode('move')}
            aria-label="Position move mode"
            className={`rounded-md flex items-center justify-center cursor-pointer ${
              transformMode === 'move'
                ? 'bg-gradient-to-br from-[#7c3aed] to-[#2e1065] text-white'
                : 'bg-[#242733] text-purple-400'
            }`}
          >
            <Move size={17} />
          </button>
        </div>
      </div>

      {/* 6-TILE LAYER INSPECTOR MENU (Color & Fill | Border & Shadow | Blending & Opacity | Move & Transform | Edit Shape | Effects) */}
      <div
        data-testid="alight-layer-inspector-menu"
        className="grid grid-cols-3 gap-1 px-2.5 py-1.5 border-b border-[#252834] bg-[#14151b] shrink-0"
      >
        {(
          [
            { id: 'color_fill', label: 'Color & Fill', icon: Droplet },
            { id: 'border_shadow', label: 'Border & Shadow', icon: Square },
            { id: 'blending', label: 'Blending & Opacity', icon: Layers },
            { id: 'transform', label: 'Move & Transform', icon: Move },
            { id: 'edit_shape', label: 'Edit Shape', icon: Shapes },
            { id: 'effects', label: 'Effects', icon: Sparkles },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = inspectorTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setInspectorTab(tab.id)}
              className={`rounded-md px-2 py-1.5 flex items-center justify-center gap-1.5 text-[10.5px] font-semibold transition cursor-pointer border ${
                active
                  ? 'bg-gradient-to-r from-[#7c3aed] to-[#2e1065] text-white border-purple-400/50 shadow-sm'
                  : 'bg-[#20232e] text-zinc-300 border-transparent hover:bg-[#292d3b]'
              }`}
            >
              <Icon size={12} className="shrink-0" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 2. SCROLLABLE STUDIO BODY MATCHING IMAGE ARCHITECTURE */}
      <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar px-2.5 py-1.5 space-y-1.5">
        {/* TAB: COLOR & FILL (Images 2 & 3: None | Solid | Gradient | Media + #HEX (100%) + 18 Swatches + Eyedropper) */}
        {inspectorTab === 'color_fill' && (
          <div data-testid="shape-color-fill-panel" className="space-y-2.5 p-1">
            {!activeShape ? (
              <div className="bg-[#1d202b] border border-[#2a2d3c] rounded-xl p-3 text-center space-y-2">
                <p className="text-xs text-zinc-300">
                  Add a shape layer first to customize Color &amp; Fill.
                </p>
                <button
                  type="button"
                  onClick={() => onPickShape('square', true)}
                  className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#7c3aed] to-[#2e1065] text-white text-xs font-bold cursor-pointer"
                >
                  + Add Rectangle
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-4 gap-1 bg-[#14151c] p-1 rounded-lg border border-[#272a38]">
                  {(
                    [
                      { id: 'none', label: 'None', icon: Ban },
                      { id: 'solid', label: 'Solid', icon: Droplet },
                      { id: 'gradient', label: 'Gradient', icon: Palette },
                      { id: 'media', label: 'Media', icon: Video },
                    ] as const
                  ).map((ft) => {
                    const Icon = ft.icon;
                    const active = (activeShape.fillType || 'solid') === ft.id;
                    return (
                      <button
                        key={ft.id}
                        type="button"
                        onClick={() =>
                          onUpdateShapeLayer(activeShape.id, {
                            fillType: ft.id,
                          })
                        }
                        className={`py-1.5 rounded-md flex items-center justify-center gap-1 text-[11px] font-semibold cursor-pointer ${
                          active
                            ? 'bg-gradient-to-r from-[#7c3aed] to-[#2e1065] text-white'
                            : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        <Icon size={13} />
                        <span>{ft.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Hex Readout Banner Matching #896629 (100%) / #FFFFFF (100%) */}
                <div
                  className="rounded-lg h-8 px-3 flex items-center justify-between border border-white/15"
                  style={{
                    backgroundColor:
                      (activeShape.fillType || 'solid') === 'none'
                        ? '#1f222d'
                        : activeShape.color,
                    color:
                      activeShape.color.toLowerCase() === '#ffffff' ||
                      activeShape.color.toLowerCase() === '#fde047' ||
                      activeShape.color.toLowerCase() === '#86efac'
                        ? '#09090b'
                        : '#ffffff',
                  }}
                >
                  <span className="text-xs font-mono-tabular font-bold uppercase">
                    {(activeShape.fillType || 'solid') === 'none'
                      ? 'NO FILL'
                      : `${activeShape.color.toUpperCase()} (${Math.round(activeOpacity)}%)`}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <label
                      className="w-6 h-6 rounded bg-black/30 text-white flex items-center justify-center cursor-pointer"
                      title="Custom Color Picker"
                    >
                      <Pipette size={12} />
                      <input
                        type="color"
                        aria-label="Custom shape color"
                        value={activeShape.color}
                        onChange={(e) =>
                          onUpdateShapeLayer(activeShape.id, {
                            fillType: 'solid',
                            color: e.target.value,
                          })
                        }
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>

                {/* 18-Swatch 6x3 Grid matching Images 2 & 3 */}
                <div className="grid grid-cols-6 gap-1.5 bg-[#1d202b] border border-[#2a2d3c] rounded-lg p-2">
                  {SHAPE_PALETTE_SWATCHES.map((hex) => {
                    const selected =
                      (activeShape.fillType || 'solid') === 'solid' &&
                      activeShape.color.toLowerCase() === hex.toLowerCase();
                    return (
                      <button
                        key={hex}
                        type="button"
                        aria-label={`Color swatch ${hex}`}
                        onClick={() =>
                          onUpdateShapeLayer(activeShape.id, {
                            fillType: 'solid',
                            color: hex,
                          })
                        }
                        className={`h-7 rounded-md border transition cursor-pointer ${
                          selected
                            ? 'ring-2 ring-purple-400 scale-105 border-white'
                            : 'border-white/15 hover:scale-105'
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    );
                  })}
                </div>

                {(activeShape.fillType || 'solid') === 'gradient' && (
                  <div className="bg-[#1d202b] border border-[#2a2d3c] rounded-lg p-2.5 space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <label className="flex items-center justify-between bg-[#252836] rounded px-2 py-1 text-[11px]">
                        <span className="text-zinc-300">Color 1</span>
                        <input
                          type="color"
                          value={activeShape.gradient?.color1 || '#ffffff'}
                          onChange={(e) =>
                            onUpdateShapeLayer(activeShape.id, {
                              gradient: {
                                color1: e.target.value,
                                color2: activeShape.gradient?.color2 || '#7c3aed',
                                type: activeShape.gradient?.type || 'linear',
                                angle: activeShape.gradient?.angle ?? 135,
                                scale: activeShape.gradient?.scale ?? 1,
                              },
                            })
                          }
                          className="w-6 h-5 bg-transparent border-0"
                        />
                      </label>
                      <label className="flex items-center justify-between bg-[#252836] rounded px-2 py-1 text-[11px]">
                        <span className="text-zinc-300">Color 2</span>
                        <input
                          type="color"
                          value={activeShape.gradient?.color2 || '#7c3aed'}
                          onChange={(e) =>
                            onUpdateShapeLayer(activeShape.id, {
                              gradient: {
                                color1: activeShape.gradient?.color1 || '#ffffff',
                                color2: e.target.value,
                                type: activeShape.gradient?.type || 'linear',
                                angle: activeShape.gradient?.angle ?? 135,
                                scale: activeShape.gradient?.scale ?? 1,
                              },
                            })
                          }
                          className="w-6 h-5 bg-transparent border-0"
                        />
                      </label>
                    </div>
                    <RulerSliderRow
                      label="Angle"
                      ariaLabel="Shape Gradient Angle"
                      valueText={`${Math.round(activeShape.gradient?.angle ?? 135)}°`}
                      min={0}
                      max={360}
                      value={activeShape.gradient?.angle ?? 135}
                      active
                      onChange={(val) =>
                        onUpdateShapeLayer(activeShape.id, {
                          gradient: {
                            color1: activeShape.gradient?.color1 || '#ffffff',
                            color2: activeShape.gradient?.color2 || '#7c3aed',
                            type: activeShape.gradient?.type || 'linear',
                            angle: val,
                            scale: activeShape.gradient?.scale ?? 1,
                          },
                        })
                      }
                    />
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* TAB: BORDER & SHADOW */}
        {inspectorTab === 'border_shadow' && (
          <div data-testid="shape-border-shadow-panel" className="space-y-2.5 p-1">
            {!activeShape ? (
              <div className="bg-[#1d202b] border border-[#2a2d3c] rounded-xl p-3 text-center space-y-2">
                <p className="text-xs text-zinc-300">
                  Add a shape layer to configure Border &amp; Drop Shadow.
                </p>
                <button
                  type="button"
                  onClick={() => onPickShape('rounded_square', true)}
                  className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#7c3aed] to-[#2e1065] text-white text-xs font-bold cursor-pointer"
                >
                  + Add Shape
                </button>
              </div>
            ) : (
              <>
                <div className="bg-[#1d202b] border border-[#2a2d3c] rounded-lg p-2.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">Stroke Border</span>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateShapeLayer(activeShape.id, {
                          border: {
                            enabled: !(activeShape.border?.enabled ?? false),
                            width: activeShape.border?.width ?? 3,
                            color: activeShape.border?.color || '#ffffff',
                          },
                        })
                      }
                      className={`px-2.5 py-0.5 rounded-md text-[10.5px] font-bold cursor-pointer ${
                        activeShape.border?.enabled
                          ? 'bg-gradient-to-r from-[#7c3aed] to-[#2e1065] text-white'
                          : 'bg-[#282c3a] text-zinc-400'
                      }`}
                    >
                      {activeShape.border?.enabled ? 'ON' : 'OFF'}
                    </button>
                  </div>
                  <RulerSliderRow
                    label="Width"
                    ariaLabel="Border Width"
                    valueText={`${(activeShape.border?.width ?? 3).toFixed(1)}px`}
                    min={0}
                    max={14}
                    step={0.5}
                    value={activeShape.border?.width ?? 3}
                    active={Boolean(activeShape.border?.enabled)}
                    onChange={(val) =>
                      onUpdateShapeLayer(activeShape.id, {
                        border: {
                          enabled: true,
                          width: val,
                          color: activeShape.border?.color || '#ffffff',
                        },
                      })
                    }
                  />
                  <label className="flex items-center justify-between bg-[#252836] rounded px-2.5 py-1.5 text-xs">
                    <span className="text-zinc-300">Border Color</span>
                    <input
                      type="color"
                      value={activeShape.border?.color || '#ffffff'}
                      onChange={(e) =>
                        onUpdateShapeLayer(activeShape.id, {
                          border: {
                            enabled: true,
                            width: activeShape.border?.width ?? 3,
                            color: e.target.value,
                          },
                        })
                      }
                      className="w-7 h-5 bg-transparent border-0"
                    />
                  </label>
                </div>

                <div className="bg-[#1d202b] border border-[#2a2d3c] rounded-lg p-2.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">Drop Shadow</span>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateShapeLayer(activeShape.id, {
                          shadow: {
                            enabled: !(activeShape.shadow?.enabled ?? false),
                            x: activeShape.shadow?.x ?? 0,
                            y: activeShape.shadow?.y ?? 6,
                            blur: activeShape.shadow?.blur ?? 14,
                            color: activeShape.shadow?.color || 'rgba(0,0,0,0.65)',
                          },
                        })
                      }
                      className={`px-2.5 py-0.5 rounded-md text-[10.5px] font-bold cursor-pointer ${
                        activeShape.shadow?.enabled
                          ? 'bg-gradient-to-r from-[#7c3aed] to-[#2e1065] text-white'
                          : 'bg-[#282c3a] text-zinc-400'
                      }`}
                    >
                      {activeShape.shadow?.enabled ? 'ON' : 'OFF'}
                    </button>
                  </div>
                  <RulerSliderRow
                    label="Shadow Blur"
                    ariaLabel="Shadow Blur"
                    valueText={`${Math.round(activeShape.shadow?.blur ?? 14)}px`}
                    min={0}
                    max={36}
                    value={activeShape.shadow?.blur ?? 14}
                    active={Boolean(activeShape.shadow?.enabled)}
                    onChange={(val) =>
                      onUpdateShapeLayer(activeShape.id, {
                        shadow: {
                          enabled: true,
                          x: activeShape.shadow?.x ?? 0,
                          y: activeShape.shadow?.y ?? 6,
                          blur: val,
                          color: activeShape.shadow?.color || 'rgba(0,0,0,0.65)',
                        },
                      })
                    }
                  />
                </div>
              </>
            )}
          </div>
        )}

        {/* TAB: BLENDING & OPACITY (Images 2, 3, 4: Opacity slider + Darken | Lighten | Contrast | Difference) */}
        {inspectorTab === 'blending' && (
          <div data-testid="shape-blending-panel" className="space-y-2.5 p-1">
            {!activeShape ? (
              <div className="bg-[#1d202b] border border-[#2a2d3c] rounded-xl p-3 text-center space-y-2">
                <p className="text-xs text-zinc-300">
                  Add a shape layer to set Blending &amp; Opacity.
                </p>
                <button
                  type="button"
                  onClick={() => onPickShape('square', true)}
                  className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#7c3aed] to-[#2e1065] text-white text-xs font-bold cursor-pointer"
                >
                  + Add Rectangle
                </button>
              </div>
            ) : (
              <>
                <div className="bg-[#1d202b] border border-[#2a2d3c] rounded-lg px-3 py-2 flex items-center gap-2.5">
                  <span className="text-[11px] font-semibold text-zinc-300 shrink-0">Opacity</span>
                  <input
                    type="range"
                    aria-label="Shape blend opacity"
                    min={0}
                    max={100}
                    value={activeOpacity}
                    onChange={(e) =>
                      onUpdateShapeLayer(
                        activeShape.id,
                        { opacity: Number(e.target.value) },
                        `shapeOpacity:${activeShape.id}`
                      )
                    }
                    className="flex-1 studio-slider bg-[#2b2e3d]"
                  />
                  <span className="text-xs font-mono-tabular font-bold text-purple-300 w-10 text-right">
                    {Math.round(activeOpacity)}%
                  </span>
                </div>

                <div className="space-y-1.5">
                  {BLEND_MODE_CATEGORIES.map((grp) => {
                    const isOpen = expandedBlendGroup === grp.category || grp.category === 'Normal';
                    const hasActiveInGroup = grp.modes.some(
                      (m) => m.id === (activeShape.blendMode || 'normal')
                    );
                    return (
                      <div
                        key={grp.category}
                        className="bg-[#1d202b] border border-[#2a2d3c] rounded-lg overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={() => setExpandedBlendGroup(grp.category)}
                          className="w-full px-2.5 py-2 flex items-center justify-between text-xs font-semibold cursor-pointer hover:bg-[#242836]"
                        >
                          <span className="text-zinc-200">{grp.category}</span>
                          {hasActiveInGroup && (
                            <span className="text-[10.5px] font-bold text-purple-300">
                              {grp.modes.find((m) => m.id === (activeShape.blendMode || 'normal'))?.name}
                            </span>
                          )}
                        </button>
                        {isOpen && (
                          <div className="px-2 pb-2 grid grid-cols-3 gap-1.5">
                            {grp.modes.map((m) => {
                              const selected = (activeShape.blendMode || 'normal') === m.id;
                              return (
                                <button
                                  key={m.id}
                                  type="button"
                                  onClick={() =>
                                    onUpdateShapeLayer(activeShape.id, { blendMode: m.id as BlendMode })
                                  }
                                  className={`py-1.5 px-2 rounded-md text-[10.5px] font-semibold border transition cursor-pointer truncate ${
                                    selected
                                      ? 'bg-gradient-to-r from-[#7c3aed] to-[#2e1065] text-white border-purple-400'
                                      : 'bg-[#262a38] text-zinc-300 border-transparent hover:border-zinc-500'
                                  }`}
                                >
                                  {m.name}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}

        {/* TAB: EDIT SHAPE */}
        {inspectorTab === 'edit_shape' && (
          <div data-testid="shape-edit-panel" className="space-y-2.5 p-1">
            <div
              data-testid="basic-shapes-grid-edit"
              className="grid grid-cols-5 gap-1 bg-[#1d202b] border border-[#2a2d3c] rounded-lg p-1.5"
            >
              {BASIC_SHAPES_CATALOG.map((shape) => {
                const isSelected = activeShape?.shapeId === shape.id;
                return (
                  <button
                    key={shape.id}
                    type="button"
                    aria-label={`Select ${shape.name}`}
                    onClick={() => onPickShape(shape.id, false)}
                    className={`h-9 rounded-md flex items-center justify-center transition cursor-pointer ${
                      isSelected
                        ? 'bg-gradient-to-br from-[#7c3aed]/35 to-[#2e1065]/60 ring-1.5 ring-purple-400'
                        : 'hover:bg-[#2a2e3e]'
                    }`}
                  >
                    <BasicShapeSvg
                      shapeId={shape.id}
                      color={isSelected ? '#e9d5ff' : '#c8cad0'}
                      showVertices={Boolean(shape.hasVertices)}
                      className="w-7 h-7"
                    />
                  </button>
                );
              })}
            </div>
            {activeShape && (
              <div className="space-y-1.5">
                <RulerSliderRow
                  label="Scale"
                  ariaLabel="Edit Shape Scale"
                  valueText={`${activeScale.toFixed(2)}x`}
                  min={0.4}
                  max={2.8}
                  step={0.05}
                  value={activeScale}
                  active
                  onChange={(val) =>
                    handleCoordOrPropUpdate({ scale: val }, `shapeScale:${activeShape.id}`)
                  }
                />
                <RulerSliderRow
                  label="Rotate"
                  ariaLabel="Edit Shape Rotation"
                  valueText={`${Math.round(activeRotation)}°`}
                  min={-180}
                  max={180}
                  step={1}
                  value={activeRotation}
                  onChange={(val) =>
                    handleCoordOrPropUpdate({ rotation: val }, `shapeRot:${activeShape.id}`)
                  }
                />
              </div>
            )}
          </div>
        )}

        {/* TAB: LAYER EFFECTS STACK (Images 1, 3, 4: Copy Background, Gradient Overlay, Exposure/Gamma, Blur, Sharpen, Channel Remap) */}
        {inspectorTab === 'effects' && (
          <div data-testid="shape-effects-stack-panel" className="p-1">
            {!activeShape ? (
              <div className="bg-[#1d202b] border border-[#2a2d3c] rounded-xl p-3 text-center space-y-2">
                <p className="text-xs text-zinc-300">
                  Add a shape/adjustment layer (e.g. Rectangle 1) to build a Coloring Effects stack.
                </p>
                <button
                  type="button"
                  onClick={() => onPickShape('square', true)}
                  className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#7c3aed] to-[#2e1065] text-white text-xs font-bold cursor-pointer"
                >
                  + Add Rectangle Layer
                </button>
              </div>
            ) : (
              <LayerEffectsPanel
                compact
                stack={activeShape.effectsStack || []}
                onChange={(nextStack) =>
                  onUpdateShapeLayer(activeShape.id, { effectsStack: nextStack })
                }
              />
            )}
          </div>
        )}

        {/* TAB: MOVE & TRANSFORM (Default Reference Studio Layout + 12 Basic Graphs) */}
        {inspectorTab === 'transform' && (
          <>
        {/* SECTION A: CUBIC BEZIER EASING + PRESET CURVES + GRID VIEWPORT (Upper Middle of Image) */}
        {showEasingGraph && (
          <div
            data-testid="basic-easing-grid-panel"
            className="grid grid-cols-12 gap-1.5 bg-[#1d202b] border border-[#2a2d3c] rounded-lg p-1.5"
          >
            {/* Left Easing Mini Controls */}
            <div className="col-span-2 flex flex-col items-center justify-between py-1 bg-[#222532] rounded-md">
              <button
                type="button"
                onClick={() => setShowEasingGraph(false)}
                aria-label="Collapse easing graph"
                className="w-7 h-7 rounded hover:bg-[#2d3142] text-zinc-300 flex items-center justify-center cursor-pointer"
              >
                <ArrowLeft size={14} />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (activeShape) {
                    onUpdateShapeLayer(activeShape.id, {
                      bezier: [
                        Number((1 - activeBezier[2]).toFixed(2)),
                        Number((1 - activeBezier[3]).toFixed(2)),
                        Number((1 - activeBezier[0]).toFixed(2)),
                        Number((1 - activeBezier[1]).toFixed(2)),
                      ],
                    });
                  }
                }}
                aria-label="Invert cubic bezier curve"
                className="w-7 h-7 rounded hover:bg-[#2d3142] text-zinc-200 flex items-center justify-center cursor-pointer text-xs font-bold"
                title="Invert curve"
              >
                ⇄
              </button>
              <button
                type="button"
                onClick={() => {
                  if (activeShape) {
                    onUpdateShapeLayer(activeShape.id, {
                      bezier: [0.22, 0.34, 0.86, 0.94],
                      easingPreset: 'cubic_bezier',
                    });
                  }
                }}
                aria-label="Reset easing curve"
                className="w-7 h-7 rounded hover:bg-[#2d3142] text-zinc-400 flex items-center justify-center cursor-pointer"
                title="Reset curve"
              >
                <MoreHorizontal size={14} />
              </button>
            </div>

            {/* Interactive Cubic Bezier Graph + Stepper */}
            <div className="col-span-4 flex flex-col justify-between bg-[#181a24] rounded-md p-1.5 border border-[#2d3142]">
              <svg
                ref={bezierSvgRef}
                viewBox="0 0 100 100"
                className="w-full h-[64px] bg-[#232736] rounded cursor-crosshair touch-none"
                onPointerMove={handleBezierPointerMove}
                onPointerUp={() => setDraggingHandle(null)}
                onPointerLeave={() => setDraggingHandle(null)}
              >
                {/* Grid lines */}
                {[20, 40, 60, 80].map((v) => (
                  <g key={v} stroke="#34394e" strokeWidth={0.6}>
                    <line x1={v} y1={0} x2={v} y2={100} />
                    <line x1={0} y1={v} x2={100} y2={v} />
                  </g>
                ))}
                <line x1={50} y1={0} x2={50} y2={100} stroke="#7c3aed" strokeDasharray="2 2" strokeWidth={0.8} />
                <line x1={0} y1={100} x2={100} y2={0} stroke="#475569" strokeWidth={0.7} opacity={0.45} />

                {/* Control handle stems */}
                <line
                  x1={0}
                  y1={100}
                  x2={activeBezier[0] * 100}
                  y2={(1 - activeBezier[1]) * 100}
                  stroke="#d4d4d8"
                  strokeWidth={1.3}
                />
                <line
                  x1={100}
                  y1={0}
                  x2={activeBezier[2] * 100}
                  y2={(1 - activeBezier[3]) * 100}
                  stroke="#d4d4d8"
                  strokeWidth={1.3}
                />

                {/* Bezier Curve */}
                <path
                  d={`M 0 100 C ${activeBezier[0] * 100} ${(1 - activeBezier[1]) * 100}, ${activeBezier[2] * 100} ${(1 - activeBezier[3]) * 100}, 100 0`}
                  fill="none"
                  stroke="#a855f7"
                  strokeWidth={3}
                  strokeLinecap="round"
                />

                {/* Draggable P1 and P2 Handles */}
                <circle
                  cx={activeBezier[0] * 100}
                  cy={(1 - activeBezier[1]) * 100}
                  r={7}
                  fill="#ffffff"
                  stroke="#7c3aed"
                  strokeWidth={2}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    setDraggingHandle('p1');
                  }}
                />
                <circle
                  cx={activeBezier[2] * 100}
                  cy={(1 - activeBezier[3]) * 100}
                  r={7}
                  fill="#ffffff"
                  stroke="#7c3aed"
                  strokeWidth={2}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    setDraggingHandle('p2');
                  }}
                />
              </svg>

              <div className="flex items-center justify-between gap-1 mt-1">
                <button
                  type="button"
                  onClick={() => cyclePreset(-1)}
                  aria-label="Previous easing curve"
                  className="w-5 h-5 rounded bg-[#272b3a] text-zinc-300 flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft size={12} />
                </button>
                <button
                  type="button"
                  data-testid="toggle-basic-graphs-btn"
                  onClick={() => setShowBasicGraphsGrid((v) => !v)}
                  className={`px-1.5 py-0.5 rounded text-[8.5px] font-bold tracking-wide text-center leading-tight uppercase cursor-pointer ${
                    showBasicGraphsGrid
                      ? 'bg-purple-600 text-white'
                      : 'text-purple-300 hover:bg-[#272b3a]'
                  }`}
                >
                  {showBasicGraphsGrid ? '12 Graphs ✓' : 'Basic Graphs'}
                </button>
                <button
                  type="button"
                  onClick={() => cyclePreset(1)}
                  aria-label="Next easing curve"
                  className="w-5 h-5 rounded bg-[#272b3a] text-zinc-300 flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight size={12} />
                </button>
              </div>
            </div>

            {/* 4 Curve Presets Column */}
            <div className="col-span-2 flex flex-col justify-between gap-1">
              {BEZIER_PRESETS.map((preset) => {
                const isSelected = (activeShape?.easingPreset || 'cubic_bezier') === preset.id;
                const [x1, y1, x2, y2] = preset.points;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-label={preset.label}
                    onClick={() => {
                      if (activeShape) {
                        onUpdateShapeLayer(activeShape.id, {
                          easingPreset: preset.id,
                          bezier: [...preset.points],
                        });
                      }
                    }}
                    className={`flex-1 rounded flex items-center justify-center p-1 border cursor-pointer ${
                      isSelected
                        ? 'bg-[#121319] border-purple-500 text-purple-400'
                        : 'bg-[#262a37] border-transparent text-zinc-300 hover:border-zinc-500'
                    }`}
                  >
                    <svg viewBox="0 0 28 24" className="w-5 h-4">
                      <path
                        d={`M 3 21 C ${3 + x1 * 22} ${21 - y1 * 18}, ${3 + x2 * 22} ${21 - y2 * 18}, 25 3`}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2.2}
                        strokeLinecap="round"
                      />
                    </svg>
                  </button>
                );
              })}
            </div>

            {/* Mini Precision Grid Preview ("16") + Zoom Rail (Upper Right of Image) */}
            <div className="col-span-4 flex gap-1">
              <div
                className="flex-1 rounded bg-[#0c0d11] border border-[#2a2e3d] relative flex items-center justify-center overflow-hidden"
                style={{
                  backgroundImage: snapGrid
                    ? 'linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)'
                    : undefined,
                  backgroundSize: '8px 8px',
                }}
              >
                <div
                  className="w-[78%] h-7 border border-zinc-300/75 flex items-center justify-center text-[11px] font-mono-tabular font-bold text-white bg-black/40"
                  style={{ transform: `scale(${Math.max(0.75, Math.min(1.25, gridZoom / 100))})` }}
                >
                  {Math.round((activeScale || 1) * 16)}
                </div>
              </div>

              <div className="w-7 flex flex-col items-center justify-between bg-[#222532] rounded py-1">
                <button
                  type="button"
                  onClick={() => setSnapGrid((v) => !v)}
                  aria-label="Toggle snap grid"
                  className={`p-0.5 rounded cursor-pointer ${snapGrid ? 'text-purple-400' : 'text-zinc-400'}`}
                >
                  <Grid size={12} />
                </button>
                <Layers size={11} className="text-purple-400" />
                <Video size={11} className="text-zinc-500" />
                <button
                  type="button"
                  onClick={() => setGridZoom((z) => Math.min(200, z + 25))}
                  aria-label="Zoom in grid"
                  className="text-zinc-200 hover:text-white cursor-pointer"
                >
                  <Plus size={11} />
                </button>
                <span className="text-[8px] font-mono-tabular text-zinc-300">{gridZoom}%</span>
                <button
                  type="button"
                  onClick={() => setGridZoom((z) => Math.max(50, z - 25))}
                  aria-label="Zoom out grid"
                  className="text-zinc-200 hover:text-white cursor-pointer"
                >
                  <Minus size={11} />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 12 BASIC GRAPHS PRESET GRID (Image 5) */}
        {showEasingGraph && showBasicGraphsGrid && (
          <div
            data-testid="basic-graphs-12-grid"
            className="bg-[#181a24] border border-purple-500/45 rounded-lg p-2 space-y-1.5"
          >
            <div className="flex items-center justify-between px-0.5">
              <span className="text-[10px] font-extrabold tracking-wider uppercase text-purple-300">
                Basic Graphs (12 Curves)
              </span>
              <button
                type="button"
                onClick={() => setShowBasicGraphsGrid(false)}
                className="text-[10px] text-zinc-400 hover:text-white cursor-pointer"
              >
                Hide
              </button>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {BASIC_GRAPHS_PRESETS.map((g) => {
                const isSelected = activeShape?.easingPreset === g.id;
                const [x1, y1, x2, y2] = g.points;
                return (
                  <button
                    key={g.id}
                    type="button"
                    aria-label={g.label}
                    onClick={() => {
                      if (activeShape) {
                        onUpdateShapeLayer(activeShape.id, {
                          easingPreset: g.id,
                          bezier: [...g.points],
                        });
                      }
                    }}
                    className={`rounded-md p-1.5 flex flex-col items-center gap-1 border cursor-pointer transition ${
                      isSelected
                        ? 'bg-[#111218] border-purple-500 text-purple-300'
                        : 'bg-[#222533] border-[#2e3244] text-zinc-200 hover:border-purple-400/60'
                    }`}
                  >
                    <svg viewBox="0 0 36 28" className="w-full h-6">
                      <line x1="4" y1="24" x2="32" y2="24" stroke="#52525b" strokeWidth="1" />
                      <line x1="4" y1="4" x2="32" y2="4" stroke="#52525b" strokeWidth="1" />
                      <path
                        d={`M 4 24 C ${4 + x1 * 28} ${24 - y1 * 20}, ${4 + x2 * 28} ${24 - y2 * 20}, 32 4`}
                        fill="none"
                        stroke="#a855f7"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      />
                      <circle cx={4 + x1 * 28} cy={24 - y1 * 20} r="2.2" fill="#ffffff" />
                      <circle cx={4 + x2 * 28} cy={24 - y2 * 20} r="2.2" fill="#ffffff" />
                    </svg>
                    <span className="text-[8.5px] font-semibold truncate w-full text-center">
                      {g.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* SECTION B: 5x3 SHAPES GRID (15 SHAPES) + RIGHT 4 TRANSFORM MODE BUTTONS */}
        <div
          data-testid="basic-shapes-section"
          className="grid grid-cols-[1fr_44px] gap-2 items-stretch"
        >
          {/* 5 Columns x 3 Rows Shapes Grid matching exact image order */}
          <div
            data-testid="basic-shapes-grid"
            className="grid grid-cols-5 gap-1 bg-[#1d202b] border border-[#2a2d3c] rounded-lg p-1.5"
          >
            {BASIC_SHAPES_CATALOG.map((shape) => {
              const isSelected = activeShape?.shapeId === shape.id;
              return (
                <button
                  key={shape.id}
                  type="button"
                  aria-label={shape.name}
                  data-testid={`basic-shape-${shape.id}`}
                  onClick={() => onPickShape(shape.id, false)}
                  className={`h-9 rounded-md flex items-center justify-center transition cursor-pointer ${
                    isSelected
                      ? 'bg-gradient-to-br from-[#7c3aed]/35 to-[#2e1065]/60 ring-1.5 ring-purple-400 shadow-sm'
                      : 'bg-transparent hover:bg-[#2a2e3e]'
                  }`}
                >
                  <BasicShapeSvg
                    shapeId={shape.id}
                    color={isSelected ? '#e9d5ff' : '#c8cad0'}
                    showVertices={Boolean(shape.hasVertices)}
                    className="w-7 h-7"
                  />
                </button>
              );
            })}
          </div>

          {/* Right Vertical Rail: Move, Rotate, Scale, Skew (Exact 4 icons from image) */}
          <div className="flex flex-col justify-between gap-1.5">
            <button
              type="button"
              aria-label="Move transform mode"
              onClick={() => setTransformMode('move')}
              className={`flex-1 rounded-md flex items-center justify-center transition cursor-pointer border ${
                transformMode === 'move'
                  ? 'bg-[#111218] border-purple-500 text-purple-400 shadow-sm'
                  : 'bg-[#222532] border-transparent text-zinc-200 hover:bg-[#2a2e3e]'
              }`}
            >
              <Move size={18} />
            </button>

            <button
              type="button"
              aria-label="Rotate transform mode"
              onClick={() => setTransformMode('rotate')}
              className={`flex-1 rounded-md flex items-center justify-center transition cursor-pointer border ${
                transformMode === 'rotate'
                  ? 'bg-[#111218] border-purple-500 text-purple-400 shadow-sm'
                  : 'bg-[#222532] border-transparent text-zinc-200 hover:bg-[#2a2e3e]'
              }`}
            >
              <RotateCw size={17} />
            </button>

            <button
              type="button"
              aria-label="Scale transform mode"
              onClick={() => setTransformMode('scale')}
              className={`flex-1 rounded-md flex items-center justify-center transition cursor-pointer border ${
                transformMode === 'scale'
                  ? 'bg-[#111218] border-purple-500 text-purple-400 shadow-sm'
                  : 'bg-[#222532] border-transparent text-zinc-200 hover:bg-[#2a2e3e]'
              }`}
            >
              <Scaling size={17} />
            </button>

            <button
              type="button"
              aria-label="Skew transform mode"
              onClick={() => setTransformMode('skew')}
              className={`flex-1 rounded-md flex items-center justify-center transition cursor-pointer border ${
                transformMode === 'skew'
                  ? 'bg-[#111218] border-purple-500 text-purple-400 shadow-sm'
                  : 'bg-[#222532] border-transparent text-zinc-200 hover:bg-[#2a2e3e]'
              }`}
            >
              {/* Parallelogram skew icon matching reference image */}
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                aria-hidden="true"
              >
                <polygon points="7,6 20,6 17,18 4,18" />
                <line x1="11" y1="6" x2="8" y2="18" strokeOpacity="0.45" />
              </svg>
            </button>
          </div>
        </div>

        {/* Shape Color & Target Row */}
        {isEditingShape && activeShape && (
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-zinc-400 font-medium">Fill</span>
              {shapeColors.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={`Set shape color ${c}`}
                  onClick={() => onUpdateShapeLayer(activeShape.id, { color: c })}
                  className={`w-4 h-4 rounded-full border cursor-pointer ${
                    activeShape.color === c ? 'border-purple-400 scale-110' : 'border-zinc-600'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => onSelectShapeLayer(null)}
              className="text-[10px] text-purple-300 hover:text-white cursor-pointer"
            >
              Edit Clip Transform
            </button>
          </div>
        )}

        {/* SECTION C: BOTTOM SCRUBBABLE RULER SLIDERS + LEFT KEYFRAME/EASING RAIL */}
        <div
          data-testid="basic-ruler-sliders"
          className="grid grid-cols-[42px_1fr] gap-2 items-stretch pt-0.5"
        >
          {/* Left Vertical Action Rail: Keyframe Diamond, Easing Curve, Reset/More */}
          <div className="flex flex-col items-center justify-between py-1 bg-[#1d202b] border border-[#2a2d3c] rounded-lg">
            <button
              type="button"
              onClick={onToggleKeyframe}
              aria-label="Add or toggle keyframe"
              className="w-8 h-8 rounded-md hover:bg-[#2a2e3d] text-white flex items-center justify-center cursor-pointer"
              title="Toggle Keyframe"
            >
              <Diamond size={16} className="text-purple-400 fill-purple-400/25" />
            </button>

            <button
              type="button"
              onClick={() => setShowEasingGraph((v) => !v)}
              aria-label="Toggle cubic bezier easing editor"
              aria-pressed={showEasingGraph}
              className={`w-8 h-8 rounded-md flex items-center justify-center cursor-pointer border ${
                showEasingGraph
                  ? 'bg-[#121319] border-purple-500 text-purple-400'
                  : 'border-dashed border-zinc-500 text-zinc-300 hover:text-white'
              }`}
              title="Easing Curve"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 20 C 12 20, 12 4, 20 4" strokeLinecap="round" />
              </svg>
            </button>

            <button
              type="button"
              onClick={() => {
                if (activeShape) {
                  onUpdateShapeLayer(activeShape.id, {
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
                  });
                } else {
                  onUpdateClipBasic({ x: 0, y: 0, scale: 1, rotation: 0, opacity: 100 });
                }
              }}
              aria-label="Reset basic parameters"
              className="w-8 h-8 rounded-md hover:bg-[#2a2e3d] text-zinc-300 flex items-center justify-center cursor-pointer"
              title="Reset parameters"
            >
              <MoreHorizontal size={16} />
            </button>
          </div>

          {/* Right Ruler Track Parameter Stack (Changes per active Transform Mode, matching Angle / Frequency / Magnitude) */}
          <div className="space-y-1.5">
            {transformMode === 'move' && (
              <>
                <RulerSliderRow
                  label="Angle"
                  ariaLabel="Motion Angle"
                  valueText={`${activeAngle.toFixed(1)}°`}
                  min={0}
                  max={360}
                  step={0.5}
                  value={activeAngle}
                  active={activeParamKey === 'angle'}
                  onSelectLabel={() => setActiveParamKey('angle')}
                  onChange={(val) =>
                    handleCoordOrPropUpdate({ angle: val }, `shapeAngle:${activeShape?.id || 'clip'}`)
                  }
                />
                <RulerSliderRow
                  label="Frequency"
                  ariaLabel="Motion Frequency"
                  valueText={`${activeFrequency.toFixed(2)}Hz`}
                  min={0}
                  max={10}
                  step={0.1}
                  value={activeFrequency}
                  active={activeParamKey === 'frequency'}
                  onSelectLabel={() => setActiveParamKey('frequency')}
                  onChange={(val) =>
                    handleCoordOrPropUpdate(
                      { frequency: val },
                      `shapeFreq:${activeShape?.id || 'clip'}`
                    )
                  }
                />
                <RulerSliderRow
                  label="Magnitude"
                  ariaLabel="Motion Magnitude"
                  valueText={`${Math.round(activeMagnitude)}`}
                  min={0}
                  max={100}
                  step={1}
                  value={activeMagnitude}
                  active={activeParamKey === 'magnitude'}
                  onSelectLabel={() => setActiveParamKey('magnitude')}
                  onChange={(val) =>
                    handleCoordOrPropUpdate(
                      { magnitude: val },
                      `shapeMag:${activeShape?.id || 'clip'}`
                    )
                  }
                />
                <RulerSliderRow
                  label={activeCoordAxis === 'x' ? 'Pos X' : activeCoordAxis === 'y' ? 'Pos Y' : 'Pos Z'}
                  ariaLabel={`Position ${activeCoordAxis.toUpperCase()}`}
                  valueText={
                    activeCoordAxis === 'z'
                      ? `${activeZ.toFixed(1)}`
                      : `${Math.round(activeCoordAxis === 'x' ? activeX : activeY)}px`
                  }
                  min={-150}
                  max={150}
                  step={1}
                  value={activeCoordAxis === 'x' ? activeX : activeCoordAxis === 'y' ? activeY : activeZ}
                  active={activeParamKey === 'coord'}
                  onSelectLabel={() => setActiveParamKey('coord')}
                  onChange={(val) =>
                    handleCoordOrPropUpdate(
                      activeCoordAxis === 'x'
                        ? { x: val }
                        : activeCoordAxis === 'y'
                        ? { y: val }
                        : { z: val },
                      `shapePos${activeCoordAxis}:${activeShape?.id || 'clip'}`
                    )
                  }
                />
              </>
            )}

            {transformMode === 'rotate' && (
              <>
                <RulerSliderRow
                  label="Rotate"
                  ariaLabel="Basic Rotate"
                  valueText={`${Math.round(activeRotation)}°`}
                  min={-180}
                  max={180}
                  step={1}
                  value={activeRotation}
                  active
                  onChange={(val) =>
                    handleCoordOrPropUpdate(
                      { rotation: val },
                      `shapeRot:${activeShape?.id || 'clip'}`
                    )
                  }
                />
                <RulerSliderRow
                  label="Angle"
                  ariaLabel="Motion Angle"
                  valueText={`${activeAngle.toFixed(1)}°`}
                  min={0}
                  max={360}
                  step={0.5}
                  value={activeAngle}
                  onChange={(val) =>
                    handleCoordOrPropUpdate({ angle: val }, `shapeAngle:${activeShape?.id || 'clip'}`)
                  }
                />
                <RulerSliderRow
                  label="Frequency"
                  ariaLabel="Motion Frequency"
                  valueText={`${activeFrequency.toFixed(2)}Hz`}
                  min={0}
                  max={10}
                  step={0.1}
                  value={activeFrequency}
                  onChange={(val) =>
                    handleCoordOrPropUpdate(
                      { frequency: val },
                      `shapeFreq:${activeShape?.id || 'clip'}`
                    )
                  }
                />
              </>
            )}

            {transformMode === 'scale' && (
              <>
                <RulerSliderRow
                  label="Scale"
                  ariaLabel="Basic Scale"
                  valueText={`${activeScale.toFixed(2)}x`}
                  min={0.4}
                  max={2.5}
                  step={0.05}
                  value={activeScale}
                  active
                  onChange={(val) =>
                    handleCoordOrPropUpdate({ scale: val }, `shapeScale:${activeShape?.id || 'clip'}`)
                  }
                />
                <RulerSliderRow
                  label="Opacity"
                  ariaLabel="Basic Opacity"
                  valueText={`${Math.round(activeOpacity)}%`}
                  min={0}
                  max={100}
                  step={1}
                  value={activeOpacity}
                  onChange={(val) =>
                    handleCoordOrPropUpdate(
                      { opacity: val },
                      `shapeOpacity:${activeShape?.id || 'clip'}`
                    )
                  }
                />
                <RulerSliderRow
                  label="Z Depth"
                  ariaLabel="Z Depth"
                  valueText={`${activeZ.toFixed(1)}`}
                  min={-150}
                  max={150}
                  step={1}
                  value={activeZ}
                  onChange={(val) =>
                    handleCoordOrPropUpdate({ z: val }, `shapeZ:${activeShape?.id || 'clip'}`)
                  }
                />
              </>
            )}

            {transformMode === 'skew' && (
              <>
                <RulerSliderRow
                  label="Skew X"
                  ariaLabel="Skew X"
                  valueText={`${Math.round(activeSkewX)}°`}
                  min={-45}
                  max={45}
                  step={1}
                  value={activeSkewX}
                  active
                  onChange={(val) =>
                    handleCoordOrPropUpdate({ skewX: val }, `shapeSkewX:${activeShape?.id || 'clip'}`)
                  }
                />
                <RulerSliderRow
                  label="Skew Y"
                  ariaLabel="Skew Y"
                  valueText={`${Math.round(activeSkewY)}°`}
                  min={-45}
                  max={45}
                  step={1}
                  value={activeSkewY}
                  onChange={(val) =>
                    handleCoordOrPropUpdate({ skewY: val }, `shapeSkewY:${activeShape?.id || 'clip'}`)
                  }
                />
                <RulerSliderRow
                  label="Magnitude"
                  ariaLabel="Motion Magnitude"
                  valueText={`${Math.round(activeMagnitude)}`}
                  min={0}
                  max={100}
                  step={1}
                  value={activeMagnitude}
                  onChange={(val) =>
                    handleCoordOrPropUpdate(
                      { magnitude: val },
                      `shapeMag:${activeShape?.id || 'clip'}`
                    )
                  }
                />
              </>
            )}
          </div>
        </div>
          </>
        )}
      </div>
    </div>
  );
};
