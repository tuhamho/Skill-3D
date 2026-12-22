"""Các lớp mắt và miệng trên một mặt cong, dùng trong Blender. Không ghi tệp."""
from math import cos, sin, tau, isfinite

import bpy


def build_face(name="Face", *, span=1.0, gaze=(0.0, 0.0), steps=32,
               curvature=0.20, iris=(0.10, 0.43, 0.63), collection=None):
    """Đặt gốc giữa hai mắt. +X là bên trái nhân vật nhìn về -Y, +Z hướng lên."""
    if not isinstance(name, str) or not name.strip():
        raise ValueError("Cần tên cụm mặt")
    if not isfinite(span) or not 1e-4 <= span <= 1e4:
        raise ValueError("span phải thuộc [0.0001, 10000]")
    if type(steps) is not int or not 12 <= steps <= 128:
        raise ValueError("steps phải là số nguyên từ 12 đến 128")
    if not 0 <= curvature <= 0.6:
        raise ValueError("curvature phải thuộc [0, 0.6]")
    if len(gaze) != 2 or not all(-1 <= c <= 1 for c in gaze):
        raise ValueError("gaze cần hai số thuộc [-1, 1]")
    if len(iris) != 3 or not all(0 <= c <= 1 for c in iris):
        raise ValueError("iris cần ba kênh RGB tuyến tính thuộc [0, 1]")

    ink = (0.024, 0.012, 0.035)
    palette = {
        "White": (0.93, 0.92, 0.92), "Lash": ink,
        "Rim": tuple(c * .16 for c in iris), "Iris": tuple(iris),
        "Pupil": (.009, .006, .02), "Glint": (1.0, .99, .93),
        "Light": tuple(c * .70 + .28 for c in iris),
        "Mouth": (.115, .018, .036), "Brow": (.070, .026, .034),
    }
    verts, faces, colors = [], [], []
    changes = {k: {} for k in ("Blink.L", "Blink.R", "BrowUp", "Smile", "JawOpen")}

    def vertex(x, z, layer, **delta):
        i = len(verts)
        verts.append((span * x, span * (curvature * x * x - layer), span * z))
        for key, dz in delta.items():
            changes[key][i] = span * dz
        return i

    def face(indices, color):
        faces.append(indices)
        colors.append(color)

    def strip(pairs, color):
        for (a, b), (c, d) in zip(pairs, pairs[1:]):
            face((a, c, d, b), color)

    samples = [2 * i / steps - 1 for i in range(steps + 1)]
    for side, key in ((1, "Blink.L"), (-1, "Blink.R")):
        cx = .5 * side

        def eye(x, offset, depth, thickness=0.0):
            u = (x - cx) / .34
            seam = .028 * side * u + .018 * (1 - u * u)
            # Giữ bề dày nét mi khi nhắm. Màu mắt co vào sau nét mi.
            return vertex(x, seam + offset + thickness, depth, **{key: -.986 * offset})

        white, upper, lower, brow = [], [], [], []
        for u in samples:
            x = cx + .34 * u
            a = 1 - u * u
            h = .004 + .212 * (a ** .72)
            white.append((eye(x, -h, .002), eye(x, h, .002)))
            upper.append((eye(x, h, .020, -.008), eye(x, h, .020, .008 + .027 * a)))
            lower.append((eye(x, -h, .019, -.005 - .009 * a), eye(x, -h, .019, .006)))
            arch = .333 + .049 * a - .021 * side * u
            lift = .071 - .026 * side * u
            brow.append((vertex(x, arch, .012, BrowUp=lift),
                         vertex(x, arch + .006 + .031 * a, .012, BrowUp=lift)))
        for band, material in ((white, "White"), (upper, "Lash"),
                               (lower, "Lash"), (brow, "Brow")):
            strip(band, material)

        ix, iz = cx + .073 * gaze[0], .021 * gaze[1]

        def disk(x, z, rx, rz, depth, bands):
            center = eye(x, z, depth)
            last = None
            for radius, material in bands:
                ring = [eye(x + radius * rx * cos(tau * i / steps),
                            z + radius * rz * sin(tau * i / steps), depth)
                        for i in range(steps)]
                for i in range(steps):
                    j = (i + 1) % steps
                    indices = ((center, ring[i], ring[j]) if last is None else
                               (last[i], ring[i], ring[j], last[j]))
                    shade = "Light" if material == "Iris" and sin(tau * (i + .5) / steps) < -.52 else material
                    face(indices, shade)
                last = ring

        disk(ix, iz, .147, .169, .009, ((.43, "Pupil"), (.89, "Iris"), (1, "Rim")))
        disk(ix - .049, iz + .073, .033, .036, .015, ((1, "Glint"),))
        disk(ix + .052, iz - .066, .014, .014, .015, ((1, "Glint"),))

    lips = []
    for u in samples:
        a = 1 - u * u
        z = -.51 - .007 * a
        lift = .083 * u * u - .012
        lips.append((vertex(.23 * u, z - .004 - .007 * a, .014, Smile=lift, JawOpen=-.129 * a),
                     vertex(.23 * u, z + .004 + .004 * a, .014, Smile=lift, JawOpen=.018 * a)))
    strip(lips, "Mouth")

    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    for label, rgb in palette.items():
        mat = bpy.data.materials.new(f"{name}.{label}")
        mat.diffuse_color = (*rgb, 1.0)
        if mat.node_tree is None:
            mat.use_nodes = True
        shader = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
        shader.inputs["Base Color"].default_value = (*rgb, 1.0)
        shader.inputs["Roughness"].default_value = .65
        mesh.materials.append(mat)
    slots = {label: i for i, label in enumerate(palette)}
    for polygon, label in zip(mesh.polygons, colors):
        polygon.material_index = slots[label]
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    (collection if collection is not None else bpy.context.collection).objects.link(obj)
    obj.shape_key_add(name="Basis", from_mix=False)
    for label, offsets in changes.items():
        block = obj.shape_key_add(name=label, from_mix=False)
        # Blender can initialize newly added shape keys at full strength.
        block.value = 0.0
        for index, amount in offsets.items():
            block.data[index].co.z += amount
    return obj


if __name__ == "__main__":
    demo = build_face(gaze=(.25, .1))
    demo.data.shape_keys.key_blocks["Smile"].value = .75
    print("Face:", demo.name, len(demo.data.polygons), "faces")
