import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { eq } from 'drizzle-orm';
import { db } from '../src/db/index.ts';
import { alerts } from '../src/db/schema.ts';
import { MonitoringWorker } from '../src/services/monitoring/monitoringWorker.ts';
import { createMockOffer, createProvider, createScenario, cleanupScenario, countScenarioRows } from './helpers.ts';

const scenarios: Array<{ userId: string; alertId: number; externalId: string; city: string }> = [];

after(async () => {
  for (const scenario of scenarios) await cleanupScenario(scenario);
});

async function createHighBudgetScenario(prefix: string) {
  const scenario = await createScenario(prefix);
  scenarios.push(scenario);
  await db.update(alerts).set({ maxPrice: 700 }).where(eq(alerts.id, scenario.alertId));
  return scenario;
}

describe('monitoring event idempotence and multi-event detection', () => {
  it('allows multiple real PRICE_CHANGED notifications without duplicating the same change', async () => {
    const scenario = await createHighBudgetScenario('price-sequence');
    const state = { offers: [createMockOffer(scenario.externalId, scenario.city, { price: 600 })] };
    const provider = createProvider(state);

    await MonitoringWorker.runCycleWithProvider(provider, scenario.city);

    state.offers[0] = { ...state.offers[0], price: 620 };
    await MonitoringWorker.runCycleWithProvider(provider, scenario.city);
    await MonitoringWorker.runCycleWithProvider(provider, scenario.city);

    state.offers[0] = { ...state.offers[0], price: 610 };
    await MonitoringWorker.runCycleWithProvider(provider, scenario.city);

    state.offers[0] = { ...state.offers[0], price: 590 };
    await MonitoringWorker.runCycleWithProvider(provider, scenario.city);

    const rows = await countScenarioRows(scenario);
    const priceNotifications = rows.eventNotifications.filter(
      (event) => event.eventType === 'PRICE_CHANGED' && event.channel === 'in_app'
    );

    assert.deepEqual(
      rows.events.filter((event) => event.eventType === 'PRICE_CHANGED').map((event) => event.eventKey).sort(),
      ['price:600.00->620.00', 'price:610.00->590.00', 'price:620.00->610.00']
    );
    assert.equal(priceNotifications.length, 3);
  });

  it('records price and availability changes from the same cycle independently', async () => {
    const scenario = await createHighBudgetScenario('price-availability');
    const state = {
      offers: [createMockOffer(scenario.externalId, scenario.city, { price: 600, available: false })],
    };
    const provider = createProvider(state);

    await MonitoringWorker.runCycleWithProvider(provider, scenario.city);

    state.offers[0] = { ...state.offers[0], price: 590, available: true };
    await MonitoringWorker.runCycleWithProvider(provider, scenario.city);

    const rows = await countScenarioRows(scenario);
    assert.equal(rows.events.filter((event) => event.eventType === 'BECAME_AVAILABLE').length, 1);
    assert.equal(rows.events.filter((event) => event.eventType === 'PRICE_CHANGED').length, 1);
    assert.equal(rows.eventNotifications.filter((event) => event.eventType === 'BECAME_AVAILABLE' && event.channel === 'in_app').length, 1);
    assert.equal(rows.eventNotifications.filter((event) => event.eventType === 'PRICE_CHANGED' && event.channel === 'in_app').length, 1);
  });

  it('records price and surface changes from the same cycle independently', async () => {
    const scenario = await createHighBudgetScenario('price-surface');
    const state = { offers: [createMockOffer(scenario.externalId, scenario.city, { price: 600, surface: 20 })] };
    const provider = createProvider(state);

    await MonitoringWorker.runCycleWithProvider(provider, scenario.city);

    state.offers[0] = { ...state.offers[0], price: 590, surface: 21.5 };
    await MonitoringWorker.runCycleWithProvider(provider, scenario.city);

    const rows = await countScenarioRows(scenario);
    assert.equal(rows.events.filter((event) => event.eventType === 'PRICE_CHANGED').length, 1);
    assert.equal(rows.events.filter((event) => event.eventType === 'SURFACE_CHANGED').length, 1);
    assert.equal(rows.eventNotifications.filter((event) => event.eventType === 'PRICE_CHANGED' && event.channel === 'in_app').length, 1);
    assert.equal(rows.eventNotifications.filter((event) => event.eventType === 'SURFACE_CHANGED' && event.channel === 'in_app').length, 0);
  });

  it('marks email delivery as FAILED when Resend is not configured', async () => {
    const previousKey = process.env.RESEND_API_KEY;
    process.env.RESEND_API_KEY = '';
    const scenario = await createHighBudgetScenario('email-failed');
    await db.update(alerts).set({ notificationEmail: true }).where(eq(alerts.id, scenario.alertId));
    const state = { offers: [createMockOffer(scenario.externalId, scenario.city, { price: 450 })] };

    try {
      await MonitoringWorker.runCycleWithProvider(createProvider(state), scenario.city);
      const rows = await countScenarioRows(scenario);
      const [emailEvent] = rows.eventNotifications.filter((event) => event.channel === 'email');

      assert.equal(emailEvent.status, 'FAILED');
      assert.match(emailEvent.error || '', /RESEND_API_KEY/);
    } finally {
      if (previousKey === undefined) {
        delete process.env.RESEND_API_KEY;
      } else {
        process.env.RESEND_API_KEY = previousKey;
      }
    }
  });
});
