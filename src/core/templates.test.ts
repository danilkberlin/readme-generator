import { describe, expect, it } from 'vitest';
import { generate } from './render/generate';
import { sampleLiveData } from './sample';
import { visibleText } from './render/visibleText';
import { TEMPLATES } from './templates';

describe('templates', () => {
  it.each(TEMPLATES.map((t) => [t.id, t] as const))('%s builds and renders', (_, template) => {
    const doc = template.build('octocat');
    expect(doc.username).toBe('octocat');
    const { markdown } = generate(doc, sampleLiveData('octocat'));
    expect(markdown).not.toMatch(/failed to render/);
  });
});

describe('animated showcase template', () => {
  it('is made only of images and refreshes nightly', () => {
    const t = TEMPLATES.find((x) => x.id === 'animated')!;
    expect(t.nightly).toBe(true);
    const doc = t.build('octocat');
    const { markdown, assets } = generate(doc, sampleLiveData('octocat'), { now: new Date('2026-12-20T03:00:00Z') });
    expect(visibleText(markdown)).toBe('');
    expect(assets.some((a) => a.path.endsWith('.gif'))).toBe(true);
    expect(assets.filter((a) => a.path.endsWith('.svg')).length).toBeGreaterThan(15);
  });
});
