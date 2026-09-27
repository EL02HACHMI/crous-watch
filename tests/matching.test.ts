import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { matchesAlert } from '../src/services/crous/matchingEngine.ts';
import { createMockOffer } from './helpers.ts';

const alert = (overrides: Record<string, unknown> = {}) => ({
    city: 'Amiens',
    residenceName: null,
    maxPrice: 500,
    minSurface: 18,
    accommodationTypes: ['studio'],
    cohabitationTypes: [],
    accessibility: false,
    keywords: [],
    ...overrides,
}) as any;

describe('matching engine', () => {
    it('matches a compatible available offer', () => {
        const result = matchesAlert(createMockOffer('match-1', 'Amiens'), alert());
        assert.equal(result.matched, true);
        assert.ok(result.reasons.length > 0);
    });

    it('rejects wrong city, price, surface, type and unavailable offers', () => {
        assert.equal(matchesAlert(createMockOffer('city', 'Lille'), alert()).matched, false);
        assert.equal(matchesAlert(createMockOffer('price', 'Amiens', { price: 501 }), alert()).matched, false);
        assert.equal(matchesAlert(createMockOffer('surface', 'Amiens', { surface: 17 }), alert()).matched, false);
        assert.equal(matchesAlert(createMockOffer('type', 'Amiens', { accommodationType: 'chambre' }), alert()).matched, false);
        assert.equal(matchesAlert(createMockOffer('unavailable', 'Amiens', { available: false }), alert()).matched, false);
    });

    it('treats keywords as additional restrictions when provided', () => {
        const result = matchesAlert(
            createMockOffer('keyword', 'Amiens', { amenities: ['wifi', 'laverie'] }),
            alert({ keywords: ['laverie'] })
        );
        assert.equal(result.matched, true);
        assert.equal(matchesAlert(createMockOffer('missing-keyword', 'Amiens'), alert({ keywords: ['laverie'] })).matched, false);
    });
});
