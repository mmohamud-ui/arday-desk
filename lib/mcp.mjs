// The stateless MCP endpoint: one server and one transport per request, so it runs the same on a laptop and on a
// serverless host. Only the page's own origin may call it from a browser.

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { callTool, TOOLS } from './tools.mjs';

function helpDesk() {
  const server = new Server({ name: 'arday-desk', version: '1.0.0' }, { capabilities: { tools: {} } });
  server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: TOOLS }));
  server.setRequestHandler(CallToolRequestSchema, async ({ params }) => {
    const result = callTool(params.name, params.arguments);
    return { isError: 'error' in result, content: [{ type: 'text', text: result.error ?? JSON.stringify(result) }] };
  });
  return server;
}

function foreignOrigin({ headers }) {
  if (!headers.origin || headers['sec-fetch-site'] === 'same-origin') {
    return false;
  }
  try {
    return new URL(headers.origin).host !== headers.host;
  } catch {
    return true;
  }
}

export async function handleMcp(request, response) {
  if (foreignOrigin(request)) {
    response.writeHead(403).end();
    return;
  }
  if (request.method !== 'POST') {
    response.writeHead(405, { Allow: 'POST' }).end();
    return;
  }
  let body;
  try {
    // Vercel parses the body and throws here on bad JSON. Node's own server leaves it undefined for the transport.
    body = request.body;
  } catch {
    response.writeHead(400).end();
    return;
  }
  const server = helpDesk();
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
  response.on('close', () => {
    void transport.close();
    void server.close();
  });
  await server.connect(transport);
  await transport.handleRequest(request, response, body);
}
