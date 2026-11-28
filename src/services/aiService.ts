export interface GeneratedScriptScene {
  time: string;
  visual: string;
  audio: string;
  textOverlay: string;
}

export interface GeneratedVideoScript {
  title: string;
  hook: string;
  scenes: GeneratedScriptScene[];
  callToAction: string;
  recommendedAudio: string;
  hashtags: string[];
}

export async function generateAiVideoScript(
  topic: string,
  genre: string = 'Viral Hook',
  platform: string = 'TikTok / Shorts',
  duration: string = '15s'
): Promise<GeneratedVideoScript> {
  try {
    const res = await fetch('/api/generate-script', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: topic, genre, platform, duration }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data && data.text) {
        const jsonMatch = data.text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          return JSON.parse(jsonMatch[0]) as GeneratedVideoScript;
        }
      }
    }
  } catch {
    // Fallback
  }

  const cleanTopic = topic.trim() || 'Speed Motion Video Editing';

  return {
    title: `Ultimate ${cleanTopic} Secret`,
    hook: `Do NOT scroll if you want your videos to look like 4K cinema in 3 clicks!`,
    scenes: [
      {
        time: '0:00 - 0:03',
        visual: 'Fast zoom-in on subject with glitch flash and neon RGB split',
        audio: 'Heavy phonk beat drop with fast whoosh sound effect',
        textOverlay: 'THE EDITING SECRET',
      },
      {
        time: '0:03 - 0:07',
        visual: 'Split screen comparison: Raw footage vs Color Graded footage',
        audio: 'Voiceover: "Most creators spend 5 hours grading... do this instead."',
        textOverlay: 'BEFORE vs AFTER',
      },
      {
        time: '0:07 - 0:11',
        visual: 'Keyframe motion curve and velocity ramp at 2.4x speed',
        audio: 'Subtle typewriter clicks and rising tension riser',
        textOverlay: 'KEYFRAME CURVE TRICK',
      },
      {
        time: '0:11 - 0:15',
        visual: 'Clean final shot with vibrant color grade',
        audio: 'Voiceover: "Save this template to use the preset!"',
        textOverlay: 'EXPORT IN 4K UHD',
      },
    ],
    callToAction: 'Follow @ZoroMotion for daily editing presets!',
    recommendedAudio: 'Drift Phonk Velocity (140 BPM)',
    hashtags: ['#VideoEditing', '#ZoroMotion', '#ColorGrading', '#ViralShorts'],
  };
}
