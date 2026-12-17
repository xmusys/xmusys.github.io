"""按已核验的图号与裁切坐标重建论文插图，需要开发工具 PyMuPDF 和 Pillow。"""
from pathlib import Path
import argparse,json,sys,hashlib,io
sys.stdout.reconfigure(encoding='utf-8')

ROOT=Path(__file__).resolve().parents[1]
if (ROOT/'.work/python').exists():sys.path.insert(0,str(ROOT/'.work/python'))
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--pdf-dir',type=Path,default=ROOT/'.work/paper-pdfs',help='已获取的原始 PDF 所在目录')
parser.add_argument('--manifest',type=Path,default=ROOT/'assets/content/paper-figures.json')
args=parser.parse_args()
try:
    import fitz
    from PIL import Image
except ImportError as error:
    raise SystemExit('仅重建插图时需要开发依赖：python -m pip install PyMuPDF Pillow') from error

manifest=json.loads(args.manifest.read_text(encoding='utf8'))
count=0
for record in manifest['figures']:
    file=args.pdf_dir/record['sourceFile']
    content=file.read_bytes()
    if hashlib.sha256(content).hexdigest()!=record['pdfSha256']:raise SystemExit('原始 PDF 与核验记录不符：'+file.name)
    document=fitz.open(stream=content,filetype='pdf')
    page=document[record['page']-1]
    image=page.get_pixmap(matrix=fitz.Matrix(4,4),clip=fitz.Rect(record['crop']),alpha=False)
    target=(ROOT/record['image']).resolve()
    if not target.is_relative_to((ROOT/'assets/images/papers').resolve()):raise SystemExit('插图目标路径无效')
    target.parent.mkdir(parents=True,exist_ok=True)
    raster=Image.open(io.BytesIO(image.tobytes('png'))).convert('RGB')
    raster.save(target,'WEBP',lossless=True,method=6)
    count+=1
print(f'已按来源清单重建 {count} 张论文插图；不改写网站内容。')
