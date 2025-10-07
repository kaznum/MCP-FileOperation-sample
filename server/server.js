import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { SSEServerTransport } from '@modelcontextprotocol/sdk/server/sse.js';
import { z } from 'zod';
import fs from 'fs';
import path from 'path';
import express from 'express';

const TARGET_DIR = process.env.TARGET_DIR || '/data';

// Create an MCP server
const server = new McpServer({
  name: 'localfs',
  version: '1.0.0'
});

// Register list-files tool
server.registerTool(
  'list-files',
  {
    title: 'List Files',
    description: '指定フォルダのファイル一覧を取得します',
    inputSchema: {
      directory: z.string().describe('フォルダパス（相対パス）')
    }
  },
  async ({ directory }) => {
    try {
      const fullPath = path.join(TARGET_DIR, directory);
      const files = fs.readdirSync(fullPath);
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(files, null, 2)
          }
        ]
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error: ${error.message}`
          }
        ],
        isError: true
      };
    }
  }
);

// Register read-file tool
server.registerTool(
  'read-file',
  {
    title: 'Read File',
    description: '指定したファイルの内容を取得します',
    inputSchema: {
      filePath: z.string().describe('ファイルパス（相対パス）')
    }
  },
  async ({ filePath }) => {
    try {
      const fullPath = path.join(TARGET_DIR, filePath);
      const content = fs.readFileSync(fullPath, 'utf-8');
      return {
        content: [
          {
            type: 'text',
            text: content
          }
        ]
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error: ${error.message}`
          }
        ],
        isError: true
      };
    }
  }
);

// HTTP server with SSE transport
const app = express();
app.use(express.json());

// Store transports by session ID
const transports = {};

// SSE endpoint - Establishes the SSE stream (GET)
app.get('/sse', async (req, res) => {
  console.error('Client connecting via SSE...');

  try {
    const transport = new SSEServerTransport('/messages', res);

    const sessionId = transport.sessionId;
    transports[sessionId] = transport;

    transport.onclose = () => {
      console.error(`SSE connection closed for session ${sessionId}`);
      delete transports[sessionId];
    };

    await server.connect(transport);

    console.error(`Client connected via SSE with session ID: ${sessionId}`);
  } catch (error) {
    console.error('Error establishing SSE connection:', error);
    if (!res.headersSent) {
      res.status(500).send('Error establishing SSE connection');
    }
  }
});

// Messages endpoint - Receives client messages (POST)
app.post('/messages', async (req, res) => {
  console.error('Received POST to /messages');

  const sessionId = req.query.sessionId;

  if (!sessionId) {
    console.error('No session ID provided in request');
    res.status(400).send('Missing sessionId parameter');
    return;
  }

  const transport = transports[sessionId];

  if (!transport) {
    console.error(`No transport found for session ID: ${sessionId}`);
    res.status(404).send('Session not found');
    return;
  }

  try {
    await transport.handlePostMessage(req, res, req.body);
  } catch (error) {
    console.error('Error handling message:', error);
    if (!res.headersSent) {
      res.status(500).send('Error handling message');
    }
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.error(`MCP server is running on http://0.0.0.0:${PORT}`);
  console.error(`SSE endpoint: http://0.0.0.0:${PORT}/sse`);
  console.error(`Messages endpoint: http://0.0.0.0:${PORT}/messages`);
});

process.on('SIGINT', async () => {
  console.error('Shutting down server...');

  for (const sessionId in transports) {
    try {
      console.error(`Closing transport for session ${sessionId}`);
      await transports[sessionId].close();
      delete transports[sessionId];
    } catch (error) {
      console.error(`Error closing transport for session ${sessionId}:`, error);
    }
  }

  console.error('Server shutdown complete');
  process.exit(0);
});
