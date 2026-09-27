import { CITIES_TAXONOMY, HOUSING_TYPES, PRICE_INTENTS, INTENT_MODIFIERS } from './data/taxonomy.ts';

export interface SeoPageParams {
  citySlug: string;
  typeSlug?: string;
  priceOrModifierSlug?: string;
  residenceSlug?: string;
}

export interface QualityGateEvaluation {
  shouldGenerate: boolean;
  shouldIndex: boolean;
  tier: 1 | 2 | 3 | 4; // 1: City top level, 2: City + Type, 3: Long-tail intent, 4: Residence
  searchIntent: 'INFORMATIONAL' | 'COMMERCIAL_DISCOVERY' | 'TRANSACTIONAL' | 'NAVIGATIONAL';
  canonicalPath: string;
  reasons: string[];
}

export class QualityGate {
  /**
   * Evaluates if a given programmatic combination is high-value and indexable
   */
  public static evaluate(params: SeoPageParams): QualityGateEvaluation {
    const reasons: string[] = [];

    // 1. Verify City validity
    const city = CITIES_TAXONOMY.find((c) => c.slug === params.citySlug.toLowerCase());
    if (!city) {
      return {
        shouldGenerate: false,
        shouldIndex: false,
        tier: 4,
        searchIntent: 'COMMERCIAL_DISCOVERY',
        canonicalPath: `/logement-crous`,
        reasons: [`Ville inconnue ou non couverte : "${params.citySlug}"`],
      };
    }

    // 2. Residence detail page (Tier 4 / Navigational)
    if (params.residenceSlug) {
      const residence = city.topResidences.find((r) => r.slug === params.residenceSlug);
      if (residence) {
        return {
          shouldGenerate: true,
          shouldIndex: true,
          tier: 4,
          searchIntent: 'NAVIGATIONAL',
          canonicalPath: `/residences/${city.slug}/${residence.slug}`,
          reasons: [
            `Résidence universitaire officielle recensée : "${residence.name}" à ${city.name}`,
            'Informations vérifiées : adresse, équipements et loyer indicatif',
          ],
        };
      } else {
        return {
          shouldGenerate: false,
          shouldIndex: false,
          tier: 4,
          searchIntent: 'NAVIGATIONAL',
          canonicalPath: `/logement-crous/${city.slug}`,
          reasons: [`Résidence non identifiée dans la base de ${city.name}`],
        };
      }
    }

    // 3. City main landing (Tier 1 / Discovery)
    if (!params.typeSlug && !params.priceOrModifierSlug) {
      return {
        shouldGenerate: true,
        shouldIndex: true,
        tier: 1,
        searchIntent: 'COMMERCIAL_DISCOVERY',
        canonicalPath: `/logement-crous/${city.slug}`,
        reasons: [
          `Intention majeure de recherche : "logement CROUS ${city.name}"`,
          `Pôle universitaire majeur avec ${city.studentPopulation.toLocaleString('fr-FR')} étudiants`,
          'Contenu enrichi et contextualisé par académie',
        ],
      };
    }

    // 4. City + Housing Type (Tier 2 / Discovery & Transactional)
    const validHousingType = HOUSING_TYPES.find((t) => t.slug === params.typeSlug?.toLowerCase());

    if (validHousingType && !params.priceOrModifierSlug) {
      return {
        shouldGenerate: true,
        shouldIndex: true,
        tier: 2,
        searchIntent: 'TRANSACTIONAL',
        canonicalPath: `/logement-crous/${city.slug}/${validHousingType.slug}`,
        reasons: [
          `Intention précise de type : "${validHousingType.name} CROUS à ${city.name}"`,
          `Typologie concrète présente dans les résidences de ${city.name}`,
        ],
      };
    }

    // Check if the 2nd segment is actually a price intent directly: e.g. /logement-crous/lille/moins-de-500-euros
    const directPriceIntent = PRICE_INTENTS.find((p) => p.slug === params.typeSlug?.toLowerCase());
    if (directPriceIntent && !params.priceOrModifierSlug) {
      return {
        shouldGenerate: true,
        shouldIndex: true,
        tier: 3,
        searchIntent: 'TRANSACTIONAL',
        canonicalPath: `/logement-crous/${city.slug}/${directPriceIntent.slug}`,
        reasons: [
          `Intention de budget étudiant directe : "logement CROUS ${city.name} ${directPriceIntent.label}"`,
          'Répond au besoin critique d’étudiants sous plafond de bourse',
        ],
      };
    }

    // 5. Long-tail combinations: City + Type + (Price OR Modifier)
    if (validHousingType && params.priceOrModifierSlug) {
      const priceIntent = PRICE_INTENTS.find((p) => p.slug === params.priceOrModifierSlug?.toLowerCase());
      const modifier = INTENT_MODIFIERS.find((m) => m.slug === params.priceOrModifierSlug?.toLowerCase());

      if (priceIntent) {
        // Enforce realism: e.g. Paris studio at 300€ does not exist in real CROUS rents, don't generate unrealistic thin-content pages
        if (city.slug === 'paris' && priceIntent.maxPrice < 450 && validHousingType.slug === 'studio') {
          return {
            shouldGenerate: false,
            shouldIndex: false,
            tier: 3,
            searchIntent: 'TRANSACTIONAL',
            canonicalPath: `/logement-crous/${city.slug}/${validHousingType.slug}`,
            reasons: ['Prix inférieur au plancher locatif réel des studios parisiens (anti-slop rule)'],
          };
        }

        return {
          shouldGenerate: true,
          shouldIndex: true,
          tier: 3,
          searchIntent: 'TRANSACTIONAL',
          canonicalPath: `/logement-crous/${city.slug}/${validHousingType.slug}-${priceIntent.slug}`,
          reasons: [
            `Requête longue traîne à forte intention : "${validHousingType.name} CROUS ${city.name} ${priceIntent.label}"`,
            'Valeur utilisateur élevée pour le filtrage par seuil budgétaire',
          ],
        };
      }

      if (modifier) {
        return {
          shouldGenerate: true,
          shouldIndex: true,
          tier: 3,
          searchIntent: 'TRANSACTIONAL',
          canonicalPath: `/logement-crous/${city.slug}/${validHousingType.slug}-${modifier.slug}`,
          reasons: [
            `Requête longue traîne : "${validHousingType.name} CROUS ${city.name} ${modifier.label}"`,
          ],
        };
      }
    }

    // Default fallback: do not index artificial permutations
    return {
      shouldGenerate: false,
      shouldIndex: false,
      tier: 3,
      searchIntent: 'COMMERCIAL_DISCOVERY',
      canonicalPath: `/logement-crous/${city.slug}`,
      reasons: ['Combinaison sans volume ni pertinence éditoriale vérifiée'],
    };
  }
}
