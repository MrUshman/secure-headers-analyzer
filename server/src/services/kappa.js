const CLASSES = ['low', 'moderate', 'high', 'critical'];

/**
 * Computes Cohen's kappa for paired rater labels on the same scan.
 */
function computeCohensKappa(pairs) {
  if (!pairs || pairs.length === 0) {
    return { kappa: null, observedAgreement: null, pairCount: 0 };
  }

  const n = pairs.length;
  let agree = 0;
  const countA = { low: 0, moderate: 0, high: 0, critical: 0 };
  const countB = { low: 0, moderate: 0, high: 0, critical: 0 };

  for (const [a, b] of pairs) {
    if (a === b) agree += 1;
    if (countA[a] !== undefined) countA[a] += 1;
    if (countB[b] !== undefined) countB[b] += 1;
  }

  const po = agree / n;
  let pe = 0;
  for (const cls of CLASSES) {
    pe += (countA[cls] / n) * (countB[cls] / n);
  }

  const kappa = pe === 1 ? 1 : Number(((po - pe) / (1 - pe)).toFixed(4));
  return {
    kappa,
    observedAgreement: Number(po.toFixed(4)),
    pairCount: n
  };
}

module.exports = { computeCohensKappa };
