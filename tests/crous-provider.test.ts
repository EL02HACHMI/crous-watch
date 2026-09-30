import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CrousParser } from '../src/services/crous/CrousParser.ts';
import { RealCrousProvider } from '../src/services/crous/RealCrousProvider.ts';

const apiPayload = {
  results: {
    total: { value: 1, relation: 'eq' },
    items: [
      {
        id: 12345,
        label: 'Studio T1',
        residence: {
          label: 'Résidence Test',
          address: '1 rue de test 80000 Amiens',
          location: { lat: 49.89, lon: 2.29 },
          medias: [],
        },
        occupationModes: [{ type: 'alone', rent: { min: 64661, max: 64661 } }],
        area: { min: 20.78, max: 20.78 },
        adaptedPmr: false,
        equipments: [{ label: 'Wifi' }],
        available: true,
        medias: [],
      },
    ],
  },
};

const mixedCityPayload = {
  results: {
    total: { value: 4, relation: 'eq' },
    items: [
      {
        id: 1892,
        label: 'Chambre Confort',
        residence: {
          label: 'CU Patton',
          address: '12 rue de Houx 35700 Rennes',
          entity: { name: 'Rennes', id: 26 },
          location: { lat: 48.132, lon: -1.664 },
        },
        occupationModes: [{ type: 'alone', rent: { min: 26599, max: 26599 } }],
        area: { min: 12, max: 12 },
        available: true,
      },
      {
        id: 1981,
        label: 'Chambre Confort',
        residence: {
          label: 'CU Maine',
          address: '5/8 rue du Maine 35000 Rennes Cedex',
          entity: { name: 'Rennes', id: 26 },
          location: { lat: 48.124, lon: -1.712 },
        },
        occupationModes: [{ type: 'alone', rent: { min: 26599, max: 26599 } }],
        area: { min: 12.5, max: 12.5 },
        available: true,
      },
      {
        id: 1686,
        label: 'Chambre Simple',
        residence: {
          label: 'CU Beaulieu',
          address: '9 rue Louis Arretche 35700 Rennes',
          entity: { name: 'Rennes', id: 26 },
          location: { lat: 48.123, lon: -1.643 },
        },
        occupationModes: [{ type: 'alone', rent: { min: 19622, max: 19622 } }],
        area: { min: 9, max: 9 },
        available: true,
      },
      {
        id: 2559,
        label: 'T5',
        residence: {
          label: 'RESIDENCE DU PARC',
          address: '1 square Gabriel Auguste Ancelet 60200 COMPIEGNE',
          entity: { name: 'Amiens-Picardie', id: 9 },
          location: { lat: 49.4, lon: 2.8 },
        },
        occupationModes: [{ type: 'house_sharing', rent: { min: 36562, max: 42055 } }],
        area: { min: 21, max: 25 },
        available: true,
      },
    ],
  },
};

describe('real CROUS parsing and retry behavior', () => {
  it('preserves decimal prices and surfaces from the CROUS API payload', () => {
    const [offer] = CrousParser.parseApiResponse(apiPayload, 'Amiens');

    assert.equal(offer.price, 646.61);
    assert.equal(offer.minPrice, 646.61);
    assert.equal(offer.surface, 20.78);
    assert.equal(offer.minSurface, 20.78);
    assert.equal(offer.city, 'Amiens');
  });

  it('uses safe fallbacks when price or surface are absent', () => {
    const [offer] = CrousParser.parseApiResponse({
      results: {
        items: [
          {
            id: 'missing-values',
            residence: { label: 'Résidence sans valeurs', address: '80000 Amiens' },
            occupationModes: [],
          },
        ],
      },
    }, 'Amiens');

    assert.equal(offer.price, 350);
    assert.equal(offer.surface, 18);
  });

  it('retries one temporary provider failure and then returns parsed offers', async () => {
    const originalFetch = global.fetch;
    let calls = 0;

    global.fetch = (async () => {
      calls++;
      if (calls === 1) {
        return new Response('temporary failure', { status: 500, statusText: 'Internal Server Error' });
      }
      return new Response(JSON.stringify(apiPayload), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }) as typeof fetch;

    try {
      const provider = new RealCrousProvider({ minIntervalMs: 0, retryBackoffMs: 0, maxRetries: 1, maxPages: 1 });
      const offers = await provider.search({ city: 'Amiens' });

      assert.equal(calls, 2);
      assert.equal(offers.length, 1);
      assert.equal(offers[0].price, 646.61);
    } finally {
      global.fetch = originalFetch;
    }
  });

  it('filters real CROUS results by Rennes from address data and preserves originalUrl', async () => {
    const originalFetch = global.fetch;
    global.fetch = (async () => new Response(JSON.stringify(mixedCityPayload), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })) as typeof fetch;

    try {
      const provider = new RealCrousProvider({ minIntervalMs: 0, retryBackoffMs: 0, maxRetries: 0, maxPages: 1 });
      const offers = await provider.search({ city: 'Rennes' });

      assert.equal(offers.length, 3);
      assert.ok(offers.every((offer) => offer.source !== 'development_mock'));
      assert.deepEqual(offers.map((offer) => offer.sourceListingId), ['1892', '1981', '1686']);
      assert.equal(offers[0].city, 'Rennes');
      assert.equal(offers[1].city, 'Rennes');
      assert.equal(offers[0].postalCode, '35700');
      assert.equal(offers[1].postalCode, '35000');
      assert.equal(offers[0].originalUrl, 'https://trouverunlogement.lescrous.fr/tools/47/accommodations/1892');
    } finally {
      global.fetch = originalFetch;
    }
  });

  it('does not return academy-level Amiens results when the offer address is another city', async () => {
    const originalFetch = global.fetch;
    global.fetch = (async () => new Response(JSON.stringify(mixedCityPayload), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })) as typeof fetch;

    try {
      const provider = new RealCrousProvider({ minIntervalMs: 0, retryBackoffMs: 0, maxRetries: 0, maxPages: 1 });
      const offers = await provider.search({ city: 'Amiens' });

      assert.equal(offers.length, 0);
    } finally {
      global.fetch = originalFetch;
    }
  });

  it('returns zero real CROUS results for an unknown city', async () => {
    const originalFetch = global.fetch;
    global.fetch = (async () => new Response(JSON.stringify(mixedCityPayload), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })) as typeof fetch;

    try {
      const provider = new RealCrousProvider({ minIntervalMs: 0, retryBackoffMs: 0, maxRetries: 0, maxPages: 1 });
      const offers = await provider.search({ city: 'ParisXYZ' });

      assert.equal(offers.length, 0);
    } finally {
      global.fetch = originalFetch;
    }
  });
});
