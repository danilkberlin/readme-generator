// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { sampleContributions } from '../sample';
import { defaultStyle } from '../themes';
import { citySvg, snakePath, snakeSvg, toGrid, waveHeatmapSvg } from './graph';

const style = { palette: defaultStyle().palettes.light, radius: 10, animations: true };
const data = sampleContributions('octocat', new Date('2026-11-27T00:00:00Z'));
const valid = (xml: string) => new DOMParser().parseFromString(xml, 'image/svg+xml').getElementsByTagName('parsererror').length === 0;

describe('contribution graphs', () => {
  it('snake path visits every contribution with single-cell moves', () => {
    const { cells, cols } = toGrid(data);
    const path = snakePath(cells, cols);
    const visited = new Set(path.map((p) => `${p.col}:${p.row}`));
    for (const c of cells.filter((x) => x.level > 0)) expect(visited.has(`${c.col}:${c.row}`)).toBe(true);
    for (let i = 1; i < path.length; i++) {
      expect(Math.abs(path[i].col - path[i - 1].col) + Math.abs(path[i].row - path[i - 1].row)).toBe(1);
    }
  });

  it('renders valid animated SVGs', () => {
    for (const svg of [waveHeatmapSvg('', data, style), snakeSvg('', data, style), citySvg('', data, style)]) {
      expect(valid(svg)).toBe(true);
    }
    expect(snakeSvg('', data, style)).toContain('<animateMotion');
    expect(citySvg('', data, style)).toContain('@keyframes rise');
  });

  it('explains when the calendar is missing', () => {
    expect(snakeSvg('', { total: 0, weeks: [] }, style)).toContain('Add a GitHub token');
  });
});
