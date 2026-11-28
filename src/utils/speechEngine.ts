/**
 * Zoro Motion - Speech Studio Engine: TTS & Voice Cloning
 */

export interface MaleVoiceProfile {
  id: string;
  name: string;
  tagline: string;
  category: 'Cinematic' | 'Viral' | 'Documentary' | 'Anime' | 'Mystery' | 'Tech' | 'Hype';
  avatar: string;
  pitch: number;
  rate: number;
  bassBoost: boolean;
  frequencyRange: string;
  sampleText: string;
  badge: string;
}

export const PREMIUM_MALE_VOICES: MaleVoiceProfile[] = [
  {
    id: 'voice_marcus',
    name: 'Marcus "Shadow"',
    tagline: 'Deep Cinematic & Movie Trailer',
    category: 'Cinematic',
    avatar: '🎬',
    pitch: 0.65,
    rate: 0.9,
    bassBoost: true,
    frequencyRange: '75 Hz - 140 Hz (Deep Bass)',
    sampleText: 'In a world of ordinary creators, one tool defied all limits. This is Zoro Motion.',
    badge: 'ULTRA BASS',
  },
  {
    id: 'voice_alexander',
    name: 'Alexander "Apex"',
    tagline: 'Viral Shorts & TikTok Narrator',
    category: 'Viral',
    avatar: '⚡',
    pitch: 1.05,
    rate: 1.15,
    bassBoost: false,
    frequencyRange: '120 Hz - 220 Hz (Crisp Punch)',
    sampleText: 'Stop scrolling right now! If you edit videos, this 3-second trick will change everything.',
    badge: 'VIRAL #1',
  },
  {
    id: 'voice_david',
    name: 'David "Authority"',
    tagline: 'BBC Documentary & Storytelling',
    category: 'Documentary',
    avatar: '🎙️',
    pitch: 0.85,
    rate: 0.95,
    bassBoost: true,
    frequencyRange: '90 Hz - 160 Hz (Warm Baritone)',
    sampleText: 'Observed through high precision lenses, motion transforms from simple light into visual art.',
    badge: 'BBC STYLE',
  },
  {
    id: 'voice_kaelen',
    name: 'Kaelen "Anime Hero"',
    tagline: 'Zoro / Shonen Protagonist Grittiness',
    category: 'Anime',
    avatar: '⚔️',
    pitch: 0.9,
    rate: 1.1,
    bassBoost: true,
    frequencyRange: '100 Hz - 190 Hz (Gritty Edge)',
    sampleText: 'Scars on the back are a swordsman shame! Unleash the triple blade motion strike!',
    badge: 'ANIME GRIT',
  },
  {
    id: 'voice_ethan',
    name: 'Ethan "Whisper"',
    tagline: 'Mystery, Creepypasta & Dark Suspense',
    category: 'Mystery',
    avatar: '🌑',
    pitch: 0.75,
    rate: 0.85,
    bassBoost: false,
    frequencyRange: '80 Hz - 130 Hz (Dark Subdued)',
    sampleText: 'They thought the abandoned studio was empty... until the timeline started playing itself.',
    badge: 'SUSPENSE',
  },
  {
    id: 'voice_vikram',
    name: 'Vikram "Tech Visionary"',
    tagline: 'Silicon Valley & Modern Podcast Host',
    category: 'Tech',
    avatar: '💡',
    pitch: 1.0,
    rate: 1.05,
    bassBoost: false,
    frequencyRange: '110 Hz - 180 Hz (Articulate Tenor)',
    sampleText: 'Neural networks are fundamentally shifting how timeline rendering and spatial compositing function.',
    badge: 'TECH HOST',
  },
  {
    id: 'voice_leo',
    name: 'Leo "Urban Hype"',
    tagline: 'Phonk Beat & Street Rhythm Cadence',
    category: 'Hype',
    avatar: '🔥',
    pitch: 0.95,
    rate: 1.2,
    bassBoost: true,
    frequencyRange: '95 Hz - 175 Hz (Fast Flow)',
    sampleText: 'Yo, check the velocity ramp drop on this clip. Zoro Motion got that unmatched swagger.',
    badge: 'PHONK HUSTLE',
  },
];

export interface ClonedVoiceProfile {
  id: string;
  name: string;
  createdAt: number;
  pitch: number;
  rate: number;
  sampleAudioDuration: number;
  similarityScore: number;
  gender: 'male';
}

export function speakText(
  text: string,
  voiceProfile: MaleVoiceProfile | ClonedVoiceProfile,
  onStart?: () => void,
  onEnd?: () => void
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.pitch = voiceProfile.pitch;
  utterance.rate = voiceProfile.rate;

  const voices = window.speechSynthesis.getVoices();
  const maleVoice = voices.find(
    (v) =>
      v.lang.startsWith('en') &&
      (v.name.toLowerCase().includes('male') ||
        v.name.toLowerCase().includes('david') ||
        v.name.toLowerCase().includes('george') ||
        v.name.toLowerCase().includes('guy') ||
        v.name.toLowerCase().includes('daniel') ||
        v.name.toLowerCase().includes('james'))
  ) || voices.find((v) => v.lang.startsWith('en'));

  if (maleVoice) {
    utterance.voice = maleVoice;
  }

  if (onStart) utterance.onstart = onStart;
  if (onEnd) utterance.onend = onEnd;
  utterance.onerror = () => {
    if (onEnd) onEnd();
  };

  window.speechSynthesis.speak(utterance);
  return true;
}

export function stopSpeech() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
