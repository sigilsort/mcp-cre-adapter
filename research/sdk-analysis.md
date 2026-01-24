# CRE SDK Analysis

**Date:** 2026-01-23
**Source:** demo-workflow/main.ts

## Core Capabilities Identified

### 1. HTTPClient
```typescript
const httpCapability = new HTTPClient()
httpCapability.sendRequest(
  runtime,
  fetchFunction,           // User-defined fetch logic
  ConsensusAggregation     // How to aggregate results across nodes
)(config).result()
```
- Fetches external data with DON consensus
- Aggregation via `ConsensusAggregationByFields` (e.g., median)

### 2. EVMClient
```typescript
const evmClient = new EVMClient(chainSelector)

// Read from chain
evmClient.callContract(runtime, {
  call: encodeCallMsg({ from, to, data }),
  blockNumber: LAST_FINALIZED_BLOCK_NUMBER
}).result()

// Write to chain (with consensus report)
evmClient.writeReport(runtime, {
  receiver: contractAddress,
  report: reportResponse,
  gasConfig: { gasLimit }
}).result()
```

### 3. CronCapability
```typescript
const cronTrigger = new CronCapability()
cronTrigger.trigger({ schedule: "*/10 * * * *" })
```

### 4. Log Trigger (Event-based)
```typescript
evmClient.logTrigger({ addresses: [contractAddress] })
```

### 5. Runtime Methods
```typescript
runtime.log(message)          // Logging
runtime.config                // Access config
runtime.report({              // Generate consensus report
  encodedPayload,
  encoderName: 'evm',
  signingAlgo: 'ecdsa',
  hashingAlgo: 'keccak256'
})
```

## Handler Pattern
```typescript
handler(trigger, callback)

// Example:
handler(
  cronTrigger.trigger({ schedule }),
  (runtime, payload) => { /* business logic */ }
)
```

## Key Dependencies
- `viem` - ABI encoding/decoding
- `zod` - Config schema validation
- `@chainlink/cre-sdk` - Core SDK

## MCP Tool Mapping

| CRE Capability | MCP Tool | Description |
|---------------|----------|-------------|
| HTTPClient.sendRequest | `cre_fetch` | HTTP with consensus |
| EVMClient.callContract | `cre_read` | Read contract state |
| EVMClient.writeReport | `cre_write` | Write with signed report |
| runtime.report | `cre_consensus` | Generate consensus report |
| CronCapability | `cre_schedule` | Register cron workflow |
| logTrigger | `cre_watch` | Watch for events |

## Insight: Simulation vs Deployment

Simulation runs locally and makes real calls but doesn't deploy to DON.
For MCP adapter, we can:
1. Use simulation mode for testing/dev
2. Deploy proxy workflows for production

## Next Steps
1. Design MCP server structure
2. Implement tool handlers that wrap SDK calls
3. Handle auth/wallet management
4. Test with simulation first
