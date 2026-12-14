"""Refresh the bundled Chinese variable font after significant copy changes.

Run python v2/subset.py [path to NotoSansTC.ttf] with fonttools and brotli.
"""
from pathlib import Path
from sys import argv
from fontTools import subset
from fontTools.ttLib import TTFont

base = Path(__file__).resolve().parent
src = Path(argv[1]) if len(argv) > 1 else base.parents[1] / "motion-graphics/ad2iction-v2/assets/fonts/NotoSansTC.ttf"
text = ''.join(file.read_text(encoding="utf-8-sig") for file in base.glob("*.js"))
font = TTFont(src)
opts = subset.Options()
opts.name_IDs += [13, 14]
subset_font = subset.Subsetter(options=opts)
subset_font.populate(unicodes=set(range(32, 127)) | set(map(ord, text)))
subset_font.subset(font)
font.flavor = 'woff2'
font.save(base / "story-tc.woff2")
print(len(font.getBestCmap()), "characters")
