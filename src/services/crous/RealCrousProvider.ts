import { CrousProvider, NormalizedHousingOffer, SearchCriteria } from './types.ts';
import { CrousParser } from './CrousParser.ts';
import { CrousNormalizer } from './CrousNormalizer.ts';

export class RealCrousProvider implements CrousProvider {
  public name = 'RealCrousProvider';
  public sourceAvailable = true;

  private async fetchJsonWithTimeout(url: string, init: RequestInit, timeoutMs = 20000): Promise<any> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        ...init,
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status} ${response.statusText}`);
      }

      const text = await response.text();
      if (!text) {
        throw new Error('CROUS response body is empty');
      }

      try {
        return JSON.parse(text);
      } catch (parseError) {
        throw new Error(`Invalid JSON payload from CROUS: ${(parseError as Error).message}`);
      }
    } catch (error: any) {
      const reason = error?.name === 'AbortError' ? 'timeout' : (error?.message || 'unknown network error');
      throw new Error(`CROUS_FETCH_FAILED: ${reason}`);
    } finally {
      clearTimeout(timeout);
    }
  }

  public async search(criteria: SearchCriteria): Promise<NormalizedHousingOffer[]> {
    const endpoint = 'https://trouverunlogement.lescrous.fr/api/fr/search/47';
    const offers: NormalizedHousingOffer[] = [];

    try {
      const payload = {
        idTool: 47,
        need_aggregation: true,
        page: 1,
        pageSize: 24,
        sector: null,
        occupationModes: [],
        location: [
          { lon: -9.9079, lat: 51.7087 },
          { lon: 14.3224, lat: 40.5721 },
        ],
        residence: null,
        precision: 3,
        equipment: [],
        price: { max: 10000000 },
        area: { min: 0 },
        adaptedPmr: false,
        toolMechanism: 'residual',
      };

      const parsed = await this.fetchJsonWithTimeout(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          'User-Agent': 'CROUS-Watch/1.0',
        },
        body: JSON.stringify(payload),
      });

      const pageItems = CrousParser.parseApiResponse(parsed, criteria.city);
      offers.push(...pageItems);

      const total = Number(parsed?.results?.total?.value || pageItems.length || 0);
      if (pageItems.length > 0 && total > pageItems.length) {
        for (let page = 2; page <= Math.min(10, Math.ceil(total / 24)); page++) {
          const nextPayload = { ...payload, page, need_aggregation: false };
          const nextParsed = await this.fetchJsonWithTimeout(endpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
              'User-Agent': 'CROUS-Watch/1.0',
            },
            body: JSON.stringify(nextPayload),
          });

          const additionalItems = CrousParser.parseApiResponse(nextParsed, criteria.city);
          offers.push(...additionalItems);
          if (additionalItems.length === 0) break;
        }
      }

      this.sourceAvailable = true;

      const normalizedCity = CrousNormalizer.normalizeCity(criteria.city || '');
      return normalizedCity
        ? offers.filter((offer) =>
          CrousNormalizer.normalizeCity(offer.city).includes(normalizedCity)
        )
        : offers;
    } catch (error: any) {
      this.sourceAvailable = false;
      const message = error?.message || 'unknown fetch failure';
      console.error('RealCrousProvider error:', message);
      throw new Error(message);
    }
  }
}
