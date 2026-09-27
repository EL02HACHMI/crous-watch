import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { MonitoringWorker } from '../src/services/monitoring/monitoringWorker.ts';
import { createMockOffer, createProvider, createScenario, cleanupScenario, countScenarioRows } from './helpers.ts';

const scenarios: Array<{ userId: string; alertId: number; externalId: string; city: string }> = [];

after(async () => {
    for (const scenario of scenarios) await cleanupScenario(scenario);
});

describe('alert match persistence', () => {
    it('updates one alert match instead of inserting duplicates', async () => {
        const scenario = await createScenario('match-idempotent');
        scenarios.push(scenario);
        const state = { offers: [createMockOffer(scenario.externalId, scenario.city)] };
        const provider = createProvider(state);

        await MonitoringWorker.runCycleWithProvider(provider, scenario.city);
        state.offers[0] = { ...state.offers[0], price: 420 };
        await MonitoringWorker.runCycleWithProvider(provider, scenario.city);
        const rows = await countScenarioRows(scenario);

        assert.equal(rows.matches.length, 1);
        assert.equal(rows.events.filter((event) => event.eventType === 'PRICE_CHANGED').length, 1);
        assert.equal(rows.eventNotifications.filter((event) => event.eventType === 'NEW_OFFER').length, 1);
    });
});
