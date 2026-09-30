import test from 'node:test';
import assert from 'node:assert/strict';
import { MockCrousProvider } from '../src/services/crous/MockCrousProvider.ts';

test('development mock reports its identity and does not synthesize unknown cities', async () => {
    const provider = new MockCrousProvider();
    const offers = await provider.search({ city: 'Ville inconnue de test' });
    const status = await provider.getStatus();

    assert.equal(offers.length, 0);
    assert.equal(status.id, 'development_mock');
    assert.equal(status.status, 'ACTIVE');
    assert.equal(status.offersFound, 0);
});