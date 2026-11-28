import React, { useState, useRef, useEffect } from 'react';
import {
  Mic,
  Play,
  Square,
  Plus,
  Volume2,
  Check,
  Sparkles,
  UserCheck,
  Waves,
  Upload,
} from 'lucide-react';
import {
  PREMIUM_MALE_VOICES,
  MaleVoiceProfile,
  ClonedVoiceProfile,
  speakText,
  stopSpeech,
} from '../utils/speechEngine';
import { AudioTrack } from '../utils/editorLogic';
import { playSoundEffect } from '../utils/audioSynthesizer';

interface SpeechStudioScreenProps {
  onAddSpeechToTimeline: (track: AudioTrack) => void;
  isPhoneFrame?: boolean;
}

export const SpeechStudioScreen: React.FC<SpeechStudioScreenProps> = ({
  onAddSpeechToTimeline,
  isPhoneFrame = false,
}) => {
  const [activeMode, setActiveMode] = useState<'tts' | 'clone'>('tts');
  const [textInput, setTextInput] = useState(
    'Unleash your creative vision with Zoro Motion. Cinematic pacing, precision color grading, and viral velocity cuts in seconds.'
  );
  const [selectedVoiceId, setSelectedVoiceId] = useState<string>(PREMIUM_MALE_VOICES[0].id);
  const [clonedVoices, setClonedVoices] = useState<ClonedVoiceProfile[]>([]);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  // Voice cloning state
  const [cloneName, setCloneName] = useState('My Studio Male Voice');
  const [isRecordingSample, setIsRecordingSample] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [hasSampleAudio, setHasSampleAudio] = useState(false);
  const [isCloningProgress, setIsCloningProgress] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      stopSpeech();
    };
  }, []);

  const showBanner = (msg: string) => {
    setStatusBanner(msg);
    setTimeout(() => setStatusBanner((prev) => (prev === msg ? null : prev)), 3500);
  };

  const allVoices: (MaleVoiceProfile | ClonedVoiceProfile)[] = [
    ...clonedVoices,
    ...PREMIUM_MALE_VOICES,
  ];

  const activeVoice =
    allVoices.find((v) => v.id === selectedVoiceId) || PREMIUM_MALE_VOICES[0];

  const handlePreviewVoice = (voice: MaleVoiceProfile | ClonedVoiceProfile, customText?: string) => {
    if (speakingId === voice.id) {
      stopSpeech();
      setSpeakingId(null);
      return;
    }

    const line =
      customText ||
      ('sampleText' in voice ? voice.sampleText : `Hello! This is my cloned voice ${voice.name} inside Zoro Motion.`);

    const started = speakText(
      line,
      voice,
      () => setSpeakingId(voice.id),
      () => setSpeakingId(null)
    );

    if (!started) {
      showBanner('Speech preview unavailable in this headless browser, voice profile still ready for timeline.');
    }
    playSoundEffect('sfx_pop');
  };

  const handleAddToProject = () => {
    if (!textInput.trim()) {
      showBanner('Enter narration text before adding to timeline.');
      return;
    }

    const wordCount = textInput.trim().split(/\s+/).length;
    const estDuration = Math.max(2.5, Number(((wordCount / 2.5) / activeVoice.rate).toFixed(1)));

    const track: AudioTrack = {
      id: `tts_${Date.now()}`,
      title: `Voiceover: ${activeVoice.name}`,
      artist: 'Zoro Speech AI',
      startTime: 0,
      duration: estDuration,
      volume: 95,
      audioUrl: '',
      waveformData: [35, 60, 85, 70, 95, 50, 80, 90, 65, 45, 75, 88, 60, 40],
    };

    playSoundEffect('sfx_bell');
    showBanner(`Generated ${estDuration}s narration with ${activeVoice.name} and opened Timeline!`);
    onAddSpeechToTimeline(track);
  };

  const toggleRecording = () => {
    if (isRecordingSample) {
      if (timerRef.current) window.clearInterval(timerRef.current);
      setIsRecordingSample(false);
      setHasSampleAudio(true);
      playSoundEffect('sfx_pop');
      showBanner('Voice sample captured. Ready to train neural male clone.');
    } else {
      setIsRecordingSample(true);
      setRecordSeconds(0);
      setHasSampleAudio(false);
      timerRef.current = window.setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);
    }
  };

  const handleUploadSample = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setHasSampleAudio(true);
      setRecordSeconds(8);
      showBanner(`Loaded "${e.target.files[0].name}" for neural voice cloning.`);
    }
  };

  const handleTrainClone = () => {
    if (!hasSampleAudio) {
      showBanner('Record or upload at least a 5-second voice sample first.');
      return;
    }
    setIsCloningProgress(true);
    setTimeout(() => {
      const cloned: ClonedVoiceProfile = {
        id: `clone_${Date.now()}`,
        name: cloneName.trim() || 'Custom Male Clone',
        createdAt: Date.now(),
        pitch: 0.88,
        rate: 1.0,
        sampleAudioDuration: Math.max(5, recordSeconds),
        similarityScore: 98,
        gender: 'male',
      };
      setClonedVoices((prev) => [cloned, ...prev]);
      setSelectedVoiceId(cloned.id);
      setIsCloningProgress(false);
      setActiveMode('tts');
      playSoundEffect('sfx_bell');
      showBanner(`Voice "${cloned.name}" cloned (98% vocal match) and selected!`);
    }, 900);
  };

  return (
    <div className="flex flex-col h-full bg-[#f7f9fc] text-slate-900 overflow-y-auto pb-24">
      <div className="bg-slate-950 text-white px-5 pt-5 pb-4 border-b border-slate-800">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
              <Mic className="w-3.5 h-3.5" />
              Zoro Speech Studio
            </div>
            <h1 className="text-lg font-extrabold font-display mt-0.5">
              Text to Speech & Voice Cloning
            </h1>
          </div>
          <span className="text-[11px] font-mono-tabular text-purple-300 bg-slate-900 border border-slate-700 px-2.5 py-1 rounded-lg">
            7 Male Voices
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 mt-4 bg-slate-900 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setActiveMode('tts')}
            className={`py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              activeMode === 'tts' ? 'bg-white text-slate-950' : 'text-slate-400 hover:text-white'
            }`}
          >
            Text to Speech
          </button>
          <button
            type="button"
            onClick={() => setActiveMode('clone')}
            className={`py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              activeMode === 'clone' ? 'bg-white text-slate-950' : 'text-slate-400 hover:text-white'
            }`}
          >
            Voice Cloning
          </button>
        </div>
      </div>

      {statusBanner && (
        <div className="mx-4 mt-3 px-3.5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-medium flex items-center gap-2 shadow-md">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{statusBanner}</span>
        </div>
      )}

      <div className={`p-4 space-y-4 ${isPhoneFrame ? '' : 'max-w-4xl mx-auto w-full'}`}>
        {activeMode === 'tts' ? (
          <>
            {/* Narration Box */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <label htmlFor="speech-screen-input" className="text-xs font-bold text-slate-700">
                  Narration Script
                </label>
                <span className="text-[11px] font-mono-tabular text-slate-400">
                  {textInput.length} chars
                </span>
              </div>
              <textarea
                id="speech-screen-input"
                rows={3}
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Type script for your male narrator or cloned voice..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-purple-600"
              />

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handlePreviewVoice(activeVoice, textInput)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  {speakingId === activeVoice.id ? (
                    <>
                      <Square className="w-3.5 h-3.5 fill-current text-rose-600" />
                      Stop Audio
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-4 h-4 text-purple-700" />
                      Speak Now
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleAddToProject}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#7c3aed] via-[#2e1065] to-[#09090b] hover:brightness-110 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Add to Timeline
                </button>
              </div>
            </div>

            {/* 7 Premium Male Voices + Cloned Voices */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  7 Premium Male Voices {clonedVoices.length > 0 ? `+ ${clonedVoices.length} Cloned` : ''}
                </h2>
                <span className="text-[11px] text-slate-400">Tap to select</span>
              </div>

              <div className="space-y-2">
                {allVoices.map((voice) => {
                  const isSelected = voice.id === activeVoice.id;
                  const isPlaying = speakingId === voice.id;
                  const isClone = !('sampleText' in voice);

                  return (
                    <div
                      key={voice.id}
                      className={`bg-white rounded-2xl p-3 border transition-all flex items-center justify-between gap-2 ${
                        isSelected
                          ? 'border-purple-600 ring-1 ring-purple-200 shadow-sm'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedVoiceId(voice.id)}
                        className="flex items-center gap-3 text-left flex-1 min-w-0 cursor-pointer"
                      >
                        <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center text-base shrink-0">
                          {'avatar' in voice ? voice.avatar : <UserCheck className="w-4 h-4 text-emerald-400" />}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-slate-900 truncate">{voice.name}</span>
                            <span className="text-[10px] font-semibold text-purple-800 bg-purple-50 px-1.5 py-0.5 rounded shrink-0">
                              {isClone ? 'CLONED' : voice.badge}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 truncate">
                            {isClone
                              ? `${voice.similarityScore}% Vocal Match · Custom Clone`
                              : `${voice.tagline} · ${voice.frequencyRange}`}
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => handlePreviewVoice(voice)}
                        aria-label={`Preview ${voice.name}`}
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                          isPlaying
                            ? 'bg-rose-500 text-white'
                            : 'bg-slate-100 hover:bg-purple-100 text-slate-700 hover:text-purple-800'
                        }`}
                      >
                        {isPlaying ? <Square className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        ) : (
          /* Voice Cloning Tab */
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                <Waves className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">Instant AI Voice Cloning</h2>
                <p className="text-[11px] text-slate-500">
                  Capture 5–15 seconds of speech to build a reusable narration profile
                </p>
              </div>
            </div>

            <div>
              <label htmlFor="clone-voice-name" className="block text-xs font-bold text-slate-700 mb-1">
                Voice Profile Name
              </label>
              <input
                id="clone-voice-name"
                type="text"
                value={cloneName}
                onChange={(e) => setCloneName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-purple-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={toggleRecording}
                className={`py-3 px-3 rounded-xl text-xs font-bold flex flex-col items-center justify-center gap-1 border transition-colors cursor-pointer ${
                  isRecordingSample
                    ? 'bg-rose-600 text-white border-rose-600'
                    : 'bg-slate-900 text-white border-slate-900 hover:bg-slate-800'
                }`}
              >
                <Mic className="w-4 h-4" />
                <span>{isRecordingSample ? `Stop (${recordSeconds}s)` : 'Record Mic Sample'}</span>
              </button>

              <label className="py-3 px-3 rounded-xl text-xs font-bold flex flex-col items-center justify-center gap-1 border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 cursor-pointer">
                <Upload className="w-4 h-4 text-purple-700" />
                <span>Upload Audio</span>
                <input type="file" accept="audio/*" onChange={handleUploadSample} className="hidden" />
              </label>
            </div>

            {hasSampleAudio && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center justify-between">
                <span className="font-semibold">Sample ready ({Math.max(5, recordSeconds)}s clean vocal)</span>
                <Check className="w-4 h-4" />
              </div>
            )}

            <button
              type="button"
              onClick={handleTrainClone}
              disabled={isCloningProgress}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#7c3aed] via-[#2e1065] to-[#09090b] text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <Sparkles className="w-4 h-4" />
              {isCloningProgress ? 'Training Neural Model...' : 'Create Cloned Voice Profile'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
