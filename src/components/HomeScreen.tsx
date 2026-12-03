import React, { useState } from 'react';
import {
  Plus,
  Clapperboard,
  Wand2,
  Captions,
  ImagePlus,
  ImageMinus,
  Camera,
  LayoutGrid,
  CloudUpload,
  ListFilter,
  MoreHorizontal,
  X,
  Search,
  Mic,
  Sparkles,
  Sliders,
  Key,
  ArrowLeftRight,
  Copy,
  Trash2,
  Film,
} from 'lucide-react';
import { MainNavTab, ActiveToolTab, VideoProject } from '../types';
import { LOCAL_CLIP_IMAGES } from '../data/sampleMedia';

interface HomeScreenProps {
  projects: VideoProject[];
  onOpenProject: (project: VideoProject) => void;
  onDeleteProject: (id: string) => void;
  onClearAllProjects?: () => void;
  onDuplicateProject: (project: VideoProject) => void;
  onNewVideo: () => void;
  onOpenEditorWithTool: (tool: ActiveToolTab) => void;
  onOpenPhotoEditor: () => void;
  onOpenShootModal: () => void;
  onOpenAutoCutModal: () => void;
  onOpenSpeechStudio: () => void;
  onChangeTab: (tab: MainNavTab) => void;
  isPhoneFrame?: boolean;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  projects,
  onOpenProject,
  onDeleteProject,
  onClearAllProjects,
  onDuplicateProject,
  onNewVideo,
  onOpenEditorWithTool,
  onOpenPhotoEditor,
  onOpenShootModal,
  onOpenAutoCutModal,
  onOpenSpeechStudio,
  onChangeTab,
  isPhoneFrame = true,
}) => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [allToolsOpen, setAllToolsOpen] = useState(false);
  const [showPromoBanner, setShowPromoBanner] = useState(true);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [sortNewest, setSortNewest] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage((prev) => (prev === msg ? null : prev)), 3000);
  };

  // Exact 4x2 CapCut grid from Screenshot 4
  const toolTiles = [
    {
      id: 'autocut',
      name: 'AutoCut',
      action: onOpenAutoCutModal,
      icon: <Clapperboard className="w-5 h-5 text-slate-900 stroke-[1.8]" />,
    },
    {
      id: 'retouch',
      name: 'Retouch',
      action: onOpenPhotoEditor,
      icon: <Wand2 className="w-5 h-5 text-slate-900 stroke-[1.8]" />,
    },
    {
      id: 'enhance',
      name: 'Enhance quality',
      action: () => onOpenEditorWithTool('color_grading'),
      icon: (
        <span className="inline-flex items-center justify-center w-6 h-5 rounded border-[1.7px] border-slate-900 text-[10px] font-extrabold tracking-tight text-slate-900 leading-none">
          HD
        </span>
      ),
    },
    {
      id: 'autocaptions',
      name: 'Auto captions',
      action: () => onOpenEditorWithTool('text'),
      icon: <Captions className="w-5 h-5 text-slate-900 stroke-[1.8]" />,
    },
    {
      id: 'photo_editor',
      name: 'Photo editor',
      action: onOpenPhotoEditor,
      icon: <ImagePlus className="w-5 h-5 text-slate-900 stroke-[1.8]" />,
    },
    {
      id: 'remove_bg',
      name: 'Remove background',
      action: () => {
        showToast('AI Cutout active — opening Compositing Effects');
        onOpenEditorWithTool('effects');
      },
      icon: <ImageMinus className="w-5 h-5 text-slate-900 stroke-[1.8]" />,
    },
    {
      id: 'camera',
      name: 'Camera',
      action: onOpenShootModal,
      icon: <Camera className="w-5 h-5 text-slate-900 stroke-[1.8]" />,
    },
    {
      id: 'all_tools',
      name: 'All tools',
      dot: true,
      action: () => setAllToolsOpen(true),
      icon: <LayoutGrid className="w-5 h-5 text-slate-900 stroke-[1.8]" />,
    },
  ];

  const extendedTools = [
    {
      name: 'Speech & Voice AI',
      desc: 'Text to Speech, Voice Cloning & 7 Male Voices',
      icon: Mic,
      color: 'text-rose-600 bg-rose-50',
      action: () => {
        setAllToolsOpen(false);
        onOpenSpeechStudio();
      },
    },
    {
      name: 'AI Script Writer',
      desc: 'Generate viral hooks, scenes & captions',
      icon: Sparkles,
      color: 'text-purple-700 bg-purple-50',
      action: () => {
        setAllToolsOpen(false);
        onChangeTab('ai_studio');
      },
    },
    {
      name: 'Color Grading',
      desc: 'Exposure, Contrast, Saturation & Temperature',
      icon: Sliders,
      color: 'text-purple-700 bg-purple-50',
      action: () => {
        setAllToolsOpen(false);
        onOpenEditorWithTool('color_grading');
      },
    },
    {
      name: 'Keyframe Motion',
      desc: 'Animate position, scale, rotation & easing',
      icon: Key,
      color: 'text-amber-600 bg-amber-50',
      action: () => {
        setAllToolsOpen(false);
        onOpenEditorWithTool('keyframe');
      },
    },
    {
      name: 'Transition Library',
      desc: '18 Basic, Camera, Light & Glitch transitions',
      icon: ArrowLeftRight,
      color: 'text-violet-600 bg-violet-50',
      action: () => {
        setAllToolsOpen(false);
        onOpenEditorWithTool('transitions');
      },
    },
  ];

  const sortedProjects = [...projects]
    .filter(
      (p) =>
        !searchQuery.trim() ||
        p.name.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => (sortNewest ? b.updatedAt - a.updatedAt : a.updatedAt - b.updatedAt));

  const formatDate = (ts: number) => {
    const d = new Date(ts);
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const yyyy = d.getFullYear();
    const hh = String(d.getHours()).padStart(2, '0');
    const min = String(d.getMinutes()).padStart(2, '0');
    return `${mm}/${dd}/${yyyy} ${hh}:${min}`;
  };

  const formatDurationShort = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = Math.round(sec % 60);
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col h-full bg-white text-slate-950 overflow-y-auto relative">
      {/* Subtle Top Bar */}
      <header className="px-4 pt-3 pb-2 flex items-center justify-between sticky top-0 z-20 bg-white/95 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <img
            src="/assets/aistudio/1796059048115_6e77ca07.png"
            alt="Zoro Motion logo"
            className="w-7 h-7 rounded-lg object-cover shadow-sm border border-purple-200 shrink-0"
          />
          <span className="text-sm font-extrabold tracking-tight text-slate-950 font-display">
            Zoro Motion
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Search projects and tools"
            className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-800 cursor-pointer"
          >
            {searchOpen ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {statusMessage && (
        <div className="mx-4 mb-2 px-3 py-2 rounded-xl bg-slate-900 text-white text-xs font-medium flex items-center justify-between">
          <span>{statusMessage}</span>
          <button type="button" onClick={() => setStatusMessage(null)} className="text-slate-400 hover:text-white ml-2">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {searchOpen && (
        <div className="mx-4 mb-3 flex items-center gap-2 bg-[#f4f5f7] rounded-xl px-3 py-2">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter projects..."
            className="bg-transparent text-xs text-slate-900 w-full focus:outline-none"
            autoFocus
          />
        </div>
      )}

      <div className={`px-4 pb-28 space-y-5 flex-1 ${isPhoneFrame ? '' : 'max-w-4xl mx-auto w-full'}`}>
        {/* Primary Purple-Black Gradient "+ New project" Hero Card */}
        <button
          type="button"
          onClick={onNewVideo}
          className="w-full h-28 rounded-2xl bg-gradient-to-br from-[#7c3aed] via-[#2e1065] to-[#09090b] hover:brightness-110 active:scale-[0.99] transition-all flex items-center justify-center gap-2.5 shadow-md cursor-pointer"
        >
          <span className="w-7 h-7 rounded-lg bg-white text-[#2e1065] flex items-center justify-center shadow-sm">
            <Plus className="w-4 h-4 stroke-[2.5]" />
          </span>
          <span className="text-base font-bold text-white tracking-tight">New project</span>
        </button>

        {/* 4x2 CapCut Tools Grid (matching Screenshot 4 icons & layout) */}
        <section aria-label="Creation tools grid" className="grid grid-cols-4 gap-x-2.5 gap-y-3">
          {toolTiles.map((tile) => (
            <button
              key={tile.id}
              type="button"
              onClick={tile.action}
              className="flex flex-col items-center gap-1.5 group cursor-pointer"
            >
              <div className="w-full h-14 rounded-2xl bg-[#f4f5f7] group-hover:bg-[#eaedf2] transition-colors flex items-center justify-center">
                {tile.icon}
              </div>
              <span className="text-[11px] font-medium text-slate-900 leading-tight text-center flex items-center justify-center gap-1">
                {tile.dot && <span className="w-1.5 h-1.5 rounded-full bg-rose-500 inline-block shrink-0" />}
                <span>{tile.name}</span>
              </span>
            </button>
          ))}
        </section>

        {/* Projects Section (matching Screenshot 4) */}
        <section className="space-y-3 pt-1">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-950 tracking-tight font-display">
              Projects
            </h2>
            <div className="flex items-center gap-2">
              {projects.length > 0 && onClearAllProjects && (
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenuId(null);
                    onClearAllProjects();
                  }}
                  aria-label="Clear all recent projects"
                  className="px-2.5 py-1 rounded-lg border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear all</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => showToast('Cloud Space synced: 4.8 GB available')}
                className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-[#7c3aed] via-[#2e1065] to-[#09090b] text-white hover:brightness-110 text-xs font-semibold flex items-center gap-1 cursor-pointer shadow-sm"
              >
                <CloudUpload className="w-3.5 h-3.5" />
                <span>Space</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSortNewest((v) => !v);
                  showToast(sortNewest ? 'Sorted oldest first' : 'Sorted newest first');
                }}
                aria-label="Sort projects"
                className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-800 cursor-pointer"
              >
                <ListFilter className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {sortedProjects.length === 0 ? (
              <div
                data-testid="empty-recent-projects"
                className="rounded-2xl border border-dashed border-slate-200 bg-[#f7f8fa] px-4 py-7 flex flex-col items-center justify-center text-center space-y-2"
              >
                <div className="w-10 h-10 rounded-full bg-purple-100 text-[#5b21b6] flex items-center justify-center">
                  <Film className="w-5 h-5" />
                </div>
                <div className="text-xs font-bold text-slate-900">
                  {searchQuery.trim() && projects.length > 0
                    ? `No projects matched "${searchQuery.trim()}"`
                    : 'No recent projects yet'}
                </div>
                <p className="text-[11px] text-slate-500 max-w-[230px]">
                  {searchQuery.trim() && projects.length > 0
                    ? 'Try a different project name or clear the search filter.'
                    : 'Tap New project above to start editing on a clean studio timeline.'}
                </p>
              </div>
            ) : (
              sortedProjects.map((proj) => {
              const estMb = Math.max(2, Math.round(proj.clips.length * 2 + proj.duration * 0.4));
              return (
                <div key={proj.id} className="relative flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenProject(proj)}
                    className="flex items-center gap-3 flex-1 min-w-0 text-left group cursor-pointer"
                  >
                    <img
                      src={proj.thumbnailUrl}
                      alt={proj.name}
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 rounded-xl object-cover bg-slate-200 shrink-0 group-hover:opacity-90 transition-opacity"
                    />
                    <div className="min-w-0 space-y-0.5">
                      <div className="text-sm font-semibold text-slate-950 truncate">
                        {proj.name}
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono-tabular">
                        {formatDate(proj.updatedAt)}
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono-tabular">
                        {estMb}MB &nbsp;|&nbsp; {formatDurationShort(proj.duration)}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setOpenMenuId((cur) => (cur === proj.id ? null : proj.id))}
                    aria-label={`Project options for ${proj.name}`}
                    className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-700 shrink-0 cursor-pointer"
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </button>

                  {openMenuId === proj.id && (
                    <div className="absolute right-0 top-11 z-30 bg-white border border-slate-200 rounded-xl shadow-xl py-1 w-36 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenuId(null);
                          onOpenProject(proj);
                        }}
                        className="w-full px-3 py-2 hover:bg-slate-50 flex items-center gap-2 text-slate-800 font-medium cursor-pointer"
                      >
                        <Film className="w-3.5 h-3.5 text-purple-700" /> Open Editor
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenuId(null);
                          onDuplicateProject(proj);
                        }}
                        className="w-full px-3 py-2 hover:bg-slate-50 flex items-center gap-2 text-slate-800 font-medium cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5 text-slate-600" /> Duplicate
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenuId(null);
                          onDeleteProject(proj.id);
                        }}
                        className="w-full px-3 py-2 hover:bg-rose-50 flex items-center gap-2 text-rose-600 font-medium cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </div>
                  )}
                </div>
              );
            })
            )}
          </div>
        </section>
      </div>

      {/* Floating Bottom Promo Banner (matching Screenshot 4) */}
      {showPromoBanner && (
        <div className="sticky bottom-2 mx-3 z-20 rounded-full bg-gradient-to-r from-[#7c3aed] via-[#2e1065] to-[#09090b] text-white px-4 py-2.5 shadow-lg flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onOpenEditorWithTool('text')}
            className="flex items-center gap-2.5 text-left flex-1 min-w-0 cursor-pointer"
          >
            <img
              src={LOCAL_CLIP_IMAGES.cyberpunk}
              alt="Caption templates preview"
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-full object-cover border border-white/50 shrink-0"
            />
            <div className="min-w-0">
              <div className="text-xs font-extrabold truncate">Caption templates updated</div>
              <div className="text-[10px] text-purple-200 truncate">Style up your video captions now</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setShowPromoBanner(false)}
            aria-label="Dismiss banner"
            className="w-6 h-6 rounded-full bg-white text-slate-900 flex items-center justify-center shrink-0 cursor-pointer hover:bg-slate-100"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* All Tools Drawer Sheet (includes Speech & Voice, AI Studio, Color Grading, Keyframes, Transitions) */}
      {allToolsOpen && (
        <div className="absolute inset-0 z-40 bg-black/50 backdrop-blur-[1px] flex items-end justify-center">
          <div className="w-full bg-white rounded-t-3xl p-5 shadow-2xl space-y-3 max-h-[75%] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h3 className="text-sm font-extrabold text-slate-950 font-display">All Studio Tools</h3>
              <button
                type="button"
                onClick={() => setAllToolsOpen(false)}
                aria-label="Close all tools"
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              {extendedTools.map((tool) => {
                const Icon = tool.icon;
                return (
                  <button
                    key={tool.name}
                    type="button"
                    onClick={tool.action}
                    className="w-full p-3 rounded-2xl bg-[#f7f8fa] hover:bg-slate-100 flex items-center gap-3 text-left transition-colors cursor-pointer"
                  >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${tool.color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-950">{tool.name}</div>
                      <div className="text-[11px] text-slate-500 truncate">{tool.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
