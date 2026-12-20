import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

from scripts.director_check import audit

ROOT = Path(__file__).resolve().parents[1]


class DirectorCheckTest(unittest.TestCase):
    def setUp(self):
        examples = (ROOT / "docs/directing.md").read_text(encoding="utf-8").split("```json")[1:]
        self.tl, self.plan, self.fx = [json.loads(block.split("```")[0]) for block in examples]

    def test_docs_and_duration(self):
        result = audit(self.tl, self.plan, self.fx)
        self.assertEqual(result["notes"], [])
        self.assertEqual(result["longest_layout"]["seconds"], 6)
        self.assertEqual(result["turns"][0]["tail"], 1)
        self.assertEqual(result["effects"]["shots"], [1, 3])
        self.assertEqual(result["effects"]["count"], 3)
        self.assertNotIn("media", result)

    def test_bookend_plan(self):
        result = audit(self.tl, self.plan, require_bookends=True)
        self.assertEqual(result["bookends"]["tail_seconds"], 0.2)
        self.tl["shots"][-1]["silent"] = True
        self.assertEqual(audit(self.tl, self.plan)["bookends"]["tail_seconds"], 4)
        self.plan["bookends"]["last_action"] = " "
        with self.assertRaisesRegex(ValueError, "last_action"):
            audit(self.tl, self.plan)
        del self.plan["bookends"]
        self.assertNotIn("bookends", audit(self.tl, self.plan))
        with self.assertRaisesRegex(ValueError, "bookends"):
            audit(self.tl, self.plan, require_bookends=True)

    def test_coverage(self):
        self.plan["shots"].pop()
        self.assertRaises(ValueError, audit, self.tl, self.plan)

    def test_order(self):
        self.plan["shots"][1]["shot"] = 1
        self.assertRaises(ValueError, audit, self.tl, self.plan)

    def test_missing_action(self):
        self.plan["shots"][0]["action"] = "  "
        self.assertRaises(ValueError, audit, self.tl, self.plan)

    def test_invalid_times(self):
        for key, value in [("total", 8), ("vo_start", -1), ("vo_end", float("nan")),
                           ("vo_end", 7), ("start", 2), ("end", 0)]:
            with self.subTest(key=key):
                data = self.tl if key == "total" else self.tl["shots"][0]
                original = data[key]
                data[key] = value
                self.assertRaises(ValueError, audit, self.tl, self.plan)
                data[key] = original

    def test_events_on_cut_and_regular_spacing(self):
        effects = [{"time": 0, "pitch": 400}, {"t": 3, "name": "pop"}, {"t": 6, "kind": "box"}]
        result = audit(self.tl, self.plan, effects)
        self.assertEqual(result["effects"]["shots"], [1, 2, 3])
        self.assertTrue(any("固定每 1 镜" in s for s in result["notes"]))
        self.assertTrue(any("计划静音" in s for s in result["notes"]))

    def test_actor_and_sound_carry(self):
        self.tl["shots"][0]["line"] = "我是小牛。"
        notes = audit(self.tl, self.plan, [{"time": 1, "end": 3.1, "cue": "note"}])["notes"]
        self.assertTrue(any("自称" in note for note in notes))
        self.assertTrue(any("计划静音" in note for note in notes))
        self.assertRaises(ValueError, audit, self.tl, self.plan, [{"time": 1, "shot": 3, "type": "a"}])

    def test_bad_event(self):
        for cues in ({"boom": [9]}, [{"type": "pop", "t": -1}], [{"time": 0.1}]):
            self.assertRaises(ValueError, audit, self.tl, self.plan, cues)

    def test_hold_is_chosen_by_director(self):
        self.plan["shots"][1]["hold"] = 1.25
        self.assertTrue(any("1.25" in s for s in audit(self.tl, self.plan)["notes"]))
        self.tl["shots"][1].update(silent=True, vo_start=3, vo_end=3)
        self.plan["shots"][1]["beat"] = "pause"
        self.assertEqual(audit(self.tl, self.plan)["notes"], [])

    def test_reversal_and_performance(self):
        for shot in self.plan["shots"]:
            shot.update(scene="桌子", framing="中景", performance="举起纸牌", sound="响一声")
        self.plan["shots"][1]["beat"] = "reversal"
        result = audit(self.tl, self.plan)
        self.assertEqual(result["longest_performance"]["seconds"], 9)
        self.assertTrue(any("反转" in s for s in result["notes"]))
        self.assertTrue(any("同一景别" in s for s in result["notes"]))

    @unittest.skipUnless(shutil.which("ffmpeg"), "requires FFmpeg")
    def test_main_track_bookends_even_with_attached_picture(self):
        from scripts.director_check import extract_edges
        with tempfile.TemporaryDirectory() as folder:
            d = Path(folder)
            # Main track changes from black to white. Poster is solid red.
            subprocess.run(["ffmpeg", "-v", "error", "-f", "lavfi", "-i",
                            "color=black:s=90x160:r=8:d=2,drawbox=t=fill:c=white:enable='gte(t,1)'",
                            "-f", "lavfi", "-i", "color=red:s=90x160:r=1:d=1", "-map", "0:v:0",
                            "-map", "1:v:0", "-c:v:0", "mpeg4", "-c:v:1", "png",
                            "-disposition:v:1", "attached_pic", d / "demo.mp4"], check=True)
            frames = extract_edges(d / "demo.mp4", d / "edges")
            for key, expected in (("first", 0), ("last", 255)):
                pixel = subprocess.check_output(["ffmpeg", "-v", "error", "-i", frames[key],
                                                 "-vf", "scale=1:1", "-pix_fmt", "gray",
                                                 "-f", "rawvideo", "pipe:1"])
                self.assertAlmostEqual(pixel[0], expected, delta=3)

    @unittest.skipUnless(shutil.which("ffmpeg"), "requires FFmpeg")
    def test_decoded_cli(self):
        with tempfile.TemporaryDirectory() as folder:
            d = Path(folder)
            for name, data in (("tl", self.tl), ("plan", self.plan), ("fx", self.fx)):
                (d / name).write_text(json.dumps(data), encoding="utf-8")
            subprocess.run(["ffmpeg", "-v", "error", "-f", "lavfi", "-i", "color=black:s=90x160:r=8",
                            "-f", "lavfi", "-i", "anullsrc=r=8000:cl=mono", "-t", "9",
                            "-c:v", "mpeg4", "-c:a", "aac", d / "test.mp4"], check=True)
            cmd = [sys.executable, ROOT / "scripts/director_check.py", d / "tl", d / "plan",
                   "--sfx", d / "fx", "--media", d / "test.mp4", "--json",
                   "--edge-dir", d / "frames", "--require-bookends"]
            result = json.loads(subprocess.check_output(cmd))
            for key in ("first", "last"):
                path = Path(result["edge_frames"][key])
                self.assertTrue(path.read_bytes().startswith(bytes.fromhex("89504e47")))
            self.assertEqual(result["media"]["pairs_sampled"], 2)
            self.assertEqual(result["media"]["closest_pairs"][0]["gray_delta"], 0)
            self.assertEqual(result["media"]["mix_levels"][0]["tail_dbfs"], "-inf")
            (d / "plan").write_text("{}", encoding="utf-8")
            self.assertNotEqual(subprocess.run(cmd, capture_output=True).returncode, 0)


if __name__ == "__main__":
    unittest.main()
