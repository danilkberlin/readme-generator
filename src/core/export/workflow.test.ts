import { describe, expect, it } from 'vitest';
import { DEFAULT_GENERATOR_REPO, generateWorkflow, isValidCron } from './workflow';

const base = { cron: '0 3 * * *', generatorRepo: DEFAULT_GENERATOR_REPO, generatorRef: 'main', assetsDir: 'assets/readme', rebuildOnConfigChange: true };

describe('workflow', () => {
  it('generates a scheduled workflow that runs the CLI and commits', () => {
    const yaml = generateWorkflow(base);
    expect(yaml).toContain("- cron: '0 3 * * *'");
    expect(yaml).toContain('workflow_dispatch:');
    expect(yaml).toContain("- '.readme/config.json'");
    expect(yaml).toContain(`repository: ${DEFAULT_GENERATOR_REPO}`);
    expect(yaml).toContain('readme-gen.mjs build --config .readme/config.json');
    expect(yaml).toContain('${{ secrets.README_GITHUB_TOKEN || github.token }}');
    expect(yaml).toContain('git add README.md assets/readme');
    expect(yaml).toContain('contents: write');
  });

  it('can skip the push trigger', () => {
    expect(generateWorkflow({ ...base, rebuildOnConfigChange: false })).not.toContain('push:');
  });

  it('validates inputs', () => {
    expect(isValidCron('*/15 * * * *')).toBe(true);
    expect(isValidCron('every day')).toBe(false);
    expect(() => generateWorkflow({ ...base, cron: "0 3 * * *'\nrun: evil" })).toThrow(/cron/);
    expect(() => generateWorkflow({ ...base, generatorRepo: 'nope' })).toThrow(/owner\/name/);
  });
});
