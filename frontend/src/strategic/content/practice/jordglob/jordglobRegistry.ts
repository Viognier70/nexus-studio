// ORDER 409 Del 5 — jordglobens region-register.
import worldSkeleton from './data/world-skeleton.json';
import type { Region } from './types';

interface RegionFile {
  note?: string;
  regions: Region[];
}

const FILES: RegionFile[] = [
  worldSkeleton as unknown as RegionFile
];

export const REGIONS: Region[] = [];
export const REGIONS_BY_ID = new Map<string, Region>();
for (const f of FILES) {
  for (const r of f.regions) {
    REGIONS.push(r);
    REGIONS_BY_ID.set(r.id, r);
  }
}

export function regionById(id: string): Region | null {
  return REGIONS_BY_ID.get(id) ?? null;
}

export function childrenOf(parentId: string | null): Region[] {
  return REGIONS.filter((r) => r.parentId === parentId);
}

export function countries(): Region[] {
  return REGIONS.filter((r) => r.level === 'country');
}
