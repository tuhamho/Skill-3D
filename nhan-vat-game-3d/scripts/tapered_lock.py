"""Blender helper. Import add_lock in a modeling script, using Blender scene axes."""
from math import cos, sin, pi, radians, isfinite
import bpy
from mathutils import Vector


def _unit(v):
    if v.length < 1e-8:
        raise ValueError("Repeated point, cusp or zero-length guide")
    return v.normalized()


def _color(hexcode):
    h = hexcode.lstrip("#")
    if len(h) != 6:
        raise ValueError("Use six-digit sRGB hex colors")
    return Vector([int(h[i:i+2], 16) / 255 for i in (0, 2, 4)])


def _hair_material():
    m = bpy.data.materials.new("Hair · color")
    m.use_nodes = True
    shader = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    attr = m.node_tree.nodes.new("ShaderNodeVertexColor")
    attr.layer_name = "Tint"
    attr.location = (shader.location.x-260, shader.location.y)
    m.node_tree.links.new(attr.outputs["Color"], shader.inputs["Base Color"])
    shader.inputs["Roughness"].default_value = .78
    return m


def add_lock(name, profile, *, front=(0, -1, 0), sides=12, steps=4,
             palette=("743C61", "D4769F", "FFBDD1"), material=None,
             rig=None, bones=(), collection=None):
    """Sweep closed elliptical rings. Rows are (x,y,z,half_width,half_depth,roll_degrees).
    With a rig, use its rest-space coordinates and pass the bones in root-to-tip order.
    No file operations. The caller chooses how to save and export.
    """
    data = [tuple(map(float, row)) for row in profile]
    if len(data) < 2 or sides < 6 or steps < 1:
        raise ValueError("Need two profile rows, at least six sides and one step")
    if any(len(r) != 6 or not all(map(isfinite, r)) or min(r[3:5]) <= 0 for r in data):
        raise ValueError("Each profile row needs six numbers and positive radii")
    if rig is not None:
        if rig.type != "ARMATURE" or not bones or any(b not in rig.data.bones for b in bones):
            raise ValueError("Provide an armature with matching bones")
        if len(bones) != len(set(bones)):
            raise ValueError("Duplicate bones")
    elif bones:
        raise ValueError("Bones require a rig")
    shade, base, light = map(_color, palette)
    points = [Vector(row[:3]) for row in data]
    line, shape = [], []
    for k, (a, b) in enumerate(zip(points, points[1:])):
        if (b - a).length < 1e-8:
            raise ValueError("Adjacent control points coincide")
        # Bound the derivative where long sections meet short tapered tips.
        u = _unit(b - points[max(k-1, 0)]) * (b-a).length
        v = _unit(points[min(k+2, len(points)-1)] - a) * (b-a).length
        for j in range(steps):
            t = j / steps
            s = t*t*(3-2*t)
            line.append(a*(1-s) + b*s + u*(t*(1-t)**2) - v*(t*t*(1-t)))
            shape.append([x*(1-s) + y*s for x, y in zip(data[k][3:], data[k+1][3:])])
    line.append(points[-1])
    shape.append(data[-1][3:])
    distance = [0.]
    for a, b in zip(line, line[1:]):
        distance.append(distance[-1]+(b-a).length)
    along = [d/distance[-1] for d in distance]
    verts, colors, faces, uv = [], [], [], []
    prev = None
    for i, (center, (width, depth, roll)) in enumerate(zip(line, shape)):
        tangent = _unit(line[min(i+1, len(line)-1)]-line[max(i-1, 0)])
        if prev is None:
            guide = _unit(Vector(front))
            if abs(guide.dot(tangent)) > .999:
                guide = min((Vector(axis) for axis in ((1,0,0),(0,1,0),(0,0,1))),
                            key=lambda axis: abs(axis.dot(tangent)))
        else:
            if prev.dot(tangent) < -.999:
                raise ValueError("Split the strand at a sharp U-turn")
            guide = prev.rotation_difference(tangent) @ guide
        guide = _unit(guide - tangent*guide.dot(tangent))
        prev = tangent
        lateral = guide.cross(tangent)
        t = along[i]
        pigment = shade.lerp(base, min(1, t*2.5)).lerp(light, .27*t*t)
        for j in range(sides):
            theta, r = 2*pi*j/sides, radians(roll)
            x, y = width*cos(theta), depth*sin(theta)
            pos = center + lateral*(x*cos(r)-y*sin(r)) + guide*(x*sin(r)+y*cos(r))
            verts.append(tuple(pos))
            streak = max(0., sin(theta+.35))**9
            tint = pigment.lerp(light, (.12 + .32*max(0, 1-abs(t-.4)*8))*streak)
            colors.append((*tint, 1.))
            if i:
                a, b = (i-1)*sides+j, (i-1)*sides+(j+1)%sides
                faces.append((a, b, b+sides, a+sides))
                left, right = j/sides, (j+1)/sides
                uv.extend([(left,along[i-1]), (right,along[i-1]), (right,t), (left,t)])
    for ring in [tuple(reversed(range(sides))), tuple(range(len(verts)-sides, len(verts)))]:
        faces.append(ring)
        uv.extend([(.5+.49*cos(2*pi*j/sides),.5+.49*sin(2*pi*j/sides)) for j in ring])
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    for poly in mesh.polygons:
        poly.use_smooth = poly.loop_total == 4
    layer = mesh.uv_layers.new(name="LockUV")
    for entry, coords in zip(layer.data, uv):
        entry.uv = coords
    tint = mesh.color_attributes.new(name="Tint", type="FLOAT_COLOR", domain="POINT")
    for entry, color in zip(tint.data, colors):
        entry.color_srgb = color
    mesh.materials.append(material if material is not None else _hair_material())
    obj = bpy.data.objects.new(name, mesh)
    (collection if collection is not None else bpy.context.collection).objects.link(obj)
    if rig is not None:
        obj.parent = rig
        obj.modifiers.new("Deform", "ARMATURE").object = rig
        groups = [obj.vertex_groups.new(name=b) for b in bones]
        for i,t in enumerate(along):
            indices = list(range(i*sides,(i+1)*sides))
            k = t*(len(groups)-1)
            j = int(k)
            w = k-j
            w = w*w*(3-2*w)
            groups[j].add(indices, 1-w, "REPLACE")
            if w:
                groups[j+1].add(indices, w, "REPLACE")
    return obj
