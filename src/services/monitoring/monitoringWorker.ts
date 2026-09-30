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
import type { HousingProvider, OfferEventType } from '../crous/types.ts';
import { sendResendEmail } from '../email/resend.ts';

type DetectedOfferEvent = {
  eventType: OfferEventType;
  eventKey: string;
  details: string;
};

export class MonitoringWorker {
  private static isRunning = false;
  private static schedulerTimer: NodeJS.Timeout | null = null;
  private static initialTimer: NodeJS.Timeout | null = null;
  private static lastRun: {
    startedAt: string;
    completedAt?: string;
    status: 'SUCCESS' | 'PARTIAL' | 'FAILED' | 'RUNNING';
    durationMs?: number;
    offersFound: number;
    newOffers: number;
    matchesFound: number;
    notificationsSent: number;
    failedCities: string[];
    sourceUnavailable: boolean;
    error: string | null;
  } | null = null;

  private static decimalKey(value: number | null | undefined): string {
    return Number(value ?? 0).toFixed(2);
  }

  public static getRuntimeStatus() {
    return {
      isRunning: this.isRunning,
      schedulerEnabled: Boolean(this.schedulerTimer),
      automaticMonitoringEnabled: this.monitoringEnabledByEnv(),
      lastRun: this.lastRun,
    };
  }

  public static async runCycle(targetCity?: string): Promise<{
    status: 'SUCCESS' | 'PARTIAL' | 'FAILED';
    failedCities: string[];
    offersFound: number;
    newOffers: number;
    matchesFound: number;
    notificationsSent: number;
    sourceUnavailable: boolean;
    durationMs: number;
  }> {
    return this.runCycleWithProvider(getCrousProvider(), targetCity);
  }

  public static async runCycleWithProvider(provider: HousingProvider, targetCity?: string): Promise<{
    status: 'SUCCESS' | 'PARTIAL' | 'FAILED';
    failedCities: string[];
    offersFound: number;
    newOffers: number;
    matchesFound: number;
    notificationsSent: number;
    sourceUnavailable: boolean;
    durationMs: number;
  }> {
    if (!isDatabaseConfigured()) {
      console.warn('Monitoring disabled: PostgreSQL is not configured. This instance cannot sync real CROUS listings to the database.');
      return { status: 'FAILED', failedCities: [], offersFound: 0, newOffers: 0, matchesFound: 0, notificationsSent: 0, sourceUnavailable: false, durationMs: 0 };
    }

    if (this.isRunning) {
      console.log('Monitoring cycle already in progress, skipping concurrent run.');
      return { status: 'FAILED', failedCities: [], offersFound: 0, newOffers: 0, matchesFound: 0, notificationsSent: 0, sourceUnavailable: false, durationMs: 0 };
    }

    this.isRunning = true;
    const startTime = Date.now();
    this.lastRun = {
      startedAt: new Date(startTime).toISOString(),
      status: 'RUNNING',
      offersFound: 0,
      newOffers: 0,
      matchesFound: 0,
      notificationsSent: 0,
      failedCities: [],
      sourceUnavailable: false,
      error: null,
    };
    console.log(`Monitoring cycle started${targetCity ? ` for ${targetCity}` : ''}`);
    let totalOffersFound = 0;
    let totalNewOffers = 0;
    let totalMatchesFound = 0;
    let totalNotificationsSent = 0;
    let executionError: string | null = null;
    let sourceUnavailable = false;
    const failedCities: string[] = [];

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
        let offers;
        try {
          offers = await provider.search({ city, reason: targetCity ? 'manual_monitoring' : 'monitoring' });
        } catch (err: any) {
          sourceUnavailable = true;
          const message = err?.message || 'Source CROUS indisponible';
          console.error(`CROUS source unavailable while monitoring ${city}; stopping this cycle.`, err);
          executionError = executionError
            ? `${executionError}; ${city}: ${message}`
            : `${city}: ${message}`;
          failedCities.push(city);
          break;
        }

        try {
          totalOffersFound += offers.length;

          for (const offer of offers) {
            // Check if offer exists in DB
            const existing = await db
              .select()
              .from(housingOffers)
              .where(eq(housingOffers.externalId, offer.externalId));

            let offerId: number;
            const detectedEvents: DetectedOfferEvent[] = [];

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
              detectedEvents.push({
                eventType: 'NEW_OFFER',
                eventKey: `new:${offer.externalId}`,
                details: `Nouveau logement CROUS détecté à ${offer.city} : ${offer.residenceName} (${offer.surface} m², ${offer.price} €/mois)`,
              });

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

              const priceChanged = Number(current.price) !== Number(offer.price);
              const surfaceChanged = Number(current.surface) !== Number(offer.surface);
              const availabilityChanged = current.available !== offer.available;
              const detailsChanged =
                current.residenceName !== offer.residenceName ||
                current.address !== offer.address ||
                current.accommodationType !== offer.accommodationType ||
                current.cohabitationType !== offer.cohabitationType ||
                current.officialUrl !== offer.officialUrl ||
                current.accessibility !== offer.accessibility;

              if (!current.available && offer.available) {
                detectedEvents.push({
                  eventType: 'BECAME_AVAILABLE',
                  eventKey: 'availability:false->true',
                  details: `Logement de nouveau disponible (${offer.price} €/mois)`,
                });
              }
              if (current.available && !offer.available) {
                detectedEvents.push({
                  eventType: 'NO_LONGER_AVAILABLE',
                  eventKey: 'availability:true->false',
                  details: 'Logement désormais indisponible ou attribué',
                });
              }
              if (priceChanged) {
                detectedEvents.push({
                  eventType: 'PRICE_CHANGED',
                  eventKey: `price:${MonitoringWorker.decimalKey(current.price)}->${MonitoringWorker.decimalKey(offer.price)}`,
                  details: `Prix modifié : de ${current.price} € à ${offer.price} €`,
                });
              }
              if (surfaceChanged) {
                detectedEvents.push({
                  eventType: 'SURFACE_CHANGED',
                  eventKey: `surface:${MonitoringWorker.decimalKey(current.surface)}->${MonitoringWorker.decimalKey(offer.surface)}`,
                  details: `Surface modifiée : de ${current.surface} m² à ${offer.surface} m²`,
                });
              }
              if (detailsChanged && !priceChanged && !surfaceChanged && !availabilityChanged) {
                detectedEvents.push({
                  eventType: 'UPDATED',
                  eventKey: `updated:${offer.externalId}:${[
                    offer.residenceName,
                    offer.address,
                    offer.accommodationType,
                    offer.cohabitationType,
                    offer.officialUrl,
                    String(offer.accessibility),
                  ].join('|')}`,
                  details: 'Informations du logement modifiées',
                });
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

            const recordedEvents: DetectedOfferEvent[] = [];
            for (const event of detectedEvents) {
              const insertedEvent = await db
                .insert(offerEvents)
                .values({
                  offerId,
                  eventType: event.eventType,
                  eventKey: event.eventKey,
                  details: event.details,
                })
                .onConflictDoNothing()
                .returning({ id: offerEvents.id });
              if (insertedEvent.length > 0) {
                recordedEvents.push(event);
              }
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

                const notifiableEvents = recordedEvents.filter((event) =>
                  event.eventType === 'NEW_OFFER' ||
                  event.eventType === 'BECAME_AVAILABLE' ||
                  event.eventType === 'PRICE_CHANGED'
                );

                for (const event of notifiableEvents) {
                  const registered = await db
                    .insert(notificationEvents)
                    .values({
                      userId: alert.userId,
                      alertId: alert.id,
                      offerId,
                      eventType: event.eventType,
                      eventKey: event.eventKey,
                      channel: 'in_app',
                      status: 'SENT',
                    })
                    .onConflictDoNothing()
                    .returning({ id: notificationEvents.id });

                  if (registered.length === 0) {
                    continue;
                  }

                  // Create user notification
                  const title =
                    event.eventType === 'PRICE_CHANGED'
                      ? `Prix modifié : ${offer.residenceName}`
                      : event.eventType === 'BECAME_AVAILABLE'
                        ? `Logement de nouveau disponible à ${offer.city}`
                        : `Nouveau logement CROUS disponible à ${offer.city}`;

                  const message = `${offer.residenceName} (${offer.surface} m², ${offer.price} €/mois). Correspond à votre alerte "${alert.name}".`;

                  await db.insert(notifications).values({
                    userId: alert.userId,
                    alertId: alert.id,
                    offerId,
                    title,
                    message,
                    eventType: event.eventType,
                    isRead: false,
                  });

                  if (alert.notificationEmail) {
                    const [user] = await db
                      .select({ email: users.email })
                      .from(users)
                      .where(eq(users.uid, alert.userId));

                    if (user?.email) {
                      const [emailEvent] = await db
                        .insert(notificationEvents)
                        .values({
                          userId: alert.userId,
                          alertId: alert.id,
                          offerId,
                          eventType: event.eventType,
                          eventKey: event.eventKey,
                          channel: 'email',
                          status: 'PENDING',
                        })
                        .onConflictDoNothing()
                        .returning({ id: notificationEvents.id });

                      try {
                        const sent = await sendResendEmail({
                            to: user.email,
                            subject: title,
                            html: `<h2>${title}</h2><p>${message}</p><p><a href="${offer.officialUrl}">Voir le logement sur le site officiel CROUS</a></p>`,
                          });
                        if (emailEvent) {
                          await db
                            .update(notificationEvents)
                            .set({
                              status: sent ? 'SENT' : 'FAILED',
                              error: sent ? null : 'RESEND_API_KEY is not configured',
                            })
                            .where(eq(notificationEvents.id, emailEvent.id));
                        }
                      } catch (emailError) {
                        console.error('Email notification failed:', emailError);
                        if (emailEvent) {
                          await db
                            .update(notificationEvents)
                            .set({
                              status: 'FAILED',
                              error: emailError instanceof Error ? emailError.message : 'Unknown email error',
                            })
                            .where(eq(notificationEvents.id, emailEvent.id));
                        }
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
          failedCities.push(city);
        }
      }
    } catch (err: any) {
      console.error('Fatal monitoring cycle error:', err);
      executionError = err?.message || 'Erreur inconnue';
    } finally {
      this.isRunning = false;
      const durationMs = Date.now() - startTime;
      const finalStatus = executionError && failedCities.length === 0
        ? 'FAILED'
        : (failedCities.length === 0 ? 'SUCCESS' : (totalOffersFound > 0 ? 'PARTIAL' : 'FAILED'));

      // Log the execution
      try {
        await db.insert(monitoringLogs).values({
          city: targetCity || 'Toutes (surveillance groupée)',
          status: finalStatus,
          offersFound: totalOffersFound,
          newOffers: totalNewOffers,
          matchesFound: totalMatchesFound,
        notificationsSent: totalNotificationsSent,
        durationMs,
        error: sourceUnavailable
          ? `sourceUnavailable=true; ${executionError || 'Source CROUS indisponible'}`
          : executionError,
      });
      } catch (logErr) {
        console.error('Failed to write monitoring log:', logErr);
      }

      this.lastRun = {
        startedAt: new Date(startTime).toISOString(),
        completedAt: new Date().toISOString(),
        status: finalStatus,
        durationMs,
        offersFound: totalOffersFound,
        newOffers: totalNewOffers,
        matchesFound: totalMatchesFound,
        notificationsSent: totalNotificationsSent,
        failedCities,
        sourceUnavailable,
        error: sourceUnavailable
          ? `sourceUnavailable=true; ${executionError || 'Source CROUS indisponible'}`
          : executionError,
      };
      console.log(`Monitoring cycle finished with ${finalStatus} in ${durationMs}ms`, {
        offersFound: totalOffersFound,
        newOffers: totalNewOffers,
        matchesFound: totalMatchesFound,
        notificationsSent: totalNotificationsSent,
        failedCities,
        sourceUnavailable,
      });

      return {
        status: finalStatus,
        failedCities,
        offersFound: totalOffersFound,
        newOffers: totalNewOffers,
        matchesFound: totalMatchesFound,
        notificationsSent: totalNotificationsSent,
        sourceUnavailable,
        durationMs,
      };
    }
  }

  private static monitoringEnabledByEnv() {
    return process.env.MONITORING_ENABLED === 'true';
  }

  public static startScheduler(intervalMs = Number(process.env.MONITORING_INTERVAL_MS || 15 * 60 * 1000)) {
    if (!this.monitoringEnabledByEnv()) {
      console.log('Monitoring scheduler disabled. Set MONITORING_ENABLED=true to enable automatic CROUS monitoring.');
      return;
    }
    if (this.schedulerTimer) {
      return;
    }

    // Schedule background interval only when explicitly enabled.
    this.schedulerTimer = setInterval(() => {
      MonitoringWorker.runCycle().catch(console.error);
    }, intervalMs);
  }

  public static stopScheduler() {
    if (this.initialTimer) {
      clearTimeout(this.initialTimer);
      this.initialTimer = null;
    }
    if (this.schedulerTimer) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
  }
}
