"""Check the journal/conference catalog in a real browser after a production build.

Optional dependency: Python playwright. Pass --chrome to use an installed Chrome.
"""
import argparse
import json
import os
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding='utf-8')
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--base', default='http://127.0.0.1:4183')
parser.add_argument('--output', type=Path, default=Path('navigation-check/categories'))
parser.add_argument('--chrome', default=os.environ.get('CHROME_PATH'))
args = parser.parse_args()
base = args.base.rstrip('/')
args.output.mkdir(parents=True, exist_ok=True)
repo = Path(__file__).resolve().parents[2]
sources = {kind: json.loads((repo/'src/assets/data/publications'/name).read_text(encoding='utf-8'))
           for kind, name in [('journal', 'journal_papers.json'), ('conference', 'conference_papers.json')]}
display = json.loads((repo/'site-refresh/assets/content/display.json').read_text(encoding='utf-8'))['papers']
publication_years = json.loads((repo/'site-refresh/assets/content/publication-years.json').read_text(encoding='utf-8'))['records']
paper_count = sum(map(len, sources.values()))
report = {'base': base, 'checks': [], 'errors': []}


def ready(page, language):
    page.wait_for_function("lang => document.querySelector('.academic-site')?.dataset.interactionsReady === lang", arg=language)


def check_layout(page, width):
    dimensions = page.evaluate("""() => ({scrollWidth: document.documentElement.scrollWidth,
        broken: [...document.images].filter(i => i.getAttribute('src') && i.complete && !i.naturalWidth).map(i => i.src)})""")
    assert dimensions['scrollWidth'] <= width + 1 and not dimensions['broken'], dimensions


def screenshot(page, filename, full_page=False):
    page.locator('img[loading=lazy]').evaluate_all("images => images.forEach(i => i.loading='eager')")
    page.wait_for_function("[...document.images].every(i => !i.getAttribute('src') || i.complete)")
    page.evaluate('async () => await document.fonts.ready')
    page.screenshot(path=str(args.output/filename), full_page=full_page)


with sync_playwright() as pw:
    options = {'headless': True}
    if args.chrome:
        options['executable_path'] = args.chrome
    browser = pw.chromium.launch(**options)
    for width, height in [(1440, 1000), (390, 844)]:
        context = browser.new_context(viewport={'width': width, 'height': height}, reduced_motion='reduce')
        page = context.new_page()
        page.on('pageerror', lambda error: report['errors'].append(str(error)))
        page.on('response', lambda response: report['errors'].append(f'{response.status} {response.url}') if response.status >= 400 else None)
        for language, path in [('en', '/publications/'), ('zh', '/publications-zh/')]:
            response = page.goto(base+path, wait_until='networkidle', timeout=60000)
            assert response.status == 200
            ready(page, language)
            assert page.locator('.publication').count() == paper_count
            image_count = sum(bool(display.get(row['paper_id'], {}).get('image')) for rows in sources.values() for row in rows)
            assert page.locator('.publication .paper-visual img').count() == image_count
            assert page.locator('.paper-copy>.authors:first-child').count() == paper_count
            assert 'Figure Table' not in page.locator('[data-collection]').inner_text()
            assert page.locator('.publication-category').count() == 2
            assert page.locator('.publication-category').first.get_attribute('id') == 'conference-papers'
            for record in publication_years:
                paper_id = display[record['paperId']].get('id', 'paper-'+record['paperId'].lower())
                entry = page.locator('#'+paper_id)
                assert entry.get_attribute('data-year') == str(record['year'])
                assert entry.locator('.venue').inner_text() == record['publication'].replace('**', '')
                assert entry.locator('xpath=..').locator('.publication-year-heading').inner_text() == str(record['year'])
            assert page.locator('.publication-year-heading').filter(has_text='未注明年份').count() == 0
            assert page.locator('.publication-year-heading').filter(has_text='Year not specified').count() == 0
            for kind, rows in sources.items():
                group = page.locator(f'#{kind}-papers')
                assert group.locator('.publication').count() == len(rows)
                actual = group.locator('.publication').evaluate_all('nodes => nodes.map(n => n.id)')
                expected = [display.get(row['paper_id'], {}).get('id', 'paper-'+row['paper_id'].lower()) for row in rows]
                assert sorted(actual) == sorted(expected), (language, kind)
                assert group.locator(f'.publication:not([data-category={kind}])').count() == 0
                assert group.locator('.paper-visual').count() == len(rows)
                year_headings = group.locator('.publication-year-heading').all_text_contents()
                numeric = [int(year) for year in year_headings if year.isdigit()]
                assert numeric == sorted(numeric, reverse=True)
            assert page.locator('#paper-j30').get_attribute('data-year') == '2027'
            assert page.locator('#paper-j30 a, #paper-j30 img').count() == 0
            check_layout(page, width)
            screenshot(page, f'catalog-{language}-{width}.png')
            page.locator('a[data-category-jump=conference]').click()
            assert page.locator('#conference-papers').is_visible()
            screenshot(page, f'conference-start-{language}-{width}.png')
            for kind in ['journal', 'conference']:
                page.locator('[name=category]').select_option(kind)
                assert page.locator('.publication:visible').count() == len(sources[kind])
                assert page.locator('.publication-category:visible').count() == 1
                assert page.locator(f'#{kind}-papers').is_visible()
                assert page.locator('[data-category-jump]:visible').count() == 1
            page.locator('[name=category]').select_option('journal')
            page.locator('[name=year]').select_option('2027')
            page.locator('[name=q]').fill('Proteus')
            assert page.locator('.publication:visible').count() == 1
            assert page.locator('#paper-j30:visible').count() == 1
            assert page.locator('.year-group:visible').count() == 1
            page.locator('[data-language-switch]').click()
            other = 'zh' if language == 'en' else 'en'
            other_path = '/publications-zh/' if other == 'zh' else '/publications/'
            page.wait_for_url('**'+other_path+'?q=Proteus&year=2027&category=journal*')
            ready(page, other)
            assert page.locator('#paper-j30:visible').count() == 1
            assert page.locator('.publication-category:visible').count() == 1
            page.locator('[name=category]').select_option('conference')
            assert page.locator('.publication:visible').count() == 0
            assert page.locator('.publication-category:visible').count() == 0
            assert page.locator('.year-group:visible').count() == 0
            assert page.locator('[data-empty]').is_visible()
            page.locator('button[type=reset]').click()
            page.wait_for_function('count => [...document.querySelectorAll(".publication")].filter(n => !n.hidden).length === count', arg=paper_count)
            assert page.locator('.publication-category:visible').count() == 2
            assert page.locator('[data-category-jump]:visible').count() == 2
            # Existing journal and conference image links still open the original viewer.
            for kind, year in [('journal', '2017'), ('conference', '2024')]:
                page.locator('[name=category]').select_option(kind)
                page.locator('[name=year]').select_option(year)
                assert page.locator('.paper-visual a:visible').count() > 0
                page.locator('.paper-visual a:visible').first.click()
                assert page.locator('.figure-viewer').is_visible()
                page.keyboard.press('Escape')
                assert not page.locator('.figure-viewer').is_visible()
            # Old deep links must land in the right category with no duplicated IDs.
            for fragment, kind in [('paper-j30', 'journal'), ('paper-10', 'conference')]:
                page.goto(base+path+'#'+fragment, wait_until='networkidle')
                ready(page, language)
                assert page.locator('#'+fragment).count() == 1
                assert page.locator(f'#{kind}-papers #{fragment}').is_visible()
            page.goto(base+path+'?category=journal&year=2017', wait_until='networkidle')
            ready(page, language)
            check_layout(page, width)
            screenshot(page, f'journal-figures-{language}-{width}.png', full_page=True)
            page.goto(base+path+'?category=journal&q=StreamDFP', wait_until='networkidle')
            ready(page, language)
            assert page.locator('.publication:visible .paper-visual img').count() == 1
            screenshot(page, f'new-journal-figure-{language}-{width}.png', full_page=True)
            page.goto(base+path+'?category=conference&q=Enabling%20I%2FO-Efficient', wait_until='networkidle')
            ready(page, language)
            assert page.locator('.publication:visible .paper-visual img').count() == 1
            screenshot(page, f'new-conference-figure-{language}-{width}.png', full_page=True)
            report['checks'].append({'language': language, 'width': width,
                                     'journal': len(sources['journal']), 'conference': len(sources['conference']),
                                     'filterLanguageSwitchResetAnchorsAndViewer': True})
        context.close()
        print(f'{width}px bilingual journal/conference layout and interactions passed', flush=True)
    # Classification remains visible in the original HTML, independent of script.
    context = browser.new_context(java_script_enabled=False, viewport={'width': 390, 'height': 844})
    page = context.new_page()
    for path in ['/publications/', '/publications-zh/']:
        page.goto(base+path, wait_until='load')
        assert page.locator('.publication-category:visible').count() == 2
        assert page.locator('.publication:visible').count() == paper_count
    context.close()
    browser.close()
(args.output/'report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
assert not report['errors'], report['errors']
print('Catalog counts, original links, filters and bilingual navigation passed', flush=True)
