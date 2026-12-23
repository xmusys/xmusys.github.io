"""Check the three approved paper figures and their public attribution in Chrome.

Optional dependency: Python playwright. Run against a production preview or live site.
"""
import argparse
import json
import os
import sys
from pathlib import Path
from urllib.parse import urlencode

from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding='utf-8')
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--base', default='http://127.0.0.1:4183')
parser.add_argument('--output', type=Path, default=Path('navigation-check/authorized-figures'))
parser.add_argument('--chrome', default=os.environ.get('CHROME_PATH'))
args = parser.parse_args()
args.output.mkdir(parents=True, exist_ok=True)
repo = Path(__file__).resolve().parents[2]
display = json.loads((repo/'site-refresh/assets/content/display.json').read_text(encoding='utf-8'))['papers']
manifest = json.loads((repo/'site-refresh/assets/content/paper-figures.json').read_text(encoding='utf-8'))['figures']
sources = [row for name in ['conference_papers.json', 'journal_papers.json']
           for row in json.loads((repo/'src/assets/data/publications'/name).read_text(encoding='utf-8'))]
figures = [row for row in manifest if row.get('sourcePaperId') in ['C22', 'C34', 'C40', 'C41', 'J19']]
assert len(figures) == 5
assert all(row['permission']['status'] in ['confirmed-for-lab-website', 'lab-authorized-public-website'] for row in figures)
image_count = sum(bool(display.get(row['paper_id'], {}).get('image')) for row in sources)
report = {'base': args.base, 'papers': len(sources), 'realFigures': image_count, 'checks': [], 'errors': []}

with sync_playwright() as pw:
    options = {'headless': True}
    if args.chrome:
        options['executable_path'] = args.chrome
    browser = pw.chromium.launch(**options)
    for width, height in [(1440, 1000), (390, 844)]:
        context = browser.new_context(viewport={'width': width, 'height': height}, reduced_motion='reduce')
        page = context.new_page()
        page.on('pageerror', lambda error: report['errors'].append(str(error)))
        page.on('response', lambda response: report['errors'].append(f'{response.status} {response.url}')
                if response.status >= 400 else None)
        for language, path in [('zh', '/publications-zh/'), ('en', '/publications/')]:
            page.goto(args.base.rstrip('/')+path, wait_until='networkidle')
            page.wait_for_function('lang => document.querySelector(".academic-site")?.dataset.interactionsReady === lang', arg=language)
            assert page.locator('.publication').count() == len(sources)
            assert page.locator('.publication .paper-visual img').count() == image_count
            page.locator('img[loading=lazy]').evaluate_all("images => images.forEach(i => i.loading='eager')")
            page.wait_for_function('[...document.images].every(i => !i.getAttribute("src") || (i.complete && i.naturalWidth > 0))')
            assert page.locator('#paper-j30 img, #paper-j30 a').count() == 0
            for figure in figures:
                source_id = figure['sourcePaperId']
                extra = display[source_id]
                category = 'conference' if source_id.startswith('C') else 'journal'
                query = urlencode({'q': figure['paperTitle'], 'category': category})
                page.goto(args.base.rstrip('/')+path+'?'+query, wait_until='networkidle')
                page.wait_for_function('lang => document.querySelector(".academic-site")?.dataset.interactionsReady === lang', arg=language)
                entry = page.locator('#'+figure['paperId'])
                assert entry.is_visible() and page.locator('.publication:visible').count() == 1
                image = entry.locator('.paper-visual img')
                image.scroll_into_view_if_needed()
                page.wait_for_function('selector => {const image=document.querySelector(selector);return image.complete && image.naturalWidth>0}', arg='#'+figure['paperId']+' img')
                assert image.get_attribute('src').endswith(figure['image'])
                caption = extra['imageCaptionEn'] if language == 'en' else extra['imageCaption']
                assert entry.locator('figcaption').inner_text() == caption
                assert f"Figure {figure['figure']}" in caption
                assert entry.locator('.paper-visual a').get_attribute('data-source') == figure['sourcePageUrl']
                if figure.get('sourceType') == 'official-presentation-paper-figure':
                    assert entry.locator('.publication-links a').filter(has_text='PDF').count() == 0
                else:
                    assert entry.locator('.publication-links a').filter(has_text='PDF').get_attribute('href') == figure['sourceUrl']
                if source_id == 'C40':
                    assert 'Ronglong Wu et al.' in caption
                    assert ('prepublication' if language == 'en' else '预出版稿') in caption
                elif source_id == 'C34':
                    assert 'Yuhui Cai et al.' in caption and 'HPCA 2025' in caption
                elif source_id == 'C41':
                    assert 'Jiahao Lu et al.' in caption and 'SC26' in caption
                else:
                    assert ('© 2021 IEEE' if source_id == 'C22' else '© 2023 IEEE') in caption
                dimensions = page.evaluate('''() => ({width:document.documentElement.scrollWidth,
                    broken:[...document.images].filter(i=>i.getAttribute('src')&&i.complete&&!i.naturalWidth).map(i=>i.src)})''')
                assert dimensions['width'] <= width + 1 and not dimensions['broken'], dimensions
                columns = entry.evaluate('el=>getComputedStyle(el).gridTemplateColumns.split(" ").length')
                assert columns == (2 if width == 1440 else 1)
                page.evaluate('async()=>await document.fonts.ready')
                page.evaluate('()=>{document.activeElement?.blur();window.scrollTo(0,0)}')
                page.mouse.move(width-1, 0)
                page.screenshot(path=str(args.output/f'{source_id.lower()}-{language}-{width}.png'), full_page=True)
                entry.locator('.paper-visual a').click()
                viewer = page.locator('.figure-viewer')
                assert viewer.is_visible()
                assert viewer.locator('.figure-viewer-caption').inner_text() == caption
                assert viewer.locator('.figure-viewer-source').get_attribute('href') == figure['sourcePageUrl']
                page.keyboard.press('Escape')
                assert not viewer.is_visible()
                report['checks'].append({'paper': source_id, 'language': language, 'width': width,
                                         'figure': figure['figure'], 'creditAndSourceInViewer': True,
                                         'noOverflowOrBrokenImages': True})
        context.close()
        print(f'{width}px: approved figures, credits, sources and bilingual layout passed', flush=True)
    browser.close()
(args.output/'report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
assert not report['errors'], report['errors']
print(f'{image_count}/{len(sources)} real figures; all five available figures passed; Proteus private.', flush=True)
