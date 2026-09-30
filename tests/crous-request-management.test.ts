import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { RealCrousProvider } from '../src/services/crous/RealCrousProvider.ts';
import { MonitoringWorker } from '../src/services/monitoring/monitoringWorker.ts';

function payloadForCity(id: number, city: string) {
  return {
    results: {
      total: { value: 1, relation: 'eq' },
      items: [
        {
          id,
          label: 'Studio',
          residence: {
            label: `Résidence ${city}`,
            address: `1 rue de test 80000 ${city}`,
            location: { lat: 49.89, lon: 2.29 },
          },
          occupationModes: [{ type: 'alone', rent: { min: 45000, max: 45000 } }],
          area: { min: 18, max: 18 },
          available: true,
        },
      ],
    },
  };
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    statusText: status >= 400 ? 'Error' : 'OK',
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('CROUS request management', () => {
  it('serves identical close searches from cache with one external request', async () => {
    let calls = 0;
    const provider = new RealCrousProvider({
      cacheTtlSeconds: 300,
      minIntervalMs: 0,
      maxRetries: 0,
      maxPages: 1,
      fetchImpl: (async () => {
        calls++;
        return jsonResponse(payloadForCity(1, 'Amiens'));
      }) as typeof fetch,
    });

    const first = await provider.search({ city: 'Amiens', reason: 'test_cache' });
    const second = await provider.search({ city: 'Amiens', reason: 'test_cache' });
    const status = await provider.getStatus();

    assert.equal(calls, 1);
    assert.equal(first.length, 1);
    assert.equal(second.length, 1);
    assert.equal(status.metrics?.cacheHits, 1);
  });

  it('reuses one global CROUS fetch for multiple city filters while cache is fresh', async () => {
    let calls = 0;
    const provider = new RealCrousProvider({
      cacheTtlSeconds: 300,
      minIntervalMs: 0,
      maxRetries: 0,
      maxPages: 1,
      fetchImpl: (async () => {
        calls++;
        return jsonResponse({
          results: {
            total: { value: 2, relation: 'eq' },
            items: [
              payloadForCity(10, 'Amiens').results.items[0],
              payloadForCity(11, 'Rennes').results.items[0],
            ],
          },
        });
      }) as typeof fetch,
    });

    await Promise.all([
      provider.search({ city: 'Amiens', reason: 'test_multi_alerts' }),
      provider.search({ city: 'Rennes', reason: 'test_multi_alerts' }),
      provider.search({ city: 'Amiens', reason: 'test_multi_alerts' }),
    ]);

    assert.equal(calls, 1);
  });

  it('spaces close external requests with the provider rate limiter', async () => {
    const callTimes: number[] = [];
    const provider = new RealCrousProvider({
      cacheTtlSeconds: 0,
      minIntervalMs: 25,
      maxRetries: 0,
      maxPages: 1,
      fetchImpl: (async () => {
        callTimes.push(Date.now());
        return jsonResponse(payloadForCity(callTimes.length, 'Amiens'));
      }) as typeof fetch,
    });

    await provider.search({ city: 'Amiens', reason: 'test_rate_limit' });
    await provider.search({ city: 'Amiens', reason: 'test_rate_limit' });

    assert.equal(callTimes.length, 2);
    assert.ok(callTimes[1] - callTimes[0] >= 20);
  });

  it('limits retries and records retry metrics', async () => {
    let calls = 0;
    const provider = new RealCrousProvider({
      cacheTtlSeconds: 0,
      minIntervalMs: 0,
      maxRetries: 2,
      retryBackoffMs: 0,
      maxPages: 1,
      fetchImpl: (async () => {
        calls++;
        return new Response('temporary failure', { status: 503, statusText: 'Service Unavailable' });
      }) as typeof fetch,
    });

    await assert.rejects(() => provider.search({ city: 'Amiens', reason: 'test_retry' }), /CROUS_FETCH_FAILED/);
    const status = await provider.getStatus();

    assert.equal(calls, 3);
    assert.equal(status.metrics?.retriesLastHour, 2);
  });

  it('opens the circuit breaker and blocks immediate follow-up external calls', async () => {
    let calls = 0;
    const provider = new RealCrousProvider({
      cacheTtlSeconds: 0,
      minIntervalMs: 0,
      maxRetries: 0,
      circuitBreakerFailureThreshold: 1,
      circuitBreakerCooldownMs: 60_000,
      maxPages: 1,
      fetchImpl: (async () => {
        calls++;
        return new Response('down', { status: 503, statusText: 'Service Unavailable' });
      }) as typeof fetch,
    });

    await assert.rejects(() => provider.search({ city: 'Amiens', reason: 'test_circuit' }), /CROUS_FETCH_FAILED/);
    await assert.rejects(() => provider.search({ city: 'Amiens', reason: 'test_circuit' }), /CROUS_CIRCUIT_OPEN/);
    const status = await provider.getStatus();

    assert.equal(calls, 1);
    assert.equal(status.circuitState, 'OPEN');
  });

  it('does not start the monitoring scheduler in development without explicit opt-in', async () => {
    const previousEnabled = process.env.MONITORING_ENABLED;
    const originalRunCycle = MonitoringWorker.runCycle;
    let runs = 0;

    process.env.MONITORING_ENABLED = 'false';
    (MonitoringWorker as any).runCycle = async () => {
      runs++;
      return { status: 'SUCCESS', failedCities: [], offersFound: 0, newOffers: 0, matchesFound: 0, notificationsSent: 0, durationMs: 0 };
    };

    try {
      MonitoringWorker.startScheduler(5);
      await new Promise((resolve) => setTimeout(resolve, 25));
      MonitoringWorker.stopScheduler();
      assert.equal(runs, 0);
    } finally {
      (MonitoringWorker as any).runCycle = originalRunCycle;
      if (previousEnabled === undefined) {
        delete process.env.MONITORING_ENABLED;
      } else {
        process.env.MONITORING_ENABLED = previousEnabled;
      }
    }
  });
});
