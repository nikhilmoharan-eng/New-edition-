"""Map an edit timed to one voice take onto another take of the same script.

  python3 scripts/warp_props.py src/timelines/meta-scale-hi.json src/timelines/meta-scale-hi-alice.json \
      meta-scale-hi-alice/vo.wav out/alice-props.json

Pairs every word start (and each line end) of the new take with the same word in the old take, so
`Ep1FullRetimed9x16` plays the new voice while every scene, word reveal and sound lands on the new timing.
"""
import json, sys

old, new = json.load(open(sys.argv[1])), json.load(open(sys.argv[2]))
pairs = [(0.0, 0.0)]
for lo, ln in zip(old["lines"], new["lines"]):
    assert lo["id"] == ln["id"] and len(lo["words"]) == len(ln["words"]), f"line {lo['id']} differs"
    for wo, wn in zip(lo["words"], ln["words"]):
        pairs.append((wn["start"], wo["start"]))
    pairs.append((ln["end"], lo["end"]))
tail = 1.3
pairs.append((new["duration"] + tail, old["duration"] + tail))
out, last = [], (-1, -1)
for a, b in sorted(pairs):
    if a > last[0] + 1e-3 and b > last[1] + 1e-3:  # keep it strictly increasing both ways
        out.append([round(a, 3), round(b, 3)]); last = (a, b)
props = {"vo": sys.argv[3], "warp": out, "durationSec": round(new["duration"] + tail, 2)}
json.dump(props, open(sys.argv[4], "w"))
print(f"{len(out)} anchors, new length {props['durationSec']} s (old {old['duration'] + tail:.1f} s)")
