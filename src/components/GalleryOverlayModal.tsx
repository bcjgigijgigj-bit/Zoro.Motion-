import React, { useRef, useState } from 'react';
import { X, FolderOpen, Film, Image as ImageIcon, Plus } from 'lucide-react';
import { SAMPLE_VIDEOS } from '../data/sampleMedia';

export interface GalleryMediaItem {
  id: string;
  name: string;
  mediaType: 'image' | 'video';
  mediaUrl: string;
  thumbnailUrl: string;
  duration: number;
  source: 'device' | 'library';
}

interface GalleryOverlayModalProps {
  isOpen: boolean;
  onClose: () => void;
  deviceItems: GalleryMediaItem[];
  onImportFiles: (files: FileList) => void;
  onSelectMedia: (item: GalleryMediaItem) => void;
}

export const GalleryOverlayModal: React.FC<GalleryOverlayModalProps> = ({
  isOpen,
  onClose,
  deviceItems,
  onImportFiles,
  onSelectMedia,
}) => {
  const [filterTab, setFilterTab] = useState<'all' | 'video' | 'image'>('all');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const builtInItems: GalleryMediaItem[] = SAMPLE_VIDEOS.map((v) => ({
    id: `lib_${v.id}`,
    name: v.name,
    mediaType: 'image',
    mediaUrl: v.thumbnail,
    thumbnailUrl: v.thumbnail,
    duration: v.duration,
    source: 'library',
  }));

  const allItems = [...deviceItems, ...builtInItems].filter((item) => {
    if (filterTab === 'all') return true;
    return item.mediaType === filterTab;
  });

  const formatShortDuration = (sec: number) => {
    const whole = Math.max(1, Math.round(sec));
    const mins = Math.floor(whole / 60)
      .toString()
      .padStart(2, '0');
    const secs = (whole % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  return (
    <div
      data-testid="gallery-overlay-modal"
      className="absolute inset-0 z-50 bg-[#0b0b0c] flex flex-col overflow-hidden animate-in fade-in duration-150"
    >
      {/* Hidden Real File Input for Device Gallery */}
      <input
        ref={fileInputRef}
        data-testid="gallery-file-input"
        type="file"
        accept="image/*,video/*"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            onImportFiles(e.target.files);
            e.target.value = '';
          }
        }}
      />

      {/* Top Header */}
      <header className="flex items-center justify-between px-3 py-2.5 border-b border-[#1d1e24] shrink-0">
        <button
          type="button"
          aria-label="Close gallery"
          onClick={onClose}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-300 hover:text-white hover:bg-[#1d1e22] transition cursor-pointer"
        >
          <X size={18} />
        </button>

        <span className="text-sm font-semibold text-white">Add Overlay</span>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="px-2.5 py-1.5 rounded-lg bg-[#222227] hover:bg-[#2c2c33] text-xs font-semibold text-purple-300 flex items-center gap-1.5 cursor-pointer"
        >
          <FolderOpen size={14} />
          <span>Device</span>
        </button>
      </header>

      {/* Media Type Filter Tabs */}
      <div className="flex items-center gap-6 px-4 border-b border-[#1d1e24] shrink-0">
        {(
          [
            { id: 'all', label: 'All' },
            { id: 'video', label: 'Videos' },
            { id: 'image', label: 'Photos' },
          ] as const
        ).map((tab) => {
          const active = filterTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterTab(tab.id)}
              className={`py-2.5 text-xs font-semibold relative transition cursor-pointer ${
                active ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {tab.label}
              {active && (
                <span className="absolute left-0 right-0 bottom-0 h-[2.5px] rounded-full bg-purple-500" />
              )}
            </button>
          );
        })}
      </div>

      {/* Gallery Grid */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-2.5">
        <div className="grid grid-cols-3 gap-1.5">
          {/* Device Gallery Upload Tile */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="aspect-square rounded-lg bg-[#191a1f] border border-dashed border-[#343640] hover:border-purple-500 flex flex-col items-center justify-center gap-1.5 text-zinc-200 transition cursor-pointer p-2 text-center"
          >
            <div className="w-9 h-9 rounded-full bg-purple-500/20 text-purple-300 flex items-center justify-center">
              <Plus size={18} strokeWidth={2.4} />
            </div>
            <span className="text-[11px] font-semibold leading-tight">Device Gallery</span>
            <span className="text-[9.5px] text-zinc-400">Photo / Video</span>
          </button>

          {allItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectMedia(item)}
              className="relative aspect-square rounded-lg overflow-hidden bg-[#18191e] border border-[#262831] hover:border-purple-500 group transition cursor-pointer"
            >
              {item.mediaType === 'video' && !item.thumbnailUrl ? (
                <video
                  src={item.mediaUrl}
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                />
              ) : (
                <img
                  src={item.thumbnailUrl}
                  alt={item.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                />
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20 pointer-events-none" />

              <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/60 text-[9px] text-zinc-200 flex items-center gap-1">
                {item.mediaType === 'video' ? (
                  <Film size={9} className="text-purple-300" />
                ) : (
                  <ImageIcon size={9} className="text-purple-300" />
                )}
                <span>{item.source === 'device' ? 'Device' : 'Stock'}</span>
              </div>

              <div className="absolute bottom-1.5 left-1.5 right-1.5 flex items-center justify-between gap-1 text-[10px] text-white font-medium">
                <span className="truncate">{item.name}</span>
                <span className="font-mono-tabular text-zinc-200 shrink-0">
                  {item.mediaType === 'video' ? formatShortDuration(item.duration) : 'IMG'}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
