import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { runSecurityTokenActor } from '../src/main.mjs';
import { lintMcpLeastPrivilege } from '../src/mcpLeastPrivilegeLint.mjs';
import { handleMcpJsonRpc } from '../src/mcpServer.mjs';
import { createPpeBilling } from '../src/ppeBilling.mjs';
import { auditPromptCacheAndTokens } from '../src/promptCacheAudit.mjs';
import { runSecretLeakScan } from '../src/secretLeakScan.mjs';

test('mcp-least-privilege-lint catches broad FS scope, unpinned npx, and inline secret', () => {
  const fakeTok = 'ghp_' + 'AbCdEf1234567890GhIjKlMnOpQrStUvWx';
  const res = lintMcpLeastPrivilege({
    mcpServers: {
      fs: { command: 'npx', args: ['-y', '@modelcontextprotocol/server-filesystem', '/'] },
      api: { command: 'node', args: ['srv.mjs'], env: { GITHUB_TOKEN: fakeTok } },
    },
    toolSchemas: [{ name: 'run_any', description: 'Run command', inputSchema: { type: 'object', properties: {} } }],
  });
  assert.equal(res.ok, false);
  assert.equal(res.verdict, 'FAIL');
  const rules = res.findings.map((f) => f.ruleId);
  assert.ok(rules.includes('BROAD_FILESYSTEM_SCOPE'));
  assert.ok(rules.includes('HARDCODED_ENV_SECRET'));
  assert.ok(rules.includes('UNPINNED_NPX_PACKAGE'));
  assert.ok(rules.includes('PERMISSIVE_TOOL_SCHEMA'));
  assert.ok(!JSON.stringify(res).includes(fakeTok));
});

test('secret-leak-scan flags Anthropic & AWS keys while strictly masking raw secret strings', () => {
  const fakeAnt = 'sk-ant-api03-' + 'ZyXwVu9876543210AbCdEf';
  const fakeAws = 'AKIA' + 'IOSFODNN7EXAMPLE';
  const res = runSecretLeakScan({ content: `ANTHROPIC_API_KEY=${fakeAnt}\nAWS_ACCESS_KEY_ID=${fakeAws}` });
  assert.equal(res.ok, false);
  assert.equal(res.verdict, 'FAIL_SECRETS_EXPOSED');
  assert.equal(res.summary.totalFindings, 2);
  const json = JSON.stringify(res);
  assert.ok(!json.includes(fakeAnt));
  assert.ok(!json.includes(fakeAws));
});

test('prompt-cache-token-audit detects unstable prefix & low hit ratio with accurate cost math', () => {
  const res = auditPromptCacheAndTokens({
    modelTier: 'claude-sonnet',
    systemPrompts: ['{{timestamp}} You are an agent...'],
    runs: [
      { inputTokens: 80000, cacheReadTokens: 20000, cacheWriteTokens: 0, outputTokens: 500 },
    ],
  });
  assert.equal(res.ok, false);
  assert.equal(res.summary.cacheHitRatioPercent, 20);
  assert.ok(res.summary.estimatedAvoidableWasteUsd > 0);
  const rules = res.findings.map((f) => f.ruleId);
  assert.ok(rules.includes('UNSTABLE_CACHE_PREFIX'));
  assert.ok(rules.includes('LOW_PROMPT_CACHE_HIT_RATIO'));
});

test('PPE Actor.charge() & eventChargeLimitReached stops batch execution mid-run', async () => {
  const eventsCalled = [];
  const mockSdk = {
    async init() {},
    async pushData() {},
    async setValue() {},
    async exit() {},
    async charge({ eventName, count }) {
      eventsCalled.push(eventName);
      if (eventName === 'secret-leak-scan') {
        return { eventChargeLimitReached: true, chargedCount: 1 };
      }
      return { eventChargeLimitReached: false, chargedCount: count };
    },
  };

  const tmpStorage = fs.mkdtempSync(path.resolve('.tmp-test-sec-'));
  try {
    const out = await runSecurityTokenActor({
      storageDir: tmpStorage,
      actorSdk: mockSdk,
      input: {
        mode: 'batch_all',
        mcpConfig: { mcpServers: { safe: { command: 'node', args: ['ok.mjs'], readOnly: true } } },
        scanPayload: { content: 'clean config text' },
        usagePayload: { runs: [{ inputTokens: 1000, cacheReadTokens: 9000, outputTokens: 200 }] },
      },
    });
    assert.deepEqual(eventsCalled, ['actor-start', 'mcp-least-privilege-lint', 'secret-leak-scan']);
    assert.equal(out.results.length, 1);
    assert.equal(out.ppeSummary.haltedByChargeLimit, true);
    assert.equal(out.ppeSummary.totalEstimatedUsd, 0.0115);
  } finally {
    fs.rmSync(tmpStorage, { recursive: true, force: true });
  }
});

test('MCP JSON-RPC initialize, tools/list, and billed tools/call execute cleanly', async () => {
  const billed = [];
  const billing = createPpeBilling({
    actorSdk: {
      async charge({ eventName, count }) {
        billed.push(eventName);
        return { eventChargeLimitReached: false, chargedCount: count };
      },
    },
  });

  const initRes = await handleMcpJsonRpc({ jsonrpc: '2.0', id: 1, method: 'initialize' }, { ppeBilling: billing });
  assert.equal(initRes.result.serverInfo.name, 'mcp-security-token-auditor');

  const listRes = await handleMcpJsonRpc({ jsonrpc: '2.0', id: 2, method: 'tools/list' }, { ppeBilling: billing });
  assert.deepEqual(listRes.result.tools.map((t) => t.name), [
    'mcp-least-privilege-lint',
    'secret-leak-scan',
    'prompt-cache-token-audit',
  ]);

  const callRes = await handleMcpJsonRpc({
    jsonrpc: '2.0',
    id: 3,
    method: 'tools/call',
    params: {
      name: 'prompt-cache-token-audit',
      arguments: {
        modelTier: 'claude-sonnet',
        runs: [{ inputTokens: 10000, cacheReadTokens: 90000, outputTokens: 1200 }],
      },
    },
  }, { ppeBilling: billing });
  const parsed = JSON.parse(callRes.result.content[0].text);
  assert.equal(parsed.verdict, 'OPTIMIZED');
  assert.deepEqual(billed, ['prompt-cache-token-audit']);
});
