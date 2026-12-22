"""Vật liệu Principled mờ và dải màu theo hướng pháp tuyến trong Blender."""
import re
from math import isfinite
import bpy
from mathutils import Vector

# roughness, specular IOR level, hệ số màu tối, hệ số pha trắng
PROFILES = {
    "skin": (.68, .26, (.73, .52, .56), .095),
    "hair": (.56, .32, (.50, .50, .62), .13),
    "cloth": (.89, .19, (.59, .60, .66), .07),
}


def linear_rgb(hex_color):
    """Giải mã một lần từ sRGB 8 bit sang RGB tuyến tính."""
    if not isinstance(hex_color, str) or not re.fullmatch(r"#[0-9a-fA-F]{6}", hex_color):
        raise ValueError("Màu phải có dạng #RRGGBB")
    def decode(byte):
        x = int(byte, 16) / 255
        return x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4
    return tuple(decode(hex_color[i:i + 2]) for i in (1, 3, 5))


def tones(kind, color):
    """Trả về ba bộ RGB tuyến tính theo thứ tự tối, gốc, sáng."""
    if kind not in PROFILES:
        raise ValueError("Chọn skin, hair hoặc cloth")
    base = linear_rgb(color)
    _, _, dark, lift = PROFILES[kind]
    shadow = tuple(v * d for v, d in zip(base, dark))
    light = tuple(v + (1 - v) * lift for v in base)
    return shadow, base, light


def make_material(kind, color, *, name=None, bands=False, direction=(-.4, -.65, .72),
                  breaks=(.39, .84), roughness=None):
    """Tạo vật liệu mới, giữ nguyên mọi slot và vật liệu hiện có trong cảnh."""
    palette = tones(kind, color)
    rough, spec = PROFILES[kind][:2]
    if roughness is not None:
        if not .0 <= roughness <= 1.:
            raise ValueError("roughness cần nằm trong [0, 1]")
        rough = roughness
    if type(bands) is not bool:
        raise ValueError("bands cần True hoặc False")
    if len(breaks) != 2 or not 0 < breaks[0] < breaks[1] < 1:
        raise ValueError("Hai mốc màu phải tăng dần trong (0, 1)")
    if len(direction) != 3 or not all(isfinite(v) and abs(v) <= 1e6 for v in direction):
        raise ValueError("Hướng sáng cần ba thành phần hữu hạn")
    axis = Vector(direction)
    if axis.length < 1e-6:
        raise ValueError("Hướng sáng phải khác không")
    axis.normalize()
    mat = bpy.data.materials.new(name or f"Matte.{kind}")
    mat.diffuse_color = (*palette[1], 1.)
    mat.roughness = rough
    if mat.node_tree is None:
        mat.use_nodes = True
    tree = mat.node_tree
    bsdf = next(node for node in tree.nodes if node.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = (*palette[1], 1)
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = 0
    bsdf.inputs["Specular IOR Level"].default_value = spec
    if bands:
        def add(identifier, label, x):
            node = tree.nodes.new(identifier)
            node.label = label
            node.location = (bsdf.location.x + x, bsdf.location.y)
            return node
        geom = add("ShaderNodeNewGeometry", "Pháp tuyến thế giới", -1100)
        dot = add("ShaderNodeVectorMath", "Hướng sáng cố định", -870)
        dot.operation = "DOT_PRODUCT"
        dot.inputs[1].default_value = axis
        scale = add("ShaderNodeMath", "Từ [-1, 1] về [0, 1]", -630)
        scale.operation = "MULTIPLY_ADD"
        scale.inputs[1].default_value = .5
        scale.inputs[2].default_value = .5
        ramp = add("ShaderNodeValToRGB", "Tối · Gốc · Sáng", -360)
        ramp.color_ramp.interpolation = "CONSTANT"
        elements = ramp.color_ramp.elements
        elements[1].position = breaks[1]
        elements.new(breaks[0])
        for element, rgb in zip(elements, palette):
            element.color = (*rgb, 1)
        tree.links.new(geom.outputs["Normal"], dot.inputs[0])
        tree.links.new(dot.outputs["Value"], scale.inputs[0])
        tree.links.new(scale.outputs[0], ramp.inputs["Fac"])
        tree.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    return mat


if __name__ == "__main__":
    for kind, color in (("skin", "#EAB694"), ("hair", "#38314A"), ("cloth", "#6078A1")):
        material = make_material(kind, color, bands=True)
        print(material.name, tones(kind, color))
