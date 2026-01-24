# CRE Research Notes

**Date:** 2026-01-23
**Source:** https://docs.chain.link/cre

## What is CRE?

Chainlink Runtime Environment - orchestration layer for building "institutional-grade smart contracts" that are:
- Data-connected
- Compliance-ready
- Privacy-preserving
- Interoperable across blockchains and existing systems

## Core Concepts

### Workflows
- Written in Go or TypeScript using CRE SDK
- Compiled to WebAssembly (WASM)
- Deployed via CRE CLI
- Run on Decentralized Oracle Networks (DONs)

### Architecture
```
Workflow DON (orchestrator)
    │
    ├── Monitors triggers
    ├── Coordinates execution
    │
    └── Invokes Capability DONs:
        ├── Data Feeds DON
        ├── CCIP DON
        ├── Chain Read DON
        ├── Chain Write DON
        └── etc.
```

### Trigger-and-Callback Model
```typescript
handler(
  trigger,    // Event that starts execution (cron, HTTP, EVM log, etc.)
  callback    // Function with business logic
)
```

Multiple handlers per workflow allowed.

### Key Terms
- **Workflow:** Compiled WASM binary
- **Handler:** trigger + callback pair
- **Trigger:** Event source (cron, HTTP, EVM log)
- **Callback:** Business logic function
- **Runtime:** Object passed to callback for invoking capabilities
- **Capability:** Decentralized microservice (chain read/write, HTTP fetch, etc.)
- **Workflow DON:** Watches triggers, coordinates workflow
- **Capability DON:** Executes specific capability
- **Consensus:** BFT protocol merging node results

## Available Now

### Build & Simulate (No approval needed)
1. Create account at cre.chain.link
2. Install CRE CLI
3. Build workflows with SDK
4. Simulate locally (makes real API/blockchain calls)

### Deploy (Early Access)
- Request access at cre.chain.link
- Full lifecycle: deploy, activate, pause, update, delete
- Monitoring and debugging via CRE UI

## SDK Reference

TypeScript SDK: `@chainlink/cre-sdk`

```typescript
import { Runner } from "@chainlink/cre-sdk"
import { z } from "zod"

const configSchema = z.object({
  schedule: z.string(),
  apiUrl: z.string(),
})

type Config = z.infer<typeof configSchema>

export async function main() {
  const runner = await Runner.newRunner<Config>({ configSchema })
  await runner.run(initWorkflow)
}
```

## Capabilities (to map to MCP tools)

From docs and blog:
- **chain read** - Read from blockchain
- **chain write** - Write to blockchain
- **fetch API** - HTTP requests to external APIs
- **compute** - Custom computation
- **consensus** - BFT aggregation
- **cron trigger** - Time-based triggers
- **log trigger** - EVM event triggers
- **Data Streams** - Real-time data feeds
- **CCIP** - Cross-chain messaging

## Key Insight for MCP Integration

CRE workflows are:
1. Triggered by events
2. Execute capabilities
3. Return results

MCP tools are:
1. Called by agents
2. Execute actions
3. Return results

**Bridge approach:** MCP server that:
- Exposes CRE capabilities as MCP tools
- Handles the WASM/DON complexity
- Provides synchronous-feeling interface to async CRE operations

## Questions to Resolve

1. Can we call CRE capabilities directly without deploying a full workflow?
2. What's the latency for DON consensus?
3. How does authentication work for the SDK?
4. Can we run a "proxy workflow" that accepts dynamic parameters?
5. What's the cost model?

## Next Research Steps

1. Create CRE account
2. Install CLI: `npm install -g @chainlink/cre-cli` (verify)
3. Run the demo workflow
4. Examine SDK source for capability interfaces
5. Test simulation mode
