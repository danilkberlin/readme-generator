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

  it('keeps credentials off disk while third-party code runs', () => {
    const yaml = generateWorkflow(base);
    expect(yaml.match(/persist-credentials: false/g)).toHaveLength(2);
    expect(yaml).toContain('npm ci --ignore-scripts');
    // Secrets reach only the regenerate step; the push token only the commit step.
    expect(yaml).toContain('PUSH_TOKEN: ${{ github.token }}');
    expect(yaml).toContain('git push "https://x-access-token:${PUSH_TOKEN}@github.com/${GITHUB_REPOSITORY}.git" "HEAD:${GITHUB_REF_NAME}"');
    const build = yaml.slice(yaml.indexOf('Build generator CLI'), yaml.indexOf('Regenerate README'));
    expect(build).not.toMatch(/secrets\.|github\.token/);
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
