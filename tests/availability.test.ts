import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { MonitoringWorker } from '../src/services/monitoring/monitoringWorker.ts';
import { createMockOffer, createProvider, createScenario, cleanupScenario, countScenarioRows } from './helpers.ts';

const scenarios: Array<{ userId: string; alertId: number; externalId: string; city: string }> = [];

after(async () => {
    for (const scenario of scenarios) await cleanupScenario(scenario);
});

describe('availability detection', () => {
    it('detects unavailable to available and avoids duplicate availability notifications', async () => {
        const scenario = await createScenario('availability');
        scenarios.push(scenario);
        const state = { offers: [createMockOffer(scenario.externalId, scenario.city, { available: false })] };
        const provider = createProvider(state);

        await MonitoringWorker.runCycleWithProvider(provider, scenario.city);
        state.offers[0] = { ...state.offers[0], available: true };
        await MonitoringWorker.runCycleWithProvider(provider, scenario.city);
        await MonitoringWorker.runCycleWithProvider(provider, scenario.city);

        const rows = await countScenarioRows(scenario);
        assert.equal(rows.events.filter((event) => event.eventType === 'BECAME_AVAILABLE').length, 1);
        assert.equal(rows.eventNotifications.filter((event) => event.eventType === 'BECAME_AVAILABLE').length, 1);
        assert.equal(rows.matches.length, 1);
    });

    it('records available to unavailable without a new availability notification', async () => {
        const scenario = await createScenario('unavailable');
        scenarios.push(scenario);
        const state = { offers: [createMockOffer(scenario.externalId, scenario.city)] };
        const provider = createProvider(state);

        await MonitoringWorker.runCycleWithProvider(provider, scenario.city);
        state.offers[0] = { ...state.offers[0], available: false };
        await MonitoringWorker.runCycleWithProvider(provider, scenario.city);

        const rows = await countScenarioRows(scenario);
        assert.equal(rows.events.filter((event) => event.eventType === 'NO_LONGER_AVAILABLE').length, 1);
        assert.equal(rows.eventNotifications.filter((event) => event.eventType === 'NO_LONGER_AVAILABLE').length, 0);
    });
});
