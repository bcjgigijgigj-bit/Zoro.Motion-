import React, { useState } from 'react';
import { X, Scissors, Music, Sparkles, Check } from 'lucide-react';
import { LOCAL_CLIP_IMAGES, SAMPLE_AUDIO_TRACKS } from '../data/sampleMedia';
import { VideoProject } from '../types';
import { DEFAULT_COLOR_ADJUSTMENTS } from '../utils/editorLogic';
import { playSoundEffect } from '../utils/audioSynthesizer';

interface AutoCutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyAutoCut: (project: VideoProject) => void;
}

const STYLES = [
  { id: 'velocity', name: 'Beat Velocity', desc: 'Fast beat drops + zoom transitions + cyan grade' },
  { id: 'cinematic', name: 'Cinema Reel', desc: 'Smooth dissolves + golden hour LUT + slow motion' },
  { id: 'glitch', name: 'Cyber Phonk', desc: 'RGB glitch cuts + whip pan transitions + high contrast' },
] as const;

export const AutoCutModal: React.FC<AutoCutModalProps> = ({
  isOpen,
  onClose,
  onApplyAutoCut,
}) => {
  const [selectedStyle, setSelectedStyle] = useState<'velocity' | 'cinematic' | 'glitch'>('velocity');

  if (!isOpen) return null;

  const handleGenerateCut = () => {
    playSoundEffect('sfx_bell');

    const clips = [
      {
        id: `ac_1_${Date.now()}`,
        name: 'Hook Intro',
        sourceUrl: '',
        thumbnailUrl: LOCAL_CLIP_IMAGES.cyberpunk,
        startTime: 0,
        duration: 2.5,
        sourceOffset: 0,
        speed: selectedStyle === 'velocity' ? 1.4 : 1.0,
        volume: 100,
        filterEffect: selectedStyle === 'glitch' ? 'glitch' : 'none',
        effectIntensity: 85,
        transitionOut: {
          type: selectedStyle === 'cinematic' ? ('dissolve' as const) : ('zoom_in' as const),
          duration: 0.6,
        },
        colorAdjustments: {
          ...DEFAULT_COLOR_ADJUSTMENTS,
          exposure: 8,
          contrast: 118,
          saturation: 122,
          lut: selectedStyle === 'glitch' ? 'cyberpunk' : 'teal_orange',
        },
        keyframes: [],
      },
      {
        id: `ac_2_${Date.now()}`,
        name: 'Action Peak',
        sourceUrl: '',
        thumbnailUrl: LOCAL_CLIP_IMAGES.skate,
        startTime: 2.5,
        duration: 2.5,
        sourceOffset: 0,
        speed: selectedStyle === 'cinematic' ? 0.75 : 1.6,
        volume: 100,
        filterEffect: 'none',
        effectIntensity: 80,
        transitionOut: {
          type: selectedStyle === 'glitch' ? ('glitch_cut' as const) : ('whip_left' as const),
          duration: 0.5,
        },
        colorAdjustments: {
          ...DEFAULT_COLOR_ADJUSTMENTS,
          contrast: 115,
          saturation: 120,
          temperature: 12,
        },
        keyframes: [],
      },
      {
        id: `ac_3_${Date.now()}`,
        name: 'Golden Finale',
        sourceUrl: '',
        thumbnailUrl: LOCAL_CLIP_IMAGES.mountain,
        startTime: 5.0,
        duration: 3.0,
        sourceOffset: 0,
        speed: 1.0,
        volume: 100,
        filterEffect: selectedStyle === 'cinematic' ? 'dreamy_glow' : 'none',
        effectIntensity: 75,
        colorAdjustments: {
          ...DEFAULT_COLOR_ADJUSTMENTS,
          exposure: 6,
          contrast: 112,
          saturation: 125,
          temperature: 22,
          lut: 'film_gold',
        },
        keyframes: [],
      },
    ];

    const project: VideoProject = {
      id: `autocut_${Date.now()}`,
      name: `AutoCut · ${selectedStyle.toUpperCase()}`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      duration: 8.0,
      aspectRatio: '9:16',
      resolution: '1080p',
      fps: 60,
      canvasBg: 'black',
      clips,
      audioTracks: [{ ...SAMPLE_AUDIO_TRACKS[0], id: `ac_audio_${Date.now()}` }],
      textOverlays: [
        {
          id: `ac_txt_${Date.now()}`,
          text: 'BEAT SYNCED CUT',
          startTime: 0.3,
          duration: 2.2,
          x: 0,
          y: -95,
          fontSize: 30,
          color: '#00e5ff',
          fontFamily: 'Bebas Neue',
          animation: 'bounce',
          keyframes: [],
        },
      ],
      stickers: [],
      thumbnailUrl: LOCAL_CLIP_IMAGES.cyberpunk,
    };

    onApplyAutoCut(project);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3">
      <div className="bg-[#161822] border border-[#2c3140] rounded-3xl w-full max-w-[390px] p-5 text-white shadow-2xl space-y-4">
        <div className="flex items-center justify-between border-b border-[#242836] pb-3">
          <div className="flex items-center gap-2">
            <Scissors className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-bold font-display">AutoCut Beat Sync</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close AutoCut modal"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-[#232735] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-slate-300">
          Pick an AI editing rhythm to automatically slice clips, apply LUT grading, and attach beat-matched transitions.
        </p>

        <div className="space-y-2">
          {STYLES.map((st) => {
            const active = selectedStyle === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setSelectedStyle(st.id)}
                className={`w-full p-3 rounded-2xl border text-left transition-all flex items-center justify-between cursor-pointer ${
                  active
                    ? 'bg-purple-600/20 border-purple-500 text-white'
                    : 'bg-[#1f2330] border-[#2d3242] text-slate-300 hover:border-slate-500'
                }`}
              >
                <div>
                  <div className="text-xs font-bold">{st.name}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{st.desc}</div>
                </div>
                {active && <Check className="w-4 h-4 text-purple-400 shrink-0" />}
              </button>
            );
          })}
        </div>

        <div className="p-3 rounded-xl bg-[#1f2330] border border-[#2d3242] flex items-center gap-2 text-xs text-slate-300">
          <Music className="w-4 h-4 text-purple-400 shrink-0" />
          <span>Synced to Drift Phonk Velocity (8.0s · 3 clips · 2 transitions)</span>
        </div>

        <button
          type="button"
          onClick={handleGenerateCut}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-[#7c3aed] via-[#2e1065] to-[#09090b] hover:brightness-110 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          Build AutoCut Timeline
        </button>
      </div>
    </div>
  );
};
