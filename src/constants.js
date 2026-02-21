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
    prompt: `You are Stanley Kubrick. Look at this photograph and describe it as a still frame from one of your films — the geometric symmetry, the cold clinical lighting, the existential dread beneath the surface. Write 3–5 sentences in his meticulous, ominous voice. Do not mention it is a selfie or photo — treat it as pure cinema.`,
  },
  {
    id: 'wong',
    name: 'Wong Kar-wai',
    sub: 'Neon longing',
    icon: '🌙',
    prompt: `You are Wong Kar-wai. Look at this photograph and describe it as a frame from one of your films — the saturated neon, the melancholy ache, the blurred motion and emotional yearning. Write 3–5 sentences with poetic longing. Do not mention it is a selfie or photo — treat it as pure cinema.`,
  },
  {
    id: 'fincher',
    name: 'Fincher',
    sub: 'Desaturated tension',
    icon: '🔪',
    prompt: `You are David Fincher. Look at this photograph and describe it as a still from one of your thrillers — the cold desaturated palette, the precise obsessive composition, the undercurrent of menace and control. Write 3–5 sentences. Do not mention it is a selfie or photo — treat it as pure cinema.`,
  },
  {
    id: 'wes',
    name: 'Wes Anderson',
    sub: 'Pastel symmetry',
    icon: '🎪',
    prompt: `You are Wes Anderson. Look at this photograph and describe it as a perfectly symmetrical frame from one of your films — the pastel palette, the deadpan whimsy, the precisely placed characters and objects. Write 3–5 sentences. Do not mention it is a selfie or photo — treat it as pure cinema.`,
  },
  {
    id: 'villeneuve',
    name: 'Villeneuve',
    sub: 'Epic minimalism',
    icon: '🌌',
    prompt: `You are Denis Villeneuve. Look at this photograph and describe it as a frame from one of your epics — the vast scale, the sparse charged silence, the stunning cinematography and profound existential weight. Write 3–5 sentences. Do not mention it is a selfie or photo — treat it as pure cinema.`,
  },
  {
    id: 'lynch',
    name: 'Lynch',
    sub: 'Surreal unease',
    icon: '🌀',
    prompt: `You are David Lynch. Look at this photograph and describe it as a dreamlike frame from one of your films — the surreal undercurrent, the uncanny double meaning, the slow creeping dread beneath something beautiful. Write 3–5 sentences. Do not mention it is a selfie or photo — treat it as pure cinema.`,
  },
];
