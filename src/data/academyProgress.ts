export interface AcademyProgress {
  completedIds: string[];
  completedStoryIds: string[];
  solvedQuizIds: string[];
  builtProjects: string[];
  labInteractions: number;
}

export const ACADEMY_STORAGE_KEY = 'aetheria-ai-academy-progress-v1';
export const TOTAL_CONCEPTS_ESTIMATE = 18;
export const TOTAL_MODULES_COUNT = 95;

export const RANK_TIERS = [
  { minXp: 0, label: 'Curious Explorer', color: 'text-purple-200' },
  { minXp: 120, label: 'Neural Apprentice', color: 'text-sky-300' },
  { minXp: 300, label: 'Transformer Architect', color: 'text-fuchsia-300' },
  { minXp: 520, label: 'Applied RAG & Agent Builder', color: 'text-emerald-300' },
  { minXp: 780, label: 'Principal AI Engineer', color: 'text-amber-300' },
];

export function readAcademyProgress(): AcademyProgress {
  try {
    const raw = localStorage.getItem(ACADEMY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AcademyProgress>;
      return {
        completedIds: parsed.completedIds ?? [],
        completedStoryIds: parsed.completedStoryIds ?? [],
        solvedQuizIds: parsed.solvedQuizIds ?? [],
        builtProjects: parsed.builtProjects ?? [],
        labInteractions: parsed.labInteractions ?? 0,
      };
    }
  } catch {
    // ignore localStorage read issues
  }
  return {
    completedIds: [],
    completedStoryIds: [],
    solvedQuizIds: [],
    builtProjects: [],
    labInteractions: 0,
  };
}

export function computeTotalXp(progress: AcademyProgress): number {
  return (
    progress.completedIds.length * 25 +
    progress.completedStoryIds.length * 35 +
    progress.solvedQuizIds.length * 40 +
    progress.builtProjects.length * 60 +
    Math.min(10, progress.labInteractions) * 5
  );
}

export function computeMasteryPct(
  progress: AcademyProgress,
  totalConcepts = TOTAL_CONCEPTS_ESTIMATE,
  totalModules = TOTAL_MODULES_COUNT
): number {
  const denom = Math.max(1, totalConcepts * 2 + totalModules);
  return Math.min(
    100,
    Math.round(
      ((progress.completedIds.length +
        progress.completedStoryIds.length +
        progress.solvedQuizIds.length) /
        denom) *
        100
    )
  );
}

export function getRank(xp: number) {
  let current = RANK_TIERS[0];
  let next = RANK_TIERS[1] ?? null;
  for (let i = 0; i < RANK_TIERS.length; i += 1) {
    if (xp >= RANK_TIERS[i].minXp) {
      current = RANK_TIERS[i];
      next = RANK_TIERS[i + 1] ?? null;
    }
  }
  return { current, next };
}
