import type { CrousProvider, NormalizedHousingOffer, ProviderStatus, SearchCriteria } from './types.ts';
import { CrousParser } from './CrousParser.ts';
import { CrousNormalizer } from './CrousNormalizer.ts';

type RequestLogEntry = {
  timestamp: number;
  provider: string;
  endpoint: string;
  reason: string;
  requestId: string;
  durationMs: number;
  status?: number;
  success: boolean;
  retry: boolean;
  rateLimitWaitMs: number;
};

type RealCrousProviderOptions = {
  cacheTtlSeconds?: number;
  minIntervalMs?: number;
  timeoutMs?: number;
  maxRetries?: number;
  retryBackoffMs?: number;
  circuitBreakerFailureThreshold?: number;
  circuitBreakerCooldownMs?: number;
  maxPages?: number;
  fetchImpl?: typeof fetch;
};

const ENDPOINT = 'https://trouverunlogement.lescrous.fr/api/fr/search/47';
const ENDPOINT_LABEL = '/api/fr/search/47';

function parseNumberEnv(name: string, fallback: number): number {
  const parsed = Number(process.env[name]);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

function createRequestId(): string {
  return `crous-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export class RealCrousProvider implements CrousProvider {
  public id = 'crous_trouverunlogement';
  public name = 'RealCrousProvider';
  public sourceAvailable = true;

  private lastRunAt?: string;
  private lastSuccessAt?: string;
  private lastFailureAt?: string;
  private lastOffersFound = 0;
  private lastError?: string;
  private lastStatusCode?: number;
  private consecutiveFailures = 0;
  private circuitOpenUntil = 0;
  private lastExternalRequestAt = 0;
  private activeExternalRequests = 0;
  private queue: Promise<void> = Promise.resolve();
  private cache: { key: string; fetchedAt: number; offers: NormalizedHousingOffer[]; total: number } | null = null;
  private refreshPromise: Promise<{ offers: NormalizedHousingOffer[]; total: number }> | null = null;
  private requestLogs: RequestLogEntry[] = [];
  private cacheHits = 0;
  private cacheMisses = 0;

  private readonly cacheTtlMs: number;
  private readonly minIntervalMs: number;
  private readonly timeoutMs: number;
  private readonly maxRetries: number;
  private readonly retryBackoffMs: number;
  private readonly circuitBreakerFailureThreshold: number;
  private readonly circuitBreakerCooldownMs: number;
  private readonly maxPages: number;
  private readonly fetchImpl: typeof fetch;

  public constructor(options: RealCrousProviderOptions = {}) {
    this.cacheTtlMs = (options.cacheTtlSeconds ?? parseNumberEnv('CROUS_CACHE_TTL_SECONDS', 300)) * 1000;
    this.minIntervalMs = options.minIntervalMs ?? parseNumberEnv('CROUS_MIN_INTERVAL_MS', 5000);
    this.timeoutMs = options.timeoutMs ?? parseNumberEnv('CROUS_TIMEOUT_MS', 20000);
    this.maxRetries = options.maxRetries ?? parseNumberEnv('CROUS_MAX_RETRIES', 2);
    this.retryBackoffMs = options.retryBackoffMs ?? parseNumberEnv('CROUS_RETRY_BACKOFF_MS', 1000);
    this.circuitBreakerFailureThreshold = options.circuitBreakerFailureThreshold ?? parseNumberEnv('CROUS_CIRCUIT_FAILURE_THRESHOLD', 3);
    this.circuitBreakerCooldownMs = options.circuitBreakerCooldownMs ?? parseNumberEnv('CROUS_CIRCUIT_COOLDOWN_MS', 5 * 60 * 1000);
    this.maxPages = Math.max(1, options.maxPages ?? parseNumberEnv('CROUS_MAX_PAGES', 3));
    this.fetchImpl = options.fetchImpl ?? fetch;
  }

  private async sleep(ms: number): Promise<void> {
    if (ms <= 0) return;
    await new Promise((resolve) => setTimeout(resolve, ms));
  }

  private get circuitOpen(): boolean {
    return this.circuitOpenUntil > Date.now();
  }

  private cacheKey(): string {
    return `crous:search:47:all-pages:maxPages=${this.maxPages}`;
  }

  private getBasePayload(page: number, needAggregation: boolean) {
    return {
      idTool: 47,
      need_aggregation: needAggregation,
      page,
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
  }

  private pruneLogs() {
    const cutoff = Date.now() - 2 * 60 * 60 * 1000;
    this.requestLogs = this.requestLogs.filter((entry) => entry.timestamp >= cutoff);
  }

  private recordRequest(entry: RequestLogEntry) {
    this.requestLogs.push(entry);
    this.pruneLogs();
    const statusText = entry.status === undefined ? 'network_error' : String(entry.status);
    console.log(
      `[CROUS_REQUEST] provider=${entry.provider} reason=${entry.reason} endpoint=${entry.endpoint} ` +
      `requestId=${entry.requestId} duration=${entry.durationMs}ms status=${statusText} ` +
      `success=${entry.success} retry=${entry.retry} rateLimitWait=${entry.rateLimitWaitMs}ms`
    );
  }

  private isRetryableError(error: Error): boolean {
    return /timeout|network|HTTP (429|5\d\d)|fetch failed|AbortError/i.test(error.message);
  }

  private async withSingleExternalRequest<T>(operation: () => Promise<T>): Promise<T> {
    const previous = this.queue;
    let release!: () => void;
    this.queue = new Promise<void>((resolve) => {
      release = resolve;
    });

    await previous;
    try {
      return await operation();
    } finally {
      release();
    }
  }

  private async waitForProviderRateLimit(): Promise<number> {
    const now = Date.now();
    const waitMs = Math.max(0, this.lastExternalRequestAt + this.minIntervalMs - now);
    if (waitMs > 0) {
      await this.sleep(waitMs);
    }
    return waitMs;
  }

  private async fetchJsonOnce(page: number, reason: string, retry: boolean): Promise<any> {
    return this.withSingleExternalRequest(async () => {
      const requestId = createRequestId();
      const rateLimitWaitMs = await this.waitForProviderRateLimit();
      const startedAt = Date.now();
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), this.timeoutMs);
      let status: number | undefined;
      this.activeExternalRequests++;
      this.lastExternalRequestAt = Date.now();

      try {
        const response = await this.fetchImpl(ENDPOINT, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            'User-Agent': 'Veilleo/1.0 (+respectful-crous-client)',
          },
          body: JSON.stringify(this.getBasePayload(page, page === 1)),
          signal: controller.signal,
        });
        status = response.status;
        this.lastStatusCode = status;

        if (!response.ok) {
          throw new Error(`HTTP ${response.status} ${response.statusText}`);
        }

        const text = await response.text();
        if (!text) {
          throw new Error('CROUS response body is empty');
        }

        this.recordRequest({
          timestamp: startedAt,
          provider: this.id,
          endpoint: ENDPOINT_LABEL,
          reason,
          requestId,
          durationMs: Date.now() - startedAt,
          status,
          success: true,
          retry,
          rateLimitWaitMs,
        });

        return JSON.parse(text);
      } catch (error: any) {
        const reasonText = error?.name === 'AbortError' ? 'timeout' : (error?.message || 'unknown network error');
        this.recordRequest({
          timestamp: startedAt,
          provider: this.id,
          endpoint: ENDPOINT_LABEL,
          reason,
          requestId,
          durationMs: Date.now() - startedAt,
          status,
          success: false,
          retry,
          rateLimitWaitMs,
        });
        throw new Error(`CROUS_FETCH_FAILED: ${reasonText}`);
      } finally {
        clearTimeout(timeout);
        this.activeExternalRequests--;
      }
    });
  }

  private async fetchJsonWithRetry(page: number, reason: string): Promise<any> {
    let lastError: Error | null = null;
    const maxAttempts = this.maxRetries + 1;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await this.fetchJsonOnce(page, reason, attempt > 1);
      } catch (error: any) {
        lastError = error instanceof Error ? error : new Error(String(error));
        if (attempt >= maxAttempts || !this.isRetryableError(lastError)) {
          break;
        }
        await this.sleep(this.retryBackoffMs * 2 ** (attempt - 1));
      }
    }

    throw lastError || new Error('CROUS_FETCH_FAILED: unknown network error');
  }

  private markSuccess(total: number) {
    this.sourceAvailable = true;
    this.consecutiveFailures = 0;
    this.circuitOpenUntil = 0;
    this.lastSuccessAt = new Date().toISOString();
    this.lastError = undefined;
    this.lastOffersFound = total;
  }

  private markFailure(error: Error) {
    this.sourceAvailable = false;
    this.consecutiveFailures++;
    this.lastFailureAt = new Date().toISOString();
    this.lastError = error.message;
    if (this.consecutiveFailures >= this.circuitBreakerFailureThreshold) {
      this.circuitOpenUntil = Date.now() + this.circuitBreakerCooldownMs;
    }
  }

  private async refreshCache(reason: string): Promise<{ offers: NormalizedHousingOffer[]; total: number }> {
    if (this.circuitOpen) {
      throw new Error(`CROUS_CIRCUIT_OPEN: retry after ${new Date(this.circuitOpenUntil).toISOString()}`);
    }

    try {
      const offers: NormalizedHousingOffer[] = [];
      const firstPage = await this.fetchJsonWithRetry(1, reason);
      const firstItems = CrousParser.parseApiResponse(firstPage, '');
      offers.push(...firstItems);

      const total = Number(firstPage?.results?.total?.value || firstItems.length || 0);
      const pageCount = Math.min(this.maxPages, Math.ceil(total / 24));

      for (let page = 2; page <= pageCount; page++) {
        const parsed = await this.fetchJsonWithRetry(page, reason);
        const additionalItems = CrousParser.parseApiResponse(parsed, '');
        offers.push(...additionalItems);
        if (additionalItems.length === 0) break;
      }

      const result = { offers, total };
      this.cache = {
        key: this.cacheKey(),
        fetchedAt: Date.now(),
        offers,
        total,
      };
      this.markSuccess(offers.length);
      return result;
    } catch (error: any) {
      const failure = error instanceof Error ? error : new Error(String(error));
      this.markFailure(failure);
      throw failure;
    }
  }

  private async getCachedOrFetch(reason: string): Promise<{ offers: NormalizedHousingOffer[]; total: number; cacheHit: boolean }> {
    const key = this.cacheKey();
    const now = Date.now();
    if (this.cache?.key === key && now - this.cache.fetchedAt < this.cacheTtlMs) {
      this.cacheHits++;
      return { offers: this.cache.offers, total: this.cache.total, cacheHit: true };
    }

    this.cacheMisses++;
    if (!this.refreshPromise) {
      this.refreshPromise = this.refreshCache(reason).finally(() => {
        this.refreshPromise = null;
      });
    }

    const refreshed = await this.refreshPromise;
    return { ...refreshed, cacheHit: false };
  }

  private filterOffers(offers: NormalizedHousingOffer[], criteria: SearchCriteria): NormalizedHousingOffer[] {
    const normalizedCity = CrousNormalizer.normalizeCity(criteria.city || '');
    const postalCodeQuery = (criteria.city || '').match(/\b\d{5}\b/)?.[0];
    return normalizedCity
      ? offers.filter((offer) =>
        CrousNormalizer.normalizeCity(offer.city).includes(normalizedCity) ||
        CrousNormalizer.normalizeCity(offer.address).includes(normalizedCity) ||
        CrousNormalizer.normalizeCity(offer.residenceName).includes(normalizedCity) ||
        (postalCodeQuery ? offer.postalCode === postalCodeQuery : false)
      )
      : offers;
  }

  public async search(criteria: SearchCriteria): Promise<NormalizedHousingOffer[]> {
    this.lastRunAt = new Date().toISOString();
    const callReason = criteria.reason || 'unknown';

    try {
      const result = await this.getCachedOrFetch(callReason);
      const filteredOffers = this.filterOffers(result.offers, criteria);

      console.log('[CROUS]', {
        provider: 'real',
        reason: callReason,
        city: criteria.city || null,
        rawOffers: result.total,
        parsedOffers: result.offers.length,
        normalizedOffers: result.offers.length,
        filteredOffers: filteredOffers.length,
        cacheHit: result.cacheHit,
        circuitState: this.circuitOpen ? 'OPEN' : 'CLOSED',
      });

      this.lastOffersFound = filteredOffers.length;
      return filteredOffers;
    } catch (error: any) {
      const message = error?.message || 'unknown fetch failure';
      this.sourceAvailable = false;
      this.lastError = message;
      console.error('RealCrousProvider error:', message);
      throw new Error(message);
    }
  }

  private metrics() {
    this.pruneLogs();
    const now = Date.now();
    const lastMinute = this.requestLogs.filter((entry) => now - entry.timestamp <= 60_000);
    const lastHour = this.requestLogs.filter((entry) => now - entry.timestamp <= 60 * 60_000);
    const successes = lastHour.filter((entry) => entry.success).length;
    const failures = lastHour.filter((entry) => !entry.success).length;
    const total = lastHour.length || 1;

    return {
      requestsLastMinute: lastMinute.length,
      requestsLastHour: lastHour.length,
      totalRequests: this.requestLogs.length,
      successRateLastHour: successes / total,
      errorRateLastHour: failures / total,
      retriesLastHour: lastHour.filter((entry) => entry.retry).length,
      rateLimitWaitsLastHour: lastHour.filter((entry) => entry.rateLimitWaitMs > 0).length,
      concurrentRequests: this.activeExternalRequests,
      cacheHits: this.cacheHits,
      cacheMisses: this.cacheMisses,
    };
  }

  public async getStatus(): Promise<ProviderStatus> {
    return {
      id: this.id,
      name: 'CROUS - Trouver un logement',
      status: this.circuitOpen ? 'FAILED' : (this.lastError ? 'FAILED' : (this.lastSuccessAt ? 'ACTIVE' : 'DEGRADED')),
      lastRunAt: this.lastRunAt,
      lastSuccessAt: this.lastSuccessAt,
      lastFailureAt: this.lastFailureAt,
      lastStatusCode: this.lastStatusCode,
      consecutiveFailures: this.consecutiveFailures,
      offersFound: this.lastOffersFound,
      error: this.lastError,
      circuitState: this.circuitOpen ? 'OPEN' : 'CLOSED',
      circuitOpenUntil: this.circuitOpen ? new Date(this.circuitOpenUntil).toISOString() : undefined,
      metrics: this.metrics(),
    };
  }
}
