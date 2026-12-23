import { describe, it, expect } from 'vitest';
import {
  computeProvisionalRelevanceScore,
  getMatchLabel,
  normalizeSemanticSimilarity,
  RELEVANCE_CALIBRATION,
} from '../../utils/relevanceScore';

describe('relevanceScore (unit)', () => {
  it('keeps matchScore strictly within [0, 99] even for extreme or invalid inputs', () => {
    const high = computeProvisionalRelevanceScore(1.5, 2.0);
    expect(high.matchScore).toBeLessThanOrEqual(
      RELEVANCE_CALIBRATION.maxProvisionalScore
    );
    expect(high.matchScore).toBeGreaterThanOrEqual(90);

    const low = computeProvisionalRelevanceScore(-0.5, -1);
    expect(low.matchScore).toBeGreaterThanOrEqual(0);
    expect(low.matchScore).toBeLessThan(15);

    const nan = computeProvisionalRelevanceScore(Number.NaN, Number.NaN);
    expect(nan.matchScore).toBeGreaterThanOrEqual(0);
    expect(nan.matchScore).toBeLessThanOrEqual(99);
  });

  it('is strictly monotonic in vectorScore and keywordScore without saturating prematurely', () => {
    const weak = computeProvisionalRelevanceScore(0.52, 0.0);
    const moderate = computeProvisionalRelevanceScore(0.66, 0.2);
    const strong = computeProvisionalRelevanceScore(0.82, 0.6);
    const veryStrong = computeProvisionalRelevanceScore(0.92, 1.0);

    expect(weak.matchScore).toBeLessThan(moderate.matchScore);
    expect(moderate.matchScore).toBeLessThan(strong.matchScore);
    expect(strong.matchScore).toBeLessThan(veryStrong.matchScore);
    expect(veryStrong.matchScore).toBeLessThanOrEqual(99);

    // Distinct high vector scores stay distinguishable in semantic normalization
    expect(normalizeSemanticSimilarity(0.95)).toBeGreaterThan(
      normalizeSemanticSimilarity(0.85)
    );
  });

  it('assigns descriptive match labels matching documented thresholds', () => {
    expect(getMatchLabel(89)).toBe('Strong Match');
    expect(getMatchLabel(75)).toBe('Strong Match');
    expect(getMatchLabel(74)).toBe('Good Match');
    expect(getMatchLabel(55)).toBe('Good Match');
    expect(getMatchLabel(54)).toBe('Partial Match');
    expect(getMatchLabel(0)).toBe('Partial Match');
  });
});
