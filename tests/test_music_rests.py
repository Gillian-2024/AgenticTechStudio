import array
import shutil
import subprocess
import unittest

from scripts.build_bgm import rest_filter


class MusicRests(unittest.TestCase):
    def test_preserve_old_and_check_intervals(self):
        self.assertIsNone(rest_filter([], 5))
        for bad in (None, [2], [[-1, 2]], [[1, 6]], [[2, 2]], [[1, 3], [2, 4]],
                    [[False, 1]], [[1, float('nan')]]):
            with self.subTest(bad=bad):
                self.assertRaises(ValueError, rest_filter, bad, 5)

    @unittest.skipUnless(shutil.which("ffmpeg"), "requires FFmpeg")
    def test_both_channels_and_recovery(self):
        cmd = ["ffmpeg", "-v", "error", "-f", "lavfi", "-i",
               "aevalsrc=0.1|-0.2:s=48000:d=2", "-af", rest_filter([[0.3, .65], [1, 1.5]], 2),
               "-f", "s16le", "pipe:1"]
        pcm = array.array("h", subprocess.check_output(cmd))
        def stereo(t):
            n = round(t * 48000) * 2
            return tuple(pcm[n:n+2])
        self.assertEqual(len(pcm), 2*48000*2)
        for t in (.32, .5, .64, 1.1, 1.49):
            self.assertEqual(stereo(t), (0, 0))
        for t in (.1, .85, 1.8):
            left, right = stereo(t)
            self.assertAlmostEqual(left, 3277, delta=1)
            self.assertAlmostEqual(right, -6554, delta=1)
        self.assertAlmostEqual(stereo(.26)[0], 1638, delta=1)
        self.assertAlmostEqual(stereo(1.54)[0], 1638, delta=1)
