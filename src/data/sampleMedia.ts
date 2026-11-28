import { VideoClip, AudioTrack, TextOverlay, DEFAULT_COLOR_ADJUSTMENTS, TransitionType } from '../utils/editorLogic';
import cyberpunkImg from '../assets/images/cyberpunk_neon_city_1795417808818.jpg';
import coastalImg from '../assets/images/coastal_drone_flight_1795417810199.jpg';
import skateImg from '../assets/images/urban_street_skate_1795417810502.jpg';
import mountainImg from '../assets/images/golden_hour_cinema_1795417810095.jpg';

export interface VideoTemplate {
  id: string;
  title: string;
  category: 'Trending' | 'Velocity' | 'Cinematic' | 'Anime' | 'Vlog';
  duration: number;
  previewUrl: string;
  aspectRatio: '9:16' | '16:9' | '1:1';
  usedCount: string;
  musicTitle: string;
  clips: Partial<VideoClip>[];
  textOverlays: Partial<TextOverlay>[];
}

export const LOCAL_CLIP_IMAGES = {
  cyberpunk: cyberpunkImg,
  coastal: coastalImg,
  skate: skateImg,
  mountain: mountainImg,
};

export const SAMPLE_VIDEOS: {
  id: string;
  name: string;
  url: string;
  thumbnail: string;
  duration: number;
  category: string;
}[] = [
  {
    id: 'cyberpunk_city',
    name: 'Cyberpunk Neon City',
    url: '',
    thumbnail: LOCAL_CLIP_IMAGES.cyberpunk,
    duration: 4.5,
    category: 'Urban',
  },
  {
    id: 'nature_drone',
    name: 'Coastal Drone Flight',
    url: '',
    thumbnail: LOCAL_CLIP_IMAGES.coastal,
    duration: 4.5,
    category: 'Nature',
  },
  {
    id: 'action_skater',
    name: 'Urban Street Skate',
    url: '',
    thumbnail: LOCAL_CLIP_IMAGES.skate,
    duration: 4.0,
    category: 'Action',
  },
  {
    id: 'golden_mountain',
    name: 'Golden Hour Peaks',
    url: '',
    thumbnail: LOCAL_CLIP_IMAGES.mountain,
    duration: 5.0,
    category: 'Cinematic',
  },
];

export const CAPCUT_FILTER_PRESETS = [
  { id: 'none', name: 'Original', category: 'Featured', previewFilter: 'none' },
  { id: '8k_hdr', name: '8K HDR', category: 'Featured', previewFilter: 'contrast(1.28) saturate(1.3) brightness(1.05)' },
  { id: 'bokeh', name: 'Bokeh', category: 'Featured', previewFilter: 'contrast(1.1) saturate(1.18) brightness(1.04)' },
  { id: 'bw_3', name: 'BW 3', category: 'B&W', previewFilter: 'grayscale(100%) contrast(1.25) brightness(1.06)' },
  { id: 'denyar_noir', name: 'Denyar Noir', category: 'B&W', previewFilter: 'grayscale(100%) contrast(1.42)' },
  { id: 'fade_matte', name: 'Fade', category: 'Retro', previewFilter: 'contrast(0.84) brightness(1.1) saturate(0.8)' },
  { id: 'focus_soft', name: 'Focus', category: 'Portrait', previewFilter: 'contrast(1.12) saturate(1.16)' },
  { id: 'teal_orange', name: 'Teal & Orange', category: 'New', previewFilter: 'contrast(1.15) hue-rotate(-12deg) saturate(1.25)' },
  { id: 'cyberpunk', name: 'Cyberpunk', category: 'Popular', previewFilter: 'contrast(1.3) hue-rotate(42deg) saturate(1.5)' },
  { id: 'film_gold', name: 'Film Gold', category: 'Retro', previewFilter: 'sepia(28%) contrast(1.1) brightness(1.04)' },
  { id: 'kodak_portra', name: 'Portra 400', category: 'Portrait', previewFilter: 'sepia(16%) saturate(1.18) contrast(1.06)' },
  { id: 'vivid_pop', name: 'Vivid Pop', category: 'Popular', previewFilter: 'saturate(1.45) contrast(1.15)' },
  { id: 'arctic_blue', name: 'Arctic Cool', category: 'New', previewFilter: 'hue-rotate(-26deg) saturate(1.15) brightness(1.05)' },
  { id: 'vintage', name: '1998 Tape', category: 'Retro', previewFilter: 'sepia(38%) contrast(0.9) brightness(1.08)' },
  { id: 'noir', name: 'Classic Noir', category: 'B&W', previewFilter: 'grayscale(100%) contrast(1.42)' },
  { id: 'sunset', name: 'Sunset', category: 'New', previewFilter: 'sepia(30%) saturate(1.6) hue-rotate(-20deg) brightness(1.05)' },
  { id: 'teal', name: 'Teal', category: 'Popular', previewFilter: 'hue-rotate(160deg) saturate(1.3) contrast(1.1)' },
  { id: 'cinema', name: 'Cinema', category: 'Featured', previewFilter: 'contrast(1.25) saturate(0.85) brightness(0.9) sepia(15%)' },
  { id: 'dream', name: 'Dream', category: 'Portrait', previewFilter: 'brightness(1.1) saturate(1.3) contrast(0.9) blur(0.4px)' },
  { id: 'pop', name: 'Pop', category: 'Popular', previewFilter: 'saturate(2.2) contrast(1.2)' },
  { id: 'moody', name: 'Moody', category: 'Retro', previewFilter: 'contrast(1.3) brightness(0.8) saturate(0.8) hue-rotate(-10deg)' },
  { id: 'retro', name: 'Retro', category: 'Retro', previewFilter: 'sepia(90%) hue-rotate(-30deg) saturate(1.4)' },
  { id: 'frost', name: 'Frost', category: 'New', previewFilter: 'hue-rotate(190deg) brightness(1.15) saturate(0.8)' },
  { id: 'peach', name: 'Peach', category: 'Portrait', previewFilter: 'sepia(25%) saturate(1.4) hue-rotate(-35deg) brightness(1.08)' },
  { id: 'matte', name: 'Matte', category: 'Retro', previewFilter: 'contrast(0.85) saturate(0.8) brightness(1.1)' },
  { id: 'neon', name: 'Neon', category: 'Popular', previewFilter: 'saturate(3) contrast(1.3) hue-rotate(20deg)' },
  { id: 'gold', name: 'Gold', category: 'Retro', previewFilter: 'sepia(60%) saturate(2) hue-rotate(-10deg)' },
  { id: 'night', name: 'Night', category: 'New', previewFilter: 'brightness(0.7) contrast(1.3) hue-rotate(200deg) saturate(1.2)' },
  { id: 'sharp', name: 'Sharp', category: 'Featured', previewFilter: 'contrast(1.4) saturate(1.1)' },
  { id: 'soft', name: 'Soft', category: 'Portrait', previewFilter: 'brightness(1.1) contrast(0.9) saturate(0.9)' },
  { id: 'drama', name: 'Drama', category: 'B&W', previewFilter: 'grayscale(50%) contrast(1.5) brightness(0.9)' },
];

export interface EffectPresetItem {
  id: string;
  name: string;
  category: string;
  desc: string;
  previewFilter: string;
  thumbUrl: string;
  isPro?: boolean;
}

export const CAPCUT_EFFECT_PRESETS: EffectPresetItem[] = [
  { id: 'none', name: 'None', category: 'Trending', desc: 'Clean raw clip', previewFilter: 'none', thumbUrl: LOCAL_CLIP_IMAGES.mountain, isPro: false },
  { id: 'glitch_flash', name: 'Glitch Flash', category: 'Trending', desc: 'Strobe RGB flash pulse', previewFilter: 'contrast(1.38) saturate(1.45) hue-rotate(-18deg)', thumbUrl: LOCAL_CLIP_IMAGES.cyberpunk, isPro: true },
  { id: 'feathered', name: 'Feathered', category: 'Trending', desc: 'Soft feathered vignette', previewFilter: 'contrast(1.08) brightness(1.06)', thumbUrl: LOCAL_CLIP_IMAGES.coastal, isPro: true },
  { id: 'orbit_360', name: 'Orbit360', category: 'Trending', desc: '3D orbital motion drift', previewFilter: 'contrast(1.16) saturate(1.2)', thumbUrl: LOCAL_CLIP_IMAGES.mountain, isPro: true },
  { id: 'dolly_zoom', name: 'Dolly Zoom', category: 'Trending', desc: 'Cinematic vertigo pulse', previewFilter: 'contrast(1.22) saturate(1.18)', thumbUrl: LOCAL_CLIP_IMAGES.skate, isPro: true },
  { id: 'infinite_loop', name: 'Infinite Edge', category: 'Trending', desc: 'Mirrored tunnel bloom', previewFilter: 'contrast(1.14) brightness(1.1) hue-rotate(12deg)', thumbUrl: LOCAL_CLIP_IMAGES.coastal, isPro: true },
  { id: 'shuffle_3d', name: '3D Shuffle', category: 'Trending', desc: 'Kinetic depth card shuffle', previewFilter: 'contrast(1.25) saturate(1.22)', thumbUrl: LOCAL_CLIP_IMAGES.cyberpunk, isPro: true },
  { id: 'glitch', name: 'RGB Glitch', category: 'Trending', desc: 'Chromatic digital pulse', previewFilter: 'contrast(1.32) hue-rotate(28deg) saturate(1.5)', thumbUrl: LOCAL_CLIP_IMAGES.skate, isPro: true },
  { id: 'vhs', name: 'VHS Scanline', category: 'Trending', desc: 'Analog CRT scanlines', previewFilter: 'sepia(24%) contrast(1.14) brightness(0.95)', thumbUrl: LOCAL_CLIP_IMAGES.cyberpunk, isPro: true },
  { id: 'ai_painting', name: 'AI Oil Paint', category: 'AI Painting', desc: 'Painterly high-contrast canvas', previewFilter: 'contrast(1.4) saturate(1.5)', thumbUrl: LOCAL_CLIP_IMAGES.mountain, isPro: true },
  { id: 'ai_sketch', name: 'AI Ink Sketch', category: 'AI Painting', desc: 'Monochrome graphic ink lines', previewFilter: 'grayscale(100%) contrast(1.85) brightness(1.12)', thumbUrl: LOCAL_CLIP_IMAGES.skate, isPro: true },
  { id: 'perm_curls', name: 'AI Portrait Glow', category: 'AI Image', desc: 'Studio beauty soft glow', previewFilter: 'brightness(1.14) saturate(1.2) contrast(1.06)', thumbUrl: LOCAL_CLIP_IMAGES.coastal, isPro: true },
  { id: 'cyberpunk', name: 'Neon Aura', category: 'AI Image', desc: 'Cyan-magenta glow', previewFilter: 'hue-rotate(42deg) saturate(1.6) contrast(1.26)', thumbUrl: LOCAL_CLIP_IMAGES.cyberpunk, isPro: true },
  { id: 'chromatic', name: 'Chromatic Edge', category: 'AI Image', desc: 'Prism lens fringe', previewFilter: 'contrast(1.25) hue-rotate(-24deg) saturate(1.4)', thumbUrl: LOCAL_CLIP_IMAGES.skate, isPro: true },
  { id: 'particle_sparks', name: 'Starlight Sparks', category: 'Particles', desc: 'Floating luminous dust', previewFilter: 'brightness(1.12) contrast(1.15) saturate(1.3)', thumbUrl: LOCAL_CLIP_IMAGES.mountain, isPro: true },
  { id: 'film_grain', name: '35mm Grain', category: 'Particles', desc: 'Organic cinema grain', previewFilter: 'sepia(18%) contrast(1.18) brightness(0.96)', thumbUrl: LOCAL_CLIP_IMAGES.coastal, isPro: true },
  { id: 'strobe', name: 'Flash Strobe', category: 'Particles', desc: 'Rhythmic beat flash', previewFilter: 'brightness(1.28) contrast(1.35)', thumbUrl: LOCAL_CLIP_IMAGES.cyberpunk, isPro: true },
  { id: 'dreamy_glow', name: 'Dreamy Glow', category: 'Glow', desc: 'Soft highlight bloom', previewFilter: 'brightness(1.18) saturate(1.22) blur(0.6px)', thumbUrl: LOCAL_CLIP_IMAGES.coastal, isPro: true },
  { id: 'divine_glow', name: 'Divine Glow', category: 'Glow', desc: 'Luminous halo aura', previewFilter: 'brightness(1.25) contrast(1.08) saturate(1.2)', thumbUrl: LOCAL_CLIP_IMAGES.mountain, isPro: true },
  { id: 'radiant_glow', name: 'Radiant Glow', category: 'Glow', desc: 'Warm studio skin bloom', previewFilter: 'brightness(1.2) sepia(14%) saturate(1.28)', thumbUrl: LOCAL_CLIP_IMAGES.skate, isPro: true },
  { id: 'angel_glow', name: 'Angel', category: 'Glow', desc: 'Heavenly bright flare', previewFilter: 'brightness(1.32) contrast(0.96) saturate(1.15)', thumbUrl: LOCAL_CLIP_IMAGES.coastal, isPro: true },
  { id: 'slow_glow', name: 'Slow Glow', category: 'Glow', desc: 'Smooth breathing light', previewFilter: 'brightness(1.15) contrast(1.12) saturate(1.18)', thumbUrl: LOCAL_CLIP_IMAGES.mountain, isPro: true },
  { id: 'edge_glow', name: 'Edge Glow', category: 'Glow', desc: 'Neon contour outline glow', previewFilter: 'contrast(1.3) hue-rotate(30deg) saturate(1.45)', thumbUrl: LOCAL_CLIP_IMAGES.cyberpunk, isPro: true },
  { id: 'glow_2', name: 'Glow 2', category: 'Glow', desc: 'Intense amber highlight glow', previewFilter: 'brightness(1.22) sepia(22%) contrast(1.14)', thumbUrl: LOCAL_CLIP_IMAGES.mountain, isPro: true },
  { id: 'blur_soft', name: 'Blur', category: 'Blur', desc: 'Gaussian soft focus', previewFilter: 'blur(2.5px)', thumbUrl: LOCAL_CLIP_IMAGES.skate, isPro: true },
  { id: 'dynamic_blur', name: 'Dynamic Blur', category: 'Blur', desc: 'Speed-reactive lens blur', previewFilter: 'blur(1.8px) contrast(1.12)', thumbUrl: LOCAL_CLIP_IMAGES.mountain, isPro: true },
  { id: 'galaxy_blur', name: 'Galaxy Blur', category: 'Blur', desc: 'Dreamy cosmic bokeh haze', previewFilter: 'blur(1.5px) saturate(1.35) hue-rotate(-14deg)', thumbUrl: LOCAL_CLIP_IMAGES.cyberpunk, isPro: true },
  { id: 'radial_blur_2', name: 'Radial Blur 2', category: 'Blur', desc: 'Circular vortex focus blur', previewFilter: 'blur(1.4px) contrast(1.16)', thumbUrl: LOCAL_CLIP_IMAGES.coastal, isPro: true },
  { id: 'spot_blur', name: 'Spot Blur', category: 'Blur', desc: 'Center crisp vignette blur', previewFilter: 'blur(1.2px) brightness(0.94)', thumbUrl: LOCAL_CLIP_IMAGES.skate, isPro: true },
  { id: 'chrome_blur', name: 'Chrome Blur', category: 'Blur', desc: 'RGB prism smear blur', previewFilter: 'blur(1.5px) hue-rotate(28deg) saturate(1.6)', thumbUrl: LOCAL_CLIP_IMAGES.cyberpunk, isPro: true },
  { id: 'motion_blur', name: 'Motion Blur', category: 'Blur', desc: 'Directional shutter smear', previewFilter: 'blur(2px) contrast(1.1)', thumbUrl: LOCAL_CLIP_IMAGES.coastal, isPro: true },
  { id: 'shake', name: 'Shake', category: 'Shake', desc: 'Impact beat vibration', previewFilter: 'contrast(1.16) saturate(1.18)', thumbUrl: LOCAL_CLIP_IMAGES.skate, isPro: true },
  { id: 'shake_2', name: 'Shake 2', category: 'Shake', desc: 'Fast horizontal punch shake', previewFilter: 'contrast(1.2) saturate(1.25)', thumbUrl: LOCAL_CLIP_IMAGES.cyberpunk, isPro: true },
  { id: 'shake_3', name: 'Shake 3', category: 'Shake', desc: 'Diagonal kinetic jitter', previewFilter: 'contrast(1.18) brightness(1.06)', thumbUrl: LOCAL_CLIP_IMAGES.mountain, isPro: true },
  { id: 'repeat_shake', name: 'Repeat Shake', category: 'Shake', desc: 'Rhythmic double-beat pulse', previewFilter: 'contrast(1.22) saturate(1.22)', thumbUrl: LOCAL_CLIP_IMAGES.coastal, isPro: true },
  { id: 'vertical_shake', name: 'Vertical Shake', category: 'Shake', desc: 'Y-axis bounce tremor', previewFilter: 'contrast(1.14) saturate(1.2)', thumbUrl: LOCAL_CLIP_IMAGES.skate, isPro: true },
  { id: 'camera_shake', name: 'Camera Shake', category: 'Shake', desc: 'Handheld organic drift', previewFilter: 'contrast(1.12) sepia(8%)', thumbUrl: LOCAL_CLIP_IMAGES.mountain, isPro: true },
  { id: 'dark_shake', name: 'Dark Shake', category: 'Shake', desc: 'Moody shadow beat impact', previewFilter: 'brightness(0.74) contrast(1.36)', thumbUrl: LOCAL_CLIP_IMAGES.cyberpunk, isPro: true },
  { id: 'flicker_shake', name: 'Flicker Shake', category: 'Shake', desc: 'Strobe flash + shake', previewFilter: 'brightness(1.24) contrast(1.28)', thumbUrl: LOCAL_CLIP_IMAGES.coastal, isPro: true },
  { id: 'inverted_shake', name: 'Inverted Shake', category: 'Shake', desc: 'Flash color invert pulse', previewFilter: 'invert(85%) contrast(1.2)', thumbUrl: LOCAL_CLIP_IMAGES.skate, isPro: true },
  { id: 'subtle_shake', name: 'Subtle Shake', category: 'Shake', desc: 'Gentle micro-stabilized tremor', previewFilter: 'contrast(1.06) saturate(1.08)', thumbUrl: LOCAL_CLIP_IMAGES.mountain, isPro: true },
  { id: 'doomsday_shake', name: 'Doomsday Shake', category: 'Shake', desc: 'Heavy bass drop quake', previewFilter: 'contrast(1.42) saturate(1.3) brightness(0.9)', thumbUrl: LOCAL_CLIP_IMAGES.cyberpunk, isPro: true },
  { id: 'shaky_glitch', name: 'Shaky Glitch', category: 'Shake', desc: 'Digital glitch + impact shake', previewFilter: 'hue-rotate(35deg) contrast(1.34) saturate(1.45)', thumbUrl: LOCAL_CLIP_IMAGES.skate, isPro: true },
  { id: 'diamond_zoom', name: 'Diamond Zoom', category: 'Trending', desc: 'Sparkling rhythmic lens zoom', previewFilter: 'contrast(1.24) brightness(1.12) saturate(1.28)', thumbUrl: LOCAL_CLIP_IMAGES.cyberpunk, isPro: false },
  { id: 'flash_vibration', name: 'Flash Vibe', category: 'Trending', desc: 'Beat-synced flash pulse', previewFilter: 'brightness(1.26) contrast(1.3)', thumbUrl: LOCAL_CLIP_IMAGES.skate, isPro: true },
  { id: 'ripple_distort', name: 'Ripple Wave', category: 'Trending', desc: 'Fluid underwater wave shimmer', previewFilter: 'saturate(1.25) contrast(1.12) hue-rotate(-10deg)', thumbUrl: LOCAL_CLIP_IMAGES.coastal, isPro: false },
  { id: 'retro_dv', name: 'Mini DV', category: 'Trending', desc: '2000s handheld camcorder', previewFilter: 'sepia(22%) contrast(1.15) saturate(1.1)', thumbUrl: LOCAL_CLIP_IMAGES.mountain, isPro: false },
  { id: 'tape_1998', name: '1998 Cam', category: 'Retro', desc: 'Nostalgic warm tape grain', previewFilter: 'sepia(45%) contrast(0.95) brightness(1.06)', thumbUrl: LOCAL_CLIP_IMAGES.mountain, isPro: false },
  { id: 'film_noir_fx', name: 'Noir Cinema', category: 'Retro', desc: 'High-contrast silver monochrome', previewFilter: 'grayscale(100%) contrast(1.55) brightness(0.92)', thumbUrl: LOCAL_CLIP_IMAGES.skate, isPro: false },
  { id: 'crt_tv', name: 'CRT Monitor', category: 'Retro', desc: 'Phosphor scanline tube glow', previewFilter: 'contrast(1.22) saturate(1.2) hue-rotate(8deg)', thumbUrl: LOCAL_CLIP_IMAGES.cyberpunk, isPro: true },
  { id: 'vhs_glitch', name: 'VHS Tracking', category: 'Retro', desc: 'Analog tape tracking noise', previewFilter: 'sepia(28%) contrast(1.26) hue-rotate(-18deg)', thumbUrl: LOCAL_CLIP_IMAGES.coastal, isPro: true },
  { id: 'super_8', name: 'Super 8mm', category: 'Retro', desc: 'Warm flickering film reel', previewFilter: 'sepia(34%) contrast(1.18) brightness(0.98)', thumbUrl: LOCAL_CLIP_IMAGES.mountain, isPro: true },
  { id: 'halo_flare', name: 'Sun Flare', category: 'Light', desc: 'Golden diagonal lens flare', previewFilter: 'brightness(1.18) sepia(18%) saturate(1.28)', thumbUrl: LOCAL_CLIP_IMAGES.mountain, isPro: false },
  { id: 'rainbow_prism', name: 'Prism Beam', category: 'Light', desc: 'Iridescent spectrum light leak', previewFilter: 'saturate(1.38) contrast(1.14) hue-rotate(15deg)', thumbUrl: LOCAL_CLIP_IMAGES.coastal, isPro: true },
  { id: 'neon_strobe', name: 'Club Strobe', category: 'Light', desc: 'Cyan-magenta rave pulse', previewFilter: 'contrast(1.32) saturate(1.55) hue-rotate(36deg)', thumbUrl: LOCAL_CLIP_IMAGES.cyberpunk, isPro: true },
  { id: 'spotlight_fx', name: 'Stage Spot', category: 'Light', desc: 'Dramatic center spotlight', previewFilter: 'contrast(1.28) brightness(0.92)', thumbUrl: LOCAL_CLIP_IMAGES.skate, isPro: false },
  { id: 'angel_flare', name: 'Warm Halo', category: 'Light', desc: 'Soft amber edge bloom', previewFilter: 'brightness(1.22) sepia(16%) contrast(1.04)', thumbUrl: LOCAL_CLIP_IMAGES.coastal, isPro: true },
  { id: 'fisheye_wide', name: 'Fisheye', category: 'Lens', desc: 'Wide spherical action lens', previewFilter: 'contrast(1.18) saturate(1.2)', thumbUrl: LOCAL_CLIP_IMAGES.skate, isPro: false },
  { id: 'mirror_split', name: 'Mirror Split', category: 'Lens', desc: 'Symmetrical prism edge', previewFilter: 'contrast(1.2) saturate(1.25)', thumbUrl: LOCAL_CLIP_IMAGES.cyberpunk, isPro: true },
  { id: 'kaleidoscope', name: 'Kaleidoscope', category: 'Lens', desc: 'Hypnotic color prism shift', previewFilter: 'saturate(1.65) contrast(1.22) hue-rotate(55deg)', thumbUrl: LOCAL_CLIP_IMAGES.coastal, isPro: true },
  { id: 'vignette_cinema', name: 'Cinema Scope', category: 'Lens', desc: 'Deep theatrical edge vignette', previewFilter: 'contrast(1.24) saturate(1.12) brightness(0.95)', thumbUrl: LOCAL_CLIP_IMAGES.mountain, isPro: false },
  { id: 'ai_anime', name: 'AI Anime', category: 'AI Painting', desc: 'Vibrant cel-shaded linework', previewFilter: 'saturate(1.7) contrast(1.32) brightness(1.06)', thumbUrl: LOCAL_CLIP_IMAGES.cyberpunk, isPro: true },
  { id: 'ai_neon_art', name: 'Cyber Pop', category: 'AI Painting', desc: 'Neon comic edge outline', previewFilter: 'contrast(1.45) saturate(1.8) hue-rotate(28deg)', thumbUrl: LOCAL_CLIP_IMAGES.skate, isPro: true },
  { id: 'ai_watercolor', name: 'Watercolor', category: 'AI Painting', desc: 'Soft pastel brush diffusion', previewFilter: 'brightness(1.12) contrast(0.92) saturate(1.38) blur(0.4px)', thumbUrl: LOCAL_CLIP_IMAGES.coastal, isPro: false },
  { id: 'ai_pixel', name: 'Pixel Arcade', category: 'AI Image', desc: 'Crisp retro 8-bit contrast', previewFilter: 'contrast(1.5) saturate(1.45)', thumbUrl: LOCAL_CLIP_IMAGES.skate, isPro: false },
  { id: 'ai_hologram', name: 'Hologram', category: 'AI Image', desc: 'Cyan sci-fi scan projection', previewFilter: 'hue-rotate(155deg) saturate(1.5) contrast(1.25)', thumbUrl: LOCAL_CLIP_IMAGES.cyberpunk, isPro: true },
  { id: 'ai_thermal', name: 'Thermal IR', category: 'AI Image', desc: 'Heat-map infrared spectrum', previewFilter: 'hue-rotate(-85deg) saturate(2.1) contrast(1.4)', thumbUrl: LOCAL_CLIP_IMAGES.mountain, isPro: true },
  { id: 'snow_fall', name: 'Snowfall', category: 'Particles', desc: 'Drifting winter snow flakes', previewFilter: 'brightness(1.08) hue-rotate(-10deg) saturate(0.9)', thumbUrl: LOCAL_CLIP_IMAGES.mountain, isPro: false },
  { id: 'fire_embers', name: 'Fire Embers', category: 'Particles', desc: 'Glowing rising orange sparks', previewFilter: 'sepia(25%) saturate(1.5) contrast(1.2)', thumbUrl: LOCAL_CLIP_IMAGES.cyberpunk, isPro: true },
  { id: 'confetti_pop', name: 'Confetti', category: 'Particles', desc: 'Festive floating sparkles', previewFilter: 'saturate(1.35) brightness(1.08)', thumbUrl: LOCAL_CLIP_IMAGES.coastal, isPro: false },
  { id: 'pulse', name: 'Pulse', category: 'Trending', desc: 'Rhythmic scale pulse beat', previewFilter: 'contrast(1.18) saturate(1.25)', thumbUrl: LOCAL_CLIP_IMAGES.cyberpunk, isPro: false },
  { id: 'spin_fx', name: 'Spin', category: 'Trending', desc: 'Continuous 360 degree rotation', previewFilter: 'contrast(1.15) saturate(1.2)', thumbUrl: LOCAL_CLIP_IMAGES.skate, isPro: false },
  { id: 'rainbow_fx', name: 'Rainbow', category: 'Light', desc: 'Smooth full-spectrum hue cycle', previewFilter: 'saturate(1.7) hue-rotate(60deg)', thumbUrl: LOCAL_CLIP_IMAGES.coastal, isPro: false },
  { id: 'wobble_fx', name: 'Wobble', category: 'Shake', desc: 'Playful tilt wobble sway', previewFilter: 'contrast(1.12) brightness(1.04)', thumbUrl: LOCAL_CLIP_IMAGES.mountain, isPro: false },
];

export const CLIP_ANIMATION_PRESETS = [
  { id: 'none', name: 'None', category: 'in' as const, group: 'Basic', defaultDuration: 0.5 },
  { id: 'fade_in', name: 'Fade In', category: 'in' as const, group: 'Basic', defaultDuration: 0.6 },
  { id: 'zoom_in', name: 'Zoom In', category: 'in' as const, group: 'Trending', defaultDuration: 0.6 },
  { id: 'slide_left', name: 'Slide Left', category: 'in' as const, group: 'Camera Motion', defaultDuration: 0.5 },
  { id: 'fade_out', name: 'Fade Out', category: 'out' as const, group: 'Basic', defaultDuration: 0.6 },
  { id: 'zoom_out', name: 'Zoom Out', category: 'out' as const, group: 'Basic', defaultDuration: 0.6 },
  { id: 'shake_out', name: 'Shake Out', category: 'out' as const, group: 'Camera Motion', defaultDuration: 0.5 },
  { id: 'flash_pulse', name: 'Flash Pulse', category: 'combo' as const, group: 'Trending', defaultDuration: 1.5 },
  { id: 'endless', name: 'Endless', category: 'combo' as const, group: 'Trending', defaultDuration: 2.0 },
  { id: 'shatter_360', name: '360 Shatter', category: 'combo' as const, group: '3D', defaultDuration: 1.6 },
  { id: 'bend_zoom', name: 'Bend Zoom', category: 'combo' as const, group: 'Camera Motion', defaultDuration: 1.4 },
  { id: 'spin_3d', name: 'Spin 3D', category: 'combo' as const, group: '3D', defaultDuration: 1.5 },
];

export const MASK_SHAPE_PRESETS = [
  { id: 'none' as const, name: 'None' },
  { id: 'split' as const, name: 'Split' },
  { id: 'filmstrip' as const, name: 'Filmstrip' },
  { id: 'circle' as const, name: 'Circle' },
  { id: 'rectangle' as const, name: 'Rectangle' },
  { id: 'rounded' as const, name: 'Rounded' },
  { id: 'cinema' as const, name: 'Cinema' },
  { id: 'heart' as const, name: 'Heart' },
  { id: 'star' as const, name: 'Star' },
];

export const TEXT_TEMPLATE_PRESETS = [
  { id: 'tmpl_classic', label: 'Classic', text: 'CLASSIC TITLE', fontFamily: 'Poppins', color: '#ffffff', bgColor: 'transparent', strokeColor: undefined, fontSize: 22, glowEnabled: false },
  { id: 'tmpl_bold_yellow', label: 'Bold Yellow', text: 'BOLD DROP', fontFamily: 'Anton', color: '#ffd60a', bgColor: 'transparent', strokeColor: '#000000', fontSize: 26, glowEnabled: false },
  { id: 'tmpl_neon', label: 'Neon', text: 'NEON CYBER', fontFamily: 'Orbitron', color: '#00ffe1', bgColor: 'transparent', strokeColor: undefined, fontSize: 22, glowEnabled: true },
  { id: 'tmpl_comic', label: 'Comic', text: 'POW!!', fontFamily: 'Bangers', color: '#ffffff', bgColor: 'transparent', strokeColor: '#ee1111', fontSize: 28, glowEnabled: false },
  { id: 'tmpl_elegant', label: 'Elegant', text: 'Golden Hour', fontFamily: 'Great Vibes', color: '#ffffff', bgColor: 'transparent', strokeColor: undefined, fontSize: 26, glowEnabled: false },
  { id: 'tmpl_box', label: 'Box', text: 'HIGHLIGHT', fontFamily: 'Montserrat', color: '#000000', bgColor: '#ffd60a', strokeColor: undefined, fontSize: 22, glowEnabled: false },
  { id: 'tmpl_retro', label: 'Retro', text: 'RETRO WAVE', fontFamily: 'Monoton', color: '#ff2d92', bgColor: 'transparent', strokeColor: undefined, fontSize: 22, glowEnabled: true },
  { id: 'tmpl_hindi', label: 'Hindi', text: 'नमस्ते दोस्त', fontFamily: 'Yatra One', color: '#ffffff', bgColor: 'transparent', strokeColor: '#000000', fontSize: 26, glowEnabled: false },
  { id: 'tmpl_win', label: 'WIN', text: 'WIN', fontFamily: 'Bebas Neue', color: '#ffffff', bgColor: '#ef4444', strokeColor: '#000000', fontSize: 28, glowEnabled: false },
  { id: 'tmpl_cinematic', label: 'CINEMATIC', text: 'CINEMATIC', fontFamily: 'Outfit', color: '#f8fafc', bgColor: 'rgba(0,0,0,0.55)', strokeColor: '#00e5ff', fontSize: 22, glowEnabled: false },
];

export interface TransitionPresetItem {
  id: TransitionType;
  name: string;
  category: 'Basic' | 'Pull' | 'Camera' | 'Light' | 'Glitch';
  desc: string;
  defaultDuration: number;
  badge: string;
}

export const CAPCUT_TRANSITIONS: TransitionPresetItem[] = [
  { id: 'none', name: 'None (Cut)', category: 'Basic', desc: 'Instant straight frame cut', defaultDuration: 0.4, badge: 'CUT' },
  { id: 'dissolve', name: 'Mix Dissolve', category: 'Basic', desc: 'Smooth crossfade blend', defaultDuration: 0.7, badge: 'MIX' },
  { id: 'black_fade', name: 'Fade to Black', category: 'Basic', desc: 'Dip cleanly through black', defaultDuration: 0.8, badge: 'BLK' },
  { id: 'white_flash', name: 'White Flash', category: 'Basic', desc: 'Crisp bright beat flash', defaultDuration: 0.5, badge: 'WHT' },
  { id: 'cross_blur', name: 'Blur Dissolve', category: 'Basic', desc: 'Soft focus optical crossfade', defaultDuration: 0.6, badge: 'BLR' },
  { id: 'pull_reveal', name: 'Pull & Reveal', category: 'Pull', desc: 'Elastic zoom pull reveal', defaultDuration: 0.5, badge: 'PRV' },
  { id: 'pull_snap', name: 'Pull Snap', category: 'Pull', desc: 'Tight beat snap pullback', defaultDuration: 0.4, badge: 'PSN' },
  { id: 'clap_pull', name: 'Clap & Pull', category: 'Pull', desc: 'Vertical squash clap pull', defaultDuration: 0.4, badge: 'CLP' },
  { id: 'pull_down', name: 'Pull Down', category: 'Pull', desc: 'Smooth downward whip pull', defaultDuration: 0.5, badge: 'PDN' },
  { id: 'pull_in_flash', name: 'Pull-In Flash', category: 'Pull', desc: 'Zoom pull + bright flash', defaultDuration: 0.5, badge: 'PIF' },
  { id: 'pull_up', name: 'Pull Up', category: 'Pull', desc: 'Smooth upward whip pull', defaultDuration: 0.5, badge: 'PUP' },
  { id: 'pull_in_2', name: 'Pull In II', category: 'Pull', desc: 'Deep exponential push pull', defaultDuration: 0.6, badge: 'PI2' },
  { id: 'pull_in', name: 'Pull In', category: 'Pull', desc: 'Classic camera pull-in', defaultDuration: 0.5, badge: 'PIN' },
  { id: 'pull_out', name: 'Pull Out', category: 'Pull', desc: 'Classic camera pull-out', defaultDuration: 0.5, badge: 'POT' },
  { id: 'zoom_in', name: 'Zoom In', category: 'Camera', desc: 'Dynamic push-in lens punch', defaultDuration: 0.5, badge: 'ZIN' },
  { id: 'zoom_out', name: 'Pull Out Wide', category: 'Camera', desc: 'Wide pullback reveal', defaultDuration: 0.5, badge: 'ZOUT' },
  { id: 'whip_left', name: 'Whip Left', category: 'Camera', desc: 'High-speed horizontal pan', defaultDuration: 0.4, badge: 'WHP<' },
  { id: 'whip_right', name: 'Whip Right', category: 'Camera', desc: 'Reverse kinetic whip pan', defaultDuration: 0.4, badge: 'WHP>' },
  { id: 'slide_up', name: 'Slide Up', category: 'Camera', desc: 'Vertical elevator swipe', defaultDuration: 0.5, badge: 'UP' },
  { id: 'spin', name: '360 Spin', category: 'Camera', desc: 'Rotational vortex whip', defaultDuration: 0.6, badge: '360' },
  { id: 'flash_flare', name: 'Light Leak', category: 'Light', desc: 'Anamorphic prism bloom', defaultDuration: 0.6, badge: 'LGT' },
  { id: 'dream_burn', name: 'Golden Burn', category: 'Light', desc: 'Warm film burn overexposure', defaultDuration: 0.7, badge: 'BRN' },
  { id: 'exposure_flash', name: 'Camera Flash', category: 'Light', desc: 'Shutter strobe burst', defaultDuration: 0.4, badge: 'SHU' },
  { id: 'glitch_cut', name: 'Glitch Tear', category: 'Glitch', desc: 'Horizontal sync tear pulse', defaultDuration: 0.4, badge: 'GLT' },
  { id: 'rgb_split', name: 'RGB Split', category: 'Glitch', desc: 'Chromatic skew jitter', defaultDuration: 0.5, badge: 'RGB' },
  { id: 'crt_off', name: 'CRT Power Off', category: 'Glitch', desc: 'Analog tube collapse line', defaultDuration: 0.6, badge: 'CRT' },
  { id: 'pixel_blur', name: 'Motion Stutter', category: 'Glitch', desc: 'Beat frame stutter pulse', defaultDuration: 0.5, badge: 'STT' },
];

export const CAPCUT_SPEED_CURVES = [
  { id: 'none', name: 'Normal', speed: 1.0, desc: 'Constant rate' },
  { id: 'montage', name: 'Montage', speed: 1.4, desc: 'Fast-slow-fast' },
  { id: 'hero', name: 'Hero Time', speed: 0.65, desc: 'Dramatic slow-mo' },
  { id: 'bullet', name: 'Bullet', speed: 1.8, desc: 'Action peak' },
  { id: 'jump_cut', name: 'Jump Cut', speed: 2.2, desc: 'Punchy rhythm' },
] as const;

export const SAMPLE_AUDIO_TRACKS: AudioTrack[] = [
  {
    id: 'audio_phonk',
    title: 'Drift Phonk Velocity',
    artist: 'Zoro Beats',
    duration: 13.5,
    startTime: 0,
    volume: 85,
    audioUrl: '',
    waveformData: [30, 45, 80, 95, 60, 40, 75, 90, 100, 85, 50, 40, 65, 80, 90, 70, 45, 30],
    isBrandSafe: true,
  },
  {
    id: 'audio_lofi',
    title: 'Tokyo Midnight Rain',
    artist: 'Chill Samurai',
    duration: 12.0,
    startTime: 0,
    volume: 75,
    audioUrl: '',
    waveformData: [20, 30, 40, 35, 50, 45, 40, 60, 55, 45, 35, 40, 50, 45, 35, 25, 20],
    isBrandSafe: true,
  },
  {
    id: 'audio_cinematic',
    title: 'Titan Epic Riser',
    artist: 'Orchestral FX',
    duration: 12.0,
    startTime: 0,
    volume: 90,
    audioUrl: '',
    waveformData: [15, 20, 25, 35, 45, 55, 70, 80, 90, 95, 100, 100, 80, 50, 20, 10],
    isBrandSafe: true,
  },
  {
    id: 'audio_brand_spark',
    title: 'Creator Brand Spark',
    artist: 'Zoro Brand Audio',
    duration: 15.0,
    startTime: 0,
    volume: 80,
    audioUrl: '',
    waveformData: [25, 50, 75, 65, 85, 90, 70, 60, 80, 95, 75, 55, 45, 65, 50],
    isBrandSafe: true,
  },
];

export const SOUND_EFFECTS = [
  { id: 'sfx_whoosh', name: 'Fast Whoosh', type: 'transition' },
  { id: 'sfx_glitch', name: 'Cyber Glitch', type: 'impact' },
  { id: 'sfx_bass_drop', name: 'Bass Drop', type: 'impact' },
  { id: 'sfx_bell', name: 'Studio Chime', type: 'ui' },
];

export const SAMPLE_TEMPLATES: VideoTemplate[] = [
  {
    id: 'tmpl_velocity',
    title: 'TikTok Velocity Beat Cut',
    category: 'Velocity',
    duration: 8.0,
    previewUrl: LOCAL_CLIP_IMAGES.cyberpunk,
    aspectRatio: '9:16',
    usedCount: '1.4M uses',
    musicTitle: 'Drift Phonk Velocity',
    clips: [
      {
        id: 'c1',
        name: 'Night Street',
        startTime: 0,
        duration: 3.5,
        speed: 1.0,
        filterEffect: 'glitch',
        transitionOut: { type: 'zoom_in', duration: 0.6 },
        colorAdjustments: { ...DEFAULT_COLOR_ADJUSTMENTS, exposure: 10, contrast: 120, saturation: 130, lut: 'cyberpunk' },
      },
      {
        id: 'c2',
        name: 'Skate Ramp Drop',
        startTime: 3.5,
        duration: 4.5,
        speed: 1.8,
        colorAdjustments: { ...DEFAULT_COLOR_ADJUSTMENTS, contrast: 115, saturation: 115, temperature: 15, lut: 'teal_orange' },
      },
    ],
    textOverlays: [
      {
        id: 't1',
        text: 'WAIT FOR THE DROP',
        startTime: 0.4,
        duration: 2.8,
        x: 0,
        y: -110,
        fontSize: 30,
        color: '#fde047',
        fontFamily: 'Bebas Neue',
        animation: 'bounce',
      },
    ],
  },
  {
    id: 'tmpl_cinematic',
    title: '4K Cinematic Coastal Vlog',
    category: 'Cinematic',
    duration: 9.0,
    previewUrl: LOCAL_CLIP_IMAGES.coastal,
    aspectRatio: '16:9',
    usedCount: '890K uses',
    musicTitle: 'Titan Epic Riser',
    clips: [
      {
        id: 'c1',
        name: 'Coastline Drone',
        startTime: 0,
        duration: 4.5,
        speed: 0.8,
        transitionOut: { type: 'dissolve', duration: 0.8 },
        colorAdjustments: { ...DEFAULT_COLOR_ADJUSTMENTS, exposure: 5, contrast: 112, saturation: 115, temperature: -8, lut: 'teal_orange' },
      },
      {
        id: 'c2',
        name: 'Golden Hour Peaks',
        startTime: 4.5,
        duration: 4.5,
        speed: 1.0,
        colorAdjustments: { ...DEFAULT_COLOR_ADJUSTMENTS, exposure: 8, contrast: 118, saturation: 122, temperature: 22, lut: 'film_gold' },
      },
    ],
    textOverlays: [
      {
        id: 't1',
        text: 'BEYOND THE HORIZON',
        startTime: 1.0,
        duration: 6.0,
        x: 0,
        y: 0,
        fontSize: 40,
        color: '#ffffff',
        fontFamily: 'Outfit',
        animation: 'fade',
      },
    ],
  },
  {
    id: 'tmpl_hook',
    title: '3-Second Viral Hook',
    category: 'Trending',
    duration: 6.5,
    previewUrl: LOCAL_CLIP_IMAGES.skate,
    aspectRatio: '9:16',
    usedCount: '2.1M uses',
    musicTitle: 'Drift Phonk Velocity',
    clips: [
      {
        id: 'c1',
        name: 'Skate Action',
        startTime: 0,
        duration: 6.5,
        speed: 1.2,
        colorAdjustments: { ...DEFAULT_COLOR_ADJUSTMENTS, exposure: 12, contrast: 112, saturation: 128, temperature: 18 },
      },
    ],
    textOverlays: [
      {
        id: 't1',
        text: 'STOP SCROLLING',
        startTime: 0.2,
        duration: 2.8,
        x: 0,
        y: -100,
        fontSize: 34,
        color: '#f43f5e',
        fontFamily: 'Bebas Neue',
        animation: 'bounce',
      },
    ],
  },
  {
    id: 'tmpl_mountain',
    title: 'Golden Sunset Storytelling',
    category: 'Vlog',
    duration: 7.0,
    previewUrl: LOCAL_CLIP_IMAGES.mountain,
    aspectRatio: '16:9',
    usedCount: '640K uses',
    musicTitle: 'Tokyo Midnight Rain',
    clips: [
      {
        id: 'c1',
        name: 'Golden Ridge',
        startTime: 0,
        duration: 7.0,
        speed: 1.0,
        filterEffect: 'dreamy_glow',
        colorAdjustments: { ...DEFAULT_COLOR_ADJUSTMENTS, exposure: 6, contrast: 110, saturation: 125, temperature: 30, lut: 'film_gold' },
      },
    ],
    textOverlays: [
      {
        id: 't1',
        text: 'GOLDEN HOUR',
        startTime: 0.5,
        duration: 3.5,
        x: 0,
        y: 0,
        fontSize: 42,
        color: '#ffffff',
        fontFamily: 'Outfit',
        animation: 'zoom',
      },
    ],
  },
];

export const STICKER_LIBRARY = [
  '😀', '😂', '🥰', '😎', '🤩', '😭', '😡', '🔥', '💯', '✨', '⭐', '❤️',
  '💙', '💥', '🎉', '🎬', '🎵', '👍', '👏', '🙏', '💪', '👀', '🚀', '🌈',
  '🌙', '☀️', '⚡', '💎', '👑', '🏆', '🎯', '💸', '✅', '❌', '🔔', '💬',
  '😈', '👻', '🐱', '🐶', '🦁', '🍕',
].map((symbol, idx) => ({ id: `stk_em_${idx}`, symbol, label: symbol }));

export const CANVAS_BACKGROUND_COLORS = [
  { id: '#000000', name: 'Black' },
  { id: '#ffffff', name: 'White' },
  { id: '#555555', name: 'Gray' },
  { id: '#c0392b', name: 'Red' },
  { id: '#1f4fff', name: 'Blue' },
  { id: '#1e8e3e', name: 'Green' },
  { id: '#7a3de8', name: 'Purple' },
];

const HTML_GOOGLE_FONTS = [
  'Poppins', 'Montserrat', 'Roboto', 'Open Sans', 'Lato', 'Oswald', 'Raleway', 'Playfair Display',
  'Merriweather', 'Lobster', 'Pacifico', 'Bebas Neue', 'Anton', 'Dancing Script', 'Caveat',
  'Permanent Marker', 'Righteous', 'Bangers', 'Fredoka', 'Comfortaa', 'Abril Fatface',
  'Alfa Slab One', 'Archivo Black', 'Black Ops One', 'Cinzel', 'Orbitron', 'Press Start 2P',
  'Satisfy', 'Great Vibes', 'Sacramento', 'Shadows Into Light', 'Indie Flower', 'Amatic SC',
  'Special Elite', 'Luckiest Guy', 'Chewy', 'Russo One', 'Monoton', 'Creepster', 'Rubik',
  'Nunito', 'Quicksand', 'Teko', 'Kaushan Script', 'Yellowtail', 'Courgette', 'Bungee',
  'Staatliches', 'Fugaz One', 'Lilita One', 'Cookie', 'Hind', 'Mukta', 'Baloo 2', 'Kalam',
  'Yatra One', 'Rozha One', 'Khand', 'Amita',
];

export const FONTS_LIST = [
  { id: 'Outfit', name: 'Outfit' },
  { id: 'DM Sans', name: 'DM Sans' },
  { id: 'JetBrains Mono', name: 'Mono' },
  ...HTML_GOOGLE_FONTS.filter((f) => f !== 'Bebas Neue').map((f) => ({ id: f, name: f })),
  { id: 'Bebas Neue', name: 'Bebas Neue' },
];

export const TEXT_COLOR_SWATCHES = [
  '#ffffff',
  '#000000',
  '#ffd60a',
  '#ff453a',
  '#30d158',
  '#0a84ff',
  '#ff9f0a',
  '#bf5af2',
  '#ff2d92',
  '#64d2ff',
  '#a2845e',
  '#8e8e93',
];

export const TEXT_EFFECT_PRESETS = [
  { id: 'none', name: 'None' },
  { id: 'neon_cyan', name: 'Neon Cyan' },
  { id: 'fire_glow', name: 'Fire Glow' },
  { id: 'gold_foil', name: 'Gold Foil' },
  { id: 'retro_3d', name: 'Retro 3D' },
  { id: 'hollow_stroke', name: 'Hollow' },
  { id: 'comic_pop', name: 'Comic Pop' },
  { id: 'candy_pink', name: 'Candy Pink' },
  { id: 'mint_glow', name: 'Mint Glow' },
  { id: 'cyber_glitch', name: 'Cyber Glitch' },
  { id: 'sunset_box', name: 'Sunset Box' },
  { id: 'cinema_sub', name: 'Cinema Sub' },
];

