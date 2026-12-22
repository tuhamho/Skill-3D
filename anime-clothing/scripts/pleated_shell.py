"""Lưới vải mở hai đầu theo trục -Z, với UV, nếp dọc, dải viền và ghim cạp."""
from math import cos, sin, tau, isfinite
import bpy


def build_garment(kind="skirt", *, name="Cloth", top=None, hem=None, length=None,
                  folds=None, depth=None, rows=12, samples=8, aspect=.82,
                  lace=.0, collection=None):
    """Kích thước là bán kính X và chiều dài theo đơn vị Blender."""
    defaults = {"skirt": (.17, .36, .43, 14, .018),
                "sleeve": (.061, .083, .30, 8, .006)}
    if kind not in defaults:
        raise ValueError("Chọn skirt hoặc sleeve")
    top, hem, length, folds, depth = [d if x is None else x for x, d in
                                      zip((top, hem, length, folds, depth), defaults[kind])]
    if any(not isfinite(x) or not 1e-5 <= x <= 1e3 for x in (top, hem, length)):
        raise ValueError("Bán kính và chiều dài phải dương, hữu hạn")
    for value, lo, hi, label in ((folds, 3, 64, "folds"), (samples, 4, 24, "samples"),
                                 (rows, 3, 128, "rows")):
        if type(value) is not int or not lo <= value <= hi:
            raise ValueError(f"{label} phải là số nguyên từ {lo} đến {hi}")
    if not 0 <= depth < .45 * min(top, hem) or not .3 <= aspect <= 2:
        raise ValueError("Nếp quá sâu hoặc tỉ lệ tiết diện ngoài [0.3, 2]")
    if not 0 <= lace <= length * .18:
        raise ValueError("Bề rộng viền chỉ được từ 0 đến 18% chiều dài")
    n = folds * samples
    verts, faces, uv = [], [], []
    last = rows + int(lace > 0)
    for i in range(last + 1):
        t = min(i / rows, 1.)
        for j in range(n):
            angle = tau * j / n + tau / 4
            phase = tau * j / samples
            # Nếp mở từ từ ở cạp, rãnh hẹp hơn sống nếp.
            wave = .8 * cos(phase) - .2 * cos(2 * phase)
            r = top + (hem - top) * t + depth * wave * t * t * (3 - 2 * t)
            z = -length * t
            if i > rows:
                z -= lace * (.68 + .32 * cos(phase))
                r += .12 * lace
            verts.append((r * cos(angle), r * aspect * sin(angle), z))
            if i == last:
                continue
            a, b = i * n + j, i * n + (j + 1) % n
            faces.append((a, a + n, b + n, b))
            u, v, w, q = j / n, 1 - i / last, (j + 1) / n, 1 - (i + 1) / last
            uv.extend(((u, v), (u, q), (w, q), (w, v)))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    layer = mesh.uv_layers.new(name="FabricUV")
    for loop, coords in zip(layer.data, uv):
        loop.uv = coords
    for edge in mesh.edges:
        edge.use_seam = all(i % n == 0 for i in edge.vertices)
    for poly in mesh.polygons:
        poly.use_smooth = True
        if poly.index >= rows * n:
            poly.material_index = 1
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    (collection if collection is not None else bpy.context.collection).objects.link(obj)
    for label, rgb in [("Fabric", (.15, .20, .36)), ("Lace", (.86, .78, .66))][:1 + int(lace > 0)]:
        mat = bpy.data.materials.new(f"{name}.{label}")
        mat.diffuse_color = (*rgb, 1.)
        if mat.node_tree is None:
            mat.use_nodes = True
        bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
        bsdf.inputs["Base Color"].default_value = (*rgb, 1.)
        bsdf.inputs["Roughness"].default_value = .86
        mesh.materials.append(mat)
    pin = obj.vertex_groups.new(name="Pin")
    pin.add(list(range(n)), 1., "REPLACE")
    pin.add(list(range(n, 2 * n)), .45, "REPLACE")
    attachment = obj.vertex_groups.new(name="Front")
    attachment.add([(n + 1) // 2], 1., "REPLACE")
    return obj


if __name__ == "__main__":
    demo = build_garment(lace=.024)
    print("Cloth:", demo.name, len(demo.data.polygons), "faces")
