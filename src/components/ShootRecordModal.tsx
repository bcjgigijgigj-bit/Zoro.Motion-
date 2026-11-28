import React, { useState, useEffect, useRef } from 'react';
import { X, Video, Square, CheckCircle, Sparkles } from 'lucide-react';
import { LOCAL_CLIP_IMAGES } from '../data/sampleMedia';
import { VideoClip, DEFAULT_COLOR_ADJUSTMENTS } from '../utils/editorLogic';
import { playSoundEffect } from '../utils/audioSynthesizer';

interface ShootRecordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onFinishRecording: (clip: VideoClip) => void;
}

export const ShootRecordModal: React.FC<ShootRecordModalProps> = ({
  isOpen,
  onClose,
  onFinishRecording,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [camFilter, setCamFilter] = useState<'none' | 'cinematic' | 'vivid'>('cinematic');
  const [recordedReady, setRecordedReady] = useState(false);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setIsRecording(false);
      setSeconds(0);
      setRecordedReady(false);
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const toggleRecord = () => {
    if (isRecording) {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
      setIsRecording(false);
      setRecordedReady(true);
      playSoundEffect('sfx_bell');
    } else {
      setRecordedReady(false);
      setSeconds(0);
      setIsRecording(true);
      playSoundEffect('sfx_pop');
      intervalRef.current = window.setInterval(() => {
        setSeconds((s) => s + 1);
      }, 1000);
    }
  };

  const handleSendToEditor = () => {
    const duration = Math.max(3.0, seconds || 4.0);
    const newClip: VideoClip = {
      id: `cam_${Date.now()}`,
      name: `Camera Take (${duration}s)`,
      sourceUrl: '',
      thumbnailUrl: LOCAL_CLIP_IMAGES.mountain,
      startTime: 0,
      duration,
      sourceOffset: 0,
      speed: 1.0,
      volume: 100,
      filterEffect: 'none',
      effectIntensity: 80,
      colorAdjustments: {
        ...DEFAULT_COLOR_ADJUSTMENTS,
        contrast: camFilter === 'cinematic' ? 115 : camFilter === 'vivid' ? 112 : 100,
        saturation: camFilter === 'vivid' ? 130 : 108,
        lut: camFilter === 'cinematic' ? 'teal_orange' : 'none',
      },
      keyframes: [],
    };
    onFinishRecording(newClip);
    onClose();
  };

  const previewFilter =
    camFilter === 'cinematic'
      ? 'contrast(1.15) saturate(1.12) hue-rotate(-8deg)'
      : camFilter === 'vivid'
      ? 'saturate(1.35) contrast(1.1)'
      : 'none';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3">
      <div className="bg-[#12141c] border border-[#2b3040] rounded-3xl w-full max-w-[390px] overflow-hidden text-white shadow-2xl">
        <div className="px-4 py-3 border-b border-[#242836] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Video className="w-4 h-4 text-rose-500" />
            <span className="text-sm font-bold font-display">Zoro Pro Camera</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close camera modal"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-[#232735] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          <div className="relative aspect-[9/12] max-h-[340px] w-full rounded-2xl overflow-hidden bg-black border border-[#2a2f3e]">
            <img
              src={LOCAL_CLIP_IMAGES.mountain}
              alt="Camera viewfinder"
              referrerPolicy="no-referrer"
              style={{ filter: previewFilter }}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-black/65 text-xs font-mono-tabular flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${isRecording ? 'bg-rose-500' : 'bg-slate-400'}`} />
              <span>00:{String(seconds).padStart(2, '0')}</span>
            </div>
            <div className="absolute bottom-3 left-3 right-3 flex justify-center gap-1.5">
              {(['none', 'cinematic', 'vivid'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setCamFilter(f)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold capitalize cursor-pointer ${
                    camFilter === f ? 'bg-gradient-to-r from-[#7c3aed] to-[#2e1065] text-white' : 'bg-black/60 text-slate-200'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={toggleRecord}
              className={`px-5 py-3 rounded-2xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-all ${
                isRecording
                  ? 'bg-rose-600 hover:bg-rose-500 text-white'
                  : 'bg-white text-slate-950 hover:bg-slate-200'
              }`}
            >
              {isRecording ? (
                <>
                  <Square className="w-4 h-4 fill-current" /> Stop Recording
                </>
              ) : (
                <>
                  <Video className="w-4 h-4 text-rose-600" /> Start Shoot
                </>
              )}
            </button>

            {recordedReady && (
              <button
                type="button"
                onClick={handleSendToEditor}
                className="px-4 py-3 rounded-2xl bg-gradient-to-r from-[#7c3aed] via-[#2e1065] to-[#09090b] hover:brightness-110 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle className="w-4 h-4" /> Edit Take
              </button>
            )}
          </div>

          {!recordedReady && (
            <button
              type="button"
              onClick={handleSendToEditor}
              className="w-full py-2 rounded-xl bg-[#1e222e] hover:bg-[#272c3c] text-purple-300 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" /> Use Quick Sample Take in Timeline
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
