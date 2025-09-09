# Network Utility MCP Server

A minimal, high-quality **Model Context Protocol (MCP)** server over **STDIO** that gives
classic network utilities to an LLM/agent or a CLI client:

- **Port check** (telnet-style): verify if a host:port is open or closed
- **DNS lookup** (nslookup-style): A, AAAA, CNAME, MX, TXT, NS, SOA

> Built with **Node.js + TypeScript**. Zero runtime deps. Uses JSON-RPC 2.0 messages
over stdio to be MCP-friendly. A small demo CLI client is included.

## Quick Start

```bash
# 1) Unzip, then in the project directory:
npm i

# 2) Build TypeScript
npm run build

# 3) Start MCP server (listens on stdio)
npm start
```

The server prints logs to **stderr** and communicates JSON-RPC over **stdin/stdout**.

## Demo (no agent required)

You can try it with the included demo client which speaks a tiny subset of MCP/JSON‑RPC:

```bash
npm run dev          # run server in one terminal
npm run demo         # run demo client in another
```

OR send a single request with `examples/requests.json`:

```bash
# Example: Check port
node dist/mcpServer.js < examples/requests/portCheck.json

# Example: DNS A record
node dist/mcpServer.js < examples/requests/dnsA.json
```

## JSON-RPC Methods

- `net.checkPort` – params: `{ "host": string, "port": number, "timeoutMs"?: number }`
- `dns.lookup` – params: `{ "host": string, "type"?: "A"|"AAAA"|"CNAME"|"MX"|"TXT"|"NS"|"SOA"|"ANY" }`

**Responses** follow JSON-RPC 2.0: `{ "jsonrpc": "2.0", "id": <id>, "result": ... }`
or errors: `{ "jsonrpc": "2.0", "id": <id>, "error": { "code": number, "message": string } }`

## Example Requests

See the `examples/requests/*.json` files.

## Project Structure

```
src/
  mcpServer.ts         # JSON-RPC over stdio server
  utils/
    portCheck.ts       # host:port checker
    dnsLookup.ts       # DNS resolver
  cli/
    demoClient.ts      # interactive CLI to test the server
```
