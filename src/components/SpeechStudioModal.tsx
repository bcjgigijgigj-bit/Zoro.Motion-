import React from 'react';
import { X } from 'lucide-react';
import { AudioTrack } from '../utils/editorLogic';
import { SpeechStudioScreen } from './SpeechStudioScreen';

interface SpeechStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddSpeechToTimeline: (track: AudioTrack) => void;
}

export const SpeechStudioModal: React.FC<SpeechStudioModalProps> = ({
  isOpen,
  onClose,
  onAddSpeechToTimeline,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3">
      <div className="bg-[#f7f9fc] rounded-3xl w-full max-w-[400px] h-[85vh] max-h-[760px] overflow-hidden shadow-2xl border border-slate-700 flex flex-col relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Speech Studio modal"
          className="absolute top-4 right-4 z-30 w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex-1 overflow-hidden">
          <SpeechStudioScreen
            isPhoneFrame={true}
            onAddSpeechToTimeline={(track) => {
              onAddSpeechToTimeline(track);
              onClose();
            }}
          />
        </div>
      </div>
    </div>
  );
};
