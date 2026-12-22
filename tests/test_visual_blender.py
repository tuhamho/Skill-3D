"""Chạy bằng Blender --background --factory-startup --python-exit-code 1 --python <tệp>."""
import math
from pathlib import Path
from runpy import run_path
from collections import Counter
try:
    import bpy
except ModuleNotFoundError:
    import unittest
    if __name__ == "__main__":
        raise SystemExit("Dùng Blender --background --factory-startup --python-exit-code 1 --python <tệp>")
    raise unittest.SkipTest("Bài thử trực quan cần Python của Blender")

ROOT = Path(__file__).resolve().parents[1]


def load(folder, script):
    return run_path(str(ROOT / folder / "scripts" / (script + ".py")))


def counts():
    return tuple(len(table) for table in (bpy.data.objects, bpy.data.meshes, bpy.data.materials))


def reject(func, *args, **kwargs):
    before = counts()
    try:
        func(*args, **kwargs)
    except ValueError:
        assert counts() == before, "Lỗi đầu vào đã để lại dữ liệu"
        return
    raise AssertionError(f"Không chặn đầu vào sai {kwargs}")


def check_mesh(obj, boundary=None):
    mesh = obj.data
    assert not mesh.validate(verbose=True)
    assert all(math.isfinite(c) for v in mesh.vertices for c in v.co)
    assert min(p.area for p in mesh.polygons) > 0
    if boundary is not None:
        edges = Counter(key for p in mesh.polygons for key in p.edge_keys)
        assert max(edges.values()) == 2
        assert sum(n == 1 for n in edges.values()) == boundary
        uv = mesh.uv_layers.active.data
        assert all(0 <= c <= 1 for loop in uv for c in loop.uv)
        assert min(x.uv.x for x in uv) == 0 and max(x.uv.x for x in uv) == 1


def test_face():
    build = load("anime-face-3d", "face_patch")["build_face"]
    obj = build(span=.064, gaze=(1, -1))
    check_mesh(obj)
    assert all(p.normal.y < 0 for p in obj.data.polygons)
    keys = obj.data.shape_keys.key_blocks
    assert len(keys) == 6
    assert all(k.value == 0 for k in keys if k.name != "Basis")
    bpy.context.view_layer.update()
    resting = obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
    assert all((v.co-b.co).length < 1e-7 for v,b in zip(resting.data.vertices,keys["Basis"].data))
    for side, sign in (("L", 1), ("R", -1)):
        blink = keys["Blink." + side]
        moved = [v.co for v, b in zip(blink.data, keys["Basis"].data) if (v.co-b.co).length > 1e-7]
        assert moved and all(sign * v.x > 0 for v in moved)
        blink.value = 1
    keys["Smile"].value = keys["JawOpen"].value = 1
    evaluated = obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
    assert all(p.area > 0 and p.normal.y < 0 for p in evaluated.data.polygons)
    for mat in obj.data.materials:
        bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
        assert tuple(bsdf.inputs["Base Color"].default_value) == tuple(mat.diffuse_color)
    for opt in (dict(gaze=(2, 0)), dict(steps=2), dict(span=0), dict(iris=(0, 2, 1))):
        reject(build, **opt)
    print("PASS face")


def test_hair():
    mod = load("anime-hair-3d", "hair_paths")
    build = mod["build_hair"]
    guide = [(0, 0, 0), (0, .06, -.09), (.02, .085, -.25), (.03, .07, -.48)]
    for style, count in (("lock", 1), ("braid", 3), ("pony", 5)):
        obj = build(guide, style=style, radius=.021, turns=2.5, segments=80)
        check_mesh(obj, 0)
        assert len(obj.data.polygons) == count * (80 * 8 + 2)
        blocks = obj.data.shape_keys.key_blocks
        for k in ("SwingSin", "SwingCos"):
            assert blocks[k].value == 0
            for strand in range(count):
                offset = strand * 81 * 8
                for i in range(offset, offset + 8):
                    assert blocks[k].data[i].co == blocks["Basis"].data[i].co
        mod["swing"](obj, .5, amplitude=.6, damping=1.5, frame=13)
        magnitude = math.hypot(blocks["SwingSin"].value, blocks["SwingCos"].value)
        assert abs(magnitude - .6 * math.exp(-.75)) < 1e-6
        assert obj.data.shape_keys.animation_data.action
    reject(build, guide, segments=8)
    reject(build, guide, style="wrong")
    reject(build, [(0, 0, 0), (0, 0, 0)])
    reject(build, [(0, 0, 0), (1, 0, 0), (0, 0, 0)])
    reject(mod["swing"], obj, -1)
    print("PASS hair")


def test_cloth():
    build = load("anime-clothing", "pleated_shell")["build_garment"]
    for kind, lace in (("skirt", .021), ("sleeve", 0)):
        obj = build(kind, folds=8, samples=8, rows=10, lace=lace)
        check_mesh(obj, 128)
        assert len(obj.data.polygons) == (10 + int(bool(lace))) * 64
        assert sum(p.material_index == 1 for p in obj.data.polygons) == (64 if lace else 0)
        assert sum(e.use_seam for e in obj.data.edges) == 10 + int(bool(lace))
        assert all(obj.vertex_groups["Pin"].weight(i) == 1 for i in range(64))
        assert all(p.normal.x * p.center.x + p.normal.y * p.center.y > 0 for p in obj.data.polygons)
    for opt in (dict(depth=.5), dict(lace=-1), dict(folds=2), dict(length=float("nan"))):
        reject(build, **opt)
    print("PASS clothing")


def test_shader():
    mod = load("anime-shader", "matte_tones")
    make = mod["make_material"]
    assert abs(mod["linear_rgb"]("#808080")[0] - .2158605) < 1e-6
    for kind, color in (("skin", "#EAB694"), ("hair", "#38314A"), ("cloth", "#6078A1")):
        palette = mod["tones"](kind, color)
        assert all(0 < d < b < h < 1 for d, b, h in zip(*palette))
        for bands in (False, True):
            mat = make(kind, color, bands=bands)
            nodes = mat.node_tree.nodes
            shader = next(n for n in nodes if n.type == "BSDF_PRINCIPLED")
            assert shader.inputs["Base Color"].is_linked == bands
            assert shader.inputs["Metallic"].default_value == 0
            if bands:
                ramp = next(n for n in nodes if n.type == "VALTORGB").color_ramp
                assert len(ramp.elements) == 3
                for i, x in enumerate((.1, .5, .94)):
                    assert max(abs(a-b) for a, b in zip(ramp.evaluate(x), palette[i])) < 1e-5
    reject(make, "skin", "bad")
    reject(make, "glass", "#123456")
    reject(make, "cloth", "#112233", breaks=(.9, .2))
    reject(make, "hair", "#000000", direction=(0, 0, 0))
    print("PASS shader")


if __name__ == "__main__":
    for test in (test_face, test_hair, test_cloth, test_shader):
        test()
    print("PASS visual Blender")
