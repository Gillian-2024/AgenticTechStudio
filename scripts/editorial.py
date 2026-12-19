"""Offline handoff checks and per-platform results. Never publishes."""
import argparse
import json
from datetime import date
from pathlib import Path
from statistics import median
from urllib.parse import urlparse


def require(value, field):
    if not value:
        raise ValueError(field)


def strings(row, keys):
    for key in keys.split():
        require(isinstance(row.get(key), str) and row[key].strip(), key)


def source(row, today):
    strings(row, 'url observed evidence')
    url = urlparse(row['url'])
    require(url.scheme in ('http', 'https') and url.hostname, 'url')
    require(date.fromisoformat(row['observed']) <= today, 'future observation')


def review(data, today):
    trend, pair, plan, test = (data[k] for k in ('trend', 'comparison', 'plan', 'novice'))
    strings(trend, 'angle fallback')
    if trend['kind'] == 'news':
        source(trend, today)
        require(date.fromisoformat(trend['observed']) <= today <=
                date.fromisoformat(trend['recheck_by']), 'refresh news or use fallback')
    else:
        require(trend['kind'] == 'evergreen', 'kind')
    strings(pair, 'lesson limitation')
    if pair.get('gap'):
        strings(pair, 'gap')
    else:
        a, b = pair['strong'], pair['ordinary']
        for sample in (a, b):
            source(sample, today)
            strings(sample, 'creator platform hook payoff')
        require(a['url'] != b['url'] and a['creator'] == b['creator']
                and a['platform'] == b['platform'], 'unmatched pair')
    strings(plan, 'question opening demonstration explanation counterexample takeaway follow_reason metric change')
    strings(test, 'retelling transfer answer')
    require(test['blockers'] == [] and test['passed'] is True, 'revise and retest')
    require(data['facts_checked'] is True, 'fact review')
    return {'status': '人工审核待办', 'research_gap': pair.get('gap'),
            'experiment': plan['change'], 'metric': plan['metric']}


def rates(row):
    strings(row, 'platform episode')
    require(row['hours'] in (24, 72), 'window')
    plays = row['plays']
    require(type(plays) is int and plays >= 0, 'plays')
    result = {}
    for key in ('attributed_follows', 'saves', 'shares'):
        n = row.get(key)
        require(n is None or (type(n) is int and n >= 0), key)
        result[key] = round(n * 1000 / plays, 3) if plays and n is not None else None
    return result


def report(rows):
    seen, history, out = set(), {}, []
    for row in rows:
        values = rates(row)
        group = (row['platform'], row['hours'])
        key = (*group, row['episode'])
        require(key not in seen, 'duplicate snapshot')
        seen.add(key)
        previous = history.setdefault(group, [])
        baseline = {}
        for metric in values:
            sample = [v[metric] for v in previous[-5:] if v[metric] is not None]
            baseline[metric] = dict(n=len(sample), median=median(sample) if sample else None)
        out.append(dict(snapshot=row, per_1000=values, previous_5=baseline))
        previous.append(values)
    return out


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('mode', choices=['review', 'report'])
    cli.add_argument('file', type=Path)
    args = cli.parse_args()
    try:
        payload = json.loads(args.file.read_text(encoding='utf-8'))
        result = review(payload, date.today()) if args.mode == 'review' else report(payload)
    except (ValueError, KeyError, TypeError, AttributeError, OSError) as exc:
        cli.error(str(exc))
    print(json.dumps(result, ensure_ascii=False, indent=2))
