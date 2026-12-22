# MCP Security, Secret Leak & Prompt Cache Token Auditor (`mcp-security-token-auditor`)

[![Glama MCP Server](https://glama.ai/mcp/servers/xiaomo945/mcp-security-token-auditor/badges/score.svg)](https://glama.ai/mcp/servers/xiaomo945/mcp-security-token-auditor)

> 🔍 **Glama MCP Listing & Inspector**: Browse tool schemas, inspect quality checks, or test live via [Glama MCP Inspector](https://glama.ai/mcp/inspector) on [https://glama.ai/mcp/servers/xiaomo945/mcp-security-token-auditor](https://glama.ai/mcp/servers/xiaomo945/mcp-security-token-auditor).

Zero-trust **Apify Pay-Per-Event (PPE)** Actor & **Model Context Protocol (MCP)** server (`mcpReady: true`) built for **Claude Code**, **Claude Desktop**, **Cursor**, and multi-agent engineering teams.

- ⚡ **3-Second Quickstart (Free Remote MCP or Local Stdio)**: `npx -y mcp-remote https://mcp.apify.com/?actors=flyinghippo/mcp-security-token-auditor` · Local: `git clone https://github.com/xiaomo945/mcp-security-token-auditor && node src/main.mjs --mcp-stdio`
- 🌐 **Free 60s Browser Companion**: [PromptVault Token Optimizer](https://tryouraitools.com/tools/promptvault/) · [Compliance & Security Hub](https://tryouraitools.com/kit/)
- 🔌 **Hosted Apify PPE & Offline Pro Upgrades**: [Apify Store (`$0.005–$0.008`/audit)](https://apify.com/flyinghippo/mcp-security-token-auditor) · [Token Cost Guardrail Kit (`$49`)](https://9062378722276.gumroad.com/l/claude-code-token-cost-guardrail-kit) · [Enterprise MCP Security Kit (`$99`)](https://9062378722276.gumroad.com/l/enterprise-agentic-ops-mcp-security-kit) · [BP1 All-Access Suite (`$149` Creem)](https://www.creem.io/product/prod_4IW32tBICwiOF5P6j1QdEG)

## Pay-Per-Event Pricing & MCP Tools

| Tool / PPE Event | Price (USD) | Audit Output |
|---|---|---|
| `actor-start` | `$0.0005` | Actor startup / MCP session init |
| `mcp-least-privilege-lint` | `$0.005` | Flags wildcard root FS mounts (`/` / `C:\`), hardcoded `env` secrets, unpinned `npx -y`, non-TLS remote MCP URLs, permissive schemas, tool-poisoning signals, and static tool-definition token bloat (`>4,000 tokens/turn`) |
| `secret-leak-scan` | `$0.006` | Scans configs, logs, or tool payloads for Anthropic/OpenAI/GitHub/AWS/Google/DB/PEM credentials and returns strictly masked SHA-256 digests (`sk-ant***REDACTED***`) |
| `prompt-cache-token-audit` | `$0.008` | Computes prompt cache hit ratio (`cacheRead / (input + cacheRead)`), avoidable uncached USD waste, volatile timestamp prefix invalidations, and Claude Opus -> Sonnet/Haiku routing wins |

## Quick Install in Claude Code / Claude Desktop / Cursor (`mcp.json`)

Connect directly over Apify Standby MCP or run the local stdio server:

```json
{
  "mcpServers": {
    "mcp-security-token-auditor": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://mcp.apify.com/?actors=flyinghippo/mcp-security-token-auditor"]
    }
  }
}
```

Or run locally via stdio without cloud upload:

```bash
node src/main.mjs --mcp-stdio
```

## Upgrade to Full Offline Enterprise Security & Guardrail Kits

- **Free Zero-Upload Local Prompt & Agent Tools**: https://tryouraitools.com/tools/promptvault/
- **Free 1-Page AI Coding Rules & MCP Security Checklist (Gist)**: https://gist.github.com/xiaomo945/8247a784a282a3f4110a50edad7a7390
- **Free 1-Page 2027 B2B Micro-SaaS Security & SOC 2 Readiness Checklist (Gist)**: https://gist.github.com/xiaomo945/011611efb55320887d0dc8bdb3c17bcc
- **Compliance & Agent Engineering Guides**: https://tryouraitools.com/guides/
- **Enterprise Agentic Ops & MCP Security Kit ($99) & $49 Token Cost Guardrail Kit**: https://tryouraitools.com/kit/

## Run Automated Tests

```bash
npm test
```
