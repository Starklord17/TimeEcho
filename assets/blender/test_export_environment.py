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
    def test_empty_room_reports_only_the_written_reference(self):
        with TemporaryDirectory() as directory:
            base = Path(directory)
            script = base / 'assets/blender/export_environment.py'
            script.parent.mkdir(parents=True)
            shutil.copyfile(Path(__file__).with_name(script.name), script)
            production = base / 'public/models/environment/empty-room.glb'
            production.parent.mkdir(parents=True)
            production.write_bytes(b'production')

            bpy = MagicMock()
            root = MagicMock()
            root.name = 'Environment_Static'
            bpy.data.scenes['Level_empty-room'].objects = [root]

            def export(filepath, **kwargs):
                Path(filepath).write_bytes(b'ref')
                return {'FINISHED'}

            bpy.ops.export_scene.gltf.side_effect = export
            output = io.StringIO()
            with patch.dict(sys.modules, bpy=bpy), patch.object(
                sys, 'argv', ['blender', '--', '--level', 'empty-room']
            ), redirect_stdout(output):
                runpy.run_path(str(script))

            reference = 'output/empty-room-blender-reference.glb'
            self.assertEqual(json.loads(output.getvalue()), {reference: 3})
            self.assertEqual((base / reference).read_bytes(), b'ref')
            self.assertEqual(production.read_bytes(), b'production')


if __name__ == '__main__':
    unittest.main()
