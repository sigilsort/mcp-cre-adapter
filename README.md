# MCP-CRE Adapter

Bridge between Model Context Protocol (MCP) and Chainlink Runtime Environment (CRE).

**Status:** 🟢 Prototype Built | Grant Application Ready

## Goal

Enable any MCP-compatible AI agent to interact with Chainlink services (oracles, CCIP, automation) through a standard MCP server.

## Project Structure

```
mcp-cre-adapter/
├── mcp-server/          # MCP server (compiles, runs)
├── mcp-cre-adapter/     # CRE demo workflow (tested)
├── research/            # SDK analysis, capability mapping
└── grant-application.md # Chainlink grant proposal
```

## Links

- [Grant Application](./grant-application.md)
- [CRE Documentation](https://docs.chain.link/cre)
- [CRE Portal](https://cre.chain.link)
- [MCP Specification](https://modelcontextprotocol.io)

## Quick Facts

- CRE SDK: TypeScript and Go
- CRE compiles workflows to WASM
- CRE uses trigger-and-callback model
- Deploy requires Early Access (request at cre.chain.link)
- Simulation available now without approval

## Progress

- [x] Create CRE account (sigilsort@proton.me)
- [x] Install CRE CLI (v1.0.6)
- [x] Run demo workflow (proof-of-reserves simulation)
- [x] Analyze SDK patterns (6 capabilities identified)
- [x] Build MCP server skeleton (compiles, tools defined)
- [ ] Integrate CRE SDK into MCP handlers
- [ ] Test end-to-end with Claude
- [ ] Submit grant application
- [ ] Publish to npm
