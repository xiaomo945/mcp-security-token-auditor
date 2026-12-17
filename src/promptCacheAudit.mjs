/**
 * Deterministic Prompt Cache Hit-Ratio, Prefix Stability & Token Cost Optimizer.
 */

const MODEL_PRICING_PER_M = {
  'claude-sonnet': { input: 3.0, cacheRead: 0.3, cacheWrite: 3.75, output: 15.0 },
  'claude-opus': { input: 15.0, cacheRead: 1.5, cacheWrite: 18.75, output: 75.0 },
  'claude-haiku': { input: 0.8, cacheRead: 0.08, cacheWrite: 1.0, output: 4.0 },
  'gpt-4o': { input: 2.5, cacheRead: 1.25, cacheWrite: 2.5, output: 10.0 },
};

const DYNAMIC_PREFIX_PATTERNS = [
  /^\s*(?:today|current[_ ]time|timestamp|uuid|session[_ ]id|request[_ ]id)/i,
  /\{\{\s*(?:timestamp|now|date|uuid|random)\s*\}\}/i,
  /\b\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/,
];

export function auditPromptCacheAndTokens(payload = {}) {
  const tierKey = String(payload.modelTier || 'claude-sonnet').trim().toLowerCase();
  const rates = MODEL_PRICING_PER_M[tierKey] || MODEL_PRICING_PER_M['claude-sonnet'];
  const runs = Array.isArray(payload.runs) ? payload.runs : [];
  const systemPrompts = Array.isArray(payload.systemPrompts) ? payload.systemPrompts : [];

  if (runs.length === 0 && systemPrompts.length === 0) {
    return {
      mode: 'prompt-cache-token-audit',
      ok: false,
      verdict: 'INVALID_INPUT',
      score: 0,
      summary: { runsAnalyzed: 0 },
      findings: [{ ruleId: 'EMPTY_USAGE', severity: 'INFO', detail: 'Provide runs[] telemetry or systemPrompts[] strings.' }],
    };
  }

  let totalUncachedInput = 0;
  let totalCacheRead = 0;
  let totalCacheWrite = 0;
  let totalOutput = 0;
  let dynamicPrefixAlerts = 0;

  for (const r of runs) {
    totalUncachedInput += Math.max(0, Number(r?.inputTokens) || 0);
    totalCacheRead += Math.max(0, Number(r?.cacheReadTokens) || 0);
    totalCacheWrite += Math.max(0, Number(r?.cacheWriteTokens) || 0);
    totalOutput += Math.max(0, Number(r?.outputTokens) || 0);
    if (r?.dynamicPrefixDetected) dynamicPrefixAlerts += 1;
  }

  const findings = [];
  systemPrompts.forEach((sp, idx) => {
    const head = String(sp || '').slice(0, 320);
    for (const rx of DYNAMIC_PREFIX_PATTERNS) {
      if (rx.test(head)) {
        dynamicPrefixAlerts += 1;
        findings.push({
          ruleId: 'UNSTABLE_CACHE_PREFIX',
          severity: 'HIGH',
          promptIndex: idx,
          detail: `System prompt #${idx + 1} begins with volatile timestamp/UUID token inside first 320 chars, invalidating downstream prompt cache blocks.`,
        });
        break;
      }
    }
  });

  const grossInputTokens = totalUncachedInput + totalCacheRead;
  const cacheHitRatio = grossInputTokens > 0 ? Math.round((totalCacheRead / grossInputTokens) * 10000) / 10000 : 0;

  const actualCostUsd =
    (totalUncachedInput * rates.input +
      totalCacheRead * rates.cacheRead +
      totalCacheWrite * rates.cacheWrite +
      totalOutput * rates.output) /
    1_000_000;

  // Compute potential cost if 85% of uncached input were cache-read instead
  const targetCacheHit = 0.85;
  let estimatedMissedSavingsUsd = 0;
  if (grossInputTokens > 0 && cacheHitRatio < targetCacheHit) {
    const shiftableTokens = grossInputTokens * targetCacheHit - totalCacheRead;
    estimatedMissedSavingsUsd = Math.max(0, (shiftableTokens * (rates.input - rates.cacheRead)) / 1_000_000);
  }

  if (grossInputTokens > 0 && cacheHitRatio < 0.6) {
    findings.push({
      ruleId: 'LOW_PROMPT_CACHE_HIT_RATIO',
      severity: 'HIGH',
      detail: `Prompt cache hit ratio is ${(cacheHitRatio * 100).toFixed(1)}% (<60% target). Freeze static rules + MCP tool definitions at prefix before turn history.`,
    });
  }

  if (totalOutput > 0 && tierKey === 'claude-opus' && runs.some((r) => (Number(r?.outputTokens) || 0) < 350)) {
    findings.push({
      ruleId: 'OVERPROVISIONED_MODEL_TIER',
      severity: 'MEDIUM',
      detail: 'Short-output turns routed to claude-opus. Downgrading classification/lint steps to claude-haiku or claude-sonnet cuts spend up to 80%.',
    });
  }

  const score = Math.max(
    0,
    Math.min(
      100,
      Math.round(100 - (cacheHitRatio < 0.6 && grossInputTokens > 0 ? 30 : 0) - dynamicPrefixAlerts * 20),
    ),
  );

  return {
    mode: 'prompt-cache-token-audit',
    ok: findings.length === 0,
    verdict: score >= 80 ? 'OPTIMIZED' : score >= 55 ? 'SUBOPTIMAL_CACHE' : 'HIGH_TOKEN_WASTE',
    score,
    summary: {
      modelTier: tierKey,
      runsAnalyzed: runs.length,
      grossInputTokens,
      cacheReadTokens: totalCacheRead,
      cacheWriteTokens: totalCacheWrite,
      outputTokens: totalOutput,
      cacheHitRatioPercent: Math.round(cacheHitRatio * 1000) / 10,
      observedBatchCostUsd: Math.round(actualCostUsd * 10000) / 10000,
      estimatedAvoidableWasteUsd: Math.round(estimatedMissedSavingsUsd * 10000) / 10000,
      dynamicPrefixAlerts,
    },
    findings,
    companionToolUrl: 'https://tryouraitools.com/tools/promptvault/',
    enterpriseKitUrl: 'https://tryouraitools.com/kit/',
  };
}
