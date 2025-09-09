/** A tiny interactive CLI demo client that talks JSON-RPC to the MCP server via child_process. */
import { spawn } from 'node:child_process';
import readline from 'node:readline';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const serverPath = path.resolve(__dirname, '../../dist/mcpServer.js');

const server = spawn(process.execPath, [serverPath], { stdio: ['pipe', 'pipe', 'inherit'] });

server.stdout.setEncoding('utf8');
server.stdout.on('data', (d) => {
  const lines = String(d).split('\n').filter(Boolean);
  for (const line of lines) {
    try {
      const msg = JSON.parse(line);
      console.log('\n<--', JSON.stringify(msg, null, 2));
    } catch {
      console.log('\n<--', line);
    }
  }
});

let nextId = 1;
function send(method: string, params: any) {
  const msg = { jsonrpc: '2.0', id: nextId++, method, params };
  const line = JSON.stringify(msg) + '\n';
  process.stdout.write('--> ' + JSON.stringify(msg) + '\n');
  server.stdin.write(line);
}

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
console.log('Demo Client started. Commands:');
console.log('  1) check port:  check example.com 80');
console.log('  2) dns lookup:  dns example.com A');
console.log('  3) any/aggregate dns: dns example.com ANY');
console.log('  4) ping:        ping');
console.log('  5) quit:        exit');

rl.on('line', (line) => {
  const [cmd, a, b] = line.trim().split(/\s+/);
  if (cmd === 'exit' || cmd === 'quit') {
    rl.close();
    server.kill();
    return;
  }
  if (cmd === 'ping') {
    return send('ping', {});
  }
  if (cmd === 'check' && a && b) {
    return send('net.checkPort', { host: a, port: Number(b) });
  }
  if (cmd === 'dns' && a) {
    const type = (b || 'A').toUpperCase();
    return send('dns.lookup', { host: a, type });
  }
  console.log('Unrecognized. Examples: "check example.com 80", "dns example.com A", "ping", "exit".');
});
