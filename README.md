[![Listed in ToolIndex](https://toolindex.org/badges/toolindex.svg)](https://toolindex.org/)

# MCP Security, Secret Leak & Prompt Cache Token Auditor (`mcp-security-token-auditor`)

> **Free Sample ($0+ PWYW) + $9 1-Click Starter Pack**: Grab the free [$0+ Freelance Billing & Scope Shield Notion OS (Gumroad)](https://9062378722276.gumroad.com/l/2027-freelance-billing-scope-shield-notion-os?utm_source=github_readme) or unlock the full [$9 Founder Quick-Start Compliance Starter Pack (Creem)](https://www.creem.io/product/prod_4PLpRylHKkJvatLkeJQiUX?utm_source=github_readme).

<!-- TOP_CHECKOUT_BAR_V1 -->
> **Try Live in 3 Seconds (Zero Login Edge API):** `curl -sS https://einvoice-api.tryouraitools.com/health` | [Enterprise MCP Security Vaults](https://tryouraitools.com/kit/?utm_source=github&utm_medium=readme_top&utm_campaign=mcp-security-token-auditor)
> **1-Click Pro Upgrades (Instant Creem Checkout):** [**$9 Starter Pack (DK0)**](https://www.creem.io/product/prod_4PLpRylHKkJvatLkeJQiUX) | [**$99 Enterprise Agentic & MCP Security Kit**](https://www.creem.io/product/prod_16fw24nO1tRqg2yCgnfcBs) | [**$499/yr Agency Pro (All Vaults + Scale API)**](https://www.creem.io/product/prod_2F40OK7wnPEyt60UpleMal)
<!-- /TOP_CHECKOUT_BAR_V1 -->


[![Glama MCP Server](https://glama.ai/mcp/servers/xiaomo945/mcp-security-token-auditor/badges/score.svg)](https://glama.ai/mcp/servers/xiaomo945/mcp-security-token-auditor)

> 🔍 **Glama MCP Listing & Inspector**: Browse tool schemas, inspect quality checks, or test live via [Glama MCP Inspector](https://glama.ai/mcp/inspector) on [https://glama.ai/mcp/servers/xiaomo945/mcp-security-token-auditor](https://glama.ai/mcp/servers/xiaomo945/mcp-security-token-auditor).

## Hosted Cloud MCP Gateway (20 Free Daily Calls, Zero Signup)

Test **Streamable-HTTP MCP** least-privilege linting, secret-leak scanning, and Prompt Cache Token FinOps directly in Cursor, Claude Desktop, Windsurf, or CI/CD with zero local setup.

- **Hosted MCP Endpoint**: `https://secops-api.tryouraitools.com/mcp` (**20 free daily calls, no API key required**)
- **Discovery & OpenAPI 3.1**: [`/`](https://secops-api.tryouraitools.com/) | [`/openapi.json`](https://secops-api.tryouraitools.com/openapi.json) | [`/.well-known/mcp.json`](https://secops-api.tryouraitools.com/.well-known/mcp.json)

### 10-Second Zero-Signup Test (`curl`)
```bash
curl -sS -X POST "https://secops-api.tryouraitools.com/mcp" \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"prompt-cache-token-audit","arguments":{"modelTier":"claude-opus","runs":[{"inputTokens":100000,"cacheReadTokens":10000,"outputTokens":200}]}}}'
```

### One-Click Cursor / Windsurf / Claude `mcp.json`
```json
{
  "mcpServers": {
    "ai-secops-finops": {
      "url": "https://secops-api.tryouraitools.com/mcp"
    }
  }
}
```
*(Claude Desktop users can connect via `npx -y mcp-remote https://secops-api.tryouraitools.com/mcp`.)*

### Free Daily Trial vs Monthly Subscriptions (Cancel Anytime)
| Plan | Quota | Price | Subscribe |
|---|---|---|---|
| **Free Daily Trial** | 20 calls / day (zero signup) | Free | Call `/mcp` without auth |
| **Pro** | 15,000 calls / mo | `$49/mo` | [Subscribe Pro ($49/mo)](https://www.creem.io/product/prod_3jJIDneSqoc7ERfdSgDAFw) |
| **Team** | 75,000 calls / mo | `$149/mo` | [Subscribe Team ($149/mo)](https://www.creem.io/product/prod_4TKWHkF3ryFThf6vxej1kP) |
| **Enterprise** | 250,000 calls / mo | `$299/mo` | [Subscribe Enterprise ($299/mo)](https://www.creem.io/product/prod_32AOrjTaBlAj2j7T4cOAmM) |

---

Zero-trust **Apify Pay-Per-Event (PPE)** Actor & **Model Context Protocol (MCP)** server (`mcpReady: true`) built for **Claude Code**, **Claude Desktop**, **Cursor**, and multi-agent engineering teams.

- ⚡ **3-Second Quickstart (Free Remote MCP or Local Stdio)**: `npx -y mcp-remote https://mcp.apify.com/?actors=flyinghippo/mcp-security-token-auditor` · Local: `git clone https://github.com/xiaomo945/mcp-security-token-auditor && node src/main.mjs --mcp-stdio`
- 🌐 **Free 60s Browser Companion**: [PromptVault Token Optimizer](https://tryouraitools.com/tools/promptvault/?utm_source=github&utm_medium=readme&utm_campaign=mcp_security_token_auditor) · [Compliance & Security Hub](https://tryouraitools.com/kit/?utm_source=github&utm_medium=readme&utm_campaign=mcp_security_token_auditor)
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

- **Free Zero-Upload Local Prompt & Agent Tools**: https://tryouraitools.com/tools/promptvault/?utm_source=github&utm_medium=readme&utm_campaign=mcp_security_token_auditor
- **Free 1-Page AI Coding Rules & MCP Security Checklist (Gist)**: https://gist.github.com/xiaomo945/8247a784a282a3f4110a50edad7a7390
- **Free 1-Page 2027 B2B Micro-SaaS Security & SOC 2 Readiness Checklist (Gist)**: https://gist.github.com/xiaomo945/011611efb55320887d0dc8bdb3c17bcc
- **All 10 Free 2027 Compliance & Security Checklists (Master Index Gist)**: https://gist.github.com/xiaomo945/1f9313d6413dcced0ee33b0f5e3bfce5
- **Free 1-Page 2027 B2B MSA, DPA & Mutual NDA Redline Playbook (Gist)**: https://gist.github.com/xiaomo945/27e3193075a6d0919eeba53def9fef93
- **Compliance & Agent Engineering Guides**: https://tryouraitools.com/guides/?utm_source=github&utm_medium=readme&utm_campaign=mcp_security_token_auditor
- **Enterprise Agentic Ops & MCP Security Kit ($99) & $49 Token Cost Guardrail Kit**: https://tryouraitools.com/kit/?utm_source=github&utm_medium=readme&utm_campaign=mcp_security_token_auditor

## Run Automated Tests

```bash
npm test
```

## 2027 Empirical Benchmark: MCP Schema Token Tax & Cache Invalidation (n=32 npm MCP Servers)
- **Full Interactive Report (TryOurAITools)**: [https://tryouraitools.com/research/mcp-schema-token-tax-benchmark-2027/](https://tryouraitools.com/research/mcp-schema-token-tax-benchmark-2027/?utm_source=github&utm_medium=readme&utm_campaign=reportB_mcp_tax)
- **Open Sanitized CSV & SVGs (GitHub Gist)**: [https://gist.github.com/xiaomo945/2844672bc7b16f9b1f8c8e3eaef50a71](https://gist.github.com/xiaomo945/2844672bc7b16f9b1f8c8e3eaef50a71)

### Free Q1 Quick-Check Gist
- **Google Feb 1 Workspace AI Addendum & MCP Security Checklist (DP-21)**: https://gist.github.com/xiaomo945/c5bf5bab72e149e284b41a029434e1de
- **Offline Compliance Kit (Gumroad Mirror)**: [DP-21 Google Workspace AI & MCP Security Pack ($39/$129)](https://9062378722276.gumroad.com/l/2027-google-workspace-ai-mcp-security-pack?utm_source=github_readme)

### Empirical Research: 2027 Retail & DTC DMARC/BIMI Email Spoofing Audit (#34)
- **Full Empirical Report**: [2027 Retail & DTC DMARC/BIMI Email Spoofing Audit](https://tryouraitools.com/research/retail-dtc-dmarc-bimi-email-spoofing-audit-2027/) (40.4% of Shopify/DTC stores lack enforced DMARC vs 4.3% for Mass Retail, creating a 9.3x brand-spoofing exposure gap)

### Empirical Research: 2027 Retail & DTC DNSSEC, CAA & IPv6 Security Audit (#40)
- **Full Empirical Report**: [2027 Retail & DTC DNSSEC, CAA & IPv6 Infrastructure Audit](https://tryouraitools.com/research/retail-dtc-dns-caa-dnssec-ipv6-audit-2027/) (96.0% of retail and DTC domains lack DNSSEC including 0/46 US Mass Retail, 93.2% of Shopify/DTC stores omit CAA records, and 14.7% still run authoritative DNS on GoDaddy)
- **MIT Companion Dataset & Gist**: [GitHub Gist Raw Benchmark Summary](https://gist.github.com/xiaomo945/f0ee6f9d9feadf8bd086e9954da2f241)

### Empirical Research: 2027 Retail & DTC /.well-known/ Apple Pay, Mobile Links & security.txt Audit (#44)
- **Full Empirical Report**: [2027 Retail & DTC /.well-known/ Apple Pay & Security Audit](https://tryouraitools.com/research/retail-dtc-well-known-apple-pay-mobile-security-audit-2027/) (Crawl of 150 retail/DTC brands: 81.6% / 40 of 49 Shopify/DTC stores configure Apple Pay verification vs only 2.0% / 1 of 49 with valid `security.txt` - a 40x deficit - while iOS Universal Links at 49.0% outpace Android App Links at 4.1% by 12x)
- **MIT Companion Dataset & Gist**: [GitHub Gist Raw Benchmark Summary](https://gist.github.com/xiaomo945/ec250e57536195ee7576bb0150909c9d)

### Empirical Research: 2027 Retail & DTC Outbound Email, Klaviyo DKIM & SPF 10-Lookup Audit (#48)
- **Full Empirical Report**: [2027 Retail & DTC Klaviyo DKIM & SPF Lookup Audit](https://tryouraitools.com/research/retail-dtc-outbound-email-klaviyo-spf-lookup-audit-2027/) (Recursive DoH SPF and DKIM audit of 150 retail and DTC domains: 6.7% / 10 of 150 up to 18 lookups trigger RFC 7208 SPF PermError, 26.0% / 39 of 150 sit at or above 8 lookups including 34.1% of US Retail, while 56.8% of Shopify/DTC stores deploy Klaviyo DKIM and 75.0% route via SendGrid)
- **MIT Companion Dataset & Gist**: [GitHub Gist Raw Benchmark Summary](https://gist.github.com/xiaomo945/599a41a5c2672ee900d190597bb3ed3f)
