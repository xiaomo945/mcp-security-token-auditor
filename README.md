# MCP Security, Secret Leak & Prompt Cache Token Auditor (`mcp-security-token-auditor`)

[![Glama MCP Server](https://glama.ai/mcp/servers/xiaomo945/mcp-security-token-auditor/badges/score.svg)](https://glama.ai/mcp/servers/xiaomo945/mcp-security-token-auditor)

> 🔍 **Glama MCP Listing & Inspector**: Browse tool schemas, inspect quality checks, or test live via [Glama MCP Inspector](https://glama.ai/mcp/inspector) on [https://glama.ai/mcp/servers/xiaomo945/mcp-security-token-auditor](https://glama.ai/mcp/servers/xiaomo945/mcp-security-token-auditor).

Zero-trust **Apify Pay-Per-Event (PPE)** Actor & **Model Context Protocol (MCP)** server (`mcpReady: true`) built for **Claude Code**, **Claude Desktop**, **Cursor**, and multi-agent engineering teams.

## Choose how to run it

- **Local stdio** — Run the MIT-licensed code with Node.js 18 or later. No hosted purchase is required.
- **Hosted MCP** — [Apify Store](https://apify.com/flyinghippo/mcp-security-token-auditor) charges per event. The listed startup event is $0.0005 and individual audit events are $0.005–$0.008. Check the table below before connecting.
- **Optional offline kits** — [Token Cost Guardrail Kit ($49)](https://9062378722276.gumroad.com/l/claude-code-token-cost-guardrail-kit) or [Enterprise MCP Security Kit ($99)](https://9062378722276.gumroad.com/l/enterprise-agentic-ops-mcp-security-kit). Neither is required to run the local server.

### Local quickstart

```bash
git clone https://github.com/xiaomo945/mcp-security-token-auditor
cd mcp-security-token-auditor
node src/main.mjs --mcp-stdio
```

Use the [PromptVault Token Optimizer](https://tryouraitools.com/tools/promptvault/) for a browser-based estimate.

## Pay-Per-Event Pricing & MCP Tools

| Tool / PPE Event | Price (USD) | Audit Output |
|---|---|---|
| `actor-start` | `$0.0005` | Actor startup / MCP session init |
| `mcp-least-privilege-lint` | `$0.005` | Flags wildcard root FS mounts (`/` / `C:\`), hardcoded `env` secrets, unpinned `npx -y`, non-TLS remote MCP URLs, permissive schemas, tool-poisoning signals, and static tool-definition token bloat (`>4,000 tokens/turn`) |
| `secret-leak-scan` | `$0.006` | Scans configs, logs, or tool payloads for Anthropic/OpenAI/GitHub/AWS/Google/DB/PEM credentials and returns strictly masked SHA-256 digests (`sk-ant***REDACTED***`) |
| `prompt-cache-token-audit` | `$0.008` | Computes prompt cache hit ratio (`cacheRead / (input + cacheRead)`), avoidable uncached USD waste, volatile timestamp prefix invalidations, and Claude Opus -> Sonnet/Haiku routing wins |

## Quick Install in Claude Code / Claude Desktop / Cursor (`mcp.json`)

For hosted usage, the following configuration connects to the metered Apify endpoint. Use the local quickstart above to run without hosted charges.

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

## Related resources

- **Free Zero-Upload Local Prompt & Agent Tools**: https://tryouraitools.com/tools/promptvault/
- **Free 1-Page AI Coding Rules & MCP Security Checklist (Gist)**: https://gist.github.com/xiaomo945/8247a784a282a3f4110a50edad7a7390
- **Compliance & Agent Engineering Guides**: https://tryouraitools.com/guides/
- **Product catalog**: https://tryouraitools.com/kit/

## Run Automated Tests

```bash
npm test
```
