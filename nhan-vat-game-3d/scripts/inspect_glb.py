"""Read-only GLB 2.0 character inventory. Uses only Python's standard library."""
import argparse
import json
import math
import struct
import sys
from pathlib import Path


def load_glb(path):
    data = path.read_bytes()
    if len(data) < 20 or struct.unpack_from("<4sII", data) != (b"glTF", 2, len(data)):
        raise ValueError("Expected a complete GLB 2.0 file")
    doc = binary = None
    pos = 12
    while pos < len(data):
        size, kind = struct.unpack_from("<I4s", data, pos)
        pos += 8
        if size % 4 or pos + size > len(data):
            raise ValueError("Invalid chunk length")
        block = memoryview(data)[pos:pos + size]
        if kind == b"JSON" and pos == 20:
            doc = json.loads(block.tobytes())
        elif kind == b"BIN\0" and binary is None:
            binary = block
        elif doc is None or kind in (b"JSON", b"BIN\0"):
            raise ValueError("Invalid chunk order or duplicate chunk")
        pos += size
    if not isinstance(doc, dict) or doc.get("asset", {}).get("version") != "2.0":
        raise ValueError("Missing glTF 2.0 asset metadata")
    buffers = doc.get("buffers", [])
    if buffers and not buffers[0].get("uri"):
        if binary is None or not 0 <= len(binary) - buffers[0]["byteLength"] <= 3:
            raise ValueError("BIN length disagrees with buffer 0")
    return doc, binary


def ref(seq, key):
    if type(key) is not int or not 0 <= key < len(seq):
        raise ValueError(f"Index {key!r} out of range for {len(seq)} entries")
    return seq[key]


def rows(doc, binary, index, joints):
    """Read VEC4 skin attributes, including interleaved and normalized data."""
    a = ref(doc["accessors"], index)
    if a.get("sparse") or "bufferView" not in a:
        raise ValueError("Sparse or implicit skin data needs a glTF decoder")
    view = ref(doc["bufferViews"], a["bufferView"])
    if view["buffer"] != 0 or binary is None or "uri" in doc["buffers"][0]:
        raise ValueError("Only an embedded first buffer supports --weights")
    if "EXT_meshopt_compression" in view.get("extensions", {}):
        raise ValueError("Decode Meshopt before checking weights")
    ct = a["componentType"]
    norm = bool(a.get("normalized"))
    if a["type"] != "VEC4" or ct not in (5121, 5123, 5126):
        raise ValueError("Unexpected skin accessor type")
    if (joints and (norm or ct == 5126)) or (not joints and norm != (ct != 5126)):
        raise ValueError("Incorrect skin component type or normalization")
    unpack = struct.Struct("<4" + {5121: "B", 5123: "H", 5126: "f"}[ct])
    divisor = {5121: 255, 5123: 65535, 5126: 1}[ct]
    count = a["count"]
    step = view.get("byteStride", unpack.size)
    base = view.get("byteOffset", 0)
    offset = a.get("byteOffset", 0)
    length = view["byteLength"]
    if (min(base, offset) < 0 or step < unpack.size or count <= 0
            or base + length > doc["buffers"][0]["byteLength"]
            or offset + step * (count - 1) + unpack.size > length):
        raise ValueError("Skin attribute exceeds its buffer view")
    for k in range(count):
        v = unpack.unpack_from(binary, base + offset + k * step)
        yield v if joints else tuple(x / divisor for x in v)


def check_weights(doc, binary, primitive, size, count):
    if "KHR_draco_mesh_compression" in primitive.get("extensions", {}):
        raise ValueError("Decode Draco before checking weights")
    attrs = primitive["attributes"]
    slots = {k.split("_", 1)[1] for k in attrs if k.startswith(("JOINTS_", "WEIGHTS_"))}
    if "0" not in slots:
        raise ValueError("Skin used without JOINTS_0 and WEIGHTS_0")
    streams = []
    for slot in sorted(slots):
        for name in ("JOINTS_", "WEIGHTS_"):
            acc = attrs[name + slot]
            if ref(doc["accessors"], acc)["count"] != count:
                raise ValueError(f"{name}{slot} vertex count differs from POSITION")
            streams.append(rows(doc, binary, acc, name == "JOINTS_"))
    for i, row in enumerate(zip(*streams)):
        indices = [v for values in row[::2] for v in values]
        weights = [v for values in row[1::2] for v in values]
        if max(indices) >= size:
            raise ValueError(f"Vertex {i} references a joint outside its skin")
        if not all(math.isfinite(w) and 0 <= w <= 1 for w in weights) or abs(sum(weights) - 1) > .001:
            raise ValueError(f"Invalid weights at vertex {i} (sum {sum(weights):.6g})")


def inspect(path, args):
    doc, binary = load_glb(path)
    skins, nodes, meshes = (doc.get(k, []) for k in ("skins", "nodes", "meshes"))
    accessors = doc.get("accessors", [])
    clips = [a.get("name", "") for a in doc.get("animations", []) if a.get("channels")]
    links = sum(1 for key in ("buffers", "images") for v in doc.get(key, [])
                if "uri" in v and not v["uri"].lower().startswith("data:"))
    uses = set()
    for node in nodes:
        if "mesh" in node:
            ref(meshes, node["mesh"])
        if "skin" in node:
            skin = ref(skins, node["skin"])
            if not skin["joints"] or "mesh" not in node:
                raise ValueError("Unusable skin binding")
            for joint in skin["joints"]:
                ref(nodes, joint)
            uses.add((node["mesh"], node["skin"]))
    vertices = triangles = morphs = checked = primitives = 0
    for mi, mesh in enumerate(meshes):
        morphs += max((len(p.get("targets", [])) for p in mesh["primitives"]), default=0)
        for pi, p in enumerate(mesh["primitives"]):
            primitives += 1
            n = ref(accessors, p["attributes"]["POSITION"])["count"]
            vertices += n
            k = ref(accessors, p["indices"])["count"] if "indices" in p else n
            mode = p.get("mode", 4)
            if mode == 4 and k % 3:
                raise ValueError("TRIANGLES count must be divisible by 3")
            triangles += k // 3 if mode == 4 else max(0, k - 2) if mode in (5, 6) else 0
            if args.weights:
                for mesh_id, skin_id in sorted(uses):
                    if mesh_id != mi:
                        continue
                    try:
                        check_weights(doc, binary, p, len(skins[skin_id]["joints"]), n)
                    except (ValueError, KeyError) as exc:
                        raise ValueError(f"Mesh {mi}, primitive {pi}, skin {skin_id}: {exc}") from exc
                    checked += n
    issues = []
    if not vertices:
        issues.append("No mesh positions")
    if (args.skin or args.weights) and not uses:
        issues.append("No mesh node with a skin")
    if args.offline and links:
        issues.append("Contains external image or buffer URI")
    missing = sorted(set(args.clips or []) - set(clips))
    if missing:
        issues.append("Missing clips: " + ", ".join(missing))
    return dict(file=path.name, size=path.stat().st_size, meshes=len(meshes),
                primitives=primitives, vertices=vertices, triangles=triangles,
                skin_joints=[len(s["joints"]) for s in skins], skin_bindings=len(uses),
                clips=clips, morph_targets=morphs, external_uris=links,
                checked_weight_rows=checked, issues=issues)


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("paths", nargs="+", type=Path)
    ap.add_argument("--skin", action="store_true", help="Require a mesh with a skin")
    ap.add_argument("--weights", action="store_true", help="Also check embedded JOINTS and WEIGHTS")
    ap.add_argument("--offline", action="store_true", help="Reject external image and buffer URIs")
    ap.add_argument("--clips", nargs="+", help="Required clip names, exact case. Put paths first.")
    args = ap.parse_args()
    failed = False
    for path in args.paths:
        try:
            report = inspect(path, args)
        except (OSError, ValueError, KeyError, TypeError, AttributeError, struct.error, IndexError) as exc:
            report = dict(file=path.name, issues=[str(exc)])
        failed |= bool(report["issues"])
        print(json.dumps(report, ensure_ascii=False))
    return int(failed)


if __name__ == "__main__":
    sys.exit(main())
