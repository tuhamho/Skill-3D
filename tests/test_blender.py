from pathlib import Path
import sys, bpy, tempfile
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'nhan-vat-game-3d/scripts'))
from tapered_lock import add_lock
if not bpy.app.background:
    raise RuntimeError("Run this test with --background")
bpy.ops.wm.read_factory_settings(use_empty=True)
profile=[(.015,-.010,1.60,.015,.006,0),(.052,-.04,1.56,.022,.009,10),(.071,-.04,1.42,.012,.006,-18),(.058,-.06,1.38,.0007,.0004,-28)]
bpy.ops.object.armature_add(enter_editmode=True,location=(.18,.04,0))
rig=bpy.context.object
head=rig.data.edit_bones[0]
head.name="Head"
head.head=profile[0][:3]
head.tail=profile[1][:3]
end=rig.data.edit_bones.new("Tip")
end.head=head.tail
end.tail=profile[-1][:3]
end.parent=head
bpy.ops.object.mode_set(mode='OBJECT')
obj=add_lock("Lock",profile,rig=rig,bones=['Head','Tip'])
assert not obj.data.validate()
assert len(obj.data.vertices)==156
assert len(obj.data.polygons)==146
assert len(obj.data.uv_layers[0].data)==600
assert len(obj.data.color_attributes['Tint'].data)==156
for v in obj.data.vertices:
    assert abs(sum(e.weight for e in v.groups)-1)<.000001
def surface():
    bpy.context.view_layer.update()
    ev=obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
    return [ev.matrix_world @ vert.co for vert in ev.data.vertices]
old=surface()
assert (old[1]-obj.data.vertices[1].co-rig.location).length < 1e-5
tip=rig.pose.bones["Tip"]
tip.rotation_mode='XYZ'
tip.rotation_euler.x=.52
current=surface()
assert (old[0]-current[0]).length<1e-6
assert (old[-1]-current[-1]).length>.04
tip.rotation_euler.x=0
other=add_lock("Guide parallel",[(0,-i*.05,0,.008,.003,0) for i in range(4)],material=obj.data.materials[0])
assert not other.data.validate()
temporary = tempfile.TemporaryDirectory()
out = Path(temporary.name)
bpy.ops.wm.save_as_mainfile(filepath=str(out/"lock.blend"))
bpy.ops.object.select_all(action='DESELECT')
obj.select_set(True)
rig.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(out/"lock.glb"),use_selection=True,export_format='GLB',export_animations=False,export_yup=True)
bpy.ops.wm.open_mainfile(filepath=str(out/"lock.blend"),use_scripts=False)
assert bpy.data.objects['Lock'].find_armature() is not None
temporary.cleanup()
print("LOCK: OK. UV, tint, skin weights, rig deformation, GLB export, reopen.")
