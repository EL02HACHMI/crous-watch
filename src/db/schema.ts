import { boolean, integer, jsonb, numeric, pgTable, serial, text, timestamp, uniqueIndex } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Users table matching Firebase Auth UID
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  role: text('role').default('user').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Housing Offers collected and monitored
export const housingOffers = pgTable('housing_offers', {
  id: serial('id').primaryKey(),
  source: text('source').default('crous_trouverunlogement').notNull(),
  externalId: text('external_id').notNull().unique(),
  name: text('name').notNull(),
  residenceName: text('residence_name').notNull(),
  address: text('address').notNull(),
  city: text('city').notNull(),
  postalCode: text('postal_code').notNull(),
  latitude: text('latitude'),
  longitude: text('longitude'),
  price: numeric('price', { precision: 10, scale: 2, mode: 'number' }).notNull(), // Monthly rent in €
  minPrice: numeric('min_price', { precision: 10, scale: 2, mode: 'number' }),
  maxPrice: numeric('max_price', { precision: 10, scale: 2, mode: 'number' }),
  surface: numeric('surface', { precision: 8, scale: 2, mode: 'number' }).notNull(), // in m²
  minSurface: numeric('min_surface', { precision: 8, scale: 2, mode: 'number' }),
  maxSurface: numeric('max_surface', { precision: 8, scale: 2, mode: 'number' }),
  accommodationType: text('accommodation_type').notNull(), // 'chambre', 'studio', 't1', 't2', 'colocation'
  cohabitationType: text('cohabitation_type').notNull(), // 'individuel', 'couple', 'colocation'
  accessibility: boolean('accessibility').default(false).notNull(), // PMR adapted
  amenities: jsonb('amenities').$type<string[]>().default([]).notNull(),
  images: jsonb('images').$type<string[]>().default([]).notNull(),
  officialUrl: text('official_url').notNull(),
  available: boolean('available').default(true).notNull(),
  firstSeenAt: timestamp('first_seen_at').defaultNow().notNull(),
  lastSeenAt: timestamp('last_seen_at').defaultNow().notNull(),
  lastCheckedAt: timestamp('last_checked_at').defaultNow().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// History of price and availability changes for each housing offer
export const offerHistory = pgTable('offer_history', {
  id: serial('id').primaryKey(),
  offerId: integer('offer_id').references(() => housingOffers.id).notNull(),
  price: numeric('price', { precision: 10, scale: 2, mode: 'number' }).notNull(),
  surface: numeric('surface', { precision: 8, scale: 2, mode: 'number' }).notNull(),
  available: boolean('available').notNull(),
  observedAt: timestamp('observed_at').defaultNow().notNull(),
});

// Evolution events (NEW_OFFER, BECAME_AVAILABLE, PRICE_CHANGED, etc.)
export const offerEvents = pgTable('offer_events', {
  id: serial('id').primaryKey(),
  offerId: integer('offer_id').references(() => housingOffers.id).notNull(),
  eventType: text('event_type').notNull(), // 'NEW_OFFER' | 'BECAME_AVAILABLE' | 'PRICE_CHANGED' | 'SURFACE_CHANGED' | 'NO_LONGER_AVAILABLE'
  eventKey: text('event_key').default('legacy').notNull(),
  details: text('details').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => ({
  offerEventUnique: uniqueIndex('offer_events_offer_event_key_unique').on(table.offerId, table.eventType, table.eventKey),
}));

// User Alert criteria
export const alerts = pgTable('alerts', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull(), // Firebase UID
  name: text('name').notNull(),
  city: text('city').notNull(),
  residenceName: text('residence_name'),
  maxPrice: integer('max_price').notNull(),
  minSurface: integer('min_surface').notNull(),
  accommodationTypes: jsonb('accommodation_types').$type<string[]>().default([]).notNull(),
  cohabitationTypes: jsonb('cohabitation_types').$type<string[]>().default([]).notNull(),
  accessibility: boolean('accessibility').default(false).notNull(),
  keywords: jsonb('keywords').$type<string[]>().default([]).notNull(),
  isActive: boolean('is_active').default(true).notNull(),
  notificationEmail: boolean('notification_email').default(true).notNull(),
  notificationPush: boolean('notification_push').default(true).notNull(),
  notificationSms: boolean('notification_sms').default(false).notNull(),
  frequency: text('frequency').default('standard').notNull(), // 'standard' (every 30m) or 'premium' (every 10m)
  lastCheckedAt: timestamp('last_checked_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Alert matches with reasons
export const alertMatches = pgTable('alert_matches', {
  id: serial('id').primaryKey(),
  alertId: integer('alert_id').references(() => alerts.id).notNull(),
  offerId: integer('offer_id').references(() => housingOffers.id).notNull(),
  reasons: jsonb('reasons').$type<string[]>().default([]).notNull(),
  matchedAt: timestamp('matched_at').defaultNow().notNull(),
}, (table) => ({
  alertOfferUnique: uniqueIndex('alert_matches_alert_offer_unique').on(table.alertId, table.offerId),
}));

// Favorites saved by users
export const favorites = pgTable('favorites', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull(), // Firebase UID
  offerId: integer('offer_id').references(() => housingOffers.id).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => ({
  userOfferUnique: uniqueIndex('favorites_user_offer_unique').on(table.userId, table.offerId),
}));

// In-app notifications
export const notifications = pgTable('notifications', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull(), // Firebase UID
  alertId: integer('alert_id').references(() => alerts.id),
  offerId: integer('offer_id').references(() => housingOffers.id),
  title: text('title').notNull(),
  message: text('message').notNull(),
  eventType: text('event_type').notNull(),
  isRead: boolean('is_read').default(false).notNull(),
  sentAt: timestamp('sent_at').defaultNow().notNull(),
});

// Notification deduplication registry
export const notificationEvents = pgTable('notification_events', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull(),
  alertId: integer('alert_id').references(() => alerts.id).notNull(),
  offerId: integer('offer_id').references(() => housingOffers.id).notNull(),
  eventType: text('event_type').notNull(),
  eventKey: text('event_key').default('legacy').notNull(),
  channel: text('channel').notNull(), // 'in_app' | 'email' | 'push'
  status: text('status').default('SENT').notNull(), // 'PENDING' | 'SENT' | 'FAILED'
  error: text('error'),
  sentAt: timestamp('sent_at').defaultNow().notNull(),
}, (table) => ({
  notificationUnique: uniqueIndex('notification_events_delivery_unique').on(
    table.userId,
    table.alertId,
    table.offerId,
    table.eventType,
    table.channel,
    table.eventKey,
  ),
}));

// Monitoring execution logs
export const monitoringLogs = pgTable('monitoring_logs', {
  id: serial('id').primaryKey(),
  city: text('city').notNull(),
  status: text('status').notNull(), // 'SUCCESS' | 'FAILED'
  offersFound: integer('offers_found').default(0).notNull(),
  newOffers: integer('new_offers').default(0).notNull(),
  matchesFound: integer('matches_found').default(0).notNull(),
  notificationsSent: integer('notifications_sent').default(0).notNull(),
  durationMs: integer('duration_ms').default(0).notNull(),
  error: text('error'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Drizzle relations
export const usersRelations = relations(users, ({ many }) => ({
  alerts: many(alerts),
  favorites: many(favorites),
  notifications: many(notifications),
}));

export const housingOffersRelations = relations(housingOffers, ({ many }) => ({
  history: many(offerHistory),
  events: many(offerEvents),
  matches: many(alertMatches),
  favorites: many(favorites),
}));

export const alertsRelations = relations(alerts, ({ many }) => ({
  matches: many(alertMatches),
}));
