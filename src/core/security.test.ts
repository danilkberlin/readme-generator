// @vitest-environment jsdom
/**
 * Security: hostile text anywhere (block settings, GitHub profile, repositories, languages, posts,
 * events, custom API output) must never turn into markup inside generated SVGs.
 */
import { describe, expect, it } from 'vitest';
import { BLOCKS, type Field } from './blocks/definitions';
import { createBlock } from './document';
import { generate } from './render/generate';
import { sampleLiveData } from './sample';
import { defaultStyle } from './themes';
import type { BlockProps, LiveData, ReadmeDoc } from './types';

const EVIL = `"><script>alert(1)</script><svg onload=alert(1)><a href="javascript:alert(1)">x</a> ' & ]]> <!-- {{x}} $ whoami`;

function hostileProps(fields: Field[]): BlockProps {
  const props: BlockProps = {};
  for (const f of fields) {
    if (f.kind === 'text' || f.kind === 'textarea') props[f.key] = `${EVIL}\n$ ${EVIL}`;
    if (f.kind === 'list') props[f.key] = [Object.fromEntries(f.itemFields.map((s) => [s.key, s.kind === 'number' ? 50 : EVIL]))];
    if (f.kind === 'tech') props[f.key] = ['typescript', EVIL];
  }
  return props;
}

function hostileLive(): LiveData {
  const live = sampleLiveData('octocat');
  live.profile = { ...live.profile!, name: EVIL, bio: EVIL, location: EVIL, company: EVIL, blog: EVIL };
  live.repos = live.repos!.map((r) => ({ ...r, name: EVIL, description: EVIL, language: EVIL, languageColor: EVIL, topics: [EVIL] }));
  live.languages = live.languages!.map((l) => ({ ...l, name: EVIL, color: EVIL }));
  live.events = live.events!.map((e) => ({ ...e, repo: EVIL, text: EVIL }));
  return live;
}

function check(svg: string, where: string): string[] {
  const problems: string[] = [];
  const parsed = new DOMParser().parseFromString(svg, 'image/svg+xml');
  if (parsed.getElementsByTagName('parsererror').length) return [`${where}: not well-formed`];
  for (const el of parsed.getElementsByTagName('*')) {
    const name = el.localName.toLowerCase();
    if (['script', 'foreignobject', 'iframe', 'object', 'embed', 'a'].includes(name)) problems.push(`${where}: <${name}>`);
    for (const attr of el.attributes) {
      if (/^on/i.test(attr.name)) problems.push(`${where}: ${attr.name}=`);
      if (/href$/i.test(attr.name) && /^\s*javascript:/i.test(attr.value)) problems.push(`${where}: javascript: link`);
    }
  }
  return problems;
}

describe('generated SVGs resist hostile text', () => {
  for (const textMode of ['markdown', 'images'] as const) {
    it(`every block in ${textMode} mode`, () => {
      const blocks = BLOCKS.map((meta) => createBlock(meta.type, { ...meta.defaults(), ...hostileProps(meta.fields), title: EVIL }));
      const doc: ReadmeDoc = { version: 1, username: 'octocat', blocks, style: { ...defaultStyle(), textMode, animations: true }, assetsDir: 'assets/readme' };
      const live = hostileLive();
      for (const b of blocks) {
        live.custom[b.id] = { stargazers_count: EVIL, owner: { login: EVIL } };
        live.posts[b.id] = [{ title: EVIL, url: 'javascript:alert(1)', date: EVIL }];
        live.wakatime[b.id] = { range: EVIL, totalText: EVIL, languages: [{ name: EVIL, text: EVIL, percent: 50 }] };
        live.nowPlaying[b.id] = { track: EVIL, artist: EVIL, album: EVIL, url: 'javascript:alert(1)', playing: true };
      }
      const out = generate(doc, live);
      const svgs = out.assets.filter((a): a is { path: string; content: string } => typeof a.content === 'string');
      expect(svgs.length).toBeGreaterThan(20);
      expect(svgs.flatMap((a) => check(a.content, a.path))).toEqual([]);
    });
  }

  it('every option of every look-changing setting', () => {
    const live = hostileLive();
    const problems: string[] = [];
    for (const meta of BLOCKS) {
      for (const f of meta.fields) {
        if (f.kind !== 'select') continue;
        for (const o of f.options) {
          const block = createBlock(meta.type, { ...meta.defaults(), ...hostileProps(meta.fields), [f.key]: o.value, title: EVIL });
          const doc: ReadmeDoc = { version: 1, username: 'octocat', blocks: [block], style: defaultStyle(), assetsDir: 'assets/readme' };
          for (const a of generate(doc, live).assets) if (typeof a.content === 'string') problems.push(...check(a.content, `${meta.type}.${f.key}=${o.value}`));
        }
      }
    }
    expect(problems).toEqual([]);
  });
});

describe('links from untrusted data', () => {
  it('keeps web, mail and relative URLs and drops script-like schemes', async () => {
    const { mdUrl, safeUrl } = await import('./render/html');
    expect(safeUrl('https://github.com/a')).toBe('https://github.com/a');
    expect(safeUrl('mailto:me@example.com')).toBe('mailto:me@example.com');
    expect(safeUrl('assets/readme/x.svg')).toBe('assets/readme/x.svg');
    for (const bad of ['javascript:alert(1)', ' JavaScript:alert(1)', 'java\tscript:alert(1)', 'data:text/html,<b>x</b>', 'vbscript:x']) expect(safeUrl(bad)).toBeUndefined();
    expect(mdUrl('javascript:alert(1)')).toBe('#');
    expect(mdUrl('https://x.dev/a (b)')).toBe('https://x.dev/a%20%28b%29');
  });

  it('never writes a script link into the README', () => {
    const live = sampleLiveData('octocat');
    const bad = 'java\tscript:alert(1)';
    live.repos = live.repos!.map((r) => ({ ...r, url: bad }));
    const blocks = [
      createBlock('latestPosts'),
      createBlock('projects', { display: 'list' }),
      createBlock('projects', { display: 'table' }),
      createBlock('nowPlaying', { provider: 'lastfm', lastfmUser: '' }),
    ];
    for (const b of blocks) {
      live.posts[b.id] = [{ title: 'Post', url: bad, date: '2026-01-01' }];
      live.nowPlaying[b.id] = { track: 'T', artist: 'A', album: 'B', url: bad, playing: true };
    }
    for (const cardMode of ['svg', 'service'] as const) {
      const doc: ReadmeDoc = { version: 1, username: 'octocat', blocks, style: { ...defaultStyle(), cardMode }, assetsDir: 'assets/readme' };
      expect(generate(doc, live).markdown).not.toMatch(/java\s*script:/i);
    }
  });
});

describe('build-time fetches (CLI in CI)', () => {
  it('refuses private networks, the runner itself and plain http', async () => {
    const { assertPublicHttpsUrl } = await import('./api/http');
    expect(() => assertPublicHttpsUrl('https://api.github.com/repos/a/b')).not.toThrow();
    expect(() => assertPublicHttpsUrl('https://dev.to/feed/me')).not.toThrow();
    for (const bad of [
      'http://example.com/x',
      'https://localhost/x',
      'https://127.0.0.1/x',
      'https://2130706433/x',
      'https://169.254.169.254/latest/meta-data',
      'https://10.0.0.5/',
      'https://172.20.1.1/',
      'https://192.168.1.1/',
      'https://100.100.100.200/',
      'https://[::1]/',
      'https://[fd00::1]/',
      'https://[::ffff:127.0.0.1]/',
      'https://metadata.google.internal/',
      'file:///etc/passwd',
      'not a url',
    ]) {
      expect(() => assertPublicHttpsUrl(bad), bad).toThrow();
    }
  });
});
