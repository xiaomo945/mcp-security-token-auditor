import crypto from 'node:crypto';

const SECRET_RULES = [
  { id: 'ANTHROPIC_API_KEY', severity: 'CRITICAL', rx: /\bsk-ant-(?:api\d{2}-)?[A-Za-z0-9_-]{16,}\b/g },
  { id: 'OPENAI_API_KEY', severity: 'CRITICAL', rx: /\bsk-(?:proj-|svcacct-)?[A-Za-z0-9_-]{20,}\b/g },
  { id: 'GITHUB_TOKEN', severity: 'CRITICAL', rx: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}\b/g },
  { id: 'AWS_ACCESS_KEY_ID', severity: 'HIGH', rx: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g },
  { id: 'GOOGLE_API_KEY', severity: 'HIGH', rx: /\bAIza[0-9A-Za-z_-]{35}\b/g },
  { id: 'SLACK_TOKEN', severity: 'HIGH', rx: /\bxox(?:b|p|a|r|s)-[0-9A-Za-z-]{12,}\b/g },
  { id: 'PEM_PRIVATE_KEY', severity: 'CRITICAL', rx: /-----BEGIN (?:RSA |EC |OPENSSH |)PRIVATE KEY-----/g },
  { id: 'DB_URI_PASSWORD', severity: 'CRITICAL', rx: /\b(?:postgres|postgresql|mysql|mongodb(?:\+srv)?|redis):\/\/[^:\s/]+:[^@\s]{4,}@/gi },
];

const PLACEHOLDER_HINT = /(?:your[_-]?key|placeholder|example|dummy|sample|test[_-]?token|xxx+|0000+)/i;

function maskSecret(raw) {
  const clean = String(raw || '');
  const prefix = clean.slice(0, Math.min(6, clean.length));
  const digest = crypto.createHash('sha256').update(clean).digest('hex').slice(0, 8);
  return { maskedPreview: `${prefix}***REDACTED***`, sha256Prefix: digest, length: clean.length };
}

export function scanTextForSecrets(text) {
  const src = String(text || '');
  const lines = src.split(/\r?\n/);
  const findings = [];
  const seenHashes = new Set();

  lines.forEach((line, idx) => {
    for (const rule of SECRET_RULES) {
      rule.rx.lastIndex = 0;
      let m;
      while ((m = rule.rx.exec(line)) !== null) {
        const hit = m[0];
        if (PLACEHOLDER_HINT.test(hit)) continue;
        const masked = maskSecret(hit);
        const dedupKey = `${rule.id}:${idx + 1}:${masked.sha256Prefix}`;
        if (seenHashes.has(dedupKey)) continue;
        seenHashes.add(dedupKey);
        findings.push({
          ruleId: rule.id,
          severity: rule.severity,
          lineNumber: idx + 1,
          ...masked,
        });
      }
    }
  });

  return findings;
}

export function runSecretLeakScan(payload = {}) {
  const content =
    typeof payload === 'string'
      ? payload
      : typeof payload.content === 'string'
        ? payload.content
        : typeof payload.text === 'string'
          ? payload.text
          : JSON.stringify(payload, null, 2);

  if (!content || !content.trim()) {
    return {
      mode: 'secret-leak-scan',
      ok: false,
      verdict: 'INVALID_INPUT',
      score: 0,
      summary: { totalFindings: 0, criticalCount: 0, highCount: 0 },
      findings: [{ ruleId: 'EMPTY_INPUT', severity: 'INFO', detail: 'Provide non-empty content or text payload to scan.' }],
    };
  }

  const findings = scanTextForSecrets(content);
  const criticalCount = findings.filter((f) => f.severity === 'CRITICAL').length;
  const highCount = findings.filter((f) => f.severity === 'HIGH').length;
  const score = Math.max(0, 100 - criticalCount * 35 - highCount * 20);

  return {
    mode: 'secret-leak-scan',
    ok: findings.length === 0,
    verdict: findings.length === 0 ? 'CLEAN' : criticalCount > 0 ? 'FAIL_SECRETS_EXPOSED' : 'WARN_HIGH_RISK',
    score,
    summary: {
      linesScanned: content.split(/\r?\n/).length,
      totalFindings: findings.length,
      criticalCount,
      highCount,
    },
    findings,
    remediationGuideUrl: 'https://tryouraitools.com/kit/',
  };
}
