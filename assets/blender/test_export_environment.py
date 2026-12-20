"""Exercise the export report without Blender or production assets."""
import io
import json
import runpy
import shutil
import sys
import unittest
from contextlib import redirect_stdout
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import MagicMock, patch


class ExportReportTest(unittest.TestCase):
    def test_empty_room_reference(self):
        self.check_reference('empty-room')

    def test_split_signal_reference(self):
        self.check_reference('split-signal')

    def test_convergence_reference(self):
        self.check_reference('convergence')

    def check_reference(self, level):
        with TemporaryDirectory() as directory:
            base = Path(directory)
            script = base / 'assets/blender/export_environment.py'
            script.parent.mkdir(parents=True)
            shutil.copyfile(Path(__file__).with_name(script.name), script)
            production = base / f'public/models/environment/{level}.glb'
            production.parent.mkdir(parents=True)
            production.write_bytes(b'production')

            bpy = MagicMock()
            root = MagicMock()
            root.name = 'Environment_Static'
            bpy.data.scenes[f'Level_{level}'].objects = [root]

            def export(filepath, **kwargs):
                Path(filepath).write_bytes(b'ref')
                return {'FINISHED'}

            bpy.ops.export_scene.gltf.side_effect = export
            output = io.StringIO()
            with patch.dict(sys.modules, bpy=bpy), patch.object(
                sys, 'argv', ['blender', '--', '--level', level]
            ), redirect_stdout(output):
                runpy.run_path(str(script))

            reference = f'output/{level}-blender-reference.glb'
            self.assertEqual(json.loads(output.getvalue()), {reference: 3})
            self.assertEqual((base / reference).read_bytes(), b'ref')
            self.assertEqual(production.read_bytes(), b'production')


if __name__ == '__main__':
    unittest.main()
