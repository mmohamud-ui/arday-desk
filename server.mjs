// Runs the whole site on a computer: the files of public/ and the MCP endpoint at /api/mcp.

import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { handleMcp } from './lib/mcp.mjs';

const PORT = Number(process.env.PORT ?? 7200);
const FILES = {
  '/': ['index.html', 'text/html'],
  '/app.js': ['app.js', 'text/javascript'],
  '/words.js': ['words.js', 'text/javascript'],
  '/style.css': ['style.css', 'text/css'],
  '/data.json': ['data.json', 'application/json'],
};

async function handle(request, response) {
  const { pathname } = new URL(request.url ?? '/', 'http://localhost');
  if (pathname === '/api/mcp') {
    await handleMcp(request, response);
    return;
  }
  if (!Object.hasOwn(FILES, pathname)) {
    response.writeHead(404).end('Not found');
    return;
  }
  const [name, type] = FILES[pathname];
  const file = await readFile(new URL(`./public/${name}`, import.meta.url));
  response.writeHead(200, { 'content-type': `${type}; charset=utf-8` }).end(file);
}

createServer((request, response) => {
  handle(request, response).catch((error) => {
    console.error(error);
    if (!response.headersSent) {
      response.writeHead(500);
    }
    response.end();
  });
}).listen(PORT, () => console.log(`Arday Desk on http://localhost:${PORT}`));
