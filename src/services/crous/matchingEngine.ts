import type { NormalizedHousingOffer, MatchResult } from './types.ts';
import { alerts, housingOffers } from '../../db/schema.ts';
import { CrousNormalizer } from './CrousNormalizer.ts';

type DbAlert = typeof alerts.$inferSelect;
type DbHousingOffer = typeof housingOffers.$inferSelect;

export function matchesAlert(
  offer: NormalizedHousingOffer | DbHousingOffer,
  alert: DbAlert
): MatchResult {
  const reasons: string[] = [];

  if (!offer.available) {
    return { matched: false, reasons: [] };
  }

  // 1. City comparison
  const offerCity = CrousNormalizer.normalizeCity(offer.city);
  const alertCity = CrousNormalizer.normalizeCity(alert.city);

  const cityMatches =
    offerCity.includes(alertCity) ||
    alertCity.includes(offerCity) ||
    (alert.residenceName && offer.residenceName.toLowerCase().includes(alert.residenceName.toLowerCase()));

  if (!cityMatches) {
    return { matched: false, reasons: [] };
  }
  reasons.push(`Ville ou secteur correspondant (${alert.city})`);

  // 2. Specific residence name if provided in alert
  if (alert.residenceName && alert.residenceName.trim()) {
    if (!offer.residenceName.toLowerCase().includes(alert.residenceName.toLowerCase().trim())) {
      return { matched: false, reasons: [] };
    }
    reasons.push(`Résidence ciblée : ${alert.residenceName}`);
  }

  // 3. Price check
  if (offer.price > alert.maxPrice) {
    return { matched: false, reasons: [] };
  }
  reasons.push(`Prix de ${offer.price} €/mois ≤ ${alert.maxPrice} € max`);

  // 4. Surface check
  if (offer.surface < alert.minSurface) {
    return { matched: false, reasons: [] };
  }
  reasons.push(`Surface de ${offer.surface} m² ≥ ${alert.minSurface} m² min`);

  // 5. Accommodation type check
  if (alert.accommodationTypes && alert.accommodationTypes.length > 0) {
    const types = alert.accommodationTypes.map((t) => t.toLowerCase());
    if (!types.includes(offer.accommodationType.toLowerCase())) {
      return { matched: false, reasons: [] };
    }
    reasons.push(`Type de logement : ${offer.accommodationType}`);
  }

  // 6. Cohabitation type check
  if (alert.cohabitationTypes && alert.cohabitationTypes.length > 0) {
    const cohabs = alert.cohabitationTypes.map((c) => c.toLowerCase());
    if (!cohabs.includes(offer.cohabitationType.toLowerCase())) {
      return { matched: false, reasons: [] };
    }
    reasons.push(`Cohabitation : ${offer.cohabitationType}`);
  }

  // 7. PMR accessibility check
  if (alert.accessibility && !offer.accessibility) {
    return { matched: false, reasons: [] };
  }
  if (alert.accessibility) {
    reasons.push(`Logement adapté PMR garanti`);
  }

  if (alert.keywords && alert.keywords.length > 0) {
    const searchableText = [
      offer.name,
      offer.residenceName,
      offer.address,
      ...offer.amenities,
    ].join(' ').toLowerCase();
    const keywordsMatch = alert.keywords.every((keyword) =>
      searchableText.includes(keyword.toLowerCase().trim())
    );
    if (!keywordsMatch) {
      return { matched: false, reasons: [] };
    }
    reasons.push(`Mots-clés correspondants : ${alert.keywords.join(', ')}`);
  }

  return {
    matched: true,
    reasons,
  };
}
