# MCP-CRE Adapter

MCP server that exposes Chainlink Runtime Environment (CRE) capabilities to AI agents.

## Status

🚧 **Early Development** - Tool interfaces defined, CRE SDK integration in progress.

## Tools

| Tool | Description |
|------|-------------|
| `cre_data_feed` | Read Chainlink price feeds with DON consensus |
| `cre_fetch` | HTTP fetch with multi-node consensus |
| `cre_read_contract` | Read from smart contracts on any supported chain |
| `cre_write_contract` | Write to contracts with signed consensus report |
| `cre_ccip_send` | Cross-chain messaging via CCIP |
| `cre_workflow_status` | Check deployed workflow status |

## Installation

```bash
npm install
npm run build
```

## Usage

```bash
# Run as MCP server (stdio transport)
npm start

# Or for development
npm run dev
```

## Configuration

Create a `.env` file:

```env
CRE_API_KEY=your_cre_api_key
CRE_WALLET_KEY=your_wallet_private_key
```

## Architecture

```
┌─────────────┐     MCP Protocol     ┌─────────────┐     CRE SDK     ┌─────────────┐
│  AI Agent   │◄───────────────────►│ MCP-CRE     │◄───────────────►│  Chainlink  │
│  (Claude)   │     (JSON-RPC)       │  Adapter    │                 │     DON     │
└─────────────┘                      └─────────────┘                 └─────────────┘
```

## License

MIT

## Author

Max Chen <sigilsort@proton.me>
