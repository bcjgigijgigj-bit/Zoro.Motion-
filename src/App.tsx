import React, { useState } from 'react';
import {
  Scissors,
  LayoutTemplate,
  Sparkles,
  FolderOpen,
  Mic,
  User,
  Smartphone,
  Monitor,
  Crown,
  Film,
  Check,
  Sliders,
  Cpu,
  Gauge,
  FileVideo,
} from 'lucide-react';
import { HomeScreen } from './components/HomeScreen';
import { TemplatesScreen } from './components/TemplatesScreen';
import { AILabScreen } from './components/AILabScreen';
import { ProjectsScreen } from './components/ProjectsScreen';
import { SpeechStudioScreen } from './components/SpeechStudioScreen';
import { EditorScreen } from './components/EditorScreen';
import { PhotoEditorModal } from './components/PhotoEditorModal';
import { ShootRecordModal } from './components/ShootRecordModal';
import { AutoCutModal } from './components/AutoCutModal';
import { SpeechStudioModal } from './components/SpeechStudioModal';
import { ApkExportSection, OfflineIndicator } from './components/ApkExportSection';
import { VideoProject, MainNavTab, ActiveToolTab, ExportSettings } from './types';
import {
  LOCAL_CLIP_IMAGES,
  SAMPLE_AUDIO_TRACKS,
} from './data/sampleMedia';
import {
  DEFAULT_COLOR_ADJUSTMENTS,
  VideoClip,
  AudioTrack,
} from './utils/editorLogic';
import { GeneratedVideoScript } from './services/aiService';

const INITIAL_DEMO_PROJECT: VideoProject = {
  id: 'proj_demo_1',
  name: 'Cyberpunk Neon Cut',
  createdAt: Date.now() - 3600000,
  updatedAt: Date.now(),
  duration: 9.0,
  aspectRatio: '9:16',
  resolution: '1080p',
  fps: 60,
  canvasBg: 'black',
  thumbnailUrl: LOCAL_CLIP_IMAGES.cyberpunk,
  clips: [
    {
      id: 'demo_clip_1',
      name: 'Cyberpunk Neon City',
      sourceUrl: '',
      thumbnailUrl: LOCAL_CLIP_IMAGES.cyberpunk,
      startTime: 0,
      duration: 4.5,
      sourceOffset: 0,
      speed: 1.0,
      speedCurve: 'none',
      volume: 100,
      filterEffect: 'cyberpunk',
      effectIntensity: 75,
      transitionOut: { type: 'zoom_in', duration: 0.6 },
      colorAdjustments: {
        ...DEFAULT_COLOR_ADJUSTMENTS,
        exposure: 6,
        contrast: 118,
        saturation: 124,
        temperature: -8,
        lut: 'teal_orange',
      },
      keyframes: [
        { time: 0, x: 0, y: 0, scale: 1.0, rotation: 0, opacity: 1, easing: 'ease_out' },
        { time: 4.0, x: 0, y: 0, scale: 1.08, rotation: 0, opacity: 1, easing: 'ease_in_out' },
      ],
    },
    {
      id: 'demo_clip_2',
      name: 'Coastal Drone Flight',
      sourceUrl: '',
      thumbnailUrl: LOCAL_CLIP_IMAGES.coastal,
      startTime: 4.5,
      duration: 4.5,
      sourceOffset: 0,
      speed: 1.0,
      speedCurve: 'none',
      volume: 100,
      filterEffect: 'none',
      effectIntensity: 80,
      colorAdjustments: {
        ...DEFAULT_COLOR_ADJUSTMENTS,
        exposure: 4,
        contrast: 110,
        saturation: 114,
        temperature: 10,
      },
      keyframes: [],
    },
  ],
  audioTracks: [{ ...SAMPLE_AUDIO_TRACKS[0], id: 'demo_audio_1' }],
  textOverlays: [
    {
      id: 'demo_txt_1',
      text: 'ZORO MOTION',
      startTime: 0.5,
      duration: 3.5,
      x: 0,
      y: -100,
      fontSize: 34,
      color: '#ffffff',
      fontFamily: 'Outfit',
      animation: 'zoom',
      keyframes: [],
    },
  ],
  stickers: [],
};

const SECOND_PROJECT: VideoProject = {
  id: 'proj_demo_2',
  name: 'Golden Hour Reel',
  createdAt: Date.now() - 86400000,
  updatedAt: Date.now() - 7200000,
  duration: 8.0,
  aspectRatio: '16:9',
  resolution: '4K',
  fps: 60,
  canvasBg: 'black',
  thumbnailUrl: LOCAL_CLIP_IMAGES.mountain,
  clips: [
    {
      id: 'sec_clip_1',
      name: 'Golden Hour Peaks',
      sourceUrl: '',
      thumbnailUrl: LOCAL_CLIP_IMAGES.mountain,
      startTime: 0,
      duration: 4.0,
      sourceOffset: 0,
      speed: 1.0,
      volume: 100,
      filterEffect: 'dreamy_glow',
      effectIntensity: 70,
      transitionOut: { type: 'dissolve', duration: 0.8 },
      colorAdjustments: {
        ...DEFAULT_COLOR_ADJUSTMENTS,
        exposure: 8,
        contrast: 112,
        saturation: 120,
        temperature: 24,
        lut: 'film_gold',
      },
      keyframes: [],
    },
    {
      id: 'sec_clip_2',
      name: 'Urban Street Skate',
      sourceUrl: '',
      thumbnailUrl: LOCAL_CLIP_IMAGES.skate,
      startTime: 4.0,
      duration: 4.0,
      sourceOffset: 0,
      speed: 1.25,
      volume: 100,
      colorAdjustments: { ...DEFAULT_COLOR_ADJUSTMENTS },
      keyframes: [],
    },
  ],
  audioTracks: [{ ...SAMPLE_AUDIO_TRACKS[1], id: 'sec_audio_1' }],
  textOverlays: [],
  stickers: [],
};

export default function App() {
  const [activeTab, setActiveTab] = useState<MainNavTab>('edit');
  const [projects, setProjects] = useState<VideoProject[]>([]);
  const [editingProject, setEditingProject] = useState<VideoProject | null>(null);
  const [activeToolForEditor, setActiveToolForEditor] = useState<ActiveToolTab>('none');

  // Default to Mobile Phone frame per user preference
  const [isPhoneFrame, setIsPhoneFrame] = useState<boolean>(true);

  // Modals
  const [photoEditorOpen, setPhotoEditorOpen] = useState(false);
  const [shootModalOpen, setShootModalOpen] = useState(false);
  const [autoCutOpen, setAutoCutOpen] = useState(false);
  const [speechModalOpen, setSpeechModalOpen] = useState(false);

  // Non-blocking app-level toast
  const [appToast, setAppToast] = useState<string | null>(null);
  const [exportSettings, setExportSettings] = useState<ExportSettings>({
    hardwareAcceleration: true,
    frameRate: 60,
    format: 'MP4',
    resolution: '1080p',
  });

  const notify = (msg: string) => {
    setAppToast(msg);
    setTimeout(() => setAppToast((prev) => (prev === msg ? null : prev)), 3200);
  };

  const updateExportSettings = (patch: Partial<ExportSettings>, noticeText?: string) => {
    setExportSettings((prev) => ({ ...prev, ...patch }));
    if (noticeText) notify(noticeText);
  };

  const openEditor = (proj: VideoProject, initialTool: ActiveToolTab = 'none') => {
    setActiveToolForEditor(initialTool);
    setEditingProject(proj);
  };

  const handleNewVideo = (initialTool: ActiveToolTab = 'none') => {
    const fresh: VideoProject = {
      ...INITIAL_DEMO_PROJECT,
      id: `proj_${Date.now()}`,
      name: `Project ${projects.length + 1}`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      resolution: exportSettings.resolution,
      fps: exportSettings.frameRate,
    };
    setProjects((prev) => [fresh, ...prev]);
    openEditor(fresh, initialTool);
  };

  const handleSaveProject = (updated: VideoProject) => {
    const stamped = { ...updated, updatedAt: updated.updatedAt || Date.now() };
    setProjects((prev) => {
      const exists = prev.some((p) => p.id === stamped.id);
      if (exists) {
        return prev.map((p) => (p.id === stamped.id ? stamped : p));
      }
      return [stamped, ...prev];
    });
    setEditingProject(stamped);
  };

  const handleDeleteProject = (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
    notify('Project deleted from local studio.');
  };

  const handleClearAllProjects = () => {
    setProjects([]);
    notify('All recent projects deleted.');
  };

  const handleDuplicateProject = (proj: VideoProject) => {
    const copy: VideoProject = {
      ...proj,
      id: `proj_copy_${Date.now()}`,
      name: `${proj.name} (Copy)`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setProjects((prev) => [copy, ...prev]);
    notify(`Duplicated "${proj.name}".`);
  };

  const handleAddSpeechToTimeline = (track: AudioTrack) => {
    const base = projects[0] || INITIAL_DEMO_PROJECT;
    const updated: VideoProject = {
      ...base,
      id: `proj_voice_${Date.now()}`,
      name: `${base.name} + AI Voice`,
      updatedAt: Date.now(),
      audioTracks: [...base.audioTracks, track],
    };
    setProjects((prev) => [updated, ...prev]);
    openEditor(updated, 'audio');
  };

  const handleFinishRecording = (clip: VideoClip) => {
    const fresh: VideoProject = {
      id: `proj_cam_${Date.now()}`,
      name: clip.name,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      duration: clip.duration,
      aspectRatio: '9:16',
      resolution: exportSettings.resolution,
      fps: exportSettings.frameRate,
      canvasBg: 'black',
      clips: [clip],
      audioTracks: [],
      textOverlays: [],
      stickers: [],
      thumbnailUrl: clip.thumbnailUrl,
    };
    setProjects((prev) => [fresh, ...prev]);
    openEditor(fresh, 'color_grading');
  };

  const handleSendScriptToEditor = (script: GeneratedVideoScript) => {
    const imgs = Object.values(LOCAL_CLIP_IMAGES);
    let cursor = 0;
    const clips: VideoClip[] = script.scenes.map((_scene, idx) => {
      const dur = 3.5;
      const clip: VideoClip = {
        id: `ai_clip_${Date.now()}_${idx}`,
        name: `Scene ${idx + 1}`,
        sourceUrl: '',
        thumbnailUrl: imgs[idx % imgs.length],
        startTime: cursor,
        duration: dur,
        sourceOffset: 0,
        speed: 1.0,
        volume: 100,
        filterEffect: idx === 0 ? 'cyberpunk' : 'none',
        effectIntensity: 70,
        transitionOut: idx < script.scenes.length - 1 ? { type: 'zoom_in', duration: 0.5 } : undefined,
        colorAdjustments: { ...DEFAULT_COLOR_ADJUSTMENTS, contrast: 112, saturation: 115 },
        keyframes: [],
      };
      cursor += dur;
      return clip;
    });

    const textOverlays = script.scenes.map((scene, idx) => ({
      id: `ai_txt_${Date.now()}_${idx}`,
      text: scene.textOverlay,
      startTime: idx * 3.5 + 0.3,
      duration: 2.8,
      x: 0,
      y: -95,
      fontSize: 28,
      color: '#ffffff',
      fontFamily: 'Bebas Neue',
      animation: 'bounce' as const,
      keyframes: [],
    }));

    const aiProj: VideoProject = {
      id: `proj_ai_${Date.now()}`,
      name: script.title.slice(0, 32),
      createdAt: Date.now(),
      updatedAt: Date.now(),
      duration: cursor,
      aspectRatio: '9:16',
      resolution: exportSettings.resolution,
      fps: exportSettings.frameRate,
      canvasBg: 'black',
      clips,
      audioTracks: [{ ...SAMPLE_AUDIO_TRACKS[0], id: `ai_audio_${Date.now()}` }],
      textOverlays,
      stickers: [],
      thumbnailUrl: imgs[0],
    };

    setProjects((prev) => [aiProj, ...prev]);
    openEditor(aiProj, 'text');
  };

  // Bottom nav in exact user-requested order: 1 Edit, 2 Templates, 3 AI Studio, 4 Projects, 5 Speech, 6 Me
  const navItems: { id: MainNavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'edit', label: 'Edit', icon: Scissors },
    { id: 'templates', label: 'Templates', icon: LayoutTemplate },
    { id: 'ai_studio', label: 'AI Studio', icon: Sparkles },
    { id: 'projects', label: 'Projects', icon: FolderOpen },
    { id: 'speech', label: 'Speech', icon: Mic },
    { id: 'me', label: 'Me', icon: User },
  ];

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-[#2e1065] via-[#13092b] to-[#09090b] flex flex-col items-center justify-center sm:p-4 relative">
      {/* Frame Switcher (Desktop Only) */}
      <div className="hidden sm:flex items-center gap-1 bg-white/85 backdrop-blur-md p-1 rounded-xl shadow-sm border border-white/70 mb-2.5 z-20">
        <button
          type="button"
          onClick={() => setIsPhoneFrame(true)}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
            isPhoneFrame ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Smartphone className="w-3.5 h-3.5" />
          Mobile Phone
        </button>
        <button
          type="button"
          onClick={() => setIsPhoneFrame(false)}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
            !isPhoneFrame ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Monitor className="w-3.5 h-3.5" />
          Fullscreen Studio
        </button>
      </div>

      {/* Main Container (Mobile Phone 412x890 default or Fullscreen Studio) */}
      <div
        className={
          isPhoneFrame
            ? 'w-full max-w-[412px] h-[100dvh] sm:h-[850px] bg-[#f7f9fc] sm:rounded-[34px] sm:border-[6px] sm:border-slate-900 shadow-2xl relative flex flex-col overflow-hidden'
            : 'w-full max-w-7xl h-[calc(100vh-5rem)] bg-[#f7f9fc] rounded-2xl border border-slate-200 shadow-2xl relative flex flex-col overflow-hidden'
        }
      >
        {/* Non-blocking app toast */}
        {appToast && (
          <div className="absolute top-14 left-4 right-4 z-50 px-3.5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-medium flex items-center gap-2 shadow-xl">
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{appToast}</span>
          </div>
        )}

        {editingProject ? (
          <EditorScreen
            project={editingProject}
            initialTool={activeToolForEditor}
            isPhoneFrame={isPhoneFrame}
            defaultExportSettings={exportSettings}
            onClose={() => setEditingProject(null)}
            onSaveProject={handleSaveProject}
          />
        ) : (
          <>
            <main className="flex-1 overflow-hidden flex flex-col">
              {activeTab === 'edit' && (
                <HomeScreen
                  projects={projects}
                  isPhoneFrame={isPhoneFrame}
                  onOpenProject={(proj) => openEditor(proj, 'none')}
                  onDeleteProject={handleDeleteProject}
                  onClearAllProjects={handleClearAllProjects}
                  onDuplicateProject={handleDuplicateProject}
                  onNewVideo={() => handleNewVideo('none')}
                  onOpenEditorWithTool={(tool) => {
                    const target = projects[0] || INITIAL_DEMO_PROJECT;
                    openEditor(target, tool);
                  }}
                  onOpenPhotoEditor={() => setPhotoEditorOpen(true)}
                  onOpenShootModal={() => setShootModalOpen(true)}
                  onOpenAutoCutModal={() => setAutoCutOpen(true)}
                  onOpenSpeechStudio={() => setSpeechModalOpen(true)}
                  onChangeTab={setActiveTab}
                />
              )}

              {activeTab === 'templates' && (
                <TemplatesScreen
                  isPhoneFrame={isPhoneFrame}
                  onUseTemplate={(proj) => {
                    setProjects((prev) => [proj, ...prev]);
                    openEditor(proj, 'none');
                  }}
                />
              )}

              {activeTab === 'ai_studio' && (
                <AILabScreen
                  isPhoneFrame={isPhoneFrame}
                  onSendScriptToEditor={handleSendScriptToEditor}
                />
              )}

              {activeTab === 'projects' && (
                <ProjectsScreen
                  isPhoneFrame={isPhoneFrame}
                  projects={projects}
                  onOpenProject={(proj) => openEditor(proj, 'none')}
                  onNewProject={() => handleNewVideo('none')}
                  onDeleteProject={handleDeleteProject}
                  onClearAllProjects={handleClearAllProjects}
                  onDuplicateProject={handleDuplicateProject}
                />
              )}

              {activeTab === 'speech' && (
                <SpeechStudioScreen
                  isPhoneFrame={isPhoneFrame}
                  onAddSpeechToTimeline={handleAddSpeechToTimeline}
                />
              )}

              {activeTab === 'me' && (
                <div className="flex flex-col h-full bg-[#f7f9fc] text-slate-900 overflow-y-auto pb-24 p-5 space-y-4">
                  <div className="bg-slate-950 text-white rounded-2xl p-5 flex items-center gap-3.5 shadow-md">
                    <img
                      src="/assets/aistudio/1796059048115_6e77ca07.png"
                      alt="Zoro Motion logo"
                      className="w-12 h-12 rounded-2xl object-cover shadow-md border border-purple-400/40 shrink-0"
                    />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h1 className="text-base font-extrabold font-display">Zoro Creator</h1>
                        <Crown className="w-4 h-4 text-amber-400" />
                      </div>
                      <p className="text-xs text-slate-400">Ultra Studio Workspace · {projects.length} Saved Drafts</p>
                    </div>
                  </div>

                  {/* Android App & APK Source Export */}
                  <ApkExportSection onNotify={notify} />

                  {/* Dedicated Export Settings Section */}
                  <section
                    aria-labelledby="export-settings-heading"
                    className="bg-white rounded-2xl border border-slate-200 p-4 space-y-4 shadow-sm"
                  >
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                      <div>
                        <h2
                          id="export-settings-heading"
                          className="text-sm font-extrabold text-slate-900 font-display"
                        >
                          Export Settings
                        </h2>
                        <p className="text-[11px] text-slate-500">
                          Default encoder & output preferences
                        </p>
                      </div>
                      <span
                        data-testid="export-settings-summary"
                        className="text-[11px] font-mono-tabular font-semibold text-purple-800 bg-purple-50 border border-purple-200 px-2 py-0.5 rounded-md"
                      >
                        {exportSettings.format} · {exportSettings.frameRate}fps
                      </span>
                    </div>

                    {/* Hardware-Accelerated Encoding Toggle */}
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                          <Cpu className="w-4 h-4 text-purple-700" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-800">
                            Hardware-Accelerated Encoding
                          </div>
                          <p className="text-[11px] text-slate-500 leading-snug">
                            {exportSettings.hardwareAcceleration
                              ? 'GPU pipeline enabled for faster video rendering'
                              : 'Software CPU encoding enabled for maximum compatibility'}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={exportSettings.hardwareAcceleration}
                        aria-label="Hardware-Accelerated Encoding"
                        onClick={() => {
                          const next = !exportSettings.hardwareAcceleration;
                          updateExportSettings(
                            { hardwareAcceleration: next },
                            `Hardware-accelerated encoding ${next ? 'enabled' : 'disabled'}.`
                          );
                        }}
                        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                          exportSettings.hardwareAcceleration ? 'bg-slate-900' : 'bg-slate-300'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                            exportSettings.hardwareAcceleration ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>

                    {/* Frame Rate Options (30 / 60 fps) */}
                    <div className="flex items-center justify-between gap-3 pt-1 border-t border-slate-100">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                          <Gauge className="w-4 h-4 text-purple-700" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-800">Frame Rate</div>
                          <div className="text-[11px] text-slate-500">Smoothness per second</div>
                        </div>
                      </div>
                      <div className="flex gap-1 bg-slate-100 p-1 rounded-lg" role="group" aria-label="Export frame rate">
                        {([30, 60] as const).map((fpsOption) => (
                          <button
                            key={fpsOption}
                            type="button"
                            aria-pressed={exportSettings.frameRate === fpsOption}
                            onClick={() =>
                              updateExportSettings(
                                { frameRate: fpsOption },
                                `Default frame rate set to ${fpsOption} fps.`
                              )
                            }
                            className={`px-2.5 py-1 rounded-md text-xs font-bold transition cursor-pointer ${
                              exportSettings.frameRate === fpsOption
                                ? 'bg-slate-900 text-white'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {fpsOption} fps
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* File Format Selection (MP4 / MOV) */}
                    <div className="flex items-center justify-between gap-3 pt-1 border-t border-slate-100">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                          <FileVideo className="w-4 h-4 text-purple-700" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-800">File Format</div>
                          <div className="text-[11px] text-slate-500">Video output container</div>
                        </div>
                      </div>
                      <div className="flex gap-1 bg-slate-100 p-1 rounded-lg" role="group" aria-label="Export file format">
                        {(['MP4', 'MOV'] as const).map((fmtOption) => (
                          <button
                            key={fmtOption}
                            type="button"
                            aria-pressed={exportSettings.format === fmtOption}
                            onClick={() =>
                              updateExportSettings(
                                { format: fmtOption },
                                `Default file format set to ${fmtOption}.`
                              )
                            }
                            className={`px-3 py-1 rounded-md text-xs font-bold transition cursor-pointer ${
                              exportSettings.format === fmtOption
                                ? 'bg-slate-900 text-white'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {fmtOption}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Default Export Resolution */}
                    <div className="flex items-center justify-between gap-3 pt-1 border-t border-slate-100">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                          <Sliders className="w-4 h-4 text-purple-700" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-800">Resolution</div>
                          <div className="text-[11px] text-slate-500">Default export quality</div>
                        </div>
                      </div>
                      <div className="flex gap-1 bg-slate-100 p-1 rounded-lg" role="group" aria-label="Default export resolution">
                        {(['1080p', '4K'] as const).map((res) => (
                          <button
                            key={res}
                            type="button"
                            aria-pressed={exportSettings.resolution === res}
                            onClick={() =>
                              updateExportSettings(
                                { resolution: res },
                                `Default export quality set to ${res}.`
                              )
                            }
                            className={`px-2.5 py-1 rounded-md text-xs font-bold transition cursor-pointer ${
                              exportSettings.resolution === res
                                ? 'bg-slate-900 text-white'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {res}
                          </button>
                        ))}
                      </div>
                    </div>
                  </section>

                  <div className="bg-white rounded-2xl border border-slate-200 p-4">
                    <button
                      type="button"
                      onClick={() => {
                        const target = projects[0] || INITIAL_DEMO_PROJECT;
                        openEditor(target, 'color_grading');
                      }}
                      className="w-full py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center justify-between cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <Film className="w-4 h-4 text-purple-700" /> Launch Color Grading & Timeline
                      </span>
                      <span className="text-purple-700 font-extrabold">Open</span>
                    </button>
                  </div>
                </div>
              )}
            </main>

            {/* Bottom Navigation Bar */}
            <nav
              aria-label="Primary studio navigation"
              className="bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-6 items-center py-2 px-1 shrink-0 z-30"
            >
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`flex flex-col items-center justify-center py-1 min-h-[44px] rounded-xl transition-colors cursor-pointer ${
                      active ? 'text-[#5b21b6] font-bold' : 'text-slate-500 hover:text-slate-900 font-medium'
                    }`}
                  >
                    <Icon className="w-[18px] h-[18px] mb-0.5" />
                    <span className="text-[10px] leading-tight whitespace-nowrap">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </>
        )}

        {/* Feature Modals */}
        <PhotoEditorModal isOpen={photoEditorOpen} onClose={() => setPhotoEditorOpen(false)} />
        <ShootRecordModal
          isOpen={shootModalOpen}
          onClose={() => setShootModalOpen(false)}
          onFinishRecording={handleFinishRecording}
        />
        <AutoCutModal
          isOpen={autoCutOpen}
          onClose={() => setAutoCutOpen(false)}
          onApplyAutoCut={(proj) => {
            setProjects((prev) => [proj, ...prev]);
            openEditor(proj, 'transitions');
          }}
        />
        <SpeechStudioModal
          isOpen={speechModalOpen}
          onClose={() => setSpeechModalOpen(false)}
          onAddSpeechToTimeline={handleAddSpeechToTimeline}
        />
        <OfflineIndicator />
      </div>
    </div>
  );
}
