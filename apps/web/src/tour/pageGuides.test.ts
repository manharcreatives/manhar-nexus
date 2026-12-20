import { describe, expect, it } from 'vitest';
import { PAGES } from '../shell/pages';
import { PAGE_GUIDES } from './pageGuides';
import { TOUR_LANGS } from './content';

describe('page guides', () => {
  it('every page in the app has a guide', () => {
    const missing = PAGES.map((p) => p.path).filter((path) => !PAGE_GUIDES.some((g) => g.path === path));
    expect(missing).toEqual([]);
  });

  it('every guide is complete in all three languages and the steps match', () => {
    for (const g of PAGE_GUIDES) {
      const counts = new Set<number>();
      for (const l of TOUR_LANGS) {
        expect(g.title[l].trim(), `${g.path} title ${l}`).not.toBe('');
        expect(g.copy[l].intro.trim(), `${g.path} intro ${l}`).not.toBe('');
        expect(g.copy[l].tip.trim(), `${g.path} tip ${l}`).not.toBe('');
        expect(g.copy[l].steps.length, `${g.path} steps ${l}`).toBeGreaterThanOrEqual(3);
        counts.add(g.copy[l].steps.length);
      }
      expect(counts.size, `${g.path} step count differs between languages`).toBe(1);
    }
  });

  it('Hindi and Gujarati are not English copy-paste', () => {
    for (const g of PAGE_GUIDES) {
      expect(g.copy.hi.intro).not.toBe(g.copy.en.intro);
      expect(g.copy.gu.intro).not.toBe(g.copy.en.intro);
      expect(/[\u0900-\u097F]/.test(g.copy.hi.intro), `${g.path} hi`).toBe(true);
      expect(/[\u0A80-\u0AFF]/.test(g.copy.gu.intro), `${g.path} gu`).toBe(true);
    }
  });
});
