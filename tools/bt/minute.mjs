// İndikatör Akademi — 1m veri kaynağı
// Öncelik: önceden üretilmiş compact binary (IA_1M_BIN/{symbol}.bin).
// Yoksa Python arşiv okuyucusunu başlatıp sembolü sırayla çevirir.
import { spawn } from 'node:child_process';
import { mkdtemp, readFile, rm, rmdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createInterface } from 'node:readline';

const SCRIPT = fileURLToPath(new URL('./minute-archive.py', import.meta.url));
const BIN_ROOT = process.env.IA_1M_BIN || '';
const MAGIC = 0x4D314F48;
const MINUTE_MS = 60_000;

function minuteView(buffer) {
  if (buffer.readUInt32LE(0) !== MAGIC) throw new Error('1m binary: bad magic');
  const n = buffer.readUInt32LE(4);
  const base = buffer.byteOffset + 8;
  const cols = Array.from({ length: 5 }, (_, i) =>
    new Float64Array(buffer.buffer, base + i * n * 8, n));
  const [t, open, high, low, close] = cols;

  const lower = (target) => {
    let l = 0, r = n;
    while (l < r) {
      const m = (l + r) >>> 1;
      if (t[m] < target) l = m + 1;
      else r = m;
    }
    return l;
  };

  const exact = (col, time) => {
    const i = lower(time);
    return i < n && t[i] === time ? col[i] : NaN;
  };

  return {
    n,
    t, open, high, low, close,
    openAt: (time) => exact(open, time),
    closeAt: (time) => exact(close, time),
    findStop(start, end, side, stop) {
      let next = start, missing = false;
      for (let i = lower(start); i < n && t[i] < end; i++) {
        if (t[i] !== next) missing = true;
        next = t[i] + MINUTE_MS;
        const hit = side === 1 ? low[i] <= stop : high[i] >= stop;
        if (hit) {
          return {
            missing,
            hit: {
              time: t[i],
              price: side === 1 ? Math.min(open[i], stop) : Math.max(open[i], stop),
            },
          };
        }
      }
      return { missing: missing || next < end, hit: null };
    },
  };
}

export async function createMinuteSource() {
  let child = null, replies = null, scratch = null, binary = null;

  const ensurePython = async () => {
    if (child) return;
    scratch = await mkdtemp(join(tmpdir(), 'ia-minute-'));
    binary = join(scratch, 'minute.bin');
    const python = process.env.IA_PYTHON || 'py';
    child = spawn(python, ['-u', SCRIPT, binary], {
      stdio: ['pipe', 'pipe', 'inherit'],
      env: { ...process.env, PYTHONIOENCODING: 'utf-8' },
    });
    replies = createInterface({ input: child.stdout })[Symbol.asyncIterator]();
  };

  const close = async () => {
    if (child) child.stdin.end();
    if (binary) await rm(binary, { force: true }).catch(() => {});
    if (scratch) await rmdir(scratch).catch(() => {});
  };

  return {
    async load(symbol) {
      if (BIN_ROOT) {
        try {
          return minuteView(await readFile(join(BIN_ROOT, symbol + '.bin')));
        } catch (err) {
          if (err.code !== 'ENOENT') throw err;
        }
      }
      await ensurePython();
      child.stdin.write(symbol + '\n');
      const reply = await replies.next();
      if (reply.done) throw new Error('1m arşiv süreci beklenmedik şekilde kapandı');
      const meta = JSON.parse(reply.value);
      if (meta.error) throw new Error(meta.error);
      if (meta.symbol !== symbol) throw new Error(`1m arşiv yanıtı uyuşmuyor: ${meta.symbol} != ${symbol}`);
      if (!meta.count) throw new Error(`1m veri yok: ${symbol}`);
      return minuteView(await readFile(binary));
    },
    close,
  };
}
