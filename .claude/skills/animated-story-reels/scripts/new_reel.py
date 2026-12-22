"""Start a new animated story reel from the starter.

  python3 new_reel.py <slug> <Name>     e.g.  new_reel.py credit-score CreditScore     (run inside reel-studio/)

Creates src/<slug>/<Name>Reel.tsx (a copy of storykit/StarterReel.tsx) and registers composition <Name>9x16 in Root.tsx.
Expects src/timelines/<slug>.json (from draft_timeline.py or scripts/align_vo.py). The copied scenes still use the
starter's line ids: rewrite K, the scenes, TOPS and SFX for the new script.
"""
import pathlib, re, sys

if len(sys.argv) != 3 or not re.fullmatch(r"[a-z0-9-]+", sys.argv[1]) or not re.fullmatch(r"[A-Z][A-Za-z0-9]*", sys.argv[2]):
    sys.exit(__doc__)
slug, name = sys.argv[1:]
src = pathlib.Path("src")
root, starter, dst = src / "Root.tsx", src / "storykit/StarterReel.tsx", src / slug / f"{name}Reel.tsx"
if not starter.exists():
    sys.exit("run this inside reel-studio/")
if dst.exists() or f'id="{name}9x16"' in root.read_text():
    sys.exit(f"{dst} or composition {name}9x16 already exists")
const = re.sub(r"(?<=[a-z0-9])(?=[A-Z])", "_", name).upper() + "_SEC"

code = starter.read_text()
code = code.replace('"../timelines/story-starter.json"', f'"../timelines/{slug}.json"').replace('from "./kit"', 'from "../storykit/kit"')
code = code.replace("StarterReel", f"{name}Reel").replace("STARTER_SEC", const)
dst.parent.mkdir(exist_ok=True)
dst.write_text(code)

r = root.read_text()
r = r.replace("\nexport const RemotionRoot", f'import {{ {name}Reel, {const} }} from "./{slug}/{name}Reel";\n\nexport const RemotionRoot', 1)
r = r.replace("  <>\n", f'''  <>
    <Folder name="{name}">
      <Composition id="{name}9x16" component={{{name}Reel}} width={{1080}} height={{1920}} fps={{60}} durationInFrames={{Math.round({const} * 60)}} />
    </Folder>
''', 1)
root.write_text(r)
print(f"created {dst}, registered {name}9x16")
if not (src / f"timelines/{slug}.json").exists():
    print(f"missing: src/timelines/{slug}.json (draft_timeline.py or scripts/align_vo.py)")
