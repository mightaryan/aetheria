import {
  ALL_AI_TRACKS,
  ORDERED_STORY_LESSONS,
  type StoryLesson,
} from './academyStories';
import { EXTENDED_STORY_LESSONS } from './academyExtendedModules';

const TRACK_ORDER = new Map<string, number>(
  ALL_AI_TRACKS.map((track, idx) => [track.id, idx])
);

const FLAGSHIP_IDS = new Set(ORDERED_STORY_LESSONS.map((lesson) => lesson.id));

function parseModuleCode(code: string): { prefix: string; num: number } {
  const match = code.trim().match(/^([A-Z]+)\s+(\d+)/i);
  if (!match) return { prefix: code.toUpperCase(), num: 999 };
  return {
    prefix: match[1].toUpperCase(),
    num: Number.parseInt(match[2], 10) || 999,
  };
}

/**
 * Complete 95-module interactive curriculum spanning all 8 tracks:
 * 11 flagship multi-scene deep dives + 84 specialized engineering modules.
 * Sorted strictly by track progression (Beginner -> Advanced), then numeric module sequence.
 */
export const ALL_ACADEMY_LESSONS: StoryLesson[] = [
  ...ORDERED_STORY_LESSONS,
  ...EXTENDED_STORY_LESSONS,
].sort((a, b) => {
  const trackDiff =
    (TRACK_ORDER.get(a.trackId) ?? 99) - (TRACK_ORDER.get(b.trackId) ?? 99);
  if (trackDiff !== 0) return trackDiff;

  const codeA = parseModuleCode(a.moduleCode);
  const codeB = parseModuleCode(b.moduleCode);

  if (codeA.num !== codeB.num) return codeA.num - codeB.num;

  const flagA = FLAGSHIP_IDS.has(a.id) ? 0 : 1;
  const flagB = FLAGSHIP_IDS.has(b.id) ? 0 : 1;
  if (flagA !== flagB) return flagA - flagB;

  return codeA.prefix.localeCompare(codeB.prefix);
});

export const FLAGSHIP_STORY_COUNT = ORDERED_STORY_LESSONS.length;
export const TOTAL_ACADEMY_MODULE_COUNT = ALL_ACADEMY_LESSONS.length;

export function getTrackModuleCount(trackId: string): number {
  return ALL_ACADEMY_LESSONS.filter((lesson) => lesson.trackId === trackId).length;
}
