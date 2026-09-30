import type { NormalizedHousingOffer } from './types.ts';
import { CrousNormalizer } from './CrousNormalizer.ts';

function buildStableFallbackId(item: any, cityQuery: string): string {
  const identity = [
    item.name,
    item.title,
    item.residenceName,
    item.residence?.label,
    item.address,
    item.residence?.address,
    item.city,
    cityQuery,
    item.price,
    item.surface,
    item.accommodationType,
  ]
    .map((value) => String(value ?? '').trim().toLowerCase())
    .join('|');

  let hash = 0;
  for (const character of identity) {
    hash = ((hash << 5) - hash + character.charCodeAt(0)) | 0;
  }

  return `generated-${Math.abs(hash)}`;
}

export class CrousParser {
  /**
   * Safely parses JSON response from CROUS API or internal SSR state
   */
  public static parseApiResponse(raw: any, cityQuery: string): NormalizedHousingOffer[] {
    const items: NormalizedHousingOffer[] = [];
    if (!raw) return items;

    // trouverunlogement API usually returns { results: { items: [...] } } or array of results
    const list = Array.isArray(raw)
      ? raw
      : raw.results?.items || raw.items || raw.data || raw.residences || [];

    for (const item of list) {
      try {
        const residence = item.residence || {};
        const address = residence.address || item.address || '';
        const cityMatch = address.match(/\b\d{5}\s+(.+?)\s*$/);
        const city = (cityMatch?.[1]?.trim() || residence.entity?.name || item.city || cityQuery)
          .replace(/\s+cedex.*$/i, '')
          .trim();
        const postalCodeFromAddress = address.match(/\b(\d{5})\b/)?.[1];
        const rent = item.occupationModes?.[0]?.rent;
        const minPrice = rent?.min ? rent.min / 100 : item.price || item.minPrice || item.loyer || 350;
        const maxPrice = rent?.max ? rent.max / 100 : minPrice;
        const areaMin = item.area?.min || item.surface || item.minSurface || 18;
        const areaMax = item.area?.max || item.surface || item.maxSurface || areaMin;
        const accommodationLabel = item.label || item.accommodationType || item.type || 'studio';
        const occupationType = item.occupationModes?.[0]?.type || item.cohabitationType || 'alone';
        const images = [...(residence.medias || []), ...(item.medias || [])]
          .map((media: any) => media.src)
          .filter(Boolean)
          .map((src: string) => src.startsWith('http') ? src : `https://trouverunlogement.lescrous.fr/media/cache/resolve/preview/${src}`);
        const id = String(item.id || item.externalId || item.code || buildStableFallbackId(item, cityQuery));
        const residenceName = CrousNormalizer.cleanResidenceName(
          residence.label || item.residenceName || item.title || item.name || 'Résidence Crous'
        );
        const postalCode = CrousNormalizer.normalizePostalCode(city, item.postalCode || item.zipCode || postalCodeFromAddress);
        const accommodationType = accommodationLabel.toLowerCase().includes('chambre') ? 'chambre' :
          accommodationLabel.toLowerCase().includes('coloc') ? 'colocation' :
            accommodationLabel.toLowerCase().includes('t2') ? 't2' :
              accommodationLabel.toLowerCase().includes('t1') ? 't1' : 'studio';
        const cohabitationType = occupationType === 'alone' ? 'individuel' :
          occupationType === 'house_sharing' ? 'colocation' : occupationType;
        const accessibility = Boolean(item.adaptedPmr || item.accessibility || item.pmr || false);
        const amenities = Array.isArray(item.amenities)
          ? item.amenities
          : item.equipments?.map((equipment: any) => equipment.label || equipment) || [];

        const officialUrl = item.url || item.link || item.href || `https://trouverunlogement.lescrous.fr/tools/47/accommodations/${id}`;

        items.push({
          source: 'crous_trouverunlogement',
          sourceId: String(id),
          sourceListingId: String(id),
          sourceUrl: officialUrl,
          originalUrl: officialUrl,
          externalId: `crous-${id}`,
          name: item.name || `${residenceName} - ${areaMin} m²`,
          residenceName,
          address: address || `${postalCode} ${city}`,
          city,
          postalCode,
          latitude: residence.location?.lat ? String(residence.location.lat) : undefined,
          longitude: residence.location?.lon ? String(residence.location.lon) : undefined,
          price: minPrice,
          minPrice,
          maxPrice,
          surface: areaMin,
          minSurface: areaMin,
          maxSurface: areaMax,
          accommodationType,
          cohabitationType,
          accessibility,
          amenities,
          images,
          officialUrl,
          available: item.available !== false,
          fetchedAt: new Date().toISOString(),
          firstSeenAt: new Date().toISOString(),
          lastSeenAt: new Date().toISOString(),
        });
      } catch (err) {
        console.error('Error parsing CROUS item:', err);
      }
    }

    return items;
  }
}
