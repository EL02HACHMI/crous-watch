import type { NormalizedHousingOffer } from './types.ts';

export class CrousNormalizer {
  public static normalizeCity(city: string): string {
    return city
      .trim()
      .replace(/\s*\(\d+\)/, '') // Remove "(80000)" if present
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  }

  public static normalizePostalCode(city: string, postalCode?: string): string {
    if (postalCode && postalCode.trim().length === 5) {
      return postalCode.trim();
    }
    const match = city.match(/\((\d{5})\)/);
    if (match) return match[1];

    const cityLower = city.toLowerCase();
    if (cityLower.includes('amiens')) return '80000';
    if (cityLower.includes('beauvais')) return '60000';
    if (cityLower.includes('lille')) return '59000';
    if (cityLower.includes('paris')) return '75000';
    if (cityLower.includes('lyon')) return '69000';
    if (cityLower.includes('marseille')) return '13000';
    if (cityLower.includes('toulouse')) return '31000';
    if (cityLower.includes('bordeaux')) return '33000';
    if (cityLower.includes('strasbourg')) return '67000';
    if (cityLower.includes('rouen')) return '76000';
    if (cityLower.includes('rennes')) return '35000';
    if (cityLower.includes('nantes')) return '44000';
    if (cityLower.includes('montpellier')) return '34000';
    return '80000';
  }

  public static cleanResidenceName(name: string): string {
    return name
      .replace(/^résidence\s*universitaire\s*/i, 'Résidence ')
      .replace(/^residence\s*/i, 'Résidence ')
      .trim();
  }

  public static buildOfficialUrl(residenceIdOrSlug: string, city: string): string {
    if (residenceIdOrSlug.startsWith('http')) return residenceIdOrSlug;
    return `https://trouverunlogement.lescrous.fr/tools/47/search?locationName=${encodeURIComponent(
      city
    )}`;
  }
}
