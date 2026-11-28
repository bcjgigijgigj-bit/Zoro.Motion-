import React, { useState } from 'react';
import { Sparkles, Wand2, Copy, Check, ArrowRight, Film, Hash, Music } from 'lucide-react';
import { generateAiVideoScript, GeneratedVideoScript } from '../services/aiService';

interface AILabScreenProps {
  onSendScriptToEditor: (script: GeneratedVideoScript) => void;
  isPhoneFrame?: boolean;
}

const GENRES = ['Viral Hook', 'Cinematic Storytelling', 'Tech Review', 'Anime Edit', 'Tutorial'];
const PLATFORMS = ['TikTok / Shorts', 'Instagram Reels', 'YouTube 16:9'];
const DURATIONS = ['15s', '30s', '60s'];

export const AILabScreen: React.FC<AILabScreenProps> = ({
  onSendScriptToEditor,
  isPhoneFrame = false,
}) => {
  const [topic, setTopic] = useState('Cinematic 4K speed ramp & color grading tutorial');
  const [genre, setGenre] = useState(GENRES[0]);
  const [platform, setPlatform] = useState(PLATFORMS[0]);
  const [duration, setDuration] = useState(DURATIONS[0]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [script, setScript] = useState<GeneratedVideoScript | null>(null);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    try {
      const result = await generateAiVideoScript(topic, genre, platform, duration);
      setScript(result);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    if (!script) return;
    const formatted = [
      `TITLE: ${script.title}`,
      `HOOK: ${script.hook}`,
      ...script.scenes.map((s) => `[${s.time}] Visual: ${s.visual} | Text: ${s.textOverlay} | Audio: ${s.audio}`),
      `CTA: ${script.callToAction}`,
    ].join('\n');
    navigator.clipboard?.writeText(formatted).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col h-full bg-[#f7f9fc] text-slate-900 overflow-y-auto pb-24">
      <div className="bg-slate-950 text-white px-5 py-5 border-b border-slate-800">
        <div className={isPhoneFrame ? '' : 'max-w-5xl mx-auto'}>
          <div className="flex items-center gap-2 text-purple-300 text-[11px] font-bold tracking-widest uppercase mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            ZORO AI STUDIO • SCRIPT WRITER
          </div>
          <h1 className="text-xl font-extrabold font-display">AI Script & Shot Director</h1>
          <p className="text-xs text-slate-400 mt-1">
            Generate scene-by-scene hooks, kinetic captions, and transition cues directly for your timeline.
          </p>
        </div>
      </div>

      <div className={`p-4 space-y-5 flex-1 ${isPhoneFrame ? '' : 'max-w-5xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-5 space-y-0'}`}>
        <form
          onSubmit={handleGenerate}
          className={`bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-4 ${
            isPhoneFrame ? '' : 'lg:col-span-5 h-fit'
          }`}
        >
          <div>
            <label htmlFor="ai-topic-input" className="block text-xs font-bold text-slate-700 mb-1.5">
              Video Topic or Concept
            </label>
            <textarea
              id="ai-topic-input"
              rows={3}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Describe the story, product, or edit style..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-purple-600"
            />
          </div>

          <div>
            <span className="block text-xs font-bold text-slate-700 mb-1.5">Style / Genre</span>
            <div className="flex flex-wrap gap-1.5">
              {GENRES.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGenre(g)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                    genre === g ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="ai-platform" className="block text-xs font-bold text-slate-700 mb-1">
                Platform
              </label>
              <select
                id="ai-platform"
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-slate-800 focus:outline-none"
              >
                {PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ai-duration" className="block text-xs font-bold text-slate-700 mb-1">
                Duration
              </label>
              <select
                id="ai-duration"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-slate-800 focus:outline-none"
              >
                {DURATIONS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={isGenerating}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#7c3aed] via-[#2e1065] to-[#09090b] hover:brightness-110 disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all shadow-sm"
          >
            <Wand2 className="w-4 h-4" />
            {isGenerating ? 'Generating Shot List...' : 'Generate Video Script'}
          </button>
        </form>

        <div className={isPhoneFrame ? '' : 'lg:col-span-7'}>
          {script ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-4">
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700">Generated Script</span>
                  <h2 className="text-base font-extrabold text-slate-900">{script.title}</h2>
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1 cursor-pointer shrink-0"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
                <span className="text-[10px] font-bold uppercase text-amber-700">3-Second Viral Hook</span>
                <p className="text-xs font-semibold text-slate-900 mt-0.5">{script.hook}</p>
              </div>

              <div className="space-y-2.5">
                {script.scenes.map((scene, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono-tabular font-bold text-purple-700">{scene.time}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-900 text-white">
                        Caption: {scene.textOverlay}
                      </span>
                    </div>
                    <p className="text-xs text-slate-800">
                      <strong className="text-slate-600">Visual:</strong> {scene.visual}
                    </p>
                    <p className="text-xs text-slate-600">
                      <strong>Audio:</strong> {scene.audio}
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs text-slate-600">
                <span className="flex items-center gap-1">
                  <Music className="w-3.5 h-3.5 text-purple-700" /> {script.recommendedAudio}
                </span>
                <span className="flex items-center gap-1 text-slate-500">
                  <Hash className="w-3.5 h-3.5" /> {script.hashtags.join(' ')}
                </span>
              </div>

              <button
                type="button"
                onClick={() => onSendScriptToEditor(script)}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#7c3aed] via-[#2e1065] to-[#09090b] hover:brightness-110 text-white text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Film className="w-4 h-4" />
                Build Timeline Project from Script
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-8 text-center flex flex-col items-center justify-center min-h-[280px]">
              <Sparkles className="w-8 h-8 text-purple-600 mb-2" />
              <h3 className="text-sm font-bold text-slate-800">Ready to write your next cut</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm">
                Enter a topic on the left and click Generate Video Script to create timed scenes, overlays, and soundtrack notes.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
