import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import http, { Server } from 'node:http';
import { and, eq, inArray } from 'drizzle-orm';
import { db } from '../src/db/index.ts';
import { alerts, alertMatches, favorites, housingOffers, notifications, offerEvents, offerHistory, users } from '../src/db/schema.ts';

let server: Server;
let baseUrl: string;

const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const userA = `owner-a-${suffix}`;
const userB = `owner-b-${suffix}`;
let alertAId = 0;
let alertBId = 0;
let offerId = 0;
let notificationBId = 0;

async function request(path: string, uid: string, init: RequestInit = {}) {
  return fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      ...(init.headers || {}),
      Authorization: `Bearer test:${uid}`,
      'Content-Type': 'application/json',
    },
  });
}

before(async () => {
  process.env.NODE_ENV = 'test';
  const { app } = await import('../server.ts');
  server = http.createServer(app);
  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', resolve);
  });
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Test server did not start');
  baseUrl = `http://127.0.0.1:${address.port}`;

  await db.insert(users).values([
    { uid: userA, email: `${userA}@example.test`, displayName: 'Owner A' },
    { uid: userB, email: `${userB}@example.test`, displayName: 'Owner B' },
  ]);

  const [offer] = await db.insert(housingOffers).values({
    source: 'development_mock',
    externalId: `ownership-offer-${suffix}`,
    name: 'Studio ownership',
    residenceName: 'Résidence Ownership',
    address: '1 rue ownership',
    city: 'Amiens',
    postalCode: '80000',
    price: 450,
    surface: 20,
    accommodationType: 'studio',
    cohabitationType: 'individuel',
    accessibility: false,
    amenities: [],
    images: [],
    officialUrl: 'https://example.test/ownership',
    available: true,
  }).returning();
  offerId = offer.id;

  const insertedAlerts = await db.insert(alerts).values([
    {
      userId: userA,
      name: 'Alerte A',
      city: 'Amiens',
      maxPrice: 500,
      minSurface: 15,
      accommodationTypes: ['studio'],
      cohabitationTypes: ['individuel'],
      accessibility: false,
      keywords: [],
      notificationEmail: false,
      notificationPush: false,
      notificationSms: false,
    },
    {
      userId: userB,
      name: 'Alerte B',
      city: 'Amiens',
      maxPrice: 500,
      minSurface: 15,
      accommodationTypes: ['studio'],
      cohabitationTypes: ['individuel'],
      accessibility: false,
      keywords: [],
      notificationEmail: false,
      notificationPush: false,
      notificationSms: false,
    },
  ]).returning();
  alertAId = insertedAlerts[0].id;
  alertBId = insertedAlerts[1].id;

  await db.insert(favorites).values({ userId: userB, offerId });
  const [notification] = await db.insert(notifications).values({
    userId: userB,
    alertId: alertBId,
    offerId,
    title: 'Notification B',
    message: 'Private notification',
    eventType: 'NEW_OFFER',
  }).returning();
  notificationBId = notification.id;
});

after(async () => {
  await db.delete(notifications).where(inArray(notifications.userId, [userA, userB]));
  await db.delete(favorites).where(inArray(favorites.userId, [userA, userB]));
  await db.delete(alertMatches).where(inArray(alertMatches.alertId, [alertAId, alertBId]));
  await db.delete(alerts).where(inArray(alerts.id, [alertAId, alertBId]));
  if (offerId) {
    await db.delete(offerEvents).where(eq(offerEvents.offerId, offerId));
    await db.delete(offerHistory).where(eq(offerHistory.offerId, offerId));
    await db.delete(housingOffers).where(eq(housingOffers.id, offerId));
  }
  await db.delete(users).where(inArray(users.uid, [userA, userB]));
  await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

describe('authenticated API ownership', () => {
  it('returns only the authenticated user alerts', async () => {
    const response = await request('/api/alerts', userA);
    assert.equal(response.status, 200);
    const body = await response.json();

    assert.equal(body.length, 1);
    assert.equal(body[0].id, alertAId);
  });

  it('does not allow user A to read, update or delete user B alert', async () => {
    const read = await request(`/api/alerts/${alertBId}`, userA);
    assert.equal(read.status, 404);

    const update = await request(`/api/alerts/${alertBId}`, userA, {
      method: 'PATCH',
      body: JSON.stringify({ name: 'Compromised' }),
    });
    assert.equal(update.status, 404);

    const remove = await request(`/api/alerts/${alertBId}`, userA, { method: 'DELETE' });
    assert.equal(remove.status, 404);

    const [alertB] = await db.select().from(alerts).where(eq(alerts.id, alertBId));
    assert.equal(alertB.name, 'Alerte B');
  });

  it('does not leak favorites or notifications across users', async () => {
    const favoritesResponse = await request('/api/favorites', userA);
    assert.equal(favoritesResponse.status, 200);
    assert.deepEqual(await favoritesResponse.json(), []);

    const notificationsResponse = await request('/api/notifications', userA);
    assert.equal(notificationsResponse.status, 200);
    const notificationBody = await notificationsResponse.json();
    assert.deepEqual(notificationBody.notifications, []);
  });

  it('does not let user A mark user B notification as read', async () => {
    const response = await request(`/api/notifications/${notificationBId}/read`, userA, { method: 'PATCH' });
    assert.equal(response.status, 200);

    const [notification] = await db
      .select()
      .from(notifications)
      .where(and(eq(notifications.id, notificationBId), eq(notifications.userId, userB)));
    assert.equal(notification.isRead, false);
  });
});
