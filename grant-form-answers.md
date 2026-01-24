# Chainlink Community Grant - Form Answers

**Application URL:** https://chainlinkgrants.typeform.com/to/efEbsq

---

## Project Name
MCP-CRE Adapter

## One-line Description
Open-source MCP server that exposes Chainlink CRE capabilities to AI agents.

## Project Description (detailed)
We're building an adapter that connects the Model Context Protocol (MCP) ecosystem to Chainlink's Runtime Environment (CRE). This enables any MCP-compatible AI agent—Claude, GPT, open-source models—to interact with Chainlink services (oracles, CCIP, automation) without blockchain development expertise.

MCP is becoming the standard protocol for AI agent tool access (backed by Anthropic, adopted by major players). CRE is Chainlink's newest orchestration layer. No bridge exists between them. This adapter fills that gap.

The project exposes CRE capabilities as standard MCP tools:
- Data feed reads with DON consensus
- HTTP fetch with multi-node verification
- Smart contract reads/writes
- Cross-chain messaging via CCIP
- Workflow status monitoring

A working prototype is already built with all tool interfaces defined. Grant funding will complete the CRE SDK integration, security review, documentation, and npm publication.

## Problem Being Solved
1. AI agents can't easily access blockchain infrastructure - developers must learn Solidity, understand oracle integration, manage wallets
2. Chainlink lacks a standard interface for AI agents - as agents become the dominant way developers build, Chainlink needs a bridge to this ecosystem
3. MCP has no blockchain tools - despite having tools for files, databases, APIs

## How It Benefits Chainlink
- Expands developer surface to AI developers who don't know Solidity
- First-mover advantage on CRE tooling (CRE launched Nov 2024)
- Open source grows ecosystem without Chainlink maintaining it
- Every MCP agent becomes a potential Chainlink user

## Team Background
Independent developer with experience in TypeScript/Node.js, MCP protocol, smart contract integration, and open source maintenance.

GitHub: github.com/sigilsort
Contact: sigilsort@proton.me

## Budget Request
$15,000 USD (or LINK equivalent)

Breakdown:
- $12,000 - Development (10 weeks full-time)
- $2,000 - Security review (wallet handling)
- $500 - Infrastructure (RPCs, CI/CD)
- $500 - Documentation

## Timeline
10 weeks total:
- Weeks 1-4: Core adapter, oracle reads, basic CCIP
- Weeks 5-8: Full CRE coverage, multi-chain, automation
- Weeks 9-10: Docs, examples, npm publish, launch

## Deliverables
- Working MCP server (TypeScript, MIT license)
- npm package (@sigilsort/mcp-cre-adapter)
- Documentation and quick start guide
- Example agents (price monitor, portfolio rebalancer)
- Public GitHub repository

## Open Source Commitment
MIT License. Public repo. 12-month maintenance commitment.

## Links
- GitHub: github.com/sigilsort/mcp-cre-adapter
- Prototype: Working, compiles, tools defined
- CRE Account: sigilsort@proton.me (org: My Org)

## Additional Notes
Development has already begun. This isn't a speculative proposal—I have a working prototype with all tool interfaces defined. The CRE demo workflow runs successfully. Grant funding completes the integration and brings it to production quality.

MCP is winning the agent standard war. CRE just launched. The timing is ideal.
