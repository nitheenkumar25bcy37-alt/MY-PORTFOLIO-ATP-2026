import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildPortfolioPath,
  estimateReadTime,
  getPageDocumentTitle,
  parsePortfolioRoute,
  slugifyTitle,
} from './router.ts';

test('parsePortfolioRoute resolves root, section pages, and writeup detail slugs', () => {
  assert.deepEqual(parsePortfolioRoute('/'), { page: 'home', writeupSlug: null });
  assert.deepEqual(parsePortfolioRoute('/about'), { page: 'about', writeupSlug: null });
  assert.deepEqual(parsePortfolioRoute('/projects/'), { page: 'projects', writeupSlug: null });
  assert.deepEqual(parsePortfolioRoute('/writeups'), { page: 'writeups', writeupSlug: null });
  assert.deepEqual(parsePortfolioRoute('/writeups/spf-dkim-guide'), {
    page: 'writeups',
    writeupSlug: 'spf-dkim-guide',
  });
  assert.deepEqual(parsePortfolioRoute('/blogs'), { page: 'writeups', writeupSlug: null });
  assert.deepEqual(parsePortfolioRoute('/', '#skills'), { page: 'skills', writeupSlug: null });
  assert.deepEqual(parsePortfolioRoute('/unknown-path'), { page: 'home', writeupSlug: null });
});

test('buildPortfolioPath constructs clean URLs for all pages and writeups', () => {
  assert.equal(buildPortfolioPath('home'), '/');
  assert.equal(buildPortfolioPath('education'), '/education');
  assert.equal(buildPortfolioPath('writeups'), '/writeups');
  assert.equal(
    buildPortfolioPath('writeups', 'my-ctf-note'),
    '/writeups/my-ctf-note'
  );
});

test('getPageDocumentTitle returns contextual page titles', () => {
  assert.equal(
    getPageDocumentTitle('home'),
    'Nitheen Kumar — Cybersecurity Portfolio'
  );
  assert.equal(getPageDocumentTitle('projects'), 'Projects — Nitheen Kumar');
  assert.equal(
    getPageDocumentTitle('writeups', 'SPF Notes'),
    'SPF Notes · Writeups — Nitheen Kumar'
  );
});

test('slugifyTitle and estimateReadTime handle edge cases cleanly', () => {
  assert.equal(
    slugifyTitle('  Dissecting SPF, DKIM & DMARC! '),
    'dissecting-spf-dkim-dmarc'
  );
  assert.equal(slugifyTitle('   '), 'untitled-writeup');
  assert.equal(estimateReadTime('hello world'), '1 min read');
  assert.equal(estimateReadTime('word '.repeat(450)), '3 min read');
});
