/**
 * Integration tests for MCP-CRE Adapter
 * Uses Node.js built-in test runner (node:test)
 */

import { test, describe } from "node:test";
import assert from "node:assert";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const SERVER_PATH = join(__dirname, "..", "dist", "index.js");

interface MCPRequest {
  jsonrpc: "2.0";
  id: number;
  method: string;
  params?: any;
}

interface MCPResponse {
  jsonrpc: "2.0";
  id: number;
  result?: any;
  error?: any;
}

/**
 * Spawn MCP server and send a request
 */
async function sendMCPRequest(request: MCPRequest, timeoutMs = 10000): Promise<MCPResponse> {
  return new Promise((resolve, reject) => {
    const server = spawn("node", [SERVER_PATH], {
      stdio: ["pipe", "pipe", "pipe"],
    });

    let stdout = "";
    let stderr = "";
    const timer = setTimeout(() => {
      server.kill();
      reject(new Error(`Request timeout after ${timeoutMs}ms`));
    }, timeoutMs);

    server.stdout.on("data", (data) => {
      stdout += data.toString();
      // Try to parse response from stdout
      const lines = stdout.split("\n");
      for (const line of lines) {
        if (line.trim() && line.trim().startsWith("{")) {
          try {
            const response = JSON.parse(line);
            if (response.jsonrpc === "2.0" && response.id === request.id) {
              clearTimeout(timer);
              server.kill();
              resolve(response);
              return;
            }
          } catch {
            // Not valid JSON yet, keep collecting
          }
        }
      }
    });

    server.stderr.on("data", (data) => {
      stderr += data.toString();
    });

    server.on("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });

    server.on("close", (code) => {
      clearTimeout(timer);
      if (code !== 0 && code !== null) {
        reject(new Error(`Server exited with code ${code}\nStderr: ${stderr}`));
      }
    });

    // Send the request
    server.stdin.write(JSON.stringify(request) + "\n");
    server.stdin.end();
  });
}

describe("MCP Server Initialization", () => {
  test("server starts and lists tools", async () => {
    const request: MCPRequest = {
      jsonrpc: "2.0",
      id: 1,
      method: "tools/list",
    };

    const response = await sendMCPRequest(request);

    assert.strictEqual(response.jsonrpc, "2.0");
    assert.strictEqual(response.id, 1);
    assert.ok(response.result, "Response should have result");
    assert.ok(Array.isArray(response.result.tools), "Result should contain tools array");
    
    const toolNames = response.result.tools.map((t: any) => t.name);
    assert.ok(toolNames.includes("cre_data_feed"), "Should include cre_data_feed tool");
    assert.ok(toolNames.includes("cre_list_feeds"), "Should include cre_list_feeds tool");
    assert.ok(toolNames.includes("cre_read_contract"), "Should include cre_read_contract tool");
    assert.ok(toolNames.includes("cre_fetch"), "Should include cre_fetch tool");
  });
});

describe("cre_data_feed", () => {
  test("fetches ETH/USD price from Ethereum mainnet", async () => {
    const request: MCPRequest = {
      jsonrpc: "2.0",
      id: 2,
      method: "tools/call",
      params: {
        name: "cre_data_feed",
        arguments: {
          feed: "ETH/USD",
          chain: "ethereum",
        },
      },
    };

    const response = await sendMCPRequest(request, 15000);

    assert.strictEqual(response.jsonrpc, "2.0");
    assert.strictEqual(response.id, 2);
    assert.ok(response.result, "Response should have result");
    assert.ok(response.result.content, "Result should have content");
    assert.ok(Array.isArray(response.result.content), "Content should be array");
    
    const content = JSON.parse(response.result.content[0].text);
    assert.ok(content.price, "Response should contain price");
    assert.ok(parseFloat(content.price) > 0, "Price should be positive");
    assert.strictEqual(content.feed, "ETH/USD", "Feed should be ETH/USD");
    assert.strictEqual(content.chain, "ethereum", "Chain should be ethereum");
    assert.ok(content.updatedAt, "Should have updatedAt timestamp");
  });

  test("handles invalid feed gracefully", async () => {
    const request: MCPRequest = {
      jsonrpc: "2.0",
      id: 3,
      method: "tools/call",
      params: {
        name: "cre_data_feed",
        arguments: {
          feed: "INVALID/FEED",
          chain: "ethereum",
        },
      },
    };

    const response = await sendMCPRequest(request, 15000);

    assert.strictEqual(response.jsonrpc, "2.0");
    assert.ok(response.result.content, "Should have error content");
    
    const content = JSON.parse(response.result.content[0].text);
    assert.ok(content.error, "Should contain error message");
    assert.ok(content.availableFeeds, "Should list available feeds");
  });
});

describe("cre_list_feeds", () => {
  test("lists available price feeds", async () => {
    const request: MCPRequest = {
      jsonrpc: "2.0",
      id: 4,
      method: "tools/call",
      params: {
        name: "cre_list_feeds",
        arguments: {
          chain: "ethereum",
        },
      },
    };

    const response = await sendMCPRequest(request);

    assert.strictEqual(response.jsonrpc, "2.0");
    assert.ok(response.result.content, "Should have content");
    
    const content = JSON.parse(response.result.content[0].text);
    assert.ok(Array.isArray(content.feeds), "Should have feeds array");
    assert.ok(content.feeds.length > 0, "Should have at least one feed");
    assert.ok(content.feeds[0].name, "Feed should have name");
    assert.ok(content.feeds[0].address, "Feed should have address");
  });
});

describe("cre_read_contract", () => {
  test("reads USDC totalSupply on Ethereum", async () => {
    const USDC_ADDRESS = "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48";
    
    const request: MCPRequest = {
      jsonrpc: "2.0",
      id: 5,
      method: "tools/call",
      params: {
        name: "cre_read_contract",
        arguments: {
          chain: "ethereum",
          contract: USDC_ADDRESS,
          functionName: "totalSupply",
          args: [],
        },
      },
    };

    const response = await sendMCPRequest(request, 15000);

    assert.strictEqual(response.jsonrpc, "2.0");
    assert.ok(response.result.content, "Should have content");
    
    const content = JSON.parse(response.result.content[0].text);
    assert.ok(content.result, "Should have result");
    assert.ok(BigInt(content.result) > 0n, "Total supply should be positive");
    assert.strictEqual(content.contract, USDC_ADDRESS);
    assert.strictEqual(content.functionName, "totalSupply");
  });

  test("handles missing parameters gracefully", async () => {
    const request: MCPRequest = {
      jsonrpc: "2.0",
      id: 6,
      method: "tools/call",
      params: {
        name: "cre_read_contract",
        arguments: {
          // Missing required parameters
          chain: "ethereum",
        },
      },
    };

    const response = await sendMCPRequest(request);

    assert.strictEqual(response.jsonrpc, "2.0");
    assert.ok(response.result.content, "Should have content");
    
    const content = JSON.parse(response.result.content[0].text);
    assert.ok(content.error, "Should contain error message");
  });

  test("handles invalid chain gracefully", async () => {
    const request: MCPRequest = {
      jsonrpc: "2.0",
      id: 7,
      method: "tools/call",
      params: {
        name: "cre_read_contract",
        arguments: {
          chain: "invalid-chain",
          contract: "0x0000000000000000000000000000000000000000",
          functionName: "totalSupply",
        },
      },
    };

    const response = await sendMCPRequest(request, 15000);

    assert.strictEqual(response.jsonrpc, "2.0");
    assert.ok(response.result.content, "Should have content");
    
    const content = JSON.parse(response.result.content[0].text);
    assert.ok(content.error, "Should contain error message");
    assert.ok(content.error.includes("Unsupported chain"), "Error should mention unsupported chain");
  });
});

describe("Error Handling", () => {
  test("handles unknown tool gracefully", async () => {
    const request: MCPRequest = {
      jsonrpc: "2.0",
      id: 8,
      method: "tools/call",
      params: {
        name: "unknown_tool",
        arguments: {},
      },
    };

    const response = await sendMCPRequest(request);

    assert.strictEqual(response.jsonrpc, "2.0");
    assert.ok(response.result.content, "Should have content");
    assert.ok(response.result.isError, "Should be marked as error");
  });

  test("handles malformed feed name", async () => {
    const request: MCPRequest = {
      jsonrpc: "2.0",
      id: 9,
      method: "tools/call",
      params: {
        name: "cre_data_feed",
        arguments: {
          feed: "eth / usd",  // Spaces should be handled
          chain: "ethereum",
        },
      },
    };

    const response = await sendMCPRequest(request, 15000);

    assert.strictEqual(response.jsonrpc, "2.0");
    assert.ok(response.result.content, "Should have content");
    
    const content = JSON.parse(response.result.content[0].text);
    // Feed name normalization should handle this - either success or clear error
    assert.ok(content.price || content.error, "Should have price or error");
  });
});
