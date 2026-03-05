export const COALITION_COLORS: Record<string, string> = {
  Olympus: 'blue',
  Void: 'purple',
  Hades: 'red',
};

export interface CoalitionInfo {
  coalition: string | null;
  coalitionColor: string | null;
}

export function normalizeCoalitionName(value?: string | null): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const lower = trimmed.toLowerCase();
  if (lower === 'olympus') return 'Olympus';
  if (lower === 'void') return 'Void';
  if (lower === 'hades') return 'Hades';
  return trimmed;
}

export function resolveCoalitionColor(coalition?: string | null): string | null {
  const normalized = normalizeCoalitionName(coalition);
  if (!normalized) return null;
  return COALITION_COLORS[normalized] ?? null;
}
