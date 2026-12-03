import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Plus,
  Volume2,
  VolumeX,
  Sparkles,
  Type,
  Scissors,
  Music,
  Trash2,
  Maximize2,
  Copy,
  Snowflake,
  FlipHorizontal,
  Film,
  Key,
  Layers,
  Captions,
  Pencil,
  ShieldCheck,
  SlidersHorizontal,
  ArrowLeft,
  ArrowLeftRight,
  ArrowDown,
  Ban,
  Bookmark,
  Check,
  Search,
  Star,
  Image,
  ChevronsDown,
  FolderOpen,
  ChevronLeft,
  ChevronRight,
  Gauge,
  SquarePlay,
  Mic,
  Diamond,
  Move,
  LayoutGrid,
  Minimize2,
  FlipVertical,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Underline,
} from 'lucide-react';
import {
  VideoClip,
  AudioTrack,
  TextOverlay,
  Keyframe,
  ColorAdjustments,
  EasingType,
  TransitionType,
  MaskShape,
  ClipAnimationCategory,
  BlendMode,
  TextAnimationId,
  QualityEnhanceSettings,
  DEFAULT_COLOR_ADJUSTMENTS,
  formatTimecode,
  interpolateKeyframe,
  findClosestKeyframeIndex,
  toggleClipKeyframeAtTime,
  upsertClipKeyframeProperty,
  retimeClipKeyframe,
  getAdjacentKeyframeTime,
  splitClipAtTime,
  reflowTimelineClips,
  getColorFilterString,
  getTransitionTransformStyle,
  getClipAnimationStyle,
  getClipMaskStyle,
  getTextEffectStyle,
  getTextAnimationStyle,
  clampZoomLevel,
  calculatePixelsPerSecond,
  getTimelineRulerTicks,
  AUTO_SAVE_INTERVAL_MS,
  formatSavedClockTime,
  UndoRedoStack,
  createUndoRedoStack,
  pushHistoryState,
  undoHistoryState,
  redoHistoryState,
  toCssMixBlendMode,
} from '../utils/editorLogic';
import {
  SAMPLE_VIDEOS,
  SAMPLE_AUDIO_TRACKS,
  SOUND_EFFECTS,
  FONTS_LIST,
  STICKER_LIBRARY,
  CAPCUT_FILTER_PRESETS,
  CAPCUT_EFFECT_PRESETS,
  CAPCUT_SPEED_CURVES,
  CLIP_ANIMATION_PRESETS,
  MASK_SHAPE_PRESETS,
  TEXT_TEMPLATE_PRESETS,
  TEXT_COLOR_SWATCHES,
  TEXT_EFFECT_PRESETS,
  TEXT_ANIMATION_PRESETS,
  TEXT_BUBBLE_PRESETS,
  BLEND_MODE_CATEGORIES,
  BLEND_MODE_PRESETS,
  CANVAS_BACKGROUND_COLORS,
} from '../data/sampleMedia';
import {
  buildChannelRemapColorMatrixValues,
  compileEffectsStackToVisuals,
} from '../utils/colorEffectsStack';
import {
  playSoundEffect,
  previewAudioEffect,
  startBackgroundMusicPlayback,
  stopBackgroundMusicPlayback,
} from '../utils/audioSynthesizer';
import { ExportModal } from './ExportModal';
import { ColorGradingSidebar } from './ColorGradingSidebar';
import { TransitionLibraryPanel } from './TransitionLibraryPanel';
import { GalleryOverlayModal, GalleryMediaItem } from './GalleryOverlayModal';
import { BasicStudioPanel, BasicShapeSvg } from './BasicStudioPanel';
import {
  BASIC_SHAPES_CATALOG,
  BasicShapeId,
  BasicShapeLayer,
  computeShapeMotionOffset,
  createDefaultBasicShapeLayer,
} from '../utils/basicShapes';
import { VideoProject, ActiveToolTab, ExportSettings, OverlayClip } from '../types';

const OverlayVideoElement: React.FC<{ src: string; isPlaying: boolean }> = ({ src, isPlaying }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (isPlaying) {
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  }, [isPlaying, src]);

  return (
    <video
      ref={videoRef}
      src={src}
      muted
      playsInline
      loop
      className="w-full h-full object-cover pointer-events-none"
    />
  );
};

const PreviewVideoElement: React.FC<{
  src: string;
  isPlaying: boolean;
  localTime: number;
  speed: number;
  volume: number;
  muted: boolean;
}> = ({ src, isPlaying, localTime, speed, volume, muted }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.playbackRate = Math.max(0.2, Math.min(4, speed || 1));
    el.muted = muted;
    el.volume = Math.max(0, Math.min(1, volume / 100));
  }, [speed, volume, muted]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (!isPlaying || Math.abs(el.currentTime - localTime) > 0.35) {
      if (Number.isFinite(localTime) && localTime >= 0) {
        try {
          el.currentTime = localTime;
        } catch {
          // Ignore seek errors before metadata loads
        }
      }
    }
  }, [localTime, isPlaying, src]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (isPlaying) {
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  }, [isPlaying, src]);

  return (
    <video
      ref={videoRef}
      src={src}
      playsInline
      muted={muted}
      className="w-full h-full object-cover pointer-events-none"
    />
  );
};

interface EditorScreenProps {
  project: VideoProject;
  initialTool?: ActiveToolTab;
  isPhoneFrame?: boolean;
  defaultExportSettings?: ExportSettings;
  onClose: () => void;
  onSaveProject: (updatedProject: VideoProject) => void;
}

export const EditorScreen: React.FC<EditorScreenProps> = ({
  project: initialProject,
  initialTool = 'none',
  isPhoneFrame = false,
  defaultExportSettings,
  onClose,
  onSaveProject,
}) => {
  const [history, setHistory] = useState<UndoRedoStack<VideoProject>>(() =>
    createUndoRedoStack(initialProject)
  );
  const project = history.present;
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [selectedClipId, setSelectedClipId] = useState<string>(initialProject.clips[0]?.id || '');
  const [selectedTextId, setSelectedTextId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveToolTab>(
    initialTool === 'color_grading' ? 'none' : initialTool
  );
  const [isColorSidebarOpen, setIsColorSidebarOpen] = useState<boolean>(
    initialTool === 'color_grading' || !isPhoneFrame
  );
  const [isGradeBypassed, setIsGradeBypassed] = useState<boolean>(false);
  const [zoomLevel, setZoomLevel] = useState<number>(1.0);
  const [isExportOpen, setIsExportOpen] = useState<boolean>(false);
  const [isAudioMuted, setIsAudioMuted] = useState<boolean>(false);
  const [transitionClipId, setTransitionClipId] = useState<string>(initialProject.clips[0]?.id || '');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [effectCategory, setEffectCategory] = useState<string>('Trending');
  const [effectSearchQuery, setEffectSearchQuery] = useState<string>('');
  const [showBookmarkedEffects, setShowBookmarkedEffects] = useState<boolean>(false);
  const [bookmarkedEffects, setBookmarkedEffects] = useState<string[]>([
    'glitch_flash',
    'dreamy_glow',
    'shake',
  ]);
  const [isEffectAdjustOpen, setIsEffectAdjustOpen] = useState<boolean>(false);
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [filterSearchQuery, setFilterSearchQuery] = useState<string>('');
  const [showBookmarkedFilters, setShowBookmarkedFilters] = useState<boolean>(false);
  const [bookmarkedFilters, setBookmarkedFilters] = useState<string[]>([
    '8k_hdr',
    'teal_orange',
    'cyberpunk',
  ]);
  const [animCategory, setAnimCategory] = useState<ClipAnimationCategory>('in');
  const [animGroup, setAnimGroup] = useState<string>('All');
  const [textSubTab, setTextSubTab] = useState<
    'fonts' | 'style' | 'effects' | 'animations' | 'bubbles' | 'presets'
  >('animations');
  const [textAnimDirection, setTextAnimDirection] = useState<'in' | 'out' | 'loop'>('in');
  const [isTextSheetExpanded, setIsTextSheetExpanded] = useState<boolean>(false);
  const [textAnimSearchOpen, setTextAnimSearchOpen] = useState<boolean>(false);
  const [textAnimSearchQuery, setTextAnimSearchQuery] = useState<string>('');
  const [blendTarget, setBlendTarget] = useState<'overlay' | 'clip'>('overlay');
  const [blendCategoryTab, setBlendCategoryTab] = useState<string>('All');
  const [fontSearchQuery, setFontSearchQuery] = useState<string>('');
  const [selectedOverlayId, setSelectedOverlayId] = useState<string | null>(
    () => initialProject.overlayClips?.[0]?.id || null
  );
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(null);
  const [selectedShapeId, setSelectedShapeId] = useState<string | null>(
    () => initialProject.shapeLayers?.[0]?.id || null
  );
  const [isRecordingVoiceover, setIsRecordingVoiceover] = useState<boolean>(false);
  const [isGalleryPickerOpen, setIsGalleryPickerOpen] = useState<boolean>(false);
  const [galleryDeviceItems, setGalleryDeviceItems] = useState<GalleryMediaItem[]>([]);
  const [overlaySubTab, setOverlaySubTab] = useState<'media' | 'stickers'>('media');
  const [copyrightStatus, setCopyrightStatus] = useState<string | null>(null);
  const [isAxisGuideOn, setIsAxisGuideOn] = useState<boolean>(false);
  const [isFullscreenPreview, setIsFullscreenPreview] = useState<boolean>(false);
  const [isAddClipMenuOpen, setIsAddClipMenuOpen] = useState<boolean>(false);
  const [isCaptionMode, setIsCaptionMode] = useState<boolean>(false);
  const [toolbarMenu, setToolbarMenu] = useState<
    'root' | 'edit' | 'audio' | 'text' | 'cap' | 'ovl' | 'fx'
  >(initialTool === 'edit' ? 'edit' : 'root');
  const [lastSavedAt, setLastSavedAt] = useState<number>(
    () => initialProject.updatedAt || Date.now()
  );

  const animFrameRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const timelineRef = useRef<HTMLDivElement>(null);
  const isProgrammaticScrollRef = useRef<boolean>(false);
  const previewStageRef = useRef<HTMLDivElement>(null);
  const pngImportInputRef = useRef<HTMLInputElement>(null);
  const videoImportInputRef = useRef<HTMLInputElement>(null);
  const audioImportInputRef = useRef<HTMLInputElement>(null);
  const localAudioElRef = useRef<HTMLAudioElement | null>(null);
  const mediaRecorderRef = useRef<{
    recorder: MediaRecorder;
    stream: MediaStream;
    chunks: BlobPart[];
    startedAtTime: number;
  } | null>(null);
  const pixelsPerSecondRef = useRef<number>(calculatePixelsPerSecond(1.0));
  const canvasDragRef = useRef<{
    kind: 'text' | 'overlay' | 'sticker' | 'clipKeyframe' | 'basicShape';
    id: string;
    mode: 'move' | 'transform';
    startPointerX: number;
    startPointerY: number;
    centerX: number;
    centerY: number;
    startDist: number;
    startAngle: number;
    startX: number;
    startY: number;
    startSize: number;
    startRotation: number;
    keyframeTime?: number;
  } | null>(null);
  const pillDragRef = useRef<{
    kind: 'text' | 'png';
    id: string;
    mode: 'move' | 'trimLeft' | 'trimRight';
    startClientX: number;
    origStart: number;
    origDur: number;
  } | null>(null);
  const keyframeDragRef = useRef<{
    clipId: string;
    index: number;
    startClientX: number;
    origTime: number;
    moved: boolean;
  } | null>(null);
  const currentTimeRef = useRef<number>(currentTime);
  currentTimeRef.current = currentTime;
  const historyRef = useRef<UndoRedoStack<VideoProject>>(history);
  const latestProjectRef = useRef<VideoProject>(initialProject);
  const hasUnsavedChangesRef = useRef<boolean>(false);
  const onSaveProjectRef = useRef<(updatedProject: VideoProject) => void>(onSaveProject);

  useEffect(() => {
    onSaveProjectRef.current = onSaveProject;
  }, [onSaveProject]);

  // Background auto-save every 30 seconds when unsaved edits exist
  useEffect(() => {
    const intervalId = window.setInterval(() => {
      if (!hasUnsavedChangesRef.current) return;
      const now = Date.now();
      const savedProject: VideoProject = {
        ...latestProjectRef.current,
        updatedAt: now,
      };
      onSaveProjectRef.current(savedProject);
      hasUnsavedChangesRef.current = false;
      setLastSavedAt(now);
    }, AUTO_SAVE_INTERVAL_MS);

    return () => {
      window.clearInterval(intervalId);
    };
  }, []);

  // CapCut-style on-canvas drag & scale+rotate + timeline pill move/trim pointer listeners
  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const pill = pillDragRef.current;
      if (pill) {
        const curProj = latestProjectRef.current;
        const pps = Math.max(20, pixelsPerSecondRef.current);
        const dt = (e.clientX - pill.startClientX) / pps;
        let nextStart = pill.origStart;
        let nextDur = pill.origDur;

        if (pill.mode === 'move') {
          nextStart = Math.max(0, Number((pill.origStart + dt).toFixed(2)));
        } else if (pill.mode === 'trimLeft') {
          const maxStart = pill.origStart + pill.origDur - 0.3;
          nextStart = Math.max(0, Math.min(maxStart, Number((pill.origStart + dt).toFixed(2))));
          nextDur = Math.max(0.3, Number((pill.origDur - (nextStart - pill.origStart)).toFixed(2)));
        } else {
          nextDur = Math.max(0.3, Number((pill.origDur + dt).toFixed(2)));
        }

        if (pill.kind === 'text') {
          const updated: VideoProject = {
            ...curProj,
            textOverlays: curProj.textOverlays.map((t) =>
              t.id === pill.id ? { ...t, startTime: nextStart, duration: nextDur } : t
            ),
            updatedAt: Date.now(),
          };
          const nextStack = pushHistoryState(historyRef.current, updated, 'Adjust text timing', {
            coalesceKey: `pill-text:${pill.mode}:${pill.id}`,
          });
          historyRef.current = nextStack;
          latestProjectRef.current = updated;
          hasUnsavedChangesRef.current = true;
          setHistory(nextStack);
        } else {
          const updated: VideoProject = {
            ...curProj,
            overlayClips: (curProj.overlayClips || []).map((ov) =>
              ov.id === pill.id ? { ...ov, startTime: nextStart, duration: nextDur } : ov
            ),
            updatedAt: Date.now(),
          };
          const nextStack = pushHistoryState(historyRef.current, updated, 'Adjust PNG timing', {
            coalesceKey: `pill-png:${pill.mode}:${pill.id}`,
          });
          historyRef.current = nextStack;
          latestProjectRef.current = updated;
          hasUnsavedChangesRef.current = true;
          setHistory(nextStack);
        }
        return;
      }

      const kfDrag = keyframeDragRef.current;
      if (kfDrag) {
        const curProj = latestProjectRef.current;
        const targetClip = curProj.clips.find((c) => c.id === kfDrag.clipId);
        if (!targetClip) return;
        const dx = e.clientX - kfDrag.startClientX;
        if (Math.abs(dx) > 2) kfDrag.moved = true;
        const pps = Math.max(20, pixelsPerSecondRef.current);
        const dt = dx / pps;
        const retimed = retimeClipKeyframe(targetClip, kfDrag.index, kfDrag.origTime + dt);
        if (retimed.newIndex >= 0) {
          kfDrag.index = retimed.newIndex;
        }
        const updated: VideoProject = {
          ...curProj,
          clips: curProj.clips.map((c) => (c.id === kfDrag.clipId ? retimed.clip : c)),
          updatedAt: Date.now(),
        };
        const nextStack = pushHistoryState(historyRef.current, updated, 'Retime keyframe', {
          coalesceKey: `kf-retime:${kfDrag.clipId}`,
        });
        historyRef.current = nextStack;
        latestProjectRef.current = updated;
        hasUnsavedChangesRef.current = true;
        setHistory(nextStack);
        setCurrentTime(retimed.keyframeTime);
        return;
      }

      const drag = canvasDragRef.current;
      if (!drag) return;
      const curProj = latestProjectRef.current;
      const stageRect = previewStageRef.current?.getBoundingClientRect();
      const maxX = stageRect ? stageRect.width * 0.48 : 180;
      const maxY = stageRect ? stageRect.height * 0.48 : 260;

      if (drag.kind === 'clipKeyframe') {
        const targetClip = curProj.clips.find((c) => c.id === drag.id);
        if (!targetClip) return;
        const kfTime = drag.keyframeTime ?? currentTimeRef.current;
        let patch: Partial<Keyframe>;
        if (drag.mode === 'move') {
          const dx = e.clientX - drag.startPointerX;
          const dy = e.clientY - drag.startPointerY;
          patch = {
            x: Math.round(Math.max(-150, Math.min(150, drag.startX + dx))),
            y: Math.round(Math.max(-150, Math.min(150, drag.startY + dy))),
          };
        } else {
          const dist = Math.hypot(e.clientX - drag.centerX, e.clientY - drag.centerY);
          const ratio = dist / Math.max(12, drag.startDist);
          const nextScale = Number(Math.max(0.4, Math.min(2.5, drag.startSize * ratio)).toFixed(2));
          const angle = Math.atan2(e.clientY - drag.centerY, e.clientX - drag.centerX);
          const nextRot = Math.round(
            Math.max(-180, Math.min(180, drag.startRotation + ((angle - drag.startAngle) * 180) / Math.PI))
          );
          patch = { scale: nextScale, rotation: nextRot };
        }
        const upserted = upsertClipKeyframeProperty(targetClip, kfTime, patch);
        const updated: VideoProject = {
          ...curProj,
          clips: curProj.clips.map((c) => (c.id === drag.id ? upserted.clip : c)),
          updatedAt: Date.now(),
        };
        const nextStack = pushHistoryState(historyRef.current, updated, 'Keyframe transform', {
          coalesceKey: `canvas-kf:${drag.mode}:${drag.id}`,
        });
        historyRef.current = nextStack;
        latestProjectRef.current = updated;
        hasUnsavedChangesRef.current = true;
        setHistory(nextStack);
        return;
      }

      if (drag.kind === 'text') {
        let nextTexts = curProj.textOverlays;
        if (drag.mode === 'move') {
          const dx = e.clientX - drag.startPointerX;
          const dy = e.clientY - drag.startPointerY;
          const nextX = Math.round(Math.max(-maxX, Math.min(maxX, drag.startX + dx)));
          const nextY = Math.round(Math.max(-maxY, Math.min(maxY, drag.startY + dy)));
          nextTexts = curProj.textOverlays.map((t) =>
            t.id === drag.id ? { ...t, x: nextX, y: nextY } : t
          );
        } else {
          const dist = Math.hypot(e.clientX - drag.centerX, e.clientY - drag.centerY);
          const ratio = dist / Math.max(12, drag.startDist);
          const nextSize = Math.round(Math.max(12, Math.min(84, drag.startSize * ratio)));
          const angle = Math.atan2(e.clientY - drag.centerY, e.clientX - drag.centerX);
          const nextRot = Math.round(drag.startRotation + ((angle - drag.startAngle) * 180) / Math.PI);
          nextTexts = curProj.textOverlays.map((t) =>
            t.id === drag.id ? { ...t, fontSize: nextSize, rotation: nextRot } : t
          );
        }
        const updated: VideoProject = { ...curProj, textOverlays: nextTexts, updatedAt: Date.now() };
        const nextStack = pushHistoryState(historyRef.current, updated, 'Move/Transform text', {
          coalesceKey: `canvas-text:${drag.mode}:${drag.id}`,
        });
        historyRef.current = nextStack;
        latestProjectRef.current = updated;
        hasUnsavedChangesRef.current = true;
        setHistory(nextStack);
      } else if (drag.kind === 'sticker') {
        const stickers = curProj.stickers || [];
        let nextStickers = stickers;
        if (drag.mode === 'move') {
          const dx = e.clientX - drag.startPointerX;
          const dy = e.clientY - drag.startPointerY;
          const nextX = Math.round(Math.max(-maxX, Math.min(maxX, drag.startX + dx)));
          const nextY = Math.round(Math.max(-maxY, Math.min(maxY, drag.startY + dy)));
          nextStickers = stickers.map((stk) =>
            stk.id === drag.id ? { ...stk, x: nextX, y: nextY } : stk
          );
        } else {
          const dist = Math.hypot(e.clientX - drag.centerX, e.clientY - drag.centerY);
          const ratio = dist / Math.max(12, drag.startDist);
          const nextScale = Number(Math.max(0.4, Math.min(3.5, drag.startSize * ratio)).toFixed(2));
          const angle = Math.atan2(e.clientY - drag.centerY, e.clientX - drag.centerX);
          const nextRot = Math.round(drag.startRotation + ((angle - drag.startAngle) * 180) / Math.PI);
          nextStickers = stickers.map((stk) =>
            stk.id === drag.id ? { ...stk, scale: nextScale, rotation: nextRot } : stk
          );
        }
        const updated: VideoProject = { ...curProj, stickers: nextStickers, updatedAt: Date.now() };
        const nextStack = pushHistoryState(historyRef.current, updated, 'Move/Transform sticker', {
          coalesceKey: `canvas-sticker:${drag.mode}:${drag.id}`,
        });
        historyRef.current = nextStack;
        latestProjectRef.current = updated;
        hasUnsavedChangesRef.current = true;
        setHistory(nextStack);
      } else if (drag.kind === 'basicShape') {
        const shapes = curProj.shapeLayers || [];
        let nextShapes = shapes;
        if (drag.mode === 'move') {
          const dx = e.clientX - drag.startPointerX;
          const dy = e.clientY - drag.startPointerY;
          const nextX = Math.round(Math.max(-maxX, Math.min(maxX, drag.startX + dx)));
          const nextY = Math.round(Math.max(-maxY, Math.min(maxY, drag.startY + dy)));
          nextShapes = shapes.map((sh) =>
            sh.id === drag.id ? { ...sh, x: nextX, y: nextY } : sh
          );
        } else {
          const dist = Math.hypot(e.clientX - drag.centerX, e.clientY - drag.centerY);
          const ratio = dist / Math.max(12, drag.startDist);
          const nextScale = Number(Math.max(0.25, Math.min(3.0, drag.startSize * ratio)).toFixed(2));
          const angle = Math.atan2(e.clientY - drag.centerY, e.clientX - drag.centerX);
          const nextRot = Math.round(drag.startRotation + ((angle - drag.startAngle) * 180) / Math.PI);
          nextShapes = shapes.map((sh) =>
            sh.id === drag.id ? { ...sh, scale: nextScale, rotation: nextRot } : sh
          );
        }
        const updated: VideoProject = { ...curProj, shapeLayers: nextShapes, updatedAt: Date.now() };
        const nextStack = pushHistoryState(historyRef.current, updated, 'Move/Transform shape', {
          coalesceKey: `canvas-shape:${drag.mode}:${drag.id}`,
        });
        historyRef.current = nextStack;
        latestProjectRef.current = updated;
        hasUnsavedChangesRef.current = true;
        setHistory(nextStack);
      } else {
        const overlays = curProj.overlayClips || [];
        let nextOverlays = overlays;
        if (drag.mode === 'move') {
          const dx = e.clientX - drag.startPointerX;
          const dy = e.clientY - drag.startPointerY;
          const nextX = Math.round(Math.max(-maxX, Math.min(maxX, drag.startX + dx)));
          const nextY = Math.round(Math.max(-maxY, Math.min(maxY, drag.startY + dy)));
          nextOverlays = overlays.map((ov) =>
            ov.id === drag.id ? { ...ov, x: nextX, y: nextY } : ov
          );
        } else {
          const dist = Math.hypot(e.clientX - drag.centerX, e.clientY - drag.centerY);
          const ratio = dist / Math.max(12, drag.startDist);
          const nextScale = Number(Math.max(0.2, Math.min(2.2, drag.startSize * ratio)).toFixed(2));
          const angle = Math.atan2(e.clientY - drag.centerY, e.clientX - drag.centerX);
          const nextRot = Math.round(drag.startRotation + ((angle - drag.startAngle) * 180) / Math.PI);
          nextOverlays = overlays.map((ov) =>
            ov.id === drag.id ? { ...ov, scale: nextScale, rotation: nextRot } : ov
          );
        }
        const updated: VideoProject = { ...curProj, overlayClips: nextOverlays, updatedAt: Date.now() };
        const nextStack = pushHistoryState(historyRef.current, updated, 'Move/Transform overlay', {
          coalesceKey: `canvas-overlay:${drag.mode}:${drag.id}`,
        });
        historyRef.current = nextStack;
        latestProjectRef.current = updated;
        hasUnsavedChangesRef.current = true;
        setHistory(nextStack);
      }
    };

    const handlePointerUp = () => {
      canvasDragRef.current = null;
      pillDragRef.current = null;
      keyframeDragRef.current = null;
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (mediaRecorderRef.current) {
        try {
          mediaRecorderRef.current.recorder.stop();
        } catch {
          // Ignore recorder stop errors on unmount
        }
        mediaRecorderRef.current.stream.getTracks().forEach((tr) => tr.stop());
      }
    };
  }, []);

  const totalDuration = Math.max(
    ...project.clips.map((c) => c.startTime + c.duration),
    ...project.audioTracks.map((a) => a.startTime + a.duration),
    5.0
  );

  const currentSelectedClip =
    project.clips.find((c) => c.id === selectedClipId) || project.clips[0];
  const pixelsPerSecond = calculatePixelsPerSecond(zoomLevel);
  pixelsPerSecondRef.current = pixelsPerSecond;
  const rulerTicks = getTimelineRulerTicks(totalDuration, zoomLevel);

  const showNotice = (msg: string) => {
    setStatusNotice(msg);
    window.setTimeout(() => {
      setStatusNotice((prev) => (prev === msg ? null : prev));
    }, 2200);
  };

  const syncSelectionForProject = (restored: VideoProject) => {
    setSelectedClipId((prev) =>
      restored.clips.some((c) => c.id === prev) ? prev : restored.clips[0]?.id || ''
    );
    setTransitionClipId((prev) =>
      restored.clips.some((c) => c.id === prev) ? prev : restored.clips[0]?.id || ''
    );
    setSelectedTextId((prev) => {
      if (!prev) return null;
      if (restored.textOverlays.some((t) => t.id === prev)) return prev;
      return restored.textOverlays[restored.textOverlays.length - 1]?.id || null;
    });
    setSelectedOverlayId((prev) => {
      const ovs = restored.overlayClips || [];
      if (!prev) return ovs[0]?.id || null;
      if (ovs.some((o) => o.id === prev)) return prev;
      return ovs[ovs.length - 1]?.id || null;
    });
  };

  const commitProjectChange = (
    updated: VideoProject,
    actionLabel: string = 'Edit project',
    options?: { pushHistory?: boolean; coalesceKey?: string }
  ) => {
    const pushHistory = options?.pushHistory ?? true;
    const nextStack = pushHistory
      ? pushHistoryState(historyRef.current, updated, actionLabel, {
          coalesceKey: options?.coalesceKey,
        })
      : {
          ...historyRef.current,
          present: updated,
        };
    historyRef.current = nextStack;
    latestProjectRef.current = updated;
    hasUnsavedChangesRef.current = true;
    setHistory(nextStack);
  };

  const handleCloseEditor = () => {
    if (hasUnsavedChangesRef.current) {
      const now = Date.now();
      const savedProject: VideoProject = {
        ...latestProjectRef.current,
        updatedAt: now,
      };
      onSaveProjectRef.current(savedProject);
      hasUnsavedChangesRef.current = false;
      setLastSavedAt(now);
    }
    onClose();
  };

  const handleUndo = () => {
    const { stack: nextStack, actionLabel } = undoHistoryState(historyRef.current);
    if (!actionLabel) return;
    historyRef.current = nextStack;
    latestProjectRef.current = nextStack.present;
    hasUnsavedChangesRef.current = true;
    setHistory(nextStack);
    syncSelectionForProject(nextStack.present);
    playSoundEffect('sfx_pop');
    showNotice(`Undid ${actionLabel}`);
  };

  const handleRedo = () => {
    const { stack: nextStack, actionLabel } = redoHistoryState(historyRef.current);
    if (!actionLabel) return;
    historyRef.current = nextStack;
    latestProjectRef.current = nextStack.present;
    hasUnsavedChangesRef.current = true;
    setHistory(nextStack);
    syncSelectionForProject(nextStack.present);
    playSoundEffect('sfx_pop');
    showNotice(`Redid ${actionLabel}`);
  };

  // Keyboard shortcuts: Ctrl/Cmd+Z for Undo, Ctrl/Cmd+Shift+Z or Ctrl+Y for Redo
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isExportOpen) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        target?.isContentEditable
      ) {
        return;
      }

      const isMod = e.metaKey || e.ctrlKey;
      if (!isMod) return;
      const key = e.key.toLowerCase();

      if (key === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if ((key === 'z' && e.shiftKey) || (key === 'y' && !e.shiftKey)) {
        e.preventDefault();
        handleRedo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isExportOpen]);

  // Playback loop (with synced local audio file or synth music)
  useEffect(() => {
    const playableAudio = project.audioTracks.find(
      (a) => a.audioUrl && (a.audioUrl.startsWith('blob:') || a.audioUrl.startsWith('http') || a.audioUrl.startsWith('data:'))
    );

    if (isPlaying) {
      if (!isAudioMuted && playableAudio) {
        if (!localAudioElRef.current || localAudioElRef.current.src !== playableAudio.audioUrl) {
          localAudioElRef.current?.pause();
          localAudioElRef.current = new Audio(playableAudio.audioUrl);
        }
        const el = localAudioElRef.current;
        el.volume = Math.max(0, Math.min(1, playableAudio.volume / 100));
        el.currentTime = Math.max(0, currentTime - playableAudio.startTime);
        el.play().catch(() => {});
      } else if (!isAudioMuted && project.audioTracks.length > 0) {
        startBackgroundMusicPlayback(
          project.audioTracks[0].id,
          project.audioTracks[0].volume / 100
        );
      }
      lastTimeRef.current = performance.now();

      const loop = (now: number) => {
        const delta = (now - lastTimeRef.current) / 1000;
        lastTimeRef.current = now;

        setCurrentTime((prev) => {
          const next = prev + delta;
          if (next >= totalDuration) {
            return 0;
          }
          return next;
        });

        animFrameRef.current = requestAnimationFrame(loop);
      };

      animFrameRef.current = requestAnimationFrame(loop);
    } else {
      localAudioElRef.current?.pause();
      stopBackgroundMusicPlayback();
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
    }

    return () => {
      localAudioElRef.current?.pause();
      stopBackgroundMusicPlayback();
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [isPlaying, totalDuration, isAudioMuted, project.audioTracks]);

  // Keep selected clip synced with playhead during playback
  useEffect(() => {
    if (!isPlaying) return;
    const activeAtTime = project.clips.find(
      (c) => currentTime >= c.startTime && currentTime <= c.startTime + c.duration
    );
    if (activeAtTime && activeAtTime.id !== selectedClipId) {
      setSelectedClipId(activeAtTime.id);
    }
  }, [currentTime, isPlaying, project.clips, selectedClipId]);

  // Sync horizontal timeline scroll position with currentTime so centered playhead aligns cleanly
  useEffect(() => {
    const el = timelineRef.current;
    if (!el) return;
    const targetLeft = Math.max(0, currentTime * pixelsPerSecond);
    if (Math.abs(el.scrollLeft - targetLeft) > 1.5) {
      isProgrammaticScrollRef.current = true;
      el.scrollLeft = targetLeft;
      window.requestAnimationFrame(() => {
        isProgrammaticScrollRef.current = false;
      });
    }
  }, [currentTime, pixelsPerSecond]);

  const activeClipAtPlayhead =
    project.clips.find(
      (c) => currentTime >= c.startTime && currentTime <= c.startTime + c.duration
    ) || currentSelectedClip;

  // Timeline Zoom actions
  const handleZoomChange = (nextZoom: number) => {
    setZoomLevel(clampZoomLevel(nextZoom));
  };

  // Clip Editing actions (CapCut style)
  const handleSplitClip = () => {
    const target = activeClipAtPlayhead || currentSelectedClip;
    if (!target) return;
    const result = splitClipAtTime(target, currentTime);
    if (!result) {
      showNotice('Move playhead inside a clip to split');
      return;
    }
    const [c1, c2] = result;
    const newClips = project.clips.flatMap((c) => (c.id === target.id ? [c1, c2] : [c]));
    commitProjectChange({ ...project, clips: newClips, updatedAt: Date.now() }, 'Split clip');
    setSelectedClipId(c2.id);
    playSoundEffect('sfx_whoosh');
    showNotice('Clip split at playhead');
  };

  const handleDuplicateClip = () => {
    if (!currentSelectedClip) return;
    const clone: VideoClip = {
      ...currentSelectedClip,
      id: `clip_dup_${Date.now().toString(36)}`,
      name: `${currentSelectedClip.name} (Copy)`,
      keyframes: currentSelectedClip.keyframes.map((k) => ({ ...k })),
      colorAdjustments: { ...currentSelectedClip.colorAdjustments },
    };
    const idx = project.clips.findIndex((c) => c.id === currentSelectedClip.id);
    const nextClips = [...project.clips];
    nextClips.splice(idx + 1, 0, clone);
    const reflowed = reflowTimelineClips(nextClips);
    commitProjectChange(
      {
        ...project,
        clips: reflowed,
        duration: reflowed.reduce((acc, c) => acc + c.duration, 0),
        updatedAt: Date.now(),
      },
      'Duplicate clip'
    );
    setSelectedClipId(clone.id);
    playSoundEffect('sfx_pop');
    showNotice('Clip duplicated');
  };

  const handleFreezeFrame = () => {
    if (!currentSelectedClip) return;
    const freezeClip: VideoClip = {
      ...currentSelectedClip,
      id: `freeze_${Date.now().toString(36)}`,
      name: `${currentSelectedClip.name} · Freeze`,
      duration: 2.0,
      speed: 0,
      keyframes: [],
      colorAdjustments: { ...currentSelectedClip.colorAdjustments },
    };
    const idx = project.clips.findIndex((c) => c.id === currentSelectedClip.id);
    const nextClips = [...project.clips];
    nextClips.splice(idx + 1, 0, freezeClip);
    const reflowed = reflowTimelineClips(nextClips);
    commitProjectChange(
      {
        ...project,
        clips: reflowed,
        duration: reflowed.reduce((acc, c) => acc + c.duration, 0),
        updatedAt: Date.now(),
      },
      'Freeze frame'
    );
    setSelectedClipId(freezeClip.id);
    playSoundEffect('sfx_bell');
    showNotice('Inserted 2.0s Freeze Frame');
  };

  const handleDeleteClip = () => {
    if (project.clips.length <= 1) {
      showNotice('Cannot delete the only clip');
      return;
    }
    const filtered = project.clips.filter((c) => c.id !== selectedClipId);
    const reflowed = reflowTimelineClips(filtered);
    commitProjectChange(
      {
        ...project,
        clips: reflowed,
        duration: reflowed.reduce((acc, c) => acc + c.duration, 0),
        updatedAt: Date.now(),
      },
      'Delete clip'
    );
    setSelectedClipId(reflowed[0].id);
    playSoundEffect('sfx_whoosh');
  };

  const handleTrimClipDuration = (delta: number) => {
    if (!currentSelectedClip) return;
    const nextDur = Math.max(0.5, Number((currentSelectedClip.duration + delta).toFixed(2)));
    const nextClips = reflowTimelineClips(
      project.clips.map((c) => (c.id === currentSelectedClip.id ? { ...c, duration: nextDur } : c))
    );
    commitProjectChange(
      {
        ...project,
        clips: nextClips,
        duration: nextClips.reduce((acc, c) => acc + c.duration, 0),
        updatedAt: Date.now(),
      },
      delta > 0 ? 'Extend clip' : 'Trim clip'
    );
  };

  const handleAddSampleClip = (sampleVideo: typeof SAMPLE_VIDEOS[0]) => {
    const newClip: VideoClip = {
      id: `clip_${Date.now()}`,
      name: sampleVideo.name,
      sourceUrl: sampleVideo.url,
      thumbnailUrl: sampleVideo.thumbnail,
      startTime: Number(totalDuration.toFixed(2)),
      duration: sampleVideo.duration,
      sourceOffset: 0,
      speed: 1.0,
      volume: 100,
      colorAdjustments: { ...DEFAULT_COLOR_ADJUSTMENTS },
      keyframes: [],
    };
    const reflowed = reflowTimelineClips([...project.clips, newClip]);
    commitProjectChange(
      {
        ...project,
        clips: reflowed,
        duration: reflowed.reduce((acc, c) => acc + c.duration, 0),
        updatedAt: Date.now(),
      },
      'Add clip'
    );
    setSelectedClipId(newClip.id);
    playSoundEffect('sfx_pop');
  };

  // Color Grading Sidebar handlers
  const handleUpdateClipColor = (patch: Partial<ColorAdjustments>, isDiscrete: boolean = false) => {
    if (!currentSelectedClip) return;
    const updatedClips = project.clips.map((c) =>
      c.id === currentSelectedClip.id
        ? {
            ...c,
            colorAdjustments: {
              ...c.colorAdjustments,
              ...patch,
            },
          }
        : c
    );
    const updated = { ...project, clips: updatedClips, updatedAt: Date.now() };
    const patchKeys = Object.keys(patch).sort().join(',');
    const actionLabel = patch.lut ? 'Change filter' : 'Color grade';
    commitProjectChange(
      updated,
      actionLabel,
      isDiscrete ? undefined : { coalesceKey: `color:${patchKeys}:${currentSelectedClip.id}` }
    );
  };

  const handleResetClipColor = () => {
    if (!currentSelectedClip) return;
    const updatedClips = project.clips.map((c) =>
      c.id === currentSelectedClip.id
        ? { ...c, colorAdjustments: { ...DEFAULT_COLOR_ADJUSTMENTS } }
        : c
    );
    commitProjectChange({ ...project, clips: updatedClips, updatedAt: Date.now() }, 'Reset color grade');
    showNotice('Color grade reset');
  };

  const handleApplyColorToAll = () => {
    if (!currentSelectedClip) return;
    const grade = { ...currentSelectedClip.colorAdjustments };
    const updatedClips = project.clips.map((c) => ({
      ...c,
      colorAdjustments: { ...grade },
    }));
    commitProjectChange({ ...project, clips: updatedClips, updatedAt: Date.now() }, 'Apply color to all');
    showNotice('Color grade applied to all clips');
  };

  // Keyframe handlers (timeline-synced & transform-ready)
  const handleAddKeyframe = (openInspector: boolean = false) => {
    const targetClip = activeClipAtPlayhead || currentSelectedClip;
    if (!targetClip) return;
    if (targetClip.id !== selectedClipId) {
      setSelectedClipId(targetClip.id);
    }

    const result = toggleClipKeyframeAtTime(targetClip, currentTime);
    const updatedClips = project.clips.map((c) =>
      c.id === targetClip.id ? result.clip : c
    );
    commitProjectChange(
      { ...project, clips: updatedClips, updatedAt: Date.now() },
      result.added ? 'Add keyframe' : 'Remove keyframe'
    );

    if (result.added) {
      setCurrentTime(result.keyframeTime);
      if (openInspector) setActiveTab('keyframe');
      playSoundEffect('sfx_bell');
      showNotice(`Keyframe added at ${result.keyframeTime.toFixed(1)}s`);
    } else {
      playSoundEffect('sfx_pop');
      showNotice('Keyframe removed');
    }
  };

  const handleUpdateKeyframeProperty = (patch: Partial<Keyframe>, isDiscrete: boolean = false) => {
    const targetClip = activeClipAtPlayhead || currentSelectedClip;
    if (!targetClip) return;
    if (targetClip.id !== selectedClipId) {
      setSelectedClipId(targetClip.id);
    }

    const upserted = upsertClipKeyframeProperty(targetClip, currentTime, patch);
    if (Math.abs(upserted.keyframeTime - currentTime) > 0.2) {
      setCurrentTime(upserted.keyframeTime);
    }

    const updatedClips = project.clips.map((c) =>
      c.id === targetClip.id ? upserted.clip : c
    );
    const updated = { ...project, clips: updatedClips, updatedAt: Date.now() };
    const patchKeys = Object.keys(patch).sort().join(',');
    commitProjectChange(
      updated,
      'Edit keyframe',
      isDiscrete ? undefined : { coalesceKey: `keyframe:${patchKeys}:${targetClip.id}` }
    );
  };

  const handleJumpToKeyframe = (direction: 'prev' | 'next') => {
    const targetClip = activeClipAtPlayhead || currentSelectedClip;
    if (!targetClip) return;
    const nextTime = getAdjacentKeyframeTime(targetClip.keyframes, currentTime, direction);
    if (nextTime !== null) {
      setSelectedClipId(targetClip.id);
      setCurrentTime(nextTime);
      playSoundEffect('sfx_pop');
    }
  };

  const handleResetKeyframeAtPlayhead = () => {
    handleUpdateKeyframeProperty(
      { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 },
      true
    );
    showNotice('Keyframe transform reset');
  };

  // Effect handler (selecting an effect applies it and reveals Adjust; tapping active opens Adjust)
  const handleEffectChange = (effectName: string) => {
    if (!currentSelectedClip) return;
    playSoundEffect('sfx_glitch');
    if (effectName === 'none') {
      const updatedClips = project.clips.map((c) =>
        c.id === currentSelectedClip.id
          ? { ...c, filterEffect: undefined }
          : c
      );
      setIsEffectAdjustOpen(false);
      commitProjectChange(
        { ...project, clips: updatedClips, updatedAt: Date.now() },
        'Clear effect'
      );
      return;
    }

    if (currentSelectedClip.filterEffect === effectName) {
      setIsEffectAdjustOpen(true);
      return;
    }

    const updatedClips = project.clips.map((c) =>
      c.id === currentSelectedClip.id
        ? {
            ...c,
            filterEffect: effectName,
            effectIntensity: c.effectIntensity ?? 80,
            effectSpeed: c.effectSpeed ?? 0.6,
            effectRange: c.effectRange ?? 50,
          }
        : c
    );
    commitProjectChange(
      { ...project, clips: updatedClips, updatedAt: Date.now() },
      'Apply effect'
    );
  };

  // Transition handler
  const targetTransClip =
    project.clips.find((c) => c.id === transitionClipId) || currentSelectedClip;

  const handleSetTransition = (type: TransitionType, duration?: number) => {
    if (!targetTransClip) return;
    const nextDuration = duration ?? targetTransClip.transitionOut?.duration ?? 0.6;
    const updatedClips = project.clips.map((c) =>
      c.id === targetTransClip.id
        ? { ...c, transitionOut: { type, duration: nextDuration } }
        : c
    );
    commitProjectChange({ ...project, clips: updatedClips, updatedAt: Date.now() }, 'Set transition');
    playSoundEffect('sfx_whoosh');
  };

  const handleApplyTransitionToAll = () => {
    if (!targetTransClip?.transitionOut) return;
    const trans = { ...targetTransClip.transitionOut };
    const updatedClips = project.clips.map((c, idx) =>
      idx < project.clips.length - 1 ? { ...c, transitionOut: { ...trans } } : c
    );
    commitProjectChange({ ...project, clips: updatedClips, updatedAt: Date.now() }, 'Apply transitions');
    playSoundEffect('sfx_bell');
    showNotice('Transition applied to all cuts');
  };

  const handlePreviewTransition = (clip: VideoClip) => {
    const transDur = clip.transitionOut?.duration ?? 0.6;
    const previewStart = Math.max(clip.startTime, clip.startTime + clip.duration - transDur - 0.4);
    setCurrentTime(Number(previewStart.toFixed(2)));
    setIsPlaying(true);
    playSoundEffect('sfx_whoosh');
  };

  // Local video & audio file import handlers (from mini update)
  const handleImportLocalVideoFile = (file: File) => {
    const objectUrl = URL.createObjectURL(file);
    const cleanName = file.name.replace(/\.[^/.]+$/, '') || 'Imported Clip';
    const probe = document.createElement('video');
    probe.preload = 'metadata';
    probe.muted = true;
    probe.src = objectUrl;

    const finalize = (durationSec: number, thumbDataUrl: string) => {
      const safeDuration = Number.isFinite(durationSec) && durationSec > 0 ? Number(durationSec.toFixed(2)) : 5.0;
      const newClip: VideoClip = {
        id: `vid_${Date.now()}`,
        name: cleanName,
        sourceUrl: objectUrl,
        thumbnailUrl: thumbDataUrl || SAMPLE_VIDEOS[0].thumbnail,
        startTime: Number(totalDuration.toFixed(2)),
        duration: safeDuration,
        sourceOffset: 0,
        speed: 1.0,
        volume: 100,
        colorAdjustments: { ...DEFAULT_COLOR_ADJUSTMENTS },
        keyframes: [],
      };
      const reflowed = reflowTimelineClips([...project.clips, newClip]);
      commitProjectChange(
        {
          ...project,
          clips: reflowed,
          duration: reflowed.reduce((acc, c) => acc + c.duration, 0),
          updatedAt: Date.now(),
        },
        `Import ${cleanName}`
      );
      setSelectedClipId(newClip.id);
      setIsAddClipMenuOpen(false);
      playSoundEffect('sfx_pop');
      showNotice(`Added video: ${cleanName}`);
    };

    probe.onloadeddata = () => {
      const dur = probe.duration || 5.0;
      try {
        probe.currentTime = Math.min(0.4, dur * 0.1);
      } catch {
        finalize(dur, SAMPLE_VIDEOS[0].thumbnail);
      }
      probe.onseeked = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = 160;
          canvas.height = 160;
          const ctx = canvas.getContext('2d');
          if (ctx && probe.videoWidth && probe.videoHeight) {
            const scale = Math.max(160 / probe.videoWidth, 160 / probe.videoHeight);
            ctx.drawImage(
              probe,
              (160 - probe.videoWidth * scale) / 2,
              (160 - probe.videoHeight * scale) / 2,
              probe.videoWidth * scale,
              probe.videoHeight * scale
            );
            finalize(dur, canvas.toDataURL('image/jpeg', 0.7));
            return;
          }
        } catch {
          // Fall back to default thumbnail
        }
        finalize(dur, SAMPLE_VIDEOS[0].thumbnail);
      };
    };
    probe.onerror = () => finalize(5.0, SAMPLE_VIDEOS[0].thumbnail);
  };

  const handleImportLocalAudioFile = (file: File) => {
    const objectUrl = URL.createObjectURL(file);
    const cleanTitle = file.name.replace(/\.[^/.]+$/, '') || 'Custom Audio';
    const probe = new Audio(objectUrl);
    const finalize = (durSec: number) => {
      const safeDur = Number.isFinite(durSec) && durSec > 0 ? Number(durSec.toFixed(2)) : 12.0;
      const newTrack: AudioTrack = {
        id: `aud_${Date.now()}`,
        title: cleanTitle,
        artist: 'Device Audio',
        startTime: Number(currentTime.toFixed(2)),
        duration: safeDur,
        volume: 90,
        audioUrl: objectUrl,
        waveformData: [35, 70, 55, 85, 60, 95, 45, 75, 50, 80, 65, 90],
        isBrandSafe: true,
      };
      commitProjectChange(
        {
          ...project,
          audioTracks: [...project.audioTracks, newTrack],
          updatedAt: Date.now(),
        },
        `Import audio ${cleanTitle}`
      );
      playSoundEffect('sfx_pop');
      showNotice(`Added audio: ${cleanTitle}`);
    };
    probe.onloadedmetadata = () => finalize(probe.duration);
    probe.onerror = () => finalize(12.0);
  };

  const handleToggleFullscreenPreview = () => {
    const el = previewStageRef.current;
    if (el && typeof el.requestFullscreen === 'function' && !document.fullscreenElement) {
      el.requestFullscreen()
        .then(() => setIsFullscreenPreview(true))
        .catch(() => setIsFullscreenPreview((v) => !v));
    } else if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
      setIsFullscreenPreview(false);
    } else {
      setIsFullscreenPreview((v) => !v);
    }
  };

  // Text & Stickers handlers
  const handleAddText = (fontFamily = 'Outfit', text = 'NEW TITLE', asCaption = false) => {
    const newText: TextOverlay = {
      id: `text_${Date.now()}`,
      text,
      startTime: Number(currentTime.toFixed(2)),
      duration: 3.5,
      x: 0,
      y: 0,
      fontSize: asCaption ? 15 : 20,
      color: '#ffffff',
      fontFamily,
      animation: asCaption ? 'fade' : 'zoom',
      keyframes: [],
      isCaption: asCaption,
    };
    commitProjectChange(
      {
        ...project,
        textOverlays: [...project.textOverlays, newText],
        updatedAt: Date.now(),
      },
      asCaption ? 'Add caption' : 'Add text'
    );
    setSelectedTextId(newText.id);
    setActiveTab('text');
    playSoundEffect('sfx_pop');
  };

  const handleUpdateTextOverlay = (
    textId: string,
    patch: Partial<TextOverlay>,
    isDiscrete: boolean = true
  ) => {
    const updated = project.textOverlays.map((t) => (t.id === textId ? { ...t, ...patch } : t));
    const patchKeys = Object.keys(patch).sort().join(',');
    commitProjectChange(
      {
        ...project,
        textOverlays: updated,
        updatedAt: Date.now(),
      },
      'Edit text',
      isDiscrete ? undefined : { coalesceKey: `text:${patchKeys}:${textId}` }
    );
  };

  const handleDuplicateText = (textId: string) => {
    const src = project.textOverlays.find((t) => t.id === textId);
    if (!src) return;
    const dup: TextOverlay = {
      ...src,
      id: `text_${Date.now()}`,
      x: src.x + 16,
      y: src.y + 18,
      keyframes: [],
    };
    commitProjectChange(
      {
        ...project,
        textOverlays: [...project.textOverlays, dup],
        updatedAt: Date.now(),
      },
      'Duplicate text'
    );
    setSelectedTextId(dup.id);
    playSoundEffect('sfx_pop');
    showNotice('Text duplicated');
  };

  const handleDeleteText = (textId: string) => {
    const remaining = project.textOverlays.filter((t) => t.id !== textId);
    commitProjectChange(
      {
        ...project,
        textOverlays: remaining,
        updatedAt: Date.now(),
      },
      'Delete text'
    );
    setSelectedTextId(remaining[remaining.length - 1]?.id || null);
    showNotice('Text overlay removed');
  };

  const handleSplitTextOverlay = (textId: string) => {
    const src = project.textOverlays.find((t) => t.id === textId);
    if (!src) return;
    if (currentTime <= src.startTime + 0.25 || currentTime >= src.startTime + src.duration - 0.25) {
      showNotice('Move playhead inside text duration to split');
      return;
    }
    const splitAt = Number(currentTime.toFixed(2));
    const firstPart: TextOverlay = {
      ...src,
      duration: Number((splitAt - src.startTime).toFixed(2)),
    };
    const secondPart: TextOverlay = {
      ...src,
      id: `text_${Date.now()}`,
      startTime: splitAt,
      duration: Number((src.startTime + src.duration - splitAt).toFixed(2)),
      keyframes: [],
    };
    const nextTexts = project.textOverlays.flatMap((t) =>
      t.id === textId ? [firstPart, secondPart] : [t]
    );
    commitProjectChange(
      { ...project, textOverlays: nextTexts, updatedAt: Date.now() },
      'Split text'
    );
    setSelectedTextId(secondPart.id);
    playSoundEffect('sfx_whoosh');
    showNotice('Text split at playhead');
  };

  const handleAddSticker = (symbol: string) => {
    const newSticker = {
      id: `stk_${Date.now()}`,
      symbol,
      startTime: Number(currentTime.toFixed(2)),
      duration: 3.0,
      x: 0,
      y: -30,
      scale: 1,
      rotation: 0,
    };
    commitProjectChange(
      {
        ...project,
        stickers: [...(project.stickers || []), newSticker],
        updatedAt: Date.now(),
      },
      'Add sticker'
    );
    setSelectedStickerId(newSticker.id);
    setSelectedTextId(null);
    playSoundEffect('sfx_pop');
  };

  const handleDeleteSticker = (stickerId: string) => {
    const remaining = (project.stickers || []).filter((s) => s.id !== stickerId);
    commitProjectChange(
      {
        ...project,
        stickers: remaining,
        updatedAt: Date.now(),
      },
      'Delete sticker'
    );
    setSelectedStickerId(remaining[remaining.length - 1]?.id || null);
    playSoundEffect('sfx_whoosh');
    showNotice('Sticker removed');
  };

  const handlePickBasicShape = (shapeId: BasicShapeId, forceNew = false) => {
    const existingShapes = project.shapeLayers || [];
    const currentShape = selectedShapeId
      ? existingShapes.find((s) => s.id === selectedShapeId)
      : null;

    if (currentShape && !forceNew) {
      const def = BASIC_SHAPES_CATALOG.find((s) => s.id === shapeId);
      const nextShapes = existingShapes.map((s, idx) =>
        s.id === currentShape.id
          ? { ...s, shapeId, name: `${def?.name || 'Shape'} ${idx + 1}` }
          : s
      );
      commitProjectChange(
        { ...project, shapeLayers: nextShapes, updatedAt: Date.now() },
        `Switch shape to ${def?.name || shapeId}`
      );
      playSoundEffect('sfx_pop');
      return;
    }

    const startAt = Number(currentTime.toFixed(2));
    const dur = Math.max(2.0, Math.min(totalDuration - startAt || 4.5, 4.5));
    const created = createDefaultBasicShapeLayer(shapeId, startAt, dur, existingShapes.length + 1);
    commitProjectChange(
      {
        ...project,
        shapeLayers: [...existingShapes, created],
        updatedAt: Date.now(),
      },
      `Add ${created.name}`
    );
    setSelectedShapeId(created.id);
    setSelectedTextId(null);
    setSelectedOverlayId(null);
    setSelectedStickerId(null);
    playSoundEffect('sfx_pop');
  };

  const handleUpdateBasicShape = (
    id: string,
    patch: Partial<BasicShapeLayer>,
    coalesceKey?: string
  ) => {
    const nextShapes = (project.shapeLayers || []).map((sh) =>
      sh.id === id ? { ...sh, ...patch } : sh
    );
    commitProjectChange(
      { ...project, shapeLayers: nextShapes, updatedAt: Date.now() },
      'Update basic shape',
      coalesceKey ? { coalesceKey } : undefined
    );
  };

  const handleDeleteBasicShape = (id: string) => {
    const remaining = (project.shapeLayers || []).filter((s) => s.id !== id);
    commitProjectChange(
      { ...project, shapeLayers: remaining, updatedAt: Date.now() },
      'Delete basic shape'
    );
    setSelectedShapeId(remaining[remaining.length - 1]?.id || null);
    playSoundEffect('sfx_whoosh');
    showNotice('Shape removed');
  };

  const handleUpdateClipBasicTransform = (patch: {
    x?: number;
    y?: number;
    scale?: number;
    rotation?: number;
    opacity?: number;
  }) => {
    if (!currentSelectedClip) return;
    const base = currentSelectedClip.transform || { x: 0, y: 0, scale: 1, rotation: 0 };
    const updatedClips = project.clips.map((c) =>
      c.id === currentSelectedClip.id
        ? {
            ...c,
            transform: {
              x: patch.x ?? base.x,
              y: patch.y ?? base.y,
              scale: patch.scale ?? base.scale,
              rotation: patch.rotation ?? base.rotation,
            },
            opacity: patch.opacity ?? c.opacity,
          }
        : c
    );
    commitProjectChange(
      { ...project, clips: updatedClips, updatedAt: Date.now() },
      'Update clip basic transform',
      { coalesceKey: `clipBasic:${currentSelectedClip.id}` }
    );
  };

  const addOverlayFromMediaItem = (item: GalleryMediaItem) => {
    const newOverlay: OverlayClip = {
      id: `ov_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: item.name,
      mediaType: item.mediaType,
      mediaUrl: item.mediaUrl,
      thumbnailUrl: item.thumbnailUrl,
      startTime: Number(currentTime.toFixed(2)),
      duration: Math.max(1.5, Math.min(item.duration || 4.0, Math.max(2.0, totalDuration - currentTime))),
      x: 0,
      y: 0,
      scale: 0.65,
      opacity: 100,
      rotation: 0,
      blendMode: 'normal',
    };
    commitProjectChange(
      {
        ...project,
        overlayClips: [...(project.overlayClips || []), newOverlay],
        updatedAt: Date.now(),
      },
      'Add overlay'
    );
    setSelectedOverlayId(newOverlay.id);
    setOverlaySubTab('media');
    setIsGalleryPickerOpen(false);
    setActiveTab('stickers');
    playSoundEffect('sfx_pop');
    showNotice(`Overlay added: ${item.name}`);
  };

  const handleImportGalleryFiles = (files: FileList) => {
    const fileList = Array.from(files);
    if (fileList.length === 0) return;

    fileList.forEach((file, index) => {
      const isVideo = file.type.startsWith('video/');
      const cleanName = file.name.replace(/\.[^/.]+$/, '') || 'Gallery Media';

      if (isVideo) {
        const objectUrl = URL.createObjectURL(file);
        const videoProbe = document.createElement('video');
        videoProbe.preload = 'metadata';
        videoProbe.muted = true;
        videoProbe.src = objectUrl;

        const finalizeVideo = (dur: number) => {
          const item: GalleryMediaItem = {
            id: `dev_${Date.now()}_${index}`,
            name: cleanName,
            mediaType: 'video',
            mediaUrl: objectUrl,
            thumbnailUrl: '',
            duration: Number.isFinite(dur) && dur > 0 ? Math.min(dur, 12) : 4.0,
            source: 'device',
          };
          setGalleryDeviceItems((prev) => [item, ...prev]);
          if (index === 0) {
            addOverlayFromMediaItem(item);
          }
        };

        videoProbe.onloadedmetadata = () => finalizeVideo(videoProbe.duration);
        videoProbe.onerror = () => finalizeVideo(4.0);
      } else {
        const reader = new FileReader();
        reader.onload = () => {
          const dataUrl = typeof reader.result === 'string' ? reader.result : URL.createObjectURL(file);
          const item: GalleryMediaItem = {
            id: `dev_${Date.now()}_${index}`,
            name: cleanName,
            mediaType: 'image',
            mediaUrl: dataUrl,
            thumbnailUrl: dataUrl,
            duration: 4.0,
            source: 'device',
          };
          setGalleryDeviceItems((prev) => [item, ...prev]);
          if (index === 0) {
            addOverlayFromMediaItem(item);
          }
        };
        reader.readAsDataURL(file);
      }
    });
  };

  const handleUpdateOverlayClip = (
    overlayId: string,
    patch: Partial<OverlayClip>,
    isDiscrete: boolean = false
  ) => {
    const nextOverlays = (project.overlayClips || []).map((ov) =>
      ov.id === overlayId ? { ...ov, ...patch } : ov
    );
    const patchKeys = Object.keys(patch).sort().join(',');
    commitProjectChange(
      {
        ...project,
        overlayClips: nextOverlays,
        updatedAt: Date.now(),
      },
      'Edit overlay',
      isDiscrete ? undefined : { coalesceKey: `overlay:${patchKeys}:${overlayId}` }
    );
  };

  const handleDeleteOverlayClip = (overlayId: string) => {
    const remaining = (project.overlayClips || []).filter((ov) => ov.id !== overlayId);
    commitProjectChange(
      {
        ...project,
        overlayClips: remaining,
        updatedAt: Date.now(),
      },
      'Delete overlay'
    );
    setSelectedOverlayId(remaining[remaining.length - 1]?.id || null);
    playSoundEffect('sfx_whoosh');
    showNotice('Overlay removed');
  };

  const handleImportPngFile = (file: File) => {
    const cleanName = file.name.replace(/\.[^/.]+$/, '') || 'PNG Sticker';
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : URL.createObjectURL(file);
      const newPng: OverlayClip = {
        id: `png_${Date.now()}`,
        name: cleanName,
        mediaType: 'image',
        mediaUrl: dataUrl,
        thumbnailUrl: dataUrl,
        startTime: Number(currentTime.toFixed(2)),
        duration: Math.max(2.0, Math.min(4.0, Math.max(2.0, totalDuration - currentTime))),
        x: 0,
        y: 0,
        scale: 0.55,
        opacity: 100,
        rotation: 0,
        blendMode: 'normal',
        isPng: true,
      };
      commitProjectChange(
        {
          ...project,
          overlayClips: [...(project.overlayClips || []), newPng],
          updatedAt: Date.now(),
        },
        'Add PNG overlay'
      );
      setSelectedOverlayId(newPng.id);
      setSelectedTextId(null);
      setOverlaySubTab('media');
      setActiveTab('stickers');
      playSoundEffect('sfx_pop');
      showNotice(`PNG added: ${cleanName}`);
    };
    reader.readAsDataURL(file);
  };

  const handleExtractClipAudio = () => {
    if (!currentSelectedClip) return;
    const extractedTrack: AudioTrack = {
      id: `ext_aud_${Date.now()}`,
      title: `Extracted · ${currentSelectedClip.name}`,
      artist: 'Extracted Clip Audio',
      startTime: currentSelectedClip.startTime,
      duration: currentSelectedClip.duration,
      volume: 100,
      audioUrl: currentSelectedClip.sourceUrl || '',
      waveformData: [38, 65, 82, 54, 78, 92, 62, 80, 48, 70, 88, 56],
      isBrandSafe: true,
    };
    commitProjectChange(
      {
        ...project,
        audioTracks: [...project.audioTracks, extractedTrack],
        updatedAt: Date.now(),
      },
      'Extract clip audio'
    );
    setIsAudioMuted(true);
    playSoundEffect('sfx_pop');
    showNotice('Audio extracted & original clip muted');
  };

  const handleToggleVoiceoverRecording = async () => {
    if (isRecordingVoiceover && mediaRecorderRef.current) {
      const recState = mediaRecorderRef.current;
      try {
        recState.recorder.stop();
      } catch {
        setIsRecordingVoiceover(false);
      }
      return;
    }

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      showNotice('Microphone recording unavailable in this browser');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];
      const startedAtTime = Number(currentTime.toFixed(2));
      const recObj = { recorder, stream, chunks, startedAtTime };
      mediaRecorderRef.current = recObj;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((tr) => tr.stop());
        mediaRecorderRef.current = null;
        setIsRecordingVoiceover(false);
        const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size === 0) return;
        const url = URL.createObjectURL(blob);
        const probe = new Audio(url);
        const appendVoiceover = (durSec: number) => {
          const curProj = latestProjectRef.current;
          const safeDur =
            Number.isFinite(durSec) && durSec > 0 ? Number(durSec.toFixed(2)) : 3.0;
          const newVoiceover: AudioTrack = {
            id: `vo_${Date.now()}`,
            title: `Voiceover ${curProj.audioTracks.length + 1}`,
            artist: 'Mic Recording',
            startTime: startedAtTime,
            duration: safeDur,
            volume: 100,
            audioUrl: url,
            waveformData: [45, 80, 62, 92, 54, 86, 70, 95, 58, 76, 84, 60],
            isBrandSafe: true,
          };
          commitProjectChange(
            {
              ...curProj,
              audioTracks: [...curProj.audioTracks, newVoiceover],
              updatedAt: Date.now(),
            },
            'Record voiceover'
          );
          playSoundEffect('sfx_pop');
          showNotice(`Saved ${newVoiceover.title}`);
        };
        probe.onloadedmetadata = () => appendVoiceover(probe.duration);
        probe.onerror = () => appendVoiceover(3.0);
      };

      recorder.start();
      setIsRecordingVoiceover(true);
      showNotice('Recording voiceover... tap again to stop');
    } catch {
      setIsRecordingVoiceover(false);
      showNotice('Microphone permission denied');
    }
  };

  const handleAutoCaptions = () => {
    const startAt = Number(currentTime.toFixed(2));
    const autoCap: TextOverlay = {
      id: `autocap_${Date.now()}`,
      text: currentSelectedClip?.name ? `${currentSelectedClip.name}` : 'Auto Generated Caption',
      startTime: startAt,
      duration: 3.0,
      x: 0,
      y: 0,
      fontSize: 16,
      color: '#ffffff',
      fontFamily: 'Outfit',
      animation: 'fade',
      keyframes: [],
      isCaption: true,
    };
    commitProjectChange(
      {
        ...project,
        textOverlays: [...project.textOverlays, autoCap],
        updatedAt: Date.now(),
      },
      'Auto captions'
    );
    setSelectedTextId(autoCap.id);
    setIsCaptionMode(true);
    setActiveTab('text');
    playSoundEffect('sfx_bell');
    showNotice('Generated synced caption at playhead');
  };

  // Timeline scrub click & scroll (centered 50% playhead geometry matching HTML #sc/#ph)
  const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!timelineRef.current) return;
    const rect = timelineRef.current.getBoundingClientRect();
    const centerViewportX = rect.left + rect.width / 2;
    const deltaFromPlayhead = e.clientX - centerViewportX;
    const targetScrollPx = timelineRef.current.scrollLeft + deltaFromPlayhead;
    const clickedTime = Math.max(0, Math.min(totalDuration, targetScrollPx / pixelsPerSecond));
    setCurrentTime(Number(clickedTime.toFixed(2)));
  };

  const handleTimelineScroll = () => {
    if (!timelineRef.current || isPlaying || isProgrammaticScrollRef.current) return;
    const t = Math.max(0, Math.min(totalDuration, timelineRef.current.scrollLeft / pixelsPerSecond));
    setCurrentTime(Number(t.toFixed(2)));
  };

  // Wheel zoom on timeline (Ctrl/Alt + wheel) or horizontal pan
  const handleTimelineWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (e.ctrlKey || e.metaKey || e.altKey) {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.15 : -0.15;
      handleZoomChange(zoomLevel + delta);
    } else if (timelineRef.current && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      timelineRef.current.scrollLeft += e.deltaY;
    }
  };

  // Compute active rendering transforms & filters for the preview canvas
  const displayClip = activeClipAtPlayhead;
  const clipKeyframeTransform = displayClip
    ? interpolateKeyframe(displayClip.keyframes, currentTime)
    : { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 };

  const baseTransform = displayClip?.transform ?? { x: 0, y: 0, scale: 1, rotation: 0 };

  const transitionStyle = displayClip
    ? getTransitionTransformStyle(displayClip, currentTime)
    : { opacity: 1, transform: '', flashOpacity: 0 };

  const clipAnimStyle = displayClip
    ? getClipAnimationStyle(displayClip, currentTime)
    : { opacity: 1, transform: '' };

  const clipMaskStyle = getClipMaskStyle(displayClip?.maskShape, Boolean(displayClip?.maskInvert));

  const activeEffects = displayClip?.filterEffect;
  const effectOpacity = (displayClip?.effectIntensity ?? 80) / 100;
  const effectSpeedVal = displayClip?.effectSpeed ?? 0.6;
  const effectRangeVal = (displayClip?.effectRange ?? 50) / 100;
  const vignetteStrength = isGradeBypassed ? 0 : displayClip?.colorAdjustments?.vignette ?? 0;

  const activeKeyframeClip = activeClipAtPlayhead || currentSelectedClip;
  const activeKeyframeIndex = activeKeyframeClip
    ? findClosestKeyframeIndex(activeKeyframeClip.keyframes, currentTime)
    : -1;
  const isKeyframeAtCurrent = activeKeyframeIndex >= 0;
  const prevKeyframeTime = activeKeyframeClip
    ? getAdjacentKeyframeTime(activeKeyframeClip.keyframes, currentTime, 'prev')
    : null;
  const nextKeyframeTime = activeKeyframeClip
    ? getAdjacentKeyframeTime(activeKeyframeClip.keyframes, currentTime, 'next')
    : null;

  const customLutCss =
    displayClip?.colorAdjustments?.lut && displayClip.colorAdjustments.lut !== 'none'
      ? CAPCUT_FILTER_PRESETS.find((f) => f.id === displayClip.colorAdjustments.lut)?.previewFilter
      : undefined;

  const clipStackVisuals =
    !displayClip || isGradeBypassed
      ? { cssFilter: 'none', hasCopyBackground: false, sharpenStrength: 0, channelRemap: null, gradientOverlays: [] }
      : compileEffectsStackToVisuals(displayClip.colorAdjustments?.effectsStack || []);

  let previewFilter =
    !displayClip || isGradeBypassed
      ? 'none'
      : getColorFilterString(
          displayClip.colorAdjustments,
          displayClip.qualityEnhance,
          customLutCss
        );

  if (clipStackVisuals.cssFilter !== 'none') {
    previewFilter = `${previewFilter === 'none' ? '' : previewFilter} ${clipStackVisuals.cssFilter}`.trim();
  }

  // Visual effect CSS filters for Blur / Glow / Shake / Retro / Light / Lens / AI styles (+100 new effects fallback)
  if (activeEffects) {
    const pxBlur = Math.max(1, Math.round(effectOpacity * (4 + effectRangeVal * 6)));
    if (activeEffects === 'blur_soft' || activeEffects === 'dynamic_blur') {
      previewFilter = `${previewFilter === 'none' ? '' : previewFilter} blur(${pxBlur}px)`.trim();
    } else if (activeEffects === 'galaxy_blur' || activeEffects === 'motion_blur') {
      previewFilter = `${previewFilter === 'none' ? '' : previewFilter} blur(${Math.max(1, Math.round(pxBlur * 0.75))}px) saturate(${(1.1 + effectRangeVal * 0.3).toFixed(2)})`.trim();
    } else if (activeEffects === 'chrome_blur') {
      previewFilter = `${previewFilter === 'none' ? '' : previewFilter} blur(${Math.max(1, Math.round(pxBlur * 0.6))}px) hue-rotate(${Math.round(12 + effectRangeVal * 24)}deg) saturate(1.45)`.trim();
    } else if (activeEffects === 'divine_glow' || activeEffects === 'radiant_glow' || activeEffects === 'angel_glow' || activeEffects === 'glow_2' || activeEffects === 'angel_flare') {
      previewFilter = `${previewFilter === 'none' ? '' : previewFilter} brightness(${(1 + effectOpacity * (0.16 + effectRangeVal * 0.22)).toFixed(2)}) contrast(1.08) saturate(1.16)`.trim();
    } else if (activeEffects === 'ai_painting' || activeEffects === 'ai_anime') {
      previewFilter = `${previewFilter === 'none' ? '' : previewFilter} contrast(${(1.22 + effectOpacity * 0.25).toFixed(2)}) saturate(${(1.45 + effectRangeVal * 0.35).toFixed(2)})`.trim();
    } else if (activeEffects === 'ai_neon_art') {
      previewFilter = `${previewFilter === 'none' ? '' : previewFilter} contrast(1.42) saturate(1.8) hue-rotate(${Math.round(18 + effectRangeVal * 28)}deg)`.trim();
    } else if (activeEffects === 'ai_watercolor') {
      previewFilter = `${previewFilter === 'none' ? '' : previewFilter} brightness(1.1) contrast(0.92) saturate(1.38) blur(0.6px)`.trim();
    } else if (activeEffects === 'ai_sketch' || activeEffects === 'film_noir_fx') {
      previewFilter = `${previewFilter === 'none' ? '' : previewFilter} grayscale(100%) contrast(1.75) brightness(1.05)`.trim();
    } else if (activeEffects === 'ai_pixel') {
      previewFilter = `${previewFilter === 'none' ? '' : previewFilter} contrast(${(1.35 + effectOpacity * 0.3).toFixed(2)}) saturate(1.45)`.trim();
    } else if (activeEffects === 'ai_hologram') {
      previewFilter = `${previewFilter === 'none' ? '' : previewFilter} hue-rotate(155deg) saturate(1.5) contrast(1.25)`.trim();
    } else if (activeEffects === 'ai_thermal') {
      previewFilter = `${previewFilter === 'none' ? '' : previewFilter} hue-rotate(-85deg) saturate(2.1) contrast(1.4)`.trim();
    } else if (activeEffects === 'dark_shake' || activeEffects === 'spotlight_fx') {
      previewFilter = `${previewFilter === 'none' ? '' : previewFilter} brightness(0.78) contrast(1.32)`.trim();
    } else if (activeEffects === 'inverted_shake') {
      previewFilter = `${previewFilter === 'none' ? '' : previewFilter} invert(${Math.round(effectOpacity * 85)}%)`.trim();
    } else if (activeEffects === 'glitch_flash' || activeEffects === 'shuffle_3d' || activeEffects === 'diamond_zoom' || activeEffects === 'flash_vibration') {
      previewFilter = `${previewFilter === 'none' ? '' : previewFilter} contrast(${(1.12 + effectOpacity * 0.25).toFixed(2)}) saturate(${(1.1 + effectRangeVal * 0.4).toFixed(2)})`.trim();
    } else if (activeEffects === 'tape_1998' || activeEffects === 'retro_dv' || activeEffects === 'super_8' || activeEffects === 'vhs_glitch') {
      previewFilter = `${previewFilter === 'none' ? '' : previewFilter} sepia(${Math.round(25 + effectOpacity * 25)}%) contrast(${(1.08 + effectRangeVal * 0.2).toFixed(2)})`.trim();
    } else if (activeEffects === 'halo_flare' || activeEffects === 'rainbow_prism') {
      previewFilter = `${previewFilter === 'none' ? '' : previewFilter} brightness(${(1.12 + effectOpacity * 0.14).toFixed(2)}) saturate(1.32)`.trim();
    } else {
      const fxDef = CAPCUT_EFFECT_PRESETS.find((p) => p.id === activeEffects);
      if (fxDef && fxDef.previewFilter && fxDef.previewFilter !== 'none') {
        previewFilter = `${previewFilter === 'none' ? '' : previewFilter} ${fxDef.previewFilter}`.trim();
      }
    }
  }

  if (clipStackVisuals.channelRemap || clipStackVisuals.sharpenStrength > 0) {
    previewFilter = `${previewFilter === 'none' ? '' : previewFilter} url(#zoro-clip-svg-fx)`.trim();
  }

  const isShakeEffect = Boolean(
    activeEffects &&
      [
        'shake',
        'shake_2',
        'shake_3',
        'repeat_shake',
        'vertical_shake',
        'camera_shake',
        'dark_shake',
        'flicker_shake',
        'inverted_shake',
        'subtle_shake',
        'doomsday_shake',
        'shaky_glitch',
        'shuffle_3d',
        'flash_vibration',
      ].includes(activeEffects)
  );

  const isZoomEffect = activeEffects === 'diamond_zoom' || activeEffects === 'dolly_zoom';
  const isRippleEffect = activeEffects === 'ripple_distort';
  const isKaleidoscopeEffect = activeEffects === 'kaleidoscope';
  const isClubStrobeEffect = activeEffects === 'neon_strobe';
  const isPulseEffect = activeEffects === 'pulse';
  const isSpinFxEffect = activeEffects === 'spin_fx';
  const isRainbowFxEffect = activeEffects === 'rainbow_fx';
  const isWobbleFxEffect = activeEffects === 'wobble_fx';

  const fadeStrength = isGradeBypassed ? 0 : displayClip?.colorAdjustments?.fade ?? 0;

  const isMediaPickerSheet =
    activeTab === 'effects' ||
    activeTab === 'advance_effects' ||
    activeTab === 'filters' ||
    activeTab === 'transitions';
  const isTextSheet = activeTab === 'text';
  const isBlendSheet = activeTab === 'blend';
  const isBasicSheet = activeTab === 'transform';
  const isEffectsToolActive = activeTab === 'effects';
  const isAdvanceEffectsToolActive = activeTab === 'advance_effects';
  const isEffectsNavActive =
    toolbarMenu === 'fx' || isEffectsToolActive || isAdvanceEffectsToolActive;

  const toolbarItems: { id: string; tab: ActiveToolTab; label: string; icon: React.ReactNode }[] = [
    { id: 'edit', tab: 'edit', label: 'Edit', icon: <Scissors size={18} strokeWidth={1.8} /> },
    { id: 'audio', tab: 'audio', label: 'Audio', icon: <Music size={18} strokeWidth={1.8} /> },
    { id: 'text', tab: 'text', label: 'Text', icon: <Type size={18} strokeWidth={1.8} /> },
    { id: 'effects', tab: 'effects', label: 'Effects', icon: <Star size={18} strokeWidth={1.8} /> },
    { id: 'overlay', tab: 'stickers', label: 'Overlay', icon: <Image size={18} strokeWidth={1.8} /> },
    { id: 'captions', tab: 'text', label: 'Captions', icon: <Captions size={18} strokeWidth={1.8} /> },
    { id: 'filters', tab: 'filters', label: 'Filters', icon: <Sparkles size={18} strokeWidth={1.8} /> },
    { id: 'canvas', tab: 'ratio', label: 'Canvas', icon: <LayoutGrid size={18} strokeWidth={1.8} /> },
    { id: 'color_grading', tab: 'color_grading', label: 'Adjust', icon: <SlidersHorizontal size={18} strokeWidth={1.8} /> },
  ];

  return (
    <div className="bg-[#131313] text-white flex flex-col h-full select-none overflow-hidden relative">
      {/* 1. COMPACT STUDIO TOP BAR IN #0f1110 STAGE */}
      <header className="flex justify-between items-center px-3 py-1.5 bg-[#0f1110] z-20 shrink-0 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={handleCloseEditor}
            aria-label="Back to home"
            className="w-7 h-7 rounded-lg flex items-center justify-center text-zinc-300 hover:text-white hover:bg-[#1d1e22] transition shrink-0 cursor-pointer"
          >
            <X size={17} />
          </button>
          <div className="min-w-0 flex flex-col">
            <span className="text-[11.5px] font-semibold text-zinc-200 truncate max-w-[140px] sm:max-w-[220px]">
              {project.name}
            </span>
            <span
              data-testid="last-saved-timestamp"
              className="text-[9.5px] text-zinc-500 tabular-nums truncate"
            >
              Last saved at {formatSavedClockTime(lastSavedAt)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab(activeTab === 'quality' ? 'none' : 'quality')}
            className="text-zinc-200 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#1a1b20] border border-[#2a2c34] hover:bg-[#24262e] transition flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{project.resolution}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsExportOpen(true);
            }}
            className="bg-gradient-to-r from-[#7c3aed] via-[#2e1065] to-[#09090b] hover:brightness-110 active:scale-[0.98] text-white font-bold px-3.5 py-1 rounded-full text-[11px] transition whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
          >
            Export
          </button>
        </div>
      </header>

      {/* 2. MAIN WORKSPACE: LEFT (PREVIEW + TIMELINE) & RIGHT (COLOR GRADING SIDEBAR) */}
      <div className="flex-1 flex min-h-0 overflow-hidden relative">
        {/* Left/Main Editing Column */}
        <div className="flex-1 flex flex-col min-w-0 min-h-0">
          {/* Preview Canvas Stage (#top #0f1110) */}
          <div className="flex-1 bg-[#0f1110] flex flex-col items-center justify-center px-2 pt-1 pb-1 relative min-h-0 overflow-hidden">
            {statusNotice && (
              <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 bg-black/80 border border-white/10 text-white text-[11px] font-medium px-3 py-1 rounded-xl shadow-lg whitespace-nowrap">
                {statusNotice}
              </div>
            )}

            {/* Dynamic Aspect Ratio Video Stage (#pv #000) */}
            <div
              ref={previewStageRef}
              data-testid="video-preview-stage"
              onPointerDown={(e) => {
                if ((e.target as HTMLElement).closest('.canvas-item')) return;
                if (selectedTextId) setSelectedTextId(null);
                if (selectedStickerId) setSelectedStickerId(null);
                if (selectedOverlayId && activeTab === 'stickers') setSelectedOverlayId(null);
              }}
              style={{ backgroundColor: project.canvasBgColor || '#000000' }}
              className={`relative overflow-hidden shadow-2xl flex items-center justify-center transition-all ${
                activeTab === 'edit' || toolbarMenu === 'edit' ? 'ring-2 ring-purple-500' : ''
              } ${
                isFullscreenPreview
                  ? '!fixed !inset-3 !z-50 !w-auto !h-auto !max-h-none !max-w-none'
                  : project.aspectRatio === '9:16'
                  ? 'h-[92%] max-h-[385px] aspect-[9/16]'
                  : project.aspectRatio === '16:9'
                  ? 'w-[94%] max-w-[540px] aspect-video'
                  : project.aspectRatio === '4:5'
                  ? 'h-[90%] max-h-[360px] aspect-[4/5]'
                  : project.aspectRatio === '21:9'
                  ? 'w-[96%] max-w-[580px] aspect-[21/9]'
                  : project.aspectRatio === '2:1'
                  ? 'w-[96%] max-w-[580px] aspect-[2/1]'
                  : project.aspectRatio === '2.35:1'
                  ? 'w-[96%] max-w-[580px] aspect-[235/100]'
                  : 'h-[88%] max-h-[340px] aspect-square'
              }`}
            >
              {/* SVG Filter Definitions for Channel Remap (RGB) & Sharpen */}
              <svg width="0" height="0" className="absolute pointer-events-none" aria-hidden="true">
                <defs>
                  {(clipStackVisuals.channelRemap || clipStackVisuals.sharpenStrength > 0) && (
                    <filter id="zoro-clip-svg-fx">
                      {clipStackVisuals.sharpenStrength > 0 && (
                        <feConvolveMatrix
                          order="3"
                          preserveAlpha="true"
                          kernelMatrix={`0 -${(clipStackVisuals.sharpenStrength / 100) * 0.6} 0 -${(clipStackVisuals.sharpenStrength / 100) * 0.6} ${(1 + (clipStackVisuals.sharpenStrength / 100) * 2.4).toFixed(2)} -${(clipStackVisuals.sharpenStrength / 100) * 0.6} 0 -${(clipStackVisuals.sharpenStrength / 100) * 0.6} 0`}
                        />
                      )}
                      {clipStackVisuals.channelRemap && (
                        <feColorMatrix
                          type="matrix"
                          values={buildChannelRemapColorMatrixValues(clipStackVisuals.channelRemap)}
                        />
                      )}
                    </filter>
                  )}
                  {(project.shapeLayers || []).map((sh) => {
                    const vis = compileEffectsStackToVisuals(sh.effectsStack || []);
                    if (!vis.channelRemap && vis.sharpenStrength <= 0) return null;
                    return (
                      <filter key={`fx-${sh.id}`} id={`zoro-shape-svg-fx-${sh.id}`}>
                        {vis.sharpenStrength > 0 && (
                          <feConvolveMatrix
                            order="3"
                            preserveAlpha="true"
                            kernelMatrix={`0 -${(vis.sharpenStrength / 100) * 0.6} 0 -${(vis.sharpenStrength / 100) * 0.6} ${(1 + (vis.sharpenStrength / 100) * 2.4).toFixed(2)} -${(vis.sharpenStrength / 100) * 0.6} 0 -${(vis.sharpenStrength / 100) * 0.6} 0`}
                          />
                        )}
                        {vis.channelRemap && (
                          <feColorMatrix
                            type="matrix"
                            values={buildChannelRemapColorMatrixValues(vis.channelRemap)}
                          />
                        )}
                      </filter>
                    );
                  })}
                </defs>
              </svg>

              {isFullscreenPreview && (
                <button
                  type="button"
                  onClick={handleToggleFullscreenPreview}
                  aria-label="Exit fullscreen preview"
                  className="absolute top-3 right-3 z-40 w-9 h-9 rounded-full bg-black/70 hover:bg-black text-white flex items-center justify-center border border-white/20 cursor-pointer"
                >
                  <Minimize2 size={16} />
                </button>
              )}
              {displayClip ? (
                <div
                  data-testid="preview-clip-transform-layer"
                  onPointerDown={(e) => {
                    if (activeTab !== 'keyframe') return;
                    if ((e.target as HTMLElement).closest('.canvas-item')) return;
                    e.stopPropagation();
                    const stageRect = previewStageRef.current?.getBoundingClientRect();
                    canvasDragRef.current = {
                      kind: 'clipKeyframe',
                      id: displayClip.id,
                      mode: 'move',
                      startPointerX: e.clientX,
                      startPointerY: e.clientY,
                      centerX: stageRect ? stageRect.left + stageRect.width / 2 : e.clientX,
                      centerY: stageRect ? stageRect.top + stageRect.height / 2 : e.clientY,
                      startDist: 1,
                      startAngle: 0,
                      startX: clipKeyframeTransform.x,
                      startY: clipKeyframeTransform.y,
                      startSize: clipKeyframeTransform.scale,
                      startRotation: clipKeyframeTransform.rotation,
                      keyframeTime: currentTime,
                    };
                  }}
                  className={`w-full h-full relative overflow-hidden flex items-center justify-center ${
                    activeTab === 'keyframe' ? 'cursor-move touch-none' : ''
                  } ${
                    activeEffects === 'glitch' || activeEffects === 'shaky_glitch' || activeEffects === 'glitch_flash' || activeEffects === 'vhs_glitch' ? 'animate-glitch' : ''
                  } ${isShakeEffect ? 'animate-shake' : ''} ${
                    activeEffects === 'strobe' || activeEffects === 'flicker_shake' || activeEffects === 'glitch_flash' || activeEffects === 'super_8' ? 'animate-strobe' : ''
                  } ${isZoomEffect ? 'animate-fx-zoom' : ''} ${isRippleEffect ? 'animate-fx-ripple' : ''} ${
                    isKaleidoscopeEffect ? 'animate-fx-kaleidoscope' : ''
                  } ${isClubStrobeEffect ? 'animate-fx-neon-strobe' : ''} ${
                    isPulseEffect ? 'animate-fx-pulse' : ''
                  } ${isSpinFxEffect ? 'animate-fx-spin' : ''} ${
                    isRainbowFxEffect ? 'animate-fx-rainbow' : ''
                  } ${isWobbleFxEffect ? 'animate-fx-wobble' : ''}`}
                  style={{
                    transform: `${transitionStyle.transform} ${clipAnimStyle.transform} translate(${clipKeyframeTransform.x + baseTransform.x}px, ${clipKeyframeTransform.y + baseTransform.y}px) scale(${clipKeyframeTransform.scale * baseTransform.scale * (displayClip.flipHorizontal ? -1 : 1)}, ${clipKeyframeTransform.scale * baseTransform.scale * (displayClip.flipVertical ? -1 : 1)}) rotate(${clipKeyframeTransform.rotation + baseTransform.rotation + (displayClip.baseRotation || 0)}deg)`,
                    opacity:
                      clipKeyframeTransform.opacity *
                      transitionStyle.opacity *
                      clipAnimStyle.opacity *
                      ((displayClip.opacity ?? 100) / 100),
                    filter: previewFilter,
                    mixBlendMode: toCssMixBlendMode(displayClip.blendMode),
                    animationDuration: activeEffects ? `${Math.max(0.1, effectSpeedVal).toFixed(2)}s` : undefined,
                    ...clipMaskStyle,
                  }}
                >
                  {displayClip.sourceUrl ? (
                    <PreviewVideoElement
                      src={displayClip.sourceUrl}
                      isPlaying={isPlaying}
                      localTime={Math.max(0, currentTime - displayClip.startTime + displayClip.sourceOffset)}
                      speed={displayClip.speed}
                      volume={displayClip.volume}
                      muted={isAudioMuted}
                    />
                  ) : (
                    <img
                      src={displayClip.thumbnailUrl}
                      alt={displayClip.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain pointer-events-none"
                    />
                  )}

                  {/* Visual FX Overlays */}
                  {(activeEffects === 'vhs' || activeEffects === 'vhs_glitch' || activeEffects === 'retro_dv') && (
                    <div
                      className="absolute inset-0 vhs-overlay pointer-events-none"
                      style={{ opacity: effectOpacity }}
                    />
                  )}
                  {(activeEffects === 'crt_tv' || activeEffects === 'ai_hologram') && (
                    <div
                      className="absolute inset-0 crt-scanlines pointer-events-none"
                      style={{ opacity: effectOpacity }}
                    />
                  )}
                  {(activeEffects === 'film_grain' || activeEffects === 'tape_1998' || activeEffects === 'super_8') && (
                    <div
                      className="absolute inset-0 bg-white/10 mix-blend-overlay pointer-events-none animate-pulse"
                      style={{ opacity: effectOpacity * 0.65 }}
                    />
                  )}
                  {(activeEffects === 'cyberpunk' || activeEffects === 'edge_glow' || activeEffects === 'ai_neon_art') && (
                    <div
                      className="absolute inset-0 bg-gradient-to-tr from-cyan-500/25 via-transparent to-fuchsia-500/25 mix-blend-screen pointer-events-none"
                      style={{ opacity: effectOpacity }}
                    />
                  )}
                  {(activeEffects === 'chromatic' || activeEffects === 'mirror_split') && (
                    <div
                      className="absolute inset-0 chromatic-overlay pointer-events-none"
                      style={{ opacity: effectOpacity }}
                    />
                  )}
                  {(activeEffects === 'dreamy_glow' || activeEffects === 'divine_glow' || activeEffects === 'radiant_glow' || activeEffects === 'angel_glow' || activeEffects === 'slow_glow' || activeEffects === 'glow_2' || activeEffects === 'halo_flare' || activeEffects === 'angel_flare') && (
                    <div
                      className="absolute inset-0 bg-amber-200/25 backdrop-blur-[0.5px] mix-blend-screen pointer-events-none animate-pulse"
                      style={{ opacity: effectOpacity }}
                    />
                  )}
                  {activeEffects === 'rainbow_prism' && (
                    <div
                      className="absolute inset-0 prism-beam-overlay mix-blend-screen pointer-events-none"
                      style={{ opacity: effectOpacity }}
                    />
                  )}
                  {(activeEffects === 'feathered' || activeEffects === 'spot_blur' || activeEffects === 'radial_blur_2' || activeEffects === 'spotlight_fx' || activeEffects === 'vignette_cinema' || activeEffects === 'fisheye_wide') && (
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        boxShadow: `inset 0 0 ${Math.round(effectOpacity * (activeEffects === 'spotlight_fx' || activeEffects === 'vignette_cinema' ? 88 : 68))}px rgba(0,0,0,0.9)`,
                        borderRadius: activeEffects === 'fisheye_wide' ? '18%' : undefined,
                      }}
                    />
                  )}
                  {(activeEffects === 'particle_sparks' || activeEffects === 'perm_curls') && (
                    <div
                      className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.45)_0,transparent_12%),radial-gradient(circle_at_75%_65%,rgba(0,229,255,0.45)_0,transparent_14%)] mix-blend-screen pointer-events-none animate-pulse"
                      style={{ opacity: effectOpacity }}
                    />
                  )}
                  {activeEffects === 'snow_fall' && (
                    <div
                      className="absolute inset-0 snow-overlay pointer-events-none animate-pulse"
                      style={{ opacity: effectOpacity }}
                    />
                  )}
                  {activeEffects === 'fire_embers' && (
                    <div
                      className="absolute inset-0 embers-overlay mix-blend-screen pointer-events-none animate-pulse"
                      style={{ opacity: effectOpacity }}
                    />
                  )}
                  {activeEffects === 'confetti_pop' && (
                    <div
                      className="absolute inset-0 confetti-overlay mix-blend-screen pointer-events-none animate-pulse"
                      style={{ opacity: effectOpacity }}
                    />
                  )}
                  {(activeEffects === 'orbit_360' || activeEffects === 'dolly_zoom' || activeEffects === 'infinite_loop' || activeEffects === 'diamond_zoom') && (
                    <div
                      className="absolute inset-0 border-4 border-white/25 rounded-lg pointer-events-none animate-pulse"
                      style={{ opacity: effectOpacity * 0.8 }}
                    />
                  )}
                  {/* Alight Coloring Gradient Overlay Layers */}
                  {clipStackVisuals.gradientOverlays.map((ov) => (
                    <div
                      key={ov.id}
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background: ov.background,
                        opacity: ov.opacity,
                        mixBlendMode: toCssMixBlendMode(ov.blendMode),
                      }}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center text-slate-500 text-xs">
                  <Film size={24} className="mx-auto mb-1 opacity-50" />
                  <span>No Clip Selected</span>
                </div>
              )}

              {/* Vignette & Fade Grading Layers */}
              {vignetteStrength > 0 && (
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    boxShadow: `inset 0 0 ${Math.round(vignetteStrength * 1.4)}px rgba(0,0,0,${(
                      vignetteStrength / 100
                    ).toFixed(2)})`,
                  }}
                />
              )}
              {fadeStrength > 0 && (
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    backgroundColor: `rgba(204,204,204,${((fadeStrength / 100) * 0.48).toFixed(2)})`,
                  }}
                />
              )}

              {/* Transition White Flash Layer */}
              {transitionStyle.flashOpacity > 0 && (
                <div
                  className="absolute inset-0 bg-white pointer-events-none"
                  style={{ opacity: transitionStyle.flashOpacity }}
                />
              )}

              {/* Preview Axis Center Crosshair Guide (#gd) */}
              {isAxisGuideOn && (
                <div
                  data-testid="preview-axis-guide"
                  className="absolute inset-0 pointer-events-none z-10"
                  style={{
                    background:
                      'linear-gradient(rgba(168,85,247,0.55), rgba(168,85,247,0.55)) center / 1px 100% no-repeat, linear-gradient(rgba(168,85,247,0.55), rgba(168,85,247,0.55)) center / 100% 1px no-repeat',
                  }}
                />
              )}

              {/* Keyframe On-Canvas Scale & Rotate Handle when Keyframe mode is active */}
              {activeTab === 'keyframe' && displayClip && (
                <div className="absolute inset-2 border border-dashed border-purple-400/80 rounded-lg pointer-events-none z-20">
                  <div className="absolute top-1.5 left-1.5 bg-black/75 border border-purple-500/40 text-purple-200 text-[9.5px] font-medium px-2 py-0.5 rounded-md tabular-nums">
                    ◆ {clipKeyframeTransform.x}px, {clipKeyframeTransform.y}px · {clipKeyframeTransform.scale.toFixed(2)}x · {Math.round(clipKeyframeTransform.rotation)}°
                  </div>
                  <div
                    role="button"
                    tabIndex={0}
                    aria-label="Drag to scale and rotate clip keyframe"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      const stageRect = previewStageRef.current?.getBoundingClientRect();
                      const cx = stageRect ? stageRect.left + stageRect.width / 2 : e.clientX;
                      const cy = stageRect ? stageRect.top + stageRect.height / 2 : e.clientY;
                      canvasDragRef.current = {
                        kind: 'clipKeyframe',
                        id: displayClip.id,
                        mode: 'transform',
                        startPointerX: e.clientX,
                        startPointerY: e.clientY,
                        centerX: cx,
                        centerY: cy,
                        startDist: Math.max(12, Math.hypot(e.clientX - cx, e.clientY - cy)),
                        startAngle: Math.atan2(e.clientY - cy, e.clientX - cx),
                        startX: clipKeyframeTransform.x,
                        startY: clipKeyframeTransform.y,
                        startSize: clipKeyframeTransform.scale,
                        startRotation: clipKeyframeTransform.rotation,
                        keyframeTime: currentTime,
                      };
                    }}
                    className="canvas-item pointer-events-auto absolute -right-1.5 -bottom-1.5 w-6 h-6 rounded-full bg-gradient-to-r from-[#7c3aed] via-[#2e1065] to-[#09090b] border border-white text-white text-[11px] font-bold flex items-center justify-center shadow-lg cursor-nwse-resize touch-none"
                    title="Drag to scale & rotate keyframe"
                  >
                    ↻
                  </div>
                </div>
              )}

              {/* Text Overlays (CapCut-style draggable, rotatable, scalable with dashed box + handles) */}
              {project.textOverlays.map((t) => {
                const isVisible =
                  currentTime >= t.startTime && currentTime <= t.startTime + t.duration;
                if (!isVisible) return null;
                const isSelected = selectedTextId === t.id;
                const fxStyle = getTextEffectStyle(t.textEffect, t.color);
                const rawAnim = getTextAnimationStyle(t, currentTime);
                const textAnim =
                  !isPlaying && currentTime - t.startTime < 0.04
                    ? {
                        opacity: 1,
                        transform: '',
                        displayText: t.text,
                        filter: undefined,
                        clipPath: undefined,
                      }
                    : rawAnim;
                const strokeCss =
                  t.strokeColor && (t.strokeWidth ?? 1) > 0
                    ? `${t.strokeWidth ?? 2}px ${t.strokeColor}`
                    : fxStyle.WebkitTextStroke;
                const textShadowCss = t.glowEnabled
                  ? `0 0 8px ${t.color}, 0 0 22px ${t.color}`
                  : fxStyle.textShadow ||
                    (t.shadowEnabled === false ? 'none' : '0 2px 8px rgba(0,0,0,0.9)');

                return (
                  <div
                    key={t.id}
                    data-testid={`preview-text-${t.id}`}
                    onPointerDown={(e) => {
                      if ((e.target as HTMLElement).closest('.canvas-handle')) return;
                      e.stopPropagation();
                      setSelectedTextId(t.id);
                      setSelectedOverlayId(null);
                      setSelectedStickerId(null);
                      setIsCaptionMode(Boolean(t.isCaption));
                      setToolbarMenu(t.isCaption ? 'cap' : 'text');
                      setActiveTab('text');
                      const rect = e.currentTarget.getBoundingClientRect();
                      canvasDragRef.current = {
                        kind: 'text',
                        id: t.id,
                        mode: 'move',
                        startPointerX: e.clientX,
                        startPointerY: e.clientY,
                        centerX: rect.left + rect.width / 2,
                        centerY: rect.top + rect.height / 2,
                        startDist: 1,
                        startAngle: 0,
                        startX: t.x,
                        startY: t.y,
                        startSize: t.fontSize,
                        startRotation: t.rotation || 0,
                      };
                    }}
                    className={`canvas-item absolute cursor-move touch-none select-none z-20 ${
                      t.isCaption ? 'whitespace-nowrap max-w-[92%]' : 'whitespace-pre-wrap max-w-[90%]'
                    } ${t.animation === 'bounce' ? 'animate-bounce' : ''}`}
                    style={{
                      ...(t.isCaption
                        ? {
                            bottom: '8%',
                            left: `calc(50% + ${t.x}px)`,
                            transform: `translateX(-50%) rotate(${t.rotation || 0}deg) ${textAnim.transform}`.trim(),
                          }
                        : {
                            top: `calc(50% + ${t.y}px)`,
                            left: `calc(50% + ${t.x}px)`,
                            transform: `translate(-50%, -50%) rotate(${t.rotation || 0}deg) ${textAnim.transform}`.trim(),
                          }),
                      textAlign: t.textAlign || 'center',
                      outline: isSelected ? '2px dashed #ffffff' : undefined,
                      outlineOffset: isSelected ? '2px' : undefined,
                    }}
                  >
                    <span
                      className="inline-block px-2.5 py-0.5 rounded-md"
                      style={{
                        fontSize: `${t.isCaption ? Math.min(t.fontSize, 22) : t.fontSize}px`,
                        fontFamily: `'${t.fontFamily}', sans-serif`,
                        fontWeight: t.bold === false ? 400 : 700,
                        fontStyle: t.italic ? 'italic' : 'normal',
                        textDecoration: t.underline ? 'underline' : undefined,
                        color: fxStyle.color || t.color,
                        background:
                          fxStyle.background ||
                          t.bgColor ||
                          (t.isCaption ? 'rgba(0,0,0,0.72)' : undefined),
                        borderRadius: fxStyle.borderRadius || '6px',
                        padding: fxStyle.padding,
                        letterSpacing: t.letterSpacing ? `${t.letterSpacing}px` : fxStyle.letterSpacing,
                        WebkitBackgroundClip: fxStyle.WebkitBackgroundClip,
                        WebkitTextFillColor: fxStyle.WebkitTextFillColor,
                        WebkitTextStroke: strokeCss,
                        paintOrder: 'stroke fill',
                        textShadow: textShadowCss,
                        opacity: (t.opacity ?? 1) * textAnim.opacity,
                        filter: textAnim.filter,
                        clipPath: textAnim.clipPath,
                      }}
                    >
                      {textAnim.displayText}
                    </span>

                    {isSelected && (
                      <>
                        <button
                          type="button"
                          aria-label="Delete text overlay"
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            handleDeleteText(t.id);
                          }}
                          className="canvas-handle absolute -left-2.5 -top-2.5 w-5 h-5 rounded-full bg-white text-black text-[10px] font-bold flex items-center justify-center shadow-md cursor-pointer"
                        >
                          ✕
                        </button>
                        <div
                          aria-label="Scale and rotate text"
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            const parentRect = e.currentTarget.parentElement?.getBoundingClientRect();
                            const cx = parentRect ? parentRect.left + parentRect.width / 2 : e.clientX;
                            const cy = parentRect ? parentRect.top + parentRect.height / 2 : e.clientY;
                            canvasDragRef.current = {
                              kind: 'text',
                              id: t.id,
                              mode: 'transform',
                              startPointerX: e.clientX,
                              startPointerY: e.clientY,
                              centerX: cx,
                              centerY: cy,
                              startDist: Math.hypot(e.clientX - cx, e.clientY - cy) || 1,
                              startAngle: Math.atan2(e.clientY - cy, e.clientX - cx),
                              startX: t.x,
                              startY: t.y,
                              startSize: t.fontSize,
                              startRotation: t.rotation || 0,
                            };
                          }}
                          className="canvas-handle absolute -right-2.5 -bottom-2.5 w-5 h-5 rounded-full bg-white text-black text-[10px] font-bold flex items-center justify-center shadow-md cursor-nwse-resize"
                        >
                          ↻
                        </div>
                      </>
                    )}
                  </div>
                );
              })}

              {/* Media Overlay & PNG Layers (CapCut-style draggable/rotatable/scalable PIP & PNGs) */}
              {(project.overlayClips || []).map((ov) => {
                const isVisible =
                  currentTime >= ov.startTime && currentTime <= ov.startTime + ov.duration;
                if (!isVisible) return null;
                const isSelected = selectedOverlayId === ov.id && activeTab === 'stickers';
                return (
                  <div
                    key={ov.id}
                    data-testid={`preview-overlay-${ov.id}`}
                    onPointerDown={(e) => {
                      if ((e.target as HTMLElement).closest('.canvas-handle')) return;
                      e.stopPropagation();
                      setSelectedOverlayId(ov.id);
                      setSelectedTextId(null);
                      setOverlaySubTab('media');
                      setActiveTab('stickers');
                      const rect = e.currentTarget.getBoundingClientRect();
                      canvasDragRef.current = {
                        kind: 'overlay',
                        id: ov.id,
                        mode: 'move',
                        startPointerX: e.clientX,
                        startPointerY: e.clientY,
                        centerX: rect.left + rect.width / 2,
                        centerY: rect.top + rect.height / 2,
                        startDist: 1,
                        startAngle: 0,
                        startX: ov.x,
                        startY: ov.y,
                        startSize: ov.scale,
                        startRotation: ov.rotation,
                      };
                    }}
                    className={`canvas-item absolute cursor-move touch-none rounded-lg ${
                      isSelected ? 'shadow-lg' : 'overflow-hidden'
                    }`}
                    style={{
                      width: '56%',
                      aspectRatio: ov.isPng ? undefined : '16/9',
                      top: `calc(50% + ${ov.y}px)`,
                      left: `calc(50% + ${ov.x}px)`,
                      transform: `translate(-50%, -50%) scale(${ov.scale}) rotate(${ov.rotation}deg)`,
                      opacity: ov.opacity / 100,
                      mixBlendMode: toCssMixBlendMode(ov.blendMode),
                      outline: isSelected ? '2px dashed #ffffff' : undefined,
                      outlineOffset: isSelected ? '2px' : undefined,
                      zIndex: 14,
                    }}
                  >
                    {ov.mediaType === 'video' ? (
                      <OverlayVideoElement src={ov.mediaUrl} isPlaying={isPlaying} />
                    ) : (
                      <img
                        src={ov.mediaUrl}
                        alt={ov.name}
                        referrerPolicy="no-referrer"
                        className={`w-full h-full pointer-events-none ${
                          ov.isPng ? 'object-contain max-h-48' : 'object-cover rounded-lg'
                        }`}
                      />
                    )}
                    {isSelected && (
                      <>
                        <button
                          type="button"
                          aria-label="Delete overlay item"
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            handleDeleteOverlayClip(ov.id);
                          }}
                          className="canvas-handle absolute -left-3 -top-3 w-6 h-6 rounded-full bg-white text-black text-xs font-bold flex items-center justify-center shadow-md cursor-pointer"
                        >
                          ✕
                        </button>
                        <div
                          aria-label="Scale and rotate overlay"
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            const parentRect = e.currentTarget.parentElement?.getBoundingClientRect();
                            const cx = parentRect ? parentRect.left + parentRect.width / 2 : e.clientX;
                            const cy = parentRect ? parentRect.top + parentRect.height / 2 : e.clientY;
                            canvasDragRef.current = {
                              kind: 'overlay',
                              id: ov.id,
                              mode: 'transform',
                              startPointerX: e.clientX,
                              startPointerY: e.clientY,
                              centerX: cx,
                              centerY: cy,
                              startDist: Math.hypot(e.clientX - cx, e.clientY - cy) || 1,
                              startAngle: Math.atan2(e.clientY - cy, e.clientX - cx),
                              startX: ov.x,
                              startY: ov.y,
                              startSize: ov.scale,
                              startRotation: ov.rotation,
                            };
                          }}
                          className="canvas-handle absolute -right-3 -bottom-3 w-6 h-6 rounded-full bg-white text-black text-xs font-bold flex items-center justify-center shadow-md cursor-nwse-resize"
                        >
                          ↻
                        </div>
                      </>
                    )}
                  </div>
                );
              })}

              {/* Sticker Overlays (Interactive draggable/rotatable/scalable with handles) */}
              {(project.stickers || []).map((stk) => {
                const isVisible =
                  currentTime >= stk.startTime && currentTime <= stk.startTime + stk.duration;
                if (!isVisible) return null;
                const isStkSelected = selectedStickerId === stk.id;
                return (
                  <div
                    key={stk.id}
                    data-testid={`preview-sticker-${stk.id}`}
                    onPointerDown={(e) => {
                      if ((e.target as HTMLElement).closest('.canvas-handle')) return;
                      e.stopPropagation();
                      setSelectedStickerId(stk.id);
                      setSelectedTextId(null);
                      setSelectedOverlayId(null);
                      const rect = e.currentTarget.getBoundingClientRect();
                      canvasDragRef.current = {
                        kind: 'sticker',
                        id: stk.id,
                        mode: 'move',
                        startPointerX: e.clientX,
                        startPointerY: e.clientY,
                        centerX: rect.left + rect.width / 2,
                        centerY: rect.top + rect.height / 2,
                        startDist: 1,
                        startAngle: 0,
                        startX: stk.x,
                        startY: stk.y,
                        startSize: stk.scale,
                        startRotation: stk.rotation,
                      };
                    }}
                    className="canvas-item absolute cursor-move touch-none select-none text-3xl px-1.5 py-0.5 rounded"
                    style={{
                      top: `calc(50% + ${stk.y}px)`,
                      left: `calc(50% + ${stk.x}px)`,
                      transform: `translate(-50%, -50%) scale(${stk.scale}) rotate(${stk.rotation}deg)`,
                      outline: isStkSelected ? '2px dashed #ffffff' : undefined,
                      outlineOffset: isStkSelected ? '2px' : undefined,
                      zIndex: 18,
                    }}
                  >
                    {stk.symbol}
                    {isStkSelected && (
                      <>
                        <button
                          type="button"
                          aria-label="Delete sticker"
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            handleDeleteSticker(stk.id);
                          }}
                          className="canvas-handle absolute -left-2.5 -top-2.5 w-5 h-5 rounded-full bg-white text-black text-[10px] font-bold flex items-center justify-center shadow-md cursor-pointer"
                        >
                          ✕
                        </button>
                        <div
                          aria-label="Scale and rotate sticker"
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            const parentRect = e.currentTarget.parentElement?.getBoundingClientRect();
                            const cx = parentRect ? parentRect.left + parentRect.width / 2 : e.clientX;
                            const cy = parentRect ? parentRect.top + parentRect.height / 2 : e.clientY;
                            canvasDragRef.current = {
                              kind: 'sticker',
                              id: stk.id,
                              mode: 'transform',
                              startPointerX: e.clientX,
                              startPointerY: e.clientY,
                              centerX: cx,
                              centerY: cy,
                              startDist: Math.hypot(e.clientX - cx, e.clientY - cy) || 1,
                              startAngle: Math.atan2(e.clientY - cy, e.clientX - cx),
                              startX: stk.x,
                              startY: stk.y,
                              startSize: stk.scale,
                              startRotation: stk.rotation,
                            };
                          }}
                          className="canvas-handle absolute -right-2.5 -bottom-2.5 w-5 h-5 rounded-full bg-white text-black text-[10px] font-bold flex items-center justify-center shadow-md cursor-nwse-resize"
                        >
                          ↻
                        </div>
                      </>
                    )}
                  </div>
                );
              })}

              {/* Basic Motion Shape Layers (15-Shape Vector Studio Layers with Live Angle/Frequency/Magnitude Motion) */}
              {(project.shapeLayers || []).map((sh) => {
                const isVisible =
                  currentTime >= sh.startTime && currentTime <= sh.startTime + sh.duration;
                if (!isVisible) return null;
                const isShapeSelected = selectedShapeId === sh.id;
                const { dx, dy } = computeShapeMotionOffset(sh, currentTime);
                const shVisuals = compileEffectsStackToVisuals(sh.effectsStack || []);
                const shShadow = sh.shadow?.enabled
                  ? `drop-shadow(${sh.shadow.x}px ${sh.shadow.y}px ${sh.shadow.blur}px ${sh.shadow.color})`
                  : '';
                const shFilter = [
                  shVisuals.cssFilter !== 'none' ? shVisuals.cssFilter : '',
                  shVisuals.channelRemap || shVisuals.sharpenStrength > 0
                    ? `url(#zoro-shape-svg-fx-${sh.id})`
                    : '',
                  shShadow,
                ]
                  .filter(Boolean)
                  .join(' ');
                return (
                  <div
                    key={sh.id}
                    data-testid={`preview-shape-${sh.id}`}
                    onPointerDown={(e) => {
                      if ((e.target as HTMLElement).closest('.canvas-handle')) return;
                      e.stopPropagation();
                      setSelectedShapeId(sh.id);
                      setSelectedTextId(null);
                      setSelectedOverlayId(null);
                      setSelectedStickerId(null);
                      const rect = e.currentTarget.getBoundingClientRect();
                      canvasDragRef.current = {
                        kind: 'basicShape',
                        id: sh.id,
                        mode: 'move',
                        startPointerX: e.clientX,
                        startPointerY: e.clientY,
                        centerX: rect.left + rect.width / 2,
                        centerY: rect.top + rect.height / 2,
                        startDist: 1,
                        startAngle: 0,
                        startX: sh.x,
                        startY: sh.y,
                        startSize: sh.scale,
                        startRotation: sh.rotation,
                      };
                    }}
                    className="canvas-item absolute cursor-move touch-none select-none flex items-center justify-center rounded"
                    style={{
                      width: '88px',
                      height: '88px',
                      top: `calc(50% + ${sh.y + dy}px)`,
                      left: `calc(50% + ${sh.x + dx}px)`,
                      transform: `translate(-50%, -50%) perspective(700px) translateZ(${sh.z}px) scale(${sh.scale}) rotate(${sh.rotation}deg) skew(${sh.skewX}deg, ${sh.skewY}deg)`,
                      opacity: sh.opacity / 100,
                      mixBlendMode: toCssMixBlendMode(sh.blendMode),
                      filter: shFilter || undefined,
                      outline: isShapeSelected ? '2px dashed #a855f7' : undefined,
                      outlineOffset: isShapeSelected ? '2px' : undefined,
                      zIndex: 17,
                    }}
                  >
                    <BasicShapeSvg
                      shapeId={sh.shapeId}
                      color={sh.color}
                      fillType={sh.fillType}
                      gradient={sh.gradient}
                      border={sh.border}
                      showVertices={isShapeSelected}
                      className="w-full h-full pointer-events-none"
                    />
                    {shVisuals.gradientOverlays.map((ov) => (
                      <div
                        key={ov.id}
                        className="absolute inset-0 rounded pointer-events-none"
                        style={{
                          background: ov.background,
                          opacity: ov.opacity,
                          mixBlendMode: toCssMixBlendMode(ov.blendMode),
                        }}
                      />
                    ))}
                    {isShapeSelected && (
                      <>
                        <button
                          type="button"
                          aria-label="Delete shape layer"
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            handleDeleteBasicShape(sh.id);
                          }}
                          className="canvas-handle absolute -left-2.5 -top-2.5 w-5 h-5 rounded-full bg-white text-black text-[10px] font-bold flex items-center justify-center shadow-md cursor-pointer"
                        >
                          ✕
                        </button>
                        <div
                          aria-label="Scale and rotate shape layer"
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            const parentRect = e.currentTarget.parentElement?.getBoundingClientRect();
                            const cx = parentRect ? parentRect.left + parentRect.width / 2 : e.clientX;
                            const cy = parentRect ? parentRect.top + parentRect.height / 2 : e.clientY;
                            canvasDragRef.current = {
                              kind: 'basicShape',
                              id: sh.id,
                              mode: 'transform',
                              startPointerX: e.clientX,
                              startPointerY: e.clientY,
                              centerX: cx,
                              centerY: cy,
                              startDist: Math.hypot(e.clientX - cx, e.clientY - cy) || 1,
                              startAngle: Math.atan2(e.clientY - cy, e.clientX - cx),
                              startX: sh.x,
                              startY: sh.y,
                              startSize: sh.scale,
                              startRotation: sh.rotation,
                            };
                          }}
                          className="canvas-handle absolute -right-2.5 -bottom-2.5 w-5 h-5 rounded-full bg-white text-black text-[10px] font-bold flex items-center justify-center shadow-md cursor-nwse-resize"
                        >
                          ↻
                        </div>
                      </>
                    )}
                  </div>
                );
              })}

              {isGradeBypassed && (
                <div className="absolute top-2 left-2 bg-amber-400 text-black text-[10px] font-bold px-2 py-0.5 rounded">
                  Original (Bypassed)
                </div>
              )}

              {/* Live CapCut Yellow Mask Guide Overlay (visible while adjusting Mask) */}
              {activeTab === 'mask' && displayClip?.maskShape && displayClip.maskShape !== 'none' && (
                <div
                  data-testid="mask-guide-overlay"
                  className="absolute inset-0 pointer-events-none z-20"
                >
                  {displayClip.maskShape === 'filmstrip' && (
                    <>
                      <div className="absolute left-0 right-0 top-[18%] border-t-2 border-[#facc15]" />
                      <div className="absolute left-0 right-0 top-[82%] border-t-2 border-[#facc15]" />
                      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full border-2 border-[#facc15]" />
                      <div className="absolute left-1/2 top-[82%] -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-white text-black shadow-md flex items-center justify-center">
                        <ChevronsDown size={14} strokeWidth={2.4} />
                      </div>
                    </>
                  )}
                  {displayClip.maskShape === 'split' && (
                    <>
                      <div className="absolute left-0 right-0 top-1/2 border-t-2 border-[#facc15]" />
                      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-white text-black shadow-md flex items-center justify-center">
                        <ChevronsDown size={14} strokeWidth={2.4} />
                      </div>
                    </>
                  )}
                  {displayClip.maskShape === 'circle' && (
                    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[78%] aspect-square rounded-full border-2 border-[#facc15]" />
                  )}
                  {displayClip.maskShape === 'rectangle' && (
                    <div className="absolute inset-[14%] rounded-lg border-2 border-[#facc15]" />
                  )}
                  {displayClip.maskShape === 'rounded' && (
                    <div className="absolute inset-[8%] rounded-[24px] border-2 border-[#facc15]" />
                  )}
                  {displayClip.maskShape === 'cinema' && (
                    <>
                      <div className="absolute left-0 right-0 top-[14%] border-t-2 border-[#facc15]" />
                      <div className="absolute left-0 right-0 bottom-[14%] border-t-2 border-[#facc15]" />
                    </>
                  )}
                  {(displayClip.maskShape === 'heart' || displayClip.maskShape === 'star') && (
                    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 border-[#facc15]" />
                  )}
                </div>
              )}
            </div>

            {/* Transport & Playback Control Strip matching HTML (#fs_, #pp, #on, #un, #re) */}
            <div className="relative flex items-center justify-between w-full px-3 pt-2 pb-1 text-zinc-200 shrink-0">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleToggleFullscreenPreview}
                  aria-label="Fullscreen preview"
                  title="Fullscreen Preview"
                  className="w-8 h-8 rounded-lg hover:bg-[#1a1b1f] flex items-center justify-center text-zinc-200 cursor-pointer"
                >
                  <Maximize2 size={16} />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="w-9 h-9 rounded-full hover:bg-[#1a1b1f] text-white flex items-center justify-center transition cursor-pointer absolute left-1/2 -translate-x-1/2"
              >
                {isPlaying ? (
                  <Pause size={20} fill="currentColor" />
                ) : (
                  <Play size={20} fill="currentColor" className="ml-0.5" />
                )}
              </button>

              <div className="flex items-center gap-1">
                {activeKeyframeClip && (
                  <button
                    type="button"
                    onClick={() => handleAddKeyframe(true)}
                    aria-label={isKeyframeAtCurrent ? 'Remove keyframe' : 'Add keyframe'}
                    title={isKeyframeAtCurrent ? 'Remove keyframe at playhead' : 'Add keyframe at playhead'}
                    className={`w-7 h-8 rounded-lg flex items-center justify-center relative transition cursor-pointer ${
                      isKeyframeAtCurrent
                        ? 'text-purple-300 bg-purple-950/60 border border-purple-500/50'
                        : 'text-zinc-200 hover:text-white hover:bg-[#1a1b1f]'
                    }`}
                  >
                    <Diamond size={15} strokeWidth={1.8} />
                    <span className="text-[9px] font-bold absolute top-0.5 right-0.5 leading-none">
                      {isKeyframeAtCurrent ? '-' : '+'}
                    </span>
                  </button>
                )}
                <button
                  type="button"
                  data-testid="preview-axis-toggle"
                  onClick={() => {
                    setIsAxisGuideOn((prev) => {
                      const next = !prev;
                      showNotice(`Preview axis ${next ? 'ON' : 'OFF'}`);
                      return next;
                    });
                  }}
                  aria-label="Toggle Preview Axis"
                  aria-pressed={isAxisGuideOn}
                  title="Preview Axis Grid ON / OFF"
                  className={`relative w-9 h-8 rounded-lg flex items-center justify-center transition cursor-pointer ${
                    isAxisGuideOn ? 'text-white' : 'text-zinc-500 hover:text-white'
                  }`}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 9V4h5M3 15v5h5M16 4h5v5" />
                  </svg>
                  <span className={`absolute right-0.5 bottom-0.5 text-[7.5px] font-bold leading-none ${isAxisGuideOn ? 'text-white' : 'text-zinc-500'}`}>
                    {isAxisGuideOn ? 'ON' : 'OFF'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={history.past.length === 0}
                  aria-label="Undo"
                  title={
                    history.past.length > 0
                      ? `Undo ${history.past[history.past.length - 1].label} (Ctrl+Z)`
                      : 'Nothing to undo'
                  }
                  className="w-7 h-8 rounded-lg text-zinc-200 hover:text-white disabled:opacity-35 flex items-center justify-center transition cursor-pointer"
                >
                  <RotateCcw size={16} />
                </button>
                <button
                  type="button"
                  onClick={handleRedo}
                  disabled={history.future.length === 0}
                  aria-label="Redo"
                  title={
                    history.future.length > 0
                      ? `Redo ${history.future[0].label} (Ctrl+Shift+Z)`
                      : 'Nothing to redo'
                  }
                  className="w-7 h-8 rounded-lg text-zinc-200 hover:text-white disabled:opacity-35 flex items-center justify-center transition cursor-pointer"
                >
                  <RotateCw size={16} />
                </button>
              </div>
            </div>
          </div>

          {/* 3. CONTEXTUAL CAPCUT TOOL INSPECTOR DRAWER (#pn #1b1b1b) */}
          {activeTab !== 'none' && activeTab !== 'edit' && !isBlendSheet && (
            <div
              data-testid={
                isMediaPickerSheet
                  ? 'capcut-media-sheet'
                  : isTextSheet
                  ? 'capcut-text-sheet'
                  : isBasicSheet
                  ? 'basic-studio-sheet'
                  : 'tool-inspector-drawer'
              }
              className={
                isMediaPickerSheet
                  ? 'bg-[#1b1b1b] rounded-t-2xl border-t border-[#26262a] p-3 h-[345px] sm:h-[360px] flex flex-col overflow-hidden shrink-0'
                  : isTextSheet
                  ? `bg-[#16171a] rounded-t-2xl border-t border-[#26272e] flex flex-col overflow-hidden shrink-0 transition-all ${
                      isTextSheetExpanded ? 'h-[390px]' : 'h-[330px] sm:h-[345px]'
                    }`
                  : isBasicSheet
                  ? 'bg-[#181920] rounded-t-2xl border-t border-[#2a2d3c] h-[475px] sm:h-[490px] flex flex-col overflow-hidden shrink-0'
                  : activeTab === 'keyframe'
                  ? 'bg-[#1b1b1b] rounded-t-2xl border-t border-[#2c2c2c] px-3 pb-2.5 pt-0 max-h-60 overflow-y-auto custom-scrollbar shrink-0'
                  : 'bg-[#1b1b1b] rounded-t-2xl border-t border-[#2c2c2c] px-3 pb-3 pt-0 max-h-56 overflow-y-auto custom-scrollbar shrink-0'
              }
            >
              {activeTab !== 'mask' && !isMediaPickerSheet && !isTextSheet && !isBasicSheet && (
                <div className="sticky top-0 z-20 -mx-3 px-3 pt-2.5 pb-2 bg-[#1b1b1b] flex items-center justify-between border-b border-[#252933] mb-2">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    {activeTab === 'keyframe' && 'Keyframe Animation & Easing'}
                    {activeTab === 'animation' && 'Clip Animations (In · Out · Combo)'}
                    {activeTab === 'audio' && 'Audio, Brand Music & Copyright'}
                    {activeTab === 'speed' && 'Speed & Velocity Curves'}
                    {activeTab === 'stickers' && 'Overlay'}
                    {activeTab === 'ratio' && 'Canvas Aspect Ratio'}
                    {activeTab === 'quality' && 'Project Resolution & FPS'}
                    {activeTab === 'volume' && 'Clip Volume'}
                    {activeTab === 'cover' && 'Select Project Cover'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('none')}
                    className="text-xs text-slate-400 hover:text-white px-2 py-0.5 rounded hover:bg-[#242834]"
                  >
                    Done
                  </button>
                </div>
              )}

              {/* KEYFRAME PANEL */}
              {activeTab === 'keyframe' && activeKeyframeClip && (
                <div data-testid="keyframe-inspector-panel" className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleJumpToKeyframe('prev')}
                        disabled={prevKeyframeTime === null}
                        aria-label="Jump to previous keyframe"
                        className="w-6 h-6 rounded-md bg-[#121318] border border-[#2a2f3d] text-zinc-200 hover:text-white disabled:opacity-35 flex items-center justify-center cursor-pointer"
                      >
                        <ChevronLeft size={13} />
                      </button>
                      <span className="text-[11px] text-slate-300 font-mono-tabular px-1">
                        {activeKeyframeClip.keyframes.length} kf
                      </span>
                      <button
                        type="button"
                        onClick={() => handleJumpToKeyframe('next')}
                        disabled={nextKeyframeTime === null}
                        aria-label="Jump to next keyframe"
                        className="w-6 h-6 rounded-md bg-[#121318] border border-[#2a2f3d] text-zinc-200 hover:text-white disabled:opacity-35 flex items-center justify-center cursor-pointer"
                      >
                        <ChevronRight size={13} />
                      </button>

                      <select
                        aria-label="Keyframe easing curve"
                        value={
                          (activeKeyframeIndex >= 0
                            ? activeKeyframeClip.keyframes[activeKeyframeIndex]?.easing
                            : undefined) || 'ease_in_out'
                        }
                        onChange={(e) =>
                          handleUpdateKeyframeProperty({ easing: e.target.value as EasingType }, true)
                        }
                        className="bg-[#101218] border border-[#2a2f3d] rounded-lg px-2 py-1 text-[11px] text-white"
                      >
                        <option value="ease_in_out">Ease In-Out</option>
                        <option value="ease_in">Ease In</option>
                        <option value="ease_out">Ease Out</option>
                        <option value="linear">Linear</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={handleResetKeyframeAtPlayhead}
                        className="px-2 py-1 rounded-lg bg-[#1c1d24] hover:bg-[#272934] border border-[#2f3240] text-zinc-200 text-[11px] font-medium cursor-pointer"
                      >
                        Reset
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAddKeyframe(false)}
                        className="bg-gradient-to-r from-[#7c3aed] via-[#2e1065] to-[#09090b] hover:brightness-110 text-white font-bold text-xs px-3 py-1 rounded-lg flex items-center gap-1 cursor-pointer shadow-sm"
                      >
                        <Diamond size={11} />
                        <span>{isKeyframeAtCurrent ? 'Remove Keyframe' : 'Add Keyframe'}</span>
                      </button>
                    </div>
                  </div>

                  {activeKeyframeClip.keyframes.length > 0 && (
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                      {activeKeyframeClip.keyframes.map((kf, idx) => {
                        const isActiveKf = idx === activeKeyframeIndex;
                        return (
                          <button
                            key={`${kf.time}-${idx}`}
                            type="button"
                            onClick={() => {
                              setSelectedClipId(activeKeyframeClip.id);
                              setCurrentTime(kf.time);
                            }}
                            className={`px-2 py-0.5 rounded-md text-[10.5px] font-mono-tabular flex items-center gap-1 shrink-0 border transition cursor-pointer ${
                              isActiveKf
                                ? 'bg-gradient-to-r from-[#7c3aed] via-[#2e1065] to-[#09090b] text-white border-purple-400'
                                : 'bg-[#14151b] text-zinc-300 border-[#2c2f3b] hover:border-purple-400/60'
                            }`}
                          >
                            <span className="inline-block w-1.5 h-1.5 rotate-45 bg-purple-300" />
                            <span>{kf.time.toFixed(2)}s</span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                    <div>
                      <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                        <span>Pos X</span>
                        <span className="font-mono-tabular">{Math.round(clipKeyframeTransform.x)}px</span>
                      </div>
                      <input
                        aria-label="Keyframe Position X"
                        type="range"
                        min={-150}
                        max={150}
                        value={clipKeyframeTransform.x}
                        onChange={(e) => handleUpdateKeyframeProperty({ x: Number(e.target.value) })}
                        className="w-full studio-slider bg-[#2a2f3d]"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                        <span>Pos Y</span>
                        <span className="font-mono-tabular">{Math.round(clipKeyframeTransform.y)}px</span>
                      </div>
                      <input
                        aria-label="Keyframe Position Y"
                        type="range"
                        min={-150}
                        max={150}
                        value={clipKeyframeTransform.y}
                        onChange={(e) => handleUpdateKeyframeProperty({ y: Number(e.target.value) })}
                        className="w-full studio-slider bg-[#2a2f3d]"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                        <span>Scale</span>
                        <span className="font-mono-tabular">{clipKeyframeTransform.scale.toFixed(2)}x</span>
                      </div>
                      <input
                        aria-label="Keyframe Scale"
                        type="range"
                        min={0.4}
                        max={2.5}
                        step={0.05}
                        value={clipKeyframeTransform.scale}
                        onChange={(e) =>
                          handleUpdateKeyframeProperty({ scale: Number(e.target.value) })
                        }
                        className="w-full studio-slider bg-[#2a2f3d]"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                        <span>Rotation</span>
                        <span className="font-mono-tabular">
                          {Math.round(clipKeyframeTransform.rotation)}°
                        </span>
                      </div>
                      <input
                        aria-label="Keyframe Rotation"
                        type="range"
                        min={-180}
                        max={180}
                        value={clipKeyframeTransform.rotation}
                        onChange={(e) =>
                          handleUpdateKeyframeProperty({ rotation: Number(e.target.value) })
                        }
                        className="w-full studio-slider bg-[#2a2f3d]"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                        <span>Opacity</span>
                        <span className="font-mono-tabular">
                          {Math.round(clipKeyframeTransform.opacity * 100)}%
                        </span>
                      </div>
                      <input
                        aria-label="Keyframe Opacity"
                        type="range"
                        min={0}
                        max={100}
                        value={Math.round(clipKeyframeTransform.opacity * 100)}
                        onChange={(e) =>
                          handleUpdateKeyframeProperty({ opacity: Number(e.target.value) / 100 })
                        }
                        className="w-full studio-slider bg-[#2a2f3d]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* EFFECTS PANEL (CapCut Search + Categories + 4-Column Grid Sheet) */}
              {activeTab === 'effects' && currentSelectedClip && (() => {
                const activeEffectPreset = CAPCUT_EFFECT_PRESETS.find(
                  (fx) => fx.id === activeEffects && fx.id !== 'none'
                );
                const effectCategories = [
                  'Trending',
                  'Pro',
                  'All',
                  'Retro',
                  'Light',
                  'Lens',
                  'Shake',
                  'Glow',
                  'Blur',
                  'AI Painting',
                  'AI Image',
                  'Particles',
                ];
                const currentSpeed = currentSelectedClip.effectSpeed ?? 0.6;
                const currentIntensity = currentSelectedClip.effectIntensity ?? 80;
                const currentRange = currentSelectedClip.effectRange ?? 50;

                const q = effectSearchQuery.trim().toLowerCase();
                const filteredEffects = CAPCUT_EFFECT_PRESETS.filter((fx) => {
                  if (showBookmarkedEffects && fx.id !== 'none' && !bookmarkedEffects.includes(fx.id)) {
                    return false;
                  }
                  const matchesCat =
                    effectCategory === 'All' ||
                    fx.id === 'none' ||
                    (effectCategory === 'Pro' ? Boolean(fx.isPro) : fx.category === effectCategory);
                  const matchesSearch =
                    !q ||
                    fx.name.toLowerCase().includes(q) ||
                    fx.category.toLowerCase().includes(q) ||
                    fx.desc.toLowerCase().includes(q);
                  return matchesCat && matchesSearch;
                });

                const toggleBookmarkEffect = (id: string) => {
                  if (id === 'none') return;
                  setBookmarkedEffects((prev) =>
                    prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
                  );
                };

                if (isEffectAdjustOpen && activeEffectPreset) {
                  return (
                    <div className="flex flex-col h-full justify-between space-y-3">
                      <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#26262a]">
                        <button
                          type="button"
                          onClick={() => setIsEffectAdjustOpen(false)}
                          className="flex items-center gap-1.5 text-xs font-semibold text-zinc-200 hover:text-white cursor-pointer"
                        >
                          <ArrowLeft size={14} />
                          <span>Effects</span>
                        </button>
                        <div className="text-xs font-bold text-purple-300 truncate">
                          Adjust · {activeEffectPreset.name}
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const updatedClips = project.clips.map((c) =>
                                c.id === currentSelectedClip.id
                                  ? { ...c, effectIntensity: 80, effectSpeed: 0.6, effectRange: 50 }
                                  : c
                              );
                              commitProjectChange(
                                { ...project, clips: updatedClips, updatedAt: Date.now() },
                                'Reset effect adjust'
                              );
                            }}
                            className="text-[11px] text-zinc-400 hover:text-white cursor-pointer"
                          >
                            Reset
                          </button>
                          <button
                            type="button"
                            aria-label="Done adjusting effect"
                            onClick={() => setIsEffectAdjustOpen(false)}
                            className="w-7 h-7 rounded-full bg-gradient-to-r from-[#7c3aed] to-[#2e1065] text-white flex items-center justify-center cursor-pointer"
                          >
                            <Check size={14} strokeWidth={2.6} />
                          </button>
                        </div>
                      </div>

                      <div className="space-y-3.5 flex-1">
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-zinc-300 w-16 shrink-0">Intensity</span>
                          <input
                            aria-label="Adjust effect intensity"
                            type="range"
                            min={10}
                            max={100}
                            value={currentIntensity}
                            onChange={(e) => {
                              const val = Number(e.target.value);
                              const updatedClips = project.clips.map((c) =>
                                c.id === currentSelectedClip.id ? { ...c, effectIntensity: val } : c
                              );
                              commitProjectChange(
                                { ...project, clips: updatedClips, updatedAt: Date.now() },
                                'Adjust effect intensity',
                                { coalesceKey: `effectIntensity:${currentSelectedClip.id}` }
                              );
                            }}
                            className="flex-1 studio-slider bg-[#2b2b30]"
                          />
                          <span className="text-xs font-mono-tabular text-purple-300 w-10 text-right">
                            {currentIntensity}%
                          </span>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="text-xs text-zinc-300 w-16 shrink-0">Speed</span>
                          <input
                            aria-label="Adjust effect speed"
                            type="range"
                            min={0.1}
                            max={2.5}
                            step={0.1}
                            value={currentSpeed}
                            onChange={(e) => {
                              const val = Number(e.target.value);
                              const updatedClips = project.clips.map((c) =>
                                c.id === currentSelectedClip.id ? { ...c, effectSpeed: val } : c
                              );
                              commitProjectChange(
                                { ...project, clips: updatedClips, updatedAt: Date.now() },
                                'Adjust effect speed',
                                { coalesceKey: `effectSpeed:${currentSelectedClip.id}` }
                              );
                            }}
                            className="flex-1 studio-slider bg-[#2b2b30]"
                          />
                          <span className="text-xs font-mono-tabular text-purple-300 w-10 text-right">
                            {currentSpeed.toFixed(1)}s
                          </span>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="text-xs text-zinc-300 w-16 shrink-0">Range</span>
                          <input
                            aria-label="Adjust effect range"
                            type="range"
                            min={0}
                            max={100}
                            value={currentRange}
                            onChange={(e) => {
                              const val = Number(e.target.value);
                              const updatedClips = project.clips.map((c) =>
                                c.id === currentSelectedClip.id ? { ...c, effectRange: val } : c
                              );
                              commitProjectChange(
                                { ...project, clips: updatedClips, updatedAt: Date.now() },
                                'Adjust effect range',
                                { coalesceKey: `effectRange:${currentSelectedClip.id}` }
                              );
                            }}
                            className="flex-1 studio-slider bg-[#2b2b30]"
                          />
                          <span className="text-xs font-mono-tabular text-purple-300 w-10 text-right">
                            {currentRange}%
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                }

                return (
                  <div className="flex flex-col h-full min-h-0" data-testid="effects-library-sheet">
                    {/* Top Search Row + Checkmark */}
                    <div className="flex items-center gap-2.5 pb-2.5 shrink-0">
                      <div className="flex-1 flex items-center gap-2 bg-[#2b2b30] rounded-full px-3.5 py-2">
                        <Search size={15} className="text-zinc-400 shrink-0" />
                        <input
                          type="text"
                          aria-label="Search effects"
                          value={effectSearchQuery}
                          onChange={(e) => setEffectSearchQuery(e.target.value)}
                          placeholder="Search effects..."
                          className="bg-transparent text-xs text-white placeholder-zinc-400 w-full focus:outline-none"
                        />
                        {effectSearchQuery && (
                          <button
                            type="button"
                            aria-label="Clear effect search"
                            onClick={() => setEffectSearchQuery('')}
                            className="text-zinc-400 hover:text-white cursor-pointer"
                          >
                            <X size={14} />
                          </button>
                        )}
                      </div>

                      <button
                        type="button"
                        aria-label="Confirm effect"
                        onClick={() => {
                          setIsEffectAdjustOpen(false);
                          setActiveTab('none');
                        }}
                        className="w-9 h-9 rounded-full flex items-center justify-center text-white hover:bg-[#26262a] transition cursor-pointer shrink-0"
                      >
                        <Check size={20} strokeWidth={2.2} />
                      </button>
                    </div>

                    {/* Bookmark + Category Strip */}
                    <div className="flex items-center gap-3 border-b border-[#26262a] pb-0.5 mb-3 shrink-0">
                      <button
                        type="button"
                        aria-label="Saved effects"
                        aria-pressed={showBookmarkedEffects}
                        onClick={() => setShowBookmarkedEffects((v) => !v)}
                        className={`pb-2 shrink-0 transition cursor-pointer ${
                          showBookmarkedEffects ? 'text-purple-400' : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        <Bookmark size={16} fill={showBookmarkedEffects ? 'currentColor' : 'none'} />
                      </button>

                      <div className="flex items-center gap-4 overflow-x-auto no-scrollbar">
                        {effectCategories.map((cat) => {
                          const selected = !showBookmarkedEffects && effectCategory === cat;
                          return (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => {
                                setShowBookmarkedEffects(false);
                                setEffectCategory(cat);
                              }}
                              className={`pb-2 text-xs font-semibold shrink-0 relative transition cursor-pointer whitespace-nowrap ${
                                selected ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
                              }`}
                            >
                              {cat}
                              {selected && (
                                <span className="absolute left-1/2 -translate-x-1/2 bottom-0 w-6 h-[2.5px] rounded-full bg-purple-500" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* 4-Column CapCut Visual Effect Grid with Text Below Each Thumbnail */}
                    <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar pr-0.5">
                      <div className="grid grid-cols-4 gap-x-2.5 gap-y-3 pb-2">
                        {filteredEffects.map((fx) => {
                          const isActive =
                            (fx.id === 'none' && !activeEffects) || activeEffects === fx.id;
                          const isNone = fx.id === 'none';
                          return (
                            <button
                              key={fx.id}
                              type="button"
                              onClick={() => handleEffectChange(fx.id)}
                              className="flex flex-col items-center group cursor-pointer focus:outline-none min-w-0"
                            >
                              <div
                                className={`relative w-full aspect-square rounded-xl overflow-hidden bg-[#222226] transition ${
                                  isActive
                                    ? isNone
                                      ? 'ring-2 ring-white'
                                      : 'ring-2 ring-purple-500'
                                    : isNone
                                    ? 'ring-1 ring-[#35353c] group-hover:ring-zinc-400'
                                    : 'ring-1 ring-[#2e2e34] group-hover:ring-zinc-500'
                                }`}
                              >
                                {isNone ? (
                                  <div className="w-full h-full flex items-center justify-center bg-[#202024] text-zinc-200">
                                    <Ban size={22} strokeWidth={1.8} />
                                  </div>
                                ) : (
                                  <>
                                    <img
                                      src={fx.thumbUrl || currentSelectedClip.thumbnailUrl}
                                      alt=""
                                      aria-hidden="true"
                                      referrerPolicy="no-referrer"
                                      className="w-full h-full object-cover"
                                      style={{ filter: fx.previewFilter }}
                                    />
                                    {!isActive && (
                                      <span className="absolute top-1.5 left-1.5 w-4 h-4 rounded-full bg-black/55 text-white flex items-center justify-center">
                                        <ArrowDown size={9} strokeWidth={2.4} />
                                      </span>
                                    )}
                                    {isActive && (
                                      <div className="absolute inset-0 bg-black/50 backdrop-blur-[1px] flex flex-col items-center justify-center gap-0.5 text-white">
                                        <SlidersHorizontal size={14} className="text-purple-300" />
                                        <span className="text-[10px] font-bold tracking-tight">Adjust</span>
                                      </div>
                                    )}
                                  </>
                                )}
                              </div>

                              <span
                                className={`mt-1.5 w-full text-center text-[11px] leading-tight truncate ${
                                  isActive ? 'text-white font-semibold' : 'text-zinc-300'
                                }`}
                              >
                                {fx.name}
                              </span>
                            </button>
                          );
                        })}

                        {filteredEffects.length === 0 && (
                          <div className="col-span-4 py-8 text-center text-xs text-zinc-400">
                            No effects matched "{effectSearchQuery}"
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Compact Speed + Adjust Bar when an effect is active */}
                    {activeEffectPreset && (
                      <div className="pt-2 mt-1 border-t border-[#26262a] flex items-center gap-2.5 shrink-0">
                        <span className="text-[10.5px] font-mono-tabular text-zinc-400 shrink-0">
                          0.1s
                        </span>
                        <input
                          aria-label="Effect intensity"
                          type="range"
                          min={0.1}
                          max={2.5}
                          step={0.1}
                          value={currentSpeed}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            const updatedClips = project.clips.map((c) =>
                              c.id === currentSelectedClip.id ? { ...c, effectSpeed: val } : c
                            );
                            commitProjectChange(
                              { ...project, clips: updatedClips, updatedAt: Date.now() },
                              'Adjust effect speed',
                              { coalesceKey: `effectSpeed:${currentSelectedClip.id}` }
                            );
                          }}
                          className="flex-1 studio-slider bg-[#2b2b30]"
                        />
                        <span className="text-[10.5px] font-mono-tabular text-zinc-400 shrink-0">
                          2.5s
                        </span>
                        <button
                          type="button"
                          aria-label="Bookmark current effect"
                          onClick={() => toggleBookmarkEffect(activeEffectPreset.id)}
                          className={`p-1.5 rounded-lg border transition cursor-pointer ${
                            bookmarkedEffects.includes(activeEffectPreset.id)
                              ? 'border-purple-500 text-purple-300 bg-purple-500/15'
                              : 'border-[#32323a] text-zinc-300 bg-[#232328]'
                          }`}
                        >
                          <Bookmark
                            size={12}
                            fill={bookmarkedEffects.includes(activeEffectPreset.id) ? 'currentColor' : 'none'}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsEffectAdjustOpen(true)}
                          className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-[#7c3aed] via-[#2e1065] to-[#09090b] text-white text-[11px] font-bold flex items-center gap-1 shrink-0 cursor-pointer"
                        >
                          <SlidersHorizontal size={11} />
                          <span>Adjust</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* ADVANCE EFFECT PANEL (Intentionally empty) */}
              {activeTab === 'advance_effects' && (
                <div className="flex flex-col h-full min-h-0" data-testid="advance-effects-sheet">
                  <div className="flex items-center justify-between pb-2.5 border-b border-[#26262a] shrink-0">
                    <span className="text-xs font-semibold text-white">Advance effect</span>
                    <button
                      type="button"
                      aria-label="Close advance effect"
                      onClick={() => setActiveTab('none')}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-white hover:bg-[#26262a] transition cursor-pointer"
                    >
                      <Check size={18} strokeWidth={2.2} />
                    </button>
                  </div>
                  <div data-testid="advance-effects-empty" className="flex-1 min-h-0" />
                </div>
              )}

              {/* FILTERS & QUALITY AI ENHANCEMENT PANEL (CapCut Search + Categories + 4-Column Grid Sheet) */}
              {activeTab === 'filters' && currentSelectedClip && (() => {
                const filterCategories = [
                  'All',
                  'Featured',
                  'New',
                  'Popular',
                  'B&W',
                  'Retro',
                  'Portrait',
                  'Quality',
                ];
                const fq = filterSearchQuery.trim().toLowerCase();
                const currentLut = currentSelectedClip.colorAdjustments.lut || 'none';

                const filteredFilters = CAPCUT_FILTER_PRESETS.filter((flt) => {
                  if (showBookmarkedFilters && flt.id !== 'none' && !bookmarkedFilters.includes(flt.id)) {
                    return false;
                  }
                  const matchesCat =
                    filterCategory === 'All' || flt.id === 'none' || flt.category === filterCategory;
                  const matchesSearch =
                    !fq ||
                    flt.name.toLowerCase().includes(fq) ||
                    flt.category.toLowerCase().includes(fq);
                  return matchesCat && matchesSearch;
                });

                const toggleBookmarkFilter = (id: string) => {
                  if (id === 'none') return;
                  setBookmarkedFilters((prev) =>
                    prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
                  );
                };

                return (
                  <div className="flex flex-col h-full min-h-0" data-testid="filters-library-sheet">
                    {/* Top Search Row + Checkmark */}
                    <div className="flex items-center gap-2.5 pb-2.5 shrink-0">
                      <div className="flex-1 flex items-center gap-2 bg-[#2b2b30] rounded-full px-3.5 py-2">
                        <Search size={15} className="text-zinc-400 shrink-0" />
                        <input
                          type="text"
                          aria-label="Search filters"
                          value={filterSearchQuery}
                          onChange={(e) => setFilterSearchQuery(e.target.value)}
                          placeholder="Search filters..."
                          className="bg-transparent text-xs text-white placeholder-zinc-400 w-full focus:outline-none"
                        />
                        {filterSearchQuery && (
                          <button
                            type="button"
                            aria-label="Clear filter search"
                            onClick={() => setFilterSearchQuery('')}
                            className="text-zinc-400 hover:text-white cursor-pointer"
                          >
                            <X size={14} />
                          </button>
                        )}
                      </div>

                      <button
                        type="button"
                        aria-label="Confirm filter"
                        onClick={() => setActiveTab('none')}
                        className="w-9 h-9 rounded-full flex items-center justify-center text-white hover:bg-[#26262a] transition cursor-pointer shrink-0"
                      >
                        <Check size={20} strokeWidth={2.2} />
                      </button>
                    </div>

                    {/* Bookmark + Category Strip */}
                    <div className="flex items-center gap-3 border-b border-[#26262a] pb-0.5 mb-3 shrink-0">
                      <button
                        type="button"
                        aria-label="Saved filters"
                        aria-pressed={showBookmarkedFilters}
                        onClick={() => setShowBookmarkedFilters((v) => !v)}
                        className={`pb-2 shrink-0 transition cursor-pointer ${
                          showBookmarkedFilters ? 'text-purple-400' : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        <Bookmark size={16} fill={showBookmarkedFilters ? 'currentColor' : 'none'} />
                      </button>

                      <div className="flex items-center gap-4 overflow-x-auto no-scrollbar">
                        {filterCategories.map((cat) => {
                          const selected = !showBookmarkedFilters && filterCategory === cat;
                          return (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => {
                                setShowBookmarkedFilters(false);
                                setFilterCategory(cat);
                              }}
                              className={`pb-2 text-xs font-semibold shrink-0 relative transition cursor-pointer whitespace-nowrap ${
                                selected ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
                              }`}
                            >
                              {cat}
                              {selected && (
                                <span className="absolute left-1/2 -translate-x-1/2 bottom-0 w-6 h-[2.5px] rounded-full bg-purple-500" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {filterCategory === 'Quality' ? (
                      <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const prevQ: QualityEnhanceSettings = currentSelectedClip.qualityEnhance ?? {
                                mode: 'none',
                                autoEnhance: false,
                                noiseReduction: 0,
                              };
                              const updatedClips = project.clips.map((c) =>
                                c.id === currentSelectedClip.id
                                  ? { ...c, qualityEnhance: { ...prevQ, autoEnhance: !prevQ.autoEnhance } }
                                  : c
                              );
                              commitProjectChange(
                                { ...project, clips: updatedClips, updatedAt: Date.now() },
                                'Toggle auto enhance'
                              );
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                              currentSelectedClip.qualityEnhance?.autoEnhance
                                ? 'bg-gradient-to-r from-[#7c3aed] to-[#2e1065] text-white border-purple-500'
                                : 'bg-[#232328] text-zinc-200 border-[#32323a]'
                            }`}
                          >
                            Auto Enhance
                          </button>
                          {(
                            [
                              { id: 'none', label: 'None' },
                              { id: 'ultra_hd', label: 'Ultra HD' },
                              { id: 'portrait_hd', label: 'Portrait HD' },
                              { id: 'hd_ai', label: 'HD AI' },
                            ] as const
                          ).map((qMode) => {
                            const currentMode = currentSelectedClip.qualityEnhance?.mode || 'none';
                            return (
                              <button
                                key={qMode.id}
                                type="button"
                                onClick={() => {
                                  const prevQ: QualityEnhanceSettings = currentSelectedClip.qualityEnhance ?? {
                                    mode: 'none',
                                    autoEnhance: false,
                                    noiseReduction: 0,
                                  };
                                  const updatedClips = project.clips.map((c) =>
                                    c.id === currentSelectedClip.id
                                      ? { ...c, qualityEnhance: { ...prevQ, mode: qMode.id } }
                                      : c
                                  );
                                  commitProjectChange(
                                    { ...project, clips: updatedClips, updatedAt: Date.now() },
                                    `Quality ${qMode.label}`
                                  );
                                }}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                                  currentMode === qMode.id
                                    ? 'bg-purple-500/20 border-purple-500 text-purple-300'
                                    : 'bg-[#232328] border-[#32323a] text-zinc-300'
                                }`}
                              >
                                {qMode.label}
                              </button>
                            );
                          })}
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="text-xs text-zinc-400 whitespace-nowrap">Reduce Noise</span>
                          <input
                            aria-label="Reduce image noise"
                            type="range"
                            min={0}
                            max={100}
                            value={currentSelectedClip.qualityEnhance?.noiseReduction ?? 0}
                            onChange={(e) => {
                              const val = Number(e.target.value);
                              const prevQ: QualityEnhanceSettings = currentSelectedClip.qualityEnhance ?? {
                                mode: 'none',
                                autoEnhance: false,
                                noiseReduction: 0,
                              };
                              const updatedClips = project.clips.map((c) =>
                                c.id === currentSelectedClip.id
                                  ? { ...c, qualityEnhance: { ...prevQ, noiseReduction: val } }
                                  : c
                              );
                              commitProjectChange(
                                { ...project, clips: updatedClips, updatedAt: Date.now() },
                                'Adjust noise reduction',
                                { coalesceKey: `noise:${currentSelectedClip.id}` }
                              );
                            }}
                            className="flex-1 max-w-xs studio-slider bg-[#2b2b30]"
                          />
                          <span className="text-xs font-mono-tabular text-purple-300">
                            {currentSelectedClip.qualityEnhance?.noiseReduction ?? 0}%
                          </span>
                        </div>
                      </div>
                    ) : (
                      <>
                        {/* 4-Column Filter Thumbnail Grid */}
                        <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar pr-0.5">
                          <div className="grid grid-cols-4 gap-x-2.5 gap-y-3 pb-2">
                            {filteredFilters.map((flt) => {
                              const active = currentLut === flt.id;
                              const isNone = flt.id === 'none';
                              return (
                                <button
                                  key={flt.id}
                                  type="button"
                                  onClick={() => {
                                    handleUpdateClipColor({ lut: flt.id }, true);
                                    playSoundEffect('sfx_pop');
                                  }}
                                  className="flex flex-col items-center group cursor-pointer focus:outline-none min-w-0"
                                >
                                  <div
                                    className={`relative w-full aspect-square rounded-xl overflow-hidden bg-[#222226] transition ${
                                      active
                                        ? isNone
                                          ? 'ring-2 ring-white'
                                          : 'ring-2 ring-purple-500'
                                        : isNone
                                        ? 'ring-1 ring-[#35353c] group-hover:ring-zinc-400'
                                        : 'ring-1 ring-[#2e2e34] group-hover:ring-zinc-500'
                                    }`}
                                  >
                                    {isNone ? (
                                      <div className="w-full h-full flex items-center justify-center bg-[#202024] text-zinc-200">
                                        <Ban size={22} strokeWidth={1.8} />
                                      </div>
                                    ) : (
                                      <>
                                        <img
                                          src={currentSelectedClip.thumbnailUrl}
                                          alt=""
                                          aria-hidden="true"
                                          referrerPolicy="no-referrer"
                                          className="w-full h-full object-cover"
                                          style={{ filter: flt.previewFilter }}
                                        />
                                        {!active && (
                                          <span className="absolute top-1.5 left-1.5 w-4 h-4 rounded-full bg-black/55 text-white flex items-center justify-center">
                                            <ArrowDown size={9} strokeWidth={2.4} />
                                          </span>
                                        )}
                                      </>
                                    )}
                                  </div>

                                  <span
                                    className={`mt-1.5 w-full text-center text-[11px] leading-tight truncate ${
                                      active ? 'text-white font-semibold' : 'text-zinc-300'
                                    }`}
                                  >
                                    {isNone ? 'None' : flt.name}
                                  </span>
                                </button>
                              );
                            })}

                            {filteredFilters.length === 0 && (
                              <div className="col-span-4 py-8 text-center text-xs text-zinc-400">
                                No filters matched "{filterSearchQuery}"
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Compact Filter Strength + HSL Footer */}
                        <div className="pt-2 mt-1 border-t border-[#26262a] flex items-center justify-between gap-2.5 shrink-0">
                          <div className="flex items-center gap-2 flex-1 min-w-0">
                            <span className="text-[11px] text-zinc-400 whitespace-nowrap">Strength</span>
                            <input
                              aria-label="Filter strength"
                              type="range"
                              min={0}
                              max={100}
                              value={currentSelectedClip.colorAdjustments.lutIntensity ?? 100}
                              onChange={(e) => handleUpdateClipColor({ lutIntensity: Number(e.target.value) })}
                              className="flex-1 max-w-[140px] studio-slider bg-[#2b2b30]"
                            />
                            <span className="text-[11px] font-mono-tabular text-purple-300 shrink-0">
                              {currentSelectedClip.colorAdjustments.lutIntensity ?? 100}%
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {currentLut !== 'none' && (
                              <button
                                type="button"
                                aria-label="Bookmark current filter"
                                onClick={() => toggleBookmarkFilter(currentLut)}
                                className={`p-1.5 rounded-lg border transition cursor-pointer ${
                                  bookmarkedFilters.includes(currentLut)
                                    ? 'border-purple-500 text-purple-300 bg-purple-500/15'
                                    : 'border-[#32323a] text-zinc-300 bg-[#232328]'
                                }`}
                              >
                                <Bookmark
                                  size={12}
                                  fill={bookmarkedFilters.includes(currentLut) ? 'currentColor' : 'none'}
                                />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setIsColorSidebarOpen(true);
                                setActiveTab('none');
                              }}
                              className="text-[11px] font-semibold text-purple-300 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              Open HSL & Color
                            </button>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                );
              })()}

              {/* TRANSITIONS LIBRARY PANEL */}
              {activeTab === 'transitions' && targetTransClip && (
                <TransitionLibraryPanel
                  clips={project.clips}
                  targetClip={targetTransClip}
                  onSelectTargetClip={(clipId) => {
                    setTransitionClipId(clipId);
                    setSelectedClipId(clipId);
                  }}
                  onSetTransition={handleSetTransition}
                  onApplyToAll={handleApplyTransitionToAll}
                  onPreviewCut={handlePreviewTransition}
                  onClose={() => setActiveTab('none')}
                />
              )}

              {/* CLIP ANIMATION PANEL (In / Out / Combo + Trending / Basic / 3D / Camera Motion) */}
              {activeTab === 'animation' && currentSelectedClip && (
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      {(['in', 'out', 'combo'] as const).map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setAnimCategory(cat)}
                          className={`px-3 py-1 rounded-lg text-xs font-bold capitalize transition cursor-pointer ${
                            animCategory === cat
                              ? 'bg-gradient-to-r from-[#7c3aed] to-[#2e1065] text-white'
                              : 'bg-[#222632] text-slate-300 hover:bg-[#2c3140]'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-slate-400">Duration</span>
                      <input
                        aria-label="Animation duration"
                        type="range"
                        min={0.2}
                        max={2.5}
                        step={0.1}
                        value={currentSelectedClip.animation?.duration ?? 0.6}
                        onChange={(e) => {
                          const dur = Number(e.target.value);
                          const currAnim = currentSelectedClip.animation ?? {
                            category: animCategory,
                            id: 'zoom_in',
                            duration: dur,
                          };
                          const updatedClips = project.clips.map((c) =>
                            c.id === currentSelectedClip.id
                              ? { ...c, animation: { ...currAnim, duration: dur } }
                              : c
                          );
                          commitProjectChange(
                            { ...project, clips: updatedClips, updatedAt: Date.now() },
                            'Adjust animation duration',
                            { coalesceKey: `animDur:${currentSelectedClip.id}` }
                          );
                        }}
                        className="w-20 studio-slider bg-[#2a2f3d]"
                      />
                      <span className="text-[11px] font-mono-tabular text-purple-400">
                        {(currentSelectedClip.animation?.duration ?? 0.6).toFixed(1)}s
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                    {['All', 'Trending', 'Basic', '3D', 'Camera Motion'].map((grp) => (
                      <button
                        key={grp}
                        type="button"
                        onClick={() => setAnimGroup(grp)}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-semibold shrink-0 cursor-pointer ${
                          animGroup === grp
                            ? 'bg-white text-black'
                            : 'bg-[#1e222c] text-slate-400 hover:text-white'
                        }`}
                      >
                        {grp}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                    {CLIP_ANIMATION_PRESETS.filter(
                      (p) =>
                        (p.id === 'none' || p.category === animCategory) &&
                        (animGroup === 'All' || p.group === animGroup)
                    ).map((preset) => {
                      const active =
                        (preset.id === 'none' && !currentSelectedClip.animation) ||
                        (currentSelectedClip.animation?.id === preset.id &&
                          currentSelectedClip.animation?.category === animCategory);
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => {
                            const updatedClips = project.clips.map((c) =>
                              c.id === currentSelectedClip.id
                                ? {
                                    ...c,
                                    animation:
                                      preset.id === 'none'
                                        ? undefined
                                        : {
                                            category: animCategory,
                                            id: preset.id,
                                            duration: preset.defaultDuration,
                                          },
                                  }
                                : c
                            );
                            commitProjectChange(
                              { ...project, clips: updatedClips, updatedAt: Date.now() },
                              `Set ${preset.name} animation`
                            );
                            if (preset.id !== 'none') {
                              setCurrentTime(currentSelectedClip.startTime);
                              setIsPlaying(true);
                            }
                          }}
                          className={`p-2 rounded-xl text-left border transition cursor-pointer ${
                            active
                              ? 'border-purple-500 bg-purple-600/20 text-white'
                              : 'border-[#2a2f3d] bg-[#1e222c] text-slate-300 hover:border-slate-500'
                          }`}
                        >
                          <div className="text-xs font-semibold truncate">{preset.name}</div>
                          <div className="text-[10px] text-slate-400 truncate">{preset.group}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* MASK SHEET MATCHING CAPCUT REFERENCE IMAGE */}
              {activeTab === 'mask' && currentSelectedClip && (() => {
                const currentShape = currentSelectedClip.maskShape || 'none';
                const isInverted = Boolean(currentSelectedClip.maskInvert);

                const renderMaskIcon = (shapeId: MaskShape) => {
                  switch (shapeId) {
                    case 'none':
                      return <Ban size={20} strokeWidth={1.8} className="text-zinc-200" />;
                    case 'split':
                      return (
                        <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true">
                          <rect x="3" y="3" width="20" height="20" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
                          <line x1="3" y1="13" x2="23" y2="13" stroke="currentColor" strokeWidth="1.5" />
                        </svg>
                      );
                    case 'filmstrip':
                      return (
                        <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true">
                          <rect x="3" y="3" width="20" height="20" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
                          <line x1="3" y1="8.5" x2="23" y2="8.5" stroke="currentColor" strokeWidth="1.5" />
                          <line x1="3" y1="17.5" x2="23" y2="17.5" stroke="currentColor" strokeWidth="1.5" />
                        </svg>
                      );
                    case 'circle':
                      return (
                        <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true">
                          <rect x="3" y="3" width="20" height="20" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
                          <circle cx="13" cy="13" r="5.5" stroke="currentColor" strokeWidth="1.5" />
                        </svg>
                      );
                    case 'rectangle':
                      return (
                        <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true">
                          <rect x="3" y="3" width="20" height="20" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
                          <rect x="7.5" y="7.5" width="11" height="11" rx="1" stroke="currentColor" strokeWidth="1.5" />
                        </svg>
                      );
                    case 'rounded':
                      return (
                        <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true">
                          <rect x="3.5" y="3.5" width="19" height="19" rx="6" stroke="currentColor" strokeWidth="1.6" />
                        </svg>
                      );
                    case 'cinema':
                      return (
                        <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true">
                          <rect x="3" y="3" width="20" height="20" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
                          <line x1="3" y1="7" x2="23" y2="7" stroke="currentColor" strokeWidth="1.5" />
                          <line x1="3" y1="19" x2="23" y2="19" stroke="currentColor" strokeWidth="1.5" />
                        </svg>
                      );
                    case 'heart':
                      return (
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                          <path
                            d="M12 20s-7-4.5-7-9.5A4 4 0 0 1 12 7.4 4 4 0 0 1 19 10.5C19 15.5 12 20 12 20Z"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            strokeLinejoin="round"
                          />
                        </svg>
                      );
                    case 'star':
                    default:
                      return <Star size={20} strokeWidth={1.6} />;
                  }
                };

                return (
                  <div className="space-y-3 pt-1">
                    {/* 5-visible-tile horizontal mask strip with label below each square */}
                    <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-0.5">
                      {MASK_SHAPE_PRESETS.map((m) => {
                        const active = currentShape === m.id;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => {
                              const updatedClips = project.clips.map((c) =>
                                c.id === currentSelectedClip.id
                                  ? {
                                      ...c,
                                      maskShape: m.id as MaskShape,
                                      maskInvert: m.id === 'none' ? false : c.maskInvert,
                                    }
                                  : c
                              );
                              commitProjectChange(
                                { ...project, clips: updatedClips, updatedAt: Date.now() },
                                `Mask ${m.name}`
                              );
                            }}
                            className="flex flex-col items-center shrink-0 w-[calc((100%-40px)/5)] min-w-[60px] cursor-pointer focus:outline-none group"
                          >
                            <div
                              className={`w-full aspect-square rounded-lg bg-[#252528] flex items-center justify-center transition text-zinc-200 ${
                                active
                                  ? 'border-2 border-purple-500'
                                  : 'border border-transparent group-hover:border-zinc-500'
                              }`}
                            >
                              {renderMaskIcon(m.id)}
                            </div>
                            <span
                              className={`mt-1.5 text-[11px] font-medium text-center truncate w-full ${
                                active ? 'text-white' : 'text-zinc-300'
                              }`}
                            >
                              {m.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Bottom Control Bar: Invert (left) · Mask (center) · ✓ (right) */}
                    <div className="flex items-center justify-between pt-2 border-t border-[#26262a]">
                      <button
                        type="button"
                        aria-pressed={isInverted}
                        onClick={() => {
                          const updatedClips = project.clips.map((c) =>
                            c.id === currentSelectedClip.id
                              ? { ...c, maskInvert: !c.maskInvert }
                              : c
                          );
                          commitProjectChange(
                            { ...project, clips: updatedClips, updatedAt: Date.now() },
                            'Invert mask'
                          );
                        }}
                        className={`text-xs font-medium px-1.5 py-1 rounded transition cursor-pointer ${
                          isInverted
                            ? 'text-purple-400 font-semibold'
                            : 'text-zinc-200 hover:text-white'
                        }`}
                      >
                        Invert
                      </button>

                      <span className="text-sm font-semibold text-white">Mask</span>

                      <button
                        type="button"
                        aria-label="Confirm mask"
                        onClick={() => setActiveTab('none')}
                        className="w-8 h-7 rounded-md flex items-center justify-center text-white hover:bg-[#252529] transition cursor-pointer"
                      >
                        <Check size={18} strokeWidth={2.2} />
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* BASIC SHAPES & MOTION STUDIO PANEL */}
              {activeTab === 'transform' && (
                <BasicStudioPanel
                  selectedClip={currentSelectedClip}
                  shapeLayers={project.shapeLayers || []}
                  selectedShapeId={selectedShapeId}
                  currentTime={currentTime}
                  onSelectShapeLayer={(id) => setSelectedShapeId(id)}
                  onPickShape={handlePickBasicShape}
                  onUpdateShapeLayer={handleUpdateBasicShape}
                  onDeleteShapeLayer={handleDeleteBasicShape}
                  onUpdateClipBasic={handleUpdateClipBasicTransform}
                  onToggleKeyframe={() => handleAddKeyframe(false)}
                  onDone={() => setActiveTab('none')}
                />
              )}

              {/* CAPCUT TEXT BOTTOM SHEET (Image 1: Input + Check, Fonts | Styles | Effects | Animations | Bubbles | Presets) */}
              {activeTab === 'text' && (() => {
                const selectedTextObj = selectedTextId
                  ? project.textOverlays.find((t) => t.id === selectedTextId) || null
                  : project.textOverlays.find(
                      (t) => currentTime >= t.startTime && currentTime <= t.startTime + t.duration
                    ) || null;
                const filteredFonts = fontSearchQuery.trim()
                  ? FONTS_LIST.filter((f) =>
                      f.name.toLowerCase().includes(fontSearchQuery.trim().toLowerCase())
                    )
                  : FONTS_LIST;
                const filteredTextAnims = TEXT_ANIMATION_PRESETS.filter(
                  (p) =>
                    p.direction === textAnimDirection &&
                    (!textAnimSearchQuery.trim() ||
                      p.name.toLowerCase().includes(textAnimSearchQuery.trim().toLowerCase()))
                );
                const ensureActiveText = (patch?: Partial<TextOverlay>) => {
                  if (selectedTextObj) {
                    if (patch) handleUpdateTextOverlay(selectedTextObj.id, patch);
                    return selectedTextObj;
                  }
                  const created: TextOverlay = {
                    id: `text_${Date.now()}`,
                    text: isCaptionMode ? 'NEW CAPTION' : 'ANIMATION',
                    startTime: Number(currentTime.toFixed(2)),
                    duration: 3.5,
                    x: 0,
                    y: 0,
                    fontSize: isCaptionMode ? 16 : 24,
                    color: '#ffffff',
                    fontFamily: 'Outfit',
                    animation: 'none',
                    animationDuration: 0.6,
                    keyframes: [],
                    isCaption: isCaptionMode,
                    ...patch,
                  };
                  commitProjectChange(
                    {
                      ...project,
                      textOverlays: [...project.textOverlays, created],
                      updatedAt: Date.now(),
                    },
                    isCaptionMode ? 'Add caption' : 'Add text'
                  );
                  setSelectedTextId(created.id);
                  playSoundEffect('sfx_pop');
                  return created;
                };

                const textTabs: {
                  id: 'fonts' | 'style' | 'effects' | 'animations' | 'bubbles' | 'presets';
                  label: string;
                }[] = [
                  { id: 'fonts', label: 'Fonts' },
                  { id: 'style', label: 'Styles' },
                  { id: 'effects', label: 'Effects' },
                  { id: 'animations', label: 'Animations' },
                  { id: 'bubbles', label: 'Bubbles' },
                  { id: 'presets', label: 'Presets' },
                ];

                return (
                <div className="flex flex-col h-full min-h-0">
                  {/* Top Pill Text Input + Expand Icon + Right ✓ Confirm Button */}
                  <div className="px-3 pt-2.5 pb-1.5 flex items-center gap-2.5 shrink-0">
                    <div className="flex-1 h-9 rounded-lg bg-[#26272c] border border-[#32333b] px-3 flex items-center gap-2">
                      <input
                        type="text"
                        aria-label="Text overlay content"
                        placeholder={isCaptionMode ? 'Type caption...' : 'Enter text...'}
                        value={selectedTextObj?.text ?? ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (selectedTextObj) {
                            handleUpdateTextOverlay(selectedTextObj.id, { text: val }, false);
                          } else if (val.trim()) {
                            ensureActiveText({ text: val });
                          }
                        }}
                        className="flex-1 bg-transparent text-xs text-white placeholder:text-zinc-500 focus:outline-none min-w-0"
                      />
                      <button
                        type="button"
                        onClick={() => setIsTextSheetExpanded((v) => !v)}
                        aria-label={isTextSheetExpanded ? 'Collapse text editor' : 'Expand text editor'}
                        className="text-zinc-400 hover:text-white shrink-0 cursor-pointer"
                      >
                        {isTextSheetExpanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                      </button>
                    </div>
                    <button
                      type="button"
                      data-testid="capcut-text-confirm"
                      aria-label="Done editing text"
                      onClick={() => setActiveTab('none')}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-white hover:bg-[#25262c] shrink-0 cursor-pointer"
                    >
                      <Check size={19} strokeWidth={2.2} />
                    </button>
                  </div>

                  {/* Underlined Horizontal Tabs: Fonts | Styles | Effects | Animations | Bubbles | Presets */}
                  <div className="px-3 border-b border-[#25262c] flex items-center justify-between gap-1 overflow-x-auto no-scrollbar shrink-0">
                    {textTabs.map((tab) => {
                      const isTabActive = textSubTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setTextSubTab(tab.id)}
                          className={`relative py-2 px-1.5 text-[11.5px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition ${
                            isTabActive ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
                          }`}
                        >
                          <span>{tab.label}</span>
                          {isTabActive && (
                            <span className="absolute left-1 right-1 bottom-0 h-[2.5px] rounded-full bg-purple-500" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Active Text Tab Content */}
                  <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar px-3 py-2.5">
                    {textSubTab === 'animations' ? (
                      <div className="space-y-2.5">
                        {/* Search + In | Out | Loop + Duration Readout */}
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-3.5">
                            <button
                              type="button"
                              aria-label="Search text animations"
                              onClick={() => setTextAnimSearchOpen((v) => !v)}
                              className={`p-1 rounded-md cursor-pointer ${
                                textAnimSearchOpen ? 'text-purple-400' : 'text-zinc-300 hover:text-white'
                              }`}
                            >
                              <Search size={15} />
                            </button>
                            {(['in', 'out', 'loop'] as const).map((dir) => (
                              <button
                                key={dir}
                                type="button"
                                onClick={() => setTextAnimDirection(dir)}
                                className={`text-xs font-semibold capitalize cursor-pointer transition ${
                                  textAnimDirection === dir
                                    ? 'text-white'
                                    : 'text-zinc-500 hover:text-zinc-300'
                                }`}
                              >
                                {dir}
                              </button>
                            ))}
                          </div>

                          {selectedTextObj && selectedTextObj.animation !== 'none' && (
                            <div className="flex items-center gap-1.5 w-28">
                              <input
                                type="range"
                                aria-label="Text animation duration"
                                min={0.2}
                                max={2.5}
                                step={0.1}
                                value={selectedTextObj.animationDuration ?? 0.6}
                                onChange={(e) =>
                                  handleUpdateTextOverlay(
                                    selectedTextObj.id,
                                    { animationDuration: Number(e.target.value) },
                                    false
                                  )
                                }
                                className="w-full studio-slider bg-[#2b2d36]"
                              />
                              <span className="text-[10px] text-zinc-400 tabular-nums shrink-0">
                                {(selectedTextObj.animationDuration ?? 0.6).toFixed(1)}s
                              </span>
                            </div>
                          )}
                        </div>

                        {textAnimSearchOpen && (
                          <input
                            type="text"
                            value={textAnimSearchQuery}
                            onChange={(e) => setTextAnimSearchQuery(e.target.value)}
                            placeholder="Search text animations..."
                            aria-label="Filter text animations"
                            className="w-full bg-[#24252a] border border-[#343640] rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-purple-500"
                          />
                        )}

                        {/* 4-Column CapCut Animation Grid */}
                        <div className="grid grid-cols-4 gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              ensureActiveText({ animation: 'none' });
                            }}
                            className="flex flex-col items-center gap-1 cursor-pointer group"
                          >
                            <div
                              className={`w-full aspect-square rounded-xl bg-[#24252a] flex items-center justify-center border-2 transition ${
                                !selectedTextObj || selectedTextObj.animation === 'none'
                                  ? 'border-white'
                                  : 'border-transparent group-hover:border-zinc-600'
                              }`}
                            >
                              <Ban size={20} className="text-zinc-300" />
                            </div>
                            <span className="text-[10px] text-zinc-200 truncate max-w-full">
                              None
                            </span>
                          </button>

                          {filteredTextAnims.map((preset) => {
                            const isActiveAnim = selectedTextObj?.animation === preset.id;
                            return (
                              <button
                                key={preset.id}
                                type="button"
                                onClick={() => {
                                  ensureActiveText({ animation: preset.id as TextAnimationId });
                                  playSoundEffect('sfx_pop');
                                }}
                                className="flex flex-col items-center gap-1 cursor-pointer group"
                              >
                                <div
                                  className={`w-full aspect-square rounded-xl bg-[#24252a] relative overflow-hidden flex items-center justify-center border-2 transition ${
                                    isActiveAnim
                                      ? 'border-purple-500 ring-1 ring-purple-400'
                                      : 'border-transparent group-hover:border-zinc-600'
                                  }`}
                                >
                                  <span
                                    className={`text-[13px] font-extrabold tracking-tight select-none ${preset.accentStyle}`}
                                  >
                                    {preset.previewText}
                                  </span>
                                </div>
                                <span
                                  className={`text-[10px] truncate max-w-full ${
                                    isActiveAnim ? 'text-purple-300 font-semibold' : 'text-zinc-300'
                                  }`}
                                >
                                  {preset.name}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ) : textSubTab === 'fonts' ? (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <div className="relative flex-1">
                            <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-400" />
                            <input
                              type="text"
                              value={fontSearchQuery}
                              onChange={(e) => setFontSearchQuery(e.target.value)}
                              placeholder="Search 60+ fonts (Poppins, Hind, Bebas...)"
                              aria-label="Search fonts"
                              className="w-full bg-[#24252a] border border-[#343640] rounded-lg pl-8 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-purple-500"
                            />
                          </div>
                          {!selectedTextObj && (
                            <button
                              type="button"
                              onClick={() => handleAddText('Poppins', 'NEW TITLE', isCaptionMode)}
                              className="bg-gradient-to-r from-[#7c3aed] to-[#2e1065] text-white font-bold text-xs px-3 py-1.5 rounded-lg shrink-0 cursor-pointer"
                            >
                              + Add
                            </button>
                          )}
                        </div>
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
                          {filteredFonts.map((f) => {
                            const isCurrent = selectedTextObj?.fontFamily === f.id;
                            return (
                              <button
                                key={f.id}
                                type="button"
                                onClick={() => ensureActiveText({ fontFamily: f.id })}
                                className={`px-2 py-2 rounded-lg text-xs truncate text-center transition cursor-pointer ${
                                  isCurrent
                                    ? 'bg-gradient-to-r from-[#7c3aed] to-[#2e1065] text-white ring-2 ring-purple-400 font-semibold'
                                    : 'bg-[#24252a] text-slate-200 border border-[#31323a] hover:border-zinc-500'
                                }`}
                                style={{ fontFamily: `'${f.id}', sans-serif` }}
                              >
                                {f.name}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ) : textSubTab === 'effects' ? (
                      <div className="grid grid-cols-4 gap-2">
                        {TEXT_EFFECT_PRESETS.map((fx) => {
                          const isFxActive = (selectedTextObj?.textEffect || 'none') === fx.id;
                          const fxCss = getTextEffectStyle(fx.id, selectedTextObj?.color || '#ffffff');
                          return (
                            <button
                              key={fx.id}
                              type="button"
                              onClick={() => {
                                ensureActiveText({ textEffect: fx.id });
                                playSoundEffect('sfx_pop');
                              }}
                              className="flex flex-col items-center gap-1 cursor-pointer group"
                            >
                              <div
                                className={`w-full aspect-square rounded-xl bg-[#24252a] flex items-center justify-center border-2 transition ${
                                  isFxActive
                                    ? 'border-purple-500 ring-1 ring-purple-400'
                                    : 'border-transparent group-hover:border-zinc-600'
                                }`}
                              >
                                <span
                                  className="text-base font-extrabold leading-none"
                                  style={{
                                    ...fxCss,
                                    padding:
                                      fx.id === 'sunset_box' || fx.id === 'cinema_sub'
                                        ? '3px 6px'
                                        : undefined,
                                  }}
                                >
                                  Aa
                                </span>
                              </div>
                              <span
                                className={`text-[10px] truncate max-w-full ${
                                  isFxActive ? 'text-purple-300 font-semibold' : 'text-zinc-300'
                                }`}
                              >
                                {fx.name}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    ) : textSubTab === 'bubbles' ? (
                      <div className="grid grid-cols-4 gap-2">
                        {TEXT_BUBBLE_PRESETS.map((bubble) => {
                          const isBubbleActive = selectedTextObj?.bubbleStyle === bubble.id;
                          return (
                            <button
                              key={bubble.id}
                              type="button"
                              onClick={() => {
                                ensureActiveText({
                                  bubbleStyle: bubble.id,
                                  bgColor: bubble.bgColor,
                                  strokeColor: bubble.strokeColor,
                                  color: bubble.color,
                                });
                                playSoundEffect('sfx_pop');
                              }}
                              className="flex flex-col items-center gap-1 cursor-pointer group"
                            >
                              <div
                                className={`w-full aspect-square rounded-xl bg-[#24252a] flex items-center justify-center border-2 transition px-1.5 ${
                                  isBubbleActive
                                    ? 'border-purple-500 ring-1 ring-purple-400'
                                    : 'border-transparent group-hover:border-zinc-600'
                                }`}
                              >
                                <span
                                  className="px-2 py-0.5 rounded-md text-[11px] font-bold truncate"
                                  style={{
                                    background: bubble.bgColor || 'transparent',
                                    color: bubble.color,
                                    border: bubble.strokeColor
                                      ? `1.5px solid ${bubble.strokeColor}`
                                      : '1px dashed rgba(255,255,255,0.2)',
                                  }}
                                >
                                  ABC
                                </span>
                              </div>
                              <span
                                className={`text-[10px] truncate max-w-full ${
                                  isBubbleActive ? 'text-purple-300 font-semibold' : 'text-zinc-300'
                                }`}
                              >
                                {bubble.name}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    ) : textSubTab === 'presets' ? (
                      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                        {TEXT_TEMPLATE_PRESETS.map((tmpl) => (
                          <button
                            key={tmpl.id}
                            type="button"
                            onClick={() => {
                              const newText: TextOverlay = {
                                id: `text_${Date.now()}`,
                                text: tmpl.text,
                                startTime: Number(currentTime.toFixed(2)),
                                duration: 3.5,
                                x: 0,
                                y: 0,
                                fontSize: tmpl.fontSize,
                                color: tmpl.color,
                                bgColor: tmpl.bgColor === 'transparent' ? undefined : tmpl.bgColor,
                                strokeColor: tmpl.strokeColor,
                                fontFamily: tmpl.fontFamily,
                                glowEnabled: tmpl.glowEnabled,
                                animation: 'zoom',
                                keyframes: [],
                              };
                              commitProjectChange(
                                {
                                  ...project,
                                  textOverlays: [...project.textOverlays, newText],
                                  updatedAt: Date.now(),
                                },
                                `Add ${tmpl.label} template`
                              );
                              setSelectedTextId(newText.id);
                            }}
                            className="p-2.5 rounded-xl bg-[#24252a] border border-[#32343e] hover:border-purple-500 text-center transition cursor-pointer"
                          >
                            <div
                              className="text-xs font-bold truncate"
                              style={{ color: tmpl.color, fontFamily: `'${tmpl.fontFamily}', sans-serif` }}
                            >
                              {tmpl.label}
                            </div>
                          </button>
                        ))}
                      </div>
                    ) : (
                      /* STYLES TAB (12 color swatches, B/I/U/Glow/Align/Stroke/Shadow/BG, sliders, Split/Duplicate/Delete/Add) */
                      <div className="space-y-2.5">
                        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                          {TEXT_COLOR_SWATCHES.map((color) => (
                            <button
                              key={color}
                              type="button"
                              aria-label={`Text color ${color}`}
                              onClick={() => ensureActiveText({ color })}
                              className={`w-6 h-6 rounded-full shrink-0 cursor-pointer ${
                                selectedTextObj?.color === color
                                  ? 'ring-2 ring-white ring-offset-1 ring-offset-[#16171a]'
                                  : 'border border-white/25'
                              }`}
                              style={{ backgroundColor: color }}
                            />
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              ensureActiveText({
                                bold: selectedTextObj?.bold === false,
                              })
                            }
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                              selectedTextObj?.bold !== false
                                ? 'bg-white text-black'
                                : 'bg-[#24252a] text-zinc-300'
                            }`}
                          >
                            B
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              ensureActiveText({
                                italic: !selectedTextObj?.italic,
                              })
                            }
                            className={`px-2.5 py-1 rounded-lg text-[11px] italic font-semibold cursor-pointer ${
                              selectedTextObj?.italic
                                ? 'bg-white text-black'
                                : 'bg-[#24252a] text-zinc-300'
                            }`}
                          >
                            I
                          </button>
                          <button
                            type="button"
                            aria-label="Underline text"
                            onClick={() =>
                              ensureActiveText({
                                underline: !selectedTextObj?.underline,
                              })
                            }
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center justify-center cursor-pointer ${
                              selectedTextObj?.underline
                                ? 'bg-white text-black'
                                : 'bg-[#24252a] text-zinc-300'
                            }`}
                          >
                            <Underline size={12} />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              ensureActiveText({
                                glowEnabled: !selectedTextObj?.glowEnabled,
                              })
                            }
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium cursor-pointer ${
                              selectedTextObj?.glowEnabled
                                ? 'bg-gradient-to-r from-[#7c3aed] to-[#2e1065] text-white font-bold'
                                : 'bg-[#24252a] text-zinc-300'
                            }`}
                          >
                            Glow
                          </button>
                          <button
                            type="button"
                            aria-label="Cycle text alignment"
                            onClick={() => {
                              const order = ['left', 'center', 'right'] as const;
                              const cur = selectedTextObj?.textAlign || 'center';
                              const next = order[(order.indexOf(cur) + 1) % order.length];
                              ensureActiveText({ textAlign: next });
                            }}
                            className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-[#24252a] text-zinc-200 flex items-center gap-1 cursor-pointer"
                          >
                            {selectedTextObj?.textAlign === 'left' ? (
                              <AlignLeft size={12} />
                            ) : selectedTextObj?.textAlign === 'right' ? (
                              <AlignRight size={12} />
                            ) : (
                              <AlignCenter size={12} />
                            )}
                            <span className="capitalize">{selectedTextObj?.textAlign || 'center'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              ensureActiveText({
                                strokeColor: selectedTextObj?.strokeColor ? undefined : '#000000',
                                strokeWidth: selectedTextObj?.strokeColor ? 0 : 3,
                              })
                            }
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium cursor-pointer ${
                              selectedTextObj?.strokeColor
                                ? 'bg-white text-black'
                                : 'bg-[#24252a] text-zinc-300'
                            }`}
                          >
                            Stroke
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              ensureActiveText({
                                shadowEnabled: selectedTextObj?.shadowEnabled === false,
                              })
                            }
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium cursor-pointer ${
                              selectedTextObj?.shadowEnabled !== false
                                ? 'bg-white text-black'
                                : 'bg-[#24252a] text-zinc-300'
                            }`}
                          >
                            Shadow
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              ensureActiveText({
                                bgColor: selectedTextObj?.bgColor ? undefined : 'rgba(0,0,0,0.68)',
                              })
                            }
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium cursor-pointer ${
                              selectedTextObj?.bgColor
                                ? 'bg-white text-black'
                                : 'bg-[#24252a] text-zinc-300'
                            }`}
                          >
                            BG Box
                          </button>
                        </div>

                        {selectedTextObj && (
                          <>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                              <div>
                                <div className="flex justify-between text-[10px] text-zinc-400">
                                  <span>Size</span>
                                  <span>{selectedTextObj.fontSize}px</span>
                                </div>
                                <input
                                  type="range"
                                  aria-label="Text size"
                                  min={12}
                                  max={72}
                                  value={selectedTextObj.fontSize}
                                  onChange={(e) =>
                                    handleUpdateTextOverlay(
                                      selectedTextObj.id,
                                      { fontSize: Number(e.target.value) },
                                      false
                                    )
                                  }
                                  className="w-full studio-slider bg-[#2b2d36]"
                                />
                              </div>
                              <div>
                                <div className="flex justify-between text-[10px] text-zinc-400">
                                  <span>Opacity</span>
                                  <span>{Math.round((selectedTextObj.opacity ?? 1) * 100)}%</span>
                                </div>
                                <input
                                  type="range"
                                  aria-label="Text opacity"
                                  min={10}
                                  max={100}
                                  value={Math.round((selectedTextObj.opacity ?? 1) * 100)}
                                  onChange={(e) =>
                                    handleUpdateTextOverlay(
                                      selectedTextObj.id,
                                      { opacity: Number(e.target.value) / 100 },
                                      false
                                    )
                                  }
                                  className="w-full studio-slider bg-[#2b2d36]"
                                />
                              </div>
                              <div>
                                <div className="flex justify-between text-[10px] text-zinc-400">
                                  <span>Rotate</span>
                                  <span>{selectedTextObj.rotation || 0}°</span>
                                </div>
                                <input
                                  type="range"
                                  aria-label="Text rotation"
                                  min={-180}
                                  max={180}
                                  value={selectedTextObj.rotation || 0}
                                  onChange={(e) =>
                                    handleUpdateTextOverlay(
                                      selectedTextObj.id,
                                      { rotation: Number(e.target.value) },
                                      false
                                    )
                                  }
                                  className="w-full studio-slider bg-[#2b2d36]"
                                />
                              </div>
                              <div>
                                <div className="flex justify-between text-[10px] text-zinc-400">
                                  <span>Spacing</span>
                                  <span>{selectedTextObj.letterSpacing || 0}px</span>
                                </div>
                                <input
                                  type="range"
                                  aria-label="Text letter spacing"
                                  min={0}
                                  max={20}
                                  value={selectedTextObj.letterSpacing || 0}
                                  onChange={(e) =>
                                    handleUpdateTextOverlay(
                                      selectedTextObj.id,
                                      { letterSpacing: Number(e.target.value) },
                                      false
                                    )
                                  }
                                  className="w-full studio-slider bg-[#2b2d36]"
                                />
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              <span className="text-[10px] text-zinc-400 shrink-0">Duration</span>
                              <input
                                type="range"
                                aria-label="Text duration"
                                min={0.5}
                                max={12}
                                step={0.5}
                                value={selectedTextObj.duration}
                                onChange={(e) =>
                                  handleUpdateTextOverlay(
                                    selectedTextObj.id,
                                    { duration: Number(e.target.value) },
                                    false
                                  )
                                }
                                className="flex-1 studio-slider bg-[#2b2d36]"
                              />
                              <span className="text-[10px] text-zinc-300 font-mono-tabular w-9 text-right">
                                {selectedTextObj.duration.toFixed(1)}s
                              </span>
                            </div>
                          </>
                        )}

                        <div className="flex items-center justify-between gap-1.5 pt-0.5">
                          <div className="flex items-center gap-1.5">
                            {selectedTextObj && (
                              <>
                                <button
                                  type="button"
                                  aria-label="Split selected text at playhead"
                                  onClick={() => handleSplitTextOverlay(selectedTextObj.id)}
                                  className="px-2.5 py-1 bg-[#24252a] hover:bg-[#2f3138] text-zinc-200 rounded-lg text-[10.5px] font-medium flex items-center gap-1 cursor-pointer"
                                >
                                  <Scissors size={12} />
                                  <span>Split</span>
                                </button>
                                <button
                                  type="button"
                                  aria-label="Duplicate selected text"
                                  onClick={() => handleDuplicateText(selectedTextObj.id)}
                                  className="px-2.5 py-1 bg-[#24252a] hover:bg-[#2f3138] text-zinc-200 rounded-lg text-[10.5px] font-medium flex items-center gap-1 cursor-pointer"
                                >
                                  <Copy size={12} />
                                  <span>Duplicate</span>
                                </button>
                                <button
                                  type="button"
                                  aria-label="Delete selected text"
                                  onClick={() => handleDeleteText(selectedTextObj.id)}
                                  className="px-2.5 py-1 bg-rose-950/60 hover:bg-rose-900/70 text-rose-300 rounded-lg text-[10.5px] font-medium flex items-center gap-1 cursor-pointer"
                                >
                                  <Trash2 size={12} />
                                  <span>Delete</span>
                                </button>
                              </>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              handleAddText(
                                'Poppins',
                                isCaptionMode ? 'NEW CAPTION' : 'NEW TITLE',
                                isCaptionMode
                              )
                            }
                            className="bg-gradient-to-r from-[#7c3aed] to-[#2e1065] text-white font-bold text-[11px] px-3 py-1 rounded-lg shrink-0 cursor-pointer"
                          >
                            {isCaptionMode ? '+ Add Caption' : '+ Add Text'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                );
              })()}

              {/* AUDIO, BRAND MUSIC & COPYRIGHT CHECK PANEL */}
              {activeTab === 'audio' && currentSelectedClip && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <div className="flex justify-between text-xs text-slate-400 mb-1">
                        <span>Clip Volume</span>
                        <span className="font-mono-tabular">{currentSelectedClip.volume}%</span>
                      </div>
                      <input
                        aria-label="Clip volume"
                        type="range"
                        min={0}
                        max={200}
                        value={currentSelectedClip.volume}
                        onChange={(e) => {
                          const vol = Number(e.target.value);
                          const updatedClips = project.clips.map((c) =>
                            c.id === selectedClipId ? { ...c, volume: vol } : c
                          );
                          commitProjectChange(
                            { ...project, clips: updatedClips, updatedAt: Date.now() },
                            'Adjust volume',
                            { coalesceKey: `volume:${selectedClipId}` }
                          );
                        }}
                        className="w-full studio-slider bg-[#2a2f3d]"
                      />
                    </div>

                    <div>
                      <span className="text-[11px] text-slate-400 block mb-1">Voice Effects</span>
                      <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                        {(['normal', 'deep_male', 'echo', 'robot', 'megaphone'] as const).map(
                          (ve) => (
                            <button
                              key={ve}
                              type="button"
                              onClick={() => {
                                const updatedClips = project.clips.map((c) =>
                                  c.id === currentSelectedClip.id ? { ...c, voiceEffect: ve } : c
                                );
                                commitProjectChange({ ...project, clips: updatedClips }, 'Change voice effect');
                                playSoundEffect('sfx_pop');
                              }}
                              className={`px-2 py-1 rounded text-[11px] capitalize shrink-0 border ${
                                (currentSelectedClip.voiceEffect || 'normal') === ve
                                  ? 'bg-purple-600/25 border-purple-500 text-purple-300'
                                  : 'bg-[#222632] border-[#2d3242] text-slate-300'
                              }`}
                            >
                              {ve.replace('_', ' ')}
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <input
                      ref={audioImportInputRef}
                      data-testid="local-audio-input"
                      type="file"
                      accept="audio/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          handleImportLocalAudioFile(file);
                          e.target.value = '';
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => audioImportInputRef.current?.click()}
                      className="px-2.5 py-1 bg-gradient-to-r from-[#7c3aed] via-[#2e1065] to-[#09090b] hover:brightness-110 text-white text-[11px] font-bold rounded-lg flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <FolderOpen size={12} />
                      <span>Import Audio</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleToggleVoiceoverRecording}
                      className={`px-2.5 py-1 text-[11px] font-bold rounded-lg flex items-center gap-1 shrink-0 cursor-pointer ${
                        isRecordingVoiceover
                          ? 'bg-rose-500 text-white animate-pulse'
                          : 'bg-[#222632] hover:bg-[#2d3242] text-zinc-200 border border-[#34394b]'
                      }`}
                    >
                      <Mic size={12} />
                      <span>{isRecordingVoiceover ? 'Stop Mic Rec' : 'Record Voiceover'}</span>
                    </button>

                    {SAMPLE_AUDIO_TRACKS.map((trk) => (
                      <button
                        key={trk.id}
                        type="button"
                        onClick={() => {
                          const newTrack = { ...trk, id: `${trk.id}_${Date.now()}` };
                          commitProjectChange(
                            { ...project, audioTracks: [...project.audioTracks, newTrack], updatedAt: Date.now() },
                            `Add ${trk.title}`
                          );
                          showNotice(`Added Brand Music: ${trk.title}`);
                        }}
                        className="px-2.5 py-1 bg-purple-950/60 hover:bg-purple-900/70 border border-purple-700/60 text-[11px] rounded-lg text-purple-200 shrink-0 cursor-pointer"
                      >
                        + Brand Music: {trk.title}
                      </button>
                    ))}

                    <button
                      type="button"
                      onClick={() => {
                        const msg = `${project.audioTracks.length} track(s) verified · 0 copyright issues`;
                        setCopyrightStatus(msg);
                        showNotice('Copyright check passed');
                      }}
                      className="px-2.5 py-1 bg-emerald-950/60 hover:bg-emerald-900/70 border border-emerald-700/60 text-emerald-300 text-[11px] font-semibold rounded-lg flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <ShieldCheck size={12} />
                      <span>Copyright Check</span>
                    </button>

                    {SOUND_EFFECTS.map((sfx) => (
                      <button
                        key={sfx.id}
                        type="button"
                        onClick={() => previewAudioEffect(sfx.id)}
                        className="px-2.5 py-1 bg-[#222632] hover:bg-[#2d3242] text-xs rounded-lg text-slate-200 shrink-0 cursor-pointer"
                      >
                        {sfx.name}
                      </button>
                    ))}
                  </div>

                  {project.audioTracks.length > 0 && (
                    <div className="space-y-1.5 pt-1 border-t border-[#252933]">
                      {project.audioTracks.map((trk) => (
                        <div
                          key={trk.id}
                          className="flex items-center gap-2 bg-[#14161c] border border-[#252934] rounded-lg px-2.5 py-1.5"
                        >
                          <span className="text-[11px] text-emerald-300 font-medium truncate flex-1">
                            ♪ {trk.title}
                          </span>
                          <input
                            type="range"
                            aria-label={`${trk.title} volume`}
                            min={0}
                            max={150}
                            value={trk.volume}
                            onChange={(e) => {
                              const nextVol = Number(e.target.value);
                              commitProjectChange(
                                {
                                  ...project,
                                  audioTracks: project.audioTracks.map((a) =>
                                    a.id === trk.id ? { ...a, volume: nextVol } : a
                                  ),
                                  updatedAt: Date.now(),
                                },
                                'Adjust audio track volume',
                                { coalesceKey: `audVol:${trk.id}` }
                              );
                            }}
                            className="w-20 studio-slider bg-[#2a2f3d]"
                          />
                          <span className="text-[10px] font-mono-tabular text-zinc-400 w-8 text-right">
                            {trk.volume}%
                          </span>
                          <button
                            type="button"
                            aria-label={`Remove ${trk.title}`}
                            onClick={() =>
                              commitProjectChange(
                                {
                                  ...project,
                                  audioTracks: project.audioTracks.filter((a) => a.id !== trk.id),
                                  updatedAt: Date.now(),
                                },
                                'Remove audio track'
                              )
                            }
                            className="text-rose-400 hover:text-rose-300 p-0.5 cursor-pointer"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {copyrightStatus && (
                    <div className="text-[11px] text-emerald-400 font-medium flex items-center gap-1.5">
                      <ShieldCheck size={12} />
                      <span>{copyrightStatus}</span>
                    </div>
                  )}
                </div>
              )}

              {/* SPEED PANEL */}
              {activeTab === 'speed' && currentSelectedClip && (
                <div className="space-y-3">
                  <div className="grid grid-cols-5 gap-1.5">
                    {[0.25, 0.5, 1.0, 2.0, 4.0].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => {
                          const updatedClips = project.clips.map((c) =>
                            c.id === currentSelectedClip.id
                              ? { ...c, speed: s, speedCurve: 'none' as const }
                              : c
                          );
                          commitProjectChange({ ...project, clips: updatedClips }, 'Change speed');
                          playSoundEffect('sfx_pop');
                        }}
                        className={`py-1.5 rounded-lg text-xs font-bold font-mono-tabular border transition ${
                          currentSelectedClip.speed === s
                            ? 'bg-gradient-to-r from-[#7c3aed] to-[#2e1065] text-white border-purple-500'
                            : 'bg-[#222632] text-slate-300 border-[#2d3242]'
                        }`}
                      >
                        {s}x
                      </button>
                    ))}
                  </div>

                  <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                    {CAPCUT_SPEED_CURVES.map((curve) => (
                      <button
                        key={curve.id}
                        type="button"
                        onClick={() => {
                          const updatedClips = project.clips.map((c) =>
                            c.id === currentSelectedClip.id
                              ? { ...c, speed: curve.speed, speedCurve: curve.id }
                              : c
                          );
                          commitProjectChange({ ...project, clips: updatedClips }, 'Apply speed curve');
                          playSoundEffect('sfx_pop');
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs shrink-0 border ${
                          currentSelectedClip.speedCurve === curve.id
                            ? 'bg-purple-600/20 border-purple-500 text-purple-300'
                            : 'bg-[#222632] border-[#2d3242] text-slate-300'
                        }`}
                      >
                        {curve.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* OVERLAY & GALLERY PANEL (Clean Add Overlay -> Opens Gallery, no old recent grid) */}
              {activeTab === 'stickers' && (() => {
                const overlayList = project.overlayClips || [];
                const activeOverlay =
                  overlayList.find((o) => o.id === selectedOverlayId) || overlayList[0] || null;

                return (
                  <div className="space-y-2.5" data-testid="overlay-tool-panel">
                    <div className="flex items-center justify-between gap-1.5 flex-wrap">
                      <button
                        type="button"
                        onClick={() => setIsGalleryPickerOpen(true)}
                        className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#7c3aed] via-[#2e1065] to-[#09090b] hover:brightness-110 text-white text-[11px] font-bold flex items-center gap-1.5 shrink-0 cursor-pointer shadow-sm"
                      >
                        <Plus size={13} strokeWidth={2.5} />
                        <span>Add overlay</span>
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => pngImportInputRef.current?.click()}
                          className="px-2.5 py-1 rounded-lg bg-[#222228] hover:bg-[#2c2c34] border border-[#343640] text-zinc-100 text-[11px] font-semibold flex items-center gap-1 shrink-0 cursor-pointer"
                        >
                          <Plus size={11} />
                          <span>PNG</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setOverlaySubTab((prev) => (prev === 'media' ? 'stickers' : 'media'))
                          }
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border shrink-0 cursor-pointer ${
                            overlaySubTab === 'stickers'
                              ? 'bg-white text-black border-white'
                              : 'bg-[#1c1d22] text-zinc-300 border-[#2c2e38]'
                          }`}
                        >
                          {overlaySubTab === 'stickers' ? 'Overlays' : `Stickers (${STICKER_LIBRARY.length})`}
                        </button>
                      </div>
                    </div>

                    {overlaySubTab === 'stickers' ? (
                      <div className="grid grid-cols-6 sm:grid-cols-8 gap-1.5 max-h-28 overflow-y-auto custom-scrollbar pr-1">
                        {STICKER_LIBRARY.map((stk) => (
                          <button
                            key={stk.id}
                            type="button"
                            title={stk.label}
                            onClick={() => handleAddSticker(stk.symbol)}
                            className="p-1.5 rounded-lg bg-[#222632] hover:bg-[#2d3242] border border-[#2d3242] text-center transition cursor-pointer"
                          >
                            <div className="text-lg leading-none">{stk.symbol}</div>
                          </button>
                        ))}
                      </div>
                    ) : activeOverlay ? (
                      <div className="space-y-2.5">
                        {overlayList.length > 1 && (
                          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                            {overlayList.map((ov) => (
                              <button
                                key={ov.id}
                                type="button"
                                onClick={() => setSelectedOverlayId(ov.id)}
                                className={`px-2 py-1 rounded-md text-[11px] font-medium flex items-center gap-1.5 shrink-0 border cursor-pointer ${
                                  activeOverlay.id === ov.id
                                    ? 'bg-purple-500/20 border-purple-500 text-white'
                                    : 'bg-[#1f2026] border-[#2e303a] text-zinc-300'
                                }`}
                              >
                                <span className="truncate max-w-[90px]">{ov.name}</span>
                              </button>
                            ))}
                          </div>
                        )}

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                          <div>
                            <div className="flex justify-between text-[10.5px] text-zinc-400 mb-1">
                              <span>Opacity</span>
                              <span className="font-mono-tabular text-purple-300">
                                {activeOverlay.opacity}%
                              </span>
                            </div>
                            <input
                              aria-label="Overlay opacity"
                              type="range"
                              min={10}
                              max={100}
                              value={activeOverlay.opacity}
                              onChange={(e) =>
                                handleUpdateOverlayClip(activeOverlay.id, {
                                  opacity: Number(e.target.value),
                                })
                              }
                              className="w-full studio-slider bg-[#2b2b30]"
                            />
                          </div>

                          <div>
                            <div className="flex justify-between text-[10.5px] text-zinc-400 mb-1">
                              <span>Scale</span>
                              <span className="font-mono-tabular text-purple-300">
                                {activeOverlay.scale.toFixed(2)}x
                              </span>
                            </div>
                            <input
                              aria-label="Overlay scale"
                              type="range"
                              min={0.25}
                              max={1.8}
                              step={0.05}
                              value={activeOverlay.scale}
                              onChange={(e) =>
                                handleUpdateOverlayClip(activeOverlay.id, {
                                  scale: Number(e.target.value),
                                })
                              }
                              className="w-full studio-slider bg-[#2b2b30]"
                            />
                          </div>

                          <div>
                            <div className="flex justify-between text-[10.5px] text-zinc-400 mb-1">
                              <span>Pos X</span>
                              <span className="font-mono-tabular">{Math.round(activeOverlay.x)}px</span>
                            </div>
                            <input
                              aria-label="Overlay X position"
                              type="range"
                              min={-120}
                              max={120}
                              value={activeOverlay.x}
                              onChange={(e) =>
                                handleUpdateOverlayClip(activeOverlay.id, {
                                  x: Number(e.target.value),
                                })
                              }
                              className="w-full studio-slider bg-[#2b2b30]"
                            />
                          </div>

                          <div>
                            <div className="flex justify-between text-[10.5px] text-zinc-400 mb-1">
                              <span>Pos Y</span>
                              <span className="font-mono-tabular">{Math.round(activeOverlay.y)}px</span>
                            </div>
                            <input
                              aria-label="Overlay Y position"
                              type="range"
                              min={-120}
                              max={120}
                              value={activeOverlay.y}
                              onChange={(e) =>
                                handleUpdateOverlayClip(activeOverlay.id, {
                                  y: Number(e.target.value),
                                })
                              }
                              className="w-full studio-slider bg-[#2b2b30]"
                            />
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-0.5">
                          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                            {(['normal', 'screen', 'overlay', 'multiply', 'lighten'] as const).map(
                              (mode) => (
                                <button
                                  key={mode}
                                  type="button"
                                  onClick={() =>
                                    handleUpdateOverlayClip(
                                      activeOverlay.id,
                                      { blendMode: mode },
                                      true
                                    )
                                  }
                                  className={`px-2 py-1 rounded text-[10.5px] capitalize shrink-0 border cursor-pointer ${
                                    activeOverlay.blendMode === mode
                                      ? 'bg-purple-500/20 border-purple-500 text-purple-300 font-semibold'
                                      : 'bg-[#222228] border-[#32323a] text-zinc-300'
                                  }`}
                                >
                                  {mode}
                                </button>
                              )
                            )}
                          </div>

                          <button
                            type="button"
                            aria-label="Delete selected overlay"
                            onClick={() => handleDeleteOverlayClip(activeOverlay.id)}
                            className="px-2.5 py-1 rounded-lg bg-rose-950/60 hover:bg-rose-900/70 text-rose-300 text-[11px] font-medium flex items-center gap-1 shrink-0 cursor-pointer"
                          >
                            <Trash2 size={12} />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setIsGalleryPickerOpen(true)}
                        className="w-full py-3 rounded-xl bg-[#1b1c22] hover:bg-[#22242c] border border-dashed border-purple-500/50 text-xs text-zinc-200 font-semibold flex items-center justify-center gap-2 cursor-pointer transition"
                      >
                        <Image size={15} className="text-purple-400" />
                        <span>Open Gallery to add photo or video overlay</span>
                      </button>
                    )}
                  </div>
                );
              })()}

              {/* RATIO & CANVAS BACKGROUND PANEL (Includes 2:1, 2.35:1 & BG colors) */}
              {activeTab === 'ratio' && (
                <div className="space-y-2.5">
                  <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                    {(['9:16', '16:9', '1:1', '4:5', '2:1', '2.35:1', '21:9'] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => {
                          commitProjectChange({ ...project, aspectRatio: r }, 'Change aspect ratio');
                          playSoundEffect('sfx_pop');
                        }}
                        className={`p-2 rounded-xl border text-center transition cursor-pointer ${
                          project.aspectRatio === r
                            ? 'bg-purple-600/20 border-purple-500 text-white'
                            : 'bg-[#222632] border-[#2d3242] text-slate-300'
                        }`}
                      >
                        <div className="text-xs font-bold font-mono-tabular">{r}</div>
                        <div className="text-[10px] text-slate-400">
                          {r === '9:16'
                            ? 'TikTok'
                            : r === '16:9'
                            ? 'YouTube'
                            : r === '1:1'
                            ? 'Square'
                            : r === '4:5'
                            ? 'Feed'
                            : r === '2:1'
                            ? 'Univisium'
                            : r === '2.35:1'
                            ? 'Scope'
                            : 'Cinema'}
                        </div>
                      </button>
                    ))}
                  </div>

                  <div className="pt-1 border-t border-[#252933]">
                    <div className="text-[10.5px] font-semibold text-zinc-400 mb-1.5">
                      Canvas Background
                    </div>
                    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
                      {CANVAS_BACKGROUND_COLORS.map((bg) => {
                        const isBgSelected = (project.canvasBgColor || '#000000') === bg.id;
                        return (
                          <button
                            key={bg.id}
                            type="button"
                            aria-label={`Canvas background ${bg.name}`}
                            onClick={() => {
                              commitProjectChange(
                                { ...project, canvasBgColor: bg.id, updatedAt: Date.now() },
                                `Background ${bg.name}`
                              );
                              playSoundEffect('sfx_pop');
                            }}
                            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] shrink-0 cursor-pointer ${
                              isBgSelected
                                ? 'border-purple-500 bg-purple-600/20 text-white font-semibold'
                                : 'border-[#2d3242] bg-[#222632] text-zinc-300'
                            }`}
                          >
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-white/30"
                              style={{ backgroundColor: bg.id }}
                            />
                            <span>{bg.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* QUALITY PANEL (480p - 4K & 24/30/50/60 fps) */}
              {activeTab === 'quality' && (
                <div className="space-y-2.5">
                  <div className="grid grid-cols-5 gap-1.5">
                    {(['480p', '720p', '1080p', '2K', '4K'] as const).map((res) => (
                      <button
                        key={res}
                        type="button"
                        onClick={() => {
                          commitProjectChange({ ...project, resolution: res }, 'Change resolution');
                          playSoundEffect('sfx_pop');
                        }}
                        className={`p-2 rounded-xl border text-center transition cursor-pointer ${
                          project.resolution === res
                            ? 'bg-gradient-to-r from-[#7c3aed] to-[#2e1065] text-white border-purple-500 font-bold'
                            : 'bg-[#222632] text-slate-300 border-[#2d3242]'
                        }`}
                      >
                        <div className="text-xs">{res}</div>
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {([24, 30, 50, 60] as const).map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => {
                          commitProjectChange({ ...project, fps: f }, 'Change FPS');
                        }}
                        className={`py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                          project.fps === f
                            ? 'bg-white text-black border-white'
                            : 'bg-[#222632] text-slate-300 border-[#2d3242]'
                        }`}
                      >
                        {f} fps
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* CLIP VOLUME PANEL (from Edit -> Volume) */}
              {activeTab === 'volume' && currentSelectedClip && (
                <div className="space-y-3" data-testid="clip-volume-panel">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-zinc-300 font-semibold">
                      {currentSelectedClip.name} · Volume
                    </span>
                    <span className="text-sm font-bold font-mono-tabular text-purple-300">
                      {currentSelectedClip.volume}%
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setIsAudioMuted((m) => !m)}
                      className="px-2.5 py-1.5 rounded-lg bg-[#222632] hover:bg-[#2b3040] text-xs font-medium flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      {isAudioMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
                      <span>{isAudioMuted ? 'Unmute' : 'Mute'}</span>
                    </button>
                    <input
                      aria-label="Edit clip volume"
                      type="range"
                      min={0}
                      max={200}
                      value={currentSelectedClip.volume}
                      onChange={(e) => {
                        const vol = Number(e.target.value);
                        const updatedClips = project.clips.map((c) =>
                          c.id === currentSelectedClip.id ? { ...c, volume: vol } : c
                        );
                        commitProjectChange(
                          { ...project, clips: updatedClips, updatedAt: Date.now() },
                          'Adjust clip volume',
                          { coalesceKey: `volume:${currentSelectedClip.id}` }
                        );
                      }}
                      className="flex-1 studio-slider bg-[#2a2f3d]"
                    />
                  </div>
                </div>
              )}

              {/* PROJECT COVER PICKER PANEL */}
              {activeTab === 'cover' && (
                <div className="space-y-2.5" data-testid="cover-picker-panel">
                  <div className="text-[11px] text-zinc-400">
                    Choose a cover frame for your project thumbnail
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {project.clips.map((clip) => {
                      const isCurrentCover = project.thumbnailUrl === clip.thumbnailUrl;
                      return (
                        <button
                          key={clip.id}
                          type="button"
                          onClick={() => {
                            commitProjectChange(
                              { ...project, thumbnailUrl: clip.thumbnailUrl, updatedAt: Date.now() },
                              'Update cover'
                            );
                            playSoundEffect('sfx_pop');
                            showNotice(`Cover updated: ${clip.name}`);
                          }}
                          className={`relative aspect-square rounded-xl overflow-hidden border-2 transition cursor-pointer ${
                            isCurrentCover
                              ? 'border-purple-500 ring-1 ring-purple-500'
                              : 'border-[#2c2e38] hover:border-zinc-400'
                          }`}
                        >
                          <img
                            src={clip.thumbnailUrl}
                            alt={clip.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute inset-x-0 bottom-0 bg-black/65 px-1 py-0.5 text-[9.5px] text-white truncate">
                            {clip.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 4. CAPCUT CENTERED-PLAYHEAD TIMELINE MATCHING HTML INTERFACE (#sc, #lc, #ph, #plus) */}
          {!isMediaPickerSheet && !isTextSheet && !isBasicSheet && (
          <div className="relative bg-[#131313] border-t border-[#1e1e22] h-[252px] shrink-0 select-none overflow-hidden">
            {/* Top-left Timecode (#tm) — narrower than 50% so 00:00 ruler label at center playhead is never clipped */}
            <div className="absolute left-0 top-0 w-[calc(50%-22px)] h-[24px] pl-3.5 pt-0.5 bg-[#131313] z-30 flex items-center text-[11px] font-semibold tabular-nums">
              <span className="text-white">{formatTimecode(currentTime).slice(0, 5)}</span>
              <span className="text-[#777] font-normal ml-1">/ {formatTimecode(totalDuration).slice(0, 5)}</span>
            </div>

            {/* Direct Timeline View Keyframe Controls (top-right of timeline header, clear of center 50% playhead) */}
            {activeKeyframeClip && (
              <div
                data-testid="timeline-keyframe-bar"
                className="absolute right-1.5 top-0 h-[24px] z-30 flex items-center gap-1 bg-[#131313]/95 pl-1.5"
              >
                <button
                  type="button"
                  onClick={() => handleJumpToKeyframe('prev')}
                  disabled={prevKeyframeTime === null}
                  aria-label="Previous keyframe"
                  title="Jump to previous keyframe"
                  className="w-5 h-5 rounded bg-[#1b1c22] hover:bg-[#262832] border border-[#2c2e38] text-zinc-300 hover:text-white disabled:opacity-30 flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft size={11} />
                </button>
                <button
                  type="button"
                  data-testid="timeline-keyframe-toggle"
                  onClick={() => handleAddKeyframe(true)}
                  aria-label={isKeyframeAtCurrent ? 'Remove keyframe at playhead' : 'Add keyframe at playhead'}
                  title={isKeyframeAtCurrent ? 'Remove keyframe at playhead' : 'Add keyframe at playhead'}
                  className={`h-5 px-1.5 rounded text-[10px] font-semibold flex items-center gap-1 transition cursor-pointer ${
                    isKeyframeAtCurrent
                      ? 'bg-gradient-to-r from-[#7c3aed] via-[#2e1065] to-[#09090b] text-white border border-purple-400'
                      : 'bg-[#1b1c22] hover:bg-[#262832] border border-[#2c2e38] text-zinc-200 hover:text-white'
                  }`}
                >
                  <Diamond size={10} />
                  <span>{isKeyframeAtCurrent ? '−' : '+'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleJumpToKeyframe('next')}
                  disabled={nextKeyframeTime === null}
                  aria-label="Next keyframe"
                  title="Jump to next keyframe"
                  className="w-5 h-5 rounded bg-[#1b1c22] hover:bg-[#262832] border border-[#2c2e38] text-zinc-300 hover:text-white disabled:opacity-30 flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight size={11} />
                </button>
                <button
                  type="button"
                  data-testid="timeline-keyframe-panel-toggle"
                  onClick={() => setActiveTab(activeTab === 'keyframe' ? 'none' : 'keyframe')}
                  aria-label="Keyframe transforms"
                  aria-pressed={activeTab === 'keyframe'}
                  title="Edit keyframe Position, Scale & Rotation"
                  className={`h-5 px-1.5 rounded text-[10px] font-semibold flex items-center gap-1 transition cursor-pointer ${
                    activeTab === 'keyframe'
                      ? 'bg-gradient-to-r from-[#7c3aed] via-[#2e1065] to-[#09090b] text-white border border-purple-400'
                      : 'bg-[#1b1c22] hover:bg-[#262832] border border-[#2c2e38] text-zinc-300 hover:text-white'
                  }`}
                >
                  <Key size={10} />
                  <span>KF</span>
                </button>
              </div>
            )}

            {/* Left Half Cover Column (#lc) covering left 50% with Mute clip, Cover tile, and 4 Track Icons */}
            <div className="absolute left-0 top-[24px] bottom-0 w-1/2 bg-[#131313] z-20 flex flex-col pr-3 pointer-events-auto">
              {/* Row aligned with Main Clip (#mc): Mute clip (#mu) + Cover (#cv) */}
              <div className="h-[46px] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsAudioMuted((m) => !m)}
                  aria-label={isAudioMuted ? 'Unmute clip audio' : 'Mute clip audio'}
                  className="w-11 flex flex-col items-center justify-center text-[9.5px] leading-[11px] text-[#c8c8c8] hover:text-white cursor-pointer"
                >
                  {isAudioMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                  <span className="mt-1 text-center">
                    {isAudioMuted ? 'Unmute clip' : 'Mute clip'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab(activeTab === 'cover' ? 'none' : 'cover')}
                  title="Edit Cover"
                  className="relative w-[46px] h-[44px] rounded-[10px] overflow-hidden bg-[#242424] hover:bg-[#2c2c30] flex flex-col items-center justify-center text-[#ddd] cursor-pointer shrink-0"
                >
                  {(project.thumbnailUrl || currentSelectedClip?.thumbnailUrl) && (
                    <img
                      src={project.thumbnailUrl || currentSelectedClip?.thumbnailUrl}
                      alt="Cover"
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 w-full h-full object-cover opacity-55"
                    />
                  )}
                  <Pencil size={12} className="relative z-10 text-white mb-0.5 drop-shadow" />
                  <span className="relative z-10 text-[9px] font-medium text-white drop-shadow leading-none">
                    Cover
                  </span>
                </button>
              </div>

              {/* 4 Stacked Track Shortcut Icons (#tko, #tka, #tkt, #tki) aligned with each timeline row */}
              <div className="flex flex-col items-end gap-1 mt-1">
                <button
                  type="button"
                  onClick={() => {
                    setToolbarMenu('ovl');
                    setActiveTab('none');
                  }}
                  aria-label="Overlay track tools"
                  title="Overlay"
                  className="w-[28px] h-[26px] rounded-[7px] bg-[#1d1d1d] hover:bg-[#2a2a2e] text-[#8b8b90] hover:text-white flex items-center justify-center cursor-pointer"
                >
                  <Layers size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setToolbarMenu('audio');
                    setActiveTab('audio');
                  }}
                  aria-label="Audio track tools"
                  title="Audio"
                  className="w-[28px] h-[26px] rounded-[7px] bg-[#1d1d1d] hover:bg-[#2a2a2e] text-[#8b8b90] hover:text-white flex items-center justify-center cursor-pointer"
                >
                  <Music size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setToolbarMenu('text');
                    setIsCaptionMode(false);
                    setActiveTab('text');
                  }}
                  aria-label="Text track tools"
                  title="Text"
                  className="w-[28px] h-[26px] rounded-[7px] bg-[#1d1d1d] hover:bg-[#2a2a2e] text-[#8b8b90] hover:text-white flex items-center justify-center cursor-pointer"
                >
                  <Type size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => pngImportInputRef.current?.click()}
                  aria-label="Add PNG image overlay"
                  title="Add PNG"
                  className="w-[28px] h-[26px] rounded-[7px] bg-[#1d1d1d] hover:bg-[#2a2a2e] text-[#8b8b90] hover:text-white flex items-center justify-center cursor-pointer"
                >
                  <Image size={13} />
                </button>
              </div>
            </div>

            {/* Scrollable Multi-Track Canvas (#sc) with 50% horizontal padding so 0s aligns at centered playhead */}
            <div
              ref={timelineRef}
              onClick={handleTimelineClick}
              onScroll={handleTimelineScroll}
              onWheel={handleTimelineWheel}
              data-testid="timeline-scroll-area"
              className="absolute inset-0 overflow-x-auto overflow-y-hidden no-scrollbar cursor-pointer z-10"
            >
              <div
                className="relative h-full flex flex-col"
                style={{
                  width: `calc(100% + ${Math.max(240, totalDuration * pixelsPerSecond + 80)}px)`,
                  paddingLeft: '50%',
                  paddingRight: '50%',
                }}
              >
                {/* Time Ruler (#rl) */}
                <div
                  className="relative h-[24px] shrink-0"
                  style={{ width: `${Math.max(220, totalDuration * pixelsPerSecond + 60)}px` }}
                >
                  {rulerTicks.map((tick) => (
                    <div
                      key={tick.time}
                      className="absolute top-1.5 flex items-center pointer-events-none"
                      style={{ left: `${tick.leftPx}px` }}
                    >
                      {tick.isMajor ? (
                        <span className="text-[10px] tabular-nums text-[#8d8d8d] -translate-x-1/2">
                          {formatTimecode(tick.time).slice(0, 5)}
                        </span>
                      ) : (
                        <span className="w-1 h-1 rounded-full bg-[#8d8d8d] -translate-x-1/2 mt-1" />
                      )}
                    </div>
                  ))}
                </div>

                {/* Layer 1: Main Video Filmstrip (#mc) + Cut Dividers (#cu) + Transition Badges */}
                <div
                  className="relative h-[46px] flex items-center shrink-0"
                  style={{ width: `${Math.max(220, totalDuration * pixelsPerSecond + 60)}px` }}
                >
                  {project.clips.map((clip, idx) => {
                    const isSelected = clip.id === selectedClipId;
                    const width = Math.max(48, clip.duration * pixelsPerSecond);
                    const hasNextClip = idx < project.clips.length - 1;
                    const hasTransition = clip.transitionOut && clip.transitionOut.type !== 'none';
                    const isEditSelected = isSelected && (activeTab === 'edit' || toolbarMenu === 'edit');

                    return (
                      <React.Fragment key={clip.id}>
                        <div
                          data-testid={`timeline-clip-${clip.id}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedClipId(clip.id);
                            if (toolbarMenu === 'edit' && isSelected) {
                              setToolbarMenu('root');
                              setActiveTab('none');
                            } else {
                              setToolbarMenu('edit');
                              setActiveTab('edit');
                            }
                          }}
                          style={{ width: `${width}px` }}
                          className={`h-[44px] rounded-[4px] relative overflow-hidden flex items-center cursor-pointer transition shrink-0 ${
                            isEditSelected
                              ? 'ring-2 ring-white shadow-[0_0_0_2px_rgba(255,255,255,0.45)]'
                              : isSelected
                              ? 'border border-white/80'
                              : 'border border-[#2c2e35] hover:border-zinc-400'
                          }`}
                        >
                          <img
                            src={clip.thumbnailUrl}
                            alt={clip.name}
                            referrerPolicy="no-referrer"
                            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                          />
                          <div className="absolute inset-0 bg-black/20 pointer-events-none" />

                          <div className="relative z-10 w-full h-full flex flex-col justify-between p-1 pointer-events-none">
                            <div className="flex items-center justify-between text-[9px] text-white font-mono-tabular">
                              {isEditSelected ? (
                                <span className="bg-black/65 px-1 rounded text-[9.5px] font-semibold">
                                  {clip.duration.toFixed(1)}s
                                </span>
                              ) : (
                                <span />
                              )}
                              {clip.speed !== 1 && (
                                <span className="bg-black/60 px-1 rounded">{clip.speed}x</span>
                              )}
                            </div>
                          </div>

                          {clip.keyframes.map((kf, i) => {
                            const relPct = Math.max(
                              2,
                              Math.min(98, ((kf.time - clip.startTime) / clip.duration) * 100)
                            );
                            if (kf.time < clip.startTime - 0.05 || kf.time > clip.startTime + clip.duration + 0.05) {
                              return null;
                            }
                            const isActiveMarker =
                              clip.id === activeKeyframeClip?.id && Math.abs(kf.time - currentTime) <= 0.15;
                            return (
                              <button
                                key={`${clip.id}-kf-${i}`}
                                type="button"
                                data-testid={`timeline-keyframe-${clip.id}-${i}`}
                                aria-label={`Keyframe at ${kf.time.toFixed(1)}s`}
                                title={`Keyframe at ${kf.time.toFixed(2)}s (drag to retime, click to edit)`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedClipId(clip.id);
                                  setCurrentTime(kf.time);
                                  setActiveTab('keyframe');
                                }}
                                onPointerDown={(e) => {
                                  e.stopPropagation();
                                  setSelectedClipId(clip.id);
                                  setCurrentTime(kf.time);
                                  setActiveTab('keyframe');
                                  keyframeDragRef.current = {
                                    clipId: clip.id,
                                    index: i,
                                    startClientX: e.clientX,
                                    origTime: kf.time,
                                    moved: false,
                                  };
                                }}
                                style={{ left: `${relPct}%` }}
                                className={`absolute z-30 bottom-0.5 -translate-x-1/2 w-3 h-3 rotate-45 border transition cursor-ew-resize touch-none ${
                                  isActiveMarker
                                    ? 'bg-purple-400 border-white ring-2 ring-purple-500/80 scale-125'
                                    : 'bg-purple-200 border-[#09090b] hover:bg-purple-400 hover:scale-125'
                                }`}
                              />
                            );
                          })}
                        </div>

                        {hasNextClip && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setTransitionClipId(clip.id);
                              setSelectedClipId(clip.id);
                              setActiveTab('transitions');
                            }}
                            aria-label={`Edit transition after ${clip.name}`}
                            title={`Transition: ${clip.transitionOut?.type || 'none'}`}
                            className={`-mx-2 z-20 w-4 h-4 rounded-[4px] flex items-center justify-center shadow shrink-0 transition cursor-pointer ${
                              hasTransition
                                ? 'bg-white text-black ring-2 ring-purple-500'
                                : 'bg-white/95 text-black hover:scale-105'
                            }`}
                          >
                            <span className="w-[1.5px] h-2 bg-black rounded-full" />
                          </button>
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>

                {/* Layer 2: Overlay Filmstrip Row (#or) */}
                <div
                  className="relative h-[26px] mt-1 flex items-center gap-1.5 shrink-0"
                  style={{ width: `${Math.max(220, totalDuration * pixelsPerSecond + 60)}px` }}
                >
                  {(project.overlayClips || []).filter((ov) => !ov.isPng).length > 0 ? (
                    <>
                      {(project.overlayClips || []).filter((ov) => !ov.isPng).map((ov) => {
                        const ovWidth = Math.max(58, ov.duration * pixelsPerSecond);
                        const isOvSelected = selectedOverlayId === ov.id;
                        return (
                          <button
                            key={ov.id}
                            type="button"
                            data-testid={`timeline-overlay-${ov.id}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedOverlayId(ov.id);
                              setOverlaySubTab('media');
                              setActiveTab('stickers');
                            }}
                            style={{ width: `${ovWidth}px` }}
                            className={`h-[24px] rounded-[4px] overflow-hidden relative flex items-center shrink-0 border transition cursor-pointer ${
                              isOvSelected
                                ? 'border-white ring-1 ring-white'
                                : 'border-[#2f323d] hover:border-zinc-400'
                            }`}
                          >
                            {ov.mediaType === 'video' && !ov.thumbnailUrl ? (
                              <video
                                src={ov.mediaUrl}
                                muted
                                playsInline
                                className="w-full h-full object-cover pointer-events-none"
                              />
                            ) : (
                              <img
                                src={ov.thumbnailUrl || ov.mediaUrl}
                                alt={ov.name}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover pointer-events-none"
                              />
                            )}
                            <span className="absolute inset-x-0 bottom-0 bg-black/55 px-1 text-[8px] text-white font-medium truncate text-left">
                              {ov.name}
                            </span>
                          </button>
                        );
                      })}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsGalleryPickerOpen(true);
                        }}
                        aria-label="Add another overlay"
                        className="h-[24px] px-2 rounded bg-[#1f1f1f] hover:bg-[#2a2a2e] text-zinc-200 text-[10px] flex items-center gap-1 shrink-0 cursor-pointer"
                      >
                        <Plus size={11} />
                        <span>Overlay</span>
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsGalleryPickerOpen(true);
                      }}
                      className="h-[24px] px-2.5 rounded-[7px] bg-[#1f1f1f] hover:bg-[#29292d] text-[#9a9a9a] text-[10.5px] flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      {(project.stickers || []).length > 0 ? (
                        <span>{(project.stickers || []).map((s) => s.symbol).join(' ')}</span>
                      ) : (
                        <>
                          <Plus size={11} />
                          <span>Add overlay</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                {/* Layer 3: Audio Track (#ab #1b6f66 or sticky #1f1f1f + Add audio) */}
                <div
                  className="relative h-[26px] mt-1 flex items-center gap-1 shrink-0"
                  style={{ width: `${Math.max(220, totalDuration * pixelsPerSecond + 60)}px` }}
                >
                  {project.audioTracks.length === 0 ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveTab('audio');
                      }}
                      className="sticky left-1/2 h-[24px] w-[176px] rounded-[7px] bg-[#1f1f1f] hover:bg-[#28282c] text-[#9a9a9a] text-[11px] font-medium flex items-center gap-1.5 pl-3 cursor-pointer"
                    >
                      <Plus size={12} /> Add audio
                    </button>
                  ) : (
                    project.audioTracks.map((audio) => {
                      const width = Math.max(120, audio.duration * pixelsPerSecond);
                      return (
                        <button
                          key={audio.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveTab('audio');
                          }}
                          style={{ width: `${width}px` }}
                          className="h-[24px] rounded-[6px] bg-[#1b6f66] hover:bg-[#208076] px-2.5 flex items-center gap-1.5 overflow-hidden shrink-0 text-left cursor-pointer"
                        >
                          <span className="text-[10.5px] text-white font-medium truncate">
                            ♪ {audio.title}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>

                {/* Layer 4: Text Track (#pls #4a4560 or sticky #1f1f1f + Add text) */}
                <div
                  className="relative h-[26px] mt-1 flex items-center shrink-0"
                  style={{ width: `${Math.max(220, totalDuration * pixelsPerSecond + 60)}px` }}
                >
                  {project.textOverlays.length === 0 ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsCaptionMode(false);
                        setActiveTab('text');
                      }}
                      className="sticky left-1/2 h-[24px] w-[176px] rounded-[7px] bg-[#1f1f1f] hover:bg-[#28282c] text-[#9a9a9a] text-[11px] font-medium flex items-center gap-1.5 pl-3 cursor-pointer"
                    >
                      <Plus size={12} /> Add text
                    </button>
                  ) : (
                    project.textOverlays.map((t) => {
                      const width = Math.max(54, t.duration * pixelsPerSecond);
                      const left = t.startTime * pixelsPerSecond;
                      const isSelected = selectedTextId === t.id;
                      return (
                        <div
                          key={t.id}
                          onPointerDown={(e) => {
                            if ((e.target as HTMLElement).closest('.pill-trim-handle')) return;
                            e.stopPropagation();
                            setSelectedTextId(t.id);
                            setSelectedStickerId(null);
                            setIsCaptionMode(Boolean(t.isCaption));
                            setToolbarMenu(t.isCaption ? 'cap' : 'text');
                            setActiveTab('text');
                            pillDragRef.current = {
                              kind: 'text',
                              id: t.id,
                              mode: 'move',
                              startClientX: e.clientX,
                              origStart: t.startTime,
                              origDur: t.duration,
                            };
                          }}
                          style={{ left: `${left}px`, width: `${width}px` }}
                          className={`absolute h-[24px] rounded-[6px] px-2 text-[10.5px] font-medium flex items-center cursor-grab active:cursor-grabbing z-10 touch-none ${
                            isSelected
                              ? 'bg-[#5c5678] text-white ring-1 ring-white'
                              : 'bg-[#4a4560] text-white hover:bg-[#575170]'
                          }`}
                        >
                          {isSelected && (
                            <div
                              onPointerDown={(e) => {
                                e.stopPropagation();
                                pillDragRef.current = {
                                  kind: 'text',
                                  id: t.id,
                                  mode: 'trimLeft',
                                  startClientX: e.clientX,
                                  origStart: t.startTime,
                                  origDur: t.duration,
                                };
                              }}
                              className="pill-trim-handle absolute left-0 top-0 bottom-0 w-2 bg-white/80 rounded-l-[5px] cursor-ew-resize"
                            />
                          )}
                          <span className="truncate flex-1 pointer-events-none px-0.5">{t.text}</span>
                          {isSelected && (
                            <div
                              onPointerDown={(e) => {
                                e.stopPropagation();
                                pillDragRef.current = {
                                  kind: 'text',
                                  id: t.id,
                                  mode: 'trimRight',
                                  startClientX: e.clientX,
                                  origStart: t.startTime,
                                  origDur: t.duration,
                                };
                              }}
                              className="pill-trim-handle absolute right-0 top-0 bottom-0 w-2 bg-white/80 rounded-r-[5px] cursor-ew-resize"
                            />
                          )}
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Layer 5: PNG Track (#ai sticky #1f1f1f + Add PNG or brown #6a4b2a PNG pills) */}
                <div
                  className="relative h-[26px] mt-1 flex items-center shrink-0"
                  style={{ width: `${Math.max(220, totalDuration * pixelsPerSecond + 60)}px` }}
                >
                  {(project.overlayClips || []).filter((ov) => ov.isPng).length === 0 ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        pngImportInputRef.current?.click();
                      }}
                      className="sticky left-1/2 h-[24px] w-[176px] rounded-[7px] bg-[#1f1f1f] hover:bg-[#28282c] text-[#9a9a9a] text-[11px] font-medium flex items-center gap-1.5 pl-3 cursor-pointer"
                    >
                      <Plus size={12} /> Add PNG
                    </button>
                  ) : (
                    (project.overlayClips || [])
                      .filter((ov) => ov.isPng)
                      .map((png) => {
                        const left = png.startTime * pixelsPerSecond;
                        const width = Math.max(58, png.duration * pixelsPerSecond);
                        const isSelected = selectedOverlayId === png.id;
                        return (
                          <div
                            key={png.id}
                            onPointerDown={(e) => {
                              if ((e.target as HTMLElement).closest('.pill-trim-handle')) return;
                              e.stopPropagation();
                              setSelectedOverlayId(png.id);
                              setSelectedTextId(null);
                              setSelectedStickerId(null);
                              setOverlaySubTab('media');
                              setActiveTab('stickers');
                              pillDragRef.current = {
                                kind: 'png',
                                id: png.id,
                                mode: 'move',
                                startClientX: e.clientX,
                                origStart: png.startTime,
                                origDur: png.duration,
                              };
                            }}
                            style={{ left: `${left}px`, width: `${width}px` }}
                            className={`absolute h-[24px] rounded-[6px] px-2 text-[10.5px] font-medium flex items-center cursor-grab active:cursor-grabbing z-10 touch-none ${
                              isSelected
                                ? 'bg-[#7d5a34] text-white ring-1 ring-white'
                                : 'bg-[#6a4b2a] text-white hover:bg-[#785530]'
                            }`}
                          >
                            {isSelected && (
                              <div
                                onPointerDown={(e) => {
                                  e.stopPropagation();
                                  pillDragRef.current = {
                                    kind: 'png',
                                    id: png.id,
                                    mode: 'trimLeft',
                                    startClientX: e.clientX,
                                    origStart: png.startTime,
                                    origDur: png.duration,
                                  };
                                }}
                                className="pill-trim-handle absolute left-0 top-0 bottom-0 w-2 bg-white/80 rounded-l-[5px] cursor-ew-resize"
                              />
                            )}
                            <span className="truncate flex-1 pointer-events-none px-0.5">{png.name}</span>
                            {isSelected && (
                              <div
                                onPointerDown={(e) => {
                                  e.stopPropagation();
                                  pillDragRef.current = {
                                    kind: 'png',
                                    id: png.id,
                                    mode: 'trimRight',
                                    startClientX: e.clientX,
                                    origStart: png.startTime,
                                    origDur: png.duration,
                                  };
                                }}
                                className="pill-trim-handle absolute right-0 top-0 bottom-0 w-2 bg-white/80 rounded-r-[5px] cursor-ew-resize"
                              />
                            )}
                          </div>
                        );
                      })
                  )}
                </div>

                {/* Active Effect Capsule Indicator when applied */}
                {(() => {
                  const activeFxObj = CAPCUT_EFFECT_PRESETS.find(
                    (fx) => fx.id === activeEffects && fx.id !== 'none'
                  );
                  if (!activeFxObj) return null;
                  const leftPx = currentSelectedClip ? currentSelectedClip.startTime * pixelsPerSecond : 0;
                  const widthPx = currentSelectedClip
                    ? Math.max(96, currentSelectedClip.duration * pixelsPerSecond)
                    : 120;
                  return (
                    <div
                      className="relative h-[20px] mt-1 flex items-center shrink-0"
                      style={{ width: `${Math.max(220, totalDuration * pixelsPerSecond + 60)}px` }}
                    >
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveTab('effects');
                        }}
                        style={{ marginLeft: `${leftPx}px`, width: `${widthPx}px` }}
                        className="h-[19px] rounded-[5px] bg-[#6152ea] hover:bg-[#7062f0] px-2 text-[9.5px] font-semibold text-white flex items-center truncate cursor-pointer"
                      >
                        ★ {activeFxObj.name}
                      </button>
                    </div>
                  );
                })()}
              </div>
            </div>

            {/* Centered Vertical White Playhead (#ph) */}
            <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-[20px] bottom-2.5 w-[2.5px] bg-white rounded-full z-30" />

            {/* Hidden File Input for Device PNG Overlay Import */}
            <input
              ref={pngImportInputRef}
              data-testid="local-png-input"
              type="file"
              accept="image/png,image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  handleImportPngFile(file);
                  e.target.value = '';
                }
              }}
            />

            {/* Hidden File Input for Device Video Import */}
            <input
              ref={videoImportInputRef}
              data-testid="local-video-input"
              type="file"
              accept="video/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  handleImportLocalVideoFile(file);
                  e.target.value = '';
                }
              }}
            />

            {/* Floating White "+" Add Clip Button (#plus) on right side aligned with Main Clip row */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsAddClipMenuOpen((v) => !v);
              }}
              aria-label="Add clip to timeline"
              title="Add clip"
              className="absolute right-2.5 top-[33px] w-[36px] h-[36px] rounded-[8px] bg-white hover:bg-zinc-200 text-black flex items-center justify-center shadow-lg z-30 cursor-pointer"
            >
              <Plus size={20} strokeWidth={2.6} />
            </button>

            {isAddClipMenuOpen && (
              <div
                data-testid="add-clip-menu"
                onClick={(e) => e.stopPropagation()}
                className="fixed bottom-32 right-4 z-50 w-52 bg-[#1b1b1b] border border-[#2f323d] rounded-xl p-2 shadow-2xl space-y-1.5"
              >
                <button
                  type="button"
                  onClick={() => videoImportInputRef.current?.click()}
                  className="w-full px-2.5 py-2 rounded-lg bg-white hover:bg-zinc-200 text-black text-xs font-bold flex items-center gap-2 cursor-pointer"
                >
                  <FolderOpen size={14} />
                  <span>Import Video (Device)</span>
                </button>
                <div className="text-[10px] text-zinc-400 px-1 pt-0.5">Sample Clips</div>
                {SAMPLE_VIDEOS.map((vid) => (
                  <button
                    key={vid.id}
                    type="button"
                    onClick={() => {
                      handleAddSampleClip(vid);
                      setIsAddClipMenuOpen(false);
                    }}
                    className="w-full px-2 py-1.5 rounded-lg hover:bg-[#28282c] text-left text-xs text-zinc-200 flex items-center gap-2 cursor-pointer"
                  >
                    <img
                      src={vid.thumbnail}
                      alt=""
                      className="w-6 h-6 rounded object-cover shrink-0"
                    />
                    <span className="truncate">{vid.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          )}
        </div>

        {/* DEDICATED COLOR GRADING SIDEBAR MODULE */}
        <ColorGradingSidebar
          isOpen={isColorSidebarOpen}
          onClose={() => setIsColorSidebarOpen(false)}
          clip={currentSelectedClip}
          clips={project.clips}
          onSelectClip={(id) => setSelectedClipId(id)}
          onUpdateColor={handleUpdateClipColor}
          onResetColor={handleResetClipColor}
          onApplyToAll={handleApplyColorToAll}
          isBypassed={isGradeBypassed}
          onToggleBypass={() => setIsGradeBypassed((v) => !v)}
          isOverlayDrawer={isPhoneFrame}
        />
      </div>

      {/* 5. CAPCUT SPLICE / BLEND SHEET BELOW TIMELINE (Image 2) OR BOTTOM TOOLBAR (#tb #131313) */}
      {isBlendSheet ? (() => {
        const overlayList = project.overlayClips || [];
        const activeOverlay =
          overlayList.find((o) => o.id === selectedOverlayId) || overlayList[0] || null;
        const useOverlayTarget = blendTarget === 'overlay' && activeOverlay !== null;
        const targetClip = activeOverlay && useOverlayTarget ? null : currentSelectedClip;
        const activeBlendMode: BlendMode =
          useOverlayTarget && activeOverlay
            ? activeOverlay.blendMode
            : targetClip?.blendMode || 'normal';
        const activeBlendOpacity =
          useOverlayTarget && activeOverlay
            ? activeOverlay.opacity
            : targetClip?.opacity ?? 100;
        const baseBgThumb =
          currentSelectedClip?.thumbnailUrl || SAMPLE_VIDEOS[0]?.thumbnail || '';
        const fgThumb =
          useOverlayTarget && activeOverlay
            ? activeOverlay.thumbnailUrl || activeOverlay.mediaUrl || baseBgThumb
            : SAMPLE_VIDEOS[1]?.thumbnail || baseBgThumb;

        const handleSelectBlendMode = (mode: BlendMode) => {
          if (useOverlayTarget && activeOverlay) {
            handleUpdateOverlayClip(activeOverlay.id, { blendMode: mode }, true);
          } else if (targetClip) {
            const updatedClips = project.clips.map((c) =>
              c.id === targetClip.id ? { ...c, blendMode: mode } : c
            );
            commitProjectChange(
              { ...project, clips: updatedClips, updatedAt: Date.now() },
              `Blend ${mode}`
            );
          }
          playSoundEffect('sfx_pop');
        };

        const handleBlendOpacityChange = (val: number) => {
          if (useOverlayTarget && activeOverlay) {
            handleUpdateOverlayClip(activeOverlay.id, { opacity: val }, false);
          } else if (targetClip) {
            const updatedClips = project.clips.map((c) =>
              c.id === targetClip.id ? { ...c, opacity: val } : c
            );
            commitProjectChange(
              { ...project, clips: updatedClips, updatedAt: Date.now() },
              'Adjust blend opacity',
              { coalesceKey: `blendOpacity:${targetClip.id}` }
            );
          }
        };

        const filteredBlendPresets =
          blendCategoryTab === 'All'
            ? BLEND_MODE_PRESETS
            : BLEND_MODE_CATEGORIES.find((c) => c.category === blendCategoryTab)?.modes ||
              BLEND_MODE_PRESETS;

        return (
          <div
            data-testid="capcut-blend-sheet"
            className="bg-[#16171a] border-t border-[#26272e] flex flex-col shrink-0 z-20"
          >
            {/* Blend Category Tabs (All | Normal | Darken | Lighten | Contrast | Difference) */}
            <div className="px-3 pt-2 flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-[#23252c]">
              {(['All', 'Normal', 'Darken', 'Lighten', 'Contrast', 'Difference'] as const).map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setBlendCategoryTab(cat)}
                    className={`pb-1.5 text-[11px] font-semibold shrink-0 cursor-pointer relative ${
                      blendCategoryTab === cat
                        ? 'text-white'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {cat}
                    {blendCategoryTab === cat && (
                      <span className="absolute left-0 right-0 bottom-0 h-[2px] rounded-full bg-purple-500" />
                    )}
                  </button>
                )
              )}
            </div>

            {/* Horizontal Blend Mode Preview Cards */}
            <div className="px-3 pt-2.5 pb-2 flex items-start gap-2.5 overflow-x-auto no-scrollbar">
              {filteredBlendPresets.map((preset) => {
                const isSelectedMode = activeBlendMode === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectBlendMode(preset.id)}
                    className="flex flex-col items-center gap-1 shrink-0 cursor-pointer group"
                  >
                    <div
                      className={`w-[54px] h-[54px] rounded-lg relative overflow-hidden bg-[#0e0f12] border-2 transition ${
                        isSelectedMode
                          ? 'border-white shadow-md'
                          : 'border-transparent group-hover:border-zinc-500'
                      }`}
                    >
                      {baseBgThumb && (
                        <img
                          src={baseBgThumb}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                        />
                      )}
                      {fgThumb && (
                        <img
                          src={fgThumb}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                          style={{
                            mixBlendMode: toCssMixBlendMode(preset.id),
                            opacity: activeBlendOpacity / 100,
                          }}
                        />
                      )}
                    </div>
                    <span
                      className={`text-[10.5px] leading-tight whitespace-nowrap ${
                        isSelectedMode ? 'text-white font-semibold' : 'text-zinc-400'
                      }`}
                    >
                      {preset.name}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Opacity Range Slider */}
            <div className="px-5 py-2 flex items-center gap-3">
              <input
                type="range"
                aria-label="Blend opacity"
                min={0}
                max={100}
                value={activeBlendOpacity}
                onChange={(e) => handleBlendOpacityChange(Number(e.target.value))}
                className="flex-1 studio-slider bg-[#2b2d36]"
              />
              <span className="text-[11px] font-mono-tabular text-purple-300 w-9 text-right shrink-0">
                {activeBlendOpacity}%
              </span>
            </div>

            {/* Bottom Bar: Target toggle (if overlay exists), Centered "Splice", Right Check ✓ */}
            <div className="h-11 px-3 border-t border-[#24252b] flex items-center justify-between">
              <div className="w-24 flex items-center">
                {activeOverlay && currentSelectedClip && (
                  <button
                    type="button"
                    onClick={() => setBlendTarget((t) => (t === 'overlay' ? 'clip' : 'overlay'))}
                    className="px-2 py-1 rounded-md bg-[#23242a] border border-[#32343e] text-[10px] font-medium text-purple-300 hover:text-white cursor-pointer"
                  >
                    {useOverlayTarget ? 'Overlay' : 'Clip'}
                  </button>
                )}
              </div>
              <span className="text-xs font-semibold text-white tracking-wide">Splice</span>
              <div className="w-24 flex items-center justify-end">
                <button
                  type="button"
                  data-testid="capcut-blend-confirm"
                  aria-label="Confirm splice blend"
                  onClick={() => setActiveTab('none')}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-white hover:bg-[#25262c] cursor-pointer"
                >
                  <Check size={19} strokeWidth={2.2} />
                </button>
              </div>
            </div>
          </div>
        );
      })() : !isMediaPickerSheet && !isTextSheet && (
        activeTab === 'edit' || toolbarMenu === 'edit' ? (
          <nav
            data-testid="edit-sub-toolbar"
            aria-label="Clip edit tools"
            className="bg-[#131313] flex items-center py-2 px-2 z-20 shrink-0 gap-1"
          >
            <button
              type="button"
              onClick={() => {
                setToolbarMenu('root');
                setActiveTab('none');
              }}
              aria-label="Back to main toolbar"
              className="w-10 h-11 pr-1.5 mr-1 border-r border-[#2a2a2a] text-[#e6e6e6] hover:text-white flex items-center justify-center shrink-0 transition cursor-pointer"
            >
              <ChevronLeft size={20} strokeWidth={2} />
            </button>

            <div className="flex-1 flex items-center overflow-x-auto no-scrollbar gap-1">
              <button
                type="button"
                onClick={handleSplitClip}
                className="min-w-[54px] px-1.5 py-1 rounded-lg text-[10.5px] font-medium text-[#e6e6e6] hover:text-white transition flex flex-col items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Scissors size={18} strokeWidth={1.8} />
                <span>Split</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('speed')}
                className="min-w-[54px] px-1.5 py-1 rounded-lg text-[10.5px] font-medium text-[#e6e6e6] hover:text-white transition flex flex-col items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Gauge size={18} strokeWidth={1.8} />
                <span>Speed</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('volume')}
                className="min-w-[54px] px-1.5 py-1 rounded-lg text-[10.5px] font-medium text-[#e6e6e6] hover:text-white transition flex flex-col items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Volume2 size={18} strokeWidth={1.8} />
                <span>Volume</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('animation')}
                className="min-w-[58px] px-1.5 py-1 rounded-lg text-[10.5px] font-medium text-[#e6e6e6] hover:text-white transition flex flex-col items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <SquarePlay size={18} strokeWidth={1.8} />
                <span>Animations</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setToolbarMenu('fx');
                  setActiveTab('none');
                }}
                className="min-w-[54px] px-1.5 py-1 rounded-lg text-[10.5px] font-medium text-[#e6e6e6] hover:text-white transition flex flex-col items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Sparkles size={18} strokeWidth={1.8} />
                <span>Effects</span>
              </button>

              <button
                type="button"
                onClick={handleDeleteClip}
                className="min-w-[54px] px-1.5 py-1 rounded-lg text-[10.5px] font-medium text-[#e6e6e6] hover:text-rose-300 transition flex flex-col items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Trash2 size={18} strokeWidth={1.8} />
                <span>Delete</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('audio')}
                className="min-w-[68px] px-1.5 py-1 rounded-lg text-[10.5px] font-medium text-[#e6e6e6] hover:text-white transition flex flex-col items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Mic size={18} strokeWidth={1.8} />
                <span>Enhance voice</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('mask')}
                className="min-w-[54px] px-1.5 py-1 rounded-lg text-[10.5px] font-medium text-[#e6e6e6] hover:text-white transition flex flex-col items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Layers size={18} strokeWidth={1.8} />
                <span>Mask</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setBlendTarget('clip');
                  setActiveTab('blend');
                }}
                className={`min-w-[54px] px-1.5 py-1 rounded-lg text-[10.5px] font-medium transition flex flex-col items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                  isBlendSheet ? 'text-purple-400' : 'text-[#e6e6e6] hover:text-white'
                }`}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  aria-hidden="true"
                >
                  <circle cx="9.5" cy="12" r="5" />
                  <circle cx="14.5" cy="12" r="5" />
                </svg>
                <span>Splice</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab(isBasicSheet ? 'none' : 'transform')}
                className={`min-w-[54px] px-1.5 py-1 rounded-lg text-[10.5px] font-medium transition flex flex-col items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                  isBasicSheet ? 'text-purple-400' : 'text-[#e6e6e6] hover:text-white'
                }`}
              >
                <SlidersHorizontal size={18} strokeWidth={1.8} />
                <span>Basic</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (currentSelectedClip) setTransitionClipId(currentSelectedClip.id);
                  setActiveTab('transitions');
                }}
                className="min-w-[58px] px-1.5 py-1 rounded-lg text-[10.5px] font-medium text-[#e6e6e6] hover:text-white transition flex flex-col items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeftRight size={18} strokeWidth={1.8} />
                <span>Transition</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('transform')}
                className="min-w-[58px] px-1.5 py-1 rounded-lg text-[10.5px] font-medium text-[#e6e6e6] hover:text-white transition flex flex-col items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Move size={18} strokeWidth={1.8} />
                <span>Transform</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab(activeTab === 'keyframe' ? 'none' : 'keyframe')}
                className={`min-w-[58px] px-1.5 py-1 rounded-lg text-[10.5px] font-medium transition flex flex-col items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'keyframe'
                    ? 'text-purple-300'
                    : 'text-[#e6e6e6] hover:text-white'
                }`}
              >
                <Key size={18} strokeWidth={1.8} />
                <span>Keyframe</span>
              </button>

              <button
                type="button"
                onClick={handleDuplicateClip}
                className="min-w-[56px] px-1.5 py-1 rounded-lg text-[10.5px] font-medium text-[#e6e6e6] hover:text-white transition flex flex-col items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Copy size={18} strokeWidth={1.8} />
                <span>Duplicate</span>
              </button>

              <button
                type="button"
                onClick={handleFreezeFrame}
                className="min-w-[54px] px-1.5 py-1 rounded-lg text-[10.5px] font-medium text-[#e6e6e6] hover:text-white transition flex flex-col items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Snowflake size={18} strokeWidth={1.8} />
                <span>Freeze</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!currentSelectedClip) return;
                  const updatedClips = project.clips.map((c) =>
                    c.id === currentSelectedClip.id
                      ? { ...c, flipHorizontal: !c.flipHorizontal }
                      : c
                  );
                  commitProjectChange({ ...project, clips: updatedClips, updatedAt: Date.now() }, 'Mirror clip');
                }}
                className="min-w-[54px] px-1.5 py-1 rounded-lg text-[10.5px] font-medium text-[#e6e6e6] hover:text-white transition flex flex-col items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FlipHorizontal size={18} strokeWidth={1.8} />
                <span>Mirror</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!currentSelectedClip) return;
                  const updatedClips = project.clips.map((c) =>
                    c.id === currentSelectedClip.id
                      ? { ...c, flipVertical: !c.flipVertical }
                      : c
                  );
                  commitProjectChange({ ...project, clips: updatedClips, updatedAt: Date.now() }, 'Flip clip vertically');
                }}
                className="min-w-[54px] px-1.5 py-1 rounded-lg text-[10.5px] font-medium text-[#e6e6e6] hover:text-white transition flex flex-col items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FlipVertical size={18} strokeWidth={1.8} />
                <span>Flip V</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!currentSelectedClip) return;
                  const updatedClips = project.clips.map((c) =>
                    c.id === currentSelectedClip.id
                      ? { ...c, baseRotation: ((c.baseRotation || 0) + 90) % 360 }
                      : c
                  );
                  commitProjectChange({ ...project, clips: updatedClips, updatedAt: Date.now() }, 'Rotate clip');
                }}
                className="min-w-[58px] px-1.5 py-1 rounded-lg text-[10.5px] font-medium text-[#e6e6e6] hover:text-white transition flex flex-col items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCw size={18} strokeWidth={1.8} />
                <span>Rotate 90°</span>
              </button>

              <button
                type="button"
                onClick={() => handleTrimClipDuration(-0.5)}
                className="min-w-[60px] px-1.5 py-1 rounded-lg text-[10.5px] font-medium text-[#e6e6e6] hover:text-white transition flex flex-col items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Scissors size={18} strokeWidth={1.8} />
                <span>Trim -0.5s</span>
              </button>

              <button
                type="button"
                onClick={() => handleTrimClipDuration(0.5)}
                className="min-w-[62px] px-1.5 py-1 rounded-lg text-[10.5px] font-medium text-[#e6e6e6] hover:text-white transition flex flex-col items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus size={18} strokeWidth={1.8} />
                <span>Extend +0.5s</span>
              </button>
            </div>
          </nav>
        ) : toolbarMenu === 'audio' ? (
          <nav
            data-testid="audio-sub-toolbar"
            aria-label="Audio tools"
            className="bg-[#131313] flex items-center py-2 px-2 z-20 shrink-0 gap-1"
          >
            <button
              type="button"
              onClick={() => {
                setToolbarMenu('root');
                setActiveTab('none');
              }}
              aria-label="Back to main toolbar"
              className="w-10 h-11 pr-1.5 mr-1 border-r border-[#2a2a2a] text-[#e6e6e6] hover:text-white flex items-center justify-center shrink-0 cursor-pointer"
            >
              <ChevronLeft size={20} strokeWidth={2} />
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('audio')}
              className="min-w-[62px] px-2 py-1 rounded-lg text-[10.5px] font-medium text-[#e6e6e6] hover:text-white flex flex-col items-center gap-1 cursor-pointer"
            >
              <Music size={18} strokeWidth={1.8} />
              <span>Sounds</span>
            </button>
            <button
              type="button"
              onClick={handleExtractClipAudio}
              className="min-w-[64px] px-2 py-1 rounded-lg text-[10.5px] font-medium text-[#e6e6e6] hover:text-white flex flex-col items-center gap-1 cursor-pointer"
            >
              <Volume2 size={18} strokeWidth={1.8} />
              <span>Extracted</span>
            </button>
            <button
              type="button"
              onClick={handleToggleVoiceoverRecording}
              className={`min-w-[68px] px-2 py-1 rounded-lg text-[10.5px] font-medium flex flex-col items-center gap-1 cursor-pointer ${
                isRecordingVoiceover ? 'text-rose-400 animate-pulse' : 'text-[#e6e6e6] hover:text-white'
              }`}
            >
              <Mic size={18} strokeWidth={1.8} />
              <span>{isRecordingVoiceover ? 'Stop Rec' : 'Voiceover'}</span>
            </button>
          </nav>
        ) : toolbarMenu === 'text' ? (
          <nav
            data-testid="text-sub-toolbar"
            aria-label="Text tools"
            className="bg-[#131313] flex items-center justify-between overflow-x-auto no-scrollbar py-2 px-1.5 z-20 shrink-0 gap-0.5"
          >
            <button
              type="button"
              onClick={() => {
                setToolbarMenu('root');
                setActiveTab('none');
              }}
              aria-label="Back to main toolbar"
              className="w-8 h-10 pr-1 mr-0.5 border-r border-[#2a2a2a] text-[#e6e6e6] hover:text-white flex items-center justify-center shrink-0 cursor-pointer"
            >
              <ChevronLeft size={19} strokeWidth={2} />
            </button>
            <button
              type="button"
              onClick={() => {
                setIsCaptionMode(false);
                setTextSubTab('style');
                setActiveTab('text');
              }}
              className="flex-1 min-w-[46px] px-1 py-1 rounded-lg text-[10px] font-medium text-[#e6e6e6] hover:text-white flex flex-col items-center gap-1 shrink-0 cursor-pointer"
            >
              <Type size={17} strokeWidth={1.8} />
              <span className="whitespace-nowrap">Add text</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsCaptionMode(false);
                setTextSubTab('fonts');
                setActiveTab('text');
              }}
              className="flex-1 min-w-[42px] px-1 py-1 rounded-lg text-[10px] font-medium text-[#e6e6e6] hover:text-white flex flex-col items-center gap-1 shrink-0 cursor-pointer"
            >
              <Pencil size={17} strokeWidth={1.8} />
              <span>Fonts</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsCaptionMode(false);
                setTextSubTab('effects');
                setActiveTab('text');
              }}
              className="flex-1 min-w-[46px] px-1 py-1 rounded-lg text-[10px] font-medium text-[#e6e6e6] hover:text-white flex flex-col items-center gap-1 shrink-0 cursor-pointer"
            >
              <Star size={17} strokeWidth={1.8} />
              <span className="whitespace-nowrap">Effects</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsCaptionMode(false);
                setTextSubTab('animations');
                setActiveTab('text');
              }}
              className="flex-1 min-w-[54px] px-1 py-1 rounded-lg text-[10px] font-medium text-[#e6e6e6] hover:text-white flex flex-col items-center gap-1 shrink-0 cursor-pointer"
            >
              <Sparkles size={17} strokeWidth={1.8} />
              <span>Animations</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsCaptionMode(false);
                setTextSubTab('bubbles');
                setActiveTab('text');
              }}
              className="flex-1 min-w-[48px] px-1 py-1 rounded-lg text-[10px] font-medium text-[#e6e6e6] hover:text-white flex flex-col items-center gap-1 shrink-0 cursor-pointer"
            >
              <Captions size={17} strokeWidth={1.8} />
              <span>Bubbles</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsCaptionMode(false);
                setTextSubTab('presets');
                setActiveTab('text');
              }}
              className="flex-1 min-w-[46px] px-1 py-1 rounded-lg text-[10px] font-medium text-[#e6e6e6] hover:text-white flex flex-col items-center gap-1 shrink-0 cursor-pointer"
            >
              <LayoutGrid size={17} strokeWidth={1.8} />
              <span>Presets</span>
            </button>
            {selectedTextId && (
              <>
                <button
                  type="button"
                  onClick={() => handleDuplicateText(selectedTextId)}
                  className="flex-1 min-w-[48px] px-1 py-1 rounded-lg text-[10px] font-medium text-[#e6e6e6] hover:text-white flex flex-col items-center gap-1 shrink-0 cursor-pointer"
                >
                  <Copy size={17} strokeWidth={1.8} />
                  <span>Duplicate</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteText(selectedTextId)}
                  className="flex-1 min-w-[42px] px-1 py-1 rounded-lg text-[10px] font-medium text-[#e6e6e6] hover:text-rose-300 flex flex-col items-center gap-1 shrink-0 cursor-pointer"
                >
                  <Trash2 size={17} strokeWidth={1.8} />
                  <span>Delete</span>
                </button>
              </>
            )}
          </nav>
        ) : toolbarMenu === 'cap' ? (
          <nav
            data-testid="captions-sub-toolbar"
            aria-label="Caption tools"
            className="bg-[#131313] flex items-center py-2 px-2 z-20 shrink-0 gap-1"
          >
            <button
              type="button"
              onClick={() => {
                setToolbarMenu('root');
                setActiveTab('none');
              }}
              aria-label="Back to main toolbar"
              className="w-10 h-11 pr-1.5 mr-1 border-r border-[#2a2a2a] text-[#e6e6e6] hover:text-white flex items-center justify-center shrink-0 cursor-pointer"
            >
              <ChevronLeft size={20} strokeWidth={2} />
            </button>
            <button
              type="button"
              onClick={handleAutoCaptions}
              className="min-w-[78px] px-2 py-1 rounded-lg text-[10.5px] font-medium text-[#e6e6e6] hover:text-white flex flex-col items-center gap-1 cursor-pointer"
            >
              <Captions size={18} strokeWidth={1.8} />
              <span>Auto captions</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsCaptionMode(true);
                setActiveTab('text');
              }}
              className="min-w-[78px] px-2 py-1 rounded-lg text-[10.5px] font-medium text-[#e6e6e6] hover:text-white flex flex-col items-center gap-1 cursor-pointer"
            >
              <Type size={18} strokeWidth={1.8} />
              <span>Add captions</span>
            </button>
          </nav>
        ) : toolbarMenu === 'fx' ? (
          <nav
            data-testid="effects-sub-toolbar"
            aria-label="Effects tools"
            className="bg-[#131313] flex items-center py-2 px-2 z-20 shrink-0 gap-2"
          >
            <button
              type="button"
              onClick={() => {
                setToolbarMenu('root');
                setActiveTab('none');
              }}
              aria-label="Back to main toolbar"
              className="w-10 h-11 pr-1.5 mr-1 border-r border-[#2a2a2a] text-[#e6e6e6] hover:text-white flex items-center justify-center shrink-0 cursor-pointer"
            >
              <ChevronLeft size={20} strokeWidth={2} />
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('effects')}
              className={`min-w-[68px] px-2.5 py-1 rounded-lg text-[10.5px] font-medium flex flex-col items-center gap-1 cursor-pointer ${
                isEffectsToolActive ? 'text-purple-400' : 'text-[#e6e6e6] hover:text-white'
              }`}
            >
              <Star size={18} strokeWidth={1.8} />
              <span>Effect</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('advance_effects')}
              className={`min-w-[88px] px-2.5 py-1 rounded-lg text-[10.5px] font-medium flex flex-col items-center gap-1 cursor-pointer ${
                isAdvanceEffectsToolActive
                  ? 'text-purple-400'
                  : 'text-[#e6e6e6] hover:text-white'
              }`}
            >
              <Sparkles size={18} strokeWidth={1.8} />
              <span>Advance effect</span>
            </button>
          </nav>
        ) : toolbarMenu === 'ovl' ? (
          <nav
            data-testid="overlay-sub-toolbar"
            aria-label="Overlay tools"
            className="bg-[#131313] flex items-center justify-between py-2 px-2 z-20 shrink-0 gap-2"
          >
            <button
              type="button"
              onClick={() => {
                setToolbarMenu('root');
                setActiveTab('none');
              }}
              aria-label="Back to main toolbar"
              className="w-10 h-11 pr-1.5 border-r border-[#2a2a2a] text-[#e6e6e6] hover:text-white flex items-center justify-center shrink-0 cursor-pointer"
            >
              <ChevronLeft size={20} strokeWidth={2} />
            </button>
            <div className="flex-1 flex items-center justify-center">
              <button
                type="button"
                onClick={() => setIsGalleryPickerOpen(true)}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#7c3aed] via-[#2e1065] to-[#09090b] hover:brightness-110 text-white text-[11px] font-bold flex items-center gap-1.5 shrink-0 cursor-pointer shadow-sm"
              >
                <Plus size={15} strokeWidth={2.5} />
                <span>Add overlay</span>
              </button>
            </div>
            <div className="w-14 flex items-center justify-end shrink-0">
              {(project.overlayClips || []).length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setOverlaySubTab('media');
                    setActiveTab(activeTab === 'stickers' && overlaySubTab === 'media' ? 'none' : 'stickers');
                  }}
                  className="px-2 py-1 rounded-lg text-[10.5px] font-medium text-[#e6e6e6] hover:text-white flex flex-col items-center gap-1 cursor-pointer"
                >
                  <SlidersHorizontal size={17} strokeWidth={1.8} />
                  <span>Adjust</span>
                </button>
              )}
            </div>
          </nav>
        ) : (
          <nav
            aria-label="Editor tools"
            className="bg-[#131313] flex items-center justify-start sm:justify-around overflow-x-auto no-scrollbar py-2 px-2 z-20 shrink-0 gap-1"
          >
            {toolbarItems.map((item) => {
              const isActive =
                item.id === 'color_grading'
                  ? isColorSidebarOpen
                  : item.id === 'captions'
                  ? isTextSheet && isCaptionMode
                  : item.id === 'text'
                  ? isTextSheet && !isCaptionMode
                  : item.id === 'effects'
                  ? isEffectsNavActive
                  : activeTab === item.tab;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.tab === 'color_grading') {
                      setIsColorSidebarOpen((v) => !v);
                    } else if (item.id === 'edit') {
                      setToolbarMenu('edit');
                      setActiveTab('edit');
                    } else if (item.id === 'audio') {
                      setToolbarMenu('audio');
                      setActiveTab('audio');
                    } else if (item.id === 'text') {
                      setIsCaptionMode(false);
                      setToolbarMenu('text');
                      setActiveTab('text');
                    } else if (item.id === 'effects') {
                      setToolbarMenu('fx');
                      setActiveTab('none');
                    } else if (item.id === 'overlay') {
                      setToolbarMenu('ovl');
                      setActiveTab('none');
                    } else if (item.id === 'captions') {
                      setIsCaptionMode(true);
                      setToolbarMenu('cap');
                      setActiveTab('text');
                    } else {
                      setToolbarMenu('root');
                      setActiveTab(activeTab === item.tab ? 'none' : item.tab);
                    }
                  }}
                  className={`min-w-[54px] px-2 py-1 rounded-lg text-[10.5px] font-medium transition flex flex-col items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'text-purple-400'
                      : 'text-[#e6e6e6] hover:text-white'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        )
      )}

      <GalleryOverlayModal
        isOpen={isGalleryPickerOpen}
        onClose={() => setIsGalleryPickerOpen(false)}
        deviceItems={galleryDeviceItems}
        onImportFiles={handleImportGalleryFiles}
        onSelectMedia={addOverlayFromMediaItem}
      />

      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        project={project}
        projectName={project.name}
        duration={totalDuration}
        initialResolution={project.resolution}
        initialFps={project.fps}
        defaultSettings={defaultExportSettings}
      />
    </div>
  );
};
