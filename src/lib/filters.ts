export type FilterId = 'original' | 'mono' | 'sepia' | 'vintage' | 'faded';

export interface FilterPreset {
  id: FilterId;
  label: string;
  canvasFilter: string;
  thumbnailFilter: string;
  grain: number;
  vignette: number;
  tint?: {
    color: string;
    alpha: number;
    blend: GlobalCompositeOperation;
  };
}

export const FILTERS: FilterPreset[] = [
  {
    id: 'original',
    label: 'Original',
    canvasFilter: 'none',
    thumbnailFilter: 'none',
    grain: 0,
    vignette: 0,
  },
  {
    id: 'mono',
    label: 'B&W',
    canvasFilter: 'grayscale(1) contrast(1.09) brightness(1.01)',
    thumbnailFilter: 'grayscale(1) contrast(1.09) brightness(1.01)',
    grain: 0.045,
    vignette: 0.1,
  },
  {
    id: 'sepia',
    label: 'Sepia',
    canvasFilter: 'sepia(0.72) saturate(0.88) contrast(1.01) brightness(1.03)',
    thumbnailFilter: 'sepia(0.72) saturate(0.88) contrast(1.01) brightness(1.03)',
    grain: 0.05,
    vignette: 0.13,
    tint: { color: '#b9804f', alpha: 0.055, blend: 'soft-light' },
  },
  {
    id: 'vintage',
    label: 'Vintage',
    canvasFilter: 'sepia(0.3) saturate(0.78) contrast(0.91) brightness(1.05)',
    thumbnailFilter: 'sepia(0.3) saturate(0.78) contrast(0.91) brightness(1.05)',
    grain: 0.085,
    vignette: 0.23,
    tint: { color: '#d28a45', alpha: 0.11, blend: 'soft-light' },
  },
  {
    id: 'faded',
    label: 'Faded',
    canvasFilter: 'contrast(0.8) saturate(0.58) sepia(0.14) brightness(1.12)',
    thumbnailFilter: 'contrast(0.8) saturate(0.58) sepia(0.14) brightness(1.12)',
    grain: 0.035,
    vignette: 0.07,
    tint: { color: '#efd7b6', alpha: 0.09, blend: 'soft-light' },
  },
];

export function getFilter(id: FilterId): FilterPreset {
  return FILTERS.find((preset) => preset.id === id) ?? FILTERS[0];
}
