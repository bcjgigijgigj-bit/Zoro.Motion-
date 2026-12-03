import React, { useState } from 'react';
import {
  Search,
  Play,
  Bookmark,
  Check,
  Ban,
  ArrowDown,
  X,
} from 'lucide-react';
import { VideoClip, TransitionType } from '../utils/editorLogic';
import { CAPCUT_TRANSITIONS } from '../data/sampleMedia';

interface TransitionLibraryPanelProps {
  clips: VideoClip[];
  targetClip: VideoClip;
  onSelectTargetClip: (clipId: string) => void;
  onSetTransition: (type: TransitionType, duration?: number) => void;
  onApplyToAll: () => void;
  onPreviewCut: (clip: VideoClip) => void;
  onClose: () => void;
}

const CATEGORIES = ['All', 'Pull', 'Basic', 'Camera', 'Light', 'Glitch'] as const;

export const TransitionLibraryPanel: React.FC<TransitionLibraryPanelProps> = ({
  clips,
  targetClip,
  onSelectTargetClip,
  onSetTransition,
  onApplyToAll,
  onPreviewCut,
  onClose,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [showBookmarksOnly, setShowBookmarksOnly] = useState(false);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(['dissolve', 'pull_reveal', 'zoom_in']);

  const cutCandidates = clips.slice(0, Math.max(1, clips.length - 1));
  const activeType = targetClip.transitionOut?.type || 'none';
  const activeDuration = targetClip.transitionOut?.duration ?? 0.6;

  const filteredTransitions = CAPCUT_TRANSITIONS.filter((tr) => {
    if (showBookmarksOnly && tr.id !== 'none' && !bookmarkedIds.includes(tr.id)) {
      return false;
    }
    const matchesCat = activeCategory === 'All' || tr.id === 'none' || tr.category === activeCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      tr.name.toLowerCase().includes(q) ||
      tr.category.toLowerCase().includes(q) ||
      tr.desc.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  const toggleBookmark = (id: string) => {
    if (id === 'none') return;
    setBookmarkedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="flex flex-col h-full min-h-0" data-testid="transition-library-panel">
      {/* Top Search Row + Checkmark */}
      <div className="flex items-center gap-2.5 pb-2.5">
        <div className="flex-1 flex items-center gap-2 bg-[#2b2b30] rounded-full px-3.5 py-2">
          <Search size={15} className="text-zinc-400 shrink-0" />
          <input
            type="text"
            aria-label="Search transition library"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search transitions..."
            className="bg-transparent text-xs text-white placeholder-zinc-400 w-full focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="Clear transition search"
              onClick={() => setSearchQuery('')}
              className="text-zinc-400 hover:text-white cursor-pointer"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <button
          type="button"
          aria-label="Confirm transition"
          onClick={onClose}
          className="w-9 h-9 rounded-full flex items-center justify-center text-white hover:bg-[#26262a] transition cursor-pointer shrink-0"
        >
          <Check size={20} strokeWidth={2.2} />
        </button>
      </div>

      {/* Bookmark + Category Strip */}
      <div className="flex items-center gap-3 border-b border-[#26262a] pb-0.5 mb-3 shrink-0">
        <button
          type="button"
          aria-label="Saved transitions"
          aria-pressed={showBookmarksOnly}
          onClick={() => setShowBookmarksOnly((v) => !v)}
          className={`pb-2 shrink-0 transition cursor-pointer ${
            showBookmarksOnly ? 'text-purple-400' : 'text-zinc-400 hover:text-white'
          }`}
        >
          <Bookmark size={16} fill={showBookmarksOnly ? 'currentColor' : 'none'} />
        </button>

        <div className="flex items-center gap-4 overflow-x-auto no-scrollbar">
          {CATEGORIES.map((cat) => {
            const selected = !showBookmarksOnly && activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setShowBookmarksOnly(false);
                  setActiveCategory(cat);
                }}
                className={`pb-2 text-xs font-semibold shrink-0 relative transition cursor-pointer whitespace-nowrap ${
                  selected ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {cat}
                {selected && (
                  <span className="absolute left-1/2 -translate-x-1/2 bottom-0 w-6 h-[2.5px] rounded-full bg-purple-500" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4-Column Thumbnail Grid */}
      <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar pr-0.5">
        <div className="grid grid-cols-4 gap-x-2.5 gap-y-3 pb-2">
          {filteredTransitions.map((tr) => {
            const isActive = activeType === tr.id;
            const isNone = tr.id === 'none';

            return (
              <button
                key={tr.id}
                type="button"
                onClick={() => onSetTransition(tr.id, tr.defaultDuration)}
                className="flex flex-col items-center group cursor-pointer focus:outline-none min-w-0"
              >
                <div
                  className={`relative w-full aspect-square rounded-xl overflow-hidden bg-[#222226] transition ${
                    isActive
                      ? isNone
                        ? 'ring-2 ring-white'
                        : 'ring-2 ring-purple-500'
                      : isNone
                      ? 'ring-1 ring-[#35353c] group-hover:ring-zinc-400'
                      : 'ring-1 ring-[#2e2e34] group-hover:ring-zinc-500'
                  }`}
                >
                  {isNone ? (
                    <div className="w-full h-full flex items-center justify-center bg-[#202024] text-zinc-200">
                      <Ban size={22} strokeWidth={1.8} />
                    </div>
                  ) : (
                    <>
                      <img
                        src={targetClip.thumbnailUrl}
                        alt=""
                        aria-hidden="true"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-tr from-black/75 via-black/25 to-transparent flex items-end justify-end p-1.5">
                        <span className="text-[9px] font-mono-tabular font-bold px-1.5 py-0.5 rounded bg-black/70 text-purple-300">
                          {tr.badge}
                        </span>
                      </div>
                      {!isActive && (
                        <span className="absolute top-1.5 left-1.5 w-4 h-4 rounded-full bg-black/55 text-white flex items-center justify-center">
                          <ArrowDown size={9} strokeWidth={2.4} />
                        </span>
                      )}
                    </>
                  )}
                </div>

                <span
                  className={`mt-1.5 w-full text-center text-[11px] leading-tight truncate ${
                    isActive ? 'text-white font-semibold' : 'text-zinc-300'
                  }`}
                >
                  {isNone ? 'None' : tr.name}
                </span>
              </button>
            );
          })}

          {filteredTransitions.length === 0 && (
            <div className="col-span-4 py-8 text-center text-xs text-zinc-400">
              No transitions matched "{searchQuery}"
            </div>
          )}
        </div>
      </div>

      {/* Compact Transition Controls Footer */}
      <div className="pt-2 mt-1 border-t border-[#26262a] flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 flex-1 min-w-[140px]">
          <span className="text-[11px] text-zinc-400 shrink-0">Duration</span>
          <input
            aria-label="Transition duration"
            type="range"
            min={0.2}
            max={2.0}
            step={0.1}
            value={activeDuration}
            onChange={(e) =>
              onSetTransition(activeType === 'none' ? 'dissolve' : activeType, Number(e.target.value))
            }
            className="flex-1 max-w-[120px] studio-slider bg-[#2b2b30]"
          />
          <span className="text-[11px] font-mono-tabular text-purple-300 shrink-0">
            {activeDuration.toFixed(1)}s
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {cutCandidates.length > 1 && (
            <select
              aria-label="Select cut junction clip"
              value={targetClip.id}
              onChange={(e) => onSelectTargetClip(e.target.value)}
              className="bg-[#232328] border border-[#32323a] rounded-lg px-2 py-1 text-[10.5px] text-zinc-200 max-w-[96px] truncate"
            >
              {cutCandidates.map((c, idx) => (
                <option key={c.id} value={c.id}>
                  Cut #{idx + 1}
                </option>
              ))}
            </select>
          )}
          {activeType !== 'none' && (
            <button
              type="button"
              aria-label="Bookmark current transition"
              onClick={() => toggleBookmark(activeType)}
              className={`p-1.5 rounded-lg border transition cursor-pointer ${
                bookmarkedIds.includes(activeType)
                  ? 'border-purple-500 text-purple-300 bg-purple-500/15'
                  : 'border-[#32323a] text-zinc-300 bg-[#232328]'
              }`}
            >
              <Bookmark size={12} fill={bookmarkedIds.includes(activeType) ? 'currentColor' : 'none'} />
            </button>
          )}
          <button
            type="button"
            onClick={() => onPreviewCut(targetClip)}
            className="text-[11px] bg-gradient-to-r from-[#7c3aed] via-[#2e1065] to-[#09090b] hover:brightness-110 text-white font-bold px-2.5 py-1 rounded-lg flex items-center gap-1 transition cursor-pointer"
          >
            <Play size={10} className="fill-current" />
            Preview
          </button>
          <button
            type="button"
            onClick={onApplyToAll}
            className="text-[11px] bg-[#242429] hover:bg-[#303038] px-2.5 py-1 rounded-lg text-zinc-200 font-semibold transition cursor-pointer"
          >
            Apply All
          </button>
        </div>
      </div>
    </div>
  );
};

