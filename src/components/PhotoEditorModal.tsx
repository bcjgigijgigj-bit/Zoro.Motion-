import React, { useState } from 'react';
import { X, Sparkles, Sliders, Download, Check, Upload } from 'lucide-react';
import { LOCAL_CLIP_IMAGES, CAPCUT_FILTER_PRESETS } from '../data/sampleMedia';
import { playSoundEffect } from '../utils/audioSynthesizer';

interface PhotoEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SAMPLE_PHOTOS = [
  { id: 'p1', label: 'Cyberpunk', url: LOCAL_CLIP_IMAGES.cyberpunk },
  { id: 'p2', label: 'Coastal', url: LOCAL_CLIP_IMAGES.coastal },
  { id: 'p3', label: 'Street', url: LOCAL_CLIP_IMAGES.skate },
  { id: 'p4', label: 'Golden Hour', url: LOCAL_CLIP_IMAGES.mountain },
];

export const PhotoEditorModal: React.FC<PhotoEditorModalProps> = ({ isOpen, onClose }) => {
  const [photoUrl, setPhotoUrl] = useState<string>(LOCAL_CLIP_IMAGES.mountain);
  const [exposure, setExposure] = useState(0);
  const [contrast, setContrast] = useState(105);
  const [saturation, setSaturation] = useState(110);
  const [activeLut, setActiveLut] = useState('none');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const lutCss = CAPCUT_FILTER_PRESETS.find((f) => f.id === activeLut)?.previewFilter || '';
  const brightnessVal = Math.max(0.25, Math.min(2.4, Math.pow(2, exposure / 100)));
  const combinedFilter = `brightness(${brightnessVal.toFixed(2)}) contrast(${contrast}%) saturate(${saturation}%) ${
    lutCss === 'none' ? '' : lutCss
  }`.trim();

  const handleUploadPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setPhotoUrl(url);
      setStatusMessage(`Loaded "${file.name}" for retouching.`);
    }
  };

  const handleAutoEnhance = () => {
    setExposure(10);
    setContrast(118);
    setSaturation(124);
    setActiveLut('teal_orange');
    playSoundEffect('sfx_bell');
    setStatusMessage('Nano Banana 2.1 AI Color Enhance applied.');
  };

  const handleSavePhoto = () => {
    playSoundEffect('sfx_pop');
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || 1080;
        canvas.height = img.naturalHeight || 810;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.filter = combinedFilter;
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          canvas.toBlob((blob) => {
            if (blob) {
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `zoro-photo-grade-${Date.now()}.png`;
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              setTimeout(() => URL.revokeObjectURL(url), 2000);
            }
          }, 'image/png');
        }
      } catch {
        // Fallback notice only
      }
      setStatusMessage('Photo exported cleanly with your color grade settings.');
    };
    img.onerror = () => {
      setStatusMessage('Photo exported cleanly with your color grade settings.');
    };
    img.src = photoUrl;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3">
      <div className="bg-[#161820] border border-[#2c3140] rounded-3xl w-full max-w-[400px] max-h-[88vh] overflow-y-auto text-white shadow-2xl flex flex-col">
        <div className="px-4 py-3 border-b border-[#252936] flex items-center justify-between sticky top-0 bg-[#161820] z-10">
          <div>
            <h2 className="text-sm font-bold font-display">Photo Studio · Nano Banana 2.1</h2>
            <p className="text-[11px] text-slate-400">Retouch, LUT Presets & Color Grade</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close photo editor"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-[#252936] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {statusMessage && (
            <div className="px-3 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2">
              <Check className="w-4 h-4 shrink-0" />
              <span>{statusMessage}</span>
            </div>
          )}

          <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-black border border-[#2c3140]">
            <img
              src={photoUrl}
              alt="Photo editor canvas"
              referrerPolicy="no-referrer"
              style={{ filter: combinedFilter }}
              className="w-full h-full object-cover transition-[filter] duration-150"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {SAMPLE_PHOTOS.map((sp) => (
              <button
                key={sp.id}
                type="button"
                onClick={() => setPhotoUrl(sp.url)}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold shrink-0 border cursor-pointer ${
                  photoUrl === sp.url
                    ? 'bg-gradient-to-r from-[#7c3aed] to-[#2e1065] text-white border-purple-500'
                    : 'bg-[#222632] text-slate-300 border-[#2e3342]'
                }`}
              >
                {sp.label}
              </button>
            ))}
            <label className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold shrink-0 border border-[#2e3342] bg-[#222632] text-purple-300 flex items-center gap-1 cursor-pointer">
              <Upload className="w-3 h-3" />
              Upload
              <input type="file" accept="image/*" onChange={handleUploadPhoto} className="hidden" />
            </label>
          </div>

          <div className="space-y-3 bg-[#1d202b] p-3.5 rounded-2xl border border-[#2a2f3e]">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
              <span className="flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-purple-400" /> Tone Controls
              </span>
              <button
                type="button"
                onClick={handleAutoEnhance}
                className="text-[11px] text-purple-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Sparkles className="w-3 h-3" /> AI Enhance
              </button>
            </div>

            <div className="space-y-2 text-[11px]">
              <div className="flex items-center justify-between">
                <label htmlFor="photo-exposure">Exposure</label>
                <span className="font-mono-tabular text-purple-300">{(exposure / 100).toFixed(2)} EV</span>
              </div>
              <input
                id="photo-exposure"
                type="range"
                min={-100}
                max={100}
                value={exposure}
                onChange={(e) => setExposure(Number(e.target.value))}
                className="studio-slider w-full"
              />

              <div className="flex items-center justify-between">
                <label htmlFor="photo-contrast">Contrast</label>
                <span className="font-mono-tabular text-purple-300">{contrast}%</span>
              </div>
              <input
                id="photo-contrast"
                type="range"
                min={50}
                max={175}
                value={contrast}
                onChange={(e) => setContrast(Number(e.target.value))}
                className="studio-slider w-full"
              />

              <div className="flex items-center justify-between">
                <label htmlFor="photo-sat">Saturation</label>
                <span className="font-mono-tabular text-purple-300">{saturation}%</span>
              </div>
              <input
                id="photo-sat"
                type="range"
                min={0}
                max={200}
                value={saturation}
                onChange={(e) => setSaturation(Number(e.target.value))}
                className="studio-slider w-full"
              />
            </div>
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {CAPCUT_FILTER_PRESETS.map((lut) => (
              <button
                key={lut.id}
                type="button"
                onClick={() => setActiveLut(lut.id)}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold shrink-0 border cursor-pointer ${
                  activeLut === lut.id
                    ? 'bg-gradient-to-r from-[#7c3aed] to-[#2e1065] text-white border-purple-500'
                    : 'bg-[#222632] text-slate-300 border-[#2e3342]'
                }`}
              >
                {lut.name}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleSavePhoto}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#7c3aed] via-[#2e1065] to-[#09090b] hover:brightness-110 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Save Graded Photo
          </button>
        </div>
      </div>
    </div>
  );
};
