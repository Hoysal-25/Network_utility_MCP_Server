import net from 'node:net';

export async function checkPort(host: string, port: number, timeoutMs = 1500): Promise<{ open: boolean; elapsedMs: number; error?: string }> {
  const start = Date.now();
  return new Promise((resolve) => {
    const socket = new net.Socket();
    let settled = false;

    const cleanup = (result: { open: boolean; error?: string }) => {
      if (settled) return;
      settled = true;
      try { socket.destroy(); } catch {}
      resolve({ ...result, elapsedMs: Date.now() - start });
    };

    socket.setTimeout(timeoutMs);

    socket.once('connect', () => cleanup({ open: true }));
    socket.once('timeout', () => cleanup({ open: false, error: `Timeout after ${timeoutMs}ms` }));
    socket.once('error', (err: any) => cleanup({ open: false, error: err?.message || String(err) }));

    socket.connect(port, host);
  });
}
