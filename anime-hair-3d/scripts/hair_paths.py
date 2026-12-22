"""Dựng các dải tóc có tiết diện kín quanh đường dẫn trong Blender."""
from bisect import bisect_right
from math import cos, exp, isfinite, sin, tau

import bpy
from mathutils import Vector


def _frames(points):
    along = [(b - a).normalized() for a, b in zip(points, points[1:])]
    if any(d.length_squared < .5 for d in along):
        raise ValueError("Đường dẫn có hai điểm kề nhau trùng nhau")
    tangents = [along[0]]
    for a, b in zip(along, along[1:]):
        if a.dot(b) < -.985:
            raise ValueError("Đường dẫn gập ngược, cần thêm điểm chuyển tiếp")
        tangents.append((a + b).normalized())
    tangents.append(along[-1])
    old = tangents[0]
    ref = Vector((1, 0, 0)) if abs(old.x) < .9 else Vector((0, 1, 0))
    across = (ref - old * ref.dot(old)).normalized()
    frames = []
    for direction in tangents:
        across = old.rotation_difference(direction) @ across
        across.normalize()
        frames.append((across, direction.cross(across).normalized()))
        old = direction
    return frames


def _sample(guide, count):
    if not 2 <= len(guide) <= 1024:
        raise ValueError("Cần từ 2 đến 1024 điểm")
    if any(len(p) != 3 or not all(isfinite(v) and abs(v) <= 1e5 for v in p) for p in guide):
        raise ValueError("Mỗi điểm cần ba tọa độ hữu hạn trong khoảng ±100000")
    points = [Vector(p) for p in guide]
    _frames(points)
    lengths = [0.]
    for a, b in zip(points, points[1:]):
        lengths.append(lengths[-1] + (b - a).length)
    result = []
    for i in range(count + 1):
        s = i * lengths[-1] / count
        k = min(len(points) - 2, bisect_right(lengths, s) - 1)
        result.append(points[k].lerp(points[k + 1], (s - lengths[k]) / (lengths[k + 1] - lengths[k])))
    return result


def build_hair(guide, *, style="braid", name="Hair", radius=.05, turns=2,
               segments=64, sides=8, collection=None):
    """Trả về một mesh với UV và hai shape key dao động có độ trễ dọc lọn."""
    if style not in ("lock", "braid", "pony"):
        raise ValueError("style phải là lock, braid hoặc pony")
    if not 1e-5 <= radius <= 1e3 or not .25 <= turns <= 16:
        raise ValueError("Bán kính hoặc số vòng ngoài miền cho phép")
    if type(sides) is not int or not 4 <= sides <= 32:
        raise ValueError("sides cần số nguyên từ 4 đến 32")
    if type(segments) is not int or not 6 <= segments <= 512:
        raise ValueError("segments cần số nguyên từ 6 đến 512")
    if style == "braid" and segments < 20 * turns:
        raise ValueError("Tóc tết cần ít nhất 20 đoạn cho mỗi vòng")
    path = _sample(guide, segments)
    frames = _frames(path)
    count = {"lock": 1, "braid": 3, "pony": 5}[style]
    verts, faces, uv, modes = [], [], [], []
    for strand in range(count):
        base = len(verts)
        centers, sizes = [], []
        for i, (center, (u, v)) in enumerate(zip(path, frames)):
            t = i / segments
            phase = tau * strand / count
            scale = radius * (1 - .93 * t ** 2.6)
            if style == "braid":
                a = phase + tau * turns * t
                center = center + scale * (sin(a) * u + .60 * sin(2 * a) * v)
                sizes.append((.44 * scale, .40 * scale))
            elif style == "pony":
                a = phase + .46 * t
                spread = radius * (.31 + 1.04 * sin(2.45 * t))
                center = center + spread * (cos(a) * u + .74 * sin(a) * v)
                sizes.append((scale * (.17 + .46 * sin(2.5 * t)), scale * (.14 + .35 * sin(2.5 * t))))
            else:
                sizes.append((scale, .43 * scale))
            centers.append(center)
        # Xoay tiết diện theo tiếp tuyến riêng của từng nhánh tết.
        for i, ((u, v), center, (rx, ry)) in enumerate(zip(_frames(centers), centers, sizes)):
            t = i / segments
            lag = 1.6 * t + (.13 * strand if style == "pony" else 0)
            for j in range(sides):
                a = tau * j / sides
                verts.append(center + rx * cos(a) * u + ry * sin(a) * v)
                modes.append((t * t * cos(lag), -t * t * sin(lag)))
                if i == segments:
                    continue
                p = base + i * sides
                a0, b0 = p + j, p + (j + 1) % sides
                faces.append((a0, b0, b0 + sides, a0 + sides))
                uv.extend(((j / sides, t), ((j + 1) / sides, t),
                           ((j + 1) / sides, (i + 1) / segments), (j / sides, (i + 1) / segments)))
        for end in (0, segments):
            ring = list(range(sides)) if end else list(reversed(range(sides)))
            faces.append(tuple(base + end * sides + j for j in ring))
            uv.extend((.5 + .49 * cos(tau * j / sides), .5 + .49 * sin(tau * j / sides)) for j in ring)

    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    layer = mesh.uv_layers.new(name="StrandUV")
    for loop, coords in zip(layer.data, uv):
        loop.uv = coords
    for poly in mesh.polygons:
        poly.use_smooth = poly.index % (segments * sides + 2) < segments * sides
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    (collection if collection is not None else bpy.context.collection).objects.link(obj)
    obj.shape_key_add(name="Basis", from_mix=False)
    for k, label in enumerate(("SwingSin", "SwingCos")):
        key = obj.shape_key_add(name=label, from_mix=False)
        key.slider_min = -1
        key.value = 0.0
        for vert, factors in zip(key.data, modes):
            vert.co.x += radius * 1.5 * factors[k]
    return obj


def swing(obj, seconds, *, hz=1.3, amplitude=.7, damping=.0, frame=None):
    """Ép dao động theo giây. Truyền frame để ghi khóa vào chính cụm vừa tạo."""
    if not isfinite(seconds) or seconds < 0 or not 0 < hz <= 30:
        raise ValueError("Cần thời gian không âm và tần số trong (0, 30]")
    if not 0 <= amplitude <= 1 or not 0 <= damping <= 100:
        raise ValueError("Biên độ phải thuộc [0, 1], hệ số tắt dần thuộc [0, 100]")
    phase = tau * hz * seconds
    amount = amplitude * exp(-damping * seconds)
    blocks = obj.data.shape_keys.key_blocks
    for label, value in (("SwingSin", sin(phase)), ("SwingCos", cos(phase))):
        key = blocks[label]
        key.value = amount * value
        if frame is not None:
            key.keyframe_insert(data_path="value", frame=frame)


if __name__ == "__main__":
    demo = build_hair([(0, 0, 0), (0, .12, -.6), (.09, .16, -1.4)])
    swing(demo, .3)
    print("Hair:", demo.name, len(demo.data.polygons), "faces")
