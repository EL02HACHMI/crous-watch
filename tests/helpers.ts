import { db } from '../src/db/index.ts';
import {
    alertMatches,
    alerts,
    housingOffers,
    notificationEvents,
    notifications,
    offerEvents,
    offerHistory,
    monitoringLogs,
    users,
} from '../src/db/schema.ts';
import type { CrousProvider, NormalizedHousingOffer } from '../src/services/crous/types.ts';
import { and, eq, inArray } from 'drizzle-orm';

export function createMockOffer(externalId: string, city: string, overrides: Partial<NormalizedHousingOffer> = {}): NormalizedHousingOffer {
    return {
        source: 'development_mock',
        sourceId: externalId,
        sourceUrl: `https://example.test/${externalId}`,
        externalId,
        name: 'Studio de test',
        residenceName: 'Résidence de test',
        address: `1 rue de test, ${city}`,
        city,
        postalCode: '80000',
        price: 450,
        minPrice: 450,
        maxPrice: 450,
        surface: 20,
        minSurface: 20,
        maxSurface: 20,
        accommodationType: 'studio',
        cohabitationType: 'individuel',
        accessibility: false,
        amenities: ['wifi'],
        images: [],
        officialUrl: `https://example.test/${externalId}`,
        available: true,
        ...overrides,
    };
}

export function createProvider(state: { offers: NormalizedHousingOffer[] }): CrousProvider {
    return {
        id: 'test',
        name: 'TestMockProvider',
        search: async () => state.offers,
        getStatus: async () => ({ id: 'test', name: 'TestMockProvider', status: 'ACTIVE' as const }),
    };
}

export async function createScenario(prefix: string) {
    const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const userId = `test-${prefix}-${suffix}`;
    const city = `VilleTest-${prefix}-${suffix}`;
    const externalId = `development-test-${prefix}-${suffix}`;

    await db.insert(users).values({
        uid: userId,
        email: `${userId}@example.test`,
        displayName: 'Test matching',
    });

    const [alert] = await db.insert(alerts).values({
        userId,
        name: `Alerte test ${prefix}`,
        city,
        maxPrice: 500,
        minSurface: 18,
        accommodationTypes: ['studio'],
        cohabitationTypes: ['individuel'],
        accessibility: false,
        keywords: [],
        notificationEmail: false,
        notificationPush: false,
        notificationSms: false,
    }).returning();

    return { userId, city, externalId, alertId: alert.id };
}

export async function cleanupScenario(scenario: { userId: string; alertId: number; externalId: string; city: string }) {
    const offers = await db.select({ id: housingOffers.id })
        .from(housingOffers)
        .where(eq(housingOffers.externalId, scenario.externalId));
    const offerIds = offers.map((offer) => offer.id);

    await db.delete(notificationEvents).where(eq(notificationEvents.userId, scenario.userId));
    await db.delete(notifications).where(eq(notifications.userId, scenario.userId));
    await db.delete(alertMatches).where(eq(alertMatches.alertId, scenario.alertId));
    await db.delete(monitoringLogs).where(eq(monitoringLogs.city, scenario.city));
    await db.delete(alerts).where(eq(alerts.id, scenario.alertId));

    if (offerIds.length > 0) {
        await db.delete(offerEvents).where(inArray(offerEvents.offerId, offerIds));
        await db.delete(offerHistory).where(inArray(offerHistory.offerId, offerIds));
        await db.delete(housingOffers).where(inArray(housingOffers.id, offerIds));
    }

    await db.delete(users).where(eq(users.uid, scenario.userId));
}

export async function countScenarioRows(scenario: { userId: string; alertId: number; externalId: string }) {
    const [offer] = await db.select().from(housingOffers).where(eq(housingOffers.externalId, scenario.externalId));
    const events = offer
        ? await db.select().from(offerEvents).where(eq(offerEvents.offerId, offer.id))
        : [];
    const matches = await db.select().from(alertMatches).where(eq(alertMatches.alertId, scenario.alertId));
    const eventNotifications = await db.select().from(notificationEvents).where(
        and(eq(notificationEvents.userId, scenario.userId), eq(notificationEvents.alertId, scenario.alertId))
    );

    return { offer, events, matches, eventNotifications };
}
