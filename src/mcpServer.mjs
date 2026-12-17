import http from 'node:http';
import readline from 'node:readline';
import { lintMcpLeastPrivilege } from './mcpLeastPrivilegeLint.mjs';
import { auditPromptCacheAndTokens } from './promptCacheAudit.mjs';
import { runSecretLeakScan } from './secretLeakScan.mjs';

export const MCP_TOOLS = [
  {
    name: 'mcp-least-privilege-lint',
    description: 'Audit mcp.json and tool schemas for broad filesystem/shell scope, hardcoded env secrets, unpinned npx packages, HTTP transport exposure, and static tool-schema token bloat.',
    inputSchema: {
      type: 'object',
      properties: {
        mcpServers: { type: 'object' },
        toolSchemas: { type: 'array', items: { type: 'object' } },
      },
    },
  },
  {
    name: 'secret-leak-scan',
    description: 'Scan configs, logs, or JSON payloads for leaked API keys, tokens, DB credentials, and PEM keys while outputting strictly redacted SHA-256 previews.',
    inputSchema: {
      type: 'object',
      properties: {
        content: { type: 'string' },
      },
      required: ['content'],
    },
  },
  {
    name: 'prompt-cache-token-audit',
    description: 'Calculate prompt cache hit ratio, avoidable uncached USD waste, model-tier routing opportunities, and volatile prefix invalidations for Claude Code / Cursor agent workflows.',
    inputSchema: {
      type: 'object',
      properties: {
        modelTier: { type: 'string' },
        runs: { type: 'array', items: { type: 'object' } },
        systemPrompts: { type: 'array', items: { type: 'string' } },
      },
    },
  },
];

export async function handleMcpJsonRpc(request, { ppeBilling = null } = {}) {
  if (!request || typeof request !== 'object') {
    return { jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Invalid JSON-RPC request' } };
  }
  const id = request.id ?? null;
  const method = request.method;

  if (method === 'initialize') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: '2024-11-05',
        serverInfo: { name: 'mcp-security-token-auditor', version: '1.0.0' },
        capabilities: { tools: {} },
      },
    };
  }

  if (method === 'notifications/initialized') {
    return null;
  }

  if (method === 'tools/list') {
    return {
      jsonrpc: '2.0',
      id,
      result: { tools: MCP_TOOLS },
    };
  }

  if (method === 'tools/call') {
    const toolName = request.params?.name;
    const args = request.params?.arguments || {};

    if (!['mcp-least-privilege-lint', 'secret-leak-scan', 'prompt-cache-token-audit'].includes(toolName)) {
      return { jsonrpc: '2.0', id, error: { code: -32601, message: `Unknown MCP tool: ${toolName}` } };
    }

    if (ppeBilling) {
      const charge = await ppeBilling.charge(toolName, 1);
      if (charge.eventChargeLimitReached) {
        return {
          jsonrpc: '2.0',
          id,
          result: {
            isError: true,
            content: [{ type: 'text', text: JSON.stringify({ error: 'APIFY_PPE_CHARGE_LIMIT_REACHED', billing: ppeBilling.getSummary() }) }],
          },
        };
      }
    }

    let output;
    if (toolName === 'mcp-least-privilege-lint') output = lintMcpLeastPrivilege(args);
    else if (toolName === 'secret-leak-scan') output = runSecretLeakScan(args);
    else output = auditPromptCacheAndTokens(args);

    return {
      jsonrpc: '2.0',
      id,
      result: {
        content: [{ type: 'text', text: JSON.stringify(output, null, 2) }],
        isError: false,
      },
    };
  }

  return { jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } };
}

export function startMcpStdioServer({ ppeBilling = null } = {}) {
  const rl = readline.createInterface({ input: process.stdin, terminal: false });
  rl.on('line', async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const req = JSON.parse(trimmed);
      const res = await handleMcpJsonRpc(req, { ppeBilling });
      if (res) process.stdout.write(JSON.stringify(res) + '\n');
    } catch (err) {
      process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: err.message } }) + '\n');
    }
  });
  return rl;
}

export function createMcpHttpServer({ ppeBilling = null } = {}) {
  return http.createServer(async (req, res) => {
    if (req.method === 'GET' && (req.url === '/' || req.url === '/health')) {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, actor: 'mcp-security-token-auditor', mcpReady: true, tools: MCP_TOOLS.map((t) => t.name) }));
      return;
    }
    if (req.method === 'POST' && req.url?.startsWith('/mcp')) {
      const chunks = [];
      for await (const ch of req) chunks.push(ch);
      try {
        const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        const rpcRes = await handleMcpJsonRpc(body, { ppeBilling });
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(rpcRes ? JSON.stringify(rpcRes) : '');
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: err.message } }));
      }
      return;
    }
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not found' }));
  });
}
