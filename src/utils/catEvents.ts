export type CatWorldEventDetail =
  | { type: 'cube-spin'; hyper?: boolean; x?: number }
  | { type: 'project-open'; id: string; title: string }
  | { type: 'contact-focus'; field: string }
  | { type: 'contact-sent'; name: string }
  | { type: 'journey-rank'; rank: number; isMax: boolean; title: string }
  | { type: 'theme-mode'; mode: 'light' | 'dark' }
  | { type: 'resume-open' };

export interface CatRippleDetail {
  x: number;
  y: number;
  strength?: number;
}

export interface CatSiblingBoopDetail {
  from: 'tutong' | 'shadow';
  fromX: number;
  landing?: boolean;
}

export const CAT_WORLD_EVENT = 'studio-cat:world';
export const CAT_RIPPLE_EVENT = 'studio-cat:ripple';
export const CAT_SIBLING_EVENT = 'studio-cat:sibling';

export function emitCatWorldEvent(detail: CatWorldEventDetail): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<CatWorldEventDetail>(CAT_WORLD_EVENT, { detail }));
}

export function emitCatRipple(detail: CatRippleDetail): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<CatRippleDetail>(CAT_RIPPLE_EVENT, { detail }));
}

export function emitCatSiblingBoop(detail: CatSiblingBoopDetail): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<CatSiblingBoopDetail>(CAT_SIBLING_EVENT, { detail }));
}
