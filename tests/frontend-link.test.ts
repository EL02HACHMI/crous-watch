import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('housing card uses the source originalUrl instead of a city search URL', () => {
  const source = readFileSync('src/components/HousingCard.tsx', 'utf8');

  assert.match(source, /const sourceUrl = offer\.originalUrl \|\| offer\.officialUrl/);
  assert.match(source, /href=\{sourceUrl\}/);
  assert.doesNotMatch(source, /locationName=\$\{?offer\.city/);
});
