import { describe, expect, it } from 'vitest';
import { generate } from './render/generate';
import { sampleLiveData } from './sample';
import { TEMPLATES } from './templates';

describe('templates', () => {
  it.each(TEMPLATES.map((t) => [t.id, t] as const))('%s builds and renders', (_, template) => {
    const doc = template.build('octocat');
    expect(doc.username).toBe('octocat');
    const { markdown } = generate(doc, sampleLiveData('octocat'));
    expect(markdown).not.toMatch(/failed to render/);
  });
});
