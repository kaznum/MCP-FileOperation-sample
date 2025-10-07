import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { SSEClientTransport } from "@modelcontextprotocol/sdk/client/sse.js";

const MCP_SERVER_URL = process.env.MCP_SERVER_URL || "http://mcp:3000/sse";

console.log("MCP Client starting...");
console.log(`Connecting to: ${MCP_SERVER_URL}`);

async function main() {
  try {
    // SSEトランスポートでサーバーに接続
    const transport = new SSEClientTransport(new URL(MCP_SERVER_URL));

    const client = new Client(
      {
        name: "mcp-test-client",
        version: "1.0.0"
      },
      {
        capabilities: {}
      }
    );

    await client.connect(transport);
    console.log("Connected to MCP server");

    // サーバーが提供するツールのリストを取得
    const tools = await client.listTools();
    console.log("Available tools:", JSON.stringify(tools, null, 2));

    // list-files ツールを実行
    console.log("\n=== Testing list-files tool ===");
    const listResult = await client.callTool({
      name: "list-files",
      arguments: {
        directory: "."
      }
    });
    console.log("Result:", JSON.stringify(listResult, null, 2));

    // read-file ツールを実行
    console.log("\n=== Testing read-file tool ===");
    try {
      const readResult = await client.callTool({
        name: "read-file",
        arguments: {
          filePath: "sample1.txt"
        }
      });
      console.log("Result:", JSON.stringify(readResult, null, 2));
    } catch (error) {
      console.log("Error reading file:", error.message);
    }

    // クリーンアップ
    await client.close();
    console.log("\nClient finished successfully");
  } catch (error) {
    console.error("Error:", error);
    process.exit(1);
  }
}

main();
