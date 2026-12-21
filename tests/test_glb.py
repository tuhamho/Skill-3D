"""Exercise the command-line inspector without downloading a model."""
import json
import struct
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

INSPECT = Path(__file__).resolve().parents[1] / "nhan-vat-game-3d/scripts/inspect_glb.py"


def triangle(*, joint=0, total=255, external=False, rigged=True):
    # Three positions with interleaved JOINTS_0 and normalized WEIGHTS_0.
    binary = b"".join(struct.pack("<3f8B", *p, joint, 0, 0, 0, total, 0, 0, 0)
                      for p in [(0, 0, 0), (1, 0, 0), (0, 1, 0)])
    attrs = {"POSITION": 0}
    node = {"mesh": 0}
    doc = {"asset": {"version": "2.0"}, "scene": 0, "scenes": [{"nodes": [0, 1]}],
           "buffers": [{"byteLength": len(binary)}],
           "bufferViews": [{"buffer": 0, "byteLength": len(binary), "byteStride": 20}],
           "accessors": [
               {"bufferView": 0, "componentType": 5126, "type": "VEC3", "count": 3,
                "min": [0, 0, 0], "max": [1, 1, 0]},
               {"bufferView": 0, "byteOffset": 12, "componentType": 5121, "type": "VEC4", "count": 3},
               {"bufferView": 0, "byteOffset": 16, "componentType": 5121, "type": "VEC4",
                "count": 3, "normalized": True}],
           "meshes": [{"primitives": [{"attributes": attrs}]}], "nodes": [node, {"name": "Root"}]}
    if rigged:
        doc["skins"] = [{"joints": [1]}]
        node["skin"] = 0
        attrs.update(JOINTS_0=1, WEIGHTS_0=2)
    if external:
        doc["images"] = [{"uri": "missing.png"}]
    data = json.dumps(doc).encode()
    data += b" " * (-len(data) % 4)
    return (struct.pack("<4s4I", b"glTF", 2, 28 + len(data) + len(binary), len(data), 0x4E4F534A)
            + data + struct.pack("<I4s", len(binary), b"BIN\0") + binary)


class TestInspector(unittest.TestCase):
    def run_tool(self, data, *flags, error=None):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "demo.glb"
            path.write_bytes(data)
            p = subprocess.run([sys.executable, "-B", "-X", "utf8", str(INSPECT), str(path), *flags],
                               capture_output=True, encoding="utf8")
        self.assertEqual(p.returncode, int(error is not None), p.stderr or p.stdout)
        report = json.loads(p.stdout)
        if error:
            self.assertIn(error, " ".join(report["issues"]))
        else:
            self.assertEqual(report["issues"], [])
        return report

    def test_interleaved(self):
        r = self.run_tool(triangle(), "--skin", "--weights", "--offline")
        self.assertEqual((r["triangles"], r["checked_weight_rows"]), (1, 3))
        self.assertEqual(r["skin_joints"], [1])

    def test_rejections(self):
        self.run_tool(triangle()[:-1], error="complete GLB")
        self.run_tool(triangle(joint=1), "--weights", error="outside its skin")
        self.run_tool(triangle(total=120), "--weights", error="Invalid weights")
        self.run_tool(triangle(rigged=False), "--skin", error="No mesh node")
        self.run_tool(triangle(external=True), "--offline", error="Contains external")
        self.run_tool(triangle(), "--clips", "Run", error="Missing clips: Run")


if __name__ == "__main__":
    unittest.main()
