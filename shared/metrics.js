export function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

export function round1(val) {
  return Math.round(val * 10) / 10;
}

/**
 * Normalizes a raw civic indicator value onto a 0-100 scale.
 * - higher_is_better: 100 when raw >= target_value; linearly scaled from worst_bound to target_value.
 * - lower_is_better: 100 when raw <= target_value; linearly scaled down to 0 at worst_bound.
 */
export function computeNormalizedScore(rawValue, targetValue, direction = 'higher_is_better', worstBound = 0) {
  if (direction === 'lower_is_better') {
    if (rawValue <= targetValue) return 100;
    const span = worstBound - targetValue;
    if (span <= 0) return 0;
    const pct = ((worstBound - rawValue) / span) * 100;
    return round1(clamp(pct, 0, 100));
  }

  if (rawValue >= targetValue) return 100;
  const span = targetValue - worstBound;
  if (span <= 0) return 0;
  const pct = ((rawValue - worstBound) / span) * 100;
  return round1(clamp(pct, 0, 100));
}

/**
 * Computes weighted composite index given domain scores and weight map.
 */
export function computeCompositeIndex(domainScoresMap, weights = null) {
  const keys = Object.keys(domainScoresMap);
  if (keys.length === 0) return 0;

  let weightedSum = 0;
  let totalWeight = 0;

  for (const key of keys) {
    const w = weights && typeof weights[key] === 'number' ? weights[key] : 1;
    weightedSum += (domainScoresMap[key] || 0) * w;
    totalWeight += w;
  }

  if (totalWeight <= 0) return 0;
  return round1(weightedSum / totalWeight);
}
