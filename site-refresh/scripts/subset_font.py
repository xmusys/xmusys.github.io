"""生成本站自托管字体；可选开发工具，不参与网站启动或内容编辑。

用法：python scripts/subset_font.py --source <NotoSansSC-VF.ttf>
需要 fonttools[woff]，字体来源与许可见 assets/fonts/README.md。
"""
from pathlib import Path
import argparse,json
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--source',type=Path,required=True)
args=parser.parse_args()

characters=set()
for start,end in [(0x20,0x24f),(0x370,0x3ff),(0x2000,0x206f),(0x2190,0x22ff),(0x3000,0x303f),(0xff00,0xffef)]:
    characters.update(range(start,end+1))
# GB2312 一级常用汉字，覆盖未来日常内容；额外保留当前资料中的姓名与生僻字。
for first in range(0xb0,0xd8):
    for second in range(0xa1,0xff):
        try:characters.update(map(ord,bytes([first,second]).decode('gb2312')))
        except UnicodeDecodeError:pass
content=(ROOT/'assets/content/site-data.json').read_text(encoding='utf8')
characters.update(map(ord,content))
for file in [ROOT/'scripts/build_c.mjs',*list((ROOT/'c').rglob('*.html'))]:
    characters.update(map(ord,file.read_text(encoding='utf8')))

font=TTFont(args.source)
options=subset.Options()
options.ignore_missing_unicodes=True
options.layout_features=['*']
options.name_IDs=['*']
subsetter=subset.Subsetter(options=options)
subsetter.populate(unicodes=characters)
subsetter.subset(font)
instantiateVariableFont(font,{'wght':(400,600)},inplace=True)
font.flavor='woff2'
out=ROOT/'assets/fonts/noto-sans-sc-academic.woff2'
out.parent.mkdir(parents=True,exist_ok=True)
font.save(out)
print(json.dumps({'file':str(out.relative_to(ROOT)),'bytes':out.stat().st_size,'glyphs':len(font.getGlyphOrder()),'weights':[400,600]}))
