import {
  CITIES_TAXONOMY,
  HOUSING_TYPES,
  PRICE_INTENTS,
  INTENT_MODIFIERS,
} from './data/taxonomy.ts';
import type {
  CityTaxonomy,
  HousingTypeTaxonomy,
  PriceIntentTaxonomy,
  ModifierTaxonomy,
} from './data/taxonomy.ts';
import { QualityGate } from './qualityGate.ts';
import type { QualityGateEvaluation } from './qualityGate.ts';

export interface SeoPageContent {
  h1: string;
  pageTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  breadcrumbs: { name: string; path: string }[];
  introParagraph: string;
  city: CityTaxonomy;
  housingType?: HousingTypeTaxonomy;
  priceIntent?: PriceIntentTaxonomy;
  modifier?: ModifierTaxonomy;
  evaluation: QualityGateEvaluation;
  faqs: { question: string; answer: string }[];
  internalLinks: {
    title: string;
    description: string;
    path: string;
    tag: string;
  }[];
  structuredDataJsonLd: any[];
}

export class ContentEngine {
  /**
   * Generates natural prose dynamically based on search intent and keywords
   */
  public static generateNaturalIntro(
    city: CityTaxonomy,
    housingType?: HousingTypeTaxonomy,
    priceIntent?: PriceIntentTaxonomy,
    modifier?: ModifierTaxonomy
  ): string {
    const cityName = city.name;
    const typeLabel = housingType ? housingType.name.toLowerCase() : 'logement';
    const priceText = priceIntent ? ` à ${priceIntent.label}` : '';
    const modifierText = modifier && modifier.slug === 'pas-cher' ? ' pas cher' : '';

    const templates = [
      `Vous recherchez un ${typeLabel} CROUS à ${cityName}${priceText}${modifierText} pour votre prochaine rentrée universitaire ? Grâce au système de surveillance en continu Veilleo, recevez une alerte dès qu’une chambre ou un studio se libère dans les résidences universitaires du secteur.`,
      `Trouver un ${typeLabel} en résidence CROUS à ${cityName}${priceText} est souvent un défi en raison de la forte demande étudiante. Notre service indépendant analyse en temps réel les disponibilités du portail officiel TrouverUnLogement et vous prévient instantanément pour vous permettre de postuler en priorité.`,
      `Les étudiants inscrits à ${cityName} (${city.universities[0] || 'dans l’enseignement supérieur'}) bénéficient d'un parc de résidences universitaires géré par le ${city.crousCenter}. Configurez votre veille automatique pour ne manquer aucun désistement ou remise en ligne de ${typeLabel}.`,
    ];

    // Pick a deterministic yet varied template based on city and type characters
    const hash = (cityName.length + (housingType?.slug.length || 0) + (priceIntent?.maxPrice || 0)) % templates.length;
    return templates[hash];
  }

  /**
   * Builds the complete SEO page model with metadata, structured data and internal linking
   */
  public static buildPageContent(
    baseUrl: string,
    citySlug: string,
    typeOrPriceSlug?: string,
    modifierSlug?: string
  ): SeoPageContent | null {
    const city = CITIES_TAXONOMY.find((c) => c.slug === citySlug.toLowerCase());
    if (!city) return null;

    let housingType: HousingTypeTaxonomy | undefined;
    let priceIntent: PriceIntentTaxonomy | undefined;
    let modifier: ModifierTaxonomy | undefined;

    // Parse sub-segments
    if (typeOrPriceSlug) {
      housingType = HOUSING_TYPES.find((t) => t.slug === typeOrPriceSlug.toLowerCase());
      if (!housingType) {
        priceIntent = PRICE_INTENTS.find((p) => p.slug === typeOrPriceSlug.toLowerCase());
      }
    }

    if (modifierSlug) {
      priceIntent = PRICE_INTENTS.find((p) => p.slug === modifierSlug.toLowerCase()) || priceIntent;
      modifier = INTENT_MODIFIERS.find((m) => m.slug === modifierSlug.toLowerCase());
    }

    // Quality gate evaluation
    const evaluation = QualityGate.evaluate({
      citySlug,
      typeSlug: housingType?.slug || typeOrPriceSlug,
      priceOrModifierSlug: modifierSlug,
    });

    // Generate Single H1
    let h1 = `Logement CROUS à ${city.name}`;
    if (housingType && priceIntent) {
      h1 = `${housingType.name} CROUS à ${city.name} (${priceIntent.label})`;
    } else if (housingType && modifier) {
      h1 = `${housingType.name} CROUS ${modifier.label} à ${city.name}`;
    } else if (housingType) {
      h1 = `${housingType.name} CROUS à ${city.name}`;
    } else if (priceIntent) {
      h1 = `Logement CROUS à ${city.name} à ${priceIntent.label}`;
    }

    // Generate Page Title (30 to 60 chars)
    let pageTitle = `${h1} | Veilleo`;
    if (pageTitle.length > 60) {
      pageTitle = `${h1} | Alertes`;
    }

    // Generate Meta Description (120 to 160 chars)
    let metaDescription = `Découvrez les logements CROUS disponibles à ${city.name} et recevez une alerte dès qu'une chambre ou un studio se libère sur TrouverUnLogement.`;
    if (housingType && priceIntent) {
      metaDescription = `Surveillez les ${housingType.labelPlural.toLowerCase()} CROUS à ${city.name} à ${priceIntent.label}. Alerte instantanée dès parution sur le portail officiel.`;
    } else if (housingType) {
      metaDescription = `Trouvez un ${housingType.name.toLowerCase()} en résidence CROUS à ${city.name} (${city.averagePriceRange}). Alerte immédiate dès qu'une offre apparaît.`;
    }
    if (metaDescription.length > 160) {
      metaDescription = metaDescription.substring(0, 157) + '...';
    }

    // Breadcrumbs
    const breadcrumbs = [
      { name: 'Accueil', path: '/' },
      { name: 'Logements CROUS', path: '/crous' },
      { name: city.name, path: `/crous/${city.slug}` },
    ];
    if (housingType) {
      breadcrumbs.push({
        name: housingType.name,
        path: `/crous/${city.slug}/${housingType.slug}`,
      });
    }
    if (priceIntent) {
      breadcrumbs.push({
        name: priceIntent.label,
        path: `/crous/${city.slug}/${housingType ? housingType.slug : 'logement'}/${priceIntent.slug}`,
      });
    }

    const canonicalUrl = `${baseUrl.replace(/\/$/, '')}${evaluation.canonicalPath}`;
    const introParagraph = this.generateNaturalIntro(city, housingType, priceIntent, modifier);

    // FAQs generator
    const faqs = [
      {
        question: `Comment obtenir un logement CROUS à ${city.name} ?`,
        answer: `Pour obtenir un logement universitaire à ${city.name}, formulez vos vœux lors du Dossier Social Étudiant (DSE) entre mars et mai, ou candidatez lors de la phase complémentaire sur TrouverUnLogement dès début juillet. En cas de forte tension locative, activez une alerte sur Veilleo pour être prévenu des désistements.`,
      },
      {
        question: `Quel est le loyer moyen d'une résidence CROUS à ${city.name} ?`,
        answer: `À ${city.name}, les loyers en résidence universitaire conventionnée se situent généralement entre ${city.averagePriceRange} par mois, toutes charges comprises (eau, chauffage, électricité et wifi étudiant).`,
      },
      {
        question: `Comment être averti en premier lorsqu'une place se libère à ${city.name} ?`,
        answer: `Les logements libérés par désistement partent souvent en moins de 15 minutes. Veilleo scrute la plateforme officielle du CROUS en continu et vous envoie une notification avec le lien direct pour réserver.`,
      },
      {
        question: `Les logements universitaires de ${city.name} ouvrent-ils droit aux APL ?`,
        answer: `Oui, toutes les résidences du ${city.crousCenter} sont conventionnées et ouvrent droit aux Aides Personnalisées au Logement (APL) versées par la Caisse d'Allocations Familiales (CAF).`,
      },
    ];

    // Contextual Internal Linking Matrix
    const internalLinks: SeoPageContent['internalLinks'] = [];

    // 1. Same city, other housing types
    HOUSING_TYPES.filter((t) => t.slug !== housingType?.slug).forEach((t) => {
      internalLinks.push({
        title: `${t.name} CROUS à ${city.name}`,
        description: `Voir les ${t.labelPlural.toLowerCase()} disponibles dans les résidences universitaires amiénoises et lilloises.`,
        path: `/crous/${city.slug}/${t.slug}`,
        tag: t.name,
      });
    });

    // 2. Same city, price variations
    PRICE_INTENTS.slice(1, 4).forEach((p) => {
      if (p.slug !== priceIntent?.slug) {
        internalLinks.push({
          title: `Logement CROUS ${city.name} ${p.label}`,
          description: `Surveiller les offres à loyer modéré sous le seuil de ${p.maxPrice} €/mois.`,
          path: `/crous/${city.slug}/${p.slug}`,
          tag: `${p.maxPrice} € max`,
        });
      }
    });

    // 3. Neighboring academic cities
    CITIES_TAXONOMY.filter((c) => c.slug !== city.slug)
      .slice(0, 3)
      .forEach((otherCity) => {
        internalLinks.push({
          title: `Logement CROUS ${otherCity.name}`,
          description: `Consulter les résidences et alertes pour les étudiants à ${otherCity.name}.`,
          path: `/crous/${otherCity.slug}`,
          tag: otherCity.region,
        });
      });

    // Structured Data JSON-LD
    const breadcrumbJsonLd = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbs.map((b, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: b.name,
        item: `${baseUrl.replace(/\/$/, '')}${b.path}`,
      })),
    };

    const faqJsonLd = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.answer,
        },
      })),
    };

    const placeJsonLd = {
      '@context': 'https://schema.org',
      '@type': 'Place',
      name: `${city.name} Résidences CROUS`,
      address: {
        '@type': 'PostalAddress',
        addressLocality: city.name,
        postalCode: city.postalCode,
        addressCountry: 'FR',
      },
      geo: {
        '@type': 'GeoCoordinates',
        latitude: city.latitude,
        longitude: city.longitude,
      },
    };

    return {
      h1,
      pageTitle,
      metaDescription,
      canonicalUrl,
      breadcrumbs,
      introParagraph,
      city,
      housingType,
      priceIntent,
      modifier,
      evaluation,
      faqs,
      internalLinks,
      structuredDataJsonLd: [breadcrumbJsonLd, faqJsonLd, placeJsonLd],
    };
  }
}
