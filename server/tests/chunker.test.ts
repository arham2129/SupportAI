import assert from 'node:assert/strict';
import test from 'node:test';
import { chunkText } from '../src/utils/chunker';

test('long windows finish and invalid steps fail', () => {
  assert.deepEqual(chunkText('abcdefghijkl', 2, 1).map(c => c.content), ['abcdefgh', 'efghijkl']);
  assert.throws(() => chunkText('abc', 2, 2), RangeError);
  assert.throws(() => chunkText('abc', 2, -1), RangeError);
  assert.ok(chunkText('Hi. abcdefghijkl', 2, 1).every(c => c.content.length <= 8));
});

test('paragraph overlap leaves space for new text', () => {
  const input = 'abcdefghijkl\n\nxyz';
  assert.deepEqual(chunkText(input, 3, 2).map(c => c.content), ['abcdefghijkl', 'fghijkl\n\nxyz']);
  assert.deepEqual(chunkText(input, 3, 0).map(c => c.content), ['abcdefghijkl', 'xyz']);
});
