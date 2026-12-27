import assert from 'node:assert/strict';
import test from 'node:test';
import { withBoundedQuery } from './search-request';

const search = (query: string) =>
  new Request(`https://calendar.gobrand.app/api/search?${new URLSearchParams({ query, tag: 'docs' })}`);

test('searches with the start of a pasted wall of text and keeps the other parameters', () => {
  const { searchParams } = new URL(withBoundedQuery(search('week view '.repeat(500))).url);
  assert.equal(searchParams.get('query'), 'week view '.repeat(20));
  assert.equal(searchParams.get('tag'), 'docs');
});

test('leaves an ordinary search alone', () => {
  const request = search('week view');
  assert.equal(withBoundedQuery(request), request);
});
