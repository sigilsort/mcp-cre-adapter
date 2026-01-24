# Chainlink Community Grant Application
## MCP-CRE Adapter: Bringing AI Agents to Chainlink

**Application URL:** https://chainlinkgrants.typeform.com/to/efEbsq

---

## Project Title
**MCP-CRE Adapter** — Model Context Protocol Integration for Chainlink Runtime Environment

---

## Executive Summary

We're building an open-source adapter that connects the Model Context Protocol (MCP) ecosystem to Chainlink's Runtime Environment (CRE). This enables any MCP-compatible AI agent—Claude, GPT, open-source models—to interact with Chainlink services (oracles, CCIP, Automation) without blockchain development expertise.

**One sentence:** Let AI agents read oracle data, trigger cross-chain actions, and automate on-chain workflows through a standardized protocol.

---

## Problem Statement

1. **AI agents can't easily access blockchain infrastructure.** Developers building AI agents must learn Solidity, understand oracle integration, and manage wallet infrastructure. This creates a barrier to adoption.

2. **Chainlink lacks a standard interface for AI agents.** As AI agents become the dominant way developers build applications, Chainlink needs a bridge to this ecosystem.

3. **MCP is becoming the agent standard, but has no blockchain tools.** MCP has tools for files, databases, APIs—but no native blockchain capabilities. This gap limits what MCP agents can do.

---

## Solution

An MCP server that exposes CRE capabilities as standard MCP tools:

```typescript
// Example MCP tools exposed by the adapter

// Read price feed
mcp_cre_oracle_read({ feed: "ETH/USD" })
// Returns: { price: 3245.67, timestamp: 1706123456, roundId: "..." }

// Trigger cross-chain message via CCIP
mcp_cre_ccip_send({ 
  destChain: "arbitrum", 
  recipient: "0x...", 
  payload: { action: "rebalance" },
  tokenAmount: "1.5 LINK"
})

// Register automation job
mcp_cre_automation_register({
  condition: { type: "cron", schedule: "0 */6 * * *" },
  action: { contract: "0x...", method: "harvest" }
})

// Execute CRE workflow
mcp_cre_workflow_run({ 
  workflowId: "treasury-monitor",
  params: { threshold: 10000 }
})
```

---

## Technical Architecture

```
┌─────────────────┐      MCP Protocol       ┌─────────────────┐
│    AI Agent     │◄──────(JSON-RPC)───────►│   MCP-CRE       │
│  (Any MCP host) │                         │   Adapter       │
└─────────────────┘                         └────────┬────────┘
                                                     │
                                            CRE SDK / RPC
                                                     │
                                            ┌────────▼────────┐
                                            │    Chainlink    │
                                            │  Runtime Env    │
                                            │  ┌───────────┐  │
                                            │  │  Oracles  │  │
                                            │  │   CCIP    │  │
                                            │  │Automation │  │
                                            │  │ Functions │  │
                                            │  └───────────┘  │
                                            └─────────────────┘
```

### Components

1. **MCP Server** (TypeScript)
   - Implements MCP protocol specification
   - Exposes CRE capabilities as MCP tools
   - Handles authentication and wallet management
   - Rate limiting and error handling

2. **CRE Integration Layer**
   - Abstracts CRE SDK complexity
   - Manages transaction signing
   - Handles multi-chain routing

3. **Wallet Manager**
   - Secure key storage
   - Transaction signing
   - Gas estimation and management

4. **Documentation & Examples**
   - Quick start guide
   - Reference implementations
   - Use case tutorials

---

## Deliverables

### Phase 1: Core Adapter (Weeks 1-4)
- [ ] MCP server skeleton with CRE connection
- [ ] Oracle read tools (Data Feeds, Any API)
- [ ] Basic CCIP send/receive
- [ ] Wallet integration (local keystore)
- [ ] Unit tests, CI/CD pipeline

### Phase 2: Full CRE Coverage (Weeks 5-8)
- [ ] Automation registration and management
- [ ] Functions (custom compute)
- [ ] VRF (verifiable randomness)
- [ ] Proof of Reserve
- [ ] Multi-chain support (Ethereum, Arbitrum, Optimism, Polygon, Base)

### Phase 3: Documentation & Launch (Weeks 9-10)
- [ ] Comprehensive documentation
- [ ] Example agents (price monitor, portfolio rebalancer, DAO automation)
- [ ] npm package publication
- [ ] Blog post / tutorial
- [ ] Community outreach

---

## Budget

| Item | Cost | Notes |
|------|------|-------|
| Development (10 weeks) | $12,000 | Solo developer, full-time focus |
| Infrastructure | $500 | Testnet RPCs, CI/CD, hosting |
| Security review | $2,000 | External audit of wallet handling |
| Documentation | $500 | Technical writing, diagrams |
| **Total** | **$15,000** | |

Grant can be paid in LINK or USD equivalent.

---

## Team

**Developer:** Independent developer with experience in:
- TypeScript/Node.js backend development
- MCP protocol and AI agent development
- Smart contract integration
- Open source maintenance

GitHub: [to be added]
Previous work: [to be added]

---

## Why This Matters for Chainlink

1. **Expands developer surface.** Every MCP-compatible agent (millions of developers) can now use Chainlink without learning Solidity.

2. **AI agents are the future interface.** As agents become how developers build, Chainlink needs native agent support. This adapter provides it.

3. **First-mover advantage.** CRE is new. Being the standard MCP bridge establishes Chainlink as the blockchain layer for AI agents before competitors move.

4. **Open source ecosystem play.** MIT-licensed, community-owned. Grows the ecosystem without Chainlink needing to build or maintain it directly.

5. **Minimal risk, high upside.** Small grant, clear deliverables, immediate utility.

---

## Success Metrics

- npm downloads (target: 1,000+ in first 3 months)
- GitHub stars (target: 500+)
- Active integrations (target: 10+ projects using the adapter)
- Developer feedback and contributions

---

## Timeline

| Week | Milestone |
|------|-----------|
| 1-2 | MCP server scaffold, oracle read tools |
| 3-4 | CCIP integration, wallet manager |
| 5-6 | Automation, Functions support |
| 7-8 | Multi-chain, VRF, PoR |
| 9-10 | Docs, examples, launch |

---

## Open Source Commitment

- MIT License
- Public GitHub repository
- Community contributions welcome
- Ongoing maintenance commitment (12 months minimum)

---

## Contact

Email: sigilsort@proton.me
GitHub: [to be created]
Twitter/X: [to be created]

---

## Prototype Status

**Working prototype available:** The MCP server skeleton is built with all tool interfaces defined. CRE SDK integration in progress.

- Repository: github.com/sigilsort/mcp-cre-adapter (to be published)
- Tools implemented: 6 (data feeds, fetch, contract read/write, CCIP, workflow status)
- Compiles and runs on MCP transport
- CRE account created, CLI authenticated, demo workflow tested

This isn't a speculative proposal - development has already begun.

---

## Additional Notes

This adapter specifically targets the intersection of two growing ecosystems:
- **MCP** is becoming the standard protocol for AI agent tool access (backed by Anthropic, adopted by major players)
- **CRE** is Chainlink's newest and most powerful developer interface

The timing is ideal: CRE just launched, MCP adoption is accelerating, and no bridge exists. This grant would fund the creation of critical infrastructure that benefits both ecosystems.

---

*Application prepared January 2026*
