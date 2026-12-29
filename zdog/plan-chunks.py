#!/usr/bin/env python3
"""Bagi frame jadi chunk paralel berbobot dari zdog/render.json.

Frame 2.5D (Chrome/SwiftShader full-res) jauh lebih mahal daripada frame
Zdog (canvas), jadi chunk TIDAK dibagi rata per frame: tiap segmen punya
weight biaya per frame dan batas chunk ditaruh di titik biaya kumulatif
yang seimbang. Output: satu baris `matrix=<json>` untuk $GITHUB_OUTPUT.
"""
import json
import pathlib
import sys

cfg = json.loads(pathlib.Path("zdog/render.json").read_text())
total = int(cfg["totalFrames"])
n_chunks = max(1, min(int(cfg.get("chunks", 9)), total))

# biaya + kebutuhan chrome per frame
cost = [1.0] * total
chrome = [False] * total
for seg in cfg["segments"]:
    w = float(seg.get("weight", 40 if seg["type"] == "film25d" else 1))
    for f in range(int(seg["from"]), int(seg["to"]) + 1):
        if 0 <= f < total:
            cost[f] = w
            if seg["type"] == "film25d":
                chrome[f] = True

# batas chunk: potong saat biaya kumulatif melewati kelipatan target
target = sum(cost) / n_chunks
bounds = [0]
acc = 0.0
next_cut = target
for f in range(total):
    acc += cost[f]
    if acc >= next_cut and len(bounds) < n_chunks and f + 1 < total:
        bounds.append(f + 1)
        next_cut += target
bounds.append(total)

chunks = []
for i in range(len(bounds) - 1):
    a, b = bounds[i], bounds[i + 1] - 1
    if b < a:
        continue
    chunks.append({
        "index": len(chunks),
        "from": a,
        "to": b,
        "needsChrome": any(chrome[a:b + 1]),
    })

# sanity: cakupan penuh, berurutan, tanpa celah/tumpang tindih
assert chunks[0]["from"] == 0 and chunks[-1]["to"] == total - 1, chunks
for prev, cur in zip(chunks, chunks[1:]):
    assert cur["from"] == prev["to"] + 1, chunks

print("matrix=" + json.dumps({"include": chunks}))
print(f"# {len(chunks)} chunk, total {total} frame, target biaya/chunk {target:.0f}",
      file=sys.stderr)
for c in chunks:
    print(f"# chunk {c['index']}: frame {c['from']}-{c['to']} "
          f"({c['to'] - c['from'] + 1} frame, chrome={c['needsChrome']})",
          file=sys.stderr)
