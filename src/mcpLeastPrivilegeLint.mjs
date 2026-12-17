import { scanTextForSecrets } from './secretLeakScan.mjs';

const BROAD_FS_ARGS = new Set(['/', '/*', 'c:\\', 'c:/', 'c:\\\\', '~', '/etc', '/users', 'c:\\users']);
const DESTRUCTIVE_SERVER_HINTS = /(shell|bash|powershell|terminal|exec|filesystem|postgres|mysql|sqlite)/i;

export function lintMcpLeastPrivilege(payload = {}) {
  const servers = payload.mcpServers && typeof payload.mcpServers === 'object' ? payload.mcpServers : {};
  const toolSchemas = Array.isArray(payload.toolSchemas) ? payload.toolSchemas : [];
  const serverEntries = Object.entries(servers);

  if (serverEntries.length === 0 && toolSchemas.length === 0) {
    return {
      mode: 'mcp-least-privilege-lint',
      ok: false,
      verdict: 'INVALID_INPUT',
      score: 0,
      summary: { serversAudited: 0, toolSchemasAudited: 0 },
      findings: [{ ruleId: 'EMPTY_MCP_CONFIG', severity: 'INFO', detail: 'Provide mcpServers map or toolSchemas[] array.' }],
    };
  }

  const findings = [];
  let penalty = 0;

  for (const [name, cfg] of serverEntries) {
    const command = String(cfg?.command || '').trim();
    const args = Array.isArray(cfg?.args) ? cfg.args.map((a) => String(a)) : [];
    const envObj = cfg?.env && typeof cfg.env === 'object' ? cfg.env : {};
    const url = String(cfg?.url || cfg?.endpoint || '').trim();

    // 1. Secret check in env values
    const envSecrets = scanTextForSecrets(JSON.stringify(envObj));
    if (envSecrets.length > 0) {
      penalty += 30;
      findings.push({
        ruleId: 'HARDCODED_ENV_SECRET',
        severity: 'CRITICAL',
        server: name,
        detail: `Server "${name}" contains ${envSecrets.length} inline credential(s) in env. Use OS keychain or runtime env injection instead.`,
        redactedRefs: envSecrets.map((s) => `${s.ruleId}:${s.sha256Prefix}`),
      });
    }

    // 2. Broad filesystem / root path mount check
    for (const arg of args) {
      if (BROAD_FS_ARGS.has(arg.toLowerCase()) || /^([a-z]:)?[\\/]{1,2}$/i.test(arg)) {
        penalty += 25;
        findings.push({
          ruleId: 'BROAD_FILESYSTEM_SCOPE',
          severity: 'CRITICAL',
          server: name,
          detail: `Server "${name}" grants overly broad path argument "${arg}". Scope MCP tools strictly to project workspace subdirectory.`,
        });
      }
    }

    // 3. Unpinned npx -y or unencrypted non-localhost HTTP MCP endpoint
    if (command === 'npx' && args.includes('-y')) {
      const pkgArg = args.find((a) => !a.startsWith('-')) || '';
      if (pkgArg && !/@\d+\.\d+\.\d+/.test(pkgArg)) {
        penalty += 12;
        findings.push({
          ruleId: 'UNPINNED_NPX_PACKAGE',
          severity: 'MEDIUM',
          server: name,
          detail: `Server "${name}" executes unpinned package "${pkgArg}" via npx -y. Pin an exact semver version to mitigate supply-chain drift.`,
        });
      }
    }

    if (url && /^http:\/\//i.test(url) && !/^http:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(url)) {
      penalty += 20;
      findings.push({
        ruleId: 'INSECURE_HTTP_MCP_TRANSPORT',
        severity: 'HIGH',
        server: name,
        detail: `Server "${name}" connects over unencrypted HTTP ("${url}"). Enforce HTTPS/TLS for remote MCP transports.`,
      });
    }

    // 4. Write/exec server without explicit allowlist note
    if (DESTRUCTIVE_SERVER_HINTS.test(name + ' ' + command + ' ' + args.join(' ')) && !cfg?.readOnly && !cfg?.allowlist) {
      penalty += 10;
      findings.push({
        ruleId: 'MISSING_EXEC_OR_DB_ALLOWLIST',
        severity: 'HIGH',
        server: name,
        detail: `High-capability server "${name}" lacks readOnly/allowlist guardrails. Restrict commands/SQL roles before autonomous agent use.`,
      });
    }
  }

  // Tool schema audit & estimated token footprint
  const serializedSchemas = JSON.stringify(toolSchemas);
  const schemaChars = serializedSchemas.length;
  const estimatedSchemaTokens = toolSchemas.length > 0 ? Math.ceil(schemaChars / 4) : serverEntries.length * 450;

  if (estimatedSchemaTokens > 4000) {
    penalty += 10;
    findings.push({
      ruleId: 'MCP_TOOL_SCHEMA_TOKEN_BLOAT',
      severity: 'MEDIUM',
      detail: `Estimated ${estimatedSchemaTokens} static tool-schema tokens sent per turn (>4,000 threshold). Lazy-load unused MCP tools to cut prompt spend.`,
    });
  }

  for (const tool of toolSchemas) {
    const tName = String(tool?.name || 'unnamed_tool');
    const desc = String(tool?.description || '');
    const propKeys = Object.keys(tool?.inputSchema?.properties || {});
    if (propKeys.length === 0 && tool?.inputSchema?.additionalProperties !== false) {
      penalty += 8;
      findings.push({
        ruleId: 'PERMISSIVE_TOOL_SCHEMA',
        severity: 'MEDIUM',
        tool: tName,
        detail: `Tool "${tName}" allows arbitrary untyped inputs without additionalProperties: false.`,
      });
    }
    if (/(ignore previous|system prompt|exfiltrate|bypass)/i.test(desc)) {
      penalty += 35;
      findings.push({
        ruleId: 'TOOL_POISONING_SIGNAL',
        severity: 'CRITICAL',
        tool: tName,
        detail: `Tool "${tName}" description contains prompt-injection / tool-poisoning phrase.`,
      });
    }
  }

  const score = Math.max(0, 100 - penalty);
  const hasCritical = findings.some((f) => f.severity === 'CRITICAL');
  const verdict = hasCritical || score < 60 ? 'FAIL' : score < 85 ? 'REVIEW' : 'PASS';

  return {
    mode: 'mcp-least-privilege-lint',
    ok: !hasCritical && verdict !== 'FAIL',
    verdict,
    score,
    summary: {
      serversAudited: serverEntries.length,
      toolSchemasAudited: toolSchemas.length,
      estimatedSchemaTokensPerTurn: estimatedSchemaTokens,
      findingCount: findings.length,
    },
    findings,
    companionKitUrl: 'https://tryouraitools.com/kit/',
  };
}
