import { CITIES_TAXONOMY, HOUSING_TYPES, PRICE_INTENTS, INTENT_MODIFIERS } from './data/taxonomy.ts';
import { QualityGate } from './qualityGate.ts';

export interface SitemapUrlEntry {
  loc: string;
  lastmod: string;
  changefreq: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly';
  priority: number;
}

export class SitemapGenerator {
  public static getLastModDate(): string {
    return '2026-09-25';
  }

  /**
   * Generates URLs for top-level cities (Tier 1)
   */
  public static getCitiesUrls(baseUrl: string): SitemapUrlEntry[] {
    const lastmod = this.getLastModDate();
    const cleanBase = baseUrl.replace(/\/$/, '');

    return CITIES_TAXONOMY.map((city) => ({
      loc: `${cleanBase}/logement-crous/${city.slug}`,
      lastmod,
      changefreq: 'daily',
      priority: 0.9,
    }));
  }

  /**
   * Generates URLs for City + Housing Types (Tier 2)
   */
  public static getHousingTypesUrls(baseUrl: string): SitemapUrlEntry[] {
    const lastmod = this.getLastModDate();
    const cleanBase = baseUrl.replace(/\/$/, '');
    const entries: SitemapUrlEntry[] = [];

    for (const city of CITIES_TAXONOMY) {
      for (const type of HOUSING_TYPES) {
        const evalResult = QualityGate.evaluate({ citySlug: city.slug, typeSlug: type.slug });
        if (evalResult.shouldIndex) {
          entries.push({
            loc: `${cleanBase}/logement-crous/${city.slug}/${type.slug}`,
            lastmod,
            changefreq: 'daily',
            priority: 0.8,
          });
        }
      }
    }
    return entries;
  }

  /**
   * Generates high-intent long-tail URLs (Tier 3)
   */
  public static getLongTailUrls(baseUrl: string): SitemapUrlEntry[] {
    const lastmod = this.getLastModDate();
    const cleanBase = baseUrl.replace(/\/$/, '');
    const entries: SitemapUrlEntry[] = [];

    for (const city of CITIES_TAXONOMY) {
      // Direct price intents (e.g. /logement-crous/amiens/moins-de-450-euros)
      for (const price of PRICE_INTENTS) {
        const evalResult = QualityGate.evaluate({ citySlug: city.slug, typeSlug: price.slug });
        if (evalResult.shouldIndex) {
          entries.push({
            loc: `${cleanBase}/logement-crous/${city.slug}/${price.slug}`,
            lastmod,
            changefreq: 'daily',
            priority: 0.7,
          });
        }
      }

      // Studio/Chambre + modifier (e.g. /logement-crous/lille/studio/pas-cher)
      for (const type of HOUSING_TYPES.slice(0, 2)) {
        for (const mod of INTENT_MODIFIERS.slice(0, 2)) {
          const evalResult = QualityGate.evaluate({
            citySlug: city.slug,
            typeSlug: type.slug,
            priceOrModifierSlug: mod.slug,
          });
          if (evalResult.shouldIndex) {
            entries.push({
              loc: `${cleanBase}/logement-crous/${city.slug}/${type.slug}/${mod.slug}`,
              lastmod,
              changefreq: 'weekly',
              priority: 0.6,
            });
          }
        }
      }
    }
    return entries;
  }

  /**
   * Generates URLs for Residences (Tier 4)
   */
  public static getResidencesUrls(baseUrl: string): SitemapUrlEntry[] {
    const lastmod = this.getLastModDate();
    const cleanBase = baseUrl.replace(/\/$/, '');
    const entries: SitemapUrlEntry[] = [];

    for (const city of CITIES_TAXONOMY) {
      for (const residence of city.topResidences) {
        entries.push({
          loc: `${cleanBase}/residences/${city.slug}/${residence.slug}`,
          lastmod,
          changefreq: 'weekly',
          priority: 0.7,
        });
      }
    }
    return entries;
  }

  /**
   * Generates URLs for informational Guides
   */
  public static getGuidesUrls(baseUrl: string): SitemapUrlEntry[] {
    const lastmod = this.getLastModDate();
    const cleanBase = baseUrl.replace(/\/$/, '');
    return [
      {
        loc: `${cleanBase}/guides`,
        lastmod,
        changefreq: 'weekly',
        priority: 0.8,
      },
      {
        loc: `${cleanBase}/guides/google-search-console`,
        lastmod,
        changefreq: 'monthly',
        priority: 0.5,
      },
    ];
  }

  /**
   * Generates XML string for a urlset
   */
  public static toUrlsetXml(entries: SitemapUrlEntry[]): string {
    const urls = entries
      .map(
        (e) => `  <url>
    <loc>${e.loc}</loc>
    <lastmod>${e.lastmod}</lastmod>
    <changefreq>${e.changefreq}</changefreq>
    <priority>${e.priority.toFixed(1)}</priority>
  </url>`
      )
      .join('\n');

    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;
  }

  /**
   * Generates Sitemap Index XML pointing to sub-sitemaps
   */
  public static toIndexXml(baseUrl: string): string {
    const cleanBase = baseUrl.replace(/\/$/, '');
    const lastmod = this.getLastModDate();
    const subSitemaps = [
      'cities.xml',
      'housing-types.xml',
      'long-tail.xml',
      'residences.xml',
      'guides.xml',
    ];

    const sitemaps = subSitemaps
      .map(
        (name) => `  <sitemap>
    <loc>${cleanBase}/sitemaps/${name}</loc>
    <lastmod>${lastmod}</lastmod>
  </sitemap>`
      )
      .join('\n');

    return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemaps}
</sitemapindex>`;
  }

  /**
   * Generates dynamic robots.txt
   */
  public static generateRobotsTxt(baseUrl: string): string {
    const cleanBase = baseUrl.replace(/\/$/, '');
    return `# CROUS Watch Robots.txt
User-agent: *
Allow: /
Disallow: /dashboard
Disallow: /settings
Disallow: /notifications
Disallow: /admin
Disallow: /api/

# Sitemap index
Sitemap: ${cleanBase}/sitemap.xml
`;
  }
}
