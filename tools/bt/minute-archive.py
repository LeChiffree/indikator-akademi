"""Serve compact per-symbol 1m OHLC from the local Binance archive.

Reads a symbol name per stdin line, writes a compact binary file:
  uint32 magic, uint32 count, then five float64 columns (time, open, high, low, close).
Prints one JSON reply per symbol to stdout.
"""
from __future__ import annotations

import json
import os
from pathlib import Path
import struct
import sys

import numpy as np
import pandas as pd
import pyarrow.parquet as pq

ROOT = Path(os.environ.get("IA_1M_ROOT", "D:/1mDataBinance/1m"))
START = 1659312000000  # 2022-08-01 UTC
END = 1792368000000    # 2026-10-19 UTC
FIELDS = ["open_time", "open", "high", "low", "close"]


def load(symbol):
    folder = ROOT / symbol
    prefix = symbol + "-1m-"
    candidates = {}
    for path in folder.glob(prefix + "*"):
        if path.suffix not in (".csv", ".parquet"):
            continue
        stamp = path.stem[len(prefix):]
        if not "2022-08" <= stamp[:7] <= "2026-10":
            continue
        previous = candidates.get(stamp)
        if previous is None or path.suffix == ".parquet":
            candidates[stamp] = path
    parts = []
    errors = []
    for path in (candidates[stamp] for stamp in sorted(candidates)):
        try:
            if path.suffix == ".parquet":
                table = pq.ParquetFile(path).read(columns=FIELDS, use_threads=False)
                array = np.column_stack([np.asarray(table[c].to_numpy(), dtype="float64") for c in FIELDS])
            else:
                array = pd.read_csv(path, usecols=FIELDS)[FIELDS].to_numpy(dtype="float64")
            parts.append(array)
        except (OSError, ValueError, TypeError, KeyError) as err:
            errors.append(f"{path.name}: {err}")
    if not parts:
        return np.empty((0, 5)), errors
    bars = np.concatenate(parts)
    t = bars[:, 0]
    valid = (t >= START) & (t < END) & (t % 60000 == 0)
    valid &= np.isfinite(bars[:, 1:]).all(axis=1) & (bars[:, 1:] > 0).all(axis=1)
    bars = bars[valid]
    duplicates = 0
    if len(bars) > 1 and not (np.diff(bars[:, 0]) > 0).all():
        bars = bars[np.argsort(bars[:, 0], kind="stable")]
        unique = np.r_[True, np.diff(bars[:, 0]) > 0]
        duplicates = int((~unique).sum())
        bars = bars[unique]
    return bars, errors + ([f"removed {duplicates} duplicate minutes"] if duplicates else [])


def write_binary(target: Path, bars) -> None:
    tmp = target.with_suffix(target.suffix + ".tmp")
    with tmp.open("wb") as handle:
        handle.write(struct.pack("<II", 0x4D314F48, len(bars)))
        handle.write(bars.T.astype("<f8", copy=False).tobytes(order="C"))
    tmp.replace(target)


def convert_one(job):
    symbol, out_dir = job
    target = Path(out_dir) / (symbol + ".bin")
    if target.exists() and target.stat().st_size > 8:
        with target.open("rb") as handle:
            header = handle.read(8)
        count = struct.unpack("<II", header)[1]
        return symbol, count, ["skipped existing"]
    bars, errors = load(symbol)
    write_binary(target, bars)
    return symbol, len(bars), errors


def prep(out_dir: str, symbols_path: str, workers: int) -> None:
    symbols = json.load(open(symbols_path, encoding="utf-8"))
    if isinstance(symbols, dict):
        symbols = symbols.get("symbols", [])
    Path(out_dir).mkdir(parents=True, exist_ok=True)
    from multiprocessing import Pool

    total = len(symbols)
    with Pool(processes=workers) as pool:
        jobs = [(s, out_dir) for s in symbols]
        for i, (symbol, count, errors) in enumerate(pool.imap_unordered(convert_one, jobs), 1):
            print(json.dumps({
                "done": i, "total": total, "symbol": symbol,
                "count": count, "notes": errors[:2],
            }), flush=True)


def main():
    target = Path(sys.argv[1])
    for line in sys.stdin:
        symbol = line.strip()
        if not symbol:
            continue
        try:
            bars, errors = load(symbol)
            write_binary(target, bars)
            print(json.dumps({"symbol": symbol, "count": len(bars), "notes": errors}), flush=True)
        except (OSError, ValueError, TypeError) as err:
            print(json.dumps({"symbol": symbol, "error": str(err)}), flush=True)


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "--prep":
        workers = int(sys.argv[4]) if len(sys.argv) > 4 else 8
        prep(sys.argv[2], sys.argv[3], workers)
    else:
        main()
