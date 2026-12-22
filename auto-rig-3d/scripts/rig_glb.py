"""Blender background. Bind a static upright T-pose and probe the evaluated skin."""
import argparse
import json
import math
from pathlib import Path
import struct
import sys

import bpy
from mathutils import Matrix, Vector


def require(ok, message):
    if not ok:
        raise ValueError(message)


def inspect_glb(data):
    require(len(data) >= 20, "GLB bị cắt")
    magic, version, size, n, kind = struct.unpack_from("<4sIII4s", data)
    require(magic == b"glTF" and version == 2 and size == len(data)
            and kind == b"JSON" and n <= size - 20, "Cần GLB 2.0")
    doc = json.loads(data[20:20+n])
    require(not doc.get("skins") and not doc.get("animations"), "Đã có skin hoặc clip")
    for key in ("images", "buffers"):
        for item in doc.get(key, []):
            require("uri" not in item or item["uri"].startswith("data:"), "Có URI ngoài")
    require(doc.get("meshes"), "Thiếu mesh")
    for mesh in doc["meshes"]:
        for p in mesh["primitives"]:
            require(p.get("mode", 4) == 4 and not p.get("targets")
                    and "JOINTS_0" not in p["attributes"], "Cần lưới tam giác tĩnh")


def geometry(meshes):
    points = [(obj, [(obj.matrix_world @ v.co) for v in obj.data.vertices]) for obj in meshes]
    verts = [p for _, row in points for p in row]
    require(verts and all(math.isfinite(x) for v in verts for x in v), "Đỉnh lỗi")
    lo = Vector(map(min, zip(*verts)))
    hi = Vector(map(max, zip(*verts)))
    w, d, h = hi - lo
    require(h > 1e-5 and .65 < w/h < 1.55 and .015 < d/h < .55,
            "Kiểm tra T-pose, trục và phụ kiện")
    return points, Vector(((hi.x+lo.x)/2, (hi.y+lo.y)/2, lo.z)), h, w/(2*h)


def skeleton(span, custom):
    joints = dict(hips=[0,0,.50], waist=[0,0,.62], chest=[0,0,.76],
                  neck=[0,0,.825], head=[0,0,.875], crown=[0,0,.99])
    edges = [("Hips","hips","waist",None), ("Spine","waist","chest","Hips"),
             ("Chest","chest","neck","Spine"), ("Neck","neck","head","Chest"),
             ("Head","head","crown","Neck")]
    for side, sign in [(".L",1),(".R",-1)]:
        for key, x, y, z in [
            ("shoulder",.21*span,0,.79), ("elbow",.54*span,0,.79),
            ("wrist",.83*span,0,.79), ("tips",span,0,.79),
            ("hip",.055,0,.50), ("knee",.055,-.012,.27),
            ("ankle",.055,0,.055), ("toe",.055,-.10,.025)]:
            joints[key+side] = [x*sign,y,z]
        for name, a, b, parent in [
            ("Clavicle","chest","shoulder","Chest"), ("UpperArm","shoulder","elbow","Clavicle"),
            ("Forearm","elbow","wrist","UpperArm"), ("Hand","wrist","tips","Forearm"),
            ("Thigh","hip","knee","Hips"), ("Shin","knee","ankle","Thigh"),
            ("Foot","ankle","toe","Shin")]:
            edges.append((name+side, a if a=="chest" else a+side, b+side,
                          parent if parent in ("Chest","Hips") else parent+side))
    require(isinstance(custom, dict) and not custom.keys()-joints.keys(), "Sai tên mốc")
    joints.update(custom)
    for key,v in joints.items():
        require(isinstance(v,list) and len(v)==3 and all(type(x) in (int,float)
                and math.isfinite(x) and abs(x)<2 for x in v), "Sai mốc "+key)
    bones = {}
    for name, a, b, parent in edges:
        start, end = Vector(joints[a]), Vector(joints[b])
        require((end-start).length > .005, "Xương quá ngắn "+name)
        bones[name] = start, end, parent
    return bones


def bind(meshes, custom=None):
    points, origin, height, span = geometry(meshes)
    bones = skeleton(span, {} if custom is None else custom)
    arm = bpy.data.armatures.new("Biped")
    rig = bpy.data.objects.new("Biped", arm)
    bpy.context.collection.objects.link(rig)
    rig.location = origin
    bpy.context.view_layer.objects.active = rig
    rig.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    try:
        for name, (a,b,parent) in bones.items():
            bone = arm.edit_bones.new(name)
            bone.head, bone.tail = a*height, b*height
            if parent:
                bone.parent = arm.edit_bones[parent]
                bone.use_connect = (bone.parent.tail-bone.head).length < 1e-6*height
    finally:
        bpy.ops.object.mode_set(mode="OBJECT")
    segments = [(name,a,b-a,(b-a).length_squared) for name,(a,b,_) in bones.items()]
    for obj,row in points:
        require(not obj.vertex_groups and not obj.find_armature(), "Lưới đã gắn xương")
        if obj.data.users > 1:
            obj.data = obj.data.copy()
        # glTF skins ignore the mesh node transform. Bake it into armature space.
        world = rig.matrix_world.inverted() @ obj.matrix_world
        obj.data.transform(world)
        if world.to_3x3().determinant() < 0:
            obj.data.flip_normals()
        obj.parent = rig
        obj.matrix_parent_inverse = Matrix.Identity(4)
        obj.matrix_basis = Matrix.Identity(4)
        groups = {name:obj.vertex_groups.new(name=name) for name in bones}
        for i,v in enumerate(row):
            p = (v-origin)/height
            scores = []
            for name,a,axis,ll in segments:
                if (name.endswith(".L") and p.x < -.008) or (name.endswith(".R") and p.x > .008):
                    continue
                r = p-a
                t = min(1.,max(0.,r.dot(axis)/ll))
                dist = (r-axis*t).length_squared
                scores.append((dist,name))
            best = sorted(scores)[:4]
            weights = [(math.exp(-(d-best[0][0])/.00125), k) for d,k in best]
            weights = [(w,k) for w,k in weights if w > .001]
            total = sum(w for w,_ in weights)
            for w,k in weights:
                groups[k].add([i], w/total, "REPLACE")
        obj.modifiers.new("Skin","ARMATURE").object = rig
    bpy.context.view_layer.update()
    return rig


def probe(rig, meshes):
    """Compare evaluated mesh positions in rest, bent and restored states."""
    _, _, h, _ = geometry(meshes)
    labels = []
    for obj in meshes:
        for v in obj.data.vertices:
            weights = [(g.weight,obj.vertex_groups[g.group].name) for g in v.groups if g.weight > 0]
            require(1 <= len(weights) <= 4 and abs(sum(w for w,_ in weights)-1)<1e-4
                    and all(k in rig.data.bones for _,k in weights), "Trọng số lỗi")
            labels.append(max(weights)[1])

    def snapshot():
        bpy.context.view_layer.update()
        graph = bpy.context.evaluated_depsgraph_get()
        out = []
        for obj in meshes:
            ev = obj.evaluated_get(graph)
            out.extend(ev.matrix_world @ v.co for v in ev.data.vertices)
        require(len(out)==len(labels) and all(math.isfinite(x) for p in out for x in p),
                "Lưới biến dạng lỗi")
        return out

    rest = snapshot()
    raw = [o.matrix_world @ v.co for o in meshes for v in o.data.vertices]
    require(max((a-b).length for a,b in zip(raw,rest)) < h*1e-4, "Sai tư thế nghỉ")
    report = {"vertices":len(rest), "bones":len(rig.data.bones), "motion":{}}
    for part, distal in [("Forearm","Hand"), ("Shin","Foot")]:
        for side, other in [(".L",".R"),(".R",".L")]:
            key = part+side
            bone = rig.pose.bones[key]
            old = bone.matrix_basis.copy()
            try:
                bone.rotation_mode = "XYZ"
                bone.rotation_euler.x = math.radians(35)
                posed = snapshot()
            finally:
                bone.matrix_basis = old
                bpy.context.view_layer.update()
            diff = [(a-b).length/h for a,b in zip(rest,posed)]
            move = max((d for d,k in zip(diff,labels) if k in (key,distal+side)), default=0)
            leak = max((d for d,k in zip(diff,labels) if k==distal+other), default=0)
            require(move > .025 and leak < .002, "Biến dạng bất thường "+key)
            report["motion"][key] = dict(travel=round(move,6), leak=round(leak,6))
    require(max((a-b).length for a,b in zip(rest,snapshot())) < h*1e-5, "Không về nghỉ")
    return report


def load_scene(path):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    require("FINISHED" in bpy.ops.import_scene.gltf(filepath=str(path)), "Lỗi nhập")
    objects = list(bpy.context.scene.objects)
    shapes = {b.custom_shape for o in objects if o.type=="ARMATURE" for b in o.pose.bones}
    objects = [o for o in objects if o not in shapes]
    bpy.context.view_layer.update()
    require(all(o.type in ("EMPTY","MESH","ARMATURE") for o in objects), "Có đèn hoặc camera")
    return [o for o in objects if o.type=="MESH"], [o for o in objects if o.type=="ARMATURE"]


def export_scene(path):
    result = bpy.ops.export_scene.gltf(filepath=str(path), export_format="GLB",
            check_existing=False, export_animations=False, export_skins=True,
            export_all_influences=False, export_leaf_bone=False, use_selection=True)
    require("FINISHED" in result, "Lỗi xuất")


def process(src, dst, custom=None):
    require(bpy.app.background, "Chạy trong phiên Blender nền riêng")
    require(src.suffix.lower()==".glb" and dst.suffix==".glb" and src!=dst,
            "Dùng hai tên .glb khác nhau")
    require(not dst.exists(), "Đích đã tồn tại")
    inspect_glb(src.read_bytes())
    meshes, arms = load_scene(src)
    require(not arms and meshes, "Cần lưới tĩnh")
    rig = bind(meshes, custom)
    before = probe(rig, meshes)
    bpy.ops.object.select_all(action="DESELECT")
    for obj in [rig,*meshes]:
        obj.select_set(True)
    export_scene(dst)
    meshes, arms = load_scene(dst)
    require(len(arms)==1, "Sai số bộ xương khi nhập lại")
    after = probe(arms[0], meshes)
    return {"before":before,"reloaded":after}


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("source",type=Path)
    parser.add_argument("output",type=Path)
    parser.add_argument("--joints",type=Path)
    args = parser.parse_args(sys.argv[sys.argv.index("--")+1:])
    marks = json.loads(args.joints.read_text(encoding="utf-8")) if args.joints else {}
    print("RIG_OK",json.dumps(process(args.source.resolve(),args.output.resolve(),marks)))
