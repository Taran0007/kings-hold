#!/usr/bin/env python3
"""Validate a King's Hold model zip (or folder) from Astra/ChatGPT.

Usage: python3 tools/check_models.py <kings-hold-models.zip | folder>
Checks, per expected .glb: GLB magic/version, embedded JSON chunk,
animation clip names (characters), named nodes, triangle estimate,
file size, and total size impact on the single-file HTML build
(base64 embedding adds ~33%). Partial zips are fine: missing models
just keep their procedural fallback in game.
"""
import json, struct, sys, zipfile
from pathlib import Path

EXPECTED = """king archer villager grunt runner shieldbearer brute spitter shaman
golden-goblin pusher giant tower-arrow tower-frost tower-cannon tower-ballista
keep gate palisade hut forge market stable shrine gold-mine build-pad chest
coin gem tree-pine tree-leafy rocks ruins props-village banner-pole torch
boulder projectiles""".split()
EXPECTED = [n + ".glb" for n in EXPECTED]
CHARACTERS = set(EXPECTED[:12])
PRIORITY = ["king.glb","archer.glb","grunt.glb","giant.glb","tower-arrow.glb",
            "tower-frost.glb","tower-cannon.glb","tower-ballista.glb",
            "keep.glb","chest.glb"]
WANT_ANIMS = {"Idle","Run","Attack","Hit","Death","Celebrate"}
WANT_NODES = {  # nodes game code will look up by name (subset is a warning)
 "king.glb":{"Cape"}, "archer.glb":{"Bow","Quiver"},
 "tower-frost.glb":{"Crystal"}, "tower-cannon.glb":{"Barrel","CannonMount"},
 "tower-ballista.glb":{"BallistaMount","Bolt"}, "keep.glb":{"Flag"},
 "gate.glb":{"Door.L","Door.R"}, "palisade.glb":{"WallStraight","WallCorner"},
 "forge.glb":{"Hammer"}, "stable.glb":{"HorseHead"}, "shrine.glb":{"Crystal"},
 "gold-mine.glb":{"Cart"}, "build-pad.glb":{"PadTop"},
 "chest.glb":{"Lid","Treasure"}, "coin.glb":{"Coin","CoinStack"},
}

def parse_glb(data):
    if len(data) < 20 or data[:4] != b"glTF":
        return None, "not a GLB (bad magic)"
    version, length = struct.unpack_from("<II", data, 4)
    if version != 2:
        return None, f"glTF version {version}, want 2"
    clen, ctype = struct.unpack_from("<I4s", data, 12)
    if ctype != b"JSON":
        return None, "first chunk is not JSON"
    try:
        return json.loads(data[20:20+clen]), None
    except Exception as e:
        return None, f"bad JSON chunk: {e}"

def triangles(g):
    total = 0
    for mesh in g.get("meshes", []):
        for prim in mesh.get("primitives", []):
            idx = prim.get("indices")
            if idx is not None:
                total += g["accessors"][idx].get("count", 0) // 3
            else:
                pos = prim.get("attributes", {}).get("POSITION")
                if pos is not None:
                    total += g["accessors"][pos].get("count", 0) // 3
    return total

def load(path):
    p = Path(path)
    if p.is_dir():
        return {f.name: f.read_bytes() for f in p.rglob("*") if f.is_file()}
    with zipfile.ZipFile(p) as z:
        return {Path(n).name: z.read(n) for n in z.namelist()
                if not n.endswith("/")}

def main():
    if len(sys.argv) != 2:
        print(__doc__); return 2
    files = load(sys.argv[1])
    glbs = {n: d for n, d in files.items() if n.lower().endswith(".glb")}
    present = [n for n in EXPECTED if n in glbs]
    missing = [n for n in EXPECTED if n not in glbs]
    extra = sorted(set(glbs) - set(EXPECTED))
    print(f"Models: {len(present)}/{len(EXPECTED)} present"
          f"  (priority set: {sum(n in glbs for n in PRIORITY)}/{len(PRIORITY)})")
    if missing: print("Missing (procedural fallback stays):", ", ".join(missing))
    if extra: print("Unexpected .glb (check names):", ", ".join(extra))
    if "manifest.json" not in files: print("Note: no manifest.json in zip")
    total = 0; problems = 0
    for name in present:
        data = glbs[name]; total += len(data)
        g, err = parse_glb(data)
        if err:
            print(f"  FAIL {name}: {err}"); problems += 1; continue
        notes = []
        if name in CHARACTERS:
            anims = {a.get("name") for a in g.get("animations", [])}
            want = (WANT_ANIMS - {"Run"}) | {"Push"} if name == "pusher.glb" else WANT_ANIMS
            if want - anims: notes.append("missing anims " + ",".join(sorted(want - anims)))
            if not g.get("skins"): notes.append("no skin/rig")
        nodes = {n.get("name") for n in g.get("nodes", [])}
        miss = WANT_NODES.get(name, set()) - nodes
        if miss: notes.append("missing nodes " + ",".join(sorted(miss)))
        tris = triangles(g)
        if tris > 6000: notes.append(f"{tris} tris (over 6k budget)")
        ext = [i.get("uri","") for i in g.get("images", []) if not i.get("uri","").startswith("data:")]
        if any(ext): notes.append("external texture URI (must be embedded)")
        print(f"  {'WARN' if notes else 'ok  '} {name}: {len(data)//1024} KB, ~{tris} tris"
              + ("; " + "; ".join(notes) if notes else ""))
        problems += bool(notes)
    print(f"Total GLB size: {total/1e6:.2f} MB -> standalone HTML grows by "
          f"~{total*4/3/1e6:.2f} MB (base64). Current game is ~0.86 MB.")
    if total > 6_000_000:
        print("WARN: over 6 MB of models - consider 512px textures / decimation "
              "before embedding, or ship models as separate files.")
    print("Result:", "clean" if problems == 0 else f"{problems} file(s) need attention")
    return 0

if __name__ == "__main__":
    sys.exit(main())
