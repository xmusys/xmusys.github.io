"""Browser regression for Gatsby navigation and bilingual interaction lifecycle.

Optional test dependency: pip install playwright; playwright install chromium.
Run against a production build served locally, or pass --base for the live site.
"""
import argparse
import json
import os
import re
import sys
from pathlib import Path
from urllib.parse import urlparse

from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding='utf-8')

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--base', default='http://127.0.0.1:4183')
parser.add_argument('--output', type=Path, default=Path('navigation-check'))
parser.add_argument('--chrome', default=os.environ.get('CHROME_PATH'))
args = parser.parse_args()
BASE = args.base.rstrip('/')
args.output.mkdir(parents=True, exist_ok=True)
repo = Path(__file__).resolve().parents[2]
pages = json.loads((repo/'site-refresh/.work/gatsby/pages.json').read_text(encoding='utf-8'))
by_path = {entry['path']: entry for entry in pages}
paper_count = sum(len(json.loads((repo/'src/assets/data/publications'/name).read_text(encoding='utf-8')))
                  for name in ['conference_papers.json', 'journal_papers.json'])
report = {'base': BASE, 'routes': [], 'errors': []}


def ready(page, route):
    entry = by_path[urlparse(route).path]
    page.wait_for_function("""args => location.pathname === args.path &&
        document.querySelector('.academic-site')?.dataset.interactionsReady === args.language &&
        document.querySelector('[data-language-switch]')?.dataset.languageTarget === args.alternate""",
        arg={'path': entry['path'], 'language': entry['language'], 'title': entry['title'],
             'alternate': entry['alternates']['zh' if entry['language'] == 'en' else 'en']})
    page.wait_for_function("language => document.documentElement.lang === language",
                           arg='en' if entry['language'] == 'en' else 'zh-CN')
    return entry


def navigate(page, route):
    # Keep one document alive: page.goto would hide the old listener/dialog leaks.
    page.evaluate('(route) => window.___navigate(route)', route)
    try:
        return ready(page, route)
    except Exception:
        print('Navigation failed', route, page.evaluate("""() => ({path:location.pathname,title:document.title,lang:document.documentElement.lang,root:document.querySelector('.academic-site')?.outerHTML.slice(0,200),target:document.querySelector('[data-language-switch]')?.outerHTML})"""), flush=True)
        raise


def check(page, width):
    entry = by_path[urlparse(page.url).path]
    en = entry['language'] == 'en'
    assert page.locator('.academic-site').count() == 1
    assert page.locator('[data-language-switch]').get_attribute('data-language-target') == entry['alternates']['zh' if en else 'en']
    assert urlparse(page.locator('[data-language-switch]').get_attribute('href')).path == entry['alternates']['zh' if en else 'en']
    assert 'iSys' in page.title(), page.title()
    assert 'iSys' in page.locator('.site-footer').inner_text()
    text = page.locator('.academic-site').inner_text()
    assert not re.search(r'\bERAS\b', text) and 'Efficient, Reliable, and Advanced System' not in text, entry['path']
    for selector in ['[data-result-count]', '[data-member-count]']:
        if page.locator(selector).count():
            count = page.locator(selector).inner_text()
            assert count.startswith('Showing ' if en else '显示 '), (entry['path'], count)
    # A fresh page owns exactly its own image viewer, never an old page's viewer.
    assert page.locator('.figure-viewer').count() == int(page.locator('a[data-figure]').count() > 0)
    layout = page.evaluate("""() => ({
        width: innerWidth, scrollWidth: document.documentElement.scrollWidth,
        broken: [...document.images].filter(i => i.getAttribute('src') && i.complete && !i.naturalWidth).map(i => i.src)
    })""")
    assert layout['scrollWidth'] <= width + 1 and not layout['broken'], (entry['path'], layout)
    report['routes'].append({'path': entry['path'], 'language': entry['language'], **layout})


def screenshot(page, name):
    page.locator('img[loading="lazy"]').evaluate_all("images => images.forEach(i => i.loading='eager')")
    page.wait_for_function("[...document.images].filter(i => i.getAttribute('src')).every(i => i.complete)")
    page.evaluate('async () => await document.fonts.ready')
    page.screenshot(path=str(args.output/name), full_page=True)


with sync_playwright() as pw:
    launch = {'headless': True}
    if args.chrome:
        launch['executable_path'] = args.chrome
    browser = pw.chromium.launch(**launch)
    for width, height in [(1440, 1000), (390, 844)]:
        context = browser.new_context(viewport={'width': width, 'height': height}, reduced_motion='reduce')
        page = context.new_page()
        page.on('pageerror', lambda error: report['errors'].append(str(error)))
        page.on('response', lambda response: report['errors'].append(f'{response.status} {response.url}') if response.status >= 400 else None)
        page.goto(BASE+'/', wait_until='networkidle')
        ready(page, '/')
        page.evaluate('window.__navigationTestDocument = true')
        # Includes both direction changes and every member/news detail route.
        for entry in pages:
            navigate(page, entry['path'])
            check(page, width)
        assert page.evaluate('window.__navigationTestDocument'), 'Unexpected full document reload'
        for unused in range(3):
            for route in ['/publications/', '/team-zh/', '/publications-zh/', '/team/', '/en/', '/research-zh/', '/research/']:
                navigate(page, route)
                check(page, width)
        # Real UI clicks remain functional after repeated SPA transitions.
        navigate(page, '/publications-zh/?q=LogCache#paper-1')
        assert page.locator('.publication:visible').count() == 1
        page.get_by_role('link', name='English', exact=True).click()
        page.wait_for_url('**/publications/?q=LogCache#paper-1')
        ready(page, '/publications/')
        assert page.locator('[data-result-count]').inner_text() == f'Showing 1 of {paper_count} entries'
        page.get_by_role('button', name='Reset', exact=True).click()
        page.wait_for_function("count => document.querySelector('[data-result-count]').textContent === `Showing ${count} of ${count} entries`", arg=paper_count)
        page.locator('.paper-visual a:visible').first.click()
        assert page.locator('.figure-viewer').is_visible()
        page.get_by_role('button', name='Close image', exact=True).click()
        assert not page.locator('.figure-viewer').is_visible()
        page.locator('[name=q]').fill('LogCache')
        navigate(page, '/team/')
        page.get_by_role('button', name='PhD students', exact=True).click()
        assert page.locator('.person:visible').count() > 0
        page.go_back(wait_until='networkidle')
        ready(page, '/publications/')
        assert page.locator('[name=q]').input_value() == 'LogCache'
        assert page.locator('.publication:visible').count() == 1
        page.go_forward(wait_until='networkidle')
        ready(page, '/team/')
        assert page.locator('[data-member-count]').inner_text() == 'Showing 18 members'
        # Same-route browser history must restore the form as well as the URL.
        navigate(page, '/publications/')
        page.evaluate("history.pushState(null, '', '?q=LogCache'); dispatchEvent(new PopStateEvent('popstate'))")
        page.wait_for_function("document.querySelector('[name=q]').value === 'LogCache'")
        assert page.locator('.publication:visible').count() == 1
        page.go_back(wait_until='networkidle')
        ready(page, '/publications/')
        assert page.locator('[name=q]').input_value() == ''
        assert page.locator('.publication:visible').count() == paper_count
        for route, label, target in [('/home-zh/', '科研团队', '/team-zh/'), ('/', 'Team', '/team/')]:
            navigate(page, route)
            screenshot(page, f'home-{by_path[route]["language"]}-{width}.png')
            if width == 390:
                page.locator('.menu-button').click()
                assert page.locator('.menu-button').get_attribute('aria-expanded') == 'true'
            page.locator('#site-nav a').filter(has=page.locator('.nav-primary', has_text=label)).click()
            ready(page, target)
            check(page, width)
        navigate(page, '/publications/')
        screenshot(page, f'papers-en-{width}.png')
        context.close()
        print(f'{width}px navigation, filters, language switches and history passed', flush=True)
    browser.close()

assert not report['errors'], report['errors']
(args.output/'report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
print(f'Passed {len(report["routes"])} continuous navigation layout checks', flush=True)
