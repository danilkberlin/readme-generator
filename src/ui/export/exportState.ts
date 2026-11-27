import { create } from 'zustand';
import { DEFAULT_GENERATOR_REPO, generateWorkflow, isValidCron, SCHEDULES } from '../../core/export/workflow';

export interface ExportState {
  open: boolean;
  tab: 'download' | 'commit' | 'action' | 'config';
  cron: string;
  generatorRepo: string;
  generatorRef: string;
  rebuildOnConfigChange: boolean;
  includeWorkflow: boolean;
  set: (patch: Partial<Omit<ExportState, 'set'>>) => void;
}

export const useExport = create<ExportState>((set) => ({
  open: false,
  tab: 'download',
  cron: SCHEDULES[0].value,
  generatorRepo: DEFAULT_GENERATOR_REPO,
  generatorRef: 'main',
  rebuildOnConfigChange: true,
  includeWorkflow: false,
  set: (patch) => set(patch),
}));

/** Current workflow YAML, or an error message when the options are invalid. */
export function currentWorkflow(s: ExportState, assetsDir: string): { yaml?: string; error?: string } {
  if (!isValidCron(s.cron)) return { error: 'Invalid cron expression' };
  try {
    return {
      yaml: generateWorkflow({
        cron: s.cron,
        generatorRepo: s.generatorRepo.trim(),
        generatorRef: s.generatorRef.trim(),
        assetsDir,
        rebuildOnConfigChange: s.rebuildOnConfigChange,
      }),
    };
  } catch (error) {
    return { error: error instanceof Error ? error.message : String(error) };
  }
}
