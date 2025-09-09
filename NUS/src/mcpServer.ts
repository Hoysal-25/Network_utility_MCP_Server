/** Minimal MCP-style server over stdio using JSON-RPC 2.0. */
import { checkPort } from './utils/portCheck.js';
import { dnsLookup, DnsType } from './utils/dnsLookup.js';

type JsonRpcRequest = { jsonrpc: '2.0'; id: number | string; method: string; params?: any };
type JsonRpcResponse = { jsonrpc: '2.0'; id: number | string | null; result?: any; error?: { code: number; message: string; data?: any } };

function send(response: JsonRpcResponse) {
  process.stdout.write(JSON.stringify(response) + '\n');
}

function log(...args: any[]) {
  console.error('[MCP]', ...args);
}

async function handleRequest(req: JsonRpcRequest) {
  const { id, method, params } = req;
  try {
    switch (method) {
      case 'ping':
        return send({ jsonrpc: '2.0', id, result: { ok: true, ts: Date.now() } });

      case 'net.checkPort': {
        const { host, port, timeoutMs } = params ?? {};
        if (!host || typeof port !== 'number') throw new Error('params must include host (string) and port (number)');
        const res = await checkPort(String(host), Number(port), timeoutMs ? Number(timeoutMs) : undefined);
        return send({ jsonrpc: '2.0', id, result: res });
      }

      case 'dns.lookup': {
        const { host, type } = params ?? {};
        if (!host) throw new Error('params must include host (string)');
        const res = await dnsLookup(String(host), type as DnsType | undefined);
        return send({ jsonrpc: '2.0', id, result: res });
      }

      default:
        return send({ jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } });
    }
  } catch (err: any) {
    return send({
      jsonrpc: '2.0',
      id,
      error: { code: -32000, message: err?.message || String(err) }
    });
  }
}

let buf = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => {
  buf += chunk;
  let idx;
  while ((idx = buf.indexOf('\n')) >= 0) {
    const line = buf.slice(0, idx).trim();
    buf = buf.slice(idx + 1);
    if (!line) continue;
    try {
      const req: JsonRpcRequest = JSON.parse(line);
      if (req && req.jsonrpc === '2.0' && req.method) {
        handleRequest(req);
      } else {
        send({ jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Invalid Request' } });
      }
    } catch (e: any) {
      log('Invalid JSON:', e?.message || e);
      send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } });
    }
  }
});

log('Network Utility MCP Server is running on stdio. Methods: net.checkPort, dns.lookup');
