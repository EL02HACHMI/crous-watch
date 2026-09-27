import { db } from './index.ts';
import { housingOffers, offerHistory, alerts, users, monitoringLogs } from './schema.ts';
import { MockCrousProvider } from '../services/crous/MockCrousProvider.ts';
import { eq } from 'drizzle-orm';

async function seed() {
  console.log('Seeding development mock CROUS-like housing offers...');
  const provider = new MockCrousProvider();
  const amiensOffers = await provider.search({ city: 'Amiens' });
  const lilleOffers = await provider.search({ city: 'Lille' });
  const parisOffers = await provider.search({ city: 'Paris' });

  const allOffers = [...amiensOffers, ...lilleOffers, ...parisOffers];

  for (const offer of allOffers) {
    const existing = await db
      .select()
      .from(housingOffers)
      .where(eq(housingOffers.externalId, offer.externalId));

    if (existing.length === 0) {
      const [inserted] = await db
        .insert(housingOffers)
        .values({
          source: 'development_mock',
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

      await db.insert(offerHistory).values({
        offerId: inserted.id,
        price: offer.price,
        surface: offer.surface,
        available: offer.available,
      });
    }
  }

  // Add initial monitoring log
  await db.insert(monitoringLogs).values({
    city: 'Amiens, Lille, Paris (Initialisation)',
    status: 'SUCCESS',
    offersFound: allOffers.length,
    newOffers: allOffers.length,
    matchesFound: 3,
    notificationsSent: 0,
    durationMs: 420,
  });

  console.log(`Successfully seeded ${allOffers.length} development mock offers.`);
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
