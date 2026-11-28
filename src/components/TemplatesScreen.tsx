import React, { useState } from 'react';
import { Play, Sparkles, Music, Clock, Film, Search } from 'lucide-react';
import { SAMPLE_TEMPLATES, VideoTemplate, LOCAL_CLIP_IMAGES, SAMPLE_AUDIO_TRACKS } from '../data/sampleMedia';
import { VideoProject } from '../types';
import { DEFAULT_COLOR_ADJUSTMENTS } from '../utils/editorLogic';

interface TemplatesScreenProps {
  onUseTemplate: (project: VideoProject) => void;
  isPhoneFrame?: boolean;
}

const CATEGORIES = ['All', 'Velocity', 'Cinematic', 'Trending', 'Vlog'] as const;

export const TemplatesScreen: React.FC<TemplatesScreenProps> = ({
  onUseTemplate,
  isPhoneFrame = false,
}) => {
  const [activeCategory, setActiveCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = SAMPLE_TEMPLATES.filter((t) => {
    const matchesCat = activeCategory === 'All' || t.category === activeCategory;
    const matchesSearch =
      !searchQuery.trim() ||
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleApplyTemplate = (tmpl: VideoTemplate) => {
    const fallbackImages = Object.values(LOCAL_CLIP_IMAGES);
    const clips = tmpl.clips.map((c, idx) => ({
      id: c.id || `tmpl_clip_${Date.now()}_${idx}`,
      name: c.name || `Clip ${idx + 1}`,
      sourceUrl: '',
      thumbnailUrl: idx === 0 ? tmpl.previewUrl : fallbackImages[idx % fallbackImages.length],
      startTime: c.startTime ?? 0,
      duration: c.duration ?? 3.5,
      sourceOffset: 0,
      speed: c.speed ?? 1.0,
      volume: 100,
      filterEffect: c.filterEffect || 'none',
      effectIntensity: 80,
      transitionOut: c.transitionOut,
      colorAdjustments: {
        ...DEFAULT_COLOR_ADJUSTMENTS,
        ...(c.colorAdjustments || {}),
      },
      keyframes: [],
    }));

    const textOverlays = tmpl.textOverlays.map((t, idx) => ({
      id: t.id || `tmpl_txt_${Date.now()}_${idx}`,
      text: t.text || 'ZORO MOTION',
      startTime: t.startTime ?? 0.5,
      duration: t.duration ?? 3.0,
      x: t.x ?? 0,
      y: t.y ?? 0,
      fontSize: t.fontSize ?? 32,
      color: t.color ?? '#ffffff',
      fontFamily: t.fontFamily ?? 'Outfit',
      animation: t.animation ?? 'fade',
      keyframes: [],
    }));

    const matchedAudio =
      SAMPLE_AUDIO_TRACKS.find((a) => a.title === tmpl.musicTitle) || SAMPLE_AUDIO_TRACKS[0];

    const newProject: VideoProject = {
      id: `proj_${Date.now()}`,
      name: tmpl.title,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      duration: tmpl.duration,
      aspectRatio: tmpl.aspectRatio,
      resolution: '1080p',
      fps: 60,
      canvasBg: 'black',
      clips,
      audioTracks: [{ ...matchedAudio, id: `audio_${Date.now()}` }],
      textOverlays,
      stickers: [],
      thumbnailUrl: tmpl.previewUrl,
    };

    onUseTemplate(newProject);
  };

  return (
    <div className="flex flex-col h-full bg-[#f7f9fc] text-slate-900 overflow-y-auto pb-24">
      <div className="px-5 pt-5 pb-3 bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h1 className="text-lg font-extrabold text-slate-900 font-display flex items-center gap-2">
              <Film className="w-5 h-5 text-purple-700" />
              CapCut Style Templates
            </h1>
            <p className="text-xs text-slate-500">One-tap velocity cuts, LUTs, keyframes & transitions</p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-slate-100 rounded-xl px-3 py-2 mb-3">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search velocity, cinematic, vlog templates..."
            className="bg-transparent text-xs text-slate-800 w-full focus:outline-none"
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeCategory === cat
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className={`p-4 grid gap-4 ${isPhoneFrame ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 max-w-6xl mx-auto w-full'}`}>
        {filtered.map((tmpl) => (
          <div
            key={tmpl.id}
            className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col"
          >
            <div className="relative aspect-[4/3] bg-slate-900 overflow-hidden group">
              <img
                src={tmpl.previewUrl}
                alt={tmpl.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20" />
              <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-black/60 backdrop-blur-sm text-[10px] font-semibold text-white">
                {tmpl.category}
              </div>
              <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-black/60 backdrop-blur-sm text-[10px] font-mono-tabular text-purple-300">
                {tmpl.aspectRatio}
              </div>
              <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between text-[11px] text-white/90">
                <span className="flex items-center gap-1 font-mono-tabular">
                  <Clock className="w-3 h-3" /> {tmpl.duration.toFixed(1)}s
                </span>
                <span>{tmpl.usedCount}</span>
              </div>
            </div>

            <div className="p-3.5 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <h2 className="font-bold text-sm text-slate-900 leading-snug">{tmpl.title}</h2>
                <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1 truncate">
                  <Music className="w-3 h-3 text-purple-700 shrink-0" />
                  {tmpl.musicTitle}
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleApplyTemplate(tmpl)}
                className="w-full py-2 rounded-xl bg-gradient-to-r from-[#7c3aed] via-[#2e1065] to-[#09090b] hover:brightness-110 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                Use Template
              </button>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="col-span-full py-12 text-center text-slate-500 text-sm">
            <Sparkles className="w-6 h-6 mx-auto mb-2 text-slate-400" />
            No templates matched your search.
          </div>
        )}
      </div>
    </div>
  );
};
