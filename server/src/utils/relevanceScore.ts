/**
 * Provisional relevance scoring module (`provisional-v1`).
 *
 * Separates internal database ranking (`rankingScore` used in SQL ORDER BY)
 * from user-facing relevance display (`matchScore` 0-99 + `matchLabel`).
 *
 * Why provisional:
 * True probability calibration (e.g., Platt scaling or isotonic regression)
 * requires labeled relevance / shortlist / hire interaction data. Until that
 * dataset is collected, we apply a smooth, monotonic logistic normalization
 * centered on `gemini-embedding-001`'s empirical cosine similarity midpoint
 * (~0.62) combined convexly with bounded token overlap.
 *
 * The score represents estimated relevance, not probability of being hired,
 * and is capped at 99 so an uncalibrated heuristic never claims 100% certainty.
 */

export const SCORE_CALIBRATION_VERSION = 'provisional-v1' as const;

export type MatchLabel = 'Strong Match' | 'Good Match' | 'Partial Match';

export type RelevanceScoreResult = {
  matchScore: number;
  matchLabel: MatchLabel;
};

export const RELEVANCE_CALIBRATION = {
  logisticMidpoint: 0.62,
  logisticSteepness: 10,
  semanticWeight: 0.75,
  keywordWeight: 0.25,
  maxProvisionalScore: 99,
  strongMatchThreshold: 75,
  goodMatchThreshold: 55,
} as const;

const clampUnit = (value: number): number => {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
};

export const normalizeSemanticSimilarity = (vectorScore: number): number => {
  const clamped = clampUnit(vectorScore);
  const { logisticMidpoint, logisticSteepness } = RELEVANCE_CALIBRATION;
  return 1 / (1 + Math.exp(-logisticSteepness * (clamped - logisticMidpoint)));
};

export const getMatchLabel = (matchScore: number): MatchLabel => {
  if (matchScore >= RELEVANCE_CALIBRATION.strongMatchThreshold) {
    return 'Strong Match';
  }
  if (matchScore >= RELEVANCE_CALIBRATION.goodMatchThreshold) {
    return 'Good Match';
  }
  return 'Partial Match';
};

export const computeProvisionalRelevanceScore = (
  vectorScore: number,
  keywordScore: number
): RelevanceScoreResult => {
  const semanticNorm = normalizeSemanticSimilarity(vectorScore);
  const boundedKeyword = clampUnit(keywordScore);

  const combined =
    RELEVANCE_CALIBRATION.semanticWeight * semanticNorm +
    RELEVANCE_CALIBRATION.keywordWeight * boundedKeyword;

  const matchScore = Math.min(
    RELEVANCE_CALIBRATION.maxProvisionalScore,
    Math.max(0, Math.round(combined * 100))
  );

  return {
    matchScore,
    matchLabel: getMatchLabel(matchScore),
  };
};
