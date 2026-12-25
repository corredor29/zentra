export interface Tone { bg: string; ink: string }

/** Stored category colours (local/core.ts) and the envelope each one is drawn with. */
const TONES: Record<string, Tone> = {
  '#22C55E': { bg: '#FF7A59', ink: '#3A1206' },
  '#3B82F6': { bg: '#FFC93C', ink: '#3B2A00' },
  '#8B5CF6': { bg: '#AE93FF', ink: '#1E0F52' },
  '#F59E0B': { bg: '#5CD6E8', ink: '#05313A' },
  '#EF4444': { bg: '#FF9ECF', ink: '#45102B' },
  '#06B6D4': { bg: '#6FDDA4', ink: '#06351D' },
  '#EC4899': { bg: '#F08CF5', ink: '#3F0A45' },
  '#A855F7': { bg: '#C9D1FF', ink: '#1B1F4B' },
  '#64748B': { bg: '#DCD0BE', ink: '#33291A' },
  '#10B981': { bg: '#0F7A4C', ink: '#FFFFFF' },
}
/** The stored value and the name of the colour it is drawn with. */
export const CATEGORY_COLORS = [
  { hex: '#22C55E', name: 'Coral' }, { hex: '#3B82F6', name: 'Amarillo' }, { hex: '#8B5CF6', name: 'Violeta' }, { hex: '#F59E0B', name: 'Celeste' }, { hex: '#EF4444', name: 'Rosado' },
  { hex: '#06B6D4', name: 'Menta' }, { hex: '#EC4899', name: 'Fucsia' }, { hex: '#A855F7', name: 'Lavanda' }, { hex: '#64748B', name: 'Arena' }, { hex: '#10B981', name: 'Verde oscuro' },
]
const NEUTRAL = TONES['#64748B']

export function categoryTone(colorHex?: string): Tone {
  if (!colorHex) return NEUTRAL
  const known = TONES[colorHex.toUpperCase()]
  if (known) return known
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(colorHex.slice(i, i + 2), 16))
  return { bg: colorHex, ink: r * 0.299 + g * 0.587 + b * 0.114 > 140 ? '#14163A' : '#FFFFFF' }
}
