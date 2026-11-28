/**
 * Common props interface for ttabs components
 */
import type { SizeInfo } from '../types/tile-types';
import type { TTabs } from '../TTabs.svelte';

export interface TtabsProps {
  ttabs: TTabs;
  id: string;
}

export type ResizeState =
  | { phase: "idle" }
  | { phase: "resizing"; start: number; first: SizeInfo; second: SizeInfo; nextId: string };
