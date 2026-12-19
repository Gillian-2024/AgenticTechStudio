import json
import unittest
from datetime import date
from pathlib import Path
from scripts.editorial import review, report


class EditorialTest(unittest.TestCase):
    def setUp(self):
        doc = (Path(__file__).resolve().parents[1] / 'docs/editorial.md').read_text()
        self.card, rows = [json.loads(x.split('```')[0]) for x in doc.split('```json')[1:]]
        self.row = rows[0]
        self.today = date(2026, 1, 2)

    def test_review(self):
        self.assertEqual(review(self.card, self.today)['status'], '人工审核待办')

    def test_blocker(self):
        self.card['novice']['blockers'] = ['missing explanation']
        self.assertRaises(ValueError, review, self.card, self.today)

    def test_expiry(self):
        self.card['trend'].update(kind='news', url='https://example.org/',
                                  observed='2026-01-01', evidence='demo', recheck_by='2026-01-01')
        self.assertRaises(ValueError, review, self.card, self.today)

    def test_fact(self):
        self.card['facts_checked'] = False
        self.assertRaises(ValueError, review, self.card, self.today)

    def test_windows(self):
        rows = [self.row, dict(self.row, hours=72), dict(self.row, platform='other'),
                dict(self.row, episode='02', attributed_follows=None)]
        result = report(rows)
        self.assertEqual(result[-1]['previous_5']['attributed_follows'], dict(n=1, median=6))
        self.assertIsNone(result[-1]['per_1000']['attributed_follows'])

    def test_duplicate(self):
        self.assertRaises(ValueError, report, [self.row]*2)

    def test_empty(self):
        self.assertIsNone(report([dict(self.row, plays=0)])[0]['per_1000']['shares'])

    def test_last_five(self):
        rows = [dict(self.row, episode=str(i), saves=i) for i in range(7)]
        self.assertEqual(report(rows)[-1]['previous_5']['saves'], dict(n=5, median=6))
