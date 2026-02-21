export const LUTS = [
  { id: 'none',        name: 'Raw',          icon: '⬜', filter: '' },
  { id: 'kodak',       name: 'Kodak 5219',   icon: '🎞', filter: 'contrast(1.12) saturate(1.2) sepia(0.15) brightness(1.05)' },
  { id: 'teal-orange', name: 'Teal & Orange', icon: '🌅', filter: 'contrast(1.2) saturate(1.35) hue-rotate(160deg) brightness(0.95)' },
  { id: 'noir',        name: 'Film Noir',     icon: '🖤', filter: 'grayscale(1) contrast(1.5) brightness(0.85)' },
  { id: 'bleach',      name: 'Bleach Bypass', icon: '⚗️', filter: 'grayscale(0.5) contrast(1.4) saturate(0.6) brightness(0.9)' },
  { id: 'neon-night',  name: 'Neon Night',   icon: '🌃', filter: 'contrast(1.3) saturate(1.8) brightness(0.85) hue-rotate(240deg)' },
  { id: 'golden-reel', name: 'Golden Reel',  icon: '🌄', filter: 'sepia(0.4) saturate(1.6) brightness(1.1) contrast(1.1)' },
  { id: 'arctic',      name: 'Arctic',        icon: '🧊', filter: 'saturate(0.5) hue-rotate(180deg) brightness(1.15) contrast(1.1)' },
  { id: 'dreamstate',  name: 'Dreamstate',   icon: '🌸', filter: 'brightness(1.15) saturate(0.7) contrast(0.85) sepia(0.2)' },
  { id: 'hard-boiled', name: 'Hard Boiled',  icon: '🥃', filter: 'contrast(1.6) brightness(0.8) saturate(0.5) sepia(0.3)' },
];

export const AI_DIRECTORS = [
  {
    id: 'kubrick',
    name: 'Kubrick',
    sub: 'Symmetry & dread',
    icon: '🎭',
    promptHint: 'Focus on geometric symmetry, cold lighting, existential dread, and meticulous composition.',
  },
  {
    id: 'wong',
    name: 'Wong Kar-wai',
    sub: 'Neon longing',
    icon: '🌙',
    promptHint: 'Focus on saturated neon colours, melancholy, blurred emotion, and yearning.',
  },
  {
    id: 'fincher',
    name: 'Fincher',
    sub: 'Desaturated tension',
    icon: '🔪',
    promptHint: 'Focus on cold desaturated palette, obsessive precision, and undercurrent of menace.',
  },
  {
    id: 'wes',
    name: 'Wes Anderson',
    sub: 'Pastel symmetry',
    icon: '🎪',
    promptHint: 'Focus on perfect symmetry, pastel palette, deadpan whimsy, and precise placement.',
  },
  {
    id: 'villeneuve',
    name: 'Villeneuve',
    sub: 'Epic minimalism',
    icon: '🌌',
    promptHint: 'Focus on vast scale, sparse silence, epic cinematography, and existential weight.',
  },
  {
    id: 'lynch',
    name: 'Lynch',
    sub: 'Surreal unease',
    icon: '🌀',
    promptHint: 'Focus on dreamlike surrealism, uncanny double meaning, and beautiful dread.',
  },
];
