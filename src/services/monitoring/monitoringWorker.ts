import { db, isDatabaseConfigured } from '../../db/index.ts';
import {
  housingOffers,
  offerHistory,
  offerEvents,
  alerts,
  alertMatches,
  notifications,
  notificationEvents,
  monitoringLogs,
  users,
} from '../../db/schema.ts';
import { getCrousProvider } from '../crous/CrousProvider.ts';
import { matchesAlert } from '../crous/matchingEngine.ts';
import { eq, and } from 'drizzle-orm';
import type { CrousProvider, OfferEventType } from '../crous/types.ts';
import { sendResendEmail } from '../email/resend.ts';

export class MonitoringWorker {
  private static isRunning = false;

  public static async runCycle(targetCity?: string): Promise<{
    offersFound: number;
    newOffers: number;
    matchesFound: number;
    notificationsSent: number;
    durationMs: number;
  }> {
    return this.runCycleWithProvider(getCrousProvider(), targetCity);
  }

  public static async runCycleWithProvider(provider: CrousProvider, targetCity?: string): Promise<{
    offersFound: number;
    newOffers: number;
    matchesFound: number;
    notificationsSent: number;
    durationMs: number;
  }> {
    if (!isDatabaseConfigured()) {
      console.warn('Monitoring disabled: PostgreSQL is not configured. This instance cannot sync real CROUS listings to the database.');
      return { offersFound: 0, newOffers: 0, matchesFound: 0, notificationsSent: 0, durationMs: 0 };
    }

    if (this.isRunning) {
      console.log('Monitoring cycle already in progress, skipping concurrent run.');
      return { offersFound: 0, newOffers: 0, matchesFound: 0, notificationsSent: 0, durationMs: 0 };
    }

    this.isRunning = true;
    const startTime = Date.now();
    let totalOffersFound = 0;
    let totalNewOffers = 0;
    let totalMatchesFound = 0;
    let totalNotificationsSent = 0;
    let executionError: string | null = null;

    try {
      // 1. Determine which cities to monitor: active alerts + default cities
      const activeAlerts = await db.select().from(alerts).where(eq(alerts.isActive, true));

      const citiesToMonitor = new Set<string>();
      if (targetCity) {
        citiesToMonitor.add(targetCity);
      }
      activeAlerts.forEach((a) => {
        if (a.city) citiesToMonitor.add(a.city);
      });

      // If no alerts yet, keep default student cities monitored
      if (citiesToMonitor.size === 0) {
        citiesToMonitor.add('Amiens');
        citiesToMonitor.add('Beauvais');
        citiesToMonitor.add('Lille');
        citiesToMonitor.add('Paris');
      }

      for (const city of citiesToMonitor) {
        try {
          const offers = await provider.search({ city });
          totalOffersFound += offers.length;

          for (const offer of offers) {
            // Check if offer exists in DB
            const existing = await db
              .select()
              .from(housingOffers)
              .where(eq(housingOffers.externalId, offer.externalId));

            let offerId: number;
            let eventType: OfferEventType | null = null;
            let eventDetails = '';

            if (existing.length === 0) {
              // Brand new offer
              const [inserted] = await db
                .insert(housingOffers)
                .values({
                  source: offer.source === 'development_mock'
                    ? 'development_mock'
                    : 'crous_trouverunlogement',
                  externalId: offer.externalId,
                  name: offer.name,
                  residenceName: offer.residenceName,
                  address: offer.address,
                  city: offer.city,
                  postalCode: offer.postalCode,
                  latitude: offer.latitude,
                  longitude: offer.longitude,
                  price: offer.price,
                  minPrice: offer.minPrice,
                  maxPrice: offer.maxPrice,
                  surface: offer.surface,
                  minSurface: offer.minSurface,
                  maxSurface: offer.maxSurface,
                  accommodationType: offer.accommodationType,
                  cohabitationType: offer.cohabitationType,
                  accessibility: offer.accessibility,
                  amenities: offer.amenities,
                  images: offer.images,
                  officialUrl: offer.officialUrl,
                  available: offer.available,
                })
                .returning();

              offerId = inserted.id;
              totalNewOffers++;
              eventType = 'NEW_OFFER';
              eventDetails = `Nouveau logement CROUS détecté à ${offer.city} : ${offer.residenceName} (${offer.surface} m², ${offer.price} €/mois)`;

              // Add initial history entry
              await db.insert(offerHistory).values({
                offerId,
                price: offer.price,
                surface: offer.surface,
                available: offer.available,
              });
            } else {
              const current = existing[0];
              offerId = current.id;

              const priceChanged = current.price !== offer.price;
              const surfaceChanged = current.surface !== offer.surface;
              const availabilityChanged = current.available !== offer.available;
              const detailsChanged =
                current.residenceName !== offer.residenceName ||
                current.address !== offer.address ||
                current.accommodationType !== offer.accommodationType ||
                current.cohabitationType !== offer.cohabitationType ||
                current.officialUrl !== offer.officialUrl ||
                current.accessibility !== offer.accessibility;

              if (!current.available && offer.available) {
                eventType = 'BECAME_AVAILABLE';
                eventDetails = `Logement de nouveau disponible (${offer.price} €/mois)`;
              } else if (current.available && !offer.available) {
                eventType = 'NO_LONGER_AVAILABLE';
                eventDetails = `Logement désormais indisponible ou attribué`;
              } else if (priceChanged) {
                eventType = 'PRICE_CHANGED';
                eventDetails = `Prix modifié : de ${current.price} € à ${offer.price} €`;
              } else if (surfaceChanged) {
                eventType = 'SURFACE_CHANGED';
                eventDetails = `Surface modifiée : de ${current.surface} m² à ${offer.surface} m²`;
              } else if (detailsChanged) {
                eventType = 'UPDATED';
                eventDetails = 'Informations du logement modifiées';
              }

              if (priceChanged || surfaceChanged || availabilityChanged || detailsChanged) {
                await db.insert(offerHistory).values({
                  offerId,
                  price: offer.price,
                  surface: offer.surface,
                  available: offer.available,
                });
              }

              // Update last seen and current state
              await db
                .update(housingOffers)
                .set({
                  available: offer.available,
                  price: offer.price,
                  surface: offer.surface,
                  residenceName: offer.residenceName,
                  address: offer.address,
                  accommodationType: offer.accommodationType,
                  cohabitationType: offer.cohabitationType,
                  accessibility: offer.accessibility,
                  amenities: offer.amenities,
                  images: offer.images,
                  officialUrl: offer.officialUrl,
                  lastSeenAt: new Date(),
                  lastCheckedAt: new Date(),
                  updatedAt: new Date(),
                })
                .where(eq(housingOffers.id, offerId));
            }

            // Record event if change occurred
            if (eventType) {
              await db.insert(offerEvents).values({
                offerId,
                eventType,
                details: eventDetails,
              });
            }

            // Run matching engine against all relevant active alerts
            for (const alert of activeAlerts) {
              const matchResult = matchesAlert(offer, alert);

              if (matchResult.matched) {
                totalMatchesFound++;

                const existingMatch = await db
                  .select()
                  .from(alertMatches)
                  .where(and(eq(alertMatches.alertId, alert.id), eq(alertMatches.offerId, offerId)));

                if (existingMatch.length === 0) {
                  await db.insert(alertMatches).values({
                    alertId: alert.id,
                    offerId,
                    reasons: matchResult.reasons,
                  });
                } else {
                  await db
                    .update(alertMatches)
                    .set({ reasons: matchResult.reasons, matchedAt: new Date() })
                    .where(eq(alertMatches.id, existingMatch[0].id));
                }

                const shouldNotify = eventType === 'NEW_OFFER' ||
                  eventType === 'BECAME_AVAILABLE' ||
                  eventType === 'PRICE_CHANGED';
                const targetEventType = eventType || 'MATCH_UPDATED';
                const alreadyNotified = shouldNotify && eventType !== 'PRICE_CHANGED'
                  ? await db
                    .select()
                    .from(notificationEvents)
                    .where(
                      and(
                        eq(notificationEvents.userId, alert.userId),
                        eq(notificationEvents.alertId, alert.id),
                        eq(notificationEvents.offerId, offerId),
                        eq(notificationEvents.eventType, targetEventType)
                      )
                    )
                  : [];

                if (shouldNotify && alreadyNotified.length === 0) {
                  // Register deduplication record
                  await db.insert(notificationEvents).values({
                    userId: alert.userId,
                    alertId: alert.id,
                    offerId,
                    eventType: targetEventType,
                    channel: 'in_app',
                  });

                  // Create user notification
                  const title =
                    targetEventType === 'PRICE_CHANGED'
                      ? `💰 Baisse de prix : ${offer.residenceName}`
                      : targetEventType === 'BECAME_AVAILABLE'
                        ? `🟢 Logement de nouveau disponible à ${offer.city}`
                        : `🏠 Nouveau logement CROUS disponible à ${offer.city}`;

                  const message = `${offer.residenceName} (${offer.surface} m², ${offer.price} €/mois). Correspond à votre alerte "${alert.name}".`;

                  await db.insert(notifications).values({
                    userId: alert.userId,
                    alertId: alert.id,
                    offerId,
                    title,
                    message,
                    eventType: targetEventType,
                    isRead: false,
                  });

                  if (alert.notificationEmail) {
                    const [user] = await db
                      .select({ email: users.email })
                      .from(users)
                      .where(eq(users.uid, alert.userId));

                    if (user?.email) {
                      try {
                        await sendResendEmail({
                          to: user.email,
                          subject: title,
                          html: `<h2>${title}</h2><p>${message}</p><p><a href="${offer.officialUrl}">Voir le logement sur le site officiel CROUS</a></p>`,
                        });
                      } catch (emailError) {
                        console.error('Email notification failed:', emailError);
                      }
                    }
                  }

                  totalNotificationsSent++;
                }
              }
            }
          }
        } catch (err: any) {
          console.error(`Error monitoring city ${city}:`, err);
          executionError = executionError
            ? `${executionError}; ${city}: ${err?.message || 'Erreur provider'}`
            : `${city}: ${err?.message || 'Erreur provider'}`;
          throw err;
        }
      }
    } catch (err: any) {
      console.error('Fatal monitoring cycle error:', err);
      executionError = err?.message || 'Erreur inconnue';
    } finally {
      this.isRunning = false;
      const durationMs = Date.now() - startTime;

      // Log the execution
      try {
        await db.insert(monitoringLogs).values({
          city: targetCity || 'Toutes (surveillance groupée)',
          status: executionError ? 'FAILED' : 'SUCCESS',
          offersFound: totalOffersFound,
          newOffers: totalNewOffers,
          matchesFound: totalMatchesFound,
          notificationsSent: totalNotificationsSent,
          durationMs,
          error: executionError,
        });
      } catch (logErr) {
        console.error('Failed to write monitoring log:', logErr);
      }

      return {
        offersFound: totalOffersFound,
        newOffers: totalNewOffers,
        matchesFound: totalMatchesFound,
        notificationsSent: totalNotificationsSent,
        durationMs,
      };
    }
  }

  public static startScheduler(intervalMs = 120000) {
    // Run an initial monitoring cycle 5 seconds after startup
    setTimeout(() => {
      MonitoringWorker.runCycle().catch(console.error);
    }, 5000);

    // Schedule regular background interval (every 2 minutes in dev/preview)
    setInterval(() => {
      MonitoringWorker.runCycle().catch(console.error);
    }, intervalMs);
  }
}
