export const FRAMES = [
  { id: 'classic', label: 'Classic', hint: 'Wide bottom' },
  { id: 'even', label: 'Even', hint: 'Equal border' },
  { id: 'mini', label: 'Mini', hint: 'Narrow border' },
  { id: 'film', label: 'Film', hint: 'Dark card' },
] as const;

export type FrameId = (typeof FRAMES)[number]['id'];

export function isFrameId(value: unknown): value is FrameId {
  return FRAMES.some((frame) => frame.id === value);
}
