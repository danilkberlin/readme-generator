import { create } from 'zustand';
import { sampleLiveData } from '../core/sample';
import type { LiveData } from '../core/types';

export interface LiveState {
  data: LiveData;
}

/** Live API data used for rendering. Starts with deterministic sample data. */
export const useLive = create<LiveState>(() => ({
  data: sampleLiveData(),
}));
