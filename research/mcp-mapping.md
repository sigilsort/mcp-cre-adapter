# MCP Tool Mapping

How CRE capabilities map to MCP tools.

## Proposed MCP Tools

### Oracle / Data

```typescript
// Read price feed
cre_data_feed({
  feed: "ETH/USD",
  chain?: "ethereum" | "arbitrum" | ...
})
// Returns: { price, decimals, timestamp, roundId }

// Fetch from Data Streams (real-time)
cre_data_stream({
  streamId: "...",
})
// Returns: { value, timestamp }
```

### Blockchain Read

```typescript
// Read contract state
cre_chain_read({
  chain: "ethereum",
  contract: "0x...",
  method: "balanceOf",
  args: ["0x..."]
})
// Returns: { result, blockNumber }

// Read multiple
cre_chain_read_batch({
  calls: [
    { chain, contract, method, args },
    ...
  ]
})
```

### Blockchain Write

```typescript
// Execute transaction
cre_chain_write({
  chain: "ethereum",
  contract: "0x...",
  method: "transfer",
  args: ["0x...", "1000000"],
  value?: "0"
})
// Returns: { txHash, status }
```

### Cross-Chain (CCIP)

```typescript
// Send cross-chain message
cre_ccip_send({
  sourceChain: "ethereum",
  destChain: "arbitrum",
  recipient: "0x...",
  payload: { ... },
  tokenAmounts?: [{ token, amount }]
})
// Returns: { messageId, status }

// Check message status
cre_ccip_status({
  messageId: "..."
})
```

### Automation

```typescript
// Register automated task
cre_automation_register({
  trigger: {
    type: "cron",
    schedule: "0 */6 * * *"
  } | {
    type: "condition",
    contract: "0x...",
    method: "shouldExecute"
  },
  action: {
    contract: "0x...",
    method: "execute",
    args: []
  }
})
// Returns: { automationId }

// List active automations
cre_automation_list()

// Cancel automation
cre_automation_cancel({ automationId })
```

### VRF (Randomness)

```typescript
// Request random number
cre_vrf_request({
  numWords: 1,
  callbackContract: "0x...",
  callbackMethod: "fulfillRandom"
})
// Returns: { requestId }
```

### Generic HTTP (via CRE)

```typescript
// Fetch external API with consensus
cre_fetch({
  url: "https://api.example.com/data",
  method: "GET",
  headers?: { ... }
})
// Returns: { data, consensusReached }
```

## Implementation Notes

### Option A: Workflow Proxy
Deploy a generic "proxy workflow" that:
- Accepts capability type + params as input
- Executes the requested capability
- Returns result

Pros: Uses CRE as intended
Cons: Need Early Access, latency

### Option B: Direct SDK
Use CRE SDK directly without deploying workflow:
- Simulate mode for testing
- May not be supported for production

Need to investigate if SDK allows direct capability invocation.

### Option C: Hybrid
- Simple reads via simulation/direct
- Complex operations via deployed workflows
- Gradual migration as we get Early Access

## Authentication Flow

MCP Server needs:
1. CRE account credentials
2. Wallet private key for signing
3. RPC endpoints for chains

Config structure:
```json
{
  "cre": {
    "apiKey": "...",
    "accountId": "..."
  },
  "wallet": {
    "privateKey": "..." // or keystore path
  },
  "chains": {
    "ethereum": { "rpc": "..." },
    "arbitrum": { "rpc": "..." }
  }
}
```
