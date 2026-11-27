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

describe('command deck template', () => {
  it('is image-only, uses the crimson palette and renders valid deck cards', () => {
    const t = TEMPLATES.find((x) => x.id === 'deck')!;
    const doc = t.build('octocat');
    expect(doc.style.palettes.dark.primary).toBe('#e5484d');
    const { markdown, assets } = generate(doc, sampleLiveData('octocat'), { now: new Date('2026-11-27T03:00:00Z') });
    expect(visibleText(markdown)).toBe('');
    const names = assets.map((a) => a.path);
    for (const kind of ['hero-deck', 'board', 'contrib-deck', 'heartbeat', 'clock', 'footer', 'pill-0']) {
      expect(names.some((n) => n.includes(`/${kind}-`)), kind).toBe(true);
    }
  });
});
