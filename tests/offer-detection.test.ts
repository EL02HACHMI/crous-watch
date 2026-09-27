import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { MonitoringWorker } from '../src/services/monitoring/monitoringWorker.ts';
import { createMockOffer, createProvider, createScenario, cleanupScenario, countScenarioRows } from './helpers.ts';

const scenarios: Array<{ userId: string; alertId: number; externalId: string; city: string }> = [];

after(async () => {
    for (const scenario of scenarios) await cleanupScenario(scenario);
});

describe('offer detection and deduplication', () => {
    it('creates a compatible offer once and does not duplicate it on the next cycle', async () => {
        const scenario = await createScenario('created');
        scenarios.push(scenario);
        const state = { offers: [createMockOffer(scenario.externalId, scenario.city)] };
        const provider = createProvider(state);

        const first = await MonitoringWorker.runCycleWithProvider(provider, scenario.city);
        const firstRows = await countScenarioRows(scenario);
        assert.equal(first.newOffers, 1);
        assert.equal(firstRows.offer?.source, 'development_mock');
        assert.equal(firstRows.events.filter((event) => event.eventType === 'NEW_OFFER').length, 1);
        assert.equal(firstRows.matches.length, 1);
        assert.equal(firstRows.eventNotifications.filter((event) => event.eventType === 'NEW_OFFER').length, 1);

        const second = await MonitoringWorker.runCycleWithProvider(provider, scenario.city);
        const secondRows = await countScenarioRows(scenario);
        assert.equal(second.newOffers, 0);
        assert.equal(secondRows.events.filter((event) => event.eventType === 'NEW_OFFER').length, 1);
        assert.equal(secondRows.matches.length, 1);
        assert.equal(secondRows.eventNotifications.filter((event) => event.eventType === 'NEW_OFFER').length, 1);
    });

    it('creates an offer but no match or notification when criteria do not match', async () => {
        const scenario = await createScenario('incompatible');
        scenarios.push(scenario);
        const state = { offers: [createMockOffer(scenario.externalId, scenario.city, { price: 700 })] };

        const result = await MonitoringWorker.runCycleWithProvider(createProvider(state), scenario.city);
        const rows = await countScenarioRows(scenario);
        assert.equal(result.newOffers, 1);
        assert.equal(rows.events.filter((event) => event.eventType === 'NEW_OFFER').length, 1);
        assert.equal(rows.matches.length, 0);
        assert.equal(rows.eventNotifications.length, 0);
    });
});
