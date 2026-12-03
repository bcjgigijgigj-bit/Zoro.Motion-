import { VideoClip, AudioTrack, TextOverlay, AspectRatioOption, BlendMode } from '../utils/editorLogic';
import type { BasicShapeLayer } from '../utils/basicShapes';

export interface StickerOverlay {
  id: string;
  symbol: string;
  startTime: number;
  duration: number;
  x: number;
  y: number;
  scale: number;
  rotation: number;
}

export interface OverlayClip {
  id: string;
  name: string;
  mediaType: 'image' | 'video';
  mediaUrl: string;
  thumbnailUrl: string;
  startTime: number;
  duration: number;
  x: number;
  y: number;
  scale: number;
  opacity: number;
  rotation: number;
  blendMode: BlendMode;
  isPng?: boolean;
}

export interface VideoProject {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  duration: number;
  aspectRatio: AspectRatioOption;
  resolution: '4K' | '2K' | '1080p' | '720p' | '480p';
  fps: 60 | 50 | 30 | 24;
  canvasBg?: 'black' | 'blur' | 'slate' | 'navy';
  canvasBgColor?: string;
  clips: VideoClip[];
  audioTracks: AudioTrack[];
  textOverlays: TextOverlay[];
  stickers: StickerOverlay[];
  overlayClips?: OverlayClip[];
  shapeLayers?: BasicShapeLayer[];
  thumbnailUrl: string;
}

export type ActiveToolTab =
  | 'none'
  | 'edit'
  | 'color_grading'
  | 'keyframe'
  | 'effects'
  | 'advance_effects'
  | 'filters'
  | 'transitions'
  | 'animation'
  | 'mask'
  | 'transform'
  | 'text'
  | 'audio'
  | 'speed'
  | 'stickers'
  | 'blend'
  | 'ratio'
  | 'quality'
  | 'volume'
  | 'cover';

export type MainNavTab = 'edit' | 'templates' | 'ai_studio' | 'projects' | 'speech' | 'me';

export type ExportFileFormat = 'MP4' | 'MOV';

export interface ExportSettings {
  hardwareAcceleration: boolean;
  frameRate: 30 | 60;
  format: ExportFileFormat;
  resolution: '4K' | '1080p';
}

