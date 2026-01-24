# MCP-CRE Adapter

Bridge between Model Context Protocol (MCP) and Chainlink Runtime Environment (CRE).

**Status:** 🟢 Working Prototype | Grant Application Ready

## What This Does

Enable any MCP-compatible AI agent to interact with Chainlink services through a standard MCP server:

- **Read Chainlink price feeds** (ETH/USD, BTC/USD, etc.) ✅ Working
- **Fetch external APIs** (with CRE consensus in production) ✅ Working
- **Read smart contracts** on Ethereum, Arbitrum, Polygon, etc. ✅ Working
- **Write contracts** (requires CRE deployment) 🔶 Stubbed
- **CCIP cross-chain messaging** (requires CRE deployment) 🔶 Stubbed

## Quick Start

```bash
cd mcp-server
npm install
npm run build
npm start
```

### Test It

```bash
# In mcp-server directory
echo '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"cre_data_feed","arguments":{"feed":"ETH/USD"}}}' | node dist/index.js
```

## MCP Tools

| Tool | Status | Description |
|------|--------|-------------|
| `cre_data_feed` | ✅ Working | Read Chainlink price feeds |
| `cre_list_feeds` | ✅ Working | List available price feeds |
| `cre_fetch` | ✅ Working | Fetch external APIs |
| `cre_read_contract` | ✅ Working | Read any smart contract |
| `cre_write_contract` | 🔶 Stubbed | Requires CRE deployment |
| `cre_ccip_send` | 🔶 Stubbed | Requires CRE deployment |
| `cre_workflow_status` | 🔶 Stubbed | Requires CRE API |

## Supported Chains

- Ethereum Mainnet
- Ethereum Sepolia (testnet)
- Arbitrum
- Optimism
- Polygon
- Base

## Example: Read ETH Price

```typescript
// Via MCP tool call
{
  "name": "cre_data_feed",
  "arguments": {
    "feed": "ETH/USD",
    "chain": "ethereum"
  }
}

// Returns:
{
  "feed": "ETH/USD",
  "price": "2960.24968957",
  "decimals": 8,
  "updatedAt": "2026-01-24T04:23:59.000Z"
}
```

## Project Structure

```
mcp-cre-adapter/
├── mcp-server/           # MCP server (working!)
│   └── src/index.ts      # Main implementation
├── mcp-cre-adapter/      # CRE workflow examples
├── research/             # SDK analysis, capability mapping
└── grant-application.md  # Chainlink grant proposal
```

## What's Real vs What's Stubbed

### ✅ Real (working now)

1. **Price Feeds**: Reads directly from Chainlink Aggregator V3 contracts
2. **HTTP Fetch**: Uses native fetch (in CRE production, DON consensus)
3. **Contract Reads**: Uses viem to call any view function

### 🔶 Stubbed (needs CRE deployment)

1. **Contract Writes**: Requires DON consensus reports, wallet config
2. **CCIP**: Requires CCIP Router interaction, fee handling
3. **Workflow Status**: Requires CRE API authentication

The stubbed functions return helpful error messages explaining what's needed.

## Why CRE?

The Chainlink Runtime Environment (CRE) enables:

- **Decentralized execution**: Code runs on DON nodes with consensus
- **Secure external data**: HTTP fetches verified by multiple nodes
- **Cross-chain**: Built-in CCIP support
- **Automation**: Cron and event-based triggers

For full CRE integration, request Early Access at [cre.chain.link](https://cre.chain.link).

## Links

- [Grant Application](./grant-application.md)
- [CRE Documentation](https://docs.chain.link/cre)
- [MCP Specification](https://modelcontextprotocol.io)
- [Chainlink Price Feeds](https://docs.chain.link/data-feeds/price-feeds/addresses)

## License

MIT
