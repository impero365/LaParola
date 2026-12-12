#!/usr/bin/env python3
"""Generate the smoke tests (*.hurl) from the live site www.laparola.net.

For every page in pages.txt, request it once on www.laparola.net and record the
status code and the page title. Those become the expected values for our copy
of the site. For pages with parameters (testo.php?riferimento=..., ...) up to
MAX_VARIANTS real URLs are taken from the links on the pages already fetched.

Run it from this folder, then review and commit the .hurl files:
    python3 generate.py
Only GET requests, one per second, so laparola.net is not loaded.
"""

import html
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

SITE = 'https://www.laparola.net'
USER_AGENT = 'LaParola-smoke-test-generator (one-off, 1 request/second)'
DELAY = 1.0             # seconds between requests
MAX_VARIANTS = 3        # extra URLs with parameters per page
MAX_PER_FILE = 100      # entries per .hurl file (files run in parallel)

# Pages whose parameters write to the database (quiz answers, study uploads):
# test them only without parameters.
NO_VARIANTS = ('studi/', 'quiz/', 'brani/')
# Disallowed by laparola.net's robots.txt.
ROBOTS_DISALLOWED = ('/greco/index.php?',)

HERE = Path(__file__).parent


class NoRedirect(urllib.request.HTTPRedirectHandler):
    """Report redirects as they are, so the test expects the same status."""
    def redirect_request(self, *args, **kwargs):
        return None


opener = urllib.request.build_opener(NoRedirect)


def fetch(url):
    """Return (status, body) of url on laparola.net."""
    time.sleep(DELAY)
    request = urllib.request.Request(SITE + url, headers={'User-Agent': USER_AGENT})
    try:
        with opener.open(request, timeout=30) as response:
            return response.status, response.read().decode('utf-8', 'replace')
    except urllib.error.HTTPError as error:
        return error.code, ''


def title_of(body):
    match = re.search(r'<title[^>]*>(.*?)</title>', body, re.S | re.I)
    return ' '.join(html.unescape(match.group(1)).split()) if match else ''


def links_with_parameters(body, page_url):
    """Links in body to .php pages with a query string, as site-absolute URLs."""
    for href in re.findall(r'href\s*=\s*["\']([^"\'#]+\.php\?[^"\'#]+)', body, re.I):
        url = urllib.parse.urljoin(SITE + page_url, html.unescape(href))
        if url.startswith(SITE + '/'):
            path, _, query = url[len(SITE):].partition('?')
            yield path, urllib.parse.quote(query, safe='=&+%:;,/')


def hurl_string(text):
    return '"' + text.replace('\\', '\\\\').replace('"', '\\"') + '"'


def hurl_entry(url, status, title):
    lines = [f'# {url}', f'GET {{{{base}}}}{url}', f'HTTP {status}', '[Asserts]']
    if title:
        lines.append(f'xpath "normalize-space(//title)" == {hurl_string(title)}')
    # Fatal errors break the page (build red); Warnings, Notices and Deprecated do not (build yellow).
    # A failed check prints the PHP message (type, text, file and line), not the whole page.
    lines.append(r'regex /<b>((Fatal error|Parse error)<\/b>:[^\n]*)/ not exists      # page broken: build red')
    lines.append(r'regex /<b>((Warning|Notice|Deprecated)<\/b>:[^\n]*)/ not exists  # page works: build yellow')
    return '\n'.join(lines) + '\n'


def main():
    pages = [line.strip() for line in (HERE / 'pages.txt').read_text().splitlines()
             if line.strip() and not line.startswith('#')]
    page_urls = ['/' + urllib.parse.quote(page) for page in pages]   # e.g. space -> %20
    results = {}       # url -> (status, title)
    variants = {}      # page url -> [url with parameters, ...]

    for number, url in enumerate(page_urls, 1):
        status, body = fetch(url)
        results[url] = (status, title_of(body))
        print(f'[{number}/{len(page_urls)}] {status} {url}')
        for path, query in links_with_parameters(body, url):
            found = variants.setdefault(path, [])
            full = f'{path}?{query}'
            if (path in page_urls and not path[1:].startswith(NO_VARIANTS)
                    and not full.startswith(ROBOTS_DISALLOWED)
                    and full not in found and len(found) < MAX_VARIANTS):
                found.append(full)

    for path, urls in variants.items():
        for url in urls:
            status, body = fetch(url)
            results[url] = (status, title_of(body))
            print(f'[variant] {status} {url}')

    # One file per site folder (top level -> top), split into chunks of MAX_PER_FILE.
    groups = {}
    for url in page_urls:
        folder = url[1:].split('/')[0] if url.count('/') > 1 else 'top'
        groups.setdefault(folder, []).append(url)
        groups[folder] += variants.get(url, [])
    for old in HERE.glob('*.hurl'):
        old.unlink()
    for folder, urls in sorted(groups.items()):
        for start in range(0, len(urls), MAX_PER_FILE):
            part = f'-{start // MAX_PER_FILE + 1}' if len(urls) > MAX_PER_FILE else ''
            entries = [hurl_entry(url, *results[url]) for url in urls[start:start + MAX_PER_FILE]]
            header = f'# Generated by generate.py from {SITE} (hand edits are lost when it runs again).\n\n'
            (HERE / f'{folder}{part}.hurl').write_text(header + '\n'.join(entries))
    print(f'{len(results)} tests written.')


if __name__ == '__main__':
    main()
