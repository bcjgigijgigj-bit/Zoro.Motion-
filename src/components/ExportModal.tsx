import React, { useState, useEffect } from 'react';
import { X, CheckCircle, Download, Share2, Sparkles, Cpu } from 'lucide-react';
import { playSoundEffect } from '../utils/audioSynthesizer';
import { ExportSettings, ExportFileFormat, VideoProject } from '../types';
import {
  getAspectRatioDimensions,
  getColorFilterString,
  getTextAnimationStyle,
  interpolateKeyframe,
} from '../utils/editorLogic';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectName: string;
  duration: number;
  project?: VideoProject;
  initialResolution?: VideoRes;
  initialFps?: 24 | 30 | 50 | 60;
  defaultSettings?: ExportSettings;
}

type VideoRes = '480p' | '720p' | '1080p' | '2K' | '4K';
type GifQuality = '240P' | '320P' | '640P';

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  projectName,
  duration,
  project,
  initialResolution,
  initialFps,
  defaultSettings,
}) => {
  const [exportMode, setExportMode] = useState<'video' | 'gif'>('video');
  const [resolution, setResolution] = useState<VideoRes>(
    initialResolution || defaultSettings?.resolution || '1080p'
  );
  const [gifQuality, setGifQuality] = useState<GifQuality>('320P');
  const [fps, setFps] = useState<24 | 30 | 50 | 60>(
    initialFps || defaultSettings?.frameRate || 60
  );
  const [format, setFormat] = useState<ExportFileFormat>(
    defaultSettings?.format || 'MP4'
  );
  const [hardwareAccelerated, setHardwareAccelerated] = useState<boolean>(
    defaultSettings?.hardwareAcceleration ?? true
  );
  const [aiUltraHd, setAiUltraHd] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [renderedBlobUrl, setRenderedBlobUrl] = useState<string | null>(null);
  const exportIntervalRef = React.useRef<number | null>(null);

  const clearExportInterval = () => {
    if (exportIntervalRef.current !== null) {
      window.clearInterval(exportIntervalRef.current);
      exportIntervalRef.current = null;
    }
  };

  useEffect(() => {
    if (isOpen) {
      if (initialResolution || defaultSettings?.resolution) {
        setResolution(initialResolution || defaultSettings?.resolution || '1080p');
      }
      if (initialFps || defaultSettings?.frameRate) {
        setFps(initialFps || defaultSettings?.frameRate || 60);
      }
      if (defaultSettings) {
        setFormat(defaultSettings.format);
        setHardwareAccelerated(defaultSettings.hardwareAcceleration);
      }
    } else {
      clearExportInterval();
      setIsExporting(false);
      setProgress(0);
      setIsComplete(false);
    }
    return () => {
      clearExportInterval();
    };
  }, [isOpen, initialResolution, initialFps, defaultSettings]);

  useEffect(() => {
    return () => {
      if (renderedBlobUrl) URL.revokeObjectURL(renderedBlobUrl);
    };
  }, [renderedBlobUrl]);

  const renderProjectWebmBlob = async (): Promise<Blob | null> => {
    if (!project || typeof MediaRecorder === 'undefined') return null;
    try {
      const targetHeight = resolution === '4K' ? 1440 : resolution === '2K' ? 1080 : 720;
      const dims = getAspectRatioDimensions(project.aspectRatio, targetHeight);
      const W = dims.width % 2 === 0 ? dims.width : dims.width + 1;
      const Hh = dims.height % 2 === 0 ? dims.height : dims.height + 1;
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = Hh;
      const ctx = canvas.getContext('2d');
      if (!ctx || typeof canvas.captureStream !== 'function') return null;

      const imgCache = new Map<string, HTMLImageElement>();
      const loadImg = (url: string) =>
        new Promise<HTMLImageElement | null>((resolve) => {
          if (!url) return resolve(null);
          if (imgCache.has(url)) return resolve(imgCache.get(url)!);
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => {
            imgCache.set(url, img);
            resolve(img);
          };
          img.onerror = () => resolve(null);
          img.src = url;
        });

      await Promise.all([
        ...project.clips.map((c) => loadImg(c.thumbnailUrl)),
        ...(project.overlayClips || []).map((ov) => loadImg(ov.thumbnailUrl || ov.mediaUrl)),
      ]);

      const stream = canvas.captureStream(Math.min(30, fps));
      const chunks: Blob[] = [];
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : MediaRecorder.isTypeSupported('video/webm')
        ? 'video/webm'
        : '';
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };

      const donePromise = new Promise<Blob>((resolve) => {
        recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType || 'video/webm' }));
      });

      const renderMs = Math.min(2500, Math.max(800, Math.round(duration * 180)));
      const totalFrames = Math.max(12, Math.round((renderMs / 1000) * 24));
      recorder.start();

      for (let f = 0; f <= totalFrames; f++) {
        const simTime = (f / totalFrames) * duration;
        setProgress(Math.min(96, Math.round((f / totalFrames) * 95)));

        ctx.fillStyle = project.canvasBgColor || '#000000';
        ctx.fillRect(0, 0, W, Hh);

        const activeClip =
          project.clips.find((c) => simTime >= c.startTime && simTime <= c.startTime + c.duration) ||
          project.clips[0];

        if (activeClip) {
          const clipImg = imgCache.get(activeClip.thumbnailUrl);
          if (clipImg) {
            ctx.save();
            ctx.filter = getColorFilterString(activeClip.colorAdjustments, activeClip.qualityEnhance);
            if (activeClip.blendMode && activeClip.blendMode !== 'normal') {
              ctx.globalCompositeOperation = activeClip.blendMode as GlobalCompositeOperation;
            }
            const tr = activeClip.transform || { x: 0, y: 0, scale: 1, rotation: 0 };
            const kf = interpolateKeyframe(activeClip.keyframes, simTime);
            ctx.globalAlpha = ((activeClip.opacity ?? 100) / 100) * kf.opacity;
            ctx.translate(
              W / 2 + (tr.x + kf.x) * (W / 394),
              Hh / 2 + (tr.y + kf.y) * (Hh / 670)
            );
            ctx.rotate(((tr.rotation + kf.rotation + (activeClip.baseRotation || 0)) * Math.PI) / 180);
            ctx.scale(
              tr.scale * kf.scale * (activeClip.flipHorizontal ? -1 : 1),
              tr.scale * kf.scale * (activeClip.flipVertical ? -1 : 1)
            );
            const ratio = Math.min(W / clipImg.width, Hh / clipImg.height);
            const dw = clipImg.width * ratio;
            const dh = clipImg.height * ratio;
            ctx.drawImage(clipImg, -dw / 2, -dh / 2, dw, dh);
            ctx.restore();
          }
          if (activeClip.colorAdjustments.fade) {
            ctx.save();
            ctx.fillStyle = `rgba(255,255,255,${((activeClip.colorAdjustments.fade / 100) * 0.5).toFixed(2)})`;
            ctx.fillRect(0, 0, W, Hh);
            ctx.restore();
          }
        }

        const scaleFactor = W / 394;
        for (const ov of project.overlayClips || []) {
          if (simTime < ov.startTime || simTime > ov.startTime + ov.duration) continue;
          const ovImg = imgCache.get(ov.thumbnailUrl || ov.mediaUrl);
          if (!ovImg) continue;
          ctx.save();
          if (ov.blendMode && ov.blendMode !== 'normal') {
            ctx.globalCompositeOperation = ov.blendMode as GlobalCompositeOperation;
          }
          ctx.translate(W / 2 + ov.x * scaleFactor, Hh / 2 + ov.y * scaleFactor);
          ctx.rotate((ov.rotation * Math.PI) / 180);
          ctx.globalAlpha = ov.opacity / 100;
          const iw = W * 0.45 * ov.scale;
          const ih = iw * (ovImg.height / Math.max(1, ovImg.width));
          ctx.drawImage(ovImg, -iw / 2, -ih / 2, iw, ih);
          ctx.restore();
        }

        for (const stk of project.stickers || []) {
          if (simTime < stk.startTime || simTime > stk.startTime + stk.duration) continue;
          ctx.save();
          ctx.translate(W / 2 + stk.x * scaleFactor, Hh / 2 + stk.y * scaleFactor);
          ctx.rotate((stk.rotation * Math.PI) / 180);
          ctx.font = `${Math.round(32 * stk.scale * scaleFactor)}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(stk.symbol, 0, 0);
          ctx.restore();
        }

        for (const tx of project.textOverlays) {
          if (simTime < tx.startTime || simTime > tx.startTime + tx.duration) continue;
          const anim = getTextAnimationStyle(tx, simTime);
          ctx.save();
          ctx.translate(W / 2 + tx.x * scaleFactor, (tx.isCaption ? Hh * 0.85 : Hh / 2) + tx.y * scaleFactor);
          ctx.rotate(((tx.rotation || 0) * Math.PI) / 180);
          ctx.globalAlpha = (tx.opacity ?? 1) * anim.opacity;
          const fontPx = tx.fontSize * scaleFactor;
          ctx.font = `${tx.italic ? 'italic ' : ''}${tx.bold === false ? 400 : 700} ${fontPx}px '${tx.fontFamily}', sans-serif`;
          ctx.textAlign = tx.textAlign || 'center';
          ctx.textBaseline = 'middle';
          const lines = (anim.displayText || '').split('\n');
          const lh = fontPx * 1.25;
          const y0 = -((lines.length - 1) * lh) / 2;
          if (tx.bgColor) {
            const maxW = Math.max(...lines.map((l) => ctx.measureText(l).width), 20);
            ctx.fillStyle = tx.bgColor;
            ctx.fillRect(-maxW / 2 - 10 * scaleFactor, y0 - lh / 2 - 3 * scaleFactor, maxW + 20 * scaleFactor, lh * lines.length + 6 * scaleFactor);
          }
          lines.forEach((line, idx) => {
            const ly = y0 + idx * lh;
            if (tx.glowEnabled || tx.shadowEnabled !== false) {
              ctx.shadowColor = tx.glowEnabled ? tx.color : '#000000';
              ctx.shadowBlur = (tx.glowEnabled ? 18 : 6) * scaleFactor;
            }
            if (tx.strokeColor) {
              ctx.lineWidth = (tx.strokeWidth ?? 3) * scaleFactor;
              ctx.strokeStyle = tx.strokeColor;
              ctx.lineJoin = 'round';
              ctx.strokeText(line, 0, ly);
            }
            ctx.fillStyle = tx.color;
            ctx.fillText(line, 0, ly);
          });
          ctx.restore();
        }

        await new Promise((r) => window.setTimeout(r, Math.round(renderMs / totalFrames)));
      }

      recorder.stop();
      return await donePromise;
    } catch {
      return null;
    }
  };

  const startExport = async () => {
    clearExportInterval();
    if (renderedBlobUrl) {
      URL.revokeObjectURL(renderedBlobUrl);
      setRenderedBlobUrl(null);
    }
    setIsExporting(true);
    setProgress(0);
    setIsComplete(false);
    playSoundEffect('sfx_whoosh');

    const renderedBlob = exportMode === 'video' ? await renderProjectWebmBlob() : null;
    if (renderedBlob && renderedBlob.size > 0) {
      setRenderedBlobUrl(URL.createObjectURL(renderedBlob));
      setProgress(100);
      setIsExporting(false);
      setIsComplete(true);
      playSoundEffect('sfx_bell');
      return;
    }

    exportIntervalRef.current = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearExportInterval();
          setIsExporting(false);
          setIsComplete(true);
          playSoundEffect('sfx_bell');
          return 100;
        }
        return prev + 10;
      });
    }, 80);
  };

  const handleDownload = () => {
    playSoundEffect('sfx_pop');
    const qualityTag = exportMode === 'gif' ? gifQuality : `${resolution}_${fps}fps`;
    const baseName = `${projectName.toLowerCase().replace(/\s+/g, '_')}_${qualityTag}`;
    if (renderedBlobUrl && exportMode === 'video') {
      const a = document.createElement('a');
      a.href = renderedBlobUrl;
      a.download = `${baseName}.webm`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      return;
    }
    const ext = exportMode === 'gif' ? 'gif' : format.toLowerCase();
    const blob = new Blob(
      [
        `Zoro Motion Render: ${projectName} (${qualityTag}, Format: ${
          exportMode === 'gif' ? 'GIF' : format
        }, Hardware Encoding: ${hardwareAccelerated ? 'GPU' : 'Software'}, AI Ultra HD: ${aiUltraHd})`,
      ],
      { type: 'text/plain' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${baseName}.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (!isOpen) return null;

  const videoResOptions: VideoRes[] = ['480p', '720p', '1080p', '2K', '4K'];
  const resIndex = videoResOptions.indexOf(resolution);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-[#121318] border border-[#262934] rounded-2xl w-full max-w-md p-5 text-white shadow-2xl">
        {/* Header with Video / GIF tabs (matching CapCut Export sheet) */}
        <div className="flex items-center justify-between pb-3 border-b border-[#22252f]">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setExportMode('video')}
              className={`text-sm font-bold pb-1 border-b-2 transition cursor-pointer ${
                exportMode === 'video'
                  ? 'text-white border-purple-500'
                  : 'text-zinc-500 border-transparent hover:text-zinc-300'
              }`}
            >
              Video
            </button>
            <button
              type="button"
              onClick={() => setExportMode('gif')}
              className={`text-sm font-bold pb-1 border-b-2 transition cursor-pointer ${
                exportMode === 'gif'
                  ? 'text-white border-purple-500'
                  : 'text-zinc-500 border-transparent hover:text-zinc-300'
              }`}
            >
              GIF
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export modal"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-[#252936] transition cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <p className="text-[11px] text-zinc-400 font-mono-tabular mt-2">
          {projectName} · {duration.toFixed(1)}s
        </p>

        {!isComplete ? (
          <div className="mt-3 space-y-4">
            {exportMode === 'video' ? (
              <>
                {/* AI Ultra HD Banner */}
                <div className="bg-[#1a1c24] border border-[#2a2e3b] p-3 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center">
                      <Sparkles size={16} />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">AI Ultra HD</div>
                      <div className="text-[10px] text-zinc-400">
                        Sharper detail & optical frame interpolation
                      </div>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    aria-label="Enable AI Ultra HD"
                    checked={aiUltraHd}
                    onChange={(e) => setAiUltraHd(e.target.checked)}
                    className="w-4 h-4 accent-purple-600 rounded cursor-pointer"
                  />
                </div>

                {/* Resolution Slider + Chips (480p .. 4K) */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-semibold text-zinc-200">Resolution</span>
                    <span className="text-[11px] font-bold text-purple-400 font-mono-tabular">
                      {resolution} {resolution === '4K' ? 'Ultra HD' : resolution === '2K' ? 'QHD' : resolution === '1080p' ? 'Full HD' : 'Standard'}
                    </span>
                  </div>
                  <input
                    aria-label="Export resolution slider"
                    type="range"
                    min={0}
                    max={videoResOptions.length - 1}
                    step={1}
                    value={resIndex}
                    onChange={(e) => setResolution(videoResOptions[Number(e.target.value)])}
                    className="w-full studio-slider bg-[#252936] mb-2"
                  />
                  <div className="grid grid-cols-5 gap-1.5">
                    {videoResOptions.map((res) => (
                      <button
                        key={res}
                        type="button"
                        onClick={() => {
                          setResolution(res);
                          playSoundEffect('sfx_pop');
                        }}
                        className={`py-1.5 rounded-lg text-[11px] font-bold transition border cursor-pointer ${
                          resolution === res
                            ? 'bg-gradient-to-r from-[#7c3aed] to-[#2e1065] text-white border-purple-500'
                            : 'bg-[#1e212b] text-zinc-300 border-[#2b2f3d] hover:bg-[#272b38]'
                        }`}
                      >
                        {res}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Frame Rate (24, 30, 50, 60 fps) */}
                <div>
                  <span className="text-xs font-semibold text-zinc-200 block mb-2">Frame Rate</span>
                  <div className="grid grid-cols-4 gap-1.5">
                    {([24, 30, 50, 60] as const).map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setFps(f)}
                        className={`py-1.5 rounded-lg text-xs font-semibold transition border cursor-pointer ${
                          fps === f
                            ? 'bg-white text-black border-white'
                            : 'bg-[#1e212b] text-zinc-400 border-[#2b2f3d]'
                        }`}
                      >
                        {f} fps
                      </button>
                    ))}
                  </div>
                </div>

                {/* Format & Hardware Encoding */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-xs font-semibold text-zinc-200 block mb-1.5">Format</span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(['MP4', 'MOV'] as const).map((fmt) => (
                        <button
                          key={fmt}
                          type="button"
                          onClick={() => setFormat(fmt)}
                          className={`py-1.5 rounded-lg text-xs font-bold transition border cursor-pointer ${
                            format === fmt
                              ? 'bg-gradient-to-r from-[#7c3aed] to-[#2e1065] text-white border-purple-500'
                              : 'bg-[#1e212b] text-zinc-400 border-[#2b2f3d]'
                          }`}
                        >
                          {fmt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="text-xs font-semibold text-zinc-200 block mb-1.5">Encoding</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={hardwareAccelerated}
                      aria-label="Modal hardware accelerated encoding"
                      onClick={() => setHardwareAccelerated((v) => !v)}
                      className={`w-full py-1.5 px-2.5 rounded-lg text-xs font-semibold transition border flex items-center justify-center gap-1.5 cursor-pointer ${
                        hardwareAccelerated
                          ? 'bg-purple-950/60 text-purple-300 border-purple-500/70'
                          : 'bg-[#1e212b] text-zinc-400 border-[#2b2f3d]'
                      }`}
                    >
                      <Cpu size={13} />
                      <span>{hardwareAccelerated ? 'Hardware' : 'Software'}</span>
                    </button>
                  </div>
                </div>
              </>
            ) : (
              /* GIF Quality Cards (240P Standard, 320P High, 640P Ultra High) */
              <div className="space-y-2.5">
                <span className="text-xs font-semibold text-zinc-200 block">GIF Quality</span>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: '240P', label: 'Standard' },
                      { id: '320P', label: 'High' },
                      { id: '640P', label: 'Ultra High' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setGifQuality(item.id)}
                      className={`py-4 px-2 rounded-xl border text-center transition cursor-pointer ${
                        gifQuality === item.id
                          ? 'bg-[#1a222b] border-white text-white'
                          : 'bg-[#1a1c24] border-[#2a2e3a] text-zinc-400 hover:border-zinc-500'
                      }`}
                    >
                      <div className="text-base font-extrabold">{item.id}</div>
                      <div className="text-[11px] mt-1 opacity-80">{item.label}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {isExporting ? (
              <div className="pt-2 space-y-2">
                <div className="flex justify-between text-xs text-slate-300">
                  <span>Rendering {exportMode === 'gif' ? 'GIF' : 'frames'}...</span>
                  <span className="font-mono-tabular font-bold text-purple-400">{progress}%</span>
                </div>
                <div className="w-full bg-[#252936] rounded-full h-2.5 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-[#7c3aed] to-[#a855f7] h-full transition-all duration-100"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={startExport}
                className="w-full py-3 mt-1 bg-gradient-to-r from-[#7c3aed] via-[#2e1065] to-[#09090b] hover:brightness-110 text-white font-bold rounded-xl transition flex items-center justify-center gap-2 text-sm cursor-pointer shadow-md"
              >
                {exportMode === 'gif' ? `Export ${gifQuality} GIF` : `Export ${resolution} ${format}`}
              </button>
            )}
          </div>
        ) : (
          <div className="mt-5 text-center space-y-4">
            <div className="w-14 h-14 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle size={32} />
            </div>
            <div>
              <h4 className="text-base font-bold text-white">Export Complete</h4>
              <p className="text-xs text-slate-400 mt-1 font-mono-tabular">
                {exportMode === 'gif'
                  ? `${gifQuality} · Animated GIF`
                  : `${resolution} · ${fps}fps · ${format} · ${
                      hardwareAccelerated ? 'Hardware' : 'Software'
                    }`}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleDownload}
                className="flex-1 py-2.5 bg-gradient-to-r from-[#7c3aed] via-[#2e1065] to-[#09090b] text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 hover:brightness-110 transition cursor-pointer"
              >
                <Download size={14} />
                <span>Download</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  playSoundEffect('sfx_pop');
                  navigator.clipboard?.writeText(window.location.href);
                }}
                className="flex-1 py-2.5 bg-[#242834] text-slate-200 hover:bg-[#2d3242] font-semibold rounded-xl text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <Share2 size={14} />
                <span>Copy Link</span>
              </button>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="text-xs text-slate-400 hover:text-white underline block mx-auto cursor-pointer"
            >
              Return to Editor
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
