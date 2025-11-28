import { AestheticPreset } from './types';

export const AESTHETIC_PRESETS: AestheticPreset[] = [
  {
    id: 'natural',
    name: 'Natural / Auto',
    description: 'Let the product define the aesthetic.',
    promptModifier: 'natural lighting, authentic lifestyle, balanced composition, true-to-life colors'
  },
  {
    id: 'studio-minimal',
    name: 'Studio Minimal',
    description: 'Clean lines, soft light, negative space.',
    promptModifier: 'high-end studio photography, minimal background, soft diffused lighting, negative space, beige and white tones, architectural'
  },
  {
    id: 'coastal-riviera',
    name: 'Coastal Riviera',
    description: 'Sun-drenched, organic textures, warm tones.',
    promptModifier: 'Mediterranean aesthetic, sun-drenched, harsh shadows, linen textures, warm terracotta and olive tones, outdoor luxury'
  },
  {
    id: 'urban-metro',
    name: 'Urban Metro',
    description: 'Concrete, glass, modern architecture.',
    promptModifier: 'urban city vibe, concrete textures, glass reflections, cool tones, street style luxury, brutalist architecture background'
  },
  {
    id: 'bold-editorial',
    name: 'Bold Editorial',
    description: 'Dramatic angles, high contrast, avant-garde.',
    promptModifier: 'vogue editorial style, flash photography, high contrast, saturated colors, unusual angles, fashion forward'
  },
  {
    id: 'retro-film',
    name: 'Retro Film',
    description: 'Analog grain, warm wash, nostalgic.',
    promptModifier: 'analog film photography, kodak portra 400, film grain, light leaks, warm nostalgic wash, vintage aesthetic'
  },
  {
    id: 'timeless-heritage',
    name: 'Timeless Heritage',
    description: 'Old money, rich textures, classic luxury.',
    promptModifier: 'old money aesthetic, dark wood, brass accents, rich velvet textures, classic luxury, sophisticated, timeless'
  },
  {
    id: 'cinematic-noir',
    name: 'Cinematic Noir',
    description: 'Dramatic shadows, monochrome elegance.',
    promptModifier: 'cinematic lighting, film noir, dramatic shadows, moody atmosphere, elegance, monochrome or desaturated palette'
  },
  {
    id: 'soft-dreamscape',
    name: 'Soft Dreamscape',
    description: 'Hazy, romantic, silk and light.',
    promptModifier: 'dreamy atmosphere, soft focus, pastel tones, ethereal lighting, romantic, silk textures, bloom effect'
  }
];

export const MAX_FILES = 6;
