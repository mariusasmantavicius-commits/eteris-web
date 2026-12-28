#!/usr/bin/env python3
"""Repeats the calculation behind an ETERIS pattern from the CSV that the website saves.

    python3 ETERIS-patterns.py eteris-real-bw8417-sound-birds.csv
    python3 ETERIS-patterns.py file.csv sound birds

Without names it uses the first two signals in the file. It needs only the Python standard library.

What it does
1. Reads one row per hour. Hours without both values are left out.
2. Light is replaced by log10(1 + value). Everything else is used as it is.
3. r (all hours): Pearson's correlation.
4. r (day and night set aside): the mean of each clock hour is subtracted first.
5. 95% range: whole local days are drawn with replacement 500 times, from a fixed random seed.
"""
import csv
import math
import sys


def pearson(q):
    n, x, y, xx, yy, xy = q
    if n <= 5:
        return None
    d = (xx - x * x / n) * (yy - y * y / n)
    return (xy - x * y / n) / math.sqrt(d) if d > 1e-12 else None


def sums(points):
    q = [0, 0.0, 0.0, 0.0, 0.0, 0.0]
    for x, y, *_ in points:
        for i, v in enumerate((1, x, y, x * x, y * y, x * y)):
            q[i] += v
    return q


def mulberry32(seed):
    """The same random numbers as on the website."""
    def u32(v):
        return v & 0xFFFFFFFF
    t = seed

    def draw():
        nonlocal t
        t = u32(t + 0x6D2B79F5)
        r = u32((t ^ t >> 15) * (1 | t))
        r = u32(r + u32((r ^ r >> 7) * (61 | r))) ^ r
        return u32(r ^ r >> 14) / 4294967296
    return draw


def range95(points):
    days = {}
    for p in points:
        days.setdefault(p[2], []).append(p)
    if len(days) < 6:
        return None
    parts = [sums(days[k]) for k in sorted(days)]
    draw, out = mulberry32(20261229), []
    for _ in range(500):
        q = [0, 0.0, 0.0, 0.0, 0.0, 0.0]
        for _ in parts:
            d = parts[int(draw() * len(parts))]
            for i in range(6):
                q[i] += d[i]
        r = pearson(q)
        if r is not None:
            out.append(r)
    if len(out) < 400:
        return None
    out.sort()
    return out[int(len(out) * .025)], out[math.ceil(len(out) * .975) - 1]


def main():
    if len(sys.argv) not in (2, 4):
        sys.exit(__doc__)
    with open(sys.argv[1], encoding="utf-8-sig", newline="") as f:
        rows = list(csv.DictReader(f))
    signals = [c for c in rows[0] if "[" in c]
    find = lambda name: next((c for c in signals if c.startswith(name + " [")), None)
    a, b = (find(sys.argv[2]), find(sys.argv[3])) if len(sys.argv) == 4 else signals[:2]
    if not a or not b:
        sys.exit("Signals in this file: " + ", ".join(c.split(" [")[0] for c in signals))
    value = lambda c, v: math.log10(1 + max(0.0, float(v))) if c.startswith("light ") else float(v)
    for period in dict.fromkeys(r["period"] for r in rows):
        part = [r for r in rows if r["period"] == period]
        pts = [(value(a, r[a]), value(b, r[b]), r["local_time"][:10], r["local_time"][11:13])
               for r in part if r[a] != "" and r[b] != ""]
        hours = {}
        for p in pts:
            hours.setdefault(p[3], []).append(p)
        usual = {h: (sum(p[0] for p in l) / len(l), sum(p[1] for p in l) / len(l)) for h, l in hours.items()}
        rest = [(p[0] - usual[p[3]][0], p[1] - usual[p[3]][1], p[2]) for p in pts]
        show = lambda r, c: ("%.4f" % r if r is not None else "not enough hours") + (
            "   95%% range %.4f to %.4f" % c if c else "")
        print(f"{period}: {part[0]['station_id']} {part[0]['place']}, {part[0]['local_time']} to {part[-1]['local_time']}")
        print(f"  {a.split(' [')[0]} and {b.split(' [')[0]}, {len(pts)} of {len(part)} hours")
        print("  all hours                  r =", show(pearson(sums(pts)), range95(pts)))
        if len(part) >= 91:
            print("  day and night set aside    r =", show(pearson(sums(rest)), range95(rest)))


if __name__ == "__main__":
    main()
