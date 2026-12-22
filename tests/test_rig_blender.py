"""Blender 5.1. Round trip real GLB bytes in a temporary directory, including a no-overwrite check."""
import importlib.util
import tempfile
import json
from pathlib import Path
import struct
import sys

import bpy

sys.dont_write_bytecode = True
root = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("rig_glb", root/"auto-rig-3d/scripts/rig_glb.py")
rig = importlib.util.module_from_spec(spec)
spec.loader.exec_module(rig)
def expect_error(fn, detail):
    try:
        fn()
    except ValueError as exc:
        assert detail in str(exc), exc
    else:
        raise AssertionError(detail)


def sample():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    # Separate parts, offset origin, several rings along each limb.
    def add(name, location, scale):
        x,y,z = location
        bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=12,
                                           location=(x+1.2,y-.4,z+.3))
        obj = bpy.context.object
        obj.name = name
        obj.scale = scale
    add("Torso",(0,0,.64),(.105,.07,.18))
    add("Head",(0,0,.91),(.085,.08,.09))
    for sign in (-1,1):
        add("Arm",(.29*sign,0,.79),(.21,.029,.035))
        add("Leg",(.055*sign,0,.275),(.047,.043,.245))
        add("Boot",(.055*sign,-.03,.036),(.04,.08,.036))
    bpy.ops.object.select_all(action="SELECT")


def header(data):
    n, = struct.unpack_from("<I", data, 12)
    return json.loads(data[20:20+n])


def main(tmp):
    source = tmp/"test_rig_source.glb"
    target = tmp/"test_rig_bound.glb"
    sample()
    rig.export_scene(source)
    rig.inspect_glb(source.read_bytes())
    expect_error(lambda: rig.inspect_glb(b"oops"), "bị cắt")
    expect_error(lambda: rig.skeleton(.5, {"ankle":[0,0,0]}), "tên mốc")
    expect_error(lambda: rig.skeleton(.5, {"elbow.L":[.105,0,.79]}), "quá ngắn")
    expect_error(lambda: rig.process(source,source), "khác nhau")
    result = rig.process(source,target,{"knee.L":[.055,-.02,.27]})
    output = target.read_bytes()
    expect_error(lambda: rig.process(source,target), "Đích đã tồn tại")
    assert target.read_bytes() == output
    doc = header(output)
    assert len(doc["skins"]) >= 1
    assert all(len(s["joints"])==19 and "inverseBindMatrices" in s for s in doc["skins"])
    assert all({"WEIGHTS_0","JOINTS_0"} <= set(p["attributes"])
               for m in doc["meshes"] for p in m["primitives"])
    assert len(doc["meshes"]) == 8
    assert result["reloaded"]["bones"] == 19
    assert len(result["reloaded"]["motion"]) == 4
    expect_error(lambda: rig.inspect_glb(target.read_bytes()), "skin")
    meshes = [o for o in bpy.context.scene.objects if o.type=="MESH" and o.find_armature()]
    arm = next(o for o in bpy.context.scene.objects if o.type=="ARMATURE")
    assert any(len(v.groups)>1 for o in meshes for v in o.data.vertices)
    for obj in meshes:
        for mod in obj.modifiers:
            if mod.type=="ARMATURE":
                mod.show_viewport = False
    expect_error(lambda: rig.probe(arm,meshes), "Biến dạng")
    for g in meshes[0].vertex_groups:
        g.remove([0])
    expect_error(lambda: rig.probe(arm,meshes), "Trọng số")
    print("PASS_RIG",json.dumps(result), "GLB_BYTES",len(target.read_bytes()))


if __name__ == "__main__":
    with tempfile.TemporaryDirectory(prefix="test-rig-") as temp:
        main(Path(temp))
