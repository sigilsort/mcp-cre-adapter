#!/usr/bin/env node
/**
 * MCP-CRE Adapter
 * 
 * Exposes Chainlink Runtime Environment (CRE) capabilities as MCP tools,
 * enabling AI agents to interact with blockchain oracles, cross-chain
 * messaging, and automation.
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from "@modelcontextprotocol/sdk/types.js";
import { createPublicClient, http, parseAbi, formatUnits, type Address, type Hex } from "viem";
import { mainnet, sepolia, arbitrum, optimism, polygon, base } from "viem/chains";

// ============================================================================
// Chain Configuration
// ============================================================================

const CHAINS: Record<string, { chain: any; rpc: string }> = {
  "ethereum": { chain: mainnet, rpc: "https://eth.llamarpc.com" },
  "ethereum-mainnet": { chain: mainnet, rpc: "https://eth.llamarpc.com" },
  "ethereum-sepolia": { chain: sepolia, rpc: "https://rpc.sepolia.org" },
  "sepolia": { chain: sepolia, rpc: "https://rpc.sepolia.org" },
  "arbitrum": { chain: arbitrum, rpc: "https://arb1.arbitrum.io/rpc" },
  "optimism": { chain: optimism, rpc: "https://mainnet.optimism.io" },
  "polygon": { chain: polygon, rpc: "https://polygon-rpc.com" },
  "base": { chain: base, rpc: "https://mainnet.base.org" },
};

// Chainlink Price Feed Addresses (mainnet and sepolia)
// Full list: https://docs.chain.link/data-feeds/price-feeds/addresses
const PRICE_FEEDS: Record<string, Record<string, Address>> = {
  "ethereum": {
    "ETH/USD": "0x5f4eC3Df9cbd43714FE2740f5E3616155c5b8419",
    "BTC/USD": "0xF4030086522a5bEEa4988F8cA5B36dbC97BeE88c",
    "LINK/USD": "0x2c1d072e956AFFC0D435Cb7AC38EF18d24d9127c",
    "USDC/USD": "0x8fFfFfd4AfB6115b954Bd326cbe7B4BA576818f6",
    "DAI/USD": "0xAed0c38402a5d19df6E4c03F4E2DceD6e29c1ee9",
  },
  "ethereum-mainnet": {
    "ETH/USD": "0x5f4eC3Df9cbd43714FE2740f5E3616155c5b8419",
    "BTC/USD": "0xF4030086522a5bEEa4988F8cA5B36dbC97BeE88c",
    "LINK/USD": "0x2c1d072e956AFFC0D435Cb7AC38EF18d24d9127c",
  },
  "ethereum-sepolia": {
    "ETH/USD": "0x694AA1769357215DE4FAC081bf1f309aDC325306",
    "BTC/USD": "0x1b44F3514812d835EB1BDB0acB33d3fA3351Ee43",
    "LINK/USD": "0xc59E3633BAAC79493d908e63626716e204A45EdF",
  },
  "sepolia": {
    "ETH/USD": "0x694AA1769357215DE4FAC081bf1f309aDC325306",
    "BTC/USD": "0x1b44F3514812d835EB1BDB0acB33d3fA3351Ee43",
    "LINK/USD": "0xc59E3633BAAC79493d908e63626716e204A45EdF",
  },
  "arbitrum": {
    "ETH/USD": "0x639Fe6ab55C921f74e7fac1ee960C0B6293ba612",
    "BTC/USD": "0x6ce185860a4963106506C203335A2910826544e8",
  },
  "polygon": {
    "ETH/USD": "0xF9680D99D6C9589e2a93a78A04A279e509205945",
    "BTC/USD": "0xc907E116054Ad103354f2D350FD2514433D57F6f",
    "MATIC/USD": "0xAB594600376Ec9fD91F8e885dADF0CE036862dE0",
  },
  "base": {
    "ETH/USD": "0x71041dddad3595F9CEd3DcCFBe3D1F4b0a16Bb70",
    "BTC/USD": "0x64c911996D3c6aC71E9b8Bd28f2f4f3dB3A73a3d",
  },
};

// Chainlink Aggregator V3 ABI (minimal for price reads)
const AGGREGATOR_V3_ABI = parseAbi([
  "function latestRoundData() external view returns (uint80 roundId, int256 answer, uint256 startedAt, uint256 updatedAt, uint80 answeredInRound)",
  "function decimals() external view returns (uint8)",
  "function description() external view returns (string)",
]);

// ============================================================================
// Tool Definitions
// ============================================================================

const TOOLS: Tool[] = [
  {
    name: "cre_data_feed",
    description: "Read a Chainlink price feed. Returns the latest price for a trading pair from Chainlink's decentralized oracle network.",
    inputSchema: {
      type: "object",
      properties: {
        feed: {
          type: "string",
          description: "The price feed identifier (e.g., 'ETH/USD', 'BTC/USD', 'LINK/USD')"
        },
        chain: {
          type: "string",
          description: "The chain to read from (default: 'ethereum'). Options: ethereum, ethereum-sepolia, arbitrum, polygon, base",
          default: "ethereum"
        }
      },
      required: ["feed"]
    }
  },
  {
    name: "cre_fetch",
    description: "Fetch data from an external API. In CRE production, multiple DON nodes fetch independently and results are aggregated for consensus.",
    inputSchema: {
      type: "object",
      properties: {
        url: {
          type: "string",
          description: "The URL to fetch"
        },
        method: {
          type: "string",
          enum: ["GET", "POST"],
          default: "GET"
        },
        headers: {
          type: "object",
          description: "Optional HTTP headers"
        },
        body: {
          type: "string",
          description: "Optional request body (for POST)"
        }
      },
      required: ["url"]
    }
  },
  {
    name: "cre_read_contract",
    description: "Read data from a smart contract on any supported chain.",
    inputSchema: {
      type: "object",
      properties: {
        chain: {
          type: "string",
          description: "Chain identifier (e.g., 'ethereum', 'arbitrum', 'optimism', 'polygon', 'base')"
        },
        contract: {
          type: "string",
          description: "Contract address (0x...)"
        },
        abi: {
          type: "array",
          description: "Contract ABI array or single function ABI object"
        },
        functionName: {
          type: "string",
          description: "Function to call"
        },
        args: {
          type: "array",
          description: "Function arguments",
          default: []
        }
      },
      required: ["chain", "contract", "functionName"]
    }
  },
  {
    name: "cre_write_contract",
    description: "Write to a smart contract with DON-signed consensus report. Requires wallet configuration and CRE deployment.",
    inputSchema: {
      type: "object",
      properties: {
        chain: {
          type: "string",
          description: "Chain identifier"
        },
        contract: {
          type: "string",
          description: "Contract address"
        },
        abi: {
          type: "array",
          description: "Contract ABI"
        },
        functionName: {
          type: "string",
          description: "Function to call"
        },
        args: {
          type: "array",
          description: "Function arguments"
        },
        gasLimit: {
          type: "string",
          description: "Gas limit for the transaction"
        }
      },
      required: ["chain", "contract", "functionName"]
    }
  },
  {
    name: "cre_ccip_send",
    description: "Send a cross-chain message via Chainlink CCIP. Requires CRE deployment and CCIP lane configuration.",
    inputSchema: {
      type: "object",
      properties: {
        sourceChain: {
          type: "string",
          description: "Source chain identifier"
        },
        destChain: {
          type: "string",
          description: "Destination chain identifier"
        },
        receiver: {
          type: "string",
          description: "Receiver address on destination chain"
        },
        data: {
          type: "string",
          description: "Message data (hex encoded)"
        },
        tokenAmounts: {
          type: "array",
          description: "Optional token transfers [{token, amount}]"
        }
      },
      required: ["sourceChain", "destChain", "receiver"]
    }
  },
  {
    name: "cre_workflow_status",
    description: "Check the status of a deployed CRE workflow.",
    inputSchema: {
      type: "object",
      properties: {
        workflowId: {
          type: "string",
          description: "The workflow ID to check"
        }
      },
      required: ["workflowId"]
    }
  },
  {
    name: "cre_list_feeds",
    description: "List available Chainlink price feeds for a given chain.",
    inputSchema: {
      type: "object",
      properties: {
        chain: {
          type: "string",
          description: "The chain to list feeds for (default: 'ethereum')",
          default: "ethereum"
        }
      }
    }
  }
];

// ============================================================================
// Helper Functions
// ============================================================================

function getClient(chainId: string) {
  const chainConfig = CHAINS[chainId];
  if (!chainConfig) {
    throw new Error(`Unsupported chain: ${chainId}. Supported: ${Object.keys(CHAINS).join(", ")}`);
  }
  return createPublicClient({
    chain: chainConfig.chain,
    transport: http(chainConfig.rpc),
  });
}

// ============================================================================
// Tool Handlers
// ============================================================================

async function handleDataFeed(args: any) {
  const { feed, chain = "ethereum" } = args;
  
  // Normalize feed name
  const normalizedFeed = feed.toUpperCase().replace(/\s+/g, "");
  
  // Get feed address
  const chainFeeds = PRICE_FEEDS[chain];
  if (!chainFeeds) {
    return {
      content: [{
        type: "text",
        text: JSON.stringify({
          error: `No price feeds configured for chain: ${chain}`,
          availableChains: Object.keys(PRICE_FEEDS),
        }, null, 2)
      }],
      isError: true,
    };
  }
  
  const feedAddress = chainFeeds[normalizedFeed];
  if (!feedAddress) {
    return {
      content: [{
        type: "text",
        text: JSON.stringify({
          error: `Price feed not found: ${normalizedFeed} on ${chain}`,
          availableFeeds: Object.keys(chainFeeds),
        }, null, 2)
      }],
      isError: true,
    };
  }
  
  try {
    const client = getClient(chain);
    
    // Read latest round data
    const [roundData, decimals, description] = await Promise.all([
      client.readContract({
        address: feedAddress,
        abi: AGGREGATOR_V3_ABI,
        functionName: "latestRoundData",
      }),
      client.readContract({
        address: feedAddress,
        abi: AGGREGATOR_V3_ABI,
        functionName: "decimals",
      }),
      client.readContract({
        address: feedAddress,
        abi: AGGREGATOR_V3_ABI,
        functionName: "description",
      }),
    ]);
    
    const [roundId, answer, startedAt, updatedAt, answeredInRound] = roundData as [bigint, bigint, bigint, bigint, bigint];
    const price = formatUnits(answer, Number(decimals));
    
    return {
      content: [{
        type: "text",
        text: JSON.stringify({
          feed: normalizedFeed,
          description,
          chain,
          feedAddress,
          price,
          decimals: Number(decimals),
          rawAnswer: answer.toString(),
          roundId: roundId.toString(),
          updatedAt: new Date(Number(updatedAt) * 1000).toISOString(),
          startedAt: new Date(Number(startedAt) * 1000).toISOString(),
        }, null, 2)
      }]
    };
  } catch (error: any) {
    return {
      content: [{
        type: "text",
        text: JSON.stringify({
          error: `Failed to read price feed: ${error.message}`,
          feed: normalizedFeed,
          chain,
          feedAddress,
        }, null, 2)
      }],
      isError: true,
    };
  }
}

async function handleFetch(args: any) {
  const { url, method = "GET", headers = {}, body } = args;
  
  try {
    const fetchOptions: RequestInit = {
      method,
      headers: {
        "User-Agent": "MCP-CRE-Adapter/0.1.0",
        ...headers,
      },
    };
    
    if (body && method === "POST") {
      fetchOptions.body = body;
      if (!headers["Content-Type"]) {
        (fetchOptions.headers as Record<string, string>)["Content-Type"] = "application/json";
      }
    }
    
    const response = await fetch(url, fetchOptions);
    const contentType = response.headers.get("content-type") || "";
    
    let data: any;
    if (contentType.includes("application/json")) {
      data = await response.json();
    } else {
      data = await response.text();
    }
    
    return {
      content: [{
        type: "text",
        text: JSON.stringify({
          url,
          method,
          status: response.status,
          statusText: response.statusText,
          contentType,
          data,
          note: "In CRE production, this would be fetched by multiple DON nodes with consensus aggregation",
        }, null, 2)
      }]
    };
  } catch (error: any) {
    return {
      content: [{
        type: "text",
        text: JSON.stringify({
          error: `Fetch failed: ${error.message}`,
          url,
          method,
        }, null, 2)
      }],
      isError: true,
    };
  }
}

async function handleReadContract(args: any) {
  const { chain, contract, abi, functionName, args: fnArgs = [] } = args;
  
  if (!chain || !contract || !functionName) {
    return {
      content: [{
        type: "text",
        text: JSON.stringify({
          error: "Missing required parameters: chain, contract, functionName",
        }, null, 2)
      }],
      isError: true,
    };
  }
  
  try {
    const client = getClient(chain);
    
    // If no ABI provided, try common function signatures
    let contractAbi = abi;
    if (!contractAbi || contractAbi.length === 0) {
      // Common ERC20/ERC721 functions
      contractAbi = parseAbi([
        "function name() view returns (string)",
        "function symbol() view returns (string)",
        "function decimals() view returns (uint8)",
        "function totalSupply() view returns (uint256)",
        "function balanceOf(address) view returns (uint256)",
        "function owner() view returns (address)",
      ]);
    }
    
    const result = await client.readContract({
      address: contract as Address,
      abi: contractAbi,
      functionName,
      args: fnArgs,
    });
    
    // Format result for display
    let formattedResult: any = result;
    if (typeof result === "bigint") {
      formattedResult = result.toString();
    } else if (Array.isArray(result)) {
      formattedResult = result.map((r) => (typeof r === "bigint" ? r.toString() : r));
    }
    
    return {
      content: [{
        type: "text",
        text: JSON.stringify({
          chain,
          contract,
          functionName,
          args: fnArgs,
          result: formattedResult,
          blockNumber: "latest",
        }, null, 2)
      }]
    };
  } catch (error: any) {
    return {
      content: [{
        type: "text",
        text: JSON.stringify({
          error: `Contract read failed: ${error.message}`,
          chain,
          contract,
          functionName,
        }, null, 2)
      }],
      isError: true,
    };
  }
}

async function handleWriteContract(args: any) {
  const { chain, contract, functionName, args: fnArgs = [], gasLimit } = args;
  
  // TODO: Implement CRE SDK integration for write operations
  // This requires:
  // 1. CRE account authentication
  // 2. Wallet configuration for signing
  // 3. DON consensus report generation via runtime.report()
  // 4. EVMClient.writeReport() to execute
  //
  // For now, return a helpful message about what's needed
  
  return {
    content: [{
      type: "text",
      text: JSON.stringify({
        status: "not_implemented",
        message: "Contract writes require CRE workflow deployment",
        requirements: [
          "CRE Early Access approval (request at cre.chain.link)",
          "Deployed CRE workflow with EVMClient.writeReport capability",
          "Configured wallet for transaction signing",
          "Gas funding on target chain",
        ],
        requested: {
          chain,
          contract,
          functionName,
          args: fnArgs,
          gasLimit,
        },
        documentation: "https://docs.chain.link/cre/capabilities/evm-client",
      }, null, 2)
    }]
  };
}

async function handleCcipSend(args: any) {
  const { sourceChain, destChain, receiver, data, tokenAmounts } = args;
  
  // TODO: Implement CCIP message sending
  // This is complex and requires:
  // 1. CCIP Router contract interaction
  // 2. Fee calculation (LINK or native token)
  // 3. Token approvals for transfers
  // 4. Lane availability checking
  //
  // See: https://docs.chain.link/ccip
  
  return {
    content: [{
      type: "text",
      text: JSON.stringify({
        status: "not_implemented",
        message: "CCIP messaging requires CRE workflow deployment with CCIP capability",
        requirements: [
          "CRE deployment with CCIP capability enabled",
          "CCIP lane available between source and destination chains",
          "LINK tokens for fees (or native token on supported lanes)",
          "Token approvals if sending tokens",
        ],
        requested: {
          sourceChain,
          destChain,
          receiver,
          hasData: !!data,
          tokenAmounts,
        },
        supportedLanes: "https://docs.chain.link/ccip/supported-networks",
        documentation: "https://docs.chain.link/ccip",
      }, null, 2)
    }]
  };
}

async function handleWorkflowStatus(args: any) {
  const { workflowId } = args;
  
  // TODO: Query CRE API for workflow status
  // This requires CRE API access and authentication
  //
  // The CRE portal at cre.chain.link shows workflow status
  
  return {
    content: [{
      type: "text",
      text: JSON.stringify({
        status: "not_implemented",
        message: "Workflow status checking requires CRE API integration",
        workflowId,
        alternatives: [
          "Check status at https://cre.chain.link",
          "Use CRE CLI: cre workflow list",
        ],
        documentation: "https://docs.chain.link/cre/workflow-management",
      }, null, 2)
    }]
  };
}

async function handleListFeeds(args: any) {
  const { chain = "ethereum" } = args;
  
  const chainFeeds = PRICE_FEEDS[chain];
  if (!chainFeeds) {
    return {
      content: [{
        type: "text",
        text: JSON.stringify({
          error: `No price feeds configured for chain: ${chain}`,
          availableChains: Object.keys(PRICE_FEEDS),
          note: "More feeds available at https://docs.chain.link/data-feeds/price-feeds/addresses",
        }, null, 2)
      }]
    };
  }
  
  return {
    content: [{
      type: "text",
      text: JSON.stringify({
        chain,
        feeds: Object.entries(chainFeeds).map(([name, address]) => ({
          name,
          address,
        })),
        note: "Use cre_data_feed to read any of these feeds",
        moreFeeds: "https://docs.chain.link/data-feeds/price-feeds/addresses",
      }, null, 2)
    }]
  };
}

// ============================================================================
// Server Setup
// ============================================================================

const server = new Server(
  {
    name: "mcp-cre-adapter",
    version: "0.1.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// List tools handler
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools: TOOLS };
});

// Tool execution handler
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case "cre_data_feed":
        return await handleDataFeed(args);
      case "cre_fetch":
        return await handleFetch(args);
      case "cre_read_contract":
        return await handleReadContract(args);
      case "cre_write_contract":
        return await handleWriteContract(args);
      case "cre_ccip_send":
        return await handleCcipSend(args);
      case "cre_workflow_status":
        return await handleWorkflowStatus(args);
      case "cre_list_feeds":
        return await handleListFeeds(args);
      default:
        return {
          content: [{ type: "text", text: `Unknown tool: ${name}` }],
          isError: true,
        };
    }
  } catch (error: any) {
    return {
      content: [{ type: "text", text: `Error: ${error.message || error}` }],
      isError: true,
    };
  }
});

// ============================================================================
// Start Server
// ============================================================================

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("MCP-CRE Adapter v0.1.0 running on stdio");
  console.error("Tools available: " + TOOLS.map(t => t.name).join(", "));
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
